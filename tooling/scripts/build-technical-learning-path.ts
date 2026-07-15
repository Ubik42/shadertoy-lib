import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';
type EvidenceKind = 'source-code' | 'deep-report' | 'public-logic' | 'mechanism' | 'legacy-review' | 'pipeline' | 'manual-override';

interface KnowledgeRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle?: string;
  document_path: string;
  source_files: string[];
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  topics: string[];
  likes: number | null;
}

interface LegacyReview {
  sequence?: number;
  id: string;
  primary_chapter: string;
  secondary_chapters?: string[];
  difficulty?: number;
  role?: LearningRole;
  priority?: number;
  reasons?: string[];
  review_status?: string;
}

interface LegacyReviewFile {
  entries: LegacyReview[];
}

interface PathOverride {
  id: string;
  primary_chapter: string;
  secondary_chapters?: string[];
  reason: string;
}

interface PathOverrideFile {
  entries: PathOverride[];
}

interface TaxonomyChapter {
  id: string;
  order: number;
  title: string;
  goal: string;
  prerequisites: string[];
}

interface TaxonomyStage {
  id: string;
  order: number;
  title: string;
  goal: string;
  chapters: TaxonomyChapter[];
}

interface LearningPathTaxonomy {
  schema_version: 2;
  name: string;
  description: string;
  classification_principles: string[];
  stages: TaxonomyStage[];
}

interface MechanismRecord {
  id: string;
  primary_mechanism: string;
  primary_mechanism_title: string;
  secondary_mechanisms: string[];
  public_logic_refs: string[];
}

interface MechanismMap {
  records: MechanismRecord[];
}

interface WeightedPattern {
  pattern: RegExp;
  weight: number;
  label?: string;
}

interface ChapterRule {
  path: string;
  mechanisms: Record<string, number>;
  legacyChapters: Record<string, number>;
  publicLogic: WeightedPattern[];
  report: WeightedPattern[];
  code: WeightedPattern[];
  passTypes: Record<string, number>;
  inputTypes: Record<string, number>;
}

interface SourceProfile {
  pass_count: number;
  source_line_count: number;
  token_count: number;
  function_count: number;
  loop_count: number;
  branch_count: number;
  texture_read_count: number;
  derivative_op_count: number;
  channel_count: number;
  source_bytes: number;
}

interface ScoreEvidence {
  chapter: string;
  score: number;
  kind: EvidenceKind;
  reason: string;
}

interface ChapterCandidate {
  id: string;
  title: string;
  score: number;
}

interface ComplexityProfile {
  score: number;
  lesson_level: number;
  reviewed_difficulty: number;
  components: {
    reviewed_difficulty: number;
    source_scale: number;
    pass_pipeline: number;
    control_flow: number;
    sampling_state: number;
    technique_coupling: number;
  };
}

interface LearningPathRecord {
  schema_version: 2;
  learning_order: number;
  source_sequence: number;
  popularity_order: number;
  id: string;
  name: string;
  zh_subtitle: string;
  document_path: string;
  primary_stage: string;
  primary_stage_title: string;
  primary_chapter: string;
  primary_chapter_title: string;
  chapter_order: number;
  prerequisites: string[];
  secondary_chapters: string[];
  secondary_chapter_titles: string[];
  classification_confidence: number;
  classification_basis: string;
  public_logic_refs: string[];
  primary_mechanism: string;
  secondary_mechanisms: string[];
  source_profile: SourceProfile;
  complexity: ComplexityProfile;
  difficulty: number;
  role: LearningRole;
  priority: number;
  review_status: string;
  candidates: ChapterCandidate[];
  evidence: ScoreEvidence[];
}

interface LearningPathMap {
  schema_version: 2;
  generated_at: string;
  taxonomy_source: string;
  shader_index_source: string;
  mechanism_map_source: string;
  legacy_review_source: string;
  override_source: string;
  total: number;
  records: LearningPathRecord[];
  stages: Array<{
    id: string;
    title: string;
    count: number;
    chapters: Array<{ id: string; title: string; count: number }>;
  }>;
}

interface DraftRecord extends Omit<LearningPathRecord, 'learning_order'> {
  learning_order?: number;
}

const repoRoot = resolve(import.meta.dirname, '..', '..');
const taxonomyPath = join(repoRoot, 'curation', '02-知识系统', 'learning-path-taxonomy-v2.json');
const shaderIndexPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-index.json');
const mechanismMapPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-mechanism-map.json');
const legacyReviewPath = join(repoRoot, 'curation', '02-知识系统', 'learning-overrides.json');
const overridePath = join(repoRoot, 'curation', '02-知识系统', 'learning-path-overrides.json');
const outputJsonPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-learning-path-map.json');
const outputJsonlPath = join(repoRoot, 'curation', '02-知识系统', '机器索引', 'shader-learning-path-map.jsonl');
const auditJsonPath = join(repoRoot, 'artifacts', 'reports', 'shader-learning-path-audit.json');
const auditMarkdownPath = join(repoRoot, 'docs', '生成报告', 'Shader技术学习路径审计.md');

const roleOrder: Record<LearningRole, number> = {
  tutorial: 1,
  reference: 2,
  core: 3,
  'case-study': 4,
  advanced: 5,
  capstone: 6,
};

function wp(weight: number, ...patterns: RegExp[]): WeightedPattern[] {
  return patterns.map((pattern) => ({ pattern, weight }));
}

function mergePatterns(...groups: WeightedPattern[][]): WeightedPattern[] {
  return groups.flat();
}

function weights(weight: number, ...ids: string[]): Record<string, number> {
  return Object.fromEntries(ids.map((id) => [id, weight]));
}

function mergeWeights(...groups: Array<Record<string, number>>): Record<string, number> {
  return Object.assign({}, ...groups);
}

function chapterRule(path: string, options: Partial<Omit<ChapterRule, 'path'>>): ChapterRule {
  return {
    path,
    mechanisms: options.mechanisms ?? {},
    legacyChapters: options.legacyChapters ?? {},
    publicLogic: options.publicLogic ?? [],
    report: options.report ?? [],
    code: options.code ?? [],
    passTypes: options.passTypes ?? {},
    inputTypes: options.inputTypes ?? {},
  };
}

