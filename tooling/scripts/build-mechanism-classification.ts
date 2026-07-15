import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';
type DimensionKey = 'representations' | 'queries' | 'state_models' | 'shading_models' | 'stability_methods' | 'engine_targets';

interface KnowledgeRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle?: string;
  document_path: string;
  likes: number | null;
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  topics: string[];
}

interface LearningOverride {
  sequence?: number;
  id: string;
  primary_chapter: string;
  secondary_chapters?: string[];
  difficulty?: number;
  role?: LearningRole;
  priority?: number;
}

interface LearningOverrideFile {
  entries: LearningOverride[];
}

interface MechanismOverride {
  id: string;
  primary_mechanism: string;
  secondary_mechanisms?: string[];
  reason: string;
}

interface MechanismOverrideFile {
  entries: MechanismOverride[];
}

interface LearningChapter {
  id: string;
  title: string;
}

interface LearningStage {
  id: string;
  order: number;
  title: string;
  chapters: LearningChapter[];
}

interface LearningTaxonomy {
  stages: LearningStage[];
}

interface MechanismDefinition {
  id: string;
  order: number;
  title: string;
  description: string;
}

interface MechanismGroup {
  id: string;
  order: number;
  title: string;
  mechanisms: MechanismDefinition[];
}

interface DimensionDefinition {
  id: string;
  title: string;
}

interface MechanismTaxonomy {
  schema_version: 1;
  name: string;
  description: string;
  groups: MechanismGroup[];
  dimensions: Record<DimensionKey, DimensionDefinition[]>;
}

interface MechanismRule {
  id: string;
  chapterScores: Record<string, number>;
  publicLogicPatterns: RegExp[];
  textPatterns: RegExp[];
  defaults: Partial<Record<DimensionKey, string[]>>;
}

interface ScoreEvidence {
  mechanism: string;
  score: number;
  source: 'learning-chapter' | 'public-logic' | 'report-text' | 'pipeline' | 'manual-override';
  reason: string;
}

interface MechanismCandidate {
  id: string;
  title: string;
  score: number;
}

interface MechanismRecord {
  schema_version: 1;
  learning_order: number;
  source_sequence: number;
  popularity_order: number;
  id: string;
  name: string;
  zh_subtitle: string;
  document_path: string;
  primary_chapter: string;
  primary_mechanism: string;
  primary_mechanism_title: string;
  primary_mechanism_group: string;
  primary_mechanism_group_title: string;
  primary_mechanism_order: number;
  secondary_mechanisms: string[];
  secondary_mechanism_titles: string[];
  confidence: number;
  public_logic_refs: string[];
  representations: string[];
  queries: string[];
  state_models: string[];
  shading_models: string[];
  stability_methods: string[];
  engine_targets: string[];
  candidates: MechanismCandidate[];
  evidence: ScoreEvidence[];
}

interface MechanismMapFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  learning_taxonomy_source: string;
  learning_override_source: string;
  mechanism_override_source: string;
  shader_index_source: string;
  total: number;
  records: MechanismRecord[];
  groups: Array<{
    id: string;
    title: string;
    count: number;
    mechanisms: Array<{ id: string; title: string; count: number }>;
  }>;
}

interface ClassifiedDraft extends Omit<MechanismRecord, 'learning_order'> {
  learning_order?: number;
  difficulty: number;
  role: LearningRole;
  priority: number;
}

const repoRoot = resolve(import.meta.dirname, '..', '..');
const mechanismTaxonomyPath = join(repoRoot, 'curation', '02-知识系统', 'mechanism-taxonomy-v1.json');
const learningTaxonomyPath = join(repoRoot, 'curation', '02-知识系统', 'learning-taxonomy-v1.json');
const learningOverridesPath = join(repoRoot, 'curation', '02-知识系统', 'learning-overrides.json');
const mechanismOverridesPath = join(repoRoot, 'curation', '02-知识系统', 'mechanism-overrides.json');
const shaderIndexPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-index.json');
const publicLogicDir = join(repoRoot, 'curation', '01-深读源文档', '公共逻辑');
const outputJsonPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-mechanism-map.json');
const outputJsonlPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-mechanism-map.jsonl');
const auditJsonPath = join(repoRoot, 'artifacts', 'reports', 'shader-mechanism-audit.json');
const auditMarkdownPath = join(repoRoot, 'docs', '生成报告', 'Shader机制分类审计.md');

const roleOrder: Record<LearningRole, number> = {
  tutorial: 1,
  reference: 2,
  core: 3,
  'case-study': 4,
  advanced: 5,
  capstone: 6,
};

