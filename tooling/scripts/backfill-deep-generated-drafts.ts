import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';

interface CatalogFile {
  shaders: CatalogEntry[];
}

interface CatalogEntry {
  id: string;
  folder: string;
  name: string;
  author: string;
  likes: number;
  views: number;
  tags: string[];
  url?: string;
}

interface MetaFile {
  id: string;
  name: string;
  author: string;
  description?: string;
  tags?: string[];
  url?: string;
  passes?: Array<{
    type: string;
    name: string;
    file: string;
    inputs?: Array<{ id: string; type: string; channel: number; filepath?: string }>;
    outputs?: Array<{ id: string; channel: number }>;
  }>;
  thumbnail?: string;
}

const repoRoot = process.cwd();
const dataDir = resolve(repoRoot, 'assets/love-top-1000');
const generatedDir = resolve(repoRoot, 'curation/03-批量草稿/草稿报告');
const deepRoot = resolve(repoRoot, 'curation/01-深读源文档');
const deepDir = join(deepRoot, '逐篇分析');
const force = process.argv.includes('--force');
const refreshDrafts = process.argv.includes('--refresh-drafts');
const limitArg = process.argv.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? Number.parseInt(limitArg.slice('--limit='.length), 10) : 0;

function safeName(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/[. ]+$/g, '').slice(0, 96) || 'shader';
}

function repoPath(file: string): string {
  return file.replace(repoRoot, '').replace(/^[/\\]/, '').replace(/\\/g, '/');
}

function escapeTableCell(value: string): string {
  return value.replace(/\|/g, '\\|').trim();
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

function parseSections(markdown: string): Record<string, string> {
  const sections: Record<string, string[]> = {};
  let current = '';
  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = heading[1].trim();
      sections[current] = [];
      continue;
    }
    if (current) sections[current].push(line);
  }
  return Object.fromEntries(Object.entries(sections).map(([key, lines]) => [key, lines.join('\n').trim()]));
}

function parseYaml(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line.trim());
    if (!match) continue;
    out[match[1]] = match[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

function parseGeneratedYaml(markdown: string): Record<string, string> {
  const block = /```yaml\s+([\s\S]*?)```/m.exec(markdown)?.[1] ?? '';
  return parseYaml(block);
}

function bulletLines(section: string): string[] {
  return section
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2).trim())
    .filter(Boolean);
}

function compact(value: string | undefined): string {
  return String(value ?? '').replace(/\r/g, '').replace(/\s+/g, ' ').trim();
}

async function generatedFileById(id: string): Promise<string | undefined> {
  const files = await readdir(generatedDir);
  const found = files.find((file) => file.startsWith(`${id}-`) && file.endsWith('.md'));
  return found ? join(generatedDir, found) : undefined;
}

async function deepIds(): Promise<Set<string>> {
  if (!existsSync(deepDir)) return new Set();
  const files = await readdir(deepDir);
  return new Set(files.filter((file) => file.endsWith('.md')).map((file) => file.split('-')[0]));
}

function passSummary(meta: MetaFile): string {
  const passes = meta.passes ?? [];
  if (passes.length === 0) return '- No pass metadata.';
  return [
    '| Pass | Type | File | Inputs | Outputs |',
    '|---|---|---|---|---|',
    ...passes.map((pass) => {
      const inputs = (pass.inputs ?? [])
        .map((input) => `${input.channel}:${input.type}${input.filepath ? ` ${input.filepath}` : ''}`)
        .join('<br>');
      const outputs = (pass.outputs ?? []).map((output) => `${output.channel}:${output.id}`).join('<br>');
      return `| ${pass.name} | ${pass.type} | \`${pass.file}\` | ${inputs || '-'} | ${outputs || '-'} |`;
    }),
  ].join('\n');
}

function renderList(items: string[], fallback: string): string {
  return items.length > 0 ? items.map((item) => `- ${item}`).join('\n') : `- ${fallback}`;
}

