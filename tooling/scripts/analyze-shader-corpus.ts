import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

interface CatalogFile {
  total: number;
  shaders: CatalogEntry[];
}

interface CatalogEntry {
  id: string;
  folder: string;
  name: string;
  views: number;
  likes: number;
  author: string;
  published: string;
  tags: string[];
  thumbnail?: string;
}

interface MetaFile {
  id: string;
  name: string;
  author: string;
  description?: string;
  tags?: string[];
  views?: number;
  likes?: number;
  passes?: Array<{
    type: string;
    name: string;
    inputs?: Array<{ type: string; filepath?: string }>;
    outputs?: Array<{ id: string; channel: number }>;
  }>;
  thumbnail?: string;
  assets?: Array<{ source: string; type: string; file?: string; status: string; error?: string }>;
}

interface ShaderRecord {
  id: string;
  folder: string;
  name: string;
  author: string;
  likes: number;
  views: number;
  tags: string[];
  categories: string[];
  description: string;
  passTypes: Record<string, number>;
  inputTypes: Record<string, number>;
  passCount: number;
  inputCount: number;
  hasThumbnail: boolean;
  hasMirroredMedia: boolean;
  renderability: 'easy' | 'medium' | 'limited';
  promptText: string;
  url: string;
}

interface PreviewCapabilityFile {
  counts: Record<string, number>;
}

interface KnowledgeManifest {
  stats?: {
    shader_count?: number;
    render_available?: number;
    source_available?: number;
    status_counts?: Record<string, number>;
    preview_capability_counts?: Record<string, number>;
  };
}

const dataDir = resolve(process.cwd(), process.argv[2] ?? 'assets/love-top-1000');
const reportsDir = resolve(process.cwd(), 'artifacts/reports');
const docsDir = resolve(process.cwd(), 'docs/生成报告');
const previewCapabilitiesFile = resolve(process.cwd(), 'curation/02-知识系统/机器索引/preview-capabilities.json');
const knowledgeManifestFile = resolve(process.cwd(), 'curation/02-知识系统/机器索引/manifest.json');

const categoryRules: Array<{ name: string; terms: RegExp[] }> = [
  { name: 'water-fluid', terms: [/water/i, /sea/i, /ocean/i, /wave/i, /fluid/i, /liquid/i, /river/i, /lake/i, /rain/i] },
  { name: 'cloud-atmosphere', terms: [/cloud/i, /sky/i, /atmos/i, /fog/i, /mist/i, /volum/i, /smoke/i, /weather/i] },
  { name: 'space-astronomy', terms: [/space/i, /star/i, /galax/i, /planet/i, /nebula/i, /black hole/i, /cosmic/i, /saturn/i] },
  { name: 'terrain-nature', terms: [/terrain/i, /mountain/i, /landscape/i, /forest/i, /desert/i, /canyon/i, /tree/i, /plant/i] },
  { name: 'fractal', terms: [/fractal/i, /mandel/i, /julia/i, /apoll/i, /menger/i, /klein/i] },
  { name: 'raymarching-sdf', terms: [/raymarch/i, /ray marching/i, /\bsdf\b/i, /distance field/i, /distancefield/i, /sphere tracing/i] },
  { name: 'procedural-noise', terms: [/procedural/i, /noise/i, /\bfbm\b/i, /hash/i, /voronoi/i, /simplex/i, /perlin/i] },
  { name: 'geometry-pattern', terms: [/truchet/i, /tiling/i, /tile/i, /pattern/i, /grid/i, /lattice/i, /hex/i, /spiral/i, /kaleidoscope/i] },
  { name: 'fire-energy', terms: [/fire/i, /flame/i, /lava/i, /plasma/i, /glow/i, /laser/i, /lightning/i, /electric/i] },
  { name: 'lighting-pbr-pathtracing', terms: [/path trac/i, /ray trac/i, /\bpbr\b/i, /lighting/i, /shadow/i, /reflection/i, /refraction/i, /global illumination/i] },
  { name: 'postprocess-filter', terms: [/blur/i, /bloom/i, /filter/i, /bokeh/i, /edge/i, /dither/i, /antialias/i, /post/i] },
  { name: 'game-interactive', terms: [/game/i, /keyboard/i, /mouse/i, /interactive/i, /input/i, /click/i] },
  { name: 'audio-sound', terms: [/sound/i, /music/i, /audio/i, /synth/i, /song/i] },
  { name: 'text-ui', terms: [/\btext\b/i, /ascii/i, /font/i, /\bui\b/i, /\bgui\b/i, /terminal/i] },
  { name: 'tutorial-educational', terms: [/tutorial/i, /howto/i, /how to/i, /introduction/i, /basic/i, /example/i, /sample/i, /explained/i] },
];