const rules: MechanismRule[] = [
  rule('direct-color', {
    chapters: { 'foundation.coordinates-color': 30 },
    refs: [/余弦调色板|解析带限余弦|规则球体的表面边缘与背景分流/],
    text: [/fragcoord|iresolution|uv归一化|palette|调色|直接.*颜色|cosine/i],
    defaults: dimensions(['screen-2d'], ['direct-evaluation'], ['stateless'], ['unlit-mask'], [], ['fullscreen-post', 'material-pixel']),
  }),
  rule('sdf-2d', {
    chapters: { 'foundation.shaping-2d': 30 },
    refs: [/二维sdf|二维曲线距离|标量场等值线|屏幕导数阈值抗锯齿|距离场像素锥覆盖累积|六边形网格语义坐标/],
    text: [/2d\s*sdf|二维.*距离|sdcircle|sdbox|smoothstep|fwidth|覆盖率|描边|mask/i],
    defaults: dimensions(['screen-2d', 'sdf'], ['direct-evaluation'], ['stateless'], ['unlit-mask'], ['analytic-aa', 'derivative-filtering'], ['material-pixel', 'fullscreen-post']),
  }),
  rule('procedural-signal', {
    chapters: { 'foundation.hash-random-noise': 30, 'natural.water-ocean': 7, 'natural.terrain-landscape': 7 },
    refs: [/多频信号叠加|多级域扭曲|格点噪声平滑重建|逆幂平滑voronoi|离散voronoi邻域搜索|格元哈希驱动/],
    text: [/\bhash\b|noise|fbm|噪声|域扭曲|domain\s*warp|随机函数|多频/i],
    defaults: dimensions(['procedural-signal'], ['direct-evaluation'], ['stateless'], ['unlit-mask'], ['mip-lod'], ['material-pixel', 'vertex-displacement', 'bake-precompute']),
  }),
  rule('grid-pattern', {
    chapters: { 'foundation.shaping-2d': 9, 'foundation.hash-random-noise': 9 },
    refs: [/truchet|六边形网格|离散voronoi|周期格有限候选|球面fibonacci|球面叶序|最近多面体顶点轴/],
    text: [/voronoi|truchet|hexagonal|六边形|格元|cell\s*id|tile|平铺|重复图案/i],
    defaults: dimensions(['screen-2d', 'procedural-signal'], ['neighborhood-sampling'], ['stateless'], ['unlit-mask'], ['analytic-aa'], ['material-pixel', 'fullscreen-post']),
  }),
  rule('layer-composition', {
    chapters: { 'composition.style-illustration': 25, 'systems.shader-app-game-ui': 8 },
    refs: [/显式层序的程序图形合成|着色器端字形|明暗驱动各向异性排线|有限调色板|低分辨率逻辑画布|多相位采样艺术化线条|解析平面承载的二维程序遮罩/],
    text: [/图层|layer|字体|字形|排线|dither|抖动|npr|水彩|插画|卡通|海报/i],
    defaults: dimensions(['screen-2d'], ['direct-evaluation'], ['stateless'], ['npr', 'unlit-mask'], ['analytic-aa', 'derivative-filtering'], ['material-pixel', 'fullscreen-post']),
  }),
  rule('analytic-intersection', {
    chapters: { 'geometry.ray-setup-intersections': 32 },
    refs: [/解析射线基元求交|射线到局部二维基|解析多项式隐式面求交|解析运动基元|规则球体的表面边缘|代理几何命中后的图像重投影/],
    text: [/ray.*intersection|解析求交|sphere.*intersect|box.*intersect|plane.*intersect|二次方程|多项式求根/i],
    defaults: dimensions(['analytic-geometry'], ['analytic-intersection'], ['stateless'], ['empirical-surface'], ['early-exit'], ['material-pixel', 'raytracing']),
  }),
  rule('sdf-raymarch', {
    chapters: { 'geometry.sdf-primitives-composition': 32, 'composition.large-scene-organization': 6 },
    refs: [/sdf光线步进与几何缓冲|距离场几何与材质载荷|距离场方向可见度步进|距离步进中的程序载荷|距离场步进中的发光|实体sdf薄壳化|单元边界约束的距离场步进|状态纹理驱动sdf位移|隐式函数梯度距离估计/],
    text: [/raymarch|sphere\s*tracing|距离场步进|\bsdf\b|map\s*\(|soft\s*shadow|材质\s*id/i],
    defaults: dimensions(['sdf'], ['sphere-tracing'], ['stateless'], ['empirical-surface'], ['adaptive-step', 'early-exit'], ['material-pixel', 'compute']),
  }),
  rule('heightfield-tracing', {
    chapters: { 'geometry.heightfield-tracing': 34, 'natural.water-ocean': 15, 'natural.terrain-landscape': 15 },
    refs: [/高度场割线求交|非严格高度场的松弛步进|二维标量场差分法线与曲率|三角网格高度场逐单元遍历/],
    text: [/height.?field|高度场|height\s*map|海面求交|terrain\s*march|割线|二分求根|单值表面/i],
    defaults: dimensions(['heightfield'], ['heightfield-root'], ['stateless'], ['empirical-surface'], ['adaptive-step', 'mip-lod', 'early-exit'], ['material-pixel', 'vertex-displacement', 'compute']),
  }),
  rule('voxel-traversal', {
    chapters: { 'geometry.voxel-grid': 36 },
    refs: [/规则网格dda|网格遍历与单元内局部几何|体素命中面的邻格|查询式递归格元|三角网格高度场逐单元遍历/],
    text: [/\bdda\b|voxel|体素|grid\s*traversal|跨格|cell.*boundary|格元遍历/i],
    defaults: dimensions(['voxel-grid'], ['dda-traversal'], ['stateless'], ['empirical-surface'], ['early-exit', 'proxy-acceleration'], ['material-pixel', 'compute', 'raytracing']),
  }),
  rule('fractal-folding', {
    chapters: { 'geometry.space-repetition-folding': 30 },
    refs: [/折叠反演分形距离估计|迭代分形的解析导数|分形迭代轨道统计|固定轮数仿射kifs|有限等距反射折叠|poincare圆盘反演|逆立体投影与共形/],
    text: [/fractal|分形|kifs|mandel|julia|空间折叠|反演|folding|迭代距离估计|极坐标重复/i],
    defaults: dimensions(['sdf', 'procedural-signal'], ['sphere-tracing', 'direct-evaluation'], ['stateless'], ['empirical-surface'], ['early-exit', 'adaptive-step'], ['material-pixel', 'compute']),
  }),
  rule('hybrid-query', {
    chapters: { 'composition.large-scene-organization': 22, 'composition.remake-demoscene': 9 },
    refs: [/粗代理筛选后的局部高精度距离查询|异构求交模块的深度上界调度|查询式递归格元|昂贵场查询的预计算加速层|网格遍历与单元内局部几何/],
    text: [/混合求交|代理几何|broad.?phase|深度上界|异构.*求交|加速结构|粗筛|多种.*几何/i],
    defaults: dimensions(['hybrid-scene'], ['analytic-intersection', 'sphere-tracing'], ['intra-frame-multipass'], ['empirical-surface'], ['proxy-acceleration', 'early-exit'], ['custom-render-pass', 'compute', 'raytracing']),
  }),
  rule('surface-lighting', {
    chapters: { 'material.normals-shadows-ao': 32 },
    refs: [/距离场方向可见度步进|无uv表面的三向纹理投影与差分凹凸|法线深度轮廓检测|体素命中面的邻格占据|选择性材质门控的低预算二次反射/],
    text: [/法线|normal|soft\s*shadow|ambient\s*occlusion|\bao\b|漫反射|specular|轮廓检测/i],
    defaults: dimensions(['hybrid-scene'], ['direct-evaluation'], ['stateless'], ['empirical-surface'], ['derivative-filtering'], ['material-pixel']),
  }),
  rule('pbr-brdf', {
    chapters: { 'material.pbr-brdf': 36 },
    refs: [/实时微表面直接光|split-sum镜面ibl|多叶bsdf采样与混合pdf/],
    text: [/\bpbr\b|\bbrdf\b|\bggx\b|cook.?torrance|roughness|metallic|microfacet|微表面|金属度|粗糙度/i],
    defaults: dimensions(['hybrid-scene'], ['direct-evaluation'], ['stateless'], ['microfacet-pbr'], ['mip-lod'], ['material-pixel', 'custom-render-pass']),
  }),
  rule('path-tracing', {
    chapters: { 'material.pbr-brdf': 18, 'systems.multipass-feedback': 7 },
    refs: [/固定反弹随机路径积分与吞吐量更新|直接光双策略mis|多叶bsdf采样与混合pdf|随机积分的跨帧累积与历史有效性/],
    text: [/path\s*trac|路径追踪|路径积分|吞吐量|multiple\s*importance|\bmis\b|俄罗斯轮盘|radiance.*sample/i],
    defaults: dimensions(['hybrid-scene'], ['stochastic-path'], ['temporal-accumulation'], ['microfacet-pbr'], ['jitter', 'temporal-validation', 'early-exit'], ['raytracing', 'compute']),
  }),
  rule('transparent-medium', {
    chapters: { 'material.reflection-refraction-fresnel': 36, 'natural.water-ocean': 9 },
    refs: [/透明介质的fresnel全反射与beer吸收|符号翻转的sdf介质内部出射追踪|多波长方向采样与显示颜色重建|透明外壳约束的内部体积积分/],
    text: [/fresnel|折射|反射|refraction|reflection|\bior\b|beer|吸收|色散|全反射|玻璃|透明介质/i],
    defaults: dimensions(['hybrid-scene'], ['analytic-intersection', 'sphere-tracing'], ['stateless'], ['reflective-refractive'], ['early-exit'], ['material-pixel', 'raytracing']),
  }),
  rule('thickness-scattering', {
    chapters: { 'material.transparency-sss': 36 },
    refs: [/距离场内部探针的厚度与透光近似|表面余弦剖面的无厚度散射近似|实体sdf薄壳化/],
    text: [/subsurface|\bsss\b|次表面|thickness|厚度|透光|transluc|背光|蜡质|皮肤/i],
    defaults: dimensions(['sdf', 'hybrid-scene'], ['direct-evaluation'], ['stateless'], ['thickness-subsurface'], ['mip-lod'], ['material-pixel', 'bake-precompute']),
  }),
  rule('texture-filtering', {
    chapters: { 'systems.texture-media': 18, 'material.normals-shadows-ao': 8 },
    refs: [/无uv表面的三向纹理投影与差分凹凸|射线微分程序纹理过滤|随机偏移纹理去平铺与原导数采样|单位方向的球面经纬映射|立方体贴图中的三维体数据分页/],
    text: [/triplanar|三向投影|球面映射|texture\s*lod|texture\s*grad|mipmap|ray\s*differential|去平铺|cubemap/i],
    defaults: dimensions(['external-media', 'hybrid-scene'], ['direct-evaluation'], ['stateless'], ['empirical-surface'], ['derivative-filtering', 'mip-lod'], ['material-pixel', 'custom-render-pass']),
  }),
  rule('screen-postprocess', {
    chapters: { 'material.postprocess-color': 36 },
    refs: [/当前帧屏幕空间加权邻域bloom|屏幕空间径向加权回采样|coc载荷驱动的屏幕空间景深|场景缓冲运动代理驱动的单帧方向模糊|屏幕高度场法线驱动的背景折射|屏幕轴向程序镜头鬼影|法线深度轮廓检测|当前帧空间门控故障/],
    text: [/post.?process|后处理|bloom|景深|\bdof\b|motion\s*blur|glitch|crt|色调映射|tonemap|屏幕空间|径向模糊/i],
    defaults: dimensions(['screen-2d', 'external-media'], ['neighborhood-sampling'], ['intra-frame-multipass'], ['postprocess'], ['derivative-filtering', 'mip-lod'], ['fullscreen-post', 'custom-render-pass']),
  }),
  rule('volume-integration', {
    chapters: { 'natural.clouds-fog-volume': 30, 'natural.fire-energy': 9, 'natural.space-planet-nebula': 8 },
    refs: [/固定步长前到后体积alpha合成|固定深度层程序场累积|单邻点密度差的艺术化体积受光|解析包围体内的场值调度艺术体积累积|透明外壳约束的内部体积积分/],
    text: [/volume|volumetric|体积|density|密度场|transmittance|透射率|ray\s*march.*alpha|前到后.*合成/i],
    defaults: dimensions(['volume-density'], ['volume-march'], ['stateless'], ['participating-media'], ['jitter', 'early-exit', 'mip-lod'], ['volume', 'compute', 'custom-render-pass']),
  }),
  rule('atmospheric-scattering', {
    chapters: { 'natural.clouds-fog-volume': 16, 'natural.space-planet-nebula': 13 },
    refs: [/视线样本的光向光学深度单次散射/],
    text: [/atmospher|大气散射|光学深度|single\s*scattering|rayleigh|mie|天空模型|太阳散射/i],
    defaults: dimensions(['volume-density'], ['volume-march'], ['stateless'], ['participating-media'], ['mip-lod', 'early-exit'], ['volume', 'custom-render-pass']),
  }),
  rule('emissive-field', {
    chapters: { 'natural.fire-energy': 32, 'natural.space-planet-nebula': 6 },
    refs: [/距离场步进中的发光邻近度累积|温度标量的黑体rgb近似|二维曲线距离的核心与外晕分层|格元哈希驱动的无状态火星/],
    text: [/emissive|自发光|火焰|闪电|极光|aurora|plasma|等离子|blackbody|黑体|glow|能量线/i],
    defaults: dimensions(['procedural-signal', 'volume-density'], ['direct-evaluation', 'volume-march'], ['stateless'], ['emissive'], ['early-exit'], ['material-pixel', 'volume', 'vfx-particles']),
  }),
  rule('feedback-state', {
    chapters: { 'systems.multipass-feedback': 32, 'systems.simulation-fluid-particles': 8 },
    refs: [/反馈状态生命周期|固定纹素结构化反馈状态表|多维状态纹理的线性化与分段寻址|跳跃泛洪最近种子传播|双通道模糊竞争反馈|模糊派生场驱动的扩张反馈|动态最近身份反馈与稀疏补种|当前帧派生场与下一帧主求解闭环/],
    text: [/反馈|feedback|上一帧|previous\s*frame|history\s*buffer|状态纹理|iframe.*初始化|ping.?pong/i],
    defaults: dimensions(['state-texture'], ['feedback-readback'], ['frame-feedback'], ['unlit-mask'], ['temporal-validation'], ['render-target-feedback', 'compute']),
  }),
  rule('grid-simulation', {
    chapters: { 'systems.simulation-fluid-particles': 34 },
    refs: [/反馈场反向回采样与平流|同构buffer串联的固定子步求解|速度压力墨水多次求解|多尺度环流采样驱动的单缓冲自平流|像素粒子的邻域汇聚再积分|当前帧派生场与下一帧主求解闭环|双通道模糊竞争反馈|模糊派生场驱动的扩张反馈/],
    text: [/reaction.?diffusion|反应扩散|fluid|流体|advection|平流|pressure|压力|vorticity|元胞自动机|cellular\s*automata|固定子步|迭代求解/i],
    defaults: dimensions(['state-texture', 'voxel-grid'], ['neighborhood-sampling', 'feedback-readback'], ['frame-feedback', 'iterative-simulation'], ['unlit-mask'], ['temporal-validation'], ['compute', 'render-target-feedback']),
  }),
  rule('particle-state', {
    chapters: { 'systems.simulation-fluid-particles': 22 },
    refs: [/屏幕空间粒子贡献与历史拖尾合成|像素粒子的邻域汇聚再积分|二维纹理中的三维双簇sph粒子管线|动态最近身份反馈与稀疏补种/],
    text: [/particle|粒子|\bsph\b|粒子状态|位置.*速度|position.*velocity|拖尾/i],
    defaults: dimensions(['particles', 'state-texture'], ['neighborhood-sampling', 'feedback-readback'], ['frame-feedback', 'iterative-simulation'], ['emissive'], ['temporal-validation'], ['compute', 'vfx-particles', 'render-target-feedback']),
  }),
  rule('temporal-integration', {
    chapters: { 'systems.multipass-feedback': 18, 'material.pbr-brdf': 6 },
    refs: [/随机积分的跨帧累积与历史有效性|程序场的帧内时间超采样|解析运动基元的快门时间覆盖|辐射缓存的跨帧单步推进与预热/],
    text: [/temporal|时间累积|跨帧累积|重投影|reprojection|history.*valid|渐进采样|progressive|motion\s*blur.*sample/i],
    defaults: dimensions(['state-texture'], ['feedback-readback', 'stochastic-path'], ['temporal-accumulation'], ['postprocess'], ['jitter', 'temporal-validation'], ['compute', 'render-target-feedback', 'custom-render-pass']),
  }),
  rule('precompute-acceleration', {
    chapters: { 'systems.multipass-feedback': 10, 'composition.performance-codegolf': 7 },
    refs: [/昂贵场查询的预计算加速层|辐射缓存的跨帧单步推进与预热|纹理化多pass小型神经网络推理|gpu分桶概率直方图/],
    text: [/precompute|预计算|cache|缓存|bake|烘焙|加速层|查找表|lookup\s*table|神经网络推理/i],
    defaults: dimensions(['state-texture'], ['direct-evaluation'], ['precompute-cache'], ['unlit-mask'], ['proxy-acceleration'], ['compute', 'bake-precompute']),
  }),
  rule('audio-reactive', {
    chapters: { 'systems.audio-interaction': 36 },
    refs: [/音频纹理的频谱与波形双行采样|音频频段到视觉参数的稳定映射|soundpass的逐采样无状态合成|共享节拍时间轴的音画同步|节拍小节与包络驱动的程序编曲/],
    text: [/fft|waveform|频谱|音频|audio|sound\s*pass|mainsound|节拍|beat|包络|音乐驱动/i],
    defaults: dimensions(['external-media', 'procedural-signal'], ['direct-evaluation'], ['stateless'], ['emissive'], [], ['audio', 'material-pixel']),
  }),
  rule('interaction-ui', {
    chapters: { 'systems.shader-app-game-ui': 34, 'systems.audio-interaction': 10 },
    refs: [/键盘纹理三行状态与边沿事件|着色器端字形寻址覆盖与排版|固定纹素结构化反馈状态表|低分辨率逻辑画布与显示设备呈现/],
    text: [/imouse|mouse|鼠标|keyboard|键盘|gui|界面|菜单|状态机|小游戏|game|交互|字体渲染|文字系统/i],
    defaults: dimensions(['screen-2d', 'state-texture'], ['direct-evaluation', 'feedback-readback'], ['interactive-state'], ['unlit-mask'], ['analytic-aa'], ['material-pixel', 'render-target-feedback']),
  }),
  rule('media-data-decoding', {
    chapters: { 'systems.texture-media': 32, 'systems.shader-app-game-ui': 7 },
    refs: [/shader常量中的紧凑静态数据解码|立方体贴图中的三维体数据分页|纹理化多pass小型神经网络推理|单位方向的球面经纬映射/],
    text: [/texture|纹理输入|cubemap|video|webcam|volume\s*texture|数据解码|常量数组|位打包|bit.*pack|sprite.*decode/i],
    defaults: dimensions(['external-media'], ['direct-evaluation'], ['stateless'], ['unlit-mask'], ['mip-lod'], ['material-pixel', 'compute', 'bake-precompute']),
  }),
  rule('complete-scene', {
    chapters: { 'composition.large-scene-organization': 32, 'composition.remake-demoscene': 22, 'foundation.reading-debugging': 18, 'natural.terrain-landscape': 7, 'natural.space-planet-nebula': 7 },
    refs: [/路径函数同步相机与场景局部坐标|异构求交模块的深度上界调度|显式层序的程序图形合成/],
    text: [/完整场景|大型场景|scene.*organization|camera\s*path|角色|材质\s*id|复刻|remake|tribute|demoscene/i],
    defaults: dimensions(['hybrid-scene'], ['direct-evaluation', 'analytic-intersection', 'sphere-tracing'], ['intra-frame-multipass'], ['empirical-surface', 'postprocess'], ['early-exit', 'proxy-acceleration'], ['material-pixel', 'custom-render-pass']),
  }),
  rule('performance-codegolf', {
    chapters: { 'composition.performance-codegolf': 36, 'composition.remake-demoscene': 8 },
    refs: [/压缩glsl中的未初始化状态与循环求值顺序|shader常量中的紧凑静态数据解码/],
    text: [/code.?golf|短代码|字符限制|压缩\s*glsl|demoscene|性能预算|低成本|cheap|fast|迭代预算/i],
    defaults: dimensions(['procedural-signal'], ['direct-evaluation'], ['stateless'], ['unlit-mask'], ['early-exit'], ['material-pixel']),
  }),
];

function rule(
  id: string,
  value: {
    chapters: Record<string, number>;
    refs: RegExp[];
    text: RegExp[];
    defaults: Partial<Record<DimensionKey, string[]>>;
  },
): MechanismRule {
  return {
    id,
    chapterScores: value.chapters,
    publicLogicPatterns: value.refs,
    textPatterns: value.text,
    defaults: value.defaults,
  };
}

function dimensions(
  representations: string[],
  queries: string[],
  stateModels: string[],
  shadingModels: string[],
  stabilityMethods: string[],
  engineTargets: string[],
): Partial<Record<DimensionKey, string[]>> {
  return {
    representations,
    queries,
    state_models: stateModels,
    shading_models: shadingModels,
    stability_methods: stabilityMethods,
    engine_targets: engineTargets,
  };
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

async function writeText(path: string, content: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content, 'utf8');
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeText(path, `${JSON.stringify(value, null, 2)}\n`);
}

function normalizeLabel(value: string): string {
  return value.normalize('NFKC').toLowerCase().replace(/[\s`*_—–-]+/g, '');
}

function unique(values: string[]): string[] {
  return [...new Set(values.filter(Boolean))];
}

function extractTeachingSection(markdown: string): string {
  const heading = '## 代码理解与教学拆解';
  const start = markdown.indexOf(heading);
  if (start < 0) return markdown.slice(0, 30_000);
  const bodyStart = start + heading.length;
  const remainder = markdown.slice(bodyStart);
  const nextHeading = remainder.search(/\r?\n## (?!#)/);
  return (nextHeading >= 0 ? remainder.slice(0, nextHeading) : remainder).slice(0, 30_000);
}

function extractPublicLogicRefs(markdown: string): string[] {
  return unique([...markdown.matchAll(/引用\s+公共逻辑::([^\r\n]+)/g)]
    .map((match) => match[1].replace(/[（(].*$/, '').trim()));
}

function audioInputMarkedMetadataOnly(text: string): boolean {
  return [
    /(?:musicstream|music|音频|soundcloud|配乐)[^。；\n]{0,120}(?:未|没有|不)(?:实际)?(?:被)?(?:采样|读取|参与|依赖|驱动)/i,
    /(?:未|没有|不)(?:实际)?(?:采样|读取|依赖|驱动)[^。；\n]{0,120}(?:musicstream|music|音频|soundcloud|配乐|该通道)/i,
    /不是音频响应|画面(?:核心)?不依赖音频|音乐只是作品说明|音乐只是.*语境/i,
  ].some((pattern) => pattern.test(text));
}

function hasActiveAudioInput(record: KnowledgeRecord, text: string): boolean {
  if ((record.pass_types?.sound ?? 0) > 0) return true;
  const hasInput = Object.keys(record.input_types ?? {}).some((type) => /music|musicstream|mic/i.test(type));
  return hasInput && !audioInputMarkedMetadataOnly(text);
}

function mechanismMetadataScore(
  ruleItem: MechanismRule,
  record: KnowledgeRecord,
  text: string,
  primaryChapter: string,
  activeAudioInput: boolean,
): ScoreEvidence[] {
  const evidence: ScoreEvidence[] = [];
  const passCount = Object.values(record.pass_types ?? {}).reduce((sum, count) => sum + count, 0);
  const inputTypes = Object.keys(record.input_types ?? {});
  const add = (score: number, reason: string) => evidence.push({ mechanism: ruleItem.id, score, source: 'pipeline', reason });

  if (ruleItem.id === 'feedback-state' && /buffer/.test(inputTypes.join(' ')) && /上一帧|反馈|history|previous\s*frame/i.test(text)) add(16, 'Buffer 输入与历史回读同时出现');
  if (ruleItem.id === 'grid-simulation' && primaryChapter === 'systems.simulation-fluid-particles' && /模拟|solver|advection|reaction|pressure|fluid|扩散|元胞/i.test(text)) add(passCount >= 3 ? 26 : 20, `${passCount} 个 Pass 的网格状态求解`);
  if (ruleItem.id === 'particle-state' && primaryChapter === 'systems.simulation-fluid-particles' && /particle|粒子|\bsph\b/i.test(`${record.name}\n${text}`)) add(24, '学习主题以粒子状态为顶层语义');
  if (ruleItem.id === 'screen-postprocess' && passCount > 1 && /bloom|blur|dof|后处理|屏幕空间/i.test(text)) add(10, '多 Pass 屏幕处理');
  if (ruleItem.id === 'audio-reactive' && activeAudioInput) add(20, '存在有效 Sound Pass 或音频采样');
  if (ruleItem.id === 'interaction-ui' && inputTypes.some((type) => /keyboard/i.test(type))) add(18, '存在键盘输入');
  if (ruleItem.id === 'media-data-decoding' && inputTypes.some((type) => /texture|cubemap|video|webcam|volume/i.test(type))) add(10, '存在外部媒体输入');
  if (ruleItem.id === 'temporal-integration' && passCount > 1 && /累积|reproject|progressive|temporal/i.test(text)) add(12, '多 Pass 时间累积');
  if (ruleItem.id === 'complete-scene' && passCount >= 4) add(6, `${passCount} 个 Pass 的完整工程组织`);
  return evidence;
}

function confidenceFor(top: number, second: number, publicLogicRefs: string[], evidence: ScoreEvidence[]): number {
  const margin = Math.max(0, top - second);
  const publicLogicEvidence = evidence.some((item) => item.source === 'public-logic');
  const raw = 0.34
    + Math.min(0.30, top / 180)
    + Math.min(0.22, margin / 90)
    + (publicLogicEvidence ? 0.10 : 0)
    + (publicLogicRefs.length >= 2 ? 0.03 : 0);
  return Number(Math.min(0.99, raw).toFixed(2));
}

function classifyRecord(
  record: KnowledgeRecord,
  learningOverride: LearningOverride,
  markdown: string,
  taxonomy: MechanismTaxonomy,
  mechanismById: Map<string, MechanismDefinition & { groupId: string; groupTitle: string; globalOrder: number }>,
  publicLogicNameByNormalized: Map<string, string>,
  mechanismOverride?: MechanismOverride,
): ClassifiedDraft {
  const teachingText = extractTeachingSection(markdown);
  const textForMatching = `${record.name}\n${record.zh_subtitle ?? ''}\n${teachingText}`.normalize('NFKC').toLowerCase();
  const normalizedText = normalizeLabel(textForMatching);
  const publicLogicRefs = extractPublicLogicRefs(teachingText)
    .map((reference) => publicLogicNameByNormalized.get(normalizeLabel(reference)) ?? reference);
  const normalizedRefs = publicLogicRefs.map(normalizeLabel);
  const activeAudioInput = hasActiveAudioInput(record, teachingText);
  const allEvidence: ScoreEvidence[] = [];
  const totals = new Map<string, number>();
  const add = (item: ScoreEvidence) => {
    allEvidence.push(item);
    totals.set(item.mechanism, (totals.get(item.mechanism) ?? 0) + item.score);
  };

  for (const item of rules) {
    const chapterScore = item.chapterScores[learningOverride.primary_chapter];
    if (chapterScore) add({ mechanism: item.id, score: chapterScore, source: 'learning-chapter', reason: learningOverride.primary_chapter });

    let matchedPublicLogicCount = 0;
    for (let index = 0; index < normalizedRefs.length; index += 1) {
      if (item.publicLogicPatterns.some((pattern) => pattern.test(normalizedRefs[index]))) {
        matchedPublicLogicCount += 1;
        add({ mechanism: item.id, score: matchedPublicLogicCount === 1 ? 38 : 12, source: 'public-logic', reason: publicLogicRefs[index] });
      }
    }

    for (const pattern of item.textPatterns) {
      if (item.id === 'audio-reactive' && !activeAudioInput && learningOverride.primary_chapter !== 'systems.audio-interaction') continue;
      if (pattern.test(textForMatching)) add({ mechanism: item.id, score: 7, source: 'report-text', reason: pattern.source });
    }

    for (const evidence of mechanismMetadataScore(item, record, teachingText, learningOverride.primary_chapter, activeAudioInput)) add(evidence);
  }

  if (totals.size === 0) {
    add({ mechanism: 'complete-scene', score: 10, source: 'learning-chapter', reason: '无明确机制信号，归入完整场景阅读' });
  }

  let candidates = [...totals.entries()]
    .map(([id, scoreValue]) => ({ id, title: mechanismById.get(id)?.title ?? id, score: scoreValue }))
    .sort((a, b) => b.score - a.score || (mechanismById.get(a.id)?.globalOrder ?? 9999) - (mechanismById.get(b.id)?.globalOrder ?? 9999))
    .slice(0, 6);
  if (mechanismOverride) {
    const overrideDefinition = mechanismById.get(mechanismOverride.primary_mechanism);
    if (!overrideDefinition) throw new Error(`Unknown override mechanism: ${mechanismOverride.primary_mechanism}`);
    candidates = [
      { id: overrideDefinition.id, title: overrideDefinition.title, score: Math.max(100, (candidates[0]?.score ?? 0) + 20) },
      ...candidates.filter((candidate) => candidate.id !== overrideDefinition.id),
    ].slice(0, 6);
    allEvidence.push({
      mechanism: overrideDefinition.id,
      score: 100,
      source: 'manual-override',
      reason: mechanismOverride.reason,
    });
  }
  const primaryCandidate = candidates[0];
  const primary = mechanismById.get(primaryCandidate.id);
  if (!primary) throw new Error(`Unknown mechanism: ${primaryCandidate.id}`);
  const secondaryCandidates = mechanismOverride?.secondary_mechanisms
    ? mechanismOverride.secondary_mechanisms
      .filter((id) => id !== primary.id)
      .map((id) => {
        const definition = mechanismById.get(id);
        if (!definition) throw new Error(`Unknown secondary override mechanism: ${id}`);
        return { id, title: definition.title, score: totals.get(id) ?? 0 };
      })
      .slice(0, 4)
    : candidates
      .slice(1)
      .filter((candidate) => candidate.score >= Math.max(16, primaryCandidate.score * 0.42))
      .slice(0, 4);
  const ruleItem = rules.find((item) => item.id === primary.id);
  if (!ruleItem) throw new Error(`Missing rule for mechanism: ${primary.id}`);

  const dimensionValues = Object.fromEntries(
    (Object.keys(taxonomy.dimensions) as DimensionKey[]).map((key) => [key, [...(ruleItem.defaults[key] ?? [])]]),
  ) as Record<DimensionKey, string[]>;
  const textAndRefs = `${normalizedText}\n${normalizedRefs.join('\n')}`;
  const addDimension = (key: DimensionKey, ...values: string[]) => {
    dimensionValues[key] = unique([...dimensionValues[key], ...values]);
  };

  const passCount = Object.values(record.pass_types ?? {}).reduce((sum, count) => sum + count, 0);
  const inputTypes = Object.keys(record.input_types ?? {});
  const selectedMechanisms = new Set([primary.id, ...secondaryCandidates.map((candidate) => candidate.id)]);
  if (passCount > 1) addDimension('state_models', 'intra-frame-multipass');
  if ([...selectedMechanisms].some((id) => ['feedback-state', 'grid-simulation', 'particle-state', 'temporal-integration', 'precompute-acceleration'].includes(id))) addDimension('representations', 'state-texture');
  if ([...selectedMechanisms].some((id) => ['feedback-state', 'grid-simulation', 'particle-state'].includes(id))) addDimension('state_models', 'frame-feedback');
  if ([...selectedMechanisms].some((id) => ['grid-simulation', 'particle-state'].includes(id))) addDimension('state_models', 'iterative-simulation');
  if ([...selectedMechanisms].some((id) => ['temporal-integration', 'path-tracing'].includes(id))) addDimension('state_models', 'temporal-accumulation');
  if (selectedMechanisms.has('interaction-ui') || inputTypes.some((type) => /keyboard/i.test(type))) addDimension('state_models', 'interactive-state');
  if (inputTypes.some((type) => /texture|cubemap|video|webcam|volume/i.test(type)) || activeAudioInput) addDimension('representations', 'external-media');
  if (/fwidth|屏幕导数|覆盖率|解析抗锯齿/.test(textAndRefs)) addDimension('stability_methods', 'analytic-aa', 'derivative-filtering');
  if (/mip|lod|texturegrad|texturelod|射线微分/.test(textAndRefs)) addDimension('stability_methods', 'mip-lod');
  if (/jitter|抖动|随机偏移/.test(textAndRefs)) addDimension('stability_methods', 'jitter');
  if (/历史有效性|historyvalid|重投影/.test(textAndRefs)) addDimension('stability_methods', 'temporal-validation');
  if (/代理|预计算加速|深度上界|粗筛/.test(textAndRefs)) addDimension('stability_methods', 'proxy-acceleration');
  if (/提前终止|earlyout|earlyexit|透射率.*终止/.test(textAndRefs)) addDimension('stability_methods', 'early-exit');
  if (/自适应步长|松弛步进|sphere.?tracing/.test(textAndRefs)) addDimension('stability_methods', 'adaptive-step');
  if (dimensionValues.state_models.length === 0) addDimension('state_models', 'stateless');

  return {
    schema_version: 1,
    source_sequence: record.sequence,
    popularity_order: learningOverride.sequence ?? record.sequence,
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle ?? '',
    document_path: record.document_path,
    primary_chapter: learningOverride.primary_chapter,
    primary_mechanism: primary.id,
    primary_mechanism_title: primary.title,
    primary_mechanism_group: primary.groupId,
    primary_mechanism_group_title: primary.groupTitle,
    primary_mechanism_order: primary.globalOrder,
    secondary_mechanisms: secondaryCandidates.map((candidate) => candidate.id),
    secondary_mechanism_titles: secondaryCandidates.map((candidate) => candidate.title),
    confidence: mechanismOverride ? 0.99 : confidenceFor(primaryCandidate.score, candidates[1]?.score ?? 0, publicLogicRefs, allEvidence),
    public_logic_refs: publicLogicRefs,
    representations: dimensionValues.representations,
    queries: dimensionValues.queries,
    state_models: dimensionValues.state_models,
    shading_models: dimensionValues.shading_models,
    stability_methods: dimensionValues.stability_methods,
    engine_targets: dimensionValues.engine_targets,
    candidates,
    evidence: allEvidence
      .sort((a, b) => b.score - a.score || a.mechanism.localeCompare(b.mechanism))
      .slice(0, 24),
    difficulty: learningOverride.difficulty ?? 3,
    role: learningOverride.role ?? 'case-study',
    priority: learningOverride.priority ?? 50,
  };
}

function countValues(records: MechanismRecord[], pick: (record: MechanismRecord) => string[]): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>();
  for (const record of records) {
    for (const value of unique(pick(record))) counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
}

function renderAuditMarkdown(
  mechanismMap: MechanismMapFile,
  taxonomy: MechanismTaxonomy,
  audit: ReturnType<typeof buildAudit>,
): string {
  const mechanismById = new Map(taxonomy.groups.flatMap((group) => group.mechanisms.map((item) => [item.id, item] as const)));
  const lines = [
    '# Shader 机制分类审计',
    '',
    `生成时间：${mechanismMap.generated_at}`,
    '',
    '## 结论',
    '',
    `- 已分类：${mechanismMap.total}/${mechanismMap.total}。`,
    `- 包含公共逻辑引用：${audit.with_public_logic_refs}；无公共逻辑引用：${audit.no_public_logic_refs.length}。`,
    `- 人工机制覆盖：${audit.manual_override_count}；用于处理低置信度或顶层算法被基础设施信号遮蔽的案例。`,
    `- 低置信度（< 0.66）：${audit.low_confidence.length}。`,
    `- 前两候选分差不超过 12：${audit.close_candidates.length}；这些记录保留次机制，表示真实的多机制组合，不等同于分类失败。`,
    `- 引用了不存在的公共逻辑文档：${audit.missing_public_logic_refs.length}。`,
    '',
    '机制分类与原有学习章节是正交关系：章节用于安排学习前置，机制用于把实现路径相近的 Shader 排在一起。前端和学习树使用 `learning_order`，其顺序为阶段、章节、代码机制、难度、学习定位、优先级。',
    '',
    '## 主机制分布',
    '',
    '| 主机制 | 数量 |',
    '|---|---:|',
    ...audit.primary_mechanism_distribution.map((item) => `| ${mechanismById.get(item.id)?.title ?? item.id} | ${item.count} |`),
    '',
    '## 各章节的主要代码机制',
    '',
    '| 学习章节 | Top 机制 |',
    '|---|---|',
    ...audit.chapter_mechanisms.map((item) => `| ${item.chapter} | ${item.mechanisms.map((entry) => `${mechanismById.get(entry.id)?.title ?? entry.id} ${entry.count}`).join('；')} |`),
    '',
    '## 优先复核（自动分类且证据较弱）',
    '',
    '| ID | Shader | 章节 | 当前机制 | 置信度 | 前两候选 | 公共逻辑数 |',
    '|---|---|---|---|---:|---|---:|',
    ...audit.review_queue.slice(0, 180).map((item) => `| ${item.id} | ${escapeMarkdown(item.name)} | ${item.primary_chapter} | ${item.primary_mechanism_title} | ${item.confidence.toFixed(2)} | ${item.candidates.slice(0, 2).map((candidate) => `${candidate.title} ${candidate.score}`).join(' / ')} | ${item.public_logic_refs.length} |`),
    '',
    '完整复核队列与全部维度分布见 `artifacts/reports/shader-mechanism-audit.json`。',
    '',
  ];
  return lines.join('\n');
}

function escapeMarkdown(value: string): string {
  return value.replace(/\|/g, '/').replace(/\r?\n/g, ' ').trim();
}

function buildAudit(records: MechanismRecord[], publicLogicDocNames: Set<string>) {
  const noPublicLogicRefs = records.filter((record) => record.public_logic_refs.length === 0);
  const lowConfidence = records.filter((record) => record.confidence < 0.66);
  const closeCandidates = records.filter((record) => record.candidates.length > 1 && record.candidates[0].score - record.candidates[1].score <= 12);
  const missingPublicLogicRefs = records.flatMap((record) => record.public_logic_refs
    .filter((reference) => !publicLogicDocNames.has(normalizeLabel(reference)))
    .map((reference) => ({ id: record.id, reference })));
  const noReferenceNeedsReview = noPublicLogicRefs.filter((record) => record.confidence < 0.75);
  const reviewQueue = unique([...lowConfidence, ...noReferenceNeedsReview].map((record) => record.id))
    .map((id) => records.find((record) => record.id === id))
    .filter((record): record is MechanismRecord => Boolean(record))
    .sort((a, b) => a.confidence - b.confidence || a.public_logic_refs.length - b.public_logic_refs.length || a.learning_order - b.learning_order);
  const chapterCounts = new Map<string, Map<string, number>>();
  for (const record of records) {
    const counts = chapterCounts.get(record.primary_chapter) ?? new Map<string, number>();
    counts.set(record.primary_mechanism, (counts.get(record.primary_mechanism) ?? 0) + 1);
    chapterCounts.set(record.primary_chapter, counts);
  }

  return {
    total: records.length,
    with_public_logic_refs: records.length - noPublicLogicRefs.length,
    manual_override_count: records.filter((record) => record.evidence.some((item) => item.source === 'manual-override')).length,
    no_public_logic_refs: noPublicLogicRefs.map((record) => record.id),
    low_confidence: lowConfidence.map((record) => ({ id: record.id, confidence: record.confidence })),
    close_candidates: closeCandidates.map((record) => ({ id: record.id, candidates: record.candidates.slice(0, 2) })),
    missing_public_logic_refs: missingPublicLogicRefs,
    primary_mechanism_distribution: countValues(records, (record) => [record.primary_mechanism]),
    dimensions: {
      representations: countValues(records, (record) => record.representations),
      queries: countValues(records, (record) => record.queries),
      state_models: countValues(records, (record) => record.state_models),
      shading_models: countValues(records, (record) => record.shading_models),
      stability_methods: countValues(records, (record) => record.stability_methods),
      engine_targets: countValues(records, (record) => record.engine_targets),
    },
    chapter_mechanisms: [...chapterCounts.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([chapter, counts]) => ({
        chapter,
        mechanisms: [...counts.entries()]
          .map(([id, count]) => ({ id, count }))
          .sort((a, b) => b.count - a.count || a.id.localeCompare(b.id))
          .slice(0, 6),
      })),
    review_queue: reviewQueue,
  };
}

async function main(): Promise<void> {
  const [mechanismTaxonomy, learningTaxonomy, learningOverrides, mechanismOverrides, knowledgeRecords, publicLogicFiles] = await Promise.all([
    readJson<MechanismTaxonomy>(mechanismTaxonomyPath),
    readJson<LearningTaxonomy>(learningTaxonomyPath),
    readJson<LearningOverrideFile>(learningOverridesPath),
    readJson<MechanismOverrideFile>(mechanismOverridesPath),
    readJson<KnowledgeRecord[]>(shaderIndexPath),
    readdir(publicLogicDir),
  ]);
  const overrideById = new Map(learningOverrides.entries.map((item) => [item.id, item] as const));
  const mechanismOverrideById = new Map(mechanismOverrides.entries.map((item) => [item.id, item] as const));
  const mechanismById = new Map<string, MechanismDefinition & { groupId: string; groupTitle: string; globalOrder: number }>();
  for (const group of mechanismTaxonomy.groups) {
    for (const mechanism of group.mechanisms) {
      mechanismById.set(mechanism.id, {
        ...mechanism,
        groupId: group.id,
        groupTitle: group.title,
        globalOrder: group.order * 100 + mechanism.order,
      });
    }
  }
  const missingRules = [...mechanismById.keys()].filter((id) => !rules.some((item) => item.id === id));
  if (missingRules.length > 0) throw new Error(`Mechanisms without classifier rules: ${missingRules.join(', ')}`);

  const chapterOrder = new Map<string, number>();
  for (const stage of learningTaxonomy.stages) {
    stage.chapters.forEach((chapter, index) => chapterOrder.set(`${stage.id}.${chapter.id}`, stage.order * 100 + index + 1));
  }
  const missingOverrides = knowledgeRecords.filter((record) => !overrideById.has(record.id));
  if (missingOverrides.length > 0) throw new Error(`Learning overrides missing for ${missingOverrides.length} shaders: ${missingOverrides.slice(0, 10).map((item) => item.id).join(', ')}`);

  const publicLogicNameByNormalized = new Map(publicLogicFiles
    .filter((file) => file.endsWith('.md') && file !== '说明.md')
    .map((file) => [normalizeLabel(basename(file, '.md')), basename(file, '.md')] as const));
  const drafts = await Promise.all(knowledgeRecords.map(async (record) => {
    const learningOverride = overrideById.get(record.id);
    if (!learningOverride) throw new Error(`Learning override missing: ${record.id}`);
    const markdown = await readFile(resolve(repoRoot, record.document_path), 'utf8');
    return classifyRecord(
      record,
      learningOverride,
      markdown,
      mechanismTaxonomy,
      mechanismById,
      publicLogicNameByNormalized,
      mechanismOverrideById.get(record.id),
    );
  }));
  drafts.sort((a, b) => {
    const chapterDelta = (chapterOrder.get(a.primary_chapter) ?? 9999) - (chapterOrder.get(b.primary_chapter) ?? 9999);
    const mechanismDelta = a.primary_mechanism_order - b.primary_mechanism_order;
    const difficultyDelta = a.difficulty - b.difficulty;
    const roleDelta = roleOrder[a.role] - roleOrder[b.role];
    return chapterDelta || mechanismDelta || difficultyDelta || roleDelta || b.priority - a.priority || a.popularity_order - b.popularity_order || a.id.localeCompare(b.id);
  });
  const records: MechanismRecord[] = drafts.map((draft, index) => {
    const { difficulty: _difficulty, role: _role, priority: _priority, ...record } = draft;
    return { ...record, learning_order: index + 1 };
  });
  const generatedAt = new Date().toISOString();
  const mechanismMap: MechanismMapFile = {
    schema_version: 1,
    generated_at: generatedAt,
    taxonomy_source: 'curation/02-知识系统/mechanism-taxonomy-v1.json',
    learning_taxonomy_source: 'curation/02-知识系统/learning-taxonomy-v1.json',
    learning_override_source: 'curation/02-知识系统/learning-overrides.json',
    mechanism_override_source: 'curation/02-知识系统/mechanism-overrides.json',
    shader_index_source: 'curation/02-知识系统/机器索引/shader-index.json',
    total: records.length,
    records,
    groups: mechanismTaxonomy.groups.map((group) => ({
      id: group.id,
      title: group.title,
      count: records.filter((record) => record.primary_mechanism_group === group.id).length,
      mechanisms: group.mechanisms.map((mechanism) => ({
        id: mechanism.id,
        title: mechanism.title,
        count: records.filter((record) => record.primary_mechanism === mechanism.id).length,
      })),
    })),
  };
  const publicLogicDocNames = new Set(publicLogicNameByNormalized.keys());
  const audit = buildAudit(records, publicLogicDocNames);

  await Promise.all([
    writeJson(outputJsonPath, mechanismMap),
    writeText(outputJsonlPath, `${records.map((record) => JSON.stringify(record)).join('\n')}\n`),
    writeJson(auditJsonPath, { schema_version: 1, generated_at: generatedAt, ...audit }),
    writeText(auditMarkdownPath, `${renderAuditMarkdown(mechanismMap, mechanismTaxonomy, audit).trimEnd()}\n`),
  ]);

  console.log(`[learning:mechanisms] classified=${records.length} with_public_logic=${audit.with_public_logic_refs}`);
  console.log(`[learning:mechanisms] low_confidence=${audit.low_confidence.length} close_candidates=${audit.close_candidates.length}`);
  console.log(`[learning:mechanisms] wrote ${outputJsonPath}`);
  console.log(`[learning:mechanisms] wrote ${auditMarkdownPath}`);
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