function renderDraft(
  entry: CatalogEntry,
  meta: MetaFile,
  generatedFile: string,
  generatedMarkdown: string,
): string {
  const sections = parseSections(generatedMarkdown);
  const header = parseGeneratedYaml(generatedMarkdown);
  const visualCategories = bulletLines(sections['视觉分类'] ?? '');
  const technicalCategories = bulletLines(sections['技术分类'] ?? '');
  const reusable = bulletLines(sections['可复用模式'] ?? '');
  const renderNotes = bulletLines(sections['渲染与复查备注'] ?? '');
  const originalDescription = compact(meta.description ?? sections['原始描述']);
  const tags = meta.tags ?? entry.tags ?? [];
  const generatedRel = repoPath(generatedFile);
  const localFolder = `assets/love-top-1000/${entry.folder}`;
  const thumbnail = `${localFolder}/${meta.thumbnail ?? 'thumbnail.jpg'}`;
  const passPattern = header.pass_pattern || 'unknown pass pattern';
  const complexity = header.complexity || 'unknown';

  const visualSummary = [
    visualCategories.length > 0
      ? `初步视觉判断：${entry.name} 主要归入 ${visualCategories.join('；')}。`
      : `初步视觉判断：${entry.name} 需要继续人工确认画面主题。`,
    tags.length > 0 ? `原始标签包括：${tags.join(', ')}。` : '',
    originalDescription ? `原始描述线索：${originalDescription}` : '',
    '这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。',
  ].filter(Boolean).join('\n\n');

  const codeUnderstanding = [
    `代码结构初判为 ${passPattern}，复杂度为 ${complexity}。`,
    technicalCategories.length > 0 ? `主要技术归类为：${technicalCategories.join('；')}。` : '',
    sections['代码阅读摘要'] ? sections['代码阅读摘要'] : '',
  ].filter(Boolean).join('\n\n');

  const limitations = [
    '这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。',
    '如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。',
    ...renderNotes,
  ];

  return [
    `# ${entry.name}`,
    '',
    '```yaml',
    `id: ${entry.id}`,
    `name: ${entry.name}`,
    `author: ${entry.author}`,
    `source_url: ${entry.url ?? meta.url ?? `https://www.shadertoy.com/view/${entry.id}`}`,
    `local_folder: ${localFolder}`,
    `thumbnail: ${thumbnail}`,
    'render_sample:',
    'deep_status: structured_draft_from_generated_card',
    `draft_source: ${generatedRel}`,
    '```',
    '',
    '## 简介',
    '',
    sections['重写简介']?.trim() || `${entry.name} 是一个需要继续人工复核的 Shadertoy 条目，目前已有 pass 结构、标签和代码信号，可先进入知识库检索链路。`,
    '',
    '## 视觉理解',
    '',
    visualSummary,
    '',
    '## 代码理解与教学拆解',
    '',
    '### 整体流程伪代码',
    '',
    '> 结构化草稿阶段不自动生成伪代码；必须阅读本地 GLSL，并先检查 `curation/01-深读源文档/公共逻辑/`。已有骨架时声明引用并写清本例差异，再使用带 `f` 前缀的函数式伪代码补全主流程和顺序标记。',
    '',
    '### 逻辑梳理',
    '',
    [passSummary(meta), codeUnderstanding].filter(Boolean).join('\n\n'),
    '',
    '### 关键算法',
    '',
    '> 待伪代码编号确定后，按相同编号展开源码函数、输入输出、数学含义和视觉作用。',
    '',
    '### 难点效果怎样形成',
    '',
    '> 待读取源码并确认关键算法后人工补写。',
    '',
    '## 其他信息',
    '',
    '### 可复用技巧',
    '',
    renderList(reusable, '先作为检索入口保留；人工复核源码后再沉淀具体技巧。'),
    '',
    '### 局限',
    '',
    renderList(limitations, '需要人工复查。'),
    '',
    '### 教学拆解建议',
    '',
    '- 对每个关键 pass 标出读什么输入、写什么状态、它如何影响下一 pass。',
    '- 读取本地 GLSL 后，把关键函数拆成小段，解释坐标、数据语义、循环/采样和输出之间的因果关系。',
    '- 把这个案例放进学习分类时，说明它和相邻案例的实现差异，而不是只按画面名称归类。',
    '',
    '### 后续复查重点',
    '',
    '- 打开本地预览确认缩略图和实时画面的主要差异。',
    '- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。',
    '- 判断它更适合作为视觉参考、算法参考还是工程结构参考。',
    '',
    '## 结构化初稿来源',
    '',
    `- Generated card: \`${generatedRel}\``,
    `- Local folder: \`${localFolder}\``,
    `- Thumbnail: \`${thumbnail}\``,
    '',
  ].join('\n');
}