const rules: ChapterRule[] = [
  chapterRule('pixel-foundations.coordinates-time-color', {
    mechanisms: weights(10, 'direct-color'),
    legacyChapters: weights(9, 'foundation.coordinates-color'),
    publicLogic: wp(18, /余弦调色板|解析带限余弦/),
    report: wp(19, /主导.*(?:坐标|调色)|核心.*(?:fragcoord|UV|调色板)|入门.*(?:fragcoord|UV)|程序调色.*(?:主线|核心)|仅用.*(?:坐标|颜色)|坐标.*直接.*着色|规范化坐标|从.*片元坐标.*(?:图形|颜色)/i),
    code: mergePatterns(wp(1, /\biresolution\b/i, /\bitime\b/i), wp(7, /\bpalette\s*\(|\.5\s*\+\s*\.5\s*\*\s*cos\s*\(/i)),
  }),
  chapterRule('pixel-foundations.shaping-masks-blending', {
    mechanisms: mergeWeights(weights(12, 'direct-color'), weights(7, 'sdf-2d')),
    legacyChapters: weights(8, 'foundation.coordinates-color', 'foundation.shaping-2d'),
    report: wp(18, /shaping|阈值|覆盖率|遮罩|mask|图层混合|标量曲线.*覆盖/i),
    code: wp(3, /\bsmoothstep\s*\(/i, /\bstep\s*\(/i, /\bmix\s*\(/i),
  }),
  chapterRule('pixel-foundations.sdf-primitives-2d', {
    mechanisms: weights(18, 'sdf-2d'),
    legacyChapters: weights(10, 'foundation.shaping-2d'),
    publicLogic: wp(55, /二维SDF组合与覆盖率|标量场等值线/),
    report: wp(21, /二维\s*SDF|2D\s*SDF|二维.*(?:距离基元|布尔组合|圆|盒|多边形)|(?:圆|盒|多边形).*二维.*距离/i),
    code: wp(13, /\bsd(?:circle|box|ellipse|triangle|polygon|roundedbox)\s*\(/i),
  }),
  chapterRule('pixel-foundations.curves-strokes-2d', {
    mechanisms: weights(14, 'sdf-2d'),
    legacyChapters: weights(8, 'foundation.shaping-2d'),
    publicLogic: wp(65, /二维曲线距离的核心与外晕分层|二维曲线距离/),
    report: wp(24, /曲线距离|线段距离|Bezier|贝塞尔|描边|stroke|矢量图形|最近点.*曲线|内核.*外晕|细线|线框|边线|曲线轨迹/i),
    code: wp(15, /\bsd(?:segment|bezier)\s*\(/i, /\b(?:ud|sd)segment\s*\(/i, /\bbezier\w*\s*\(/i),
  }),
  chapterRule('pixel-foundations.distance-glow-2d', {
    mechanisms: mergeWeights(weights(13, 'sdf-2d'), weights(11, 'emissive-field'), weights(5, 'direct-color')),
    legacyChapters: weights(8, 'foundation.shaping-2d', 'natural.fire-energy'),
    publicLogic: wp(48, /二维曲线距离的核心与外晕分层/),
    report: wp(26, /二维.*发光|距离.*倒数.*(?:光|亮度)|倒数.*(?:光环|光晕)|distance.*glow|halo shader|发光环|霓虹.*描边|距离函数.*(?:强光|光环)|距离.*奇异值/i),
  }),
  chapterRule('pixel-foundations.derivatives-antialiasing', {
    mechanisms: mergeWeights(weights(10, 'sdf-2d'), weights(8, 'texture-filtering')),
    legacyChapters: weights(7, 'foundation.shaping-2d', 'material.postprocess-color'),
    publicLogic: wp(58, /屏幕导数阈值抗锯齿|像素锥覆盖|解析带限|射线微分程序纹理过滤/),
    report: wp(22, /fwidth|dFdx|dFdy|屏幕导数|解析抗锯齿|像素覆盖|像素锥|带限|抗锯齿/i),
    code: wp(18, /\bfwidth\s*\(/i, /\bdFdx\s*\(/i, /\bdFdy\s*\(/i, /\btextureGrad\s*\(/i),
  }),
  chapterRule('pixel-foundations.tiling-polar-symmetry', {
    mechanisms: mergeWeights(weights(14, 'grid-pattern'), weights(8, 'sdf-2d'), weights(6, 'fractal-folding')),
    legacyChapters: weights(8, 'foundation.shaping-2d', 'geometry.space-repetition-folding'),
    publicLogic: wp(45, /六边形网格语义坐标|Truchet重复格局部朝向|有限等距反射折叠/),
    report: wp(18, /极坐标|polar|平铺|tiling|镜像重复|周期重复|角向重复|扇区|径向|对称图案/i),
    code: wp(8, /\batan\s*\(/i, /\bfract\s*\(/i, /\bmod\s*\(/i),
  }),
  chapterRule('pixel-foundations.layered-composition-npr', {
    mechanisms: weights(18, 'layer-composition'),
    legacyChapters: weights(10, 'composition.style-illustration'),
    publicLogic: wp(55, /显式层序的程序图形合成/),
    report: wp(19, /显式图层|层序|插画|海报|NPR|笔触|水彩|素描|卡通|前景.*背景|描边.*填充/i),
  }),
  chapterRule('pixel-foundations.procedural-sprites-icons', {
    mechanisms: mergeWeights(weights(13, 'layer-composition'), weights(10, 'interaction-ui'), weights(7, 'grid-simulation')),
    legacyChapters: weights(7, 'composition.style-illustration', 'systems.shader-app-game-ui'),
    report: wp(27, /程序(?:化)?\s*(?:Sprite|精灵|图标|像素资产|武器)|像素武器|对称.*(?:mask|图标)|sprite.*generation|程序资产生成/i),
    code: wp(10, /\b(?:sprite|icon)\w*\s*\(/i),
  }),
  chapterRule('pixel-foundations.typography-glyphs', {
    mechanisms: mergeWeights(weights(16, 'layer-composition'), weights(10, 'interaction-ui'), weights(6, 'media-data-decoding')),
    legacyChapters: weights(8, 'systems.shader-app-game-ui'),
    publicLogic: wp(58, /着色器端字形寻址覆盖与排版|低分辨率逻辑画布|紧凑静态数据解码/),
    report: wp(23, /字形|字符|字体|排版|glyph|font|文字渲染|位图字|矢量字|字符寻址/i),
    code: wp(10, /\bglyph\w*\s*\(/i, /\bfont\w*\s*\(/i, /\bchar\w*\s*\(/i),
  }),

  chapterRule('procedural-signals.hash-random', {
    mechanisms: weights(15, 'procedural-signal'),
    legacyChapters: weights(8, 'foundation.hash-random-noise'),
    report: wp(21, /Hash|伪随机|随机种子|随机序列|PRNG|white noise|均匀随机|整数哈希/i),
    code: wp(12, /\bhash\d*\s*\(/i, /\brand(?:om)?\d*\s*\(/i, /fract\s*\(\s*sin\s*\(.*dot\s*\(/i),
  }),
  chapterRule('procedural-signals.lattice-noise', {
    mechanisms: weights(16, 'procedural-signal'),
    legacyChapters: weights(8, 'foundation.hash-random-noise'),
    publicLogic: wp(58, /格点噪声平滑重建/),
    report: wp(22, /Value Noise|Gradient Noise|Perlin|Simplex|格点噪声|梯度噪声|平滑插值.*噪声/i),
    code: wp(11, /\b(?:noise|snoise|simplex|perlin)\d*\s*\(/i),
  }),
  chapterRule('procedural-signals.fbm-multifractal', {
    mechanisms: weights(17, 'procedural-signal'),
    legacyChapters: weights(9, 'foundation.hash-random-noise'),
    publicLogic: wp(20, /多频信号叠加/),
    report: wp(22, /fBM|多频|octave|倍频|分形布朗|ridged|multifractal|lacunarity|粗糙度.*频率/i),
    code: wp(13, /\bfbm\w*\s*\(/i, /\bfractal\w*noise\s*\(/i),
  }),
  chapterRule('procedural-signals.domain-warp', {
    mechanisms: weights(15, 'procedural-signal'),
    legacyChapters: weights(8, 'foundation.hash-random-noise'),
    publicLogic: wp(62, /多级域扭曲/),
    report: wp(24, /Domain Warp|域扭曲|嵌套噪声|噪声驱动.*采样坐标|湍流坐标|流动噪声|curl noise/i),
    code: wp(10, /\bwarp\w*\s*\(/i, /\bcurl\w*\s*\(/i),
  }),
  chapterRule('procedural-signals.voronoi-cellular', {
    mechanisms: mergeWeights(weights(14, 'grid-pattern'), weights(13, 'procedural-signal')),
    legacyChapters: weights(8, 'foundation.hash-random-noise', 'foundation.shaping-2d'),
    publicLogic: wp(62, /离散Voronoi邻域搜索/),
    report: wp(24, /Voronoi|Worley|Cellular Noise|最近特征点|次近特征点|Voronoi 边界/i),
    code: wp(14, /\b(?:voronoi|worley|cellular)\w*\s*\(/i),
  }),
  chapterRule('procedural-signals.truchet-structured-grids', {
    mechanisms: weights(19, 'grid-pattern'),
    legacyChapters: weights(8, 'foundation.hash-random-noise', 'foundation.shaping-2d'),
    publicLogic: wp(62, /Truchet重复格局部朝向|六边形网格语义坐标/),
    report: wp(24, /Truchet|六边形网格|蜂窝|Hexagonal|结构化格网|格元.*朝向|迷宫.*格元/i),
    code: wp(14, /\b(?:truchet|hexagonal|hexgrid|hexagon)\w*\s*\(/i),
  }),
  chapterRule('procedural-signals.stateless-particle-fields', {
    mechanisms: mergeWeights(weights(12, 'procedural-signal'), weights(8, 'sdf-2d'), weights(6, 'emissive-field')),
    legacyChapters: weights(7, 'foundation.hash-random-noise', 'natural.space-planet-nebula'),
    report: wp(27, /无状态.*粒子|程序.*粒子场|视差.*粒子|多层视差.*(?:雪|星|尘)|程序星点|降雪.*格子层|stateless particle|parallax particle|不存粒子状态/i),
    code: wp(9, /\b(?:starfield|snowflake|particlefield)\w*\s*\(/i),
  }),
  chapterRule('procedural-signals.complex-plane-fractals', {
    mechanisms: weights(12, 'fractal-folding'),
    legacyChapters: weights(6, 'geometry.space-repetition-folding'),
    report: wp(25, /Mandelbrot|Julia 集|复平面|逃逸时间|复数迭代|complex plane|平滑迭代值/i),
    code: wp(14, /\bcmul\s*\(/i, /\bcomplex\w*\s*\(/i, /z\s*=\s*[^;]*z[^;]*z/i),
  }),

  chapterRule('ray-geometry.camera-rays', {
    mechanisms: mergeWeights(weights(9, 'analytic-intersection'), weights(5, 'sdf-raymarch')),
    legacyChapters: weights(8, 'geometry.ray-setup-intersections'),
    report: wp(22, /相机基底|camera basis|look.?at|视锥|FOV|射线方向|ray origin|ray direction|屏幕.*世界.*射线/i),
    code: wp(10, /\b(?:raydirection|raydir|rd)\s*=\s*normalize/i, /\bcross\s*\(.*\bcross\s*\(/i),
  }),
  chapterRule('ray-geometry.analytic-primitives', {
    mechanisms: weights(20, 'analytic-intersection'),
    legacyChapters: weights(11, 'geometry.ray-setup-intersections'),
    publicLogic: wp(62, /解析射线基元求交与最近命中/),
    report: wp(22, /解析求交|球.*求交|平面.*求交|盒.*求交|最近正根|quadratic.*intersection|slab/i),
    code: wp(13, /\bi(?:sphere|plane|box|cube|cylinder|capsule)\s*\(/i, /\bintersect(?:sphere|plane|box|cube|cylinder|capsule)\s*\(/i),
  }),
  chapterRule('ray-geometry.implicit-curves-polynomials', {
    mechanisms: weights(15, 'analytic-intersection'),
    legacyChapters: weights(7, 'geometry.ray-setup-intersections'),
    publicLogic: wp(65, /解析多项式隐式面求交/),
    report: wp(25, /多项式.*求根|隐式面求交|Bezier.*求交|曲线.*求交|quartic|cubic root|二次曲面|圆环.*解析/i),
    code: wp(15, /\bsolve(?:cubic|quartic|polynomial)\s*\(/i, /\bi(?:torus|bezier|quadric)\s*\(/i),
  }),
  chapterRule('ray-geometry.heightfield-intersection', {
    mechanisms: weights(20, 'heightfield-tracing'),
    legacyChapters: mergeWeights(weights(12, 'geometry.heightfield-tracing'), weights(5, 'natural.terrain-landscape', 'natural.water-ocean')),
    publicLogic: wp(62, /高度场割线求交|非严格高度场的松弛步进/),
    report: wp(24, /高度场.*求交|height.?field.*intersect|割线|secant|单值表面|松弛步进|terrain march|海面.*求根/i),
  }),
  chapterRule('ray-geometry.voxel-dda', {
    mechanisms: weights(22, 'voxel-traversal'),
    legacyChapters: weights(12, 'geometry.voxel-grid'),
    publicLogic: wp(62, /规则网格DDA与体素边界遍历|网格遍历与单元内局部几何求交|体素命中面的邻格占据与边角着色|查询式递归格元/),
    report: wp(24, /DDA|体素遍历|voxel traversal|格元边界|单元内求交|占据查询|step axis/i),
    code: wp(15, /\bdda\w*\s*\(/i, /\bvoxel\w*\s*\(/i, /\btmax\b.*\btdelta\b/is),
  }),
  chapterRule('ray-geometry.hierarchical-grid-trees', {
    mechanisms: mergeWeights(weights(14, 'voxel-traversal'), weights(10, 'hybrid-query'), weights(7, 'grid-pattern')),
    legacyChapters: weights(7, 'geometry.voxel-grid', 'geometry.space-repetition-folding'),
    publicLogic: wp(65, /查询式递归格元与边界感知推进/),
    report: wp(27, /Quadtree|Octree|四叉树|八叉树|层次格网|递归格元|层级编码|粗到细.*查询/i),
    code: wp(15, /\b(?:quadtree|octree)\w*\s*\(/i),
  }),

  chapterRule('sdf-rendering.sdf-primitives', {
    mechanisms: weights(14, 'sdf-raymarch'),
    legacyChapters: weights(10, 'geometry.sdf-primitives-composition'),
    publicLogic: wp(16, /SDF光线步进与几何缓冲/),
    report: wp(22, /SDF 基元|距离基元|有符号距离|球距离|盒距离|圆环距离|primitive distance/i),
    code: wp(12, /\bsd(?:sphere|box|roundbox|torus|capsule|cylinder|cone|plane|ellipsoid)\s*\(/i),
  }),
  chapterRule('sdf-rendering.sdf-csg-materials', {
    mechanisms: weights(15, 'sdf-raymarch'),
    legacyChapters: weights(10, 'geometry.sdf-primitives-composition'),
    report: wp(24, /CSG|距离布尔|布尔(?:组合|隧道|裁切)|smooth min|smooth union|union.*subtract|并集.*差集|圆滑并集/i),
    code: wp(15, /\bop(?:union|subtraction|intersection|smooth)\w*\s*\(/i, /\bsmin\w*\s*\(/i),
  }),
  chapterRule('sdf-rendering.sdf-material-payload-assembly', {
    mechanisms: weights(17, 'sdf-raymarch'),
    legacyChapters: mergeWeights(weights(9, 'geometry.sdf-primitives-composition'), weights(5, 'composition.large-scene-organization')),
    publicLogic: wp(65, /距离场几何与材质载荷同步合并/),
    report: wp(25, /材质 ID|几何.*材质载荷|距离.*材质.*同步|对象装配|局部参数.*载荷|复杂.*map 查询|物体身份/i),
    code: wp(15, /\bmat(?:erial)?id\b/i, /\b(?:vec2|vec4)\s+map\w*\s*\(\s*vec3/i),
  }),
  chapterRule('sdf-rendering.sphere-tracing-normals', {
    mechanisms: weights(16, 'sdf-raymarch'),
    legacyChapters: weights(9, 'geometry.sdf-primitives-composition'),
    publicLogic: wp(20, /SDF光线步进与几何缓冲/),
    report: wp(20, /Sphere Tracing|距离步进|命中阈值|march loop|有限差分法线|四面体法线|epsilon.*命中|步长.*距离/i),
    code: wp(11, /\b(?:raymarch|raycast|march)\w*\s*\(/i, /\bcalc(?:normal|nor)\w*\s*\(/i),
  }),
  chapterRule('sdf-rendering.sdf-repetition-instancing', {
    mechanisms: mergeWeights(weights(14, 'sdf-raymarch'), weights(8, 'grid-pattern')),
    legacyChapters: weights(8, 'geometry.sdf-primitives-composition', 'geometry.space-repetition-folding'),
    publicLogic: wp(58, /单元边界约束的距离场步进|有限等距反射折叠与局部距离场复制|查询式递归格元/),
    report: wp(23, /SDF.*重复|距离场重复|格元实例|cell id|有限重复|局部格元|空间复制|重复城市|mod.*局部坐标/i),
    code: wp(10, /\bop(?:rep|repeat|limitedrepetition)\w*\s*\(/i, /\bcellid\b/i),
  }),
  chapterRule('sdf-rendering.sdf-deformation-displacement', {
    mechanisms: weights(15, 'sdf-raymarch'),
    legacyChapters: weights(8, 'geometry.sdf-primitives-composition', 'geometry.space-repetition-folding'),
    publicLogic: wp(45, /非严格高度场的松弛步进|单元边界约束的距离场步进/),
    report: wp(23, /扭曲|弯曲|位移.*距离场|非严格.*距离|twist|bend|displacement|空间变形|噪声位移|保守步长/i),
    code: wp(12, /\bop(?:twist|bend|displace)\w*\s*\(/i, /\b(?:twist|bend|displace)\w*\s*\(/i),
  }),
  chapterRule('sdf-rendering.raymarch-visibility', {
    mechanisms: mergeWeights(weights(14, 'surface-lighting'), weights(10, 'sdf-raymarch')),
    legacyChapters: weights(9, 'material.normals-shadows-ao', 'geometry.sdf-primitives-composition'),
    publicLogic: wp(62, /距离场方向可见度步进/),
    report: wp(24, /soft shadow|软阴影|方向可见度|shadow march|光源方向.*遮挡|阴影.*距离步进/i),
    code: wp(14, /\bsoftshadow\w*\s*\(/i, /\bshadowmarch\w*\s*\(/i),
  }),
  chapterRule('sdf-rendering.ambient-occlusion-probes', {
    mechanisms: mergeWeights(weights(16, 'surface-lighting'), weights(9, 'sdf-raymarch'), weights(5, 'thickness-scattering')),
    legacyChapters: weights(9, 'material.normals-shadows-ao'),
    report: wp(25, /环境遮蔽|ambient occlusion|AO 步进|AO 探针|接触阴影|沿法线.*采样|局部厚度.*遮蔽|空腔遮蔽|raymarch.*描边|步进历史.*(?:轮廓|边缘)|最小距离.*边缘|擦边.*(?:轮廓|探针)/i),
    code: wp(15, /\bcalcao\w*\s*\(/i, /\bambientocclusion\w*\s*\(/i, /\bgetao\w*\s*\(/i),
  }),
  chapterRule('sdf-rendering.hybrid-acceleration', {
    mechanisms: mergeWeights(weights(21, 'hybrid-query'), weights(11, 'precompute-acceleration')),
    legacyChapters: weights(7, 'composition.large-scene-organization', 'geometry.sdf-primitives-composition'),
    publicLogic: wp(65, /粗代理筛选后的局部高精度距离查询|昂贵场查询的预计算加速层|解析包围体内的场值调度/),
    report: wp(25, /包围代理|粗代理|局部高精度|分层查询|包围球.*筛选|混合求交|broad phase|proxy.*distance/i),
  }),
  chapterRule('sdf-rendering.modular-sdf-scenes', {
    mechanisms: mergeWeights(weights(12, 'sdf-raymarch'), weights(11, 'complete-scene')),
    legacyChapters: weights(9, 'composition.large-scene-organization'),
    report: wp(25, /模块化.*SDF|大型.*距离场|场景.*材质 ID|多物体.*map|map.*shade.*模块|完整.*程序场景|场景组织|复杂.*程序化角色.*SDF|城市.*SDF|建筑.*重复.*SDF|大量.*距离函数.*建模/i),
    code: wp(8, /\bmat(?:erial)?id\b/i, /\b(?:map|scene)\w*\s*\(\s*vec3/i),
  }),

  chapterRule('folding-fractals.symmetry-kaleidoscope', {
    mechanisms: weights(14, 'fractal-folding'),
    legacyChapters: weights(9, 'geometry.space-repetition-folding'),
    publicLogic: wp(60, /有限等距反射折叠与局部距离场复制/),
    report: wp(23, /万花筒|kaleidoscope|镜像折叠|极坐标折叠|有限反射|对称折叠|wedge fold/i),
  }),
  chapterRule('folding-fractals.ifs-kifs', {
    mechanisms: weights(18, 'fractal-folding'),
    legacyChapters: weights(10, 'geometry.space-repetition-folding'),
    publicLogic: wp(63, /固定轮数仿射KIFS与终端基元/),
    report: wp(25, /KIFS|IFS|仿射折叠|abs.*sort.*scale|固定轮数.*折叠|迭代函数系统/i),
  }),
  chapterRule('folding-fractals.distance-estimation', {
    mechanisms: weights(19, 'fractal-folding'),
    legacyChapters: weights(10, 'geometry.space-repetition-folding'),
    publicLogic: wp(63, /折叠反演分形距离估计与尺度补偿|迭代分形的解析导数距离估计/),
    report: wp(25, /Mandelbox|Mandelbulb|分形距离估计|distance estimator|导数尺度|球反演|逃逸半径.*距离/i),
    code: wp(12, /\b(?:mandelbox|mandelbulb|de)\w*\s*\(/i),
  }),
  chapterRule('folding-fractals.orbit-traps-shading', {
    mechanisms: weights(16, 'fractal-folding'),
    legacyChapters: weights(8, 'geometry.space-repetition-folding'),
    publicLogic: wp(65, /分形迭代轨道统计驱动材质/),
    report: wp(25, /orbit trap|轨道陷阱|迭代轨道|轨道统计|迭代最小值.*着色|逃逸次数.*材质/i),
  }),

  chapterRule('lighting-materials.empirical-lighting', {
    mechanisms: weights(18, 'surface-lighting'),
    legacyChapters: weights(10, 'material.normals-shadows-ao'),
    report: wp(20, /Lambert|Diffuse|Specular|Rim Light|漫反射|镜面高光|轮廓光|经验补光|半兰伯特/i),
    code: wp(9, /\breflect\s*\(/i, /pow\s*\(\s*max\s*\(\s*dot\s*\(/i),
  }),
  chapterRule('lighting-materials.normal-bump-projection', {
    mechanisms: mergeWeights(weights(18, 'texture-filtering'), weights(10, 'surface-lighting')),
    legacyChapters: weights(8, 'material.normals-shadows-ao', 'systems.texture-media'),
    publicLogic: wp(65, /无UV表面的三向纹理投影与差分凹凸|二维标量场差分法线与曲率/),
    report: wp(24, /Triplanar|三向投影|差分凹凸|bump mapping|无 UV|标量场.*法线|纹理法线|法线贴图/i),
    code: wp(12, /\btriplanar\w*\s*\(/i, /\bbump\w*\s*\(/i),
  }),
  chapterRule('lighting-materials.reflection-environment', {
    mechanisms: weights(16, 'transparent-medium'),
    legacyChapters: weights(9, 'material.reflection-refraction-fresnel'),
    report: wp(22, /镜面反射|环境反射|cubemap.*反射|二次反射射线|粗糙反射|reflect\(/i),
    code: wp(12, /\breflect\s*\(/i, /\btexture(?:Lod)?\s*\([^,]*(?:cube|env|ichannel)/i),
  }),
  chapterRule('lighting-materials.refraction-fresnel-absorption', {
    mechanisms: weights(19, 'transparent-medium'),
    legacyChapters: weights(11, 'material.reflection-refraction-fresnel'),
    publicLogic: wp(38, /透明介质的Fresnel全反射与Beer吸收/),
    report: wp(24, /折射|refraction|Fresnel|全反射|TIR|IOR|光学界面|反射.*折射.*分流/i),
    code: wp(14, /\brefract\s*\(/i, /\bfresnel\w*\s*\(/i),
  }),
  chapterRule('lighting-materials.solid-dielectric-glass', {
    mechanisms: weights(21, 'transparent-medium'),
    legacyChapters: weights(10, 'material.reflection-refraction-fresnel'),
    publicLogic: wp(66, /符号翻转的SDF介质内部出射追踪|多波长方向采样与显示颜色重建|透明介质的Fresnel全反射与Beer吸收/),
    report: wp(26, /Beer.*吸收|路径长度.*吸收|内部出射|介质内部|实体玻璃|晶体|水晶|钻石|棱镜|色散|dispersion|solid dielectric/i),
    code: wp(12, /\b(?:beer|absorption|dispersion)\w*\s*\(/i),
  }),
  chapterRule('lighting-materials.transparency-layering', {
    mechanisms: weights(17, 'transparent-medium'),
    legacyChapters: weights(8, 'material.reflection-refraction-fresnel', 'material.transparency-sss'),
    report: wp(24, /多层透明|透明层序|多个透明命中|预乘 Alpha|alpha compositing|透明外壳|前到后.*透明/i),
    publicLogic: wp(55, /透明外壳约束的内部体积积分/),
  }),
  chapterRule('lighting-materials.thickness-sss', {
    mechanisms: weights(23, 'thickness-scattering'),
    legacyChapters: weights(12, 'material.transparency-sss'),
    publicLogic: wp(66, /距离场内部探针的厚度与透光近似/),
    report: wp(25, /次表面散射|SSS|厚度|thickness|背光透射|蜡质|皮肤.*散射|有机材质.*透光/i),
  }),
  chapterRule('lighting-materials.microfacet-pbr-ibl', {
    mechanisms: weights(24, 'pbr-brdf'),
    legacyChapters: weights(13, 'material.pbr-brdf'),
    publicLogic: wp(68, /实时微表面直接光的DFV分项与金属度分流/),
    report: wp(26, /GGX|microfacet|微表面|Cook.?Torrance|roughness|metallic|BRDF|IBL|DFV/i),
    code: wp(15, /\b(?:distributionggx|geometrysmith|fresnelschlick|brdf|ggx)\w*\s*\(/i),
  }),

  chapterRule('volume-natural.volume-compositing', {
    mechanisms: weights(18, 'volume-integration'),
    legacyChapters: weights(9, 'natural.clouds-fog-volume'),
    publicLogic: wp(30, /固定步长前到后体积Alpha合成|固定深度层程序场累积/),
    report: wp(22, /体积合成|密度采样|transmittance|透射率|吸收累积|前到后.*alpha|固定步长.*密度/i),
    code: wp(9, /\b(?:density|dens|transmittance|transmittance)\b/i, /\b(?:sum|accum)\.a\s*\+=/i),
  }),
  chapterRule('volume-natural.volumetric-lighting', {
    mechanisms: weights(18, 'volume-integration'),
    legacyChapters: weights(8, 'natural.clouds-fog-volume'),
    publicLogic: wp(62, /单邻点密度差的艺术化体积受光|解析包围体内的场值调度艺术体积累积|距离步进中的程序载荷沿程累积/),
    report: wp(23, /体积受光|light march|光向密度|单次散射.*密度|沿程载荷|in.?scattering|密度差.*受光/i),
  }),
  chapterRule('volume-natural.cloud-smoke-fog', {
    mechanisms: mergeWeights(weights(16, 'volume-integration'), weights(8, 'procedural-signal')),
    legacyChapters: weights(12, 'natural.clouds-fog-volume'),
    report: wp(22, /体积云|云层|烟雾|浓雾|cloud density|smoke density|fog volume|云.*fBM|密度.*风场/i),
  }),
  chapterRule('volume-natural.atmospheric-scattering', {
    mechanisms: weights(25, 'atmospheric-scattering'),
    legacyChapters: weights(10, 'natural.space-planet-nebula', 'natural.clouds-fog-volume'),
    publicLogic: wp(70, /视线样本的光向光学深度单次散射/),
    report: wp(27, /Rayleigh|Mie|光学深度|大气散射|行星大气|atmospheric scattering|视线.*光线.*积分/i),
  }),
  chapterRule('volume-natural.fire-plasma-combustion', {
    mechanisms: mergeWeights(weights(21, 'emissive-field'), weights(8, 'volume-integration')),
    legacyChapters: weights(12, 'natural.fire-energy'),
    publicLogic: wp(58, /距离步进中的程序载荷沿程累积|固定步长前到后体积Alpha合成/),
    report: wp(24, /火焰|燃烧|爆炸|等离子|太阳表面|黑体色|flame|fire|combust|explosion|plasma|blackbody|pyro/i),
    code: wp(11, /\b(?:blackbody|plasma|flame|fire|combust|explosion|pyro)\w*\s*\(/i),
  }),
  chapterRule('volume-natural.lightning-aurora-neon-fields', {
    mechanisms: weights(22, 'emissive-field'),
    legacyChapters: weights(11, 'natural.fire-energy'),
    publicLogic: wp(65, /距离场步进中的发光邻近度累积|距离步进中的程序载荷沿程累积/),
    report: wp(24, /能量线|极光|闪电|霓虹|电弧|光束|发光场|aurora|lightning|neon|electric arc|emissive field|glow accumulation|light rays|能量盾/i),
    code: wp(11, /\b(?:aurora|lightning|neon|electric|arc|lightbeam)\w*\s*\(/i),
  }),
  chapterRule('volume-natural.terrain-landscape', {
    mechanisms: mergeWeights(weights(11, 'heightfield-tracing'), weights(9, 'procedural-signal'), weights(7, 'complete-scene')),
    legacyChapters: weights(13, 'natural.terrain-landscape'),
    report: wp(24, /程序地形|山地|山谷|沙漠|景观|terrain|landscape|地形 LOD|植被代理|高度.*远景/i),
  }),
  chapterRule('volume-natural.water-wave-surfaces', {
    mechanisms: mergeWeights(weights(12, 'heightfield-tracing'), weights(10, 'transparent-medium'), weights(7, 'procedural-signal')),
    legacyChapters: weights(14, 'natural.water-ocean'),
    report: wp(24, /海面|海洋|水面|水滴|波面|ocean|water surface|Gerstner|波谱|多频波|水下吸收/i),
  }),
  chapterRule('volume-natural.celestial-relativistic', {
    mechanisms: mergeWeights(weights(11, 'volume-integration'), weights(9, 'complete-scene'), weights(7, 'analytic-intersection')),
    legacyChapters: weights(14, 'natural.space-planet-nebula'),
    report: wp(24, /星空|星云|行星|黑洞|吸积盘|galaxy|nebula|planet|black hole|弯曲射线|引力透镜/i),
  }),

  chapterRule('screen-processing.texture-sampling-filtering', {
    mechanisms: weights(20, 'texture-filtering'),
    legacyChapters: weights(9, 'systems.texture-media'),
    publicLogic: wp(60, /射线微分程序纹理过滤|单位方向的球面经纬映射/),
    report: wp(22, /纹理过滤|mipmap|textureGrad|textureLod|LOD 采样|重采样|球面映射|UV 映射|采样域/i),
    code: wp(10, /\btexture(?:Grad|Lod|Proj|Cube)?\s*\(/i),
  }),
  chapterRule('screen-processing.gaussian-splats-point-rendering', {
    mechanisms: mergeWeights(weights(10, 'screen-postprocess'), weights(7, 'media-data-decoding')),
    legacyChapters: weights(6, 'material.postprocess-color', 'systems.texture-media'),
    report: wp(30, /Gaussian Splat|高斯泼溅|高斯椭圆|各向异性 Gaussian|点基重构|椭圆核.*重构|协方差.*投影/i),
    code: wp(14, /\b(?:gaussian|splat|covariance)\w*\s*\(/i),
  }),
  chapterRule('screen-processing.blur-bloom-convolution', {
    mechanisms: weights(20, 'screen-postprocess'),
    legacyChapters: weights(11, 'material.postprocess-color'),
    publicLogic: wp(65, /当前帧屏幕空间加权邻域Bloom|屏幕空间径向加权回采样/),
    report: wp(24, /Bloom|卷积|Gaussian Blur|高斯模糊|邻域核|separable blur|径向模糊|高亮提取/i),
  }),
  chapterRule('screen-processing.screen-distortion-refraction', {
    mechanisms: weights(17, 'screen-postprocess'),
    legacyChapters: weights(9, 'material.postprocess-color'),
    publicLogic: wp(65, /屏幕高度场法线驱动的背景折射/),
    report: wp(24, /屏幕空间.*折射|背景扭曲|UV 扰动|热浪|法线.*偏移.*采样|screen distortion|refract.*background/i),
  }),
  chapterRule('screen-processing.npr-image-stylization', {
    mechanisms: mergeWeights(weights(16, 'screen-postprocess'), weights(9, 'layer-composition'), weights(7, 'texture-filtering')),
    legacyChapters: weights(9, 'composition.style-illustration', 'material.postprocess-color'),
    report: wp(27, /水彩.*(?:后处理|视频|滤镜)|梯度导向|轮廓扩散|图像.*NPR|视频.*风格化|油画滤镜|卡通滤镜|edge.?guided|gradient.?directed/i),
  }),
  chapterRule('screen-processing.dof-bokeh', {
    mechanisms: weights(19, 'screen-postprocess'),
    legacyChapters: weights(10, 'material.postprocess-color'),
    publicLogic: wp(68, /CoC载荷驱动的屏幕空间景深/),
    report: wp(26, /景深|Depth of Field|DOF|Bokeh|CoC|弥散圈|焦平面|孔径采样/i),
  }),
  chapterRule('screen-processing.motion-blur-reprojection', {
    mechanisms: mergeWeights(weights(18, 'screen-postprocess'), weights(10, 'temporal-integration')),
    legacyChapters: weights(10, 'material.postprocess-color', 'systems.multipass-feedback'),
    publicLogic: wp(65, /场景缓冲运动代理驱动的单帧方向模糊|程序场的帧内时间超采样|路径函数同步相机与场景局部坐标/),
    report: wp(24, /运动模糊|motion blur|重投影|reprojection|历史 UV|时间超采样|shutter|运动向量/i),
  }),
  chapterRule('screen-processing.tone-mapping-color-grade', {
    mechanisms: mergeWeights(weights(13, 'screen-postprocess'), weights(8, 'direct-color')),
    legacyChapters: weights(9, 'material.postprocess-color', 'foundation.coordinates-color'),
    report: wp(22, /Tone Mapping|色调映射|曝光|Gamma|颜色分级|ACES|Reinhard|HDR.*显示/i),
    code: wp(12, /\b(?:aces|reinhard|tonemap|filmic)\w*\s*\(/i, /pow\s*\([^,]+,\s*vec3\s*\(\s*(?:\.4545|1\.0\s*\/\s*2\.2)/i),
  }),
  chapterRule('screen-processing.dithering-quantization', {
    mechanisms: mergeWeights(weights(14, 'screen-postprocess'), weights(10, 'procedural-signal'), weights(6, 'direct-color')),
    legacyChapters: weights(8, 'material.postprocess-color', 'foundation.hash-random-noise'),
    report: wp(29, /Dither|抖动量化|色带消除|Color Banding|Blue.?Noise.*量化|Ordered Dither|误差扩散|triangular PDF|8.?bit.*量化/i),
    code: wp(13, /\b(?:dither|quantiz|bluenoise|bayer)\w*\s*\(/i),
  }),
  chapterRule('screen-processing.crt-glitch-pixel', {
    mechanisms: weights(18, 'screen-postprocess'),
    legacyChapters: weights(9, 'material.postprocess-color', 'composition.style-illustration'),
    publicLogic: wp(55, /低分辨率逻辑画布|当前帧空间门控故障与通道破坏/),
    report: wp(24, /CRT|Glitch|扫描线|像素化|pixel art|色差.*显示|故障效果|量化.*分辨率|显示设备模拟/i),
  }),

  chapterRule('state-simulation.multipass-feedback', {
    mechanisms: weights(20, 'feedback-state'),
    legacyChapters: weights(12, 'systems.multipass-feedback'),
    publicLogic: wp(22, /反馈状态生命周期/),
    report: wp(23, /Buffer 管线|反馈初始化|上一帧|首帧初始化|ping.?pong|状态生命周期|pass 依赖|iFrame.*初始化/i),
    passTypes: { buffer: 16 },
  }),
  chapterRule('state-simulation.state-texture-layout', {
    mechanisms: mergeWeights(weights(17, 'feedback-state'), weights(10, 'media-data-decoding')),
    legacyChapters: weights(9, 'systems.multipass-feedback', 'systems.shader-app-game-ui'),
    publicLogic: wp(67, /固定纹素结构化反馈状态表|多维状态纹理的线性化与分段寻址/),
    report: wp(25, /状态纹理.*布局|固定纹素|线性化索引|分段寻址|数据打包|状态槽位|state texture.*layout/i),
  }),
  chapterRule('state-simulation.advection-trails', {
    mechanisms: mergeWeights(weights(17, 'feedback-state'), weights(11, 'grid-simulation')),
    legacyChapters: weights(10, 'systems.simulation-fluid-particles', 'systems.multipass-feedback'),
    publicLogic: wp(66, /反馈场反向回采样与平流|多尺度环流采样驱动的单缓冲自平流|屏幕空间粒子贡献与历史拖尾合成/),
    report: wp(25, /反向平流|advection|自平流|反馈拖尾|速度场.*回采样|耗散.*注入|history trail/i),
  }),
  chapterRule('state-simulation.fluid-pressure-vorticity', {
    mechanisms: weights(22, 'grid-simulation'),
    legacyChapters: weights(13, 'systems.simulation-fluid-particles'),
    publicLogic: wp(66, /同构Buffer串联的固定子步求解|当前帧派生场与下一帧主求解闭环/),
    report: wp(27, /流体求解|pressure projection|压力投影|散度|divergence|旋度|vorticity|不可压缩|Jacobi.*压力/i),
    code: wp(12, /\b(?:divergence|vorticity|pressure|jacobi)\w*\s*\(/i),
  }),
  chapterRule('state-simulation.reaction-diffusion-cellular', {
    mechanisms: weights(20, 'grid-simulation'),
    legacyChapters: weights(12, 'systems.simulation-fluid-particles'),
    report: wp(27, /反应扩散|reaction.?diffusion|元胞自动机|cellular automata|Game of Life|邻域规则.*迭代|Gray.?Scott/i),
    code: wp(14, /\b(?:reactiondiffusion|grayscott|gameoflife|cellularautomata)\w*\s*\(/i),
  }),
  chapterRule('state-simulation.particle-state', {
    mechanisms: weights(24, 'particle-state'),
    legacyChapters: weights(12, 'systems.simulation-fluid-particles'),
    publicLogic: wp(67, /屏幕空间粒子贡献与历史拖尾合成|像素粒子的邻域汇聚再积分/),
    report: wp(25, /粒子状态|粒子位置.*速度|particle buffer|粒子更新|邻域粒子|粒子碰撞|粒子拖尾/i),
  }),
  chapterRule('state-simulation.grid-physics-waves-cloth', {
    mechanisms: weights(19, 'grid-simulation'),
    legacyChapters: weights(10, 'systems.simulation-fluid-particles'),
    report: wp(26, /布料|cloth|波动方程|wave equation|弹簧约束|弹性网格|浅水波|高度场模拟|固定子步.*位移/i),
  }),
  chapterRule('state-simulation.jump-flood-distance-transform', {
    mechanisms: weights(17, 'grid-simulation'),
    legacyChapters: weights(8, 'systems.simulation-fluid-particles'),
    report: wp(30, /Jump Flood|JFA|距离变换|distance transform|最近种子|步幅递减.*邻域传播|Voronoi propagation/i),
    code: wp(17, /\b(?:jumpflood|jfa|distancetransform)\w*\s*\(/i),
  }),

  chapterRule('interaction-media.mouse-keyboard-control', {
    mechanisms: weights(17, 'interaction-ui'),
    legacyChapters: weights(10, 'systems.audio-interaction'),
    publicLogic: wp(67, /键盘纹理三行状态与边沿事件/),
    report: wp(24, /键盘纹理|键盘输入|鼠标输入|iMouse|按键边沿|交互状态|mouse drag|keyboard state/i),
    code: wp(8, /\bimouse\b/i),
    inputTypes: { keyboard: 18 },
  }),
  chapterRule('interaction-media.shader-ui-tools', {
    mechanisms: weights(21, 'interaction-ui'),
    legacyChapters: weights(12, 'systems.shader-app-game-ui'),
    report: wp(25, /Shader GUI|Shader UI|界面控件|编辑器|可视化工具|参数面板|控件命中|滑杆|color picker|取色器|暂停菜单|调试工具|UI.*状态|HUD|界面组件|2D 覆盖层/i),
  }),
  chapterRule('interaction-media.shader-games-state-machines', {
    mechanisms: mergeWeights(weights(20, 'interaction-ui'), weights(9, 'feedback-state')),
    legacyChapters: weights(12, 'systems.shader-app-game-ui'),
    report: wp(26, /小游戏|完整.*游戏|游戏规则|游戏逻辑|状态机|关卡|实体状态|碰撞规则|碰撞时间|打砖块|Tetris|Snake|game state|player state/i),
  }),
  chapterRule('interaction-media.audio-analysis-visualization', {
    mechanisms: weights(22, 'audio-reactive'),
    legacyChapters: weights(12, 'systems.audio-interaction'),
    publicLogic: wp(67, /音频纹理的频谱与波形双行采样|音频频段到视觉参数的稳定映射|共享节拍时间轴的音画同步/),
    report: wp(26, /音频纹理|频谱|波形|FFT|频段.*视觉|audio reactive|音乐响应|包络.*画面/i),
    inputTypes: { music: 20, musicstream: 20, mic: 20 },
  }),
  chapterRule('interaction-media.procedural-audio', {
    mechanisms: weights(24, 'audio-reactive'),
    legacyChapters: weights(12, 'systems.audio-interaction'),
    publicLogic: wp(70, /SoundPass的逐采样无状态合成|节拍小节与包络驱动的程序编曲/),
    report: wp(28, /Sound Pass|mainSound|程序音频|振荡器|oscillator|程序编曲|逐采样合成|ADSR|声部/i),
    code: wp(18, /\bmainSound\s*\(/i),
    passTypes: { sound: 30 },
  }),
  chapterRule('interaction-media.data-driven-character-animation', {
    mechanisms: mergeWeights(weights(12, 'interaction-ui'), weights(10, 'media-data-decoding'), weights(7, 'complete-scene')),
    legacyChapters: weights(7, 'systems.shader-app-game-ui', 'composition.large-scene-organization'),
    report: wp(28, /mocap|动作捕捉|姿态 buffer|姿态数据|骨架关键点|关节数据|程序化角色动画|程序角色.*动画|胶囊骨架|硬编码动作采样/i),
    code: wp(9, /\b(?:mocap|skeleton|joint|bone|pose)\w*\s*\(/i),
  }),
  chapterRule('interaction-media.external-media-data', {
    mechanisms: weights(23, 'media-data-decoding'),
    legacyChapters: weights(12, 'systems.texture-media'),
    publicLogic: wp(67, /立方体贴图中的三维体数据分页|Shader常量中的紧凑静态数据解码|单位方向的球面经纬映射/),
    report: wp(24, /外部媒体|视频纹理|cubemap.*数据|体纹理|volume texture|紧凑数据解码|静态数据编码|资源分页/i),
    inputTypes: { video: 18, webcam: 18, cubemap: 8, volume: 18 },
  }),

  chapterRule('advanced-production.temporal-accumulation', {
    mechanisms: weights(24, 'temporal-integration'),
    legacyChapters: weights(10, 'systems.multipass-feedback', 'composition.large-scene-organization'),
    publicLogic: wp(70, /随机积分的跨帧累积与历史有效性/),
    report: wp(27, /跨帧累积|temporal accumulation|运行平均|历史有效性|采样抖动|累积重置|progressive rendering|方差.*历史/i),
  }),
  chapterRule('advanced-production.monte-carlo-sampling', {
    mechanisms: weights(16, 'path-tracing'),
    legacyChapters: weights(8, 'material.pbr-brdf', 'composition.large-scene-organization'),
    report: wp(27, /Monte Carlo|蒙特卡洛|半球采样|重要性采样|概率密度|PDF|随机方向|低差异序列/i),
    code: wp(13, /\b(?:samplehemisphere|cosinehemisphere|importance|pdf)\w*\s*\(/i),
  }),
  chapterRule('advanced-production.path-tracing', {
    mechanisms: weights(25, 'path-tracing'),
    legacyChapters: weights(10, 'composition.large-scene-organization', 'material.pbr-brdf'),
    publicLogic: wp(70, /固定反弹随机路径积分与吞吐量更新/),
    report: wp(28, /路径追踪|path trac|多次反弹|吞吐量更新|throughput|Russian roulette|BSDF 采样|环境贡献.*反弹/i),
    code: wp(15, /\b(?:pathtrace|tracepath|throughput|radiance)\w*\s*\(/i),
  }),
  chapterRule('advanced-production.mis-spectral-transport', {
    mechanisms: weights(21, 'path-tracing'),
    legacyChapters: weights(9, 'material.pbr-brdf', 'composition.large-scene-organization'),
    publicLogic: wp(72, /直接光双策略MIS与启发式权重|多波长方向采样与显示颜色重建/),
    report: wp(30, /MIS|multiple importance|显式光源采样|next event estimation|光谱路径|波长采样|spectral rendering|启发式权重/i),
    code: wp(16, /\b(?:mis|powerheuristic|balanceheuristic|wavelength|spectral)\w*\s*\(/i),
  }),
  chapterRule('advanced-production.precompute-caching', {
    mechanisms: weights(25, 'precompute-acceleration'),
    legacyChapters: weights(8, 'systems.multipass-feedback', 'composition.large-scene-organization'),
    publicLogic: wp(72, /昂贵场查询的预计算加速层/),
    report: wp(28, /预计算|缓存.*昂贵|查找表|LUT|加速层|precompute|cache.*field|场查询复用/i),
  }),
  chapterRule('advanced-production.performance-codegolf', {
    mechanisms: weights(25, 'performance-codegolf'),
    legacyChapters: weights(14, 'composition.performance-codegolf'),
    publicLogic: wp(67, /压缩GLSL中的未初始化状态与循环求值顺序/),
    report: wp(27, /Code Golf|短代码|压缩表达|Demoscene|性能预算|采样预算|未初始化状态|循环求值顺序|极限压缩/i),
  }),
  chapterRule('advanced-production.complete-demo-integration', {
    mechanisms: weights(24, 'complete-scene'),
    legacyChapters: weights(12, 'composition.large-scene-organization', 'composition.complete-demo-remake'),
    publicLogic: wp(52, /路径函数同步相机与场景局部坐标/),
    report: wp(24, /完整 Demo|完整作品|跨模块|镜头叙事|时间轴.*场景|大型场景组织|相机.*几何.*材质.*后期|demoscene.*完整|综合渲染器|多个.*技术块|统一.*渲染画面|音画短片|短片级|intro 复刻|游戏开场/i),
  }),
];

const explicitTeachingTitleRules: Array<{ chapter: string; pattern: RegExp; score: number }> = [
  { chapter: 'pixel-foundations.coordinates-time-color', pattern: /^(?:Input\s*-\s*Time|Smooth HSV|Palettes?)$/i, score: 125 },
  { chapter: 'pixel-foundations.shaping-masks-blending', pattern: /^(?:Smoothsteps?|Will it blend)$/i, score: 120 },
  { chapter: 'pixel-foundations.sdf-primitives-2d', pattern: /^(?:2d signed distance functions|2D SDF Toy)$/i, score: 135 },
  { chapter: 'pixel-foundations.derivatives-antialiasing', pattern: /(?:anti.?alias|fwidth|bandlimited)/i, score: 120 },
  { chapter: 'procedural-signals.lattice-noise', pattern: /^Noise\s*-\s*(?:value|gradient|simplex|perlin)(?:\s*-\s*[23]D)?$/i, score: 135 },
  { chapter: 'procedural-signals.voronoi-cellular', pattern: /^(?:Voronoi|Worley)(?:\s*-|$)/i, score: 125 },
  { chapter: 'sdf-rendering.sdf-primitives', pattern: /^(?:SDF Tutorial|Raymarching\s*-\s*Primitives)/i, score: 135 },
  { chapter: 'sdf-rendering.raymarch-visibility', pattern: /(?:soft shadow|shadow march|visibility march)/i, score: 135 },
  { chapter: 'sdf-rendering.ambient-occlusion-probes', pattern: /(?:occlusion|ambient occlusion|raymarch.*edge)/i, score: 130 },
  { chapter: 'ray-geometry.implicit-curves-polynomials', pattern: /(?:quartic surface|swept b.?spline|implicit surface intersection)/i, score: 135 },
  { chapter: 'lighting-materials.transparency-layering', pattern: /multiple transparency/i, score: 135 },
  { chapter: 'screen-processing.dithering-quantization', pattern: /(?:dither|color banding|quantiz)/i, score: 135 },
  { chapter: 'state-simulation.reaction-diffusion-cellular', pattern: /reaction.?diffusion/i, score: 135 },
  { chapter: 'state-simulation.jump-flood-distance-transform', pattern: /jump flood/i, score: 140 },
  { chapter: 'interaction-media.mouse-keyboard-control', pattern: /^Input\s*-\s*(?:Mouse|Keyboard)$/i, score: 140 },
  { chapter: 'interaction-media.audio-analysis-visualization', pattern: /^Input\s*-\s*Sound$/i, score: 140 },
  { chapter: 'advanced-production.path-tracing', pattern: /(?:path tracer|path tracing|smallpt)/i, score: 125 },
  { chapter: 'advanced-production.mis-spectral-transport', pattern: /(?:\bMIS\b|spectral path)/i, score: 140 },
];

function unique<T>(values: T[]): T[] {
  return [...new Set(values)];
}

function clamp(value: number, minimum: number, maximum: number): number {
  return Math.max(minimum, Math.min(maximum, value));
}

function stripComments(source: string): string {
  return source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/\/\/[^\r\n]*/g, ' ');
}

function extractTeachingCore(markdown: string): string {
  const start = markdown.indexOf('## 代码理解与教学拆解');
  if (start < 0) return markdown;
  const end = markdown.indexOf('\n## ', start + 4);
  return markdown.slice(start, end < 0 ? undefined : end);
}

function extractSection(markdown: string, heading: string): string {
  const start = markdown.indexOf(heading);
  if (start < 0) return '';
  const level = heading.match(/^#+/)?.[0].length ?? 6;
  const rest = markdown.slice(start + heading.length);
  const nextHeading = new RegExp(`\\n#{1,${level}}\\s+`).exec(rest);
  return rest.slice(0, nextHeading?.index ?? undefined).trim();
}

function extractPublicLogicRefs(markdown: string): string[] {
  const core = extractTeachingCore(markdown);
  return unique([...core.matchAll(/引用\s+公共逻辑::([^\r\n]+)/g)].map((match) => match[1].trim()));
}

function sourceProfile(source: string, passCount: number): SourceProfile {
  const stripped = stripComments(source);
  const sourceLines = stripped.split(/\r?\n/).filter((line) => line.trim().length > 0).length;
  const tokens = stripped.match(/[A-Za-z_]\w*|\d+(?:\.\d+)?|==|!=|<=|>=|&&|\|\||[-+*/%=<>]/g) ?? [];
  const functions = stripped.match(/\b(?:void|float|double|int|uint|bool|vec[234]|dvec[234]|ivec[234]|uvec[234]|mat[234])\s+[A-Za-z_]\w*\s*\([^;{}]*\)\s*\{/g) ?? [];
  const loops = stripped.match(/\b(?:for|while|do)\b/g) ?? [];
  const branches = stripped.match(/\b(?:if|switch)\b|\?/g) ?? [];
  const textureReads = stripped.match(/\btexture(?:2D|Cube|Lod|Grad|Proj|Gather)?\s*\(/gi) ?? [];
  const derivativeOps = stripped.match(/\b(?:fwidth|dFdx|dFdy|textureGrad)\s*\(/g) ?? [];
  const channels = unique([...stripped.matchAll(/\biChannel(\d+)\b/g)].map((match) => match[1]));
  return {
    pass_count: passCount,
    source_line_count: sourceLines,
    token_count: tokens.length,
    function_count: functions.length,
    loop_count: loops.length,
    branch_count: branches.length,
    texture_read_count: textureReads.length,
    derivative_op_count: derivativeOps.length,
    channel_count: channels.length,
    source_bytes: Buffer.byteLength(source),
  };
}

function addEvidence(evidence: ScoreEvidence[], chapter: string, score: number, kind: EvidenceKind, reason: string): void {
  evidence.push({ chapter, score, kind, reason });
}

function testPattern(pattern: RegExp, text: string): boolean {
  pattern.lastIndex = 0;
  return pattern.test(text);
}

function matchedPatternEvidence(
  chapter: string,
  kind: EvidenceKind,
  patterns: WeightedPattern[],
  text: string,
  maximum: number,
  scale = 1,
  labelPrefix = '',
): ScoreEvidence[] {
  const matches = patterns
    .filter((item) => testPattern(item.pattern, text))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);
  const evidence: ScoreEvidence[] = [];
  let used = 0;
  for (const item of matches) {
    const weightedScore = Math.round(item.weight * scale);
    const score = Math.min(weightedScore, Math.max(0, maximum - used));
    if (score <= 0) break;
    addEvidence(evidence, chapter, score, kind, `${labelPrefix}${item.label ?? item.pattern.source}`);
    used += score;
  }
  return evidence;
}

function addTeachingTitleEvidence(evidence: ScoreEvidence[], name: string): void {
  for (const rule of explicitTeachingTitleRules) {
    if (testPattern(rule.pattern, name)) addEvidence(evidence, rule.chapter, rule.score, 'deep-report', `技术教学标题：${name}`);
  }
}

function leadSentence(text: string): string {
  return text.split(/(?:。|！|？|\n\s*\n)/, 1)[0]?.trim() ?? '';
}

function deprioritizeIncidentalTechniques(evidence: ScoreEvidence[], name: string, introduction: string, learningPosition: string): void {
  const lead = leadSentence(introduction);
  const focus = `${name}\n${lead}\n${learningPosition}`;
  const visibilityIsMain =
    /(?:soft shadow|shadow march|visibility march|软阴影|方向可见度|阴影步进|occlusion)/i.test(name) ||
    /(?:一个|这是|作为).{0,36}(?:soft shadow|shadow march|软阴影|方向可见度|阴影步进).{0,24}(?:shader|教程|实验|demo|技术)/i.test(lead) ||
    /(?:主线|核心|主学习|应该放在)[^。\n]{0,60}(?:soft shadow|软阴影|方向可见度|阴影步进)/i.test(focus);
  if (!visibilityIsMain) {
    addEvidence(evidence, 'sdf-rendering.raymarch-visibility', -90, 'pipeline', '软阴影只是完整着色步骤，主分类降级');
  }

  const derivativesAreMain =
    /(?:anti.?alias|fwidth|bandlimited|derivative|抗锯齿|屏幕导数|带限)/i.test(name) ||
    /(?:一个|这是|作为).{0,36}(?:anti.?alias|fwidth|屏幕导数|解析抗锯齿|带限).{0,24}(?:教程|实验|demo|技术|shader)/i.test(lead) ||
    /(?:主线|核心|主学习|应该放在)[^。\n]{0,60}(?:fwidth|屏幕导数|解析抗锯齿|带限)/i.test(focus);
  if (!derivativesAreMain) {
    addEvidence(evidence, 'pixel-foundations.derivatives-antialiasing', -70, 'pipeline', '导数抗锯齿只是稳定性步骤，主分类降级');
  }
}

function suppressGenericFallbacks(evidence: ScoreEvidence[], primaryMechanism: string): void {
  const configurations: Array<{
    generic: string;
    specializedPrefixes: string[];
    excluded: string[];
    skipForMechanisms?: string[];
    onlyForMechanisms?: string[];
  }> = [
    {
      generic: 'state-simulation.multipass-feedback',
      specializedPrefixes: ['state-simulation.'],
      excluded: ['state-simulation.multipass-feedback'],
    },
    {
      generic: 'volume-natural.volume-compositing',
      specializedPrefixes: ['volume-natural.'],
      excluded: ['volume-natural.volume-compositing'],
    },
    {
      generic: 'sdf-rendering.sphere-tracing-normals',
      specializedPrefixes: ['sdf-rendering.'],
      excluded: ['sdf-rendering.sphere-tracing-normals'],
    },
    {
      generic: 'screen-processing.texture-sampling-filtering',
      specializedPrefixes: ['screen-processing.'],
      excluded: ['screen-processing.texture-sampling-filtering'],
    },
    {
      generic: 'procedural-signals.fbm-multifractal',
      specializedPrefixes: ['volume-natural.'],
      excluded: [],
      skipForMechanisms: ['procedural-signal'],
    },
    {
      generic: 'lighting-materials.refraction-fresnel-absorption',
      specializedPrefixes: ['volume-natural.water-wave-surfaces'],
      excluded: [],
      skipForMechanisms: ['transparent-medium'],
    },
    {
      generic: 'pixel-foundations.sdf-primitives-2d',
      specializedPrefixes: ['interaction-media.'],
      excluded: [],
    },
    {
      generic: 'pixel-foundations.sdf-primitives-2d',
      specializedPrefixes: ['pixel-foundations.layered-composition-npr'],
      excluded: [],
      onlyForMechanisms: ['layer-composition'],
    },
    {
      generic: 'pixel-foundations.shaping-masks-blending',
      specializedPrefixes: ['pixel-foundations.layered-composition-npr'],
      excluded: [],
      onlyForMechanisms: ['layer-composition'],
    },
    {
      generic: 'lighting-materials.refraction-fresnel-absorption',
      specializedPrefixes: ['sdf-rendering.'],
      excluded: [],
      onlyForMechanisms: ['sdf-raymarch'],
    },
    {
      generic: 'volume-natural.fire-plasma-combustion',
      specializedPrefixes: ['state-simulation.'],
      excluded: [],
      onlyForMechanisms: ['grid-simulation', 'particle-state'],
    },
    {
      generic: 'volume-natural.lightning-aurora-neon-fields',
      specializedPrefixes: ['state-simulation.'],
      excluded: [],
      onlyForMechanisms: ['grid-simulation', 'particle-state'],
    },
    {
      generic: 'volume-natural.water-wave-surfaces',
      specializedPrefixes: ['sdf-rendering.', 'advanced-production.complete-demo-integration'],
      excluded: [],
      onlyForMechanisms: ['sdf-raymarch', 'complete-scene'],
    },
    {
      generic: 'screen-processing.dof-bokeh',
      specializedPrefixes: ['sdf-rendering.modular-sdf-scenes', 'advanced-production.complete-demo-integration'],
      excluded: [],
      onlyForMechanisms: ['sdf-raymarch', 'complete-scene'],
    },
    {
      generic: 'screen-processing.blur-bloom-convolution',
      specializedPrefixes: ['advanced-production.complete-demo-integration'],
      excluded: [],
      onlyForMechanisms: ['complete-scene'],
    },
  ];

  for (const config of configurations) {
    if (config.skipForMechanisms?.includes(primaryMechanism)) continue;
    if (config.onlyForMechanisms && !config.onlyForMechanisms.includes(primaryMechanism)) continue;
    const specializedIntroScores = new Map<string, number>();
    for (const item of evidence) {
      if (item.kind !== 'deep-report' || !item.reason.startsWith('简介主线：')) continue;
      if (config.excluded.includes(item.chapter)) continue;
      if (!config.specializedPrefixes.some((prefix) => item.chapter.startsWith(prefix))) continue;
      specializedIntroScores.set(item.chapter, (specializedIntroScores.get(item.chapter) ?? 0) + item.score);
    }
    const best = [...specializedIntroScores.entries()].sort((a, b) => b[1] - a[1])[0];
    if (!best || best[1] < 45) continue;
    addEvidence(
      evidence,
      config.generic,
      -Math.min(105, best[1] + 15),
      'pipeline',
      `专用主线 ${best[0]} 已命中，通用前置降级`,
    );
  }
}

function classify(
  record: KnowledgeRecord,
  mechanism: MechanismRecord,
  legacy: LegacyReview,
  pathOverride: PathOverride | undefined,
  reportText: string,
  sourceText: string,
  chapterByPath: Map<string, { stage: TaxonomyStage; chapter: TaxonomyChapter; globalOrder: number }>,
): DraftRecord {
  const teachingCore = extractTeachingCore(reportText);
  const introduction = extractSection(reportText, '## 简介');
  const keyAlgorithms = extractSection(reportText, '### 关键算法');
  const effectFormation = extractSection(reportText, '### 难点效果怎样形成');
  const learningPosition = extractSection(reportText, '### 学习定位');
  const publicLogicRefs = unique([...mechanism.public_logic_refs, ...extractPublicLogicRefs(reportText)]);
  const publicLogicText = publicLogicRefs.join('\n');
  const passCount = Math.max(record.source_files.length, Object.values(record.pass_types).reduce((sum, count) => sum + count, 0), 1);
  const profile = sourceProfile(sourceText, passCount);
  const allEvidence: ScoreEvidence[] = [];

  for (const ruleItem of rules) {
    const primaryMechanismScore = ruleItem.mechanisms[mechanism.primary_mechanism] ?? 0;
    if (primaryMechanismScore > 0) {
      addEvidence(allEvidence, ruleItem.path, primaryMechanismScore, 'mechanism', mechanism.primary_mechanism_title);
    }
    for (const secondary of mechanism.secondary_mechanisms) {
      const score = Math.round((ruleItem.mechanisms[secondary] ?? 0) * 0.45);
      if (score > 0) addEvidence(allEvidence, ruleItem.path, score, 'mechanism', `次要机制 ${secondary}`);
    }

    const legacyScore = ruleItem.legacyChapters[legacy.primary_chapter] ?? 0;
    if (legacyScore > 0) addEvidence(allEvidence, ruleItem.path, legacyScore, 'legacy-review', legacy.primary_chapter);

    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'public-logic', ruleItem.publicLogic, publicLogicText, 70, 0.85, '公共逻辑：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'deep-report', ruleItem.report, introduction, 110, 3.2, '简介主线：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'deep-report', ruleItem.report, effectFormation, 55, 1.25, '效果形成：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'deep-report', ruleItem.report, keyAlgorithms, 60, 1, '关键算法：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'deep-report', ruleItem.report, learningPosition, 100, 3.5, '学习定位：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'deep-report', ruleItem.report, teachingCore, 18, 0.25, '完整拆解：'));
    allEvidence.push(...matchedPatternEvidence(ruleItem.path, 'source-code', ruleItem.code, sourceText, 42));

    for (const [passType, score] of Object.entries(ruleItem.passTypes)) {
      if ((record.pass_types[passType] ?? 0) > 0) addEvidence(allEvidence, ruleItem.path, score, 'pipeline', `${passType} pass`);
    }
    for (const [inputType, score] of Object.entries(ruleItem.inputTypes)) {
      if ((record.input_types[inputType] ?? 0) > 0) addEvidence(allEvidence, ruleItem.path, score, 'pipeline', `${inputType} input`);
    }
  }

  addTeachingTitleEvidence(allEvidence, record.name);
  deprioritizeIncidentalTechniques(allEvidence, record.name, introduction, learningPosition);
  suppressGenericFallbacks(allEvidence, mechanism.primary_mechanism);

  const scoreByChapter = new Map<string, number>();
  for (const item of allEvidence) {
    scoreByChapter.set(item.chapter, (scoreByChapter.get(item.chapter) ?? 0) + item.score);
  }

  const ranked = [...scoreByChapter.entries()]
    .map(([id, score]) => ({ id, title: chapterByPath.get(id)?.chapter.title ?? id, score }))
    .sort((a, b) => b.score - a.score || (chapterByPath.get(a.id)?.globalOrder ?? 9999) - (chapterByPath.get(b.id)?.globalOrder ?? 9999));

  if (ranked.length === 0) throw new Error(`No classification evidence for ${record.id}`);

  let primary = ranked[0];
  let candidates = ranked.slice(0, 6);
  if (pathOverride) {
    const definition = chapterByPath.get(pathOverride.primary_chapter);
    if (!definition) throw new Error(`Unknown manual path chapter ${pathOverride.primary_chapter} for ${record.id}`);
    const overrideScore = Math.max(140, (ranked[0]?.score ?? 0) + 30);
    addEvidence(allEvidence, pathOverride.primary_chapter, overrideScore, 'manual-override', pathOverride.reason);
    primary = { id: pathOverride.primary_chapter, title: definition.chapter.title, score: overrideScore };
    candidates = [primary, ...ranked.filter((item) => item.id !== primary.id)].slice(0, 6);
  }

  const chapterRef = chapterByPath.get(primary.id);
  if (!chapterRef) throw new Error(`Unknown classified chapter ${primary.id} for ${record.id}`);

  const secondaryIds = unique([
    ...(pathOverride?.secondary_chapters ?? []),
    ...ranked
      .filter((item) => item.id !== primary.id && item.score >= Math.max(28, primary.score * 0.42))
      .map((item) => item.id),
  ]).filter((id) => chapterByPath.has(id)).slice(0, 5);

  const relevantEvidence = allEvidence
    .filter((item) => item.chapter === primary.id || secondaryIds.includes(item.chapter))
    .sort((a, b) => b.score - a.score || a.chapter.localeCompare(b.chapter));
  const primaryEvidence = relevantEvidence.filter((item) => item.chapter === primary.id);
  const confidence = classificationConfidence(primary.score, candidates[1]?.score ?? 0, primaryEvidence, Boolean(pathOverride));
  const complexity = complexityProfile(profile, legacy.difficulty ?? 3, mechanism, primaryEvidence);
  const basis = classificationBasis(primaryEvidence, pathOverride);

  return {
    schema_version: 2,
    source_sequence: record.sequence,
    popularity_order: record.sequence,
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle ?? '',
    document_path: record.document_path,
    primary_stage: chapterRef.stage.id,
    primary_stage_title: chapterRef.stage.title,
    primary_chapter: primary.id,
    primary_chapter_title: chapterRef.chapter.title,
    chapter_order: chapterRef.globalOrder,
    prerequisites: chapterRef.chapter.prerequisites,
    secondary_chapters: secondaryIds,
    secondary_chapter_titles: secondaryIds.map((id) => chapterByPath.get(id)?.chapter.title ?? id),
    classification_confidence: confidence,
    classification_basis: basis,
    public_logic_refs: publicLogicRefs,
    primary_mechanism: mechanism.primary_mechanism,
    secondary_mechanisms: mechanism.secondary_mechanisms,
    source_profile: profile,
    complexity,
    difficulty: legacy.difficulty ?? complexity.lesson_level,
    role: legacy.role ?? inferRole(complexity.lesson_level),
    priority: legacy.priority ?? 50,
    review_status: pathOverride ? 'manual_path_override' : (legacy.review_status ?? 'source_report_classified'),
    candidates,
    evidence: relevantEvidence.slice(0, 32),
  };
}

function classificationConfidence(top: number, second: number, evidence: ScoreEvidence[], manual: boolean): number {
  if (manual) return 0.99;
  const gapRatio = top > 0 ? clamp((top - second) / top, 0, 1) : 0;
  const hasIntro = evidence.some((item) => item.kind === 'deep-report' && item.reason.startsWith('简介主线：'));
  const hasKeyAlgorithm = evidence.some((item) => item.kind === 'deep-report' && item.reason.startsWith('关键算法：'));
  const hasLearningPosition = evidence.some((item) => item.kind === 'deep-report' && item.reason.startsWith('学习定位：'));
  const hasTeachingTitle = evidence.some((item) => item.kind === 'deep-report' && item.reason.startsWith('技术教学标题：'));
  const hasSource = evidence.some((item) => item.kind === 'source-code');
  const hasPublicLogic = evidence.some((item) => item.kind === 'public-logic');
  const hasLegacyReview = evidence.some((item) => item.kind === 'legacy-review');
  const evidenceBonus =
    (hasIntro ? 0.16 : 0) +
    (hasKeyAlgorithm ? 0.08 : 0) +
    (hasLearningPosition ? 0.14 : 0) +
    (hasTeachingTitle ? 0.12 : 0) +
    (hasSource ? 0.07 : 0) +
    (hasPublicLogic ? 0.04 : 0) +
    (hasLegacyReview ? 0.04 : 0);
  return Number(clamp(0.48 + gapRatio * 0.24 + evidenceBonus, 0.5, 0.98).toFixed(2));
}

function classificationBasis(evidence: ScoreEvidence[], pathOverride: PathOverride | undefined): string {
  if (pathOverride) return `人工复核：${pathOverride.reason}`;
  const kinds = unique(evidence.map((item) => item.kind));
  return kinds.map((kind) => ({
    'source-code': '源码结构',
    'deep-report': '深读关键算法',
    'public-logic': '公共逻辑引用',
    mechanism: '机制标签',
    'legacy-review': '既有逐篇复核',
    pipeline: 'Pass/输入管线',
    'manual-override': '人工覆写',
  })[kind]).join(' + ');
}

function complexityProfile(
  profile: SourceProfile,
  reviewedDifficulty: number,
  mechanism: MechanismRecord,
  primaryEvidence: ScoreEvidence[],
): ComplexityProfile {
  const reviewed = clamp(reviewedDifficulty, 1, 5) * 10;
  const sourceScale = clamp(Math.log2(Math.max(1, profile.source_line_count / 45)) * 6 + Math.log2(Math.max(1, profile.function_count)) * 3, 0, 24);
  const passPipeline = clamp((profile.pass_count - 1) * 4, 0, 16);
  const controlFlow = clamp(profile.loop_count * 1.8 + profile.branch_count * 0.35, 0, 14);
  const samplingState = clamp(profile.texture_read_count * 0.65 + profile.channel_count * 2 + profile.derivative_op_count, 0, 12);
  const techniqueCoupling = clamp((mechanism.secondary_mechanisms.length + 1) * 2 + unique(primaryEvidence.map((item) => item.kind)).length, 0, 10);
  const score = Math.round(clamp(reviewed + sourceScale + passPipeline + controlFlow + samplingState + techniqueCoupling - 12, 0, 100));
  const lessonLevel = score < 24 ? 1 : score < 43 ? 2 : score < 62 ? 3 : score < 80 ? 4 : 5;
  return {
    score,
    lesson_level: lessonLevel,
    reviewed_difficulty: reviewedDifficulty,
    components: {
      reviewed_difficulty: Number(reviewed.toFixed(1)),
      source_scale: Number(sourceScale.toFixed(1)),
      pass_pipeline: Number(passPipeline.toFixed(1)),
      control_flow: Number(controlFlow.toFixed(1)),
      sampling_state: Number(samplingState.toFixed(1)),
      technique_coupling: Number(techniqueCoupling.toFixed(1)),
    },
  };
}

function inferRole(level: number): LearningRole {
  if (level === 1) return 'tutorial';
  if (level === 2) return 'reference';
  if (level === 3) return 'core';
  if (level === 4) return 'advanced';
  return 'capstone';
}

async function readSources(record: KnowledgeRecord): Promise<string> {
  const sources = await Promise.all(record.source_files.map(async (relativePath) => {
    try {
      return await readFile(join(repoRoot, relativePath), 'utf8');
    } catch (error) {
      throw new Error(`Cannot read source ${relativePath} for ${record.id}: ${String(error)}`);
    }
  }));
  return sources.join('\n\n');
}

function distribution<T>(records: T[], pick: (record: T) => string): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>();
  for (const record of records) {
    const id = pick(record);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  return [...counts.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count || a.id.localeCompare(b.id));
}

function buildAudit(records: LearningPathRecord[], taxonomy: LearningPathTaxonomy) {
  const chapterDistribution = distribution(records, (record) => record.primary_chapter);
  const usedChapters = new Set(chapterDistribution.map((item) => item.id));
  const allChapters = taxonomy.stages.flatMap((stage) => stage.chapters.map((chapter) => `${stage.id}.${chapter.id}`));
  const lowConfidence = records.filter((record) => record.classification_confidence < 0.72);
  const closeCandidates = records.filter((record) => {
    const [first, second] = record.candidates;
    return first && second && first.score - second.score <= Math.max(12, first.score * 0.12);
  });
  const missingSourceEvidence = records.filter((record) => !record.evidence.some((item) => item.chapter === record.primary_chapter && item.kind === 'source-code'));
  const sparseChapters = chapterDistribution.filter((item) => item.count < 4);
  const overloadedChapters = chapterDistribution.filter((item) => item.count > 35);
  const reviewQueue = unique([...lowConfidence, ...closeCandidates, ...missingSourceEvidence.filter((record) => record.public_logic_refs.length === 0)])
    .sort((a, b) => a.classification_confidence - b.classification_confidence || a.learning_order - b.learning_order)
    .slice(0, 250);
  return {
    schema_version: 2,
    generated_at: new Date().toISOString(),
    total: records.length,
    taxonomy_chapters: allChapters.length,
    used_chapters: usedChapters.size,
    unused_chapters: allChapters.filter((id) => !usedChapters.has(id)),
    source_files_read: records.reduce((sum, record) => sum + record.source_profile.pass_count, 0),
    with_public_logic_refs: records.filter((record) => record.public_logic_refs.length > 0).length,
    manual_path_overrides: records.filter((record) => record.review_status === 'manual_path_override').length,
    low_confidence_count: lowConfidence.length,
    close_candidate_count: closeCandidates.length,
    missing_source_evidence_count: missingSourceEvidence.length,
    sparse_chapters: sparseChapters,
    overloaded_chapters: overloadedChapters,
    chapter_distribution: chapterDistribution,
    stage_distribution: distribution(records, (record) => record.primary_stage),
    lesson_level_distribution: distribution(records, (record) => String(record.complexity.lesson_level)),
    review_queue: reviewQueue.map((record) => ({
      id: record.id,
      name: record.name,
      chapter: record.primary_chapter,
      chapter_title: record.primary_chapter_title,
      confidence: record.classification_confidence,
      source_lines: record.source_profile.source_line_count,
      pass_count: record.source_profile.pass_count,
      public_logic_refs: record.public_logic_refs,
      candidates: record.candidates.slice(0, 3),
    })),
  };
}

function renderAuditMarkdown(
  audit: ReturnType<typeof buildAudit>,
  chapterByPath: Map<string, { stage: TaxonomyStage; chapter: TaxonomyChapter; globalOrder: number }>,
): string {
  const lines = [
    '# Shader 技术学习路径审计',
    '',
    '## 结论',
    '',
    `- 已分类 Shader：${audit.total}。`,
    `- 实际读取 GLSL pass：${audit.source_files_read}。`,
    `- 技术章节：${audit.taxonomy_chapters}，已使用 ${audit.used_chapters}。`,
    `- 含公共逻辑引用：${audit.with_public_logic_refs}。`,
    `- 人工路径覆写：${audit.manual_path_overrides}。`,
    `- 低置信度：${audit.low_confidence_count}；接近候选：${audit.close_candidate_count}。`,
    `- 缺少主章节源码正则证据：${audit.missing_source_evidence_count}；这不等于未读源码，复杂度与报告仍使用了完整源码。`,
    `- 稀疏章节（少于 4 篇）：${audit.sparse_chapters.length}；过大章节（超过 35 篇）：${audit.overloaded_chapters.length}。`,
    '',
    '## 章节分布',
    '',
    '| 顺序 | 技术章节 | 数量 |',
    '| ---: | --- | ---: |',
    ...audit.chapter_distribution
      .sort((a, b) => (chapterByPath.get(a.id)?.globalOrder ?? 9999) - (chapterByPath.get(b.id)?.globalOrder ?? 9999))
      .map((item) => `| ${chapterByPath.get(item.id)?.globalOrder ?? '-'} | ${chapterByPath.get(item.id)?.chapter.title ?? item.id} | ${item.count} |`),
    '',
    '## 需要逐篇复核',
    '',
    '| Shader | 当前章节 | 置信度 | 源码行 / Pass | 前三候选 |',
    '| --- | --- | ---: | ---: | --- |',
    ...audit.review_queue.map((item) => `| ${item.id} ${escapeMarkdown(item.name)} | ${escapeMarkdown(item.chapter_title)} | ${item.confidence.toFixed(2)} | ${item.source_lines} / ${item.pass_count} | ${item.candidates.map((candidate) => `${escapeMarkdown(candidate.title)} ${candidate.score}`).join(' / ')} |`),
    '',
    '完整评分证据与审计队列见 `artifacts/reports/shader-learning-path-audit.json`。',
  ];
  return `${lines.join('\n')}\n`;
}

function escapeMarkdown(value: string): string {
  return value.replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

async function main(): Promise<void> {
  const [taxonomy, shaderIndex, mechanismMap, legacyReviews, pathOverrides] = await Promise.all([
    readFile(taxonomyPath, 'utf8').then((text) => JSON.parse(text) as LearningPathTaxonomy),
    readFile(shaderIndexPath, 'utf8').then((text) => JSON.parse(text) as KnowledgeRecord[]),
    readFile(mechanismMapPath, 'utf8').then((text) => JSON.parse(text) as MechanismMap),
    readFile(legacyReviewPath, 'utf8').then((text) => JSON.parse(text) as LegacyReviewFile),
    readFile(overridePath, 'utf8').then((text) => JSON.parse(text) as PathOverrideFile),
  ]);

  const chapterByPath = new Map<string, { stage: TaxonomyStage; chapter: TaxonomyChapter; globalOrder: number }>();
  for (const stage of taxonomy.stages) {
    for (const chapter of stage.chapters) {
      const path = `${stage.id}.${chapter.id}`;
      chapterByPath.set(path, { stage, chapter, globalOrder: stage.order * 100 + chapter.order });
    }
  }
  for (const ruleItem of rules) {
    if (!chapterByPath.has(ruleItem.path)) throw new Error(`Classification rule references unknown chapter ${ruleItem.path}`);
  }
  const missingRules = [...chapterByPath.keys()].filter((path) => !rules.some((ruleItem) => ruleItem.path === path));
  if (missingRules.length > 0) throw new Error(`Taxonomy chapters without rules: ${missingRules.join(', ')}`);

  const mechanismById = new Map(mechanismMap.records.map((record) => [record.id, record]));
  const legacyById = new Map(legacyReviews.entries.map((record) => [record.id, record]));
  const overrideById = new Map(pathOverrides.entries.map((record) => [record.id, record]));
  const drafts: DraftRecord[] = [];

  for (const [index, record] of shaderIndex.entries()) {
    const mechanism = mechanismById.get(record.id);
    const legacy = legacyById.get(record.id);
    if (!mechanism) throw new Error(`Missing mechanism record for ${record.id}`);
    if (!legacy) throw new Error(`Missing reviewed learning record for ${record.id}`);
    const [reportText, sourceText] = await Promise.all([
      readFile(join(repoRoot, record.document_path), 'utf8'),
      readSources(record),
    ]);
    drafts.push(classify(record, mechanism, legacy, overrideById.get(record.id), reportText, sourceText, chapterByPath));
    if ((index + 1) % 100 === 0) console.log(`[learning:path] analyzed=${index + 1}/${shaderIndex.length}`);
  }

  drafts.sort((a, b) =>
    a.chapter_order - b.chapter_order ||
    a.complexity.lesson_level - b.complexity.lesson_level ||
    a.complexity.score - b.complexity.score ||
    roleOrder[a.role] - roleOrder[b.role] ||
    b.priority - a.priority ||
    a.source_sequence - b.source_sequence,
  );
  const records = drafts.map((record, index) => ({ ...record, learning_order: index + 1 })) as LearningPathRecord[];

  const output: LearningPathMap = {
    schema_version: 2,
    generated_at: new Date().toISOString(),
    taxonomy_source: 'curation/02-知识系统/learning-path-taxonomy-v2.json',
    shader_index_source: 'curation/02-知识系统/机器索引/shader-index.json',
    mechanism_map_source: 'curation/02-知识系统/机器索引/shader-mechanism-map.json',
    legacy_review_source: 'curation/02-知识系统/learning-overrides.json',
    override_source: 'curation/02-知识系统/learning-path-overrides.json',
    total: records.length,
    records,
    stages: taxonomy.stages.map((stage) => ({
      id: stage.id,
      title: stage.title,
      count: records.filter((record) => record.primary_stage === stage.id).length,
      chapters: stage.chapters.map((chapter) => ({
        id: `${stage.id}.${chapter.id}`,
        title: chapter.title,
        count: records.filter((record) => record.primary_chapter === `${stage.id}.${chapter.id}`).length,
      })),
    })),
  };

  const audit = buildAudit(records, taxonomy);
  await Promise.all([
    mkdir(dirname(outputJsonPath), { recursive: true }),
    mkdir(dirname(auditJsonPath), { recursive: true }),
    mkdir(dirname(auditMarkdownPath), { recursive: true }),
  ]);
  await Promise.all([
    writeFile(outputJsonPath, `${JSON.stringify(output, null, 2)}\n`, 'utf8'),
    writeFile(outputJsonlPath, `${records.map((record) => JSON.stringify(record)).join('\n')}\n`, 'utf8'),
    writeFile(auditJsonPath, `${JSON.stringify(audit, null, 2)}\n`, 'utf8'),
    writeFile(auditMarkdownPath, renderAuditMarkdown(audit, chapterByPath), 'utf8'),
  ]);

  console.log(`[learning:path] classified=${records.length} chapters=${audit.used_chapters}/${audit.taxonomy_chapters}`);
  console.log(`[learning:path] low_confidence=${audit.low_confidence_count} sparse=${audit.sparse_chapters.length} overloaded=${audit.overloaded_chapters.length}`);
}

await main();
