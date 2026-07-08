import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { KnowledgeRecord } from '../src/knowledge/search.js';

interface InitialAnalysisQueueItem {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  likes: number | null;
  sequence: number;
  priority: 'P0' | 'P1' | 'P2';
  score: number;
  categories: string[];
  reasons: string[];
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  preview_capability?: string;
  topics: string[];
  pass_types?: Record<string, number>;
  input_types?: Record<string, number>;
  missing_media_inputs?: string[];
}

interface InitialAnalysisQueueReport {
  schema_version: 1;
  source: {
    knowledge_index: string;
  };
  totals: {
    shader_count: number;
    queued_count: number;
    p0: number;
    p1: number;
    p2: number;
  };
  counts_by_category: Record<string, number>;
  counts_by_priority: Record<string, number>;
  queue: InitialAnalysisQueueItem[];
}

const repoRoot = process.cwd();
const knowledgeIndexPath = 'curation/knowledge/generated/shader-index.json';
const outJson = 'reports/initial-analysis-queue.json';
const outMarkdown = 'docs/initial-analysis-queue.md';

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, path), 'utf8')) as T;
}

function countBy(items: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

function markdownDocPath(path: string): string {
  return path.replace(/^curation\/deep-generated\//, '../curation/deep-generated/');
}

function inputCount(record: KnowledgeRecord, type: string): number {
  return record.input_types?.[type] ?? 0;
}

function passCount(record: KnowledgeRecord, type: string): number {
  return record.pass_types?.[type] ?? 0;
}

function hasTopic(record: KnowledgeRecord, topic: string): boolean {
  return record.topics.includes(topic);
}

function addReason(
  state: { score: number; categories: Set<string>; reasons: string[] },
  category: string,
  score: number,
  reason: string,
): void {
  state.score += score;
  state.categories.add(category);
  state.reasons.push(reason);
}

function classify(record: KnowledgeRecord): InitialAnalysisQueueItem | undefined {
  if (record.deep_status !== 'structured_draft_from_generated_card') return undefined;

  const state = { score: 0, categories: new Set<string>(), reasons: [] as string[] };

  if (record.sequence <= 700) {
    addReason(state, 'new-batch-top-ranked', 45, `Top of newly expanded corpus (sequence ${record.sequence}).`);
  } else if (record.sequence <= 850) {
    addReason(state, 'new-batch-mid-ranked', 28, `Middle of newly expanded corpus (sequence ${record.sequence}).`);
  } else {
    addReason(state, 'new-batch-tail', 14, `Tail of newly expanded corpus (sequence ${record.sequence}).`);
  }

  if (hasTopic(record, 'path-tracing')) {
    addReason(state, 'complex-technique', 18, 'Path tracing / ray tracing draft needs first-pass source explanation.');
  }
  if (hasTopic(record, 'simulation-fluid')) {
    addReason(state, 'complex-technique', 16, 'Simulation / fluid draft needs first-pass source explanation.');
  }
  if (hasTopic(record, 'volumetric-clouds')) {
    addReason(state, 'complex-technique', 12, 'Volumetric/cloud/scattering draft needs first-pass source explanation.');
  }
  if (hasTopic(record, 'multi-pass-feedback') || passCount(record, 'buffer') >= 2) {
    addReason(state, 'multi-pass-feedback', 14, 'Multi-pass or feedback shader needs pass role breakdown.');
  }
  if (passCount(record, 'sound') > 0) {
    addReason(state, 'audio-runtime', 12, 'Contains sound pass; first analysis should describe audio output.');
  }
  if (inputCount(record, 'musicstream') > 0 || inputCount(record, 'music') > 0 || inputCount(record, 'mic') > 0) {
    addReason(state, 'audio-runtime', 10, 'Uses audio input; first analysis should verify whether code actually samples it.');
  }
  if (inputCount(record, 'video') > 0 || inputCount(record, 'webcam') > 0 || inputCount(record, 'volume') > 0) {
    addReason(state, 'media-runtime', 10, 'Uses dynamic media or volume input.');
  }
  if ((record.missing_media_inputs ?? []).length > 0) {
    addReason(state, 'missing-media', 8, `${record.missing_media_inputs?.length ?? 0} missing media input(s).`);
  }
  if (inputCount(record, 'keyboard') > 0) {
    addReason(state, 'interaction', 5, 'Uses keyboard interaction; first analysis should note controls.');
  }
  if (record.preview_capability && record.preview_capability !== 'complete') {
    addReason(state, 'preview-gap', 6, `Preview capability is ${record.preview_capability}.`);
  }

  const priority: InitialAnalysisQueueItem['priority'] = state.score >= 58
    ? 'P0'
    : state.score >= 34
      ? 'P1'
      : 'P2';

  return {
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    author: record.author,
    likes: record.likes,
    sequence: record.sequence,
    priority,
    score: state.score,
    categories: [...state.categories].sort(),
    reasons: state.reasons,
    source_url: record.source_url,
    document_path: record.document_path,
    local_folder: record.local_folder,
    render_sample: record.render_sample,
    preview_capability: record.preview_capability,
    topics: record.topics,
    pass_types: record.pass_types,
    input_types: record.input_types,
    missing_media_inputs: record.missing_media_inputs,
  };
}

function priorityRank(priority: InitialAnalysisQueueItem['priority']): number {
  if (priority === 'P0') return 0;
  if (priority === 'P1') return 1;
  return 2;
}

function renderMarkdown(report: InitialAnalysisQueueReport): string {
  const priorityRows = Object.entries(report.counts_by_priority)
    .map(([priority, count]) => `| ${priority} | ${count} |`);
  const categoryRows = Object.entries(report.counts_by_category)
    .map(([category, count]) => `| ${category} | ${count} |`);
  const topRows = report.queue.slice(0, 120).map((item) => {
    const title = item.zh_subtitle ? `${item.name}<br>${item.zh_subtitle}` : item.name;
    const reasons = item.reasons.slice(0, 4).join('<br>');
    return `| ${item.priority} | ${item.score} | ${item.sequence} | [${title}](${markdownDocPath(item.document_path)}) | ${item.id} | ${item.categories.join(', ')} | ${reasons} |`;
  });

  const lines = [
    '# Initial Analysis Queue',
    '',
    `Source index: \`${report.source.knowledge_index}\``,
    '',
    '这个队列只追踪 `structured_draft_from_generated_card`，用于把新增 shader 从机器结构化草稿升级为人工初次分析。二次复查应在本队列清完或明确跳过后再继续。',
    '',
    '## Summary',
    '',
    `- Shader records: ${report.totals.shader_count}`,
    `- Initial-analysis drafts: ${report.totals.queued_count}`,
    `- P0: ${report.totals.p0}`,
    `- P1: ${report.totals.p1}`,
    `- P2: ${report.totals.p2}`,
    '',
    '## Priority Counts',
    '',
    '| Priority | Count |',
    '|---|---:|',
    ...priorityRows,
    '',
    '## Category Counts',
    '',
    '| Category | Count |',
    '|---|---:|',
    ...categoryRows,
    '',
    '## Top Queue',
    '',
    '| Priority | Score | Sequence | Shader | ID | Categories | Reasons |',
    '|---|---:|---:|---|---|---|---|',
    ...topRows,
  ];
  if (report.queue.length > topRows.length) {
    lines.push(`| ... | ... | ... | ... | ... | ... | ${report.queue.length - topRows.length} more in JSON report |`);
  }
  return `${lines.join('\n')}\n`;
}

async function main(): Promise<void> {
  const records = await readJson<KnowledgeRecord[]>(knowledgeIndexPath);
  const queue = records
    .map(classify)
    .filter((item): item is InitialAnalysisQueueItem => Boolean(item))
    .sort((a, b) =>
      priorityRank(a.priority) - priorityRank(b.priority) ||
      b.score - a.score ||
      a.sequence - b.sequence ||
      a.id.localeCompare(b.id),
    );

  const report: InitialAnalysisQueueReport = {
    schema_version: 1,
    source: {
      knowledge_index: knowledgeIndexPath,
    },
    totals: {
      shader_count: records.length,
      queued_count: queue.length,
      p0: queue.filter((item) => item.priority === 'P0').length,
      p1: queue.filter((item) => item.priority === 'P1').length,
      p2: queue.filter((item) => item.priority === 'P2').length,
    },
    counts_by_category: countBy(queue.flatMap((item) => item.categories)),
    counts_by_priority: {
      P0: queue.filter((item) => item.priority === 'P0').length,
      P1: queue.filter((item) => item.priority === 'P1').length,
      P2: queue.filter((item) => item.priority === 'P2').length,
    },
    queue,
  };

  await mkdir(resolve(repoRoot, 'reports'), { recursive: true });
  await mkdir(resolve(repoRoot, 'docs'), { recursive: true });
  await writeFile(resolve(repoRoot, outJson), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(resolve(repoRoot, outMarkdown), renderMarkdown(report), 'utf8');

  console.log(`[initial-analysis:queue] queued=${report.totals.queued_count} p0=${report.totals.p0} p1=${report.totals.p1} p2=${report.totals.p2}`);
  console.log(`[initial-analysis:queue] wrote ${outJson}`);
  console.log(`[initial-analysis:queue] wrote ${outMarkdown}`);
}

main().catch((error: unknown) => {
  console.error('[initial-analysis:queue:fatal]', error);
  process.exitCode = 1;
});
