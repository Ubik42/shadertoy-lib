import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

interface ShaderIndexEntry {
  id: string;
  document_path: string;
  pass_types?: Record<string, number>;
}

interface PlanEntry {
  sequence: number;
  id: string;
  name: string;
  report_path: string;
  stage: string;
  chapter: string;
  level: number;
  pass_count: number;
  complexity: 'simple' | 'medium' | 'complex';
  status: 'complete' | 'pending';
  wave: number | null;
  shard: number | null;
}

const repoRoot = process.cwd();
const mapPath = resolve(repoRoot, 'curation/02-知识系统/1000个Shader学习地图与分类树.md');
const indexPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-index.json');
const outputPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/teaching-v2-migration-plan.json');
const baselineComplete = 96;
const waveSize = 48;

function extractSection(text: string, heading: string): string {
  const match = new RegExp(`^### ${heading}\\r?$`, 'm').exec(text);
  if (!match) return '';
  const rest = text.slice(match.index + match[0].length);
  const next = /^#{1,3} \S.*$/m.exec(rest);
  return rest.slice(0, next?.index ?? rest.length);
}

function isV2(text: string): boolean {
  const pseudocode = extractSection(text, '整体流程伪代码');
  const logic = extractSection(text, '逻辑梳理');
  const fence = /```[^\r\n]*\r?\n([\s\S]*?)```/.exec(pseudocode)?.[1] ?? '';
  return ['输入', '输出', '核心数据', '顶层流程'].every((heading) =>
    new RegExp(`^${heading}\\s*$`, 'm').test(fence),
  ) && /^一句话心智模型[：:].+$/m.test(logic)
    && /^1\.\s+\*\*[^*]+\*\*/m.test(logic);
}

function classify(level: number, passCount: number): PlanEntry['complexity'] {
  if (level >= 5 || passCount >= 4) return 'complex';
  if (level >= 4 || passCount >= 2) return 'medium';
  return 'simple';
}

const mapText = readFileSync(mapPath, 'utf8');
const index = JSON.parse(readFileSync(indexPath, 'utf8')) as ShaderIndexEntry[];
const indexByPath = new Map(index.map((entry) => [entry.document_path.replaceAll('\\', '/'), entry]));
const entries: PlanEntry[] = [];
let stage = '';
let chapter = '';

for (const line of mapText.split(/\r?\n/)) {
  const stageMatch = /^## 第 \d+ 阶段：(.+?)（\d+）$/.exec(line);
  if (stageMatch) {
    stage = stageMatch[1];
    continue;
  }
  const chapterMatch = /^### (\d+\.\d+) (.+?)（\d+）$/.exec(line);
  if (chapterMatch) {
    chapter = `${chapterMatch[1]} ${chapterMatch[2]}`;
    continue;
  }
  const item = /^- \[`([^`]+)` (.+)\]\(\.\.\/01-深读源文档\/逐篇分析\/([^)]+\.md)\).*学习序 (\d+)，L(\d+)/.exec(line);
  if (!item) continue;
  const [, id, name, fileName, sequenceText, levelText] = item;
  const reportPath = `curation/01-深读源文档/逐篇分析/${fileName}`;
  const report = readFileSync(resolve(repoRoot, reportPath), 'utf8');
  const indexEntry = indexByPath.get(reportPath);
  const passCount = Object.values(indexEntry?.pass_types ?? {}).reduce((sum, value) => sum + value, 0);
  const level = Number(levelText);
  entries.push({
    sequence: Number(sequenceText),
    id,
    name,
    report_path: reportPath,
    stage,
    chapter,
    level,
    pass_count: passCount,
    complexity: classify(level, passCount),
    status: isV2(report) ? 'complete' : 'pending',
    wave: null,
    shard: null,
  });
}

entries.sort((a, b) => a.sequence - b.sequence);
if (entries.length !== 1000) throw new Error(`Expected 1000 map entries, found ${entries.length}`);

const pending = entries.filter((entry) => entry.status === 'pending');
const complete = entries.length - pending.length;
const migrated = Math.max(0, complete - baselineComplete);
const waveOffset = Math.floor(migrated / waveSize);
const waves: Array<{
  wave: number;
  start_sequence: number;
  end_sequence: number;
  size: number;
  shard_count: number;
  complexity: Record<PlanEntry['complexity'], number>;
  shards: Array<{ shard: number; report_paths: string[] }>;
}> = [];

let cursor = 0;
while (cursor < pending.length) {
  const batch = pending.slice(cursor, cursor + waveSize);
  const complexRatio = batch.filter((entry) => entry.complexity === 'complex').length / batch.length;
  const desiredShardCount = complexRatio >= 0.3 ? 8 : 6;
  const shardCount = Math.min(desiredShardCount, Math.ceil(batch.length / 4));
  const shards = Array.from({ length: shardCount }, (_, index) => {
    const start = Math.floor(index * batch.length / shardCount);
    const end = Math.floor((index + 1) * batch.length / shardCount);
    return { shard: index + 1, report_paths: batch.slice(start, end).map((entry) => entry.report_path) };
  });
  const wave = waveOffset + waves.length + 1;
  for (const shard of shards) {
    for (const reportPath of shard.report_paths) {
      const entry = batch.find((candidate) => candidate.report_path === reportPath);
      if (entry) {
        entry.wave = wave;
        entry.shard = shard.shard;
      }
    }
  }
  waves.push({
    wave,
    start_sequence: batch[0].sequence,
    end_sequence: batch.at(-1)!.sequence,
    size: batch.length,
    shard_count: shardCount,
    complexity: {
      simple: batch.filter((entry) => entry.complexity === 'simple').length,
      medium: batch.filter((entry) => entry.complexity === 'medium').length,
      complex: batch.filter((entry) => entry.complexity === 'complex').length,
    },
    shards,
  });
  cursor += batch.length;
}

const output = {
  schema_version: 1,
  generated_at: new Date().toISOString(),
  source: 'curation/02-知识系统/1000个Shader学习地图与分类树.md',
  validation_command: 'npm --prefix tooling run curation:validate-teaching -- --v2 <reports...>',
  totals: {
    reports: entries.length,
    baseline_complete: baselineComplete,
    complete,
    migrated,
    remaining: pending.length,
    waves: waves.length,
    next_wave: waves[0]?.wave ?? null,
    partial_wave_size: migrated % waveSize,
  },
  scheduling: {
    max_workers: 8,
    wave_size: waveSize,
    simple_worker_count: 6,
    complex_worker_count: 8,
    validation_batch_size: 4,
  },
  waves,
  entries,
};

mkdirSync(dirname(outputPath), { recursive: true });
writeFileSync(outputPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8');
console.log(`Teaching v2 plan: complete=${output.totals.complete} remaining=${output.totals.remaining} waves=${output.totals.waves}`);
