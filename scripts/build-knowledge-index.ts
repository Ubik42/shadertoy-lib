import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, unlink, writeFile } from 'node:fs/promises';
import { basename, dirname, join, relative, resolve } from 'node:path';

interface PassInfo {
  type: string;
  name?: string;
  file?: string;
  inputs?: Array<{ id?: string; type: string; channel?: number; filepath?: string; previewfilepath?: string }>;
  outputs?: Array<{ id?: string; channel?: number }>;
}

interface LocalMetaFile {
  id?: string;
  name?: string;
  author?: string;
  description?: string;
  tags?: string[];
  views?: number;
  likes?: number;
  passes?: PassInfo[];
  thumbnail?: string;
  url?: string;
}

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

type MediaMap = Record<string, string | string[]>;

interface MediaMapFile {
  assets?: MediaMap;
}

type PreviewCapabilityStatus =
  | 'complete'
  | 'visual-only'
  | 'missing-media'
  | 'unsupported-audio'
  | 'unsupported-video'
  | 'unsupported-volume';

interface PreviewCapabilityRecord {
  id: string;
  name: string;
  local_folder: string;
  status: PreviewCapabilityStatus;
  label: string;
  severity: 'ok' | 'warning' | 'blocked';
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  supported_inputs: string[];
  unsupported_inputs: string[];
  missing_media_inputs: string[];
  notes: string[];
}

interface PreviewCapabilityFile {
  schema_version: 1;
  generated_at: string;
  total: number;
  counts: Record<PreviewCapabilityStatus, number>;
  capabilities: PreviewCapabilityRecord[];
}

interface KnowledgeRecord {
  schema_version: 1;
  sequence: number;
  id: string;
  name: string;
  zh_subtitle: string;
  author: string;
  source_url: string;
  document_path: string;
  local_folder: string;
  render_sample: string;
  render_available: boolean;
  source_available: boolean;
  source_files: string[];
  likes: number | null;
  views: number | null;
  shadertoy_tags: string[];
  topics: string[];
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  pass_names: string[];
  preview_capability: PreviewCapabilityStatus;
  preview_capability_label: string;
  preview_capability_notes: string[];
  missing_media_inputs: string[];
  unsupported_inputs: string[];
  deep_status: string;
  rights_flags: string[];
  original_description: string;
  visual_summary: string;
  code_understanding: string;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
  second_pass_review: string;
  quality_audit: string;
  ai_context: string;
}

interface TopicRule {
  id: string;
  title: string;
  description: string;
  learning_use: string;
  terms: RegExp[];
}

interface TopicRecord {
  id: string;
  title: string;
  description: string;
  learning_use: string;
  count: number;
  records: Array<{
    id: string;
    name: string;
    zh_subtitle: string;
    author: string;
    document_path: string;
    render_sample: string;
    summary: string;
    likes: number | null;
  }>;
}

interface TopicOverride {
  add?: string[];
  remove?: string[];
}

interface TopicOverrideFile {
  schema_version: 1;
  updated_at: string;
  overrides: Record<string, TopicOverride>;
}

interface SearchRecord {
  id: string;
  name: string;
  zh_subtitle: string;
  document_path: string;
  topics: string[];
  shadertoy_tags: string[];
  preview_capability: PreviewCapabilityStatus;
  summary: string;
}

interface SearchPosting {
  id: string;
  weight: number;
}

interface SubtitleRecord {
  id: string;
  name: string;
  zh_subtitle: string;
  source: 'deep-summary' | 'metadata-rules';
  author: string;
  likes: number | null;
  tags: string[];
  topics: string[];
  document_path?: string;
  local_folder: string;
}

const repoRoot = resolve(process.cwd());
const getArgValue = (name: string): string | undefined => {
  const prefix = `${name}=`;
  const value = process.argv.slice(2).find((arg) => arg.startsWith(prefix));
  return value ? value.slice(prefix.length) : undefined;
};

const sourceDir = resolve(repoRoot, getArgValue('--source-dir') ?? 'curation/deep-generated/shaders');
const sourceReadme = resolve(repoRoot, getArgValue('--source-readme') ?? 'curation/deep-generated/README.md');
const catalogFile = resolve(repoRoot, getArgValue('--catalog') ?? 'assets/love-top-1000/index.json');
const mediaMapFile = resolve(dirname(catalogFile), 'media-map.json');
const knowledgeDir = resolve(repoRoot, getArgValue('--knowledge-dir') ?? 'curation/knowledge');
const generatedDir = join(knowledgeDir, 'generated');
const topicsDir = join(knowledgeDir, 'topics');
const topicOverridesFile = resolve(repoRoot, getArgValue('--topic-overrides') ?? join(generatedDir, 'topic-overrides.json'));

