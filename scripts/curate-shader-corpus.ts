import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';

interface CatalogFile {
  total?: number;
  shaders: CatalogEntry[];
}

interface CatalogEntry {
  id: string;
  folder: string;
  name: string;
  views: number;
  likes: number;
  author: string;
  published?: string;
  tags: string[];
  url?: string;
  shaderFile?: string;
  thumbnail?: string;
}

interface MetaFile {
  id: string;
  name: string;
  author: string;
  description?: string;
  tags?: string[];
  url?: string;
  views?: number;
  likes?: number;
  passes?: PassInfo[];
  assets?: Array<{ source: string; type: string; file?: string; status: string; error?: string }>;
  thumbnail?: string;
}

interface PassInfo {
  type: string;
  name: string;
  file: string;
  inputs?: Array<{ id: string; type: string; channel: number; filepath?: string }>;
  outputs?: Array<{ id: string; channel: number }>;
}

interface CodeFile {
  passName: string;
  passType: string;
  file: string;
  relativeFile: string;
  text: string;
  lines: number;
  bytes: number;
  error?: string;
}

interface CurationRecord {
  id: string;
  folder: string;
  name: string;
  author: string;
  sourceUrl: string;
  localFolder: string;
  likes: number;
  views: number;
  tags: string[];
  originalDescription: string;
  rewrittenDescription: string;
  visualCategories: string[];
  technicalCategories: string[];
  passPattern: string;
  inputTypes: Record<string, number>;
  passTypes: Record<string, number>;
  passCount: number;
  codeLines: number;
  codeBytes: number;
  codeHash: string;
  functionNames: string[];
  signalCounts: Record<string, number>;
  rightsFlags: string[];
  renderNotes: string[];
  complexity: 'low' | 'medium' | 'high';
  needsDeepDive: boolean;
  clusterKey: string;
  reportFile: string;
  thumbnail?: string;
  generatedAt: string;
}

interface BatchState {
  generatedAt: string;
  dataDir: string;
  outDir: string;
  total: number;
  processed: number;
  failed: number;
  lastId?: string;
  failures: Array<{ id: string; folder: string; error: string }>;
}

const args = new Set(process.argv.slice(2));
const getArgValue = (name: string): string | undefined => {
  const prefix = `${name}=`;
  const value = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
};

const dataDir = resolve(process.cwd(), getArgValue('--data-dir') ?? process.env.CURATION_DATA_DIR ?? 'assets/love-top-1000');
const outRoot = resolve(process.cwd(), getArgValue('--out-dir') ?? 'curation/generated');
const shaderOutDir = join(outRoot, 'shaders');
const force = args.has('--force');
const limit = Number(getArgValue('--limit') ?? 0);
const generatedAt = new Date().toISOString();

