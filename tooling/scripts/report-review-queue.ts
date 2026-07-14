import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { KnowledgeRecord } from '../src/knowledge/search.js';

interface ReviewQueueItem {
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
  deep_status?: string;
  preview_capability?: string;
  topics: string[];
  pass_types?: Record<string, number>;
  input_types?: Record<string, number>;
  missing_media_inputs?: string[];
  rights_flags: string[];
  second_pass_reviewed?: boolean;
  quality_audited?: boolean;
  review_state: 'needs-second-pass-review' | 'needs-quality-audit' | 'quality-audited';
}

interface ReviewQueueReport {
  schema_version: 4;
  source: {
    knowledge_index: string;
  };
  totals: {
    shader_count: number;
    queued_count: number;
    p0: number;
    p1: number;
    p2: number;
    second_pass_reviewed: number;
    needs_second_pass_review: number;
    quality_audited: number;
    needs_quality_audit: number;
  };
  counts_by_category: Record<string, number>;
  counts_by_priority: Record<string, number>;
  counts_by_review_state: Record<string, number>;
  queue: ReviewQueueItem[];
}

const repoRoot = process.cwd();
const knowledgeIndexPath = 'curation/02-知识系统/机器索引/shader-index.json';
const outJson = 'artifacts/reports/review-queue.json';
const outMarkdown = 'docs/生成报告/质量审计队列.md';

const issueStatusPattern = /(issue|failed|limited|inconclusive)/i;
const rightsRiskPattern = /(restricted|cc_by_nc_sa|restricted_source)/i;
const secondPassReviewPattern = /^##\s+二次复查记录\s*$/m;
const qualityAuditPattern = /^##\s+质量审计记录\s*$/m;

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, path), 'utf8')) as T;
}

