import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { KnowledgeRecord } from '../src/knowledge/search.js';

interface MetaAsset {
  source: string;
  type: string;
  file?: string;
  status: string;
  error?: string;
}

interface MetaFile {
  id: string;
  name: string;
  assets?: MetaAsset[];
}

interface MissingInput {
  raw: string;
  type: string;
  channel: string;
  source: string;
  host: string;
  backfill_mode: 'external-stream' | 'shadertoy-media' | 'manual-or-synthetic' | 'unknown';
}

interface MissingShader {
  id: string;
  name: string;
  zh_subtitle?: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  preview_capability?: string;
  input_types?: Record<string, number>;
  topics: string[];
  missing_inputs: MissingInput[];
}

interface AssetFailure {
  id: string;
  name: string;
  type: string;
  source: string;
  file?: string;
  error?: string;
}

interface MediaGapReport {
  schema_version: 1;
  source: {
    knowledge_index: string;
    data_dir: string;
    media_map: string;
  };
  totals: {
    shader_count: number;
    missing_media_shader_count: number;
    missing_media_input_count: number;
    asset_failure_count: number;
    mapped_media_source_count: number;
  };
  missing_by_input_type: Record<string, number>;
  missing_by_host: Record<string, number>;
  asset_status_counts: Record<string, number>;
  missing_shaders: MissingShader[];
  asset_failures: AssetFailure[];
  backfill_queue: Array<{
    key: string;
    count: number;
    shader_count: number;
    action: string;
    sources: string[];
  }>;
}

const repoRoot = process.cwd();
const knowledgeIndexPath = 'curation/knowledge/generated/shader-index.json';
const dataDir = 'assets/love-top-1000';
const mediaMapPath = `${dataDir}/media-map.json`;
const outJson = 'reports/media-gap-report.json';
const outMarkdown = 'docs/media-gap-report.md';

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(resolve(repoRoot, path), 'utf8')) as T;
}

function countBy(items: string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const item of items) counts[item] = (counts[item] ?? 0) + 1;
  return Object.fromEntries(Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));
}

function hostOf(source: string): string {
  try {
    return new URL(source).host.toLowerCase();
  } catch {
    if (source.startsWith('/media/')) return 'shadertoy.com';
    return 'unknown';
  }
}

function backfillMode(type: string, source: string): MissingInput['backfill_mode'] {
  if (type === 'musicstream' && /^https?:\/\//i.test(source)) return 'external-stream';
  if (source.startsWith('/media/')) return 'shadertoy-media';
  if (type === 'mic' || type === 'webcam') return 'manual-or-synthetic';
  return 'unknown';
}

function parseMissingInput(raw: string): MissingInput {
  const match = /^([^:]+):(ch[^:]+):(.*)$/.exec(raw);
  const type = match?.[1] ?? 'unknown';
  const channel = match?.[2] ?? 'ch?';
  const source = match?.[3] ?? raw;
  return {
    raw,
    type,
    channel,
    source,
    host: hostOf(source),
    backfill_mode: backfillMode(type, source),
  };
}

async function readMetaAssets(records: KnowledgeRecord[]): Promise<AssetFailure[]> {
  const failures: AssetFailure[] = [];
  for (const record of records) {
    const metaFile = resolve(repoRoot, record.local_folder, 'meta.json');
    if (!existsSync(metaFile)) continue;
    const meta = await readJson<MetaFile>(metaFile);
    for (const asset of meta.assets ?? []) {
      if (asset.status !== 'failed') continue;
      failures.push({
        id: record.id,
        name: record.name,
        type: asset.type,
        source: asset.source,
        file: asset.file,
        error: asset.error,
      });
    }
  }
  return failures.sort((a, b) => a.type.localeCompare(b.type) || a.id.localeCompare(b.id) || a.source.localeCompare(b.source));
}

async function assetStatusCounts(records: KnowledgeRecord[]): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  for (const record of records) {
    const metaFile = resolve(repoRoot, record.local_folder, 'meta.json');
    if (!existsSync(metaFile)) continue;
    const meta = await readJson<MetaFile>(metaFile);
    for (const asset of meta.assets ?? []) {
      const key = `${asset.status}:${asset.type}`;
      counts[key] = (counts[key] ?? 0) + 1;
    }
  }
  return Object.fromEntries(Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0])));
}

async function mappedMediaSourceCount(): Promise<number> {
  if (!existsSync(resolve(repoRoot, mediaMapPath))) return 0;
  const mediaMap = await readJson<{ assets?: Record<string, unknown> }>(mediaMapPath);
  return Object.keys(mediaMap.assets ?? {}).length;
}

function buildBackfillQueue(missingShaders: MissingShader[], failures: AssetFailure[]): MediaGapReport['backfill_queue'] {
  const groups = new Map<string, { shaders: Set<string>; sources: Set<string>; action: string }>();

  const add = (key: string, shaderId: string, source: string, action: string) => {
    const current = groups.get(key) ?? { shaders: new Set<string>(), sources: new Set<string>(), action };
    current.shaders.add(shaderId);
    current.sources.add(source);
    groups.set(key, current);
  };

  for (const shader of missingShaders) {
    for (const input of shader.missing_inputs) {
      const key = `${input.backfill_mode}:${input.type}:${input.host}`;
      const action = input.backfill_mode === 'external-stream'
        ? 'External musicstream: mirror only with a dedicated downloader or keep synthetic FFT fallback.'
        : input.backfill_mode === 'shadertoy-media'
          ? 'Shadertoy media: retry asset backfill after Shadertoy session is available.'
          : 'Manual review: confirm whether runtime input can be mirrored or needs fallback.';
      add(key, shader.id, input.source, action);
    }
  }

  for (const failure of failures) {
    add(`failed-asset:${failure.type}`, failure.id, failure.source, 'Failed asset entry: retry asset backfill after Shadertoy session is available, then rebuild knowledge index.');
  }

  return [...groups.entries()]
    .map(([key, value]) => ({
      key,
      count: value.sources.size,
      shader_count: value.shaders.size,
      action: value.action,
      sources: [...value.sources].sort().slice(0, 12),
    }))
    .sort((a, b) => b.shader_count - a.shader_count || b.count - a.count || a.key.localeCompare(b.key));
}