const topicRules: TopicRule[] = [
  {
    id: 'shader-fundamentals',
    title: 'Shader 基础与坐标系统',
    description: 'fragCoord、iResolution、UV、调色、基础 2D/3D 坐标变换和入门教学类条目。',
    learning_use: '作为读懂任意 Shadertoy 作品的入口，重点看坐标归一化、时间驱动和颜色输出。',
    terms: [/fragCoord/i, /iResolution/i, /\buv\b/i, /coordinate/i, /坐标/i, /tutorial/i, /introduction/i, /basic/i, /入门/i, /教程/i],
  },
  {
    id: 'raymarching-sdf',
    title: 'Raymarching / SDF',
    description: '距离场建模、sphere tracing、normal 估计、布尔组合和 raymarch 主循环。',
    learning_use: '学习程序几何的核心路径，适合从 primitive、map、normal、lighting 四件套开始拆解。',
    terms: [/raymarch/i, /ray marching/i, /sphere.?trac/i, /\bsdf\b/i, /distance.?field/i, /distancefields/i, /\bmap\s*\(/i, /march/i, /距离场/i],
  },
  {
    id: 'procedural-noise',
    title: 'Procedural Noise / fBM',
    description: 'hash、value/perlin/simplex noise、fBM、domain warp 和程序纹理生成。',
    learning_use: '理解大多数自然场景和抽象纹理的底层信号来源。',
    terms: [/procedural/i, /\bnoise\b/i, /\bfbm\b/i, /hash/i, /simplex/i, /perlin/i, /value noise/i, /domain warp/i, /程序纹理/i],
  },
  {
    id: 'fractal-folding',
    title: 'Fractal / Folding',
    description: 'Mandelbulb、Julia、Menger、Apollonian、IFS、空间折叠和迭代构型。',
    learning_use: '适合学习少量公式如何通过迭代和折叠生成复杂形体。',
    terms: [/fractal/i, /mandel/i, /julia/i, /menger/i, /apoll/i, /\bifs\b/i, /fold/i, /kali/i, /分形/i, /折叠/i],
  },
  {
    id: 'volumetric-clouds',
    title: 'Volumetric / Clouds / Atmosphere',
    description: '体积积分、云、雾、烟、大气散射、密度场和透明介质累积。',
    learning_use: '用于学习沿射线累积颜色/透射率，以及噪声密度和光照的耦合方式。',
    terms: [
      /\bvolumetric\b/i,
      /\bvolume\s+(?:render|ray|march|trace|density|fog|cloud|media|scattering)/i,
      /\bclouds?\b/i,
      /fog/i,
      /mist/i,
      /smoke/i,
      /density/i,
      /scattering/i,
      /atmos/i,
      /云/i,
      /体积(?:积分|渲染|云|雾|烟|散射|密度)/i,
      /烟/i,
      /(?:雾效|体积雾|云雾|烟雾|雾化)/i,
    ],
  },
  {
    id: 'water-terrain-nature',
    title: 'Water / Terrain / Nature',
    description: '海面、水体、地形、山脉、森林、草地和自然景观构图。',
    learning_use: '按视觉对象学习 shader，把噪声、法线、反射和雾效组合成完整自然场景。',
    terms: [
      /water/i,
      /ocean/i,
      /\bsea\b/i,
      /\b(?:water|ocean|sea)\s+waves?\b/i,
      /\bwaves?\s+(?:water|ocean|sea)\b/i,
      /caustic/i,
      /terrain/i,
      /mountain/i,
      /landscape/i,
      /forest/i,
      /\btrees?\b/i,
      /\bgrass\b/i,
      /自然(?:景观|场景|环境|风景|地貌|地形)/i,
      /海/i,
      /(?:水体|海水|湖水|水面|水下|水波|水流|水景|水元素)/i,
      /山/i,
      /森林/i,
    ],
  },
  {
    id: 'lighting-materials',
    title: 'Lighting / Materials',
    description: '法线、阴影、AO、Fresnel、反射/折射、BRDF、PBR 和材质表现。',
    learning_use: '把几何或噪声结果变成可信画面的关键主题。',
    terms: [/lighting/i, /material/i, /normal/i, /shadow/i, /ambient.?occlusion/i, /\bao\b/i, /fresnel/i, /reflection/i, /refraction/i, /\bpbr\b/i, /brdf/i, /材质/i, /光照/i, /反射/i, /折射/i],
  },
  {
    id: 'path-tracing',
    title: 'Path Tracing / Ray Tracing',
    description: '多次 bounce、Monte Carlo 采样、重要性采样、渐进累积和真实感渲染。',
    learning_use: '用于理解 Shadertoy 里如何在极小代码里模拟离线渲染管线。',
    terms: [
      /path.?trac/i,
      /ray.?tracer/i,
      /ray.?trac(?:ing|e)?\b.{0,80}\b(?:bounce|monte|sample|accumul|global|reflect|refract)/i,
      /monte.?carlo/i,
      /importance.?sampl/i,
      /global illumination/i,
      /\bgi\b/i,
    ],
  },
  {
    id: 'postprocessing',
    title: 'Postprocess / Image Filter',
    description: 'bloom、blur、bokeh、edge、tonemap、色彩校正、CRT、glitch 等屏幕空间效果。',
    learning_use: '适合把最终画面从“能看”推进到“有风格”。',
    terms: [/post/i, /bloom/i, /blur/i, /bokeh/i, /edge/i, /tonemap/i, /gamma/i, /color.?grade/i, /crt/i, /glitch/i, /image.?filter/i, /screen.?filter/i, /后处理/i],
  },
  {
    id: 'multi-pass-feedback',
    title: 'Multi-pass / Feedback',
    description: 'Buffer A-D、上一帧反馈、历史累积、ping-pong 状态和多 pass 管线。',
    learning_use: '理解从单帧公式到有状态系统的升级方式。',
    terms: [/buffer\s+[a-d]/i, /iFrame/i, /feedback/i, /previous frame/i, /accumulat/i, /temporal/i, /多 pass/i, /上一帧/i],
  },
  {
    id: 'simulation-fluid',
    title: 'Simulation / Fluid State',
    description: '流体、reaction-diffusion、粒子、速度场、压力场、CA 和迭代状态模拟。',
    learning_use: '学习 shader 如何把纹理当状态缓存，做出动态系统。',
    terms: [
      /fluid/i,
      /reaction.?diffusion/i,
      /advection/i,
      /velocity/i,
      /pressure/i,
      /particle/i,
      /cellular automata/i,
      /navier/i,
      /simulation\b.{0,50}\b(?:fluid|particle|physics|velocity|pressure|state|cellular|ca)\b/i,
      /\b(?:fluid|particle|physics|velocity|pressure|state|cellular|ca)\b.{0,50}\bsimulation\b/i,
      /(?:流体|粒子|速度场|压力场|状态).{0,30}模拟/i,
      /模拟.{0,30}(?:流体|粒子|速度场|压力场|状态)/i,
      /流体/i,
      /粒子/i,
    ],
  },
  {
    id: 'patterns-geometry',
    title: 'Patterns / Geometry / Tiling',
    description: 'Truchet、Voronoi、tiling、lattice、grid、hex、spiral、kaleidoscope 和 2D 程序图案。',
    learning_use: '适合学习构图、重复、局部坐标和数学图案。',
    terms: [/truchet/i, /voronoi/i, /tiling/i, /tile/i, /pattern/i, /lattice/i, /grid/i, /hex/i, /spiral/i, /kaleidoscope/i, /geometry/i, /图案/i, /平铺/i],
  },
  {
    id: 'space-energy',
    title: 'Space / Fire / Energy',
    description: '星云、星系、黑洞、行星、火焰、等离子、霓虹和高亮能量体。',
    learning_use: '学习发光、叠加、色彩压缩和大尺度视觉叙事。',
    terms: [/space/i, /star/i, /galax/i, /planet/i, /nebula/i, /black.?hole/i, /fire/i, /flame/i, /lava/i, /plasma/i, /glow/i, /laser/i, /neon/i, /太空/i, /火焰/i, /星云/i],
  },
  {
    id: 'audio-sound',
    title: 'Audio / Sound',
    description: 'Sound pass、GPU 合成音乐、频谱输入和音画同步。',
    learning_use: '适合研究 Shadertoy 把音频也当 shader 生成或驱动画面的方式。',
    terms: [/sound/i, /music/i, /audio/i, /synth/i, /song/i, /\bfft\b/i, /spectrum/i, /音乐/i, /声音/i],
  },
  {
    id: 'interaction-game-ui',
    title: 'Interaction / Game / UI',
    description: '鼠标键盘输入、小游戏、UI、文字、ASCII 和交互式 shader。',
    learning_use: '适合学习 iMouse、键盘纹理和 shader 内状态交互。',
    terms: [/mouse/i, /keyboard/i, /interactive/i, /\bgame\b/i, /\bui\b/i, /\bgui\b/i, /ascii/i, /\btext\b/i, /font/i, /交互/i, /游戏/i, /文字/i],
  },
  {
    id: 'texture-media',
    title: 'Texture / Media Sampling',
    description: 'iChannel 纹理、cubemap、视频/音乐输入、采样和媒体资源依赖。',
    learning_use: '用于区分纯程序 shader 与依赖外部资源的 shader。',
    terms: [/texture\s*\(/i, /textureLod/i, /texelFetch\s*\(/i, /cubemap/i, /sampler/i, /纹理采样/i, /贴图采样/i, /环境贴图/i],
  },
  {
    id: 'optimization-code-golf',
    title: 'Optimization / Code Golf',
    description: '短代码、分支优化、循环预算、近似公式和性能取舍。',
    learning_use: '适合学习 Shadertoy 里常见的压缩表达和性能技巧。',
    terms: [/code.?golf/i, /\bchars?\b/i, /optimization/i, /fast/i, /branchless/i, /approx/i, /performance/i, /优化/i],
  },
  {
    id: 'visual-composition',
    title: 'Visual Composition / Style',
    description: '构图、风格化、镜头、调色和难以归入单一技术主题的完整作品。',
    learning_use: '用于从成品角度学习多个小技巧如何组织成完整画面。',
    terms: [/composition/i, /camera/i, /palette/i, /style/i, /scene/i, /构图/i, /风格/i, /镜头/i, /调色/i],
  },
];

const topicOrder = new Map(topicRules.map((rule, index) => [rule.id, index]));
const stopWords = new Set([
  'the',
  'and',
  'for',
  'with',
  'this',
  'that',
  'from',
  'into',
  'using',
  'used',
  'shader',
  'shadertoy',
  'image',
  'pass',
]);

function repoPath(file: string): string {
  return relative(repoRoot, file).replace(/\\/g, '/');
}

function normalizeRepoPath(file: string): string {
  return file.replace(/\\/g, '/').replace(/^\.\//, '');
}

function cleanText(value: string): string {
  return value
    .replace(/\r/g, '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function parseScalarYaml(block: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of block.split(/\r?\n/)) {
    const match = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line.trim());
    if (!match) continue;
    out[match[1]] = match[2].replace(/^["']|["']$/g, '').trim();
  }
  return out;
}

function parseSections(markdown: string): Record<string, string> {
  const sections: Record<string, string[]> = {};
  let current: string | undefined;

  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = heading[1].trim();
      sections[current] = [];
      continue;
    }
    if (current) sections[current].push(line);
  }

  return Object.fromEntries(
    Object.entries(sections).map(([heading, lines]) => [heading, cleanText(lines.join('\n'))]),
  );
}

function parseList(section: string): string[] {
  const items = section
    .split(/(?:^|\s)-\s+/)
    .map((item) => cleanText(item))
    .filter((item) => item.length > 0);
  return items.length > 0 ? items : section ? [section] : [];
}

function countBy(items: string[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const item of items) out[item] = (out[item] ?? 0) + 1;
  return Object.fromEntries(Object.entries(out).sort(([a], [b]) => a.localeCompare(b)));
}

function topCounts(items: string[], limit: number): Array<{ id: string; count: number }> {
  return Object.entries(countBy(items))
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id, count]) => ({ id, count }));
}