function countBy(items: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

function markdownDocPath(path: string): string {
  return path.replace(/^curation\/01-深读源文档\//, '../../curation/01-深读源文档/');
}

function hasTopic(record: KnowledgeRecord, topic: string): boolean {
  return record.topics.includes(topic);
}

function inputCount(record: KnowledgeRecord, type: string): number {
  return record.input_types?.[type] ?? 0;
}

function passCount(record: KnowledgeRecord, type: string): number {
  return record.pass_types?.[type] ?? 0;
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

function addOpenAuditReason(
  state: { score: number; categories: Set<string>; reasons: string[] },
  qualityAudited: boolean,
  category: string,
  score: number,
  reason: string,
): void {
  if (qualityAudited) return;
  addReason(state, category, score, reason);
}

async function readDocumentText(path: string): Promise<string> {
  try {
    return await readFile(resolve(repoRoot, path), 'utf8');
  } catch {
    return '';
  }
}

function classify(record: KnowledgeRecord, documentText: string): ReviewQueueItem | undefined {
  const state = { score: 0, categories: new Set<string>(), reasons: [] as string[] };
  const status = record.deep_status ?? '';
  const secondPassReviewed = secondPassReviewPattern.test(documentText);
  const qualityAudited = qualityAuditPattern.test(documentText);

  if (record.sequence <= 200) {
    addOpenAuditReason(state, qualityAudited, 'top-200-audit', 20, `Top 200 liked corpus audit candidate (sequence ${record.sequence}).`);
  }

  if (issueStatusPattern.test(status) && !qualityAudited) {
    addReason(state, 'preview-or-render-issue', 35, `Deep status needs follow-up: ${status}.`);
  }

  if (record.preview_capability && record.preview_capability !== 'complete') {
    addReason(state, 'preview-capability-gap', 18, `Preview capability is ${record.preview_capability}.`);
  }

  if ((record.missing_media_inputs ?? []).length > 0) {
    addReason(state, 'missing-media', 12, `${record.missing_media_inputs?.length ?? 0} missing media input(s).`);
  }

  if (hasTopic(record, 'path-tracing')) {
    addOpenAuditReason(state, qualityAudited, 'complex-technique', 16, 'Path tracing / ray tracing topic needs technique audit and exercise design.');
  }
  if (hasTopic(record, 'simulation-fluid')) {
    addOpenAuditReason(state, qualityAudited, 'complex-technique', 12, 'Simulation / fluid topic needs runtime behavior audit and exercise design.');
  }
  if (hasTopic(record, 'multi-pass-feedback') || passCount(record, 'buffer') >= 2) {
    addOpenAuditReason(state, qualityAudited, 'multi-pass-feedback', 12, 'Multi-pass feedback or two-plus buffer passes.');
  }
  if (hasTopic(record, 'volumetric-clouds')) {
    addOpenAuditReason(state, qualityAudited, 'complex-technique', 8, 'Volumetric/cloud/scattering topic benefits from technique audit.');
  }

  if (passCount(record, 'sound') > 0) {
    addOpenAuditReason(state, qualityAudited, 'media-runtime-audit', 14, 'Contains sound pass; needs audio render/listening sample.');
  }
  if (inputCount(record, 'musicstream') > 0 || inputCount(record, 'music') > 0) {
    addOpenAuditReason(state, qualityAudited, 'media-runtime-audit', 10, 'Uses music/musicstream FFT input.');
  }
  if (inputCount(record, 'video') > 0) {
    addOpenAuditReason(state, qualityAudited, 'media-runtime-audit', 8, 'Uses video input.');
  }
  if (inputCount(record, 'volume') > 0) {
    addOpenAuditReason(state, qualityAudited, 'media-runtime-audit', 10, 'Uses volume input.');
  }
  if (inputCount(record, 'keyboard') > 0) {
    addOpenAuditReason(state, qualityAudited, 'interaction-audit', 4, 'Uses keyboard interaction; default screenshot may not cover full behavior.');
  }

  if (rightsRiskPattern.test(status) || record.rights_flags.some((flag) => rightsRiskPattern.test(flag))) {
    addOpenAuditReason(state, qualityAudited, 'rights-risk-review', 6, 'Rights/status flags require reuse caution.');
  }

  if (secondPassReviewed) {
    state.score = Math.max(0, state.score - 24);
  }

  if (state.categories.size === 0) return undefined;
  if (state.score < 24 && !state.categories.has('top-200-audit') && !state.categories.has('preview-or-render-issue')) return undefined;

  const hasUnreviewedBlockingIssue = state.categories.has('preview-or-render-issue') && !secondPassReviewed;
  let priority: ReviewQueueItem['priority'] = state.score >= 60 || hasUnreviewedBlockingIssue
    ? 'P0'
    : state.score >= 38
      ? 'P1'
      : 'P2';
  if (secondPassReviewed && priority === 'P0') priority = 'P1';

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
    deep_status: record.deep_status,
    preview_capability: record.preview_capability,
    topics: record.topics,
    pass_types: record.pass_types,
    input_types: record.input_types,
    missing_media_inputs: record.missing_media_inputs,
    rights_flags: record.rights_flags,
    second_pass_reviewed: secondPassReviewed,
    quality_audited: qualityAudited,
    review_state: !secondPassReviewed
      ? 'needs-second-pass-review'
      : qualityAudited
        ? 'quality-audited'
        : 'needs-quality-audit',
  };
}

function renderMarkdown(report: ReviewQueueReport): string {
  const priorityRows = Object.entries(report.counts_by_priority)
    .map(([priority, count]) => `| ${priority} | ${count} |`);
  const categoryRows = Object.entries(report.counts_by_category)
    .map(([category, count]) => `| ${category} | ${count} |`);
  const reviewStateRows = Object.entries(report.counts_by_review_state)
    .map(([state, count]) => `| ${state} | ${count} |`);
  const topRows = report.queue.slice(0, 80).map((item) => {
    const title = item.zh_subtitle ? `${item.name}<br>${item.zh_subtitle}` : item.name;
    const reasons = item.reasons.slice(0, 3).join('<br>');
    return `| ${item.priority} | ${item.score} | [${title}](${markdownDocPath(item.document_path)}) | ${item.id} | ${item.review_state} | ${item.categories.join(', ')} | ${reasons} |`;
  });

  const lines = [
    '# Quality Audit Queue',
    '',
    `Source index: \`${report.source.knowledge_index}\``,
    '',
    'This queue tracks remaining quality-audit work after the 1000-shader deep-reading pass: complex technique verification, local preview/runtime gaps, missing media, interaction coverage and rights-risk checks.',
    '',
    '## Summary',
    '',
    `- Shader records: ${report.totals.shader_count}`,
    `- Queued records: ${report.totals.queued_count}`,
    `- P0: ${report.totals.p0}`,
    `- P1: ${report.totals.p1}`,
    `- P2: ${report.totals.p2}`,
    `- Second-pass reviewed in corpus: ${report.totals.second_pass_reviewed}`,
    `- Needs second-pass review in corpus: ${report.totals.needs_second_pass_review}`,
    `- Quality-audited in corpus: ${report.totals.quality_audited}`,
    `- Needs quality audit in queue: ${report.totals.needs_quality_audit}`,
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
    '## Review State Counts',
    '',
    '| Review State | Count |',
    '|---|---:|',
    ...reviewStateRows,
    '',
    '## Top Queue',
    '',
    '| Priority | Score | Shader | ID | Review State | Audit Categories | Reasons |',
    '|---|---:|---|---|---|---|---|',
    ...topRows,
  ];
  if (report.queue.length > topRows.length) {
    lines.push(`| ... | ... | ... | ... | ... | ... | ${report.queue.length - topRows.length} more in JSON report |`);
  }
  return `${lines.join('\n')}\n`;
}

async function main(): Promise<void> {
  const records = await readJson<KnowledgeRecord[]>(knowledgeIndexPath);
  const classified = await Promise.all(records.map(async (record) => {
    const documentText = await readDocumentText(record.document_path);
    return {
      item: classify(record, documentText),
      secondPassReviewed: secondPassReviewPattern.test(documentText),
      qualityAudited: qualityAuditPattern.test(documentText),
    };
  }));
  const queue = classified
    .map((entry) => entry.item)
    .filter((item): item is ReviewQueueItem => Boolean(item))
    .sort((a, b) =>
      priorityRank(a.priority) - priorityRank(b.priority) ||
      b.score - a.score ||
      a.sequence - b.sequence ||
      a.id.localeCompare(b.id),
    );

  const report: ReviewQueueReport = {
    schema_version: 4,
    source: {
      knowledge_index: knowledgeIndexPath,
    },
    totals: {
      shader_count: records.length,
      queued_count: queue.length,
      p0: queue.filter((item) => item.priority === 'P0').length,
      p1: queue.filter((item) => item.priority === 'P1').length,
      p2: queue.filter((item) => item.priority === 'P2').length,
      second_pass_reviewed: classified.filter((entry) => entry.secondPassReviewed).length,
      needs_second_pass_review: classified.filter((entry) => !entry.secondPassReviewed).length,
      quality_audited: classified.filter((entry) => entry.qualityAudited).length,
      needs_quality_audit: queue.filter((item) => item.review_state === 'needs-quality-audit').length,
    },
    counts_by_category: countBy(queue.flatMap((item) => item.categories)),
    counts_by_priority: {
      P0: queue.filter((item) => item.priority === 'P0').length,
      P1: queue.filter((item) => item.priority === 'P1').length,
      P2: queue.filter((item) => item.priority === 'P2').length,
    },
    counts_by_review_state: countBy(queue.map((item) => item.review_state)),
    queue,
  };

  await mkdir(resolve(repoRoot, 'reports'), { recursive: true });
  await mkdir(resolve(repoRoot, 'docs'), { recursive: true });
  await writeFile(resolve(repoRoot, outJson), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(resolve(repoRoot, outMarkdown), renderMarkdown(report), 'utf8');

  console.log(`[review:queue] queued=${report.totals.queued_count} p0=${report.totals.p0} p1=${report.totals.p1} p2=${report.totals.p2}`);
  console.log(`[review:queue] wrote ${outJson}`);
  console.log(`[review:queue] wrote ${outMarkdown}`);
}

function priorityRank(priority: ReviewQueueItem['priority']): number {
  if (priority === 'P0') return 0;
  if (priority === 'P1') return 1;
  return 2;
}

main().catch((error: unknown) => {
  console.error('[review:queue:fatal]', error);
  process.exitCode = 1;
});