const visualRules: Array<{ key: string; label: string; terms: RegExp[] }> = [
  { key: 'water-ocean', label: '水体 / 海面', terms: [/water/i, /ocean/i, /\bsea\b/i, /wave/i, /river/i, /lake/i, /caustic/i, /subsurface/i] },
  { key: 'cloud-sky-atmosphere', label: '云 / 天空 / 大气', terms: [/cloud/i, /\bsky\b/i, /atmos/i, /fog/i, /mist/i, /weather/i, /sunset/i] },
  { key: 'terrain-nature', label: '地形 / 自然景观', terms: [/terrain/i, /mountain/i, /landscape/i, /forest/i, /tree/i, /plant/i, /grass/i, /desert/i, /canyon/i, /island/i] },
  { key: 'space-astronomy', label: '太空 / 星云 / 行星', terms: [/space/i, /star/i, /galax/i, /planet/i, /nebula/i, /black.?hole/i, /cosmic/i, /saturn/i, /moon/i] },
  { key: 'fractal-form', label: '分形形体', terms: [/fractal/i, /mandel/i, /julia/i, /menger/i, /klein/i, /apoll/i, /ifs/i, /kali/i] },
  { key: 'geometry-sdf-demo', label: '程序几何 / SDF 示例', terms: [/primitive/i, /\bsphere\b/i, /\bbox\b/i, /\btorus\b/i, /polyhedron/i, /distance.?field/i, /\bsdf\b/i] },
  { key: 'abstract-pattern', label: '抽象图案 / 程序纹理', terms: [/pattern/i, /truchet/i, /tiling/i, /tile/i, /lattice/i, /kaleidoscope/i, /voronoi/i, /spiral/i, /noise/i] },
  { key: 'fire-energy', label: '火焰 / 能量 / 发光体', terms: [/fire/i, /flame/i, /lava/i, /plasma/i, /glow/i, /laser/i, /lightning/i, /electric/i, /neon/i] },
  { key: 'fluid-smoke-particles', label: '流体 / 烟雾 / 粒子', terms: [/fluid/i, /smoke/i, /particle/i, /dust/i, /splash/i, /reaction.?diffusion/i, /advection/i] },
  { key: 'architecture-city', label: '建筑 / 城市 / 室内', terms: [/city/i, /building/i, /room/i, /street/i, /architecture/i, /corridor/i, /temple/i, /castle/i] },
  { key: 'creature-character', label: '生物 / 角色 / 有机体', terms: [/\bcreature\b/i, /\banimal\b/i, /\bperson\b/i, /\bhuman\b/i, /\bface\b/i, /\bhead\b/i, /\beye\b/i, /\borganism\b/i, /\bcell\b/i, /\bheart\b/i] },
  { key: 'ui-text-game', label: '文字 / UI / 游戏', terms: [/\btext\b/i, /\bfont\b/i, /\bascii\b/i, /\bui\b/i, /\bgui\b/i, /\bkeyboard\b/i, /\bgame\b/i, /\binteractive\b/i] },
  { key: 'postprocess-image', label: '后处理 / 图像滤镜', terms: [/\bblur\b/i, /\bbloom\b/i, /\bbokeh\b/i, /\bfilter\b/i, /\bedge\b/i, /\bdither\b/i, /\bantialias\b/i, /\bpostprocess\b/i, /\blens\b/i] },
];