function renderMarkdown(report: MediaGapReport): string {
  const rows = report.missing_shaders.map((shader) => {
    const inputs = shader.missing_inputs.map((input) => `${input.type}/${input.channel}: ${input.source}`).join('<br>');
    return `| [${shader.name}](${shader.document_path.replace(/^curation\/deep-generated\//, '../curation/deep-generated/')}) | ${shader.id} | ${shader.preview_capability ?? ''} | ${inputs} |`;
  });

  const queueRows = report.backfill_queue.map((item) =>
    `| ${item.key} | ${item.shader_count} | ${item.count} | ${item.action} |`,
  );

  const failureRows = report.asset_failures.slice(0, 40).map((failure) =>
    `| ${failure.id} | ${failure.type} | ${failure.error ?? ''} | \`${failure.source}\` |`,
  );
  const moreFailureRows = report.asset_failures.length > failureRows.length
    ? [`| ... | ... | ... | ${report.asset_failures.length - failureRows.length} more |`]
    : [];

  return [
    '# Media Gap Report',
    '',
    `Source index: \`${report.source.knowledge_index}\``,
    '',
    '## Summary',
    '',
    `- Shader records: ${report.totals.shader_count}`,
    `- Missing-media shaders: ${report.totals.missing_media_shader_count}`,
    `- Missing media inputs: ${report.totals.missing_media_input_count}`,
    `- Failed mirrored asset entries: ${report.totals.asset_failure_count}`,
    `- Mapped media sources: ${report.totals.mapped_media_source_count}`,
    '',
    '## Missing By Input Type',
    '',
    '| Type | Count |',
    '|---|---:|',
    ...Object.entries(report.missing_by_input_type).map(([type, count]) => `| ${type} | ${count} |`),
    '',
    '## Missing By Host',
    '',
    '| Host | Count |',
    '|---|---:|',
    ...Object.entries(report.missing_by_host).map(([host, count]) => `| ${host} | ${count} |`),
    '',
    '## Backfill Queue',
    '',
    '| Bucket | Shaders | Sources | Action |',
    '|---|---:|---:|---|',
    ...queueRows,
    '',
    '## Missing Shader Inputs',
    '',
    '| Shader | ID | Preview | Missing inputs |',
    '|---|---|---|---|',
    ...rows,
    '',
    '## Failed Mirrored Asset Entries',
    '',
    '| Shader | Type | Error | Source |',
    '|---|---|---|---|',
    ...failureRows,
    ...moreFailureRows,
    '',
  ].join('\n') + '\n';
}

async function main(): Promise<void> {
  const records = await readJson<KnowledgeRecord[]>(knowledgeIndexPath);
  const missingShaders: MissingShader[] = records
    .filter((record) => (record.missing_media_inputs ?? []).length > 0)
    .map((record) => ({
      id: record.id,
      name: record.name,
      zh_subtitle: record.zh_subtitle,
      source_url: record.source_url,
      document_path: record.document_path,
      local_folder: record.local_folder,
      preview_capability: record.preview_capability,
      input_types: record.input_types,
      topics: record.topics,
      missing_inputs: (record.missing_media_inputs ?? []).map(parseMissingInput),
    }))
    .sort((a, b) => b.missing_inputs.length - a.missing_inputs.length || a.id.localeCompare(b.id));

  const allMissing = missingShaders.flatMap((shader) => shader.missing_inputs);
  const failures = await readMetaAssets(records);

  const report: MediaGapReport = {
    schema_version: 1,
    source: {
      knowledge_index: knowledgeIndexPath,
      data_dir: dataDir,
      media_map: mediaMapPath,
    },
    totals: {
      shader_count: records.length,
      missing_media_shader_count: missingShaders.length,
      missing_media_input_count: allMissing.length,
      asset_failure_count: failures.length,
      mapped_media_source_count: await mappedMediaSourceCount(),
    },
    missing_by_input_type: countBy(allMissing.map((input) => input.type)),
    missing_by_host: countBy(allMissing.map((input) => input.host)),
    asset_status_counts: await assetStatusCounts(records),
    missing_shaders: missingShaders,
    asset_failures: failures,
    backfill_queue: buildBackfillQueue(missingShaders, failures),
  };

  await mkdir(resolve(repoRoot, 'reports'), { recursive: true });
  await mkdir(resolve(repoRoot, 'docs'), { recursive: true });
  await writeFile(resolve(repoRoot, outJson), `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  await writeFile(resolve(repoRoot, outMarkdown), renderMarkdown(report), 'utf8');

  console.log(`[media:gaps] missing_shaders=${report.totals.missing_media_shader_count} missing_inputs=${report.totals.missing_media_input_count} asset_failures=${report.totals.asset_failure_count}`);
  console.log(`[media:gaps] wrote ${outJson}`);
  console.log(`[media:gaps] wrote ${outMarkdown}`);
}

main().catch((error: unknown) => {
  console.error('[media:gaps:fatal]', error);
  process.exitCode = 1;
});