const browserPermissionInputs = new Set(['mic', 'webcam']);

function countBy<T extends string>(items: T[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) out[item] = (out[item] ?? 0) + 1;
  return out;
}

function topEntries(counts: Record<string, number>, limit = 20): Array<{ key: string; count: number }> {
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

function cleanText(value: unknown): string {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

function deriveCategories(meta: MetaFile, passTypes: Record<string, number>, inputTypes: Record<string, number>): string[] {
  const haystack = [
    meta.name,
    meta.description,
    ...(meta.tags ?? []),
    ...Object.keys(passTypes),
    ...Object.keys(inputTypes),
  ].join(' ');

  const categories = categoryRules
    .filter((rule) => rule.terms.some((term) => term.test(haystack)))
    .map((rule) => rule.name);

  if ((passTypes.buffer ?? 0) > 0) categories.push('multi-pass-buffer');
  if ((passTypes.sound ?? 0) > 0 || (inputTypes.music ?? 0) > 0) categories.push('audio-sound');
  if ((inputTypes.texture ?? 0) > 0 || (inputTypes.cubemap ?? 0) > 0) categories.push('media-texture');
  if (categories.length === 0) categories.push('uncategorized');

  return [...new Set(categories)].sort();
}

function deriveRenderability(passTypes: Record<string, number>, inputTypes: Record<string, number>): ShaderRecord['renderability'] {
  if (!passTypes.image) return 'limited';
  if (Object.keys(inputTypes).some((type) => browserPermissionInputs.has(type))) return 'limited';
  if ((passTypes.buffer ?? 0) > 0 || Object.keys(inputTypes).length > 0 || (passTypes.sound ?? 0) > 0) return 'medium';
  return 'easy';
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function readJsonOptional<T>(file: string): Promise<T | undefined> {
  if (!existsSync(file)) return undefined;
  return readJson<T>(file);
}

async function main(): Promise<void> {
  const catalog = await readJson<CatalogFile>(join(dataDir, 'index.json'));
  const records: ShaderRecord[] = [];

  for (const entry of catalog.shaders) {
    const metaFile = join(dataDir, entry.folder, 'meta.json');
    if (!existsSync(metaFile)) continue;

    const meta = await readJson<MetaFile>(metaFile);
    const passes = meta.passes ?? [];
    const inputs = passes.flatMap((pass) => pass.inputs ?? []);
    const passTypes = countBy(passes.map((pass) => pass.type));
    const inputTypes = countBy(inputs.map((input) => input.type));
    const categories = deriveCategories(meta, passTypes, inputTypes);
    const description = cleanText(meta.description);
    const tags = meta.tags ?? entry.tags ?? [];

    records.push({
      id: meta.id,
      folder: entry.folder,
      name: meta.name,
      author: meta.author,
      likes: meta.likes ?? entry.likes,
      views: meta.views ?? entry.views,
      tags,
      categories,
      description,
      passTypes,
      inputTypes,
      passCount: passes.length,
      inputCount: inputs.length,
      hasThumbnail: Boolean(meta.thumbnail ?? entry.thumbnail),
      hasMirroredMedia: (meta.assets ?? []).some((asset) => asset.status === 'saved' || asset.status === 'exists'),
      renderability: deriveRenderability(passTypes, inputTypes),
      promptText: cleanText([
        meta.name,
        description,
        tags.join(', '),
        categories.join(', '),
        `passes:${Object.keys(passTypes).join(',')}`,
        `inputs:${Object.keys(inputTypes).join(',')}`,
      ].join(' | ')),
      url: `https://www.shadertoy.com/view/${meta.id}`,
    });
  }

  const allTags = records.flatMap((record) => record.tags);
  const allCategories = records.flatMap((record) => record.categories);
  const allPassTypes = records.flatMap((record) => Object.entries(record.passTypes).flatMap(([type, count]) => Array(count).fill(type)));
  const allInputTypes = records.flatMap((record) => Object.entries(record.inputTypes).flatMap(([type, count]) => Array(count).fill(type)));
  const descriptions = records.filter((record) => record.description.length > 0);
  const previewCapabilities = await readJsonOptional<PreviewCapabilityFile>(previewCapabilitiesFile);
  const knowledgeManifest = await readJsonOptional<KnowledgeManifest>(knowledgeManifestFile);

  const summary = {
    schemaVersion: 3,
    generatedAt: new Date().toISOString(),
    dataDir,
    total: records.length,
    descriptionCoverage: {
      withDescription: descriptions.length,
      withoutDescription: records.length - descriptions.length,
      percent: records.length ? Number(((descriptions.length / records.length) * 100).toFixed(1)) : 0,
    },
    topTags: topEntries(countBy(allTags), 30),
    topCategories: topEntries(countBy(allCategories), 30),
    passTypes: topEntries(countBy(allPassTypes), 20),
    inputTypes: topEntries(countBy(allInputTypes), 20),
    renderability: topEntries(countBy(records.map((record) => record.renderability)), 10),
    previewCapabilities: topEntries(previewCapabilities?.counts ?? {}, 10),
    knowledgeCoverage: {
      indexed: knowledgeManifest?.stats?.shader_count ?? 0,
      renderAvailable: knowledgeManifest?.stats?.render_available ?? 0,
      sourceAvailable: knowledgeManifest?.stats?.source_available ?? 0,
      structuredDrafts: knowledgeManifest?.stats?.status_counts?.structured_draft_from_generated_card ?? 0,
      previewCapabilityCounts: knowledgeManifest?.stats?.preview_capability_counts ?? previewCapabilities?.counts ?? {},
    },
    topAuthors: topEntries(countBy(records.map((record) => record.author || 'unknown')), 20),
    representativeSamples: pickRepresentativeSamples(records),
  };

  await mkdir(reportsDir, { recursive: true });
  await mkdir(docsDir, { recursive: true });
  await writeFile(join(reportsDir, 'shader-corpus-summary.json'), `${JSON.stringify(summary, null, 2)}\n`, 'utf8');
  await writeFile(
    join(reportsDir, 'shader-records.jsonl'),
    records.map((record) => JSON.stringify(record)).join('\n') + '\n',
    'utf8',
  );
  await writeFile(join(docsDir, 'Shader数据库分析.md'), renderMarkdown(summary, records), 'utf8');

  console.log(`[analysis] records=${records.length}`);
  console.log(`[analysis] wrote artifacts/reports/shader-corpus-summary.json`);
  console.log(`[analysis] wrote artifacts/reports/shader-records.jsonl`);
  console.log(`[analysis] wrote docs/生成报告/Shader数据库分析.md`);
}

function pickRepresentativeSamples(records: ShaderRecord[]): ShaderRecord[] {
  const picks: ShaderRecord[] = [];
  const add = (record: ShaderRecord | undefined) => {
    if (record && !picks.some((pick) => pick.id === record.id)) picks.push(record);
  };

  add(records.find((record) => record.renderability === 'easy' && record.categories.includes('water-fluid')));
  add(records.find((record) => record.renderability === 'easy' && record.categories.includes('raymarching-sdf')));
  add(records.find((record) => record.renderability !== 'limited' && record.categories.includes('multi-pass-buffer')));
  add(records.find((record) => record.renderability !== 'limited' && record.categories.includes('media-texture')));
  add(records.find((record) => record.renderability === 'easy' && record.categories.includes('fractal')));
  add(records.find((record) => record.renderability === 'easy' && record.categories.includes('cloud-atmosphere')));

  return picks.slice(0, 6);
}

function renderMarkdown(summary: ReturnType<typeof makeSummaryShape>, records: ShaderRecord[]): string {
  const samples = summary.representativeSamples as ShaderRecord[];
  return [
    '# Shader 数据库分析',
    '',
    `数据目录：\`${summary.dataDir}\``,
    '',
    `当前可用 shader：**${summary.total}**`,
    '',
    '## 元数据质量',
    '',
    `- 有描述：${summary.descriptionCoverage.withDescription}`,
    `- 无描述：${summary.descriptionCoverage.withoutDescription}`,
    `- 描述覆盖率：${summary.descriptionCoverage.percent}%`,
    '',
    '## 分类概览',
    '',
    '| 分类 | 数量 |',
    '|---|---:|',
    ...summary.topCategories.slice(0, 18).map((item) => `| ${item.key} | ${item.count} |`),
    '',
    '## 高频标签',
    '',
    '| 标签 | 数量 |',
    '|---|---:|',
    ...summary.topTags.slice(0, 20).map((item) => `| ${item.key} | ${item.count} |`),
    '',
    '## 技术结构',
    '',
    'Pass 类型：',
    '',
    ...summary.passTypes.map((item) => `- ${item.key}: ${item.count}`),
    '',
    '输入资源类型：',
    '',
    ...summary.inputTypes.map((item) => `- ${item.key}: ${item.count}`),
    '',
    '本地预览可渲染性：',
    '',
    ...summary.renderability.map((item) => `- ${item.key}: ${item.count}`),
    '',
    '预览能力矩阵：',
    '',
    ...summary.previewCapabilities.map((item) => `- ${item.key}: ${item.count}`),
    '',
    '## 知识库覆盖',
    '',
    `- 知识索引记录：${summary.knowledgeCoverage.indexed}`,
    `- 有本地源码目录：${summary.knowledgeCoverage.sourceAvailable}`,
    `- 有渲染截图引用：${summary.knowledgeCoverage.renderAvailable}`,
    `- 结构化草稿待人工复核：${summary.knowledgeCoverage.structuredDrafts}`,
    '',
    '## 代表样本',
    '',
    '| 名称 | ID | 分类 | 结构 | 本地预览 |',
    '|---|---|---|---|---|',
    ...samples.map((record) => {
      const structure = `${record.passCount} pass / ${record.inputCount} input`;
      return `| ${escapeCell(record.name)} | ${record.id} | ${escapeCell(record.categories.join(', '))} | ${structure} | ${record.renderability} |`;
    }),
    '',
    '## 面向 AI 检索的结论',
    '',
    '- 现有元数据足够支撑第一版 Shader 数据库：标题、作者、点赞、浏览量、标签、描述、pass 结构、输入资源类型、缩略图都已经具备。',
    '- 原始 tags 很有用，但不够统一；建议在入库时保存派生分类 `categories`，便于用户用自然语言检索。',
    '- `artifacts/reports/shader-records.jsonl` 已经把每个 shader 转成一行检索记录，里面包含 `promptText` 字段，可直接用于向量化或关键词检索。',
    '- 当前主知识库入口是 `curation/02-知识系统/机器索引/shader-index.json/jsonl`、`search-index.json` 和 `related-index.json`；CLI 用 `npm --prefix tooling run knowledge:query`，本地 AI 调用服务用 `npm --prefix tooling run knowledge:serve`。',
    '- `npm --prefix tooling run knowledge:validate`、`npm --prefix tooling run knowledge:regression` 和 `npm --prefix tooling run knowledge:smoke` 是当前知识库质量门禁，分别验证索引一致性、检索回归和 HTTP 服务关键端点。',
    '- `npm --prefix tooling run media:gaps` 会生成 `artifacts/reports/media-gap-report.json` 和 `docs/生成报告/媒体缺口报告.md`，用于追踪缺失媒体、镜像失败和后续补资源队列。',
    '- `npm --prefix tooling run curation:review-queue` 会生成 `artifacts/reports/review-queue.json` 和 `docs/生成报告/质量审计队列.md`，用于推进 Top 200 抽检、复杂技术二次深读和预览异常排查。',
    '- 生成式 AI 后续可以先检索相似 shader，再读取对应 `shader.json` 和 `.glsl`，用“参考结构 + 用户描述”生成新 shader。',
    '',
  ].join('\n');
}

function escapeCell(text: string): string {
  return text.replace(/\|/g, '\\|');
}

function makeSummaryShape() {
  return {
    generatedAt: '',
    schemaVersion: 3,
    dataDir: '',
    total: 0,
    descriptionCoverage: { withDescription: 0, withoutDescription: 0, percent: 0 },
    topTags: [] as Array<{ key: string; count: number }>,
    topCategories: [] as Array<{ key: string; count: number }>,
    passTypes: [] as Array<{ key: string; count: number }>,
    inputTypes: [] as Array<{ key: string; count: number }>,
    renderability: [] as Array<{ key: string; count: number }>,
    previewCapabilities: [] as Array<{ key: string; count: number }>,
    knowledgeCoverage: {
      indexed: 0,
      renderAvailable: 0,
      sourceAvailable: 0,
      structuredDrafts: 0,
      previewCapabilityCounts: {} as Record<string, number>,
    },
    topAuthors: [] as Array<{ key: string; count: number }>,
    representativeSamples: [] as ShaderRecord[],
  };
}

main().catch((err) => {
  console.error('[analysis:fatal]', err);
  process.exit(1);
});
