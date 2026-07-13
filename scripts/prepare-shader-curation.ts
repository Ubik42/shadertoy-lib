import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
  thumbnail?: string;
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
  assets?: Array<{ source: string; type: string; file?: string; status: string; error?: string }>;
  thumbnail?: string;
}

const dataDir = resolve(process.cwd(), process.env.CURATION_DATA_DIR ?? 'assets/love-top-1000');
const outRoot = resolve(process.cwd(), 'curation', '99-历史归档', '分析包队列');
const query = process.argv[2];

function safe(value: string): string {
  return value.replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 96);
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

function findEntry(catalog: CatalogEntry[], value: string): CatalogEntry | undefined {
  return catalog.find((entry) => {
    return entry.id === value || entry.folder === value || entry.name.toLowerCase() === value.toLowerCase();
  });
}

async function main(): Promise<void> {
  if (!query) {
    throw new Error('Usage: npm run curation:prepare -- <shader-id|folder|name>');
  }

  const catalog = await readJson<CatalogFile>(join(dataDir, 'index.json'));
  const entry = findEntry(catalog.shaders, query);
  if (!entry) throw new Error(`Shader not found: ${query}`);

  const shaderDir = join(dataDir, entry.folder);
  const meta = await readJson<MetaFile>(join(shaderDir, 'meta.json'));
  const outDir = join(outRoot, `${entry.id}-${safe(entry.name)}`);
  await mkdir(outDir, { recursive: true });

  const codeFiles = (meta.passes ?? [])
    .filter((pass) => existsSync(join(shaderDir, pass.file)))
    .map((pass) => ({ pass, file: join(shaderDir, pass.file) }));

  const codeSummary = [];
  for (const item of codeFiles) {
    const code = await readFile(item.file, 'utf8');
    codeSummary.push({
      pass: item.pass.name,
      type: item.pass.type,
      file: item.pass.file,
      lines: code.split('\n').length,
      bytes: Buffer.byteLength(code, 'utf8'),
    });
  }

  const packet = renderPacket(entry, meta, codeSummary);
  await writeFile(join(outDir, '分析包.md'), packet, 'utf8');
  await writeFile(join(outDir, 'meta.json'), JSON.stringify({ entry, meta, codeSummary }, null, 2), 'utf8');

  console.log(`[curation] wrote ${join(outDir, '分析包.md')}`);
}

function renderPacket(
  entry: CatalogEntry,
  meta: MetaFile,
  codeSummary: Array<{ pass: string; type: string; file: string; lines: number; bytes: number }>,
): string {
  const passes = meta.passes ?? [];
  const inputs = passes.flatMap((pass) => {
    return (pass.inputs ?? []).map((input) => ({ pass: pass.name, ...input }));
  });

  return [
    `# 整理分析包：${entry.name}`,
    '',
    '## 基本信息',
    '',
    `- ID: \`${entry.id}\``,
    `- 作者：${entry.author}`,
    `- 原始网址：${entry.url ?? meta.url ?? ''}`,
    `- 本地目录：\`${join('assets/love-top-1000', entry.folder).replace(/\\/g, '/')}\``,
    `- 点赞/浏览：${entry.likes} / ${entry.views}`,
    `- 原始标签：${(entry.tags ?? []).join(', ')}`,
    '',
    '## 原始描述',
    '',
    meta.description?.trim() || '(none)',
    '',
    '## 视觉证据',
    '',
    `- 缩略图：\`${join('assets/love-top-1000', entry.folder, meta.thumbnail ?? entry.thumbnail ?? 'thumbnail.jpg').replace(/\\/g, '/')}\``,
    `- 已有本地截图：\`artifacts/render-samples/${entry.id}-${safe(entry.name)}.png\``,
    '',
    '## Pass 结构',
    '',
    '| Pass | 类型 | 文件 | 输入 | 输出 |',
    '|---|---|---|---|---|',
    ...passes.map((pass) => {
      const ins = (pass.inputs ?? []).map((input) => `${input.channel}:${input.type}${input.filepath ? ` ${input.filepath}` : ''}`).join('<br>');
      const outs = (pass.outputs ?? []).map((output) => `${output.channel}:${output.id}`).join('<br>');
      return `| ${pass.name} | ${pass.type} | \`${pass.file}\` | ${ins || '-'} | ${outs || '-'} |`;
    }),
    '',
    '## 代码文件',
    '',
    '| Pass | 类型 | 文件 | 行数 | 字节 |',
    '|---|---|---|---:|---:|',
    ...codeSummary.map((code) => `| ${code.pass} | ${code.type} | \`${code.file}\` | ${code.lines} | ${code.bytes} |`),
    '',
    '## 输入资源摘要',
    '',
    inputs.length
      ? inputs.map((input) => `- ${input.pass} channel ${input.channel}: ${input.type}${input.filepath ? ` -> ${input.filepath}` : ''}`).join('\n')
      : '- 没有外部输入。',
    '',
    '## 整理任务',
    '',
    '- [ ] 查看截图/缩略图，描述实际可见效果。',
    '- [ ] 阅读源码，识别核心渲染机制。',
    '- [ ] 用自己的话重写简介。',
    '- [ ] 填写视觉分类。',
    '- [ ] 填写技术分类。',
    '- [ ] 记录本地可渲染性和缺失运行支持。',
    '- [ ] 标记授权、许可、训练或再分发限制。',
    '- [ ] 判断是否需要单独深读文档。',
    '',
    '## 知识卡草稿',
    '',
    '```yaml',
    `id: ${entry.id}`,
    `name: ${JSON.stringify(entry.name)}`,
    `author: ${JSON.stringify(entry.author)}`,
    `source_url: ${entry.url ?? meta.url ?? ''}`,
    `local_folder: assets/love-top-1000/${entry.folder}`,
    'visual_summary:',
    'rewritten_description:',
    'visual_categories: []',
    'technical_categories: []',
    'pass_structure:',
    'inputs:',
    'render_validation:',
    'core_techniques: []',
    'reuse_patterns: []',
    'generation_guidance:',
    'limitations:',
    'rights_notes:',
    'needs_deep_dive: false',
    '```',
    '',
  ].join('\n');
}

main().catch((err) => {
  console.error('[curation:fatal]', err);
  process.exit(1);
});