const technicalRules: Array<{ key: string; label: string; terms: RegExp[] }> = [
  { key: 'raymarching', label: 'raymarching / sphere tracing', terms: [/raymarch/i, /sphere.?trac/i, /march\w*\s*\(/i, /castRay/i] },
  { key: 'sdf-distance-field', label: 'SDF / distance field', terms: [/\bsdf\b/i, /distance.?field/i, /\bsd[A-Z]\w+/i, /\bopUnion\b/i, /\bmap\s*\(\s*in\s+vec3/i] },
  { key: 'height-field', label: 'height-field / terrain tracing', terms: [/height.?field/i, /terrainMap/i, /heightMap/i, /mapH/i, /sea_octave/i, /getHeight/i] },
  { key: 'procedural-noise-fbm', label: 'procedural noise / fbm', terms: [/\bfbm\b/i, /noise\s*\(/i, /noised\s*\(/i, /hash\d?\s*\(/i, /simplex/i, /perlin/i] },
  { key: 'voronoi-cellular', label: 'Voronoi / cellular', terms: [/voronoi/i, /cellular/i, /iqnoise/i] },
  { key: 'fractal-iteration', label: 'fractal iteration / folding', terms: [/mandel/i, /julia/i, /fold/i, /fractal/i, /menger/i, /kali/i, /iterat/i] },
  { key: 'volumetric-rendering', label: 'volumetric rendering', terms: [/volume/i, /density/i, /cloudsMap/i, /raymarchCloud/i, /integrat/i, /scattering/i] },
  { key: 'lighting-materials', label: 'lighting / material shading', terms: [/normal/i, /specular/i, /fresnel/i, /reflection/i, /refraction/i, /brdf/i, /ambient.?occlusion/i, /shadow/i] },
  { key: 'path-ray-tracing', label: 'path tracing / ray tracing', terms: [/path.?trac/i, /ray.?trac/i, /monte.?carlo/i, /importance.?sampl/i, /bounces?/i] },
  { key: 'temporal-feedback', label: 'temporal feedback / accumulation', terms: [/iFrame/i, /texelFetch\s*\(\s*iChannel0/i, /previous frame/i, /reproject/i, /accumulat/i, /temporal/i] },
  { key: 'simulation', label: 'simulation / iterative state', terms: [/reaction.?diffusion/i, /advection/i, /laplacian/i, /velocity/i, /pressure/i, /fluid/i, /cellular automata/i] },
  { key: 'postprocess', label: 'postprocess / screen filter', terms: [/vignette/i, /bloom/i, /blur/i, /tonemap/i, /gamma/i, /color.?grade/i, /fxaa/i] },
  { key: 'audio-reactive', label: 'audio / sound reactive', terms: [/iChannel0.*music/i, /sound/i, /music/i, /fft/i, /spectrum/i, /mic/i] },
  { key: 'texture-sampling', label: 'texture / media sampling', terms: [/texture\s*\(\s*iChannel/i, /textureLod\s*\(\s*iChannel/i, /sampler/i] },
];

const unsupportedInputTypes = new Set(['video', 'music', 'musicstream', 'mic', 'webcam', 'sound', 'volume']);

function safeName(value: string): string {
  const cleaned = value.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/[. ]+$/g, '');
  return (cleaned || 'shader').slice(0, 96);
}

function toRepoPath(file: string): string {
  return file.replace(resolve(process.cwd()), '').replace(/^[/\\]/, '').replace(/\\/g, '/');
}

function cleanText(value: unknown): string {
  return String(value ?? '').replace(/\r/g, '').replace(/\s+/g, ' ').trim();
}

function countBy(items: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items.filter(Boolean)) out[item] = (out[item] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort((a, b) => a[0].localeCompare(b[0])));
}

function topEntries<T extends { likes: number; name: string }>(items: T[], limit: number): T[] {
  return [...items].sort((a, b) => b.likes - a.likes || a.name.localeCompare(b.name)).slice(0, limit);
}

function makeHash(text: string): string {
  return createHash('sha256').update(text).digest('hex').slice(0, 16);
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function readCodeFiles(shaderDir: string, passes: PassInfo[]): Promise<CodeFile[]> {
  const files: CodeFile[] = [];
  for (const pass of passes) {
    const file = join(shaderDir, pass.file);
    const relativeFile = toRepoPath(file);
    try {
      const text = await readFile(file, 'utf8');
      files.push({
        passName: pass.name,
        passType: pass.type,
        file,
        relativeFile,
        text,
        lines: text.split(/\r?\n/).length,
        bytes: Buffer.byteLength(text, 'utf8'),
      });
    } catch (err) {
      files.push({
        passName: pass.name,
        passType: pass.type,
        file,
        relativeFile,
        text: '',
        lines: 0,
        bytes: 0,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }
  return files;
}

function classifyByRules(
  rules: Array<{ key: string; label: string; terms: RegExp[] }>,
  haystack: string,
  fallback: string,
): string[] {
  const matches = rules
    .filter((rule) => rule.terms.some((term) => term.test(haystack)))
    .map((rule) => `${rule.key}: ${rule.label}`);
  return matches.length ? matches : [fallback];
}

function countSignal(haystack: string, regex: RegExp): number {
  const flags = regex.flags.includes('g') ? regex.flags : `${regex.flags}g`;
  return [...haystack.matchAll(new RegExp(regex.source, flags))].length;
}

function extractFunctions(code: string): string[] {
  const names = new Set<string>();
  const regex = /\b(?:void|float|int|bool|vec[234]|mat[234]|ivec[234]|bvec[234])\s+([A-Za-z_]\w*)\s*\(/g;
  for (const match of code.matchAll(regex)) {
    const name = match[1];
    if (!['if', 'for', 'while', 'switch'].includes(name)) names.add(name);
  }
  return [...names].sort().slice(0, 48);
}

function scanRights(text: string): string[] {
  const lower = text.toLowerCase();
  const flags: string[] = [];
  if (/cannot\s+use\s+this\s+work\s+to\s+train\s+ai|ai\s+training|train\s+ai/i.test(text)) flags.push('training-restricted');
  if (/copyright|all rights reserved/i.test(text)) flags.push('copyright-noted');
  if (/creative commons|cc-by|cc by|cc0/i.test(text)) flags.push('creative-commons-mentioned');
  if (/non[- ]?commercial|commercial purposes/i.test(text)) flags.push('commercial-use-restricted');
  if (/\bmit license\b|\blicensed under mit\b|\bpermission is hereby granted\b/i.test(text)) flags.push('mit-like');
  if (/do not distribute|cannot.*distribute|cannot.*share|cannot.*host/i.test(text)) flags.push('redistribution-restricted');
  return flags.length ? [...new Set(flags)].sort() : ['license-unknown'];
}

function derivePassPattern(passes: PassInfo[]): string {
  const passTypes = countBy(passes.map((pass) => pass.type));
  const hasImage = Boolean(passTypes.image);
  const bufferCount = passTypes.buffer ?? 0;
  const hasSound = Boolean(passTypes.sound);
  const hasCubemap = Boolean(passTypes.cubemap);
  const hasFeedback = passes.some((pass) => {
    const outputIds = new Set((pass.outputs ?? []).map((output) => output.id));
    return (pass.inputs ?? []).some((input) => input.type === 'buffer' && outputIds.has(input.id));
  });

  if (hasSound && !hasImage) return 'sound-only';
  if (hasCubemap) return bufferCount ? 'cubemap + buffer + image' : 'cubemap + image';
  if (bufferCount >= 3) return hasFeedback ? 'multi-buffer feedback renderer' : 'multi-buffer renderer';
  if (bufferCount > 0) return hasFeedback ? 'self-feedback buffer + image' : 'buffer + image';
  if (hasImage && passes.length === 1) return 'single image pass';
  return passes.map((pass) => pass.type).join(' + ') || 'unknown';
}

function deriveRenderNotes(passes: PassInfo[], codeFiles: CodeFile[], localThumbnail?: string): string[] {
  const inputs = passes.flatMap((pass) => pass.inputs ?? []);
  const inputTypes = new Set(inputs.map((input) => input.type));
  const notes: string[] = [];
  if (localThumbnail) notes.push(`thumbnail: ${localThumbnail}`);
  if (inputTypes.size === 0 || [...inputTypes].every((type) => type === 'buffer')) {
    notes.push('no external media dependency detected');
  }
  for (const type of [...inputTypes].sort()) {
    if (unsupportedInputTypes.has(type)) notes.push(`preview support limited by ${type} input`);
  }
  if (passes.some((pass) => pass.type === 'sound')) notes.push('contains sound pass; visual-only renderer will not fully validate it');
  if (codeFiles.some((file) => file.error)) notes.push('one or more GLSL files could not be read');
  if (codeFiles.reduce((sum, file) => sum + file.lines, 0) > 900) notes.push('large shader; manual follow-up recommended');
  return notes.length ? notes : ['basic local preview likely possible'];
}

function deriveComplexity(passes: PassInfo[], codeFiles: CodeFile[], technicalCategories: string[], renderNotes: string[]): CurationRecord['complexity'] {
  const lines = codeFiles.reduce((sum, file) => sum + file.lines, 0);
  const passCount = passes.length;
  const complexSignals = [
    passCount >= 4,
    lines >= 900,
    technicalCategories.some((item) => /path-ray-tracing|simulation|volumetric-rendering|temporal-feedback/.test(item)),
    renderNotes.some((note) => /limited|large|sound|could not/.test(note)),
  ].filter(Boolean).length;
  if (complexSignals >= 2) return 'high';
  if (complexSignals === 1 || passCount > 1 || lines > 450) return 'medium';
  return 'low';
}

function makeSignalCounts(code: string): Record<string, number> {
  return {
    bufferReads: countSignal(code, /texelFetch\s*\(\s*iChannel\d/g),
    textureSamples: countSignal(code, /texture(?:Lod)?\s*\(\s*iChannel\d/g),
    loops: countSignal(code, /\bfor\s*\(/g) + countSignal(code, /\bwhile\s*\(/g),
    noiseMentions: countSignal(code, /\b(?:fbm|noise|hash|voronoi|simplex|perlin)\b/gi),
    raymarchMentions: countSignal(code, /\b(?:raymarch|sphereTrace|castRay|march)\b/gi),
    sdfMentions: countSignal(code, /\b(?:sdf|sd[A-Z]\w+|distance field|map\s*\()\b/gi),
    lightingMentions: countSignal(code, /\b(?:normal|shadow|specular|fresnel|reflection|refraction|ambient|occlusion)\b/gi),
    derivativeMentions: countSignal(code, /\b(?:dFdx|dFdy|derivative|gradient|noised|smoothstepd)\b/gi),
  };
}

function phraseFromCategories(visualCategories: string[], technicalCategories: string[], name: string): string {
  const visual = visualCategories.join(' ');
  const technical = technicalCategories.join(' ');
  if (/water-ocean/.test(visual)) return '程序化水体或海面效果';
  if (/terrain-nature/.test(visual) && /cloud-sky-atmosphere/.test(visual)) return '自然景观场景，包含地形、天空或云层';
  if (/terrain-nature/.test(visual)) return '程序化自然地形或植被场景';
  if (/space-astronomy/.test(visual)) return '太空、星云或天体视觉效果';
  if (/fractal-form/.test(visual)) return '分形结构或迭代形体效果';
  if (/fluid-smoke-particles/.test(visual)) return '流体、烟雾或粒子类动态效果';
  if (/fire-energy/.test(visual)) return '火焰、能量或发光体效果';
  if (/ui-text-game/.test(visual)) return '文字、UI 或交互游戏类 shader';
  if (/postprocess-image/.test(visual)) return '图像后处理或屏幕滤镜效果';
  if (/raymarching|sdf-distance-field/.test(technical)) return '以程序几何为核心的三维 shader';
  return `${name} 相关的程序视觉效果`;
}

function makeDescription(
  entry: CatalogEntry,
  visualCategories: string[],
  technicalCategories: string[],
  passPattern: string,
  inputTypes: Record<string, number>,
): string {
  const subject = phraseFromCategories(visualCategories, technicalCategories, entry.name);
  const technical = technicalCategories.slice(0, 4).map((item) => item.split(': ')[1] ?? item).join('、');
  const inputs = Object.keys(inputTypes).filter((type) => type !== 'buffer');
  const dependency = inputs.length
    ? `它还会采样 ${inputs.join('、')} 等外部输入资源。`
    : '它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。';
  return `${entry.name} 是一个${subject}。代码结构属于 ${passPattern}，主要技术线索包括 ${technical || '基础片元着色和程序化计算'}。${dependency}在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。`;
}

function makeReusePatterns(technicalCategories: string[], passPattern: string, inputTypes: Record<string, number>): string[] {
  const text = `${technicalCategories.join(' ')} ${passPattern}`;
  const patterns: string[] = [];
  if (/raymarching|sdf-distance-field/.test(text)) patterns.push('用距离场或 raymarching 把几何体直接写在片元着色器里。');
  if (/height-field/.test(text)) patterns.push('用高度场求交和法线估计构造地形、水面或海面。');
  if (/procedural-noise-fbm/.test(text)) patterns.push('用 hash/noise/fbm 叠加出自然纹理、形变和细节。');
  if (/volumetric-rendering/.test(text)) patterns.push('用密度场积分塑造云、雾、烟或体积光。');
  if (/temporal-feedback/.test(text)) patterns.push('用上一帧 buffer 做时间积累、反馈或稳定采样。');
  if (/postprocess/.test(text)) patterns.push('把最终调色、暗角、bloom、gamma 等放在末端 pass。');
  if (Object.keys(inputTypes).some((type) => type !== 'buffer')) patterns.push('把外部纹理/音频/视频等输入当作可替换资源层。');
  return patterns.length ? patterns : ['保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。'];
}

function makeClusterKey(visualCategories: string[], technicalCategories: string[], passPattern: string): string {
  const visual = (visualCategories[0] ?? 'uncategorized').split(':')[0];
  const tech = (technicalCategories[0] ?? 'unknown').split(':')[0];
  const pass = passPattern.includes('buffer') ? 'buffered' : passPattern.includes('single') ? 'single-pass' : 'other-pass';
  return `${visual} / ${tech} / ${pass}`;
}

async function analyzeShader(entry: CatalogEntry): Promise<CurationRecord> {
  const shaderDir = join(dataDir, entry.folder);
  const meta = await readJson<MetaFile>(join(shaderDir, 'meta.json'));
  const passes = meta.passes ?? [];
  const codeFiles = await readCodeFiles(shaderDir, passes);
  const code = codeFiles.map((file) => file.text).join('\n\n');
  const functionNames = extractFunctions(code);
  const visualHaystack = [
    entry.name,
    meta.name,
    meta.description,
    ...(entry.tags ?? []),
    ...(meta.tags ?? []),
    ...functionNames,
  ].join('\n');
  const technicalHaystack = [
    visualHaystack,
    code,
  ].join('\n');
  const passTypes = countBy(passes.map((pass) => pass.type));
  const inputTypes = countBy(passes.flatMap((pass) => pass.inputs ?? []).map((input) => input.type));
  const visualCategories = classifyByRules(visualRules, visualHaystack, 'uncategorized: 未归类视觉效果');
  const technicalCategories = classifyByRules(technicalRules, technicalHaystack, 'basic-fragment-shader: 基础片元着色');
  const passPattern = derivePassPattern(passes);
  const thumbnailFile = meta.thumbnail ?? entry.thumbnail;
  const thumbnailPath = thumbnailFile ? toRepoPath(join(shaderDir, thumbnailFile)) : undefined;
  const renderNotes = deriveRenderNotes(passes, codeFiles, thumbnailPath);
  const complexity = deriveComplexity(passes, codeFiles, technicalCategories, renderNotes);
  const rewrittenDescription = makeDescription(entry, visualCategories, technicalCategories, passPattern, inputTypes);
  const codeHash = makeHash(code || JSON.stringify(meta));
  const codeLines = codeFiles.reduce((sum, file) => sum + file.lines, 0);
  const codeBytes = codeFiles.reduce((sum, file) => sum + file.bytes, 0);
  const reportFile = `curation/generated/shaders/${entry.id}-${safeName(entry.name)}.md`;
  const rightsFlags = scanRights([meta.description, code].join('\n'));
  const needsDeepDive = complexity === 'high' || codeLines > 800 || passes.length > 3;
  const clusterKey = makeClusterKey(visualCategories, technicalCategories, passPattern);

  return {
    id: meta.id || entry.id,
    folder: entry.folder,
    name: meta.name || entry.name,
    author: meta.author || entry.author,
    sourceUrl: meta.url ?? entry.url ?? `https://www.shadertoy.com/view/${entry.id}`,
    localFolder: toRepoPath(shaderDir),
    likes: meta.likes ?? entry.likes,
    views: meta.views ?? entry.views,
    tags: meta.tags ?? entry.tags ?? [],
    originalDescription: cleanText(meta.description),
    rewrittenDescription,
    visualCategories,
    technicalCategories,
    passPattern,
    inputTypes,
    passTypes,
    passCount: passes.length,
    codeLines,
    codeBytes,
    codeHash,
    functionNames,
    signalCounts: makeSignalCounts(code),
    rightsFlags,
    renderNotes,
    complexity,
    needsDeepDive,
    clusterKey,
    reportFile,
    thumbnail: thumbnailPath,
    generatedAt,
  };
}

function renderPassTable(meta: MetaFile): string[] {
  const passes = meta.passes ?? [];
  if (!passes.length) return ['- 未发现 pass 结构。'];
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
  ];
}

function renderCodeTable(codeFiles: CodeFile[]): string[] {
  if (!codeFiles.length) return ['- 未发现可读取的 GLSL 文件。'];
  return [
    '| Pass | Type | File | Lines | Bytes | Read status |',
    '|---|---|---|---:|---:|---|',
    ...codeFiles.map((file) => `| ${file.passName} | ${file.passType} | \`${file.relativeFile}\` | ${file.lines} | ${file.bytes} | ${file.error ? `error: ${file.error}` : 'ok'} |`),
  ];
}

function renderShaderReport(record: CurationRecord, meta: MetaFile, codeFiles: CodeFile[]): string {
  const reusePatterns = makeReusePatterns(record.technicalCategories, record.passPattern, record.inputTypes);
  const functions = record.functionNames.length ? record.functionNames.map((name) => `\`${name}\``).join(', ') : '未提取到明显函数名';
  const signalLines = Object.entries(record.signalCounts).map(([key, value]) => `- ${key}: ${value}`);
  return [
    `# ${record.name}`,
    '',
    '```yaml',
    `id: ${record.id}`,
    `name: ${JSON.stringify(record.name)}`,
    `author: ${JSON.stringify(record.author)}`,
    `source_url: ${record.sourceUrl}`,
    `local_folder: ${record.localFolder}`,
    `thumbnail: ${record.thumbnail ?? ''}`,
    `likes: ${record.likes}`,
    `views: ${record.views}`,
    `pass_pattern: ${JSON.stringify(record.passPattern)}`,
    `complexity: ${record.complexity}`,
    `cluster_key: ${JSON.stringify(record.clusterKey)}`,
    `code_hash: ${record.codeHash}`,
    `needs_deep_dive: ${record.needsDeepDive}`,
    '```',
    '',
    '## 重写简介',
    '',
    record.rewrittenDescription,
    '',
    '## 视觉分类',
    '',
    ...record.visualCategories.map((item) => `- ${item}`),
    '',
    '## 技术分类',
    '',
    ...record.technicalCategories.map((item) => `- ${item}`),
    '',
    '## Pass 与资源',
    '',
    ...renderPassTable(meta),
    '',
    `- Pass 数：${record.passCount}`,
    `- Pass 类型：${Object.entries(record.passTypes).map(([key, count]) => `${key} x${count}`).join(', ') || 'unknown'}`,
    `- 输入类型：${Object.entries(record.inputTypes).map(([key, count]) => `${key} x${count}`).join(', ') || 'none'}`,
    '',
    '## 代码阅读摘要',
    '',
    `- GLSL 行数：${record.codeLines}`,
    `- GLSL 字节数：${record.codeBytes}`,
    `- 主要函数名：${functions}`,
    '',
    ...signalLines,
    '',
    '## 可复用模式',
    '',
    ...reusePatterns.map((item) => `- ${item}`),
    '',
    '## 渲染与复查备注',
    '',
    ...record.renderNotes.map((item) => `- ${item}`),
    '',
    '## 权利与用途标记',
    '',
    ...record.rightsFlags.map((item) => `- ${item}`),
    '',
    '这些标记只用于后续训练、公开数据集、再分发或商业派生流程过滤；本项目当前阶段仍可做本地 AI 辅助阅读、归纳和个人理解笔记。',
    '',
    '## 原始描述',
    '',
    record.originalDescription || '(none)',
    '',
    '## 原始标签',
    '',
    record.tags.length ? record.tags.map((tag) => `- ${tag}`).join('\n') : '- none',
    '',
    '## 代码文件',
    '',
    ...renderCodeTable(codeFiles),
    '',
    '<!-- generated by scripts/curate-shader-corpus.ts -->',
    '',
  ].join('\n');
}

function renderCategoryMerge(records: CurationRecord[]): string {
  const groups = new Map<string, CurationRecord[]>();
  for (const record of records) {
    const group = groups.get(record.clusterKey) ?? [];
    group.push(record);
    groups.set(record.clusterKey, group);
  }

  const sortedGroups = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]));
  const lines: string[] = [
    '# Shader 分类合并报告',
    '',
    `生成时间：${generatedAt}`,
    '',
    `处理数量：${records.length}`,
    '',
    '这个文件用于把大量相似 shader 合并成可管理的知识簇。它不是删除重复项，而是给后续数据库提供“同类效果”的归并入口。',
    '',
    '## 总览',
    '',
    '| 合并簇 | 数量 | 代表 Shader |',
    '|---|---:|---|',
  ];

  for (const [key, items] of sortedGroups) {
    const reps = topEntries(items, 5).map((item) => `${item.name} (${item.id})`).join(', ');
    lines.push(`| ${key} | ${items.length} | ${reps} |`);
  }

  lines.push('', '## 详细分组', '');
  for (const [key, items] of sortedGroups) {
    const visual = countBy(items.flatMap((item) => item.visualCategories.map((cat) => cat.split(':')[0])));
    const technical = countBy(items.flatMap((item) => item.technicalCategories.map((cat) => cat.split(':')[0])));
    lines.push(`### ${key}`, '');
    lines.push(`- 数量：${items.length}`);
    lines.push(`- 视觉标签：${Object.entries(visual).map(([name, count]) => `${name} x${count}`).join(', ')}`);
    lines.push(`- 技术标签：${Object.entries(technical).map(([name, count]) => `${name} x${count}`).join(', ')}`);
    lines.push('- 代表条目：');
    for (const item of topEntries(items, 12)) {
      lines.push(`  - [${item.name}](shaders/${basename(item.reportFile)}) - ${item.id}, likes ${item.likes}`);
    }
    lines.push('');
  }

  return `${lines.join('\n')}\n`;
}

function renderIndex(records: CurationRecord[], state: BatchState): string {
  const high = records.filter((record) => record.complexity === 'high').length;
  const medium = records.filter((record) => record.complexity === 'medium').length;
  const low = records.filter((record) => record.complexity === 'low').length;
  return [
    '# 批量整理草稿索引',
    '',
    `生成时间：${generatedAt}`,
    '',
    '这个目录是早期批量整理草稿层，用于追溯自动扫描、分类合并和结构化记录。用户学习请优先阅读 `docs/用户阅读/阅读入口.md`，权威逐篇深读请看 `curation/deep-generated/shaders/`。',
    '',
    `处理数量：${records.length}`,
    `失败数量：${state.failed}`,
    '',
    '## 复杂度',
    '',
    `- 高：${high}`,
    `- 中：${medium}`,
    `- 低：${low}`,
    '',
    '## 输出文件',
    '',
    '- `shaders/`: 每个 Shader 的批量整理报告。',
    '- `records.json`: 结构化整理结果。',
    '- `descriptions.jsonl`: 可导入数据库的重写简介。',
    '- `category-merge.md`: 同类效果的分类合并报告。',
    '- `state.json`: 本次批处理状态。',
    '',
    '## 点赞数前 50',
    '',
    '| Shader | 点赞 | 合并簇 | 复杂度 |',
    '|---|---:|---|---|',
    ...topEntries(records, 50).map((record) => `| [${record.name}](shaders/${basename(record.reportFile)}) | ${record.likes} | ${record.clusterKey} | ${record.complexity} |`),
    '',
  ].join('\n');
}

async function writeRecord(record: CurationRecord): Promise<void> {
  const shaderDir = join(dataDir, record.folder);
  const meta = await readJson<MetaFile>(join(shaderDir, 'meta.json'));
  const codeFiles = await readCodeFiles(shaderDir, meta.passes ?? []);
  const outFile = resolve(process.cwd(), record.reportFile);
  if (!force && existsSync(outFile)) return;
  await mkdir(join(outRoot, 'shaders'), { recursive: true });
  await writeFile(outFile, renderShaderReport(record, meta, codeFiles), 'utf8');
}

async function main(): Promise<void> {
  await mkdir(shaderOutDir, { recursive: true });
  const catalog = await readJson<CatalogFile>(join(dataDir, 'index.json'));
  const entries = limit > 0 ? catalog.shaders.slice(0, limit) : catalog.shaders;
  const records: CurationRecord[] = [];
  const state: BatchState = {
    generatedAt,
    dataDir,
    outDir: outRoot,
    total: entries.length,
    processed: 0,
    failed: 0,
    failures: [],
  };

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    try {
      const record = await analyzeShader(entry);
      await writeRecord(record);
      records.push(record);
      state.processed += 1;
      state.lastId = entry.id;
      console.log(`[curation] ${String(i + 1).padStart(3, '0')}/${entries.length} ${entry.id} ${entry.name} ok`);
    } catch (err) {
      const error = err instanceof Error ? err.message : String(err);
      state.failed += 1;
      state.failures.push({ id: entry.id, folder: entry.folder, error });
      console.log(`[curation] ${String(i + 1).padStart(3, '0')}/${entries.length} ${entry.id} ${entry.name} failed: ${error}`);
    }
    await writeFile(join(outRoot, 'state.json'), JSON.stringify(state, null, 2), 'utf8');
  }

  const descriptions = records.map((record) => ({
    id: record.id,
    name: record.name,
    author: record.author,
    rewrittenDescription: record.rewrittenDescription,
    visualCategories: record.visualCategories,
    technicalCategories: record.technicalCategories,
    clusterKey: record.clusterKey,
    reportFile: record.reportFile,
  }));

  await writeFile(join(outRoot, 'records.json'), JSON.stringify(records, null, 2), 'utf8');
  await writeFile(join(outRoot, 'descriptions.jsonl'), descriptions.map((item) => JSON.stringify(item)).join('\n') + '\n', 'utf8');
  await writeFile(join(outRoot, 'category-merge.md'), renderCategoryMerge(records), 'utf8');
  await writeFile(join(outRoot, 'README.md'), renderIndex(records, state), 'utf8');
  await writeFile(join(outRoot, 'state.json'), JSON.stringify(state, null, 2), 'utf8');

  console.log(`[curation] complete processed=${state.processed} failed=${state.failed}`);
  console.log(`[curation] wrote ${toRepoPath(outRoot)}`);
}

main().catch((err) => {
  console.error('[curation:fatal]', err);
  process.exit(1);
});
