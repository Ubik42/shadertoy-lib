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
const outRoot = resolve(process.cwd(), 'curation', 'queue');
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
  await writeFile(join(outDir, 'packet.md'), packet, 'utf8');
  await writeFile(join(outDir, 'meta.json'), JSON.stringify({ entry, meta, codeSummary }, null, 2), 'utf8');

  console.log(`[curation] wrote ${join(outDir, 'packet.md')}`);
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
    `# Curation Packet: ${entry.name}`,
    '',
    '## Identity',
    '',
    `- ID: \`${entry.id}\``,
    `- Author: ${entry.author}`,
    `- Source: ${entry.url ?? meta.url ?? ''}`,
    `- Local folder: \`${join('assets/love-top-1000', entry.folder).replace(/\\/g, '/')}\``,
    `- Likes/views: ${entry.likes} / ${entry.views}`,
    `- Tags: ${(entry.tags ?? []).join(', ')}`,
    '',
    '## Original Description',
    '',
    meta.description?.trim() || '(none)',
    '',
    '## Visual Evidence',
    '',
    `- Thumbnail: \`${join('assets/love-top-1000', entry.folder, meta.thumbnail ?? entry.thumbnail ?? 'thumbnail.jpg').replace(/\\/g, '/')}\``,
    `- Existing sample screenshot if any: \`artifacts/render-samples/${entry.id}-${safe(entry.name)}.png\``,
    '',
    '## Pass Structure',
    '',
    '| Pass | Type | File | Inputs | Outputs |',
    '|---|---|---|---|---|',
    ...passes.map((pass) => {
      const ins = (pass.inputs ?? []).map((input) => `${input.channel}:${input.type}${input.filepath ? ` ${input.filepath}` : ''}`).join('<br>');
      const outs = (pass.outputs ?? []).map((output) => `${output.channel}:${output.id}`).join('<br>');
      return `| ${pass.name} | ${pass.type} | \`${pass.file}\` | ${ins || '-'} | ${outs || '-'} |`;
    }),
    '',
    '## Code Files',
    '',
    '| Pass | Type | File | Lines | Bytes |',
    '|---|---|---|---:|---:|',
    ...codeSummary.map((code) => `| ${code.pass} | ${code.type} | \`${code.file}\` | ${code.lines} | ${code.bytes} |`),
    '',
    '## Input Resource Summary',
    '',
    inputs.length
      ? inputs.map((input) => `- ${input.pass} channel ${input.channel}: ${input.type}${input.filepath ? ` -> ${input.filepath}` : ''}`).join('\n')
      : '- No external inputs.',
    '',
    '## Curation Tasks',
    '',
    '- [ ] Inspect screenshot/thumbnail and describe what is actually visible.',
    '- [ ] Read code and identify the core rendering mechanism.',
    '- [ ] Rewrite description in our own words.',
    '- [ ] Assign visual categories.',
    '- [ ] Assign technical categories.',
    '- [ ] Note renderability and missing runtime support.',
    '- [ ] Mark rights/license/training restrictions.',
    '- [ ] Decide whether this shader needs a deep-dive document.',
    '',
    '## Draft Knowledge Card',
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