async function deepFileMap(): Promise<Map<string, string>> {
  const files = await readdir(deepDir);
  const out = new Map<string, string>();
  for (const file of files.filter((item) => item.endsWith('.md'))) {
    out.set(file.split('-')[0], file);
  }
  return out;
}

async function structuredDraftIds(): Promise<Set<string>> {
  const files = await readdir(deepDir);
  const ids = new Set<string>();
  for (const file of files.filter((item) => item.endsWith('.md'))) {
    const text = await readFile(join(deepDir, file), 'utf8');
    if (text.includes('deep_status: structured_draft_from_generated_card')) {
      ids.add(file.split('-')[0]);
    }
  }
  return ids;
}

async function renderReadme(catalog: CatalogEntry[], ids: Set<string>): Promise<string> {
  const fileMap = await deepFileMap();
  const rows = catalog
    .filter((entry) => ids.has(entry.id))
    .map((entry) => {
      const file = fileMap.get(entry.id) ?? `${entry.id}-${safeName(entry.name)}.md`;
      return `| ${escapeTableCell(entry.name)} | \`逐篇分析/${file}\` |`;
    });

  return [
    '# Deep Shader Curation',
    '',
    '这里放真正结合截图、源码和 pass 结构写出来的深整理文档。',
    '',
    '`structured_draft_from_generated_card` 表示已经从全量机器整理卡转成可检索中文草稿，后续仍需要逐条截图和源码复核。',
    '',
    '## 当前批次',
    '',
    '- 批次：top-liked representative batches 001-051 + structured draft backfill',
    `- 状态：${ids.size} / ${catalog.length}`,
    '- 截图目录：`artifacts/render-samples/`',
    '- 文档目录：`curation/01-深读源文档/逐篇分析/`',
    '',
    '## 已深读 / 已入库草稿',
    '',
    '| Shader | 文档 |',
    '|---|---|',
    ...rows,
    '',
  ].join('\n');
}

async function main(): Promise<void> {
  const catalog = await readJson<CatalogFile>(join(dataDir, 'index.json'));
  const ids = await deepIds();
  const draftIds = refreshDrafts ? await structuredDraftIds() : new Set<string>();
  const missing = catalog.shaders.filter((entry) => force || !ids.has(entry.id) || draftIds.has(entry.id));
  const selected = limit > 0 ? missing.slice(0, limit) : missing;
  await mkdir(deepDir, { recursive: true });

  let written = 0;
  for (const entry of selected) {
    const generatedFile = await generatedFileById(entry.id);
    if (!generatedFile) {
      console.warn(`[deep-draft] missing generated card for ${entry.id} ${entry.name}`);
      continue;
    }
    const meta = await readJson<MetaFile>(join(dataDir, entry.folder, 'meta.json'));
    const generatedMarkdown = await readFile(generatedFile, 'utf8');
    const outFile = join(deepDir, `${entry.id}-${safeName(entry.name)}.md`);
    if (!force && existsSync(outFile) && !draftIds.has(entry.id)) continue;
    await writeFile(outFile, renderDraft(entry, meta, generatedFile, generatedMarkdown), 'utf8');
    ids.add(entry.id);
    written += 1;
    console.log(`[deep-draft] wrote ${repoPath(outFile)}`);
  }

  await writeFile(join(deepRoot, '说明.md'), await renderReadme(catalog.shaders, await deepIds()), 'utf8');
  console.log(`[deep-draft] wrote ${written} draft document(s)`);
}

main().catch((err) => {
  console.error('[deep-draft:fatal]', err);
  process.exit(1);
});