function expandCounts(counts: Record<string, number>): string[] {
  return Object.entries(counts).flatMap(([type, count]) => Array(count).fill(type) as string[]);
}

function capabilityLabel(status: PreviewCapabilityStatus): string {
  const labels: Record<PreviewCapabilityStatus, string> = {
    complete: '完整可预览',
    'visual-only': '视觉可预览',
    'missing-media': '媒体缺失',
    'unsupported-audio': '音频受限',
    'unsupported-video': '视频受限',
    'unsupported-volume': 'Volume 受限',
  };
  return labels[status];
}

function capabilitySeverity(status: PreviewCapabilityStatus): PreviewCapabilityRecord['severity'] {
  if (status === 'complete') return 'ok';
  if (status === 'visual-only') return 'warning';
  return 'blocked';
}

function normalizeMediaSource(source: string): string {
  return source.startsWith('/media/a//media/')
    ? source.replace('/media/a//media/', '/media/')
    : source;
}

function mappedMedia(mediaMap: MediaMap, source: string): string | string[] | undefined {
  return mediaMap[source] ?? mediaMap[normalizeMediaSource(source)];
}

function inputLabel(input: NonNullable<PassInfo['inputs']>[number]): string {
  const channel = typeof input.channel === 'number' ? `ch${input.channel}` : 'ch?';
  return `${input.type}:${channel}:${input.filepath ?? input.id ?? 'unknown'}`;
}

function mediaInputMissing(input: NonNullable<PassInfo['inputs']>[number], mediaMap: MediaMap): boolean {
  if (!input.filepath) return false;
  if (
    input.type === 'buffer'
    || input.type === 'keyboard'
    || input.type === 'mic'
    || input.type === 'webcam'
    || input.type === 'music'
    || input.type === 'musicstream'
  ) return false;
  return !mappedMedia(mediaMap, input.filepath);
}

function derivePreviewCapability(input: {
  id: string;
  name: string;
  localFolder: string;
  passes: PassInfo[];
  passTypes: Record<string, number>;
  inputTypes: Record<string, number>;
  mediaMap: MediaMap;
  musicInputActive?: boolean;
}): PreviewCapabilityRecord {
  const allInputs = input.passes.flatMap((pass) => pass.inputs ?? []);
  const missingMediaInputs = allInputs
    .filter((item) => mediaInputMissing(item, input.mediaMap))
    .map(inputLabel)
    .sort();
  const unsupportedInputs = new Set<string>();
  const notes: string[] = [];

  if ((input.passTypes.sound ?? 0) > 0) {
    notes.push('包含 sound pass，查看器可生成并播放 shader 合成声音。');
  }
  if ((input.inputTypes.music ?? 0) > 0 || (input.inputTypes.musicstream ?? 0) > 0) {
    if (input.musicInputActive === false) {
      notes.push('包含 music/musicstream 元数据，但复核显示 GLSL 未采样音频；这里只作为外部媒体缺口记录。');
    } else {
      notes.push('依赖 music/musicstream，查看器可生成 WebAudio FFT/waveform 纹理；缺失外部流时使用 synthetic fallback。');
    }
  }
  if ((input.inputTypes.mic ?? 0) > 0) {
    notes.push('依赖麦克风输入，查看器可在浏览器授权后生成实时 FFT/waveform 纹理。');
  }
  if ((input.inputTypes.video ?? 0) > 0 || (input.inputTypes.webcam ?? 0) > 0) {
    notes.push('依赖 video/webcam，查看器可把本地视频或授权摄像头作为动态 texture。');
  }
  if ((input.inputTypes.volume ?? 0) > 0) {
    notes.push('依赖 volume 资源，查看器可加载 Shadertoy BIN volume 并展开为 atlas texture。');
  }
  if ((input.inputTypes.keyboard ?? 0) > 0) {
    notes.push('依赖 keyboard 输入，默认预览只能显示非交互或初始状态。');
  }
  if (missingMediaInputs.length > 0) {
    notes.push(`有 ${missingMediaInputs.length} 个媒体输入没有映射到本地文件。`);
  }

  let status: PreviewCapabilityStatus = 'complete';
  if (unsupportedInputs.has('music') || unsupportedInputs.has('mic')) {
    status = 'unsupported-audio';
  } else if (unsupportedInputs.has('video')) {
    status = 'unsupported-video';
  } else if (unsupportedInputs.has('volume')) {
    status = 'unsupported-volume';
  } else if (missingMediaInputs.length > 0) {
    status = 'missing-media';
  } else if ((input.inputTypes.keyboard ?? 0) > 0) {
    status = 'visual-only';
  }

  if (notes.length === 0) {
    notes.push('当前 pass 和输入类型都落在查看器支持范围内。');
  }

  return {
    id: input.id,
    name: input.name,
    local_folder: input.localFolder,
    status,
    label: capabilityLabel(status),
    severity: capabilitySeverity(status),
    pass_types: input.passTypes,
    input_types: input.inputTypes,
    supported_inputs: Object.keys(input.inputTypes)
      .filter((type) => !unsupportedInputs.has(type))
      .sort(),
    unsupported_inputs: [...unsupportedInputs].sort(),
    missing_media_inputs: missingMediaInputs,
    notes,
  };
}

function rightsFlags(status: string): string[] {
  const flags: string[] = [];
  if (/restricted_source/i.test(status)) flags.push('restricted_source');
  if (/cc_by_nc_sa/i.test(status)) flags.push('cc_by_nc_sa');
  if (/reviewed_visual_and_code/i.test(status)) flags.push('reviewed_visual_and_code');
  return flags;
}

function sortTopics(topics: string[]): string[] {
  return [...new Set(topics)].sort((a, b) => {
    const ai = topicOrder.get(a) ?? Number.MAX_SAFE_INTEGER;
    const bi = topicOrder.get(b) ?? Number.MAX_SAFE_INTEGER;
    return ai - bi || a.localeCompare(b);
  });
}

function hasMusicLikeInput(inputTypes: Record<string, number>): boolean {
  return (inputTypes.music ?? 0) > 0 || (inputTypes.musicstream ?? 0) > 0;
}

function audioInputMarkedMetadataOnly(text: string): boolean {
  return [
    /(?:musicstream|music|音频|SoundCloud|配乐|海浪声)[^。；\n]{0,120}(?:未|没有|不)(?:实际)?(?:被)?(?:采样|读取|参与|依赖|驱动)/i,
    /(?:未|没有|不)(?:实际)?(?:采样|读取|依赖|驱动)[^。；\n]{0,120}(?:musicstream|music|音频|SoundCloud|配乐|该通道)/i,
    /musicstream_metadata/i,
    /(?:musicstream|music|音频|SoundCloud|配乐)[^。；\n]{0,120}没有明显依赖/i,
    /本地\s*GLSL[^。；\n]{0,80}未采样音频/i,
    /不是音频响应/i,
    /不作为画面生成主分类/i,
    /画面(?:核心)?不依赖音频/i,
  ].some((pattern) => pattern.test(text));
}

function hasActiveMusicInput(text: string, inputTypes: Record<string, number>): boolean {
  if (!hasMusicLikeInput(inputTypes)) return false;
  return !audioInputMarkedMetadataOnly(text);
}

function hasActiveAudioInput(
  text: string,
  passTypes: Record<string, number>,
  inputTypes: Record<string, number>,
): boolean {
  if ((passTypes.sound ?? 0) > 0) return true;
  return hasActiveMusicInput(text, inputTypes);
}

function recordAudioUsageText(record: KnowledgeRecord): string {
  return [
    record.name,
    record.zh_subtitle,
    record.original_description,
    ...(record.shadertoy_tags ?? []),
    record.visual_summary,
    record.code_understanding,
    record.rewritten_summary,
    ...(record.reusable_tips ?? []),
    ...(record.limitations ?? []),
    record.second_pass_review,
    record.ai_context,
  ].join('\n');
}

function cleanTopicOverrideList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return sortTopics(value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0));
}

function normalizeTopicOverrides(input: TopicOverrideFile | undefined): Record<string, TopicOverride> {
  const overrides: Record<string, TopicOverride> = {};
  for (const [id, override] of Object.entries(input?.overrides ?? {})) {
    const add = cleanTopicOverrideList(override.add);
    const remove = cleanTopicOverrideList(override.remove);
    if (add.length || remove.length) overrides[id] = { add, remove };
  }
  return overrides;
}

function applyTopicOverrides(records: KnowledgeRecord[], overrides: Record<string, TopicOverride>): void {
  for (const record of records) {
    const override = overrides[record.id];
    if (!override) continue;
    const topics = new Set(record.topics);
    for (const topic of override.remove ?? []) topics.delete(topic);
    for (const topic of override.add ?? []) topics.add(topic);
    record.topics = sortTopics([...topics]);
  }
}

function inferTopics(haystack: string, passTypes: Record<string, number>, inputTypes: Record<string, number>): string[] {
  let topics = topicRules
    .filter((rule) => rule.terms.some((term) => term.test(haystack)))
    .map((rule) => rule.id);

  if ((passTypes.buffer ?? 0) > 0) topics.push('multi-pass-feedback');
  if (hasActiveAudioInput(haystack, passTypes, inputTypes)) {
    topics.push('audio-sound');
  } else {
    topics = topics.filter((topic) => topic !== 'audio-sound');
  }
  if ((inputTypes.texture ?? 0) > 0 || (inputTypes.cubemap ?? 0) > 0 || (inputTypes.video ?? 0) > 0) {
    topics.push('texture-media');
  }
  if (topics.length === 0) topics.push('visual-composition');

  return sortTopics(topics);
}

function tokenize(text: string): string[] {
  const raw = text.toLowerCase().match(/[a-z0-9][a-z0-9_+.#-]{1,}|[\u4e00-\u9fff]+/g) ?? [];
  const tokens: string[] = [];

  for (const part of raw) {
    if (/^[\u4e00-\u9fff]+$/.test(part)) {
      if (part.length <= 8) tokens.push(part);
      for (const size of [2, 3]) {
        for (let index = 0; index <= part.length - size; index += 1) tokens.push(part.slice(index, index + size));
      }
      continue;
    }

    const token = part.replace(/^[._-]+|[._-]+$/g, '');
    if (token.length >= 2 && !stopWords.has(token)) tokens.push(token);
  }

  return tokens;
}

function indexTokens(text: string): string[] {
  return tokenize(text).filter((token) => /^[a-z0-9]/.test(token));
}

function addWeightedTerms(termMap: Map<string, Map<string, number>>, recordId: string, text: string, weight: number): void {
  const localCounts = countBy(indexTokens(text));
  for (const [term, count] of Object.entries(localCounts)) {
    const postings = termMap.get(term) ?? new Map<string, number>();
    postings.set(recordId, (postings.get(recordId) ?? 0) + count * weight);
    termMap.set(term, postings);
  }
}

function truncate(value: string, max = 170): string {
  if (value.length <= max) return value;
  return `${value.slice(0, max - 3).trim()}...`;
}

function compactSubtitle(value: string, max = 34): string {
  let subtitle = cleanText(value)
    .replace(/^本地截图可信[。；;]?\s*/, '')
    .replace(/^初步视觉判断[：:]\s*/, '')
    .replace(/^视觉判断[：:]\s*/, '')
    .replace(/^截图(是|显示|中)?\s*/, '')
    .replace(/^画面(是|显示)?\s*/, '')
    .replace(/^这个\s*shader\s*(是|看起来|主要是)?\s*/i, '')
    .replace(/^[A-Za-z0-9][A-Za-z0-9 ._:'()[\]-]{1,96}\s+是(?=一个|一种|一款|一组|一套|一份|以|由|用|面向)/, '')
    .replace(/^[^\u4e00-\u9fff]{2,120}\s+是(?=一个|一种|一款|一组|一套|一份|以|由|用|面向)/, '')
    .replace(/^一个|^一种|^一款|^一组|^一套/, '')
    .replace(/\s+/g, ' ')
    .trim();

  subtitle = subtitle.split(/[。！？!?；;]/)[0]?.trim() ?? subtitle;
  if (subtitle.length > max) {
    const firstClause = subtitle.split(/[，,：:]/)[0]?.trim();
    if (firstClause && firstClause.length >= 8 && firstClause.length <= max) return firstClause;
  }
  if (subtitle.length <= max) return subtitle;
  return `${subtitle.slice(0, max - 3).trim()}...`;
}

function subtitleFromChineseText(...values: string[]): string | undefined {
  for (const value of values) {
    if (!/[\u4e00-\u9fff]/.test(value)) continue;
    const subtitle = compactSubtitle(value);
    if (subtitle.length >= 4 && /[\u4e00-\u9fff]/.test(subtitle)) return subtitle;
  }
  return undefined;
}

function metadataSubtitle(entry: Pick<CatalogEntry, 'name' | 'tags'>, meta?: LocalMetaFile): string {
  const title = entry.name.toLowerCase();
  const tags = [...new Set([...(entry.tags ?? []), ...(meta?.tags ?? [])])].join(' ').toLowerCase();
  const text = [
    entry.name,
    ...(entry.tags ?? []),
    ...(meta?.tags ?? []),
    meta?.description ?? '',
    ...(meta?.passes ?? []).map((pass) => pass.type),
    ...(meta?.passes ?? []).flatMap((pass) => pass.inputs ?? []).map((input) => input.type),
  ].join(' ').toLowerCase();

  const titleRules: Array<[RegExp, string]> = [
    [/water|\blake\b|ocean|\bsea\b|wave|castaway|shipping/, '程序水体与波浪效果'],
    [/noise|simplex|perlin|hash/, '噪声函数与程序纹理'],
    [/cloud|smoke|sky|scattering|volumetric/, '云雾体积与大气光效'],
    [/camera|blur|photoshop|bokeh/, '屏幕空间后处理效果'],
    [/tile|tiles|truchet|grid|pattern|flagstone/, '二维程序图案与几何'],
    [/gear|gears|mechanical/, '机械结构与程序几何'],
    [/path.?trac|ray.?trac|cornell|bsdf/, '路径追踪与真实感渲染'],
    [/ray.?march|\bsdf\b|distance.?field/, 'Raymarching 三维程序场景'],
    [/vector|graphics/, '二维矢量图形与绘制库'],
    [/projection|sphere/, '几何投影与解析形体'],
    [/plasma|electro|lightning/, '火焰能量与发光效果'],
  ];
  const titleMatch = titleRules.find(([pattern]) => pattern.test(title));
  if (titleMatch) return titleMatch[1];

  if (/musicvisualizer|music|sound|audio|\bfft\b|spectrum/.test(tags)) return '音频生成或音画同步';

  const rules: Array<[RegExp, string]> = [
    [/noise|hash|\bfbm\b|perlin|simplex|random/, '噪声函数与程序纹理'],
    [/path.?trac|ray.?trac|cornell|bsdf|\bmis\b|global illumination/, '路径追踪与真实感渲染'],
    [/vector|graphics library|2d graphics|draw|shape/, '二维矢量图形与绘制库'],
    [/water|ocean|\bsea\b|wave|river|lake|rain(?!bow)|drop|caustic/, '程序水体与波浪效果'],
    [/cloud|fog|smoke|\bmist\b|volum|atmos|aurora|weather|sky rendering/, '云雾体积与大气光效'],
    [/\bgear\b|gears|mechanical/, '机械结构与程序几何'],
    [/fractal|mandel|julia|menger|\bifs\b|fold|kali/, '分形迭代与空间折叠'],
    [/fluid|reaction.?diffusion|simulation|particle|advection|velocity|pressure/, '反馈模拟与动态流场'],
    [/glass|refract|transparent|reflection|material|\bpbr\b|brdf|fresnel|\bsss\b|subsurface|translucency/, '材质光照与反射折射'],
    [/bloom|blur|post|filter|crt|glitch|edge|tonemap|bokeh/, '屏幕空间后处理效果'],
    [/space|star|galax|nebula|planet|black.?hole/, '太空星云与发光场景'],
    [/fire|flame|lava|plasma|energy|laser|neon|glow/, '火焰能量与发光效果'],
    [/terrain|mountain|landscape|forest|tree|grass|desert/, '程序地形与自然景观'],
    [/game|keyboard|mouse|interactive|ascii|\bfont\b|\btext\b|\bui\b/, '交互、文字或游戏 shader'],
    [/sound|music|audio|\bfft\b|spectrum/, '音频生成或音画同步'],
    [/pattern|tiling|tile|voronoi|truchet|grid|hex|geometry|kaleidoscope/, '二维程序图案与几何'],
    [/raymarch|\bsdf\b|distance.?field|sphere.?trac|\b3d\b/, 'Raymarching 三维程序场景'],
  ];

  return rules.find(([pattern]) => pattern.test(text))?.[1] ?? '程序视觉效果与 shader 技法';
}

function buildChineseSubtitle(input: {
  name: string;
  tags: string[];
  rewrittenSummary?: string;
  visualSummary?: string;
  originalDescription?: string;
  meta?: LocalMetaFile;
}): string {
  return subtitleFromChineseText(
    input.rewrittenSummary ?? '',
    input.visualSummary ?? '',
    input.originalDescription ?? '',
  ) ?? metadataSubtitle({ name: input.name, tags: input.tags }, input.meta);
}

async function readJson<T>(file: string): Promise<T | undefined> {
  if (!existsSync(file)) return undefined;
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function readReadmeOrder(): Promise<string[]> {
  if (!existsSync(sourceReadme)) return [];
  const readme = await readFile(sourceReadme, 'utf8');
  return [...readme.matchAll(/`shaders\/([^`]+\.md)`/g)].map((match) => match[1]);
}

async function listMarkdownFiles(): Promise<string[]> {
  const ordered = await readReadmeOrder();
  const orderMap = new Map(ordered.map((file, index) => [file, index]));
  const files = (await readdir(sourceDir))
    .filter((file) => file.endsWith('.md'))
    .sort((a, b) => {
      const ai = orderMap.get(a) ?? Number.MAX_SAFE_INTEGER;
      const bi = orderMap.get(b) ?? Number.MAX_SAFE_INTEGER;
      return ai - bi || a.localeCompare(b);
    });
  return files.map((file) => join(sourceDir, file));
}

async function listSourceFiles(localFolder: string): Promise<string[]> {
  const absolute = resolve(repoRoot, localFolder);
  if (!existsSync(absolute)) return [];
  const files = await readdir(absolute);
  return files
    .filter((file) => file.endsWith('.glsl'))
    .sort()
    .map((file) => normalizeRepoPath(join(localFolder, file)));
}

async function buildRecord(file: string, sequence: number, mediaMap: MediaMap): Promise<KnowledgeRecord> {
  const markdown = await readFile(file, 'utf8');
  const title = /^#\s+(.+?)\s*$/m.exec(markdown)?.[1] ?? basename(file, '.md');
  const yamlBlock = /```yaml\s+([\s\S]*?)```/m.exec(markdown)?.[1] ?? '';
  const header = parseScalarYaml(yamlBlock);
  const sections = parseSections(markdown);

  const localFolder = normalizeRepoPath(header.local_folder ?? '');
  const localMeta = await readJson<LocalMetaFile>(resolve(repoRoot, localFolder, 'meta.json'));
  const passes = localMeta?.passes ?? [];
  const passTypes = countBy(passes.map((pass) => pass.type).filter(Boolean));
  const inputTypes = countBy(passes.flatMap((pass) => pass.inputs ?? []).map((input) => input.type).filter(Boolean));
  const passNames = passes
    .map((pass) => pass.name ?? pass.file ?? pass.type)
    .filter((name): name is string => Boolean(name))
    .sort();

  const id = header.id ?? localMeta?.id ?? basename(file).split('-')[0];
  const name = header.name ?? localMeta?.name ?? title;
  const author = header.author ?? localMeta?.author ?? 'unknown';
  const sourceUrl = header.source_url ?? localMeta?.url ?? `https://www.shadertoy.com/view/${id}`;
  const renderSample = normalizeRepoPath(header.render_sample ?? '');
  const deepStatus = header.deep_status ?? 'unknown';
  const visualSummary = sections['视觉判断'] ?? '';
  const codeUnderstanding = sections['代码理解'] ?? '';
  const rewrittenSummary = sections['重写简介'] ?? '';
  const originalDescription = cleanText(localMeta?.description ?? '');
  const reusableTips = parseList(sections['可复用技巧'] ?? '');
  const limitations = parseList(sections['局限'] ?? '');
  const secondPassReview = sections['二次复查记录'] ?? '';
  const qualityAudit = sections['质量审计记录'] ?? '';
  const sourceFiles = await listSourceFiles(localFolder);
  const haystack = [
    name,
    author,
    deepStatus,
    originalDescription,
    ...(localMeta?.tags ?? []),
    visualSummary,
    codeUnderstanding,
    rewrittenSummary,
    reusableTips.join(' '),
    limitations.join(' '),
    secondPassReview,
    qualityAudit,
    passNames.join(' '),
    Object.keys(passTypes).join(' '),
    Object.keys(inputTypes).join(' '),
  ].join('\n');
  const musicInputActive = hasActiveMusicInput(haystack, inputTypes);
  const capability = derivePreviewCapability({
    id,
    name,
    localFolder,
    passes,
    passTypes,
    inputTypes,
    mediaMap,
    musicInputActive,
  });
  const topics = inferTopics(haystack, passTypes, inputTypes);
  const zhSubtitle = buildChineseSubtitle({
    name,
    tags: localMeta?.tags ?? [],
    rewrittenSummary,
    visualSummary,
    originalDescription,
    meta: localMeta,
  });
  const aiContext = cleanText([
    `${name} (${id}) by ${author}`,
    `subtitle: ${zhSubtitle}`,
    `topics: ${topics.join(', ')}`,
    originalDescription ? `original: ${originalDescription}` : '',
    rewrittenSummary ? `summary: ${rewrittenSummary}` : '',
    visualSummary ? `visual: ${visualSummary}` : '',
    codeUnderstanding ? `code: ${codeUnderstanding}` : '',
    reusableTips.length ? `tips: ${reusableTips.join(' | ')}` : '',
    limitations.length ? `limits: ${limitations.join(' | ')}` : '',
    secondPassReview ? `second_pass_review: ${secondPassReview}` : '',
    qualityAudit ? `quality_audit: ${qualityAudit}` : '',
  ].join('\n'));

  return {
    schema_version: 1,
    sequence,
    id,
    name,
    zh_subtitle: zhSubtitle,
    author,
    source_url: sourceUrl,
    document_path: repoPath(file),
    local_folder: localFolder,
    render_sample: renderSample,
    render_available: renderSample ? existsSync(resolve(repoRoot, renderSample)) : false,
    source_available: localFolder ? existsSync(resolve(repoRoot, localFolder)) : false,
    source_files: sourceFiles,
    likes: typeof localMeta?.likes === 'number' ? localMeta.likes : null,
    views: typeof localMeta?.views === 'number' ? localMeta.views : null,
    shadertoy_tags: [...new Set(localMeta?.tags ?? [])].sort(),
    topics,
    pass_types: passTypes,
    input_types: inputTypes,
    pass_names: passNames,
    preview_capability: capability.status,
    preview_capability_label: capability.label,
    preview_capability_notes: capability.notes,
    missing_media_inputs: capability.missing_media_inputs,
    unsupported_inputs: capability.unsupported_inputs,
    deep_status: deepStatus,
    rights_flags: rightsFlags(deepStatus),
    original_description: originalDescription,
    visual_summary: visualSummary,
    code_understanding: codeUnderstanding,
    rewritten_summary: rewrittenSummary,
    reusable_tips: reusableTips,
    limitations,
    second_pass_review: secondPassReview,
    quality_audit: qualityAudit,
    ai_context: aiContext,
  };
}

function buildTopicRecords(records: KnowledgeRecord[]): TopicRecord[] {
  return topicRules.map((rule) => {
    const matches = records
      .filter((record) => record.topics.includes(rule.id))
      .sort((a, b) => (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence);
    return {
      id: rule.id,
      title: rule.title,
      description: rule.description,
      learning_use: rule.learning_use,
      count: matches.length,
      records: matches.map((record) => ({
        id: record.id,
        name: record.name,
        zh_subtitle: record.zh_subtitle,
        author: record.author,
        document_path: record.document_path,
        render_sample: record.render_sample,
        summary: record.rewritten_summary,
        likes: record.likes,
      })),
    };
  });
}

function buildSearchIndex(records: KnowledgeRecord[]): { records: SearchRecord[]; terms: Record<string, SearchPosting[]> } {
  const termMap = new Map<string, Map<string, number>>();
  const searchRecords: SearchRecord[] = [];

  for (const record of records) {
    addWeightedTerms(termMap, record.id, record.name, 10);
    addWeightedTerms(termMap, record.id, record.zh_subtitle, 9);
    addWeightedTerms(termMap, record.id, record.preview_capability_label, 9);
    addWeightedTerms(termMap, record.id, record.topics.join(' '), 8);
    addWeightedTerms(termMap, record.id, record.shadertoy_tags.join(' '), 6);
    addWeightedTerms(termMap, record.id, record.rewritten_summary, 5);
    addWeightedTerms(termMap, record.id, record.preview_capability_notes.join(' '), 4);
    addWeightedTerms(termMap, record.id, record.reusable_tips.join(' '), 4);
    addWeightedTerms(termMap, record.id, record.code_understanding, 2);
    addWeightedTerms(termMap, record.id, record.second_pass_review, 2);
    addWeightedTerms(termMap, record.id, record.quality_audit, 2);
    addWeightedTerms(termMap, record.id, record.visual_summary, 1);
    addWeightedTerms(termMap, record.id, record.limitations.join(' '), 1);

    searchRecords.push({
      id: record.id,
      name: record.name,
      zh_subtitle: record.zh_subtitle,
      document_path: record.document_path,
      topics: record.topics,
      shadertoy_tags: record.shadertoy_tags,
      preview_capability: record.preview_capability,
      summary: record.rewritten_summary,
    });
  }

  const terms: Record<string, SearchPosting[]> = {};
  for (const [term, postings] of [...termMap.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    terms[term] = [...postings.entries()]
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([id, weight]) => ({ id, weight }));
  }

  return { records: searchRecords, terms };
}

async function buildSubtitleRecords(records: KnowledgeRecord[]): Promise<SubtitleRecord[]> {
  const byId = new Map(records.map((record) => [record.id, record]));
  const catalog = await readJson<CatalogFile>(catalogFile);

  if (!catalog?.shaders?.length) {
    return records.map((record) => ({
      id: record.id,
      name: record.name,
      zh_subtitle: record.zh_subtitle,
      source: 'deep-summary',
      author: record.author,
      likes: record.likes,
      tags: record.shadertoy_tags,
      topics: record.topics,
      document_path: record.document_path,
      local_folder: record.local_folder,
    }));
  }

  const catalogDir = dirname(catalogFile);
  const subtitles: SubtitleRecord[] = [];
  for (const entry of catalog.shaders) {
    const record = byId.get(entry.id);
    if (record) {
      subtitles.push({
        id: entry.id,
        name: entry.name,
        zh_subtitle: record.zh_subtitle,
        source: 'deep-summary',
        author: entry.author,
        likes: entry.likes,
        tags: record.shadertoy_tags,
        topics: record.topics,
        document_path: record.document_path,
        local_folder: record.local_folder,
      });
      continue;
    }

    const localFolder = normalizeRepoPath(join(relative(repoRoot, catalogDir), entry.folder));
    const meta = await readJson<LocalMetaFile>(resolve(repoRoot, localFolder, 'meta.json'));
    subtitles.push({
      id: entry.id,
      name: entry.name,
      zh_subtitle: buildChineseSubtitle({
        name: entry.name,
        tags: [...new Set([...(entry.tags ?? []), ...(meta?.tags ?? [])])],
        originalDescription: cleanText(meta?.description ?? ''),
        meta,
      }),
      source: 'metadata-rules',
      author: entry.author,
      likes: entry.likes,
      tags: [...new Set([...(entry.tags ?? []), ...(meta?.tags ?? [])])].sort(),
      topics: [],
      local_folder: localFolder,
    });
  }

  return subtitles;
}

async function buildPreviewCapabilities(
  mediaMap: MediaMap,
  musicInputActiveById = new Map<string, boolean>(),
): Promise<PreviewCapabilityFile> {
  const catalog = await readJson<CatalogFile>(catalogFile);
  const catalogDir = dirname(catalogFile);
  const capabilities: PreviewCapabilityRecord[] = [];

  for (const entry of catalog?.shaders ?? []) {
    const localFolder = normalizeRepoPath(join(relative(repoRoot, catalogDir), entry.folder));
    const meta = await readJson<LocalMetaFile>(resolve(repoRoot, localFolder, 'meta.json'));
    const passes = meta?.passes ?? [];
    const passTypes = countBy(passes.map((pass) => pass.type).filter(Boolean));
    const inputTypes = countBy(passes.flatMap((pass) => pass.inputs ?? []).map((input) => input.type).filter(Boolean));
    capabilities.push(derivePreviewCapability({
      id: entry.id,
      name: entry.name,
      localFolder,
      passes,
      passTypes,
      inputTypes,
      mediaMap,
      musicInputActive: musicInputActiveById.get(entry.id),
    }));
  }

  return {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    total: capabilities.length,
    counts: {
      complete: capabilities.filter((item) => item.status === 'complete').length,
      'visual-only': capabilities.filter((item) => item.status === 'visual-only').length,
      'missing-media': capabilities.filter((item) => item.status === 'missing-media').length,
      'unsupported-audio': capabilities.filter((item) => item.status === 'unsupported-audio').length,
      'unsupported-video': capabilities.filter((item) => item.status === 'unsupported-video').length,
      'unsupported-volume': capabilities.filter((item) => item.status === 'unsupported-volume').length,
    },
    capabilities,
  };
}

function deepDocLink(label: string, file: string, from: 'knowledge-root' | 'topic-page'): string {
  const pathFromCuration = file.replace(/\\/g, '/').replace(/^curation\//, '');
  const prefix = from === 'topic-page' ? '../../' : '../';
  return `[${label}](${prefix}${pathFromCuration})`;
}

function renderRecordTable(records: KnowledgeRecord[], limit: number): string {
  const rows = records.slice(0, limit).map((record) => {
    const likes = record.likes === null ? '' : String(record.likes);
    const summary = truncate(record.rewritten_summary || record.visual_summary, 130).replace(/\|/g, '/');
    return `| ${record.name.replace(/\|/g, '/')} | ${record.zh_subtitle.replace(/\|/g, '/')} | \`${record.id}\` | ${record.author.replace(/\|/g, '/')} | ${likes} | ${deepDocLink('doc', record.document_path, 'knowledge-root')} | ${summary} |`;
  });
  return ['| Shader | 中文副标题 | ID | Author | Likes | Doc | Why read |', '|---|---|---|---|---:|---|---|', ...rows].join('\n');
}

function stageRecords(records: KnowledgeRecord[], topicIds: string[], limit: number): KnowledgeRecord[] {
  return records
    .filter((record) => topicIds.some((topic) => record.topics.includes(topic)))
    .sort((a, b) => {
      const aScore = topicIds.filter((topic) => a.topics.includes(topic)).length * 100000 + (a.likes ?? 0);
      const bScore = topicIds.filter((topic) => b.topics.includes(topic)).length * 100000 + (b.likes ?? 0);
      return bScore - aScore || a.sequence - b.sequence;
    })
    .slice(0, limit);
}

function renderLearningMap(records: KnowledgeRecord[], topics: TopicRecord[]): string {
  const stages = [
    {
      title: '1. 读懂基础 shader：坐标、颜色、噪声',
      goal: '先掌握 fragCoord 到 UV 的转换、时间驱动、调色和最常见的噪声/fBM。',
      topics: ['shader-fundamentals', 'procedural-noise', 'postprocessing'],
    },
    {
      title: '2. 进入程序几何：Raymarching 与 SDF',
      goal: '围绕 map、march loop、normal、lighting 拆解距离场作品。',
      topics: ['raymarching-sdf', 'patterns-geometry', 'lighting-materials'],
    },
    {
      title: '3. 自然场景：水、地形、云和大气',
      goal: '把噪声、法线、反射、雾和体积积分组合成完整自然画面。',
      topics: ['water-terrain-nature', 'volumetric-clouds', 'space-energy'],
    },
    {
      title: '4. 真实感与风格化：材质、路径追踪、后处理',
      goal: '学习画面可信度和完成度来自哪里，包括 Fresnel、AO、bloom、tonemap 和多次 bounce。',
      topics: ['lighting-materials', 'path-tracing', 'postprocessing', 'texture-media'],
    },
    {
      title: '5. 状态系统：多 pass、反馈、模拟和音频',
      goal: '理解 shader 从单帧函数升级为有状态系统后的组织方式。',
      topics: ['multi-pass-feedback', 'simulation-fluid', 'audio-sound', 'interaction-game-ui'],
    },
  ];

  const lines: string[] = [
    '# Shader Learning Map',
    '',
    '这份学习地图由 `npm run knowledge:build` 从深读文档自动生成。它按学习顺序组织主题，方便人类从基础概念逐步走到复杂系统。',
    '',
    '## Overview',
    '',
    `- Indexed shaders: ${records.length}`,
    `- Topic pages: ${topics.filter((topic) => topic.count > 0).length}`,
    '- Source documents: `curation/deep-generated/shaders/`',
    '- AI index: `curation/knowledge/generated/shader-index.jsonl`',
    '',
  ];

  for (const stage of stages) {
    lines.push(`## ${stage.title}`, '', stage.goal, '');
    lines.push(`Topics: ${stage.topics.map((topic) => `\`${topic}\``).join(', ')}`, '');
    lines.push(renderRecordTable(stageRecords(records, stage.topics, 12), 12), '');
  }

  lines.push('## Topic Counts', '');
  lines.push('| Topic | Count | Page |');
  lines.push('|---|---:|---|');
  for (const topic of topics.filter((item) => item.count > 0)) {
    lines.push(`| ${topic.title} | ${topic.count} | [open](topics/${topic.id}.md) |`);
  }
  lines.push('');

  return lines.join('\n');
}

function renderTopicPage(topic: TopicRecord): string {
  const lines = [
    `# ${topic.title}`,
    '',
    `- Topic ID: \`${topic.id}\``,
    `- Indexed shaders: ${topic.count}`,
    `- Query: \`npm run knowledge:query -- --topic=${topic.id} --limit=12\``,
    '',
    '## Learning Use',
    '',
    topic.learning_use,
    '',
    '## Scope',
    '',
    topic.description,
    '',
    '## Recommended Entries',
    '',
    '| Shader | 中文副标题 | ID | Author | Likes | Doc | Summary |',
    '|---|---|---|---|---:|---|---|',
  ];

  for (const record of topic.records.slice(0, 50)) {
    const likes = record.likes === null ? '' : String(record.likes);
    const summary = truncate(record.summary, 150).replace(/\|/g, '/');
    lines.push(`| ${record.name.replace(/\|/g, '/')} | ${record.zh_subtitle.replace(/\|/g, '/')} | \`${record.id}\` | ${record.author.replace(/\|/g, '/')} | ${likes} | ${deepDocLink('doc', record.document_path, 'topic-page')} | ${summary} |`);
  }
  lines.push('');
  return lines.join('\n');
}

function renderReadme(records: KnowledgeRecord[], topics: TopicRecord[]): string {
  const topicCount = topics.filter((topic) => topic.count > 0).length;
  return [
    '# Shader Knowledge System',
    '',
    '这个目录是深读文档的派生知识层，用来同时服务 AI 检索调用和人类学习。',
    '',
    '## Architecture',
    '',
    '```text',
    'curation/deep-generated/shaders/*.md',
    '        |',
    '        v',
    'npm run knowledge:build',
    '        |',
    '        +--> generated/shader-index.json      # structured records',
    '        +--> generated/shader-index.jsonl     # AI/RAG ingestion',
    '        +--> generated/shader-subtitles.json  # all catalog Chinese subtitles',
    '        +--> generated/preview-capabilities.json # local preview capability matrix',
    '        +--> generated/search-index.json      # local weighted term index',
    '        +--> generated/topics.json            # topic graph',
    '        +--> learning-map.md                  # human study route',
    '        +--> topics/*.md                      # topic entry pages',
    '        |',
    '        v',
    'npm run knowledge:chunks',
    '        |',
    '        +--> generated/ai-learning-chunks.jsonl    # concept/case/comparison/risk chunks for AI/RAG',
    '        +--> generated/ai-learning-chunks-manifest.json',
    '        +--> ai-learning-chunks.md                 # human contract for chunk usage',
    '        |',
    '        v',
    'npm run taxonomy:build',
    '        |',
    '        +--> generated/shader-taxonomy.json   # per-shader Chinese tree classification',
    '        +--> generated/taxonomy-tree.json     # counted navigation tree',
    '        +--> taxonomy-map.md                  # human taxonomy browser',
    '        |',
    '        v',
    'npm run learning:build',
    '        |',
    '        +--> generated/shader-learning-map.json  # per-shader learning chapter classification',
    '        +--> generated/shader-learning-map.jsonl # AI/RAG ingestion for learning routes',
    '        +--> generated/teaching-manual-manifest.json # teaching manual file map',
    '        +--> shader-learning-book.md             # compact route index',
    '        +--> shader-learning-book/*.md           # compact stage volumes',
    '        +--> teaching-manual/*.md                # detailed chapter teaching manual',
    '```',
    '',
    '## Current State',
    '',
    `- Indexed shaders: ${records.length}`,
    `- Active topics: ${topicCount}`,
    `- With render samples: ${records.filter((record) => record.render_available).length}`,
    `- With local source folders: ${records.filter((record) => record.source_available).length}`,
    `- Complete preview records: ${records.filter((record) => record.preview_capability === 'complete').length}`,
    '',
    '## AI Entry Points',
    '',
    '- `generated/manifest.json`: schema, counts and output locations.',
    '- `generated/shader-index.jsonl`: one shader per line, suitable for RAG ingestion or agent batch reading.',
    '- `generated/shader-subtitles.json`: Chinese subtitles for every shader in the local catalog.',
    '- `generated/preview-capabilities.json`: per-shader local preview capability matrix.',
    '- `generated/search-index.json`: weighted term index used by the local query command.',
    '- `generated/ai-learning-chunks.jsonl`: AI/RAG chunk layer split into concept, case, comparison and risk records.',
    '- `generated/ai-learning-chunks-manifest.json`: schema, source files and chunk counts for the chunk layer.',
    '- `generated/shader-taxonomy.json`: Chinese tree classification for main category and technique implementation, including runtime capability.',
    '- `generated/taxonomy-tree.json`: counted taxonomy nodes for front-end tree navigation.',
    '- `generated/shader-learning-map.jsonl`: one shader per line with learning stage, chapter, role, difficulty, and review status.',
    '- `generated/teaching-manual-manifest.json`: machine-readable file map for the detailed teaching manual.',
    '- `npm run knowledge:query -- --q="raymarching tunnel" --limit=8`: retrieve compact context.',
    '- `npm run knowledge:query -- --topic=raymarching-sdf --limit=12 --json`: machine-readable topic slice.',
    '- `npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8`: retrieve AI learning chunks by intent and type.',
    '- `npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context`: retrieve risk/debug context chunks.',
    '',
    '## Human Entry Points',
    '',
    '- [Shader Learning Book](shader-learning-book.md): compact split-book index for the 1000-shader learning route.',
    '- [Teaching Manual](teaching-manual/README.md): detailed chapter manuals with technique clusters, per-shader breakdowns and comparison paths.',
    '- [Learning Map](learning-map.md): staged route from shader basics to multi-pass systems.',
    '- [Taxonomy Map](taxonomy-map.md): Chinese tree view for browsing the 1000 shader corpus.',
    '- [AI Context Pack](ai-context-pack.md): compact guide for agents/tools consuming this knowledge base.',
    '- [AI Learning Chunks](ai-learning-chunks.md): contract for concept/case/comparison/risk chunk retrieval.',
    '- `topics/*.md`: topic pages with recommended entries and direct links back to deep-dive Markdown.',
    '',
    '## Refresh',
    '',
    'Run this after adding or editing deep-generated shader notes:',
    '',
    '```powershell',
    'npm run knowledge:build',
    'npm run knowledge:chunks',
    'npm run taxonomy:build',
    'npm run learning:build',
    '```',
    '',
    'Run a quick local search:',
    '',
    '```powershell',
    'npm run knowledge:query -- --q="cloud raymarch scattering" --limit=5',
    'npm run knowledge:chunk-query -- --q="黄色海面 云层" --context',
    '```',
    '',
  ].join('\n');
}

function renderAiContextPack(records: KnowledgeRecord[], topics: TopicRecord[]): string {
  const topicLines = topics
    .filter((topic) => topic.count > 0)
    .map((topic) => `- \`${topic.id}\` (${topic.count}): ${topic.title}`);

  return [
    '# AI Context Pack',
    '',
    'Use this file as the compact operating guide for agents that need to retrieve shader analysis from the local knowledge base.',
    '',
    '## Retrieval Contract',
    '',
    '1. Prefer `npm run knowledge:query` for ad-hoc lookup.',
    '2. Prefer `generated/ai-learning-chunks.jsonl` when the task needs concept/case/comparison/risk retrieval rather than one-record-per-shader lookup.',
    '3. Prefer `generated/shader-index.jsonl` for simple one shader per line ingestion.',
    '4. Use `generated/shader-taxonomy.json` when the task needs tree navigation, main categories, technique filters or front-end filters.',
    '5. Treat `curation/deep-generated/shaders/*.md` as the human-authored source of truth.',
    '6. Use `render_sample` and `source_files` from each record when visual or code evidence is required.',
    '',
    '## Record Fields',
    '',
    '- `id`, `name`, `author`, `source_url`: Shadertoy identity.',
    '- `zh_subtitle`: short Chinese subtitle for list UI and compact retrieval.',
    '- `document_path`: deep analysis Markdown.',
    '- `render_sample`: local screenshot path.',
    '- `source_files`: local GLSL files under `local_folder`.',
    '- `topics`: normalized learning/search topics.',
    '- `preview_capability`, `preview_capability_label`, `preview_capability_notes`: current local preview support state.',
    '- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`, `second_pass_review`, `quality_audit`: curated analysis sections.',
    '- `rights_flags`: local reuse and attribution flags extracted from deep status.',
    '',
    '## Taxonomy Files',
    '',
    '- `generated/shader-taxonomy.json`: one record per shader with `primary_visual_path` as the main category, auxiliary technique paths, confidence and evidence.',
    '- `generated/taxonomy-tree.json`: flattened tree nodes with visual/all-path counts, suitable for front-end navigation.',
    '- `taxonomy-map.md`: human-readable Chinese classification map with representative samples.',
    '',
    '## AI Chunk Files',
    '',
    '- `generated/ai-learning-chunks.jsonl`: concept, case, comparison and risk chunks for RAG/agent retrieval.',
    '- `generated/ai-learning-chunks-manifest.json`: chunk counts and source contract.',
    '- `ai-learning-chunks.md`: human-readable usage guide for the chunk layer.',
    '',
    '## Commands',
    '',
    '```powershell',
    'npm run knowledge:query -- --q="transparent refraction" --limit=8',
    'npm run knowledge:query -- --topic=multi-pass-feedback --limit=12',
    'npm run knowledge:query -- --id=XtyGWD --json',
    'npm run knowledge:chunks',
    'npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8',
    'npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context',
    'npm run taxonomy:build',
    '```',
    '',
    '## Available Topics',
    '',
    ...topicLines,
    '',
    `Indexed shader count: ${records.length}`,
    '',
  ].join('\n');
}

async function cleanTopicPages(): Promise<void> {
  await mkdir(topicsDir, { recursive: true });
  for (const file of await readdir(topicsDir)) {
    if (file.endsWith('.md')) await unlink(join(topicsDir, file));
  }
}

async function main(): Promise<void> {
  await mkdir(generatedDir, { recursive: true });
  await mkdir(topicsDir, { recursive: true });

  const mediaMap = (await readJson<MediaMapFile>(mediaMapFile))?.assets ?? {};
  const markdownFiles = await listMarkdownFiles();
  const records: KnowledgeRecord[] = [];
  for (const [index, file] of markdownFiles.entries()) {
    records.push(await buildRecord(file, index + 1, mediaMap));
  }
  const topicOverrides = normalizeTopicOverrides(await readJson<TopicOverrideFile>(topicOverridesFile));
  applyTopicOverrides(records, topicOverrides);

  const musicInputActiveById = new Map(
    records.map((record): [string, boolean] => [
      record.id,
      hasActiveMusicInput(recordAudioUsageText(record), record.input_types),
    ]),
  );
  const previewCapabilities = await buildPreviewCapabilities(mediaMap, musicInputActiveById);
  const topics = buildTopicRecords(records);
  const searchIndex = buildSearchIndex(records);
  const subtitleRecords = await buildSubtitleRecords(records);
  const manifest = {
    schema_version: 1,
    source: {
      deep_generated_readme: repoPath(sourceReadme),
      deep_generated_dir: repoPath(sourceDir),
      catalog: repoPath(catalogFile),
      media_map: repoPath(mediaMapFile),
      topic_overrides: repoPath(topicOverridesFile),
    },
    outputs: {
      manifest: 'curation/knowledge/generated/manifest.json',
      shader_index_json: 'curation/knowledge/generated/shader-index.json',
      shader_index_jsonl: 'curation/knowledge/generated/shader-index.jsonl',
      shader_subtitles_json: 'curation/knowledge/generated/shader-subtitles.json',
      preview_capabilities_json: 'curation/knowledge/generated/preview-capabilities.json',
      search_index_json: 'curation/knowledge/generated/search-index.json',
      ai_learning_chunks_jsonl: 'curation/knowledge/generated/ai-learning-chunks.jsonl',
      ai_learning_chunks_manifest_json: 'curation/knowledge/generated/ai-learning-chunks-manifest.json',
      topics_json: 'curation/knowledge/generated/topics.json',
      topic_overrides_json: 'curation/knowledge/generated/topic-overrides.json',
      shader_taxonomy_json: 'curation/knowledge/generated/shader-taxonomy.json',
      taxonomy_tree_json: 'curation/knowledge/generated/taxonomy-tree.json',
      shader_learning_map_json: 'curation/knowledge/generated/shader-learning-map.json',
      shader_learning_map_jsonl: 'curation/knowledge/generated/shader-learning-map.jsonl',
      teaching_manual_manifest_json: 'curation/knowledge/generated/teaching-manual-manifest.json',
      learning_map: 'curation/knowledge/learning-map.md',
      taxonomy_map: 'curation/knowledge/taxonomy-map.md',
      shader_learning_book: 'curation/knowledge/shader-learning-book.md',
      teaching_manual: 'curation/knowledge/teaching-manual/README.md',
      ai_context_pack: 'curation/knowledge/ai-context-pack.md',
      ai_learning_chunks: 'curation/knowledge/ai-learning-chunks.md',
      topic_pages: 'curation/knowledge/topics/*.md',
    },
    stats: {
      shader_count: records.length,
      catalog_subtitle_count: subtitleRecords.length,
      catalog_subtitle_sources: countBy(subtitleRecords.map((record) => record.source)),
      render_available: records.filter((record) => record.render_available).length,
      source_available: records.filter((record) => record.source_available).length,
      preview_capability_counts: previewCapabilities.counts,
      status_counts: countBy(records.map((record) => record.deep_status)),
      rights_flags: topCounts(records.flatMap((record) => record.rights_flags), 20),
      topics: topics.map((topic) => ({ id: topic.id, title: topic.title, count: topic.count })),
      pass_types: topCounts(records.flatMap((record) => expandCounts(record.pass_types)), 20),
      input_types: topCounts(records.flatMap((record) => expandCounts(record.input_types)), 20),
    },
  };

  await writeFile(join(generatedDir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  await writeFile(join(generatedDir, 'shader-index.json'), `${JSON.stringify(records)}\n`, 'utf8');
  await writeFile(join(generatedDir, 'shader-index.jsonl'), `${records.map((record) => JSON.stringify(record)).join('\n')}\n`, 'utf8');
  await writeFile(join(generatedDir, 'preview-capabilities.json'), `${JSON.stringify(previewCapabilities)}\n`, 'utf8');
  await writeFile(join(generatedDir, 'shader-subtitles.json'), `${JSON.stringify({
    schema_version: 1,
    generated_at: new Date().toISOString(),
    total: subtitleRecords.length,
    subtitles: subtitleRecords,
  })}\n`, 'utf8');
  await writeFile(join(generatedDir, 'topics.json'), `${JSON.stringify(topics)}\n`, 'utf8');
  await writeFile(join(generatedDir, 'search-index.json'), `${JSON.stringify({ schema_version: 1, ...searchIndex })}\n`, 'utf8');

  await cleanTopicPages();
  await writeFile(join(knowledgeDir, 'README.md'), renderReadme(records, topics), 'utf8');
  await writeFile(join(knowledgeDir, 'learning-map.md'), renderLearningMap(records, topics), 'utf8');
  await writeFile(join(knowledgeDir, 'ai-context-pack.md'), renderAiContextPack(records, topics), 'utf8');
  for (const topic of topics.filter((item) => item.count > 0)) {
    await writeFile(join(topicsDir, `${topic.id}.md`), renderTopicPage(topic), 'utf8');
  }

  console.log(`Indexed ${records.length} shader notes into ${repoPath(knowledgeDir)}`);
  console.log(`Generated ${subtitleRecords.length} Chinese shader subtitles`);
  console.log(`Generated ${previewCapabilities.total} preview capability records`);
  console.log(`Generated ${topics.filter((topic) => topic.count > 0).length} topic pages`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
