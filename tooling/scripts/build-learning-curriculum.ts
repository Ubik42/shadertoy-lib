import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

interface KnowledgeRecord {
  sequence: number;
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  source_url: string;
  document_path: string;
  render_available?: boolean;
  source_available?: boolean;
  source_files?: string[];
  likes: number | null;
  views?: number;
  topics: string[];
  shadertoy_tags: string[];
  pass_types: Record<string, number>;
  input_types: Record<string, number>;
  preview_capability?: string;
  preview_capability_label?: string;
  preview_capability_notes?: string[];
  deep_status: string;
  rights_flags: string[];
  missing_media_inputs?: string[];
  second_pass_review?: string;
  visual_summary: string;
  code_understanding: string;
  code_explanation_sections?: Array<{
    heading: string;
    content: string;
  }>;
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
}

const codeTeachingHeadings = ['整体流程伪代码', '逻辑梳理', '关键算法', '难点效果怎样形成'];

interface TaxonomyChapter {
  id: string;
  title: string;
  goal: string;
  concepts?: string[];
  practice?: string[];
  prerequisites?: string[];
}

interface TaxonomyStage {
  id: string;
  order: number;
  title: string;
  goal: string;
  chapters: TaxonomyChapter[];
}

interface LearningTaxonomy {
  schema_version: number;
  name: string;
  description: string;
  principles?: string[];
  stages: TaxonomyStage[];
}

interface PathEvidence {
  chapter: string;
  score: number;
  kind: string;
  reason: string;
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

interface ComplexityProfile {
  score: number;
  lesson_level: number;
  reviewed_difficulty: number;
  components: Record<string, number>;
}

interface LearningPathRecord {
  source_sequence: number;
  learning_order: number;
  id: string;
  primary_chapter: string;
  primary_chapter_title: string;
  primary_stage: string;
  primary_stage_title: string;
  secondary_chapters: string[];
  secondary_chapter_titles: string[];
  prerequisites: string[];
  classification_confidence: number;
  classification_basis: string;
  source_profile: SourceProfile;
  complexity: ComplexityProfile;
  difficulty: number;
  role: LearningRole;
  priority: number;
  review_status: string;
  evidence: PathEvidence[];
}

interface LearningPathMapFile {
  schema_version: 2;
  taxonomy_source: string;
  override_source: string;
  total: number;
  records: LearningPathRecord[];
}

interface LearningOverride {
  sequence?: number;
  id: string;
  primary_chapter: string;
  secondary_chapters?: string[];
  difficulty?: number;
  role?: LearningRole;
  priority?: number;
  reasons?: string[];
  review_status?: ReviewStatus;
}

interface LearningOverrideFile {
  schema_version: 1;
  description?: string;
  reviewed_until_sequence?: number;
  entries: LearningOverride[];
}

type LearningRole = 'tutorial' | 'reference' | 'core' | 'case-study' | 'advanced' | 'capstone';
type ReviewStatus = 'manual_deep_read' | 'auto_from_deep_analysis';

interface ScoreSignal {
  chapter: string;
  score: number;
  reason: string;
}

interface LearningRecord {
  schema_version: 2;
  sequence: number;
  learning_order: number;
  id: string;
  name: string;
  zh_subtitle: string;
  author: string;
  source_url: string;
  document_path: string;
  likes: number | null;
  topics: string[];
  primary_chapter: string;
  primary_chapter_title: string;
  primary_stage: string;
  primary_stage_title: string;
  secondary_chapters: string[];
  secondary_chapter_titles: string[];
  primary_mechanism: string;
  primary_mechanism_title: string;
  primary_mechanism_group: string;
  primary_mechanism_group_title: string;
  primary_mechanism_order: number;
  secondary_mechanisms: string[];
  secondary_mechanism_titles: string[];
  mechanism_confidence: number;
  public_logic_refs: string[];
  representations: string[];
  queries: string[];
  state_models: string[];
  shading_models: string[];
  stability_methods: string[];
  engine_targets: string[];
  difficulty: number;
  role: LearningRole;
  priority: number;
  why_learn: string;
  key_takeaways: string[];
  prerequisite_chapters: string[];
  prerequisites: string[];
  practice_prompts: string[];
  classification_confidence: number;
  classification_basis: string;
  path_review_status: string;
  source_profile: SourceProfile;
  complexity: ComplexityProfile;
  preview_capability?: string;
  review_status: ReviewStatus;
  evidence: {
    score_signals: ScoreSignal[];
    manual_reasons: string[];
    summary_excerpt: string;
  };
}

interface LearningMapFile {
  schema_version: 2;
  generated_at: string;
  taxonomy_source: string;
  override_source: string;
  shader_index_source: string;
  mechanism_taxonomy_source: string;
  mechanism_map_source: string;
  path_map_source: string;
  path_override_source: string;
  total: number;
  reviewed_count: number;
  reviewed_until_sequence: number;
  records: LearningRecord[];
  stages: Array<{
    id: string;
    title: string;
    count: number;
    reviewed_count: number;
    chapters: Array<{ id: string; title: string; count: number; reviewed_count: number }>;
  }>;
}

interface MechanismRecord {
  learning_order: number;
  id: string;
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
}

interface MechanismMapFile {
  records: MechanismRecord[];
}

const repoRoot = resolve(process.cwd());
const taxonomyPath = resolve(repoRoot, 'curation/02-知识系统/learning-path-taxonomy-v2.json');
const overridesPath = resolve(repoRoot, 'curation/02-知识系统/learning-overrides.json');
const shaderIndexPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-index.json');
const mechanismMapPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-mechanism-map.json');
const learningPathMapPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-learning-path-map.json');
const outJsonPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-learning-map.json');
const outJsonlPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-learning-map.jsonl');
const outTeachingManifestPath = resolve(repoRoot, 'curation/02-知识系统/机器索引/深度教学手册-manifest.json');
const outBookPath = resolve(repoRoot, 'curation/02-知识系统/Shader学习书.md');
const outBookDir = resolve(repoRoot, 'curation/02-知识系统/学习书分卷');
const outTeachingDir = resolve(repoRoot, 'curation/02-知识系统/深度教学手册');
const outProgressPath = resolve(repoRoot, 'curation/02-知识系统/学习分类进度.md');

const chapterStudySupplements: Record<string, string[]> = {
  'interaction-media.audio-analysis-visualization': [
    '### 音频案例分层读法',
    '',
    '本章不要把所有“有声音”的 shader 混成一类。先按声音来源和声音进入画面的层级分开读：',
    '',
    '| 层级 | 代表案例 | 应该学什么 |',
    '|---|---|---|',
    '| 输入契约 | #305 Input - Sound | Shadertoy 音频纹理的 row 0/row 1、FFT 与 waveform 的区别，以及为什么离散频段更适合用 `texelFetch`。 |',
    '| 频谱到图元 | #973 Audio Eclipse、#884 Gameboy、#569 Waves Remix | 把一维频谱映射成圆环、柱状、波形或发光线；这一层主要改变亮度、半径、颜色和线的位置。 |',
    '| 音频进入几何 | #928 Cell、#806 Ribbons、#993 Fractal Audio 01 | 让 FFT 或 mic 值进入 SDF 半径、分形 seed、重复结构或局部坐标，使声音改变形体而不只是颜色。 |',
    '| Sound pass 合成 | #949 My First Shader Sound、#602 Synthwave song、#129 sound - acid jam | 直接在 GLSL 里生成鼓、bass、lead、pad、编曲结构，再让画面共享 bpm、beat 或乐句状态。 |',
    '| 外部 musicstream | #996 Inercia Royaliptic、#123 oilArt、#30 The Universe Within | 依赖外部音频流时，要同时记录资源可用性、FFT 语义和静态截图限制；缺资源时只能学习源码结构。 |',
    '',
    '对初学者，顺序建议是 #305 -> #973 -> #993 -> #949 -> #996。这样能从“输入数据长什么样”逐步走到“声音如何改变数学系统”和“shader 自己合成声音”。#977 Submerge 和 #980 Pistons with Motion Blur 也应作为 Sound pass 辅助案例阅读：它们的声音服务氛围或机械节奏，不是完整音乐系统。',
  ],
  'interaction-media.shader-ui-tools': [
    '### 字体与工具系统分层读法',
    '',
    '文字系统要先按目标分开，不要只看“有没有字体纹理”：',
    '',
    '| 目标 | 代表案例 | 核心取舍 |',
    '|---|---|---|',
    '| 调试数字 | #986 Numbers | 零纹理依赖，适合打印时间、鼠标、步数、参数和曲线值；限制是只能显示数字、负号、小数点和少量图表标注。 |',
    '| 短文本 DSL | #998 Easy Text in Shaders | 用宏把 ASCII 字符包装成可读 token，适合 shader 内少量 UI 标签、状态文字和调试输出；长文本编辑成本高。 |',
    '| 长文本编码 | #994 "Sprite Sheet" Text Rendering | 离线把大段文本编码成 `uint` 表，每个整数存 4 个字符；运行高效，但文本内容应由编码器维护。 |',
    '| 字体几何化 | #985 SDF Texture Font、#291 glyphspinner | 把字体 atlas 的 distance field 作为 3D 距离或 morph 输入，适合字墙、挤出文字和字形变形。 |',
    '| 伪文字/符号墙 | #809 runes、#903 Digital Rain、#955 Decodering | 目标不是语义文本，而是生成“像文字”的信息密度、节奏和界面风格。 |',
    '| 小工具 UI | #968 Basic Color Picker、#359 Super Shader GUI 98 | shader 可以实现可复用控件、状态存储和交互面板；读法要按输入、状态、绘制三层拆开。 |',
    '',
    '### 59 个条目的人工子路线',
    '',
    '这章要按系统职责读，而不是按画面题材读。先确认它是在解决输入、文字、控件、状态、游戏规则、运行时还是数据应用：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 输入契约与调试回归 | #819 Input - Mouse、#838 Input - Keyboard | #817 Input - Time、#116 iResolution, iMouse, iDate, etc | 目标是理解 Shadertoy 输入数据本身，适合作为本地 viewer 回归测试。 |',
    '| 数字 HUD、短文本与无纹理字体 | #986 Numbers、#998 Easy Text in Shaders | #765 96-bit 8x12 Font、#886 Pangram、#520 A quine | 重点是把变量、状态和小段文字显示出来，不是做完整排版系统。 |',
    '| 字体图集、SDF 字体与文字几何 | #994 Sprite Sheet Text Rendering、#985 SDF Texture Font | #890 Shadertext proportional spacing、#291 glyphspinner、#948 font morph、#597 Ascii Art | 字符数据来自 atlas、bitfield、uint 打包或 SDF 距离场，重点是采样、解码、spacing 和几何化。 |',
    '| 伪文字、信息墙与终端媒介 | #840 Matrix Rain Shader、#903 Digital Rain | #955 Decodering、#809 runes、#187 vt220 coding at night edition、#666 The Typist | 目标是信息密度和媒介风格，不一定能表达语义文本。 |',
    '| SDF HUD、绘图库与视觉面板 | #229 UI Test 5、#772 UI Test 4 | #466 Futuristic 3D circle、#630 2D Vector Graphics Library、#118 Oblivion radar、#166 UI noise halo | 如果没有持久状态，主要按绘制工具/视觉 HUD 学，而不是 GUI runtime。 |',
    '| 交互控件、状态 texel 与 GUI runtime | #968 Basic Color Picker、#359 Super Shader GUI 98 | #154 Interactive thinks、#705 GRIS Pause Menu、#125 Wythoff explorer、#931 Aurora Explorer | 核心是 hit test、active/hover/drag、状态存储、初始化和业务读取。 |',
    '| 小型规则游戏与棋盘状态 | #954 BattleShips、#137 Pacman Game | #71 Bricks Game、#510 Candy Crush、#643 GLSL Auto Tetris、#255 Pixel Shader Dungeon | 重点是规则状态机、棋盘/实体槽、输入历史和 render-from-state。 |',
    '| 完整游戏引擎与空间 runtime | #556 Doom、#168 Voxel Game | #378 Marble Marcher、#142 Voxel game Evolution、#213 Shader Rally、#398 Contra、#447 Crossy Penguin、#326 Sunset Drive Unlimited | 这是 capstone：要拆世界数据、玩家状态、物理、地图、渲染、GUI 和调试层。 |',
    "| 角色动作、程序资源与可视资产生成 | #891 Humanimation、#723 Procedural Swords | #761 Rubik's Ball、#650 Relentless、#295 synthetic aperture | 不是完整游戏时，重点看数据表、程序素材、动作/谜题序列和可视化工具。 |",
    '| 数据应用、CNN 与教学型工具 | #952 Hangman+Alphabet Recognizer CNN、#183 Handwritten Digit Recognizer CNN | #335 quadtree 3、#456 Fractal Explorer DOF、#201 Clickable Starfield | buffer 被用作张量、feature map、空间结构或相机状态，最终画面只是应用界面。 |',
    '',
    '边界判断：如果只有装饰性面板，没有 hit test 或持久状态，应归入 2D/HUD 绘制；如果只是文字/字符材质，应归入文字系统；如果重点是 voxel/Doom/sector/world data，应和引擎运行时、体素或复刻章节交叉读；如果依赖外部字体/视频，前端应标注资源依赖和可预览边界。',
    '',
    '学习路线可以先写 #986 的数字 HUD，再用 #998 打印一行短文本；需要展示段落时转向 #994；想把文字参与 3D 几何或材质时再看 #985。这样能避免一开始就把字体、排版、状态和 3D 几何混成一个大问题。',
  ],
  'ray-geometry.voxel-dda': [
    '### Traversal 案例分层读法',
    '',
    '本章的主线不是“体素外观”，而是射线如何在离散或半离散空间里安全前进：',
    '',
    '| 分层 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 规则 voxel DDA | #554 Minecraft、#401 Branchless Voxel Raycasting、#793 Sphere of cubes | 当前格子、下一边界距离、步进方向和命中面法线；这是一切网格遍历的基础。 |',
    '| 规则网格加速实例 | #839 Lanterns、#238 Grid of Cylinders、#553 A lot of spheres | 射线只访问经过的 cell，每个 cell 内再生成局部物体；适合大量重复实例。 |',
    '| 连续 SDF 与离散遍历混合 | #568 Rounded Voxels、#157 Hybrid SDF-Voxel Traversal、#797 Voxel Corridor | 远处用距离场或 cell 跳步，近处用 DDA 或 cell 内 SDF；重点是切换条件和安全步长。 |',
    '| 非正交/非方格 cell | #969 Polar Grid Raymarch Traversal、#999 Snub Polygon Raymarch Traversal、#194 Hexagonal Grid Traversal - 3D | cell 不再是普通方格，需要计算极坐标、六边形或 snub polygon 边界的 crossing distance，防止一步跨过局部单元。 |',
    '| 预计算地形层级 | #236 Voxel Terrain Minmax Traversal | Cube A face 0 存高度/标记，face 1 存 max pyramid；Image.trace 在粗细 LOD 间下降/回升，用层级高度跳过空 cell。 |',
    '| 预计算体数据 | #867 Geometric Cellular Surfaces -> #816 Asteroid Debris -> #837 Voxel Cone Tracing / #737 Isosurface with SSS / #87 Volumetric lighting | 先学 packed scalar field 和 RGB atlas；随后分三路：VCT 把 SDF 场景体素化给 cone GI，SSS 把 density/light penetration 给等值面材质，Volumetric lighting 把同类 page 用于相机前向体积合成。 |',
    '',
    '读 #969 和 #999 时尤其要注意：它们不是普通“后处理”或“城市外观”条目，真正的教学价值在于 traversal。#969 用极坐标网格与 SDF raymarch 结合，#999 用 snub 多边形 cell 边界距离 `gCD` 限制步长；两者都说明 `t += distance` 在复杂 cell 空间里不一定足够安全。',
  ],
  'lighting-materials.refraction-fresnel-absorption': [
    '### 透明材质分层读法',
    '',
    '透明材质不要一上来就追完整 path tracer。先按“视觉成立需要哪些路径”分层学习：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 单次环境折反射 | #975 DragonBall、#16 Playing marble | 最小球体 SDF、cubemap reflection/refraction、rim/Fresnel 近似和主题化 decal；适合先建立透明物体观感。 |',
    '| Fresnel/TIR 教学 | #963 Reflect Refract TIR Fresnel RayT、#492 a study of glass | #963 用解析球/盒、cubemap/checkerboard、Schlick、TIR、内部 bounce 和 Beer 吸收建立最小透明光路；#492 再把同一主链路迁移到 SDF inside marching，`distanceField` 同时返回材质参数并用 `dmod=-1` 找出射面。 |',
    '| 多层透明 | #607 Multiple Transparency、#454 Liquid in glass | ray stack、air/glass/water 状态机、多介质边界和吸收累积；适合理解玻璃容器、液体和多物体穿透。 |',
    '| 体积晶体 | #892 Creation Stone、#833 CURIOUS CRYSTAL、#663 Cloudy crystal | 外壳折射进入内部密度场，结合 cubemap、Beer-Lambert、体积散射和后处理。 |',
    '| 光谱/路径追踪 | #656 Path Tracing (Disney BSDF)、#515 Spectral Path Tracer Test | Disney BSDF 先用 `specTrans/ior/absorption`、State、Beer 吸收和渐进累积建立 RGB 透明 path tracing；Spectral 再把路径颜色改成单波长标量能量，用 CIE/XYZ/sRGB 显示转换、Cauchy/Sellmeier IOR 和 Buffer B 的 sum+alpha 累积解释光谱色散。 |',
    '',
    '#975 DragonBall 适合当“透明材质起步练习”，但要明确星形和 glow 是屏幕空间伪装；#963 则适合当“真正讨论折射路径”的入门。两者放在一起读，能帮助区分“视觉看起来像玻璃”和“光路结构真的成立”。',
    '',
    '### 41 个条目的人工子路线',
    '',
    '这一章按“光线到底走到哪里”来排课：一次环境贴图、真实出入射、SDF 出口、状态机、屏幕水膜、内部体积、光谱色散和反射边界，学习价值完全不同。',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 环境贴图透明起步 | #975 DragonBall、#16 Playing marble | #285 Ray Marching Experiment n°35、#39 Perspex Web Lattice | 固定几何 + cubemap 反射/折射 + Fresnel/rim 就能成立，但不讨论真实厚度和多次内部反射。 |',
    '| Fresnel、TIR 与 Beer 基础光路 | #963 Reflect Refract TIR Fresnel RayT、#492 a study of glass | #936 simple refraction test、#704 Refractive Index、#932 A lonely diamond... | #963 是解析求交锚点，负责 Schlick/TIR/Beer/内部 bounce；#492 是 SDF 迁移版，负责 `inside`、`dmod=-1`、distance+材质参数和阶段化 glass study。 |',
    '| SDF 透明体出口追踪 | #290 IcePrimitives、#512 Refraction + post proc | #149 Spout、#239 prism liquid、#189 Refractive Polyhedron | #290 是可调冰材质实验台，#512 是紧凑 inside/outside 状态机 + bloom，#149 是抛物线水柱高阶应用；共同点是命中外表面后还要在介质内部继续 march 到出射面。 |',
    '| 多层透明、液体容器与 ray tree | #454 Liquid in glass、#607 Multiple Transparency | #668 Crystal Drops、#609 2015/12/12、#676 Cosmic Marble | #454 先讲 air/glass/water 介质事件和反馈 texel 交互状态，#607 再讲固定数组 ray stack、child index、能量权重和反向合成；透明对象互相穿透时不能靠简单 alpha 排序。 |',
    '| 屏幕水膜、高度场与反馈折射 | #8 Heartfelt、#686 Rain Screen | #905 Water、#224 Displacement with Dispersion | 透明感来自 2D height/normal 对背景 UV 的扰动，或 feedback 位移场；没有真实三维水滴体积。 |',
    '| 体积晶体与内部密度 | #892 Creation Stone、#833 CURIOUS CRYSTAL | #663 Cloudy crystal、#402 marble | 外壳负责入射/出射和 Fresnel，内部密度场负责真正可看的内容；要分开读壳体、厚度和 volume march。 |',
    '| 光谱、薄膜与色散路径 | #321 Fast Thin-Film Interference、#459 Shuffle box | #269 Bidirectional Laser Tracer、#197 Fractured Orb | 颜色差异来自波长、膜厚、IOR 或路径采样，不应和普通 RGB shift 后期混为一谈。 |',
    '| 生物湿表面与解剖透明层 | #307 [SH18] The Eye | 可对照 #492 a study of glass、#16 Playing marble | 透明层服务于眼球结构：角膜折射、虹膜深度、湿润反射、眼睑遮挡和皮肤/血丝共同成立。 |',
    "| 反射边界、镜面空间与非透射案例 | #366 Raymarched Reflections、#193 Traced Tunnel | #207 Corridor Travel、#254 Protophore、#70 Let's self reflect、#856 Bubble Buckey Balls | 这组重点是反射射线、粗糙镜面、封闭反射空间或产品式镜面，不应误当成完整透明折射教材。 |",
    '| 抽象液态玻璃与薄壳幻觉 | #114 Abstract Glassy Field、#23 Rhodium liquid carbon | #464 Desire Crystal | 主要靠薄壳、接近度发光、强后期和镜头运动制造液态/玻璃联想；适合学风格化材质幻觉。 |',
    '',
    '边界判断：看起来像玻璃不等于真的追踪了透明光路；Fresnel 不是边缘高光；RGB 色偏不是光谱色散；屏幕水膜不是三维液体；反射-only 案例要作为镜面边界课而不是折射课来读。',
  ],
  'lighting-materials.microfacet-pbr-ibl': [
    '### BRDF 与面积光分层读法',
    '',
    'PBR 章节里要区分三类问题：材质响应、光源采样和完整路径积分。',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 公式课件 | #36 Physically Based Shading | D/G/F、roughness、metallic、diffuse/specular 能量分配和交互式参数解释。 |',
    '| IBL 管线 | #745 PBR + IBL、#313 Image Based PBR Material | irradiance、prefiltered env、BRDF LUT 和 cubemap 预积分；重点是环境光如何变成材质输入。 |',
    '| 直接光与 MIS | #794 Direct Light using MIS、#714 Veach 1997 Fig 9.4、Path tracing cornellbox with MIS、#608 Path Tracer MIS (progressive) | BRDF sampling、light sampling、PDF 和 MIS 权重；Direct Light/Veach 负责三栏估计器对照，Cornell MIS 负责把 NEE 与 BRDF hit-light 权重放进 path tracer bounce，Progressive MIS 负责状态像素、纹理 GGX 和运行平均。 |',
    '| 面积光近似 | #972 Area lights | 不完整路径追踪也能演示面积光高光：球灯/管灯在光源形体上找接近反射方向的点，并把光源角半径折算进有效 roughness。 |',
    '| Disney/path tracing | #997 Path Tracing (Disney BRDF)、#656 Path Tracing (Disney BSDF) | BRDF 先讲 diffuse/specular lobe、GGX VNDF、`brdf.rgb/brdf.a` throughput、Buffer A raw frame 和 Buffer B running average；BSDF 再加入 `specTrans/ior/absorption`、State、specular refraction、Beer absorption、cubemap 和 first-depth reprojection 接口。 |',
    '',
    '#972 Area lights 应放在点光源与完整 path tracing 之间。它的价值是解释“光源有尺寸后，高光形状为什么变宽、为什么不再只指向光源中心”，而不是宣称它已经解决完整面积光积分。',
  ],
  'interaction-media.external-media-data': [
    '### 纹理作为数据的分层读法',
    '',
    '本章的主线是“纹理不只是颜色贴图”，而是可以承担采样、几何、缓存和数据传输：',
    '',
    '| 用法 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 采样质量 | #226 Texture - Better Filtering、#363 Filtering procedurals | filter、导数、抗锯齿和程序纹理 supersampling；先解决纹理稳定性。 |',
    '| 去重复采样 | #989 Texture Repetition I、#502 Texture Repetition V | 用 cell hash、Voronoi 权重、随机 offset 和 `textureGrad` 打散小纹理平铺，同时保持 mipmap 稳定。 |',
    '| 纹理进入几何 | #988 Raymarched Surface Displacement、#563 Extruded Video Image | 纹理高度或视频亮度直接进入距离函数、挤出高度或命中位置；这已经不是普通颜色贴图。 |',
    '| Cubemap/atlas 体数据 | #296 Copper / Flesh、#867 Geometric Cellular Surfaces、#816 Asteroid Debris | 用 2D face/atlas 打包 3D SDF、体素或预计算距离场，再在 Image pass 查询。 |',
    '| 媒体即信号 | #840 Matrix Rain Shader、#123 oilArt | 视频、音频或图像可作为视觉驱动、数据载体或重建目标。 |',
    '',
    '#989 和 #988 可以连读：前者说明“同一张纹理如何更聪明地采样”，后者说明“纹理值如何影响真实 raymarch 几何”。这两者正好对应材质系统里最常见的两条工程路线。',
  ],
  'sdf-rendering.sdf-csg-materials': [
    '### 组合几何的分层读法',
    '',
    '本章样本很多，建议按“几何复杂度来自哪里”来读：',
    '',
    '| 来源 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 基元与布尔 | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching、#804 RayMarching starting point | 先掌握 sphere/box/capsule/torus、union/subtract/intersect、normal 和 soft shadow。 |',
    '| 程序曲线与管线 | #756 Quadratic Bezier - distance、#984 cables2、#982 Decorated Christmas Spiral | 曲线、线束和路径装饰都需要局部坐标或 arc length；不要把每根线都当作独立模型硬建。 |',
    '| 参数化表面 | #976 Oldschool Tube、#390 Cellular Tiled Tunnel | 隧道/管壁可以先解析求交或参数化，再在表面做 Voronoi、bump、边线和假反射。 |',
    '| 度量和截面变化 | #978 Torus Hive、#523 TextCandy | 把 `length` 换成 hex/polygon norm，或在局部截面做 abs 折叠，能让普通 torus/字形变成硬边装置。 |',
    '| 机械与时间采样 | #980 Pistons with Motion Blur、#368 Whack-A-Mole Pistons | SDF 可以表达机械关节、连杆和活塞；真实 motion blur 要在快门时间内重复渲染几何状态。 |',
    '| 微缩综合场景 | #981 Storm in a teacup、#848 Arlo | 大场景不是堆公式，而是用结构化返回值、材质 ID、半透明分支和叙事对象组织 `map`。 |',
    '',
    '### 91 个条目的人工子路线',
    '',
    '不要按热度把 91 个条目一路读完。先判断每个 shader 的几何问题属于哪一类，再选择代表案例深读：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 最小 sphere tracing 与调试常量 | #293 Ray Marching: Part 1、#804 RayMarching starting point | #693 SDF Tutorial 1 : box & balloon、#672 Ray Marching: Part 2 | 重点是 ray、`MAX_STEPS/MAX_DIST/SURF_DIST`、hit/miss、normal，而不是复杂造型。 |',
    '| 基元词典、CSG 与材质 ID | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching | #482 Ray Marching: Part 6、#461 Raymarching Basic | 主要学习 primitive 函数、union/subtract/intersect、smooth min、`vec2(distance,id)`。 |',
    '| 曲线、路径局部坐标与管线 | #756 Quadratic Bezier - distance、#984 cables2 | #982 Decorated Christmas Spiral、#145 h e e e l i x、#603 Tunnel Cable | 复杂度来自 closest point、arc length、path local coord，而不是硬建每根线。 |',
    '| 2D 图案挤出成 3D relief | #659 Extruded Truchet Pattern、#774 Extruded Bauhaus Truchet Pattern | #866 Abandoned Construction、#104 Warped Extruded Skewed Grid、#342 Truchet Tentacles | 先有稳定 2D SDF pattern，再进入 `opExtrusion`、height、bevel、material。 |',
    '| 重复、折叠、度量替换与细胞空间 | #978 Torus Hive、#390 Cellular Tiled Tunnel | #351 Dual 3D Truchet Tiles、#519 Maze Lattice、#642 Random Subdivision Traversal | 复杂度来自 local space transform、cell id、norm 替换，而不是更多对象。 |',
    '| 有机角色、骨架体块与平滑布尔 | #13 Happy Jumping、#708 Mike | #848 Arlo、#744 Flying Centipede、#825 Rabbit Character、#451 DULL SKULL、#648 Meditation | 关注 ellipsoid/capsule/Bezier tube/segment、material id、简化 shadow SDF。 |',
    '| 植物、分子、微观有机 SDF | #533 Echeveria、#349 Echeveria II | #566 Splitting DNA、#639 Bacterium、#647 Entangled Vines、#870 Crypt Roots | 重点是 phyllotaxis、cell repeat、biology semantics，而不是泛泛的抽象管线。 |',
    '| 非严格 SDF、位移、抗锯齿与时间采样 | #397 Raymarching Antialiasing、#490 Metaballs - Quintic | #909 Page Curl Effect on Ball、#919 Ray Marching Experiment 43、#980 Pistons with Motion Blur | distance 可能只是近似；主题是 step safety、filtering、temporal sampling。 |',
    '| 大型道具、机械装置与场景工程 | #195 ED-209、#367 CyberTruck | #924 Simple Greeble - Split4、#847 Shadering Chameleon、#981 Storm in a teacup | `map` 已经是工程协议，要看模块边界、材质 ID、镜头和渲染预算。 |',
    '',
    '边界判断：如果主要问题是 cell boundary / DDA / quadtree traversal，应转到体素/网格遍历；如果主要问题是折叠递归/分形 DE，应转到空间重复折叠；如果主要问题是风格化构图/角色叙事，SDF 只是实现手段，主分类应跟学习目的走。',
    '',
    '#976、#982、#984 很适合一起读：它们都说明复杂造型往往来自“先建立稳定局部坐标，再在局部域里放细节”。#978 则说明只改距离度量也能显著改变风格。#980 用来单独学习时间维度：同一个 SDF 在快门期间不断变化，才能得到真正的几何运动模糊。',
  ],
  'volume-natural.water-wave-surfaces': [
    '### 水体案例分层读法',
    '',
    '水体 shader 要先分清“看到的是水面、水体内部，还是水主题场景”：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 无限海面高度场 | #1 Seascape、#898 Even faster procedural ocean | 多层波形、heightfield 追踪、法线差分、Fresnel 天空反射和太阳高光。 |',
    '| 海岸/河流场景 | #911 Where the River Goes、#624 Castaway、#589 Malmousque | 地形、水面、泡沫、岸线、反射折射和景深后处理如何组合成可游走自然场景。 |',
    '| 透明/体积水 | #623 Moana Water Shader、#277 OCEAN ELEMENTAL | 折射路径、Beer-Lambert 吸收、体散射、湿沙/泡沫和半透明水体外形。 |',
    '| 水下氛围 | #977 Submerge、#775 Underwater Sun Rays | 重点不是海面几何，而是折射水面、雾化、强光扩散、多级 blur 和水下包裹感。 |',
    '| 微缩水体叙事 | #981 Storm in a teacup、#895 Rough Seas Porthole | 水体只是叙事系统的一部分，要看容器、天气、道具、Sound pass 和镜头如何组织。 |',
    '',
    '#977 Submerge 适合放在水下氛围与后处理交叉处：主水面形体很简化，但多级 `fibonacci_blur()` 和 Sound pass 共同建立沉浸感。#981 Storm in a teacup 则不应当只按“水”学习，它更像微缩场景组织案例。',
  ],
  'volume-natural.cloud-smoke-fog': [
    '### 体积与雾的分层读法',
    '',
    '云雾案例跨度很大，学习时先按“密度从哪里来、光怎么走”区分：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 基础体积积分 | #47 VolumetricIntegration、#468 Cloud raymarching、#633 Single Scattering | 密度、透射率、吸收、单次散射、固定步长与解析近似。 |',
    '| 生产型云/天空 | #770 VOLUMETRIC CLOUD、#662 Production Sky Rendering、#689 Overcast Cloud | 噪声 atlas、分布图、LUT、多 pass 缓存和相机状态。 |',
    '| 大气散射 | #759 Fast Atmosphere、#644 Atmospheric scattering explained | 行星球壳、Rayleigh/Mie、scale height、optical depth 和天空颜色。 |',
    '| 场景内半透明云 | #981 Storm in a teacup | 先用 SDF 外壳定位云，再穿透硬表面分支并做少量内部采样；适合微缩场景。 |',
    '| 短代码雾洞 | #1000 Nox、#970 Phosphor 2 | 基础距离场、多尺度扰动、`1./s` 或距离反比累积、`tanh` tone map；视觉强但物理性弱。 |',
    '| 细线/丝状体积 | #991 Fur Space 3 | 沿 ray 穿过重复细线阈值时累积亮度，不寻找封闭表面。 |',
    '',
    '### 49 个条目的人工子路线',
    '',
    '这章要按“密度从哪里来、光路怎么算、数据是否预缓存”来读，不要只按云/烟/雾题材分类：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 参与介质公式与采样 | #47 VolumetricIntegration、#633 Single Scattering | #807 Equi-Angular Sampling、#658 Volumetric Raymarching Sample、#315 Structured Vol Sampling | 主体是 transmittance、scattering、phase/PDF、步内积分或重要性采样。 |',
    '| 入门密度云与固定步长 raymarch | #468 Cloud raymarching、#551 Volume raycasting | #3 Clouds、#912 Volumetric cloud、#583 Horizon Clouds、#889 Sky001 | `scene/map` 返回 density，不是 SDF distance；先学 view ray、light ray、early-out 和 jitter。 |',
    '| 厚云层、云海与天气 slab | #812 Volumetric Overcast Clouds、#689 Overcast Cloud | #495 Above the clouds、#42 Cloud Ten、#219 Storm、#354 Weather、#612 Postcard | 云被限制在高度层/slab/地平线区间，重点是 coverage、厚度、自阴影和远景稳定性。 |',
    '| 生产型云、噪声 atlas 与体数据缓存 | #770 VOLUMETRIC CLOUD、#662 Production Sky Rendering | #532 STARRY NIGHT、#707 Real time PBR Volumetric Clouds、#87 Volumetric lighting | 使用 buffer/atlas/LUT/cubemap page 缓存噪声、云图、大气或体积光照；#87 是 cubemap density/light page 的前向体积合成边界。 |',
    '| 大气散射与行星天空 | #644 Atmospheric scattering explained、#121 Atmospheric Scattering Sample | #396 Atmosphere system test、#759 Fast Atmosphere、#268 doski canady、#275 The sun, the sky and the clouds | 主体是行星球壳、Rayleigh/Mie、optical depth、太阳角和 aerial perspective。 |',
    '| 随机多次散射与高成本云 | #445 Photoreal Clouds、#807 Equi-Angular Sampling | #315 Structured Vol Sampling、#633 Single Scattering | 重点是概率采样、PDF、progressive accumulation、噪声收敛和能量偏差。 |',
    '| 短代码雾洞与公式密度 | #1000 Nox、#284 Tiny Clouds | #386 Chill Smoke Orb、#62 Ether、#74 Xyptonjtroz、#112 Magnetismic | 靠距离扰动、倒数亮度、短 fBM/sine 和 tone map 成立，物理性弱但视觉骨架强。 |',
    '| 烟柱、喷流、丝状体积和毛发壳 | #651 smoke columns、#164 jetstream | #991 Fur Space 3、#887 Fur Distance Field、#130 STELLAR CLOUDS、#796 hypertexture - trabeculum 2 | 密度沿圆柱、壳层、重复截面或纤维推进，重点是形状约束而非普通云。 |',
    '| SDF/几何控制的体积物体 | #317 Cloudy Shapes、#245 textured ellipsoids | #409 Cloudy spikeball、#243 attic、#658 Volumetric Raymarching Sample | 表面/椭球/SDF 只是密度骨架或截断范围，不能按不透明 SDF 表面读。 |',
    '| 海天、天气和场景综合 | #354 Weather、#268 doski canady | #275 The sun, the sky and the clouds、#612 Postcard、#707 Real time PBR Volumetric Clouds | 云雾与水面、太阳、大气、地平线和调色共同构图，适合学场景整合。 |',
    '',
    '边界判断：如果只沿屏幕方向做 radial blur，应转到后处理；如果只是 2D 云纹理，应转到噪声/风格化；如果重点是天空 LUT，应按生产大气架构读；如果云只是场景里的一个半透明 SDF 分支，应回到大型场景或 SDF 组织。',
    '',
    '#1000 Nox 应作为短代码云雾骨架读：基础空间距离 -> sine/fbm 扰动 -> 亮度累积 -> 动态范围压缩。不要把它和 #770 这种生产型体积云混在一个复杂度层级里。',
  ],
  'procedural-signals.lattice-noise': [
    '### 噪声到视觉语义的分层读法',
    '',
    '噪声本身不是目标。真正要学的是噪声经过哪些变换后变成可识别对象：',
    '',
    '| 变换 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 随机工具 | #22 Hash without Sine、#210 Hash Functions for GPU Rendering | hash 质量、位分布、跨平台稳定性和随机种子设计。 |',
    '| 连续噪声 | #311 1D, 2D & 3D Value Noise、#283 Noise - value - 3D、#431 Noise Lab (3D) | value/perlin/simplex、插值、fBM、ridged 和三维采样。 |',
    '| 域扭曲 | #41 Warping - procedural 2、#117 Warping - procedural 1 | 低频噪声扭曲高频噪声，形成大理石、烟雾、颜料和流体褶皱。 |',
    '| Voronoi/细胞 | #126 Voronoise、#491 Voronoi - basic、#77 Voronoi - distances | feature point、距离权重、细胞边界和连续泛化。 |',
    '| 噪声转图形 | #974 Noise Holes | cutoff 选择岛屿，`floor` 量化深度，HSV 按层配色，偏移采样做纸层阴影。 |',
    '| 无状态粒子 | #987 Just snow | 层编号 + 格子 hash + 时间即时重建雪片，不保存粒子状态。 |',
    '',
    '### 43 个条目的人工子路线',
    '',
    '噪声章节按“信号生成 -> 连续插值 -> 多尺度 -> 坐标扭曲 -> 语义映射”来学，避免把所有 noise 作品混成一类：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| Hash/RNG 质量与诊断 | #22 Hash without Sine、#210 Hash Functions for GPU Rendering | #324 noise distributions、#802 A faster triangle noise | 主体是随机函数、seed、低位质量、分布和跨平台稳定性。 |',
    '| Value/Gradient/Simplex 基础噪声 | #311 1D, 2D & 3D Value Noise、#613 Noise - value - 2D | #283 Noise - value - 3D、#637 Noise - gradient - 2D、#652 3d simplex noise、#885 Noise - simplex - 2D、#431 Noise Lab | 重点是 lattice、floor/fract、插值、梯度点乘、skew simplex 和维度扩展。 |',
    '| fBM、ridged 与材质语义 | #431 Noise Lab、#25 2D Clouds | #974 Noise Holes、#634 Rorschach test、#927 Beautypi、#826 Noise 3D Fly Through | 同一噪声经过 octave、abs/ridge、阈值、量化、调色后变成云、纸层、虹膜或隐式几何。 |',
    '| Domain warp 与嵌套 fBM | #117 Warping - procedural 1、#41 Warping - procedural 2 | #94 Base warp fBM、#403 Warping - procedural 4、#279 Noise animation - Lava、#68 Noise animation - Electric、#286 Noise animation - Flow | 核心是用低频噪声改下一次采样坐标，而不是直接把噪声加到颜色。 |',
    '| Voronoi/Worley 基础与边界距离 | #491 Voronoi - basic、#77 Voronoi - distances | #126 Voronoise、#906 Voronoi - smooth、#808 Voronoi - metrics、#535 Rounded Voronoi Borders | 重点是 feature point、F1/F2、cell id、边界距离、metric 和 smooth-min。 |',
    '| Cellular/tiling/crack 材质 | #671 3D Cellular Tiling、#412 Vorocracks marble | #448 Spherical voronoi、#106 Digital Brain、#681 Blocks、#734 Soap bubbles 2D | Voronoi 输出被进一步转成裂纹、泡泡、cellular surface、wireframe 或材质通道。 |',
    '| 噪声导数、curl 与反馈流线 | #791 Visualizing Curl Noise、#741 Noise Flow Lines | #653 Swirly Thing、#235 Dynamism、#861 Gradient Flow | 对噪声求梯度/curl 或写入反馈状态，看起来像流体但学习入口是向量场。 |',
    '| Tileable 3D 噪声和体积资产 | #453 Tileable Perlin-Worley 3D、#826 Noise 3D Fly Through | #671 3D Cellular Tiling、#431 Noise Lab | 噪声是给体积云、烟、3D 材质或 atlas 使用的中间资产，不是最终画面。 |',
    '| 噪声转图形设计语义 | #974 Noise Holes、#634 Rorschach test | #861 Gradient Flow、#927 Beautypi、#25 2D Clouds、#474 Fractal Tiling | 重点是 cutoff、mirror、polar、量化、mask、层级颜色和阴影如何把噪声变成可识别图案。 |',
    '| 噪声辅助 SDF/空间结构边界 | #441 Quasi Infinite Zoom Voronoi、#826 Noise 3D Fly Through | #671 3D Cellular Tiling、#808 Voronoi - metrics | 噪声/细胞场只是几何、隧道、体积或折叠空间的辅助信号，主分类要看最终学习问题。 |',
    '',
    '边界判断：hash 不是连续噪声；domain warp 必须改变采样坐标；Voronoi cell 边界不是最近点距离；curl noise/feedback 不等于真实流体；tileable 3D noise 是资产层，完整云还需要体积积分和光照。',
    '',
    '#974 Noise Holes 是本章很好的“噪声后处理链”样本：simplex noise 只是原料，真正的视觉来自阈值、重映射、层级量化、配色和偏移阴影。#987 Just snow 则展示 hash 如何替代粒子状态。',
  ],
  'screen-processing.tone-mapping-color-grade': [
    '### 后处理问题分层读法',
    '',
    '后处理要按输入和采样方向分开，不要只按视觉名词分类：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 亮度扩散 | #590 GLOW TUTORIAL、#591 Buffer pass bloom | 高亮阈值、模糊尺度、曝光和 tonemap。 |',
    '| Blur/DOF | #559 Three Pass DOF Example、#729 Blurry Spheres | 用深度或离焦半径控制采样核，理解多 pass 与单 pass 的质量/性能取舍。 |',
    '| 运动模糊 | #427 Motion Blur Visualization、#147 Analytic Motionblur 2D、#980 Pistons with Motion Blur | 2D 解析 blur、屏幕拖影和真实几何时间采样是三种不同层级。#980 是最贵但最可信的一类。 |',
    '| 抖动/色彩 | #449 dithering: Color Banding Removal、#941 oklab - optimized color mix | 色带消除、ordered/blue noise、感知空间混色和 palette/dither。 |',
    '| 屏幕空间光束 | #995 Simpler dither godrays | 从光源到像素做径向采样，累积被遮挡后的 mask；Bayer dither 用来打散低采样条纹。 |',
    '| 复古/屏幕材质 | #333 FixingPixelArt、#884 Gameboy、#666 The Typist | 低分辨率网格、scanline、shadow mask、LCD 子像素和字体散景。 |',
    '',
    '### 46 个条目的人工子路线',
    '',
    '后处理要按输入通道和采样结构读：source color、HDR、depth、velocity、occlusion mask、palette 或显示设备模型决定学习入口。',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 色彩量化、dither 与感知混色 | #449 dithering: Color Banding Removal、#941 oklab - optimized color mix | #302 Palette Dithering Test、#628 Photoshop blends | 重点是量化误差、色彩空间、调色板映射和图层混合，不改变几何。 |',
    '| 解析 glow 与屏幕 bloom | #590 GLOW TUTORIAL、#591 Buffer pass bloom | #618 One Sample Blur、#581 Single-pass gaussian blur、#505 Escape | 区分距离公式直接发光、亮部提取、多尺度 blur、HDR/tonemap 合成。 |',
    '| 通用 blur、mip 与方向场滤波 | #618 One Sample Blur、#710 Gaussian Blur | #581 Single-pass gaussian blur、#206 Noise blur、#267 Anisotropic Blur Image Warp、#862 liquid warp | 核心是采样核、权重、mip/LOD、向量场方向和边界处理。 |',
    '| DOF、bokeh 与离焦半径 | #559 Three Pass DOF Example、#724 Unstable Universe | #729 Blurry Spheres、#933 bokeh blur、#211 Bokeh disc、#381 Bokeh blur、#638 Camera Obsession | 必须有 depth/defocus/focus/aperture 语义；不是整图普通 blur。 |',
    '| 时间采样与解析运动模糊 | #427 Motion Blur Visualization、#147 Analytic Motionblur 2D | #679 Analytical Motionblur 3D、#980 Pistons with Motion Blur、#505 Escape | 学习 shutter interval、coverage、temporal samples 和解析运动体边界。 |',
    '| CRT、像素艺术与显示设备模型 | #333 FixingPixelArt、#832 GM Shaders: CRT | #899 Pixel Art Aesthetics、#666 The Typist、#884 Gameboy | 先分清内容低分辨率、采样网格、scanline、RGB mask、曲面和 gamma。 |',
    '| VCR、glitch 与压缩/信号破坏 | #820 VCR distortion、#860 Video Glitch | #580 Distorted TV、#44 Hex Glitch、#514 mpeg artifacts、#109 Glitch transform | 这是信号层问题：行偏移、同步丢失、色差、块压缩、对象遮罩或局部破坏。 |',
    '| Radial blur、god rays 与屏幕光束 | #995 Simpler dither godrays、#462 Full Scene Radial Blur | #680 Radial Blur、#801 Light rays | 沿屏幕光源到像素方向采样 occlusion/source，不是真实体积散射。 |',
    '| Lens flare、光斑与摄影 artifact | #218 Lens Flare Example、#782 Circle & Polygon Lens Flare | #638 Camera Obsession、#17 The Drive Home | 光斑来自镜头语言：ghost、halo、aperture、starburst、雨滴/散景前景。 |',
    '| 边缘、NPR、视频图像化与局部后处理 | #599 Fast edge detection、#800 watercolor | #513 edge glow、#677 tripney spears、#561 when voxels wed pixels、#435 Playing around shader | 输入通常是 depth、normal、raymarch 步进历史、图像梯度或对象 mask。 |',
    '',
    '边界判断：没有邻域扩散的 glow 不是 bloom；没有 depth/defocus 的 blur 不是景深；screen-space god rays 不是体积散射；CRT 不是 scanline 贴层；glitch/VCR 是信号破坏，不等于显示设备模拟。',
    '',
    '#995 应作为 god rays 的最小屏幕空间近似学习：它不是真实体积散射，而是“光源减遮挡 mask 的径向 blur”。读懂这一点后，再把 `BA()` 换成真实场景 buffer，就能理解 demo 与工程后处理的差别。',
  ],
  'pixel-foundations.sdf-primitives-2d': [
    '### 2D 形状到工具的分层读法',
    '',
    '本章的重点是“稳定地画出可控图形”，从基础 mask 逐步走到动画、图案和调试工具：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 基础 SDF/mask | #78 2d signed distance functions、#227 Smiley Tutorial | 圆、盒、线段、smoothstep、填充/描边和局部坐标。 |',
    '| 曲线与线段 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | 最近点、线宽、端点、虚线、导数抗锯齿和像素单位线条。 |',
    '| 过滤与带限 | #560 Filtered grid、#415 Bandlimited Synthesis 1 | 不同分辨率下线宽和网格如何不闪烁，何时需要解析积分或导数。 |',
    '| 时间/缓动函数 | #790 Smoothsteps、#967 Smoothstep Integral | smoothstep 不只是 mask，也可以理解为速度曲线和位移积分；适合动画节奏、UI 过渡和 motion blur。 |',
    '| 程序图案/VFX | #979 Glowing Offset Triangles、#344 Isoline triangle | 用三角网格、局部 cell、距离边界和 glow 把基础形状变成可动裂缝或能量图案。 |',
    '',
    '### 63 个条目的人工子路线',
    '',
    '这章是零基础进入 shader 的工具箱。不要把所有 2D 图案都当“花纹”，要按它们训练的绘制能力拆开：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| shape mask 与 smoothstep 语法 | #78 2d signed distance functions、#227 Smiley Tutorial | #930 2D SDF Toy、#424 Heart - 2D、#385 Shiny Circle | 重点是局部坐标、距离值、填充/描边/软边，而不是图案复杂度。 |',
    '| 曲线、线段、描边与路径距离 | #511 Bezier - Signed Distance、#730 Glorious Line Algorithm | #216 NEON LOVE、#486 cube wave 3、#552 Waves | 主要问题是最近点、线宽、端点、虚线、路径参数和像素单位线条。 |',
    '| 解析过滤、带限和导数抗锯齿 | #560 Filtered grid、#934 filtered checker | #415 Bandlimited Synthesis 1、#344 Isoline triangle、#429 Smooth Noise Contours、#122 isovalues 3 | 画面看似简单，但主题是 footprint、`fwidth`、解析积分和高频稳定性。 |',
    '| tile、cell id 与规则图案系统 | #173 Hexagons - distance、#657 Straight Flagstone Tiles | #694 Favela、#522 Isometric City 2.5D、#558 Cyberspace data warehouse、#204 Hexagonal Maze Flow | 如果 cell id、局部坐标和边界距离是核心，就按图案系统读，而不是按最终题材读。 |',
    '| 极坐标、log-polar、齿轮与螺旋 | #625 Planetary gears、#442 Ring Twister | #325 Weird Truchet、#487 Jeweled Vortex、#854 Hexagon X5、#400 Segmented spiral whirlpool、#841 Deform - square tunnel | 复杂度来自坐标空间变换，把直线重复变成环、螺旋、隧道或齿形。 |',
    '| 时间函数、Fourier 与运动参数化 | #790 Smoothsteps、#967 Smoothstep Integral | #844 Fourier - interpolation、#153 square wave、#323 Cellular | 学的是函数如何控制速度、路径、周期和相位，不只是画一条曲线。 |',
    '| glow、halo、粒子和轻量 VFX 图形 | #979 Glowing Offset Triangles、#141 Discoteq 2 | #943 smoke rings、#111 Bubbles、#736 Snow、#959 Light Circles | 形状函数负责可读轮廓，亮度衰减、叠层和噪声负责能量感。 |',
    '| 2.5D、UI 和假深度平面组织 | #522 Isometric City 2.5D、#694 Favela | #738 Time Coordinates、#329 Supah frosted glass、#410 Bokeh Paralax、#133 Raymarched Hexagonal Truchet | 仍是 2D 形状，但用排序、层级、透明或浅挤出制造空间错觉。 |',
    '',
    '边界判断：如果重点是 hit test、持久状态或控件交互，应转到 Shader 应用/GUI；如果 2D 图案被挤出成真实 raymarch 几何，应转到 SDF 或空间重复；如果重点是插画构图、色板和叙事，应转到风格化插画；如果图案靠反馈状态演化，应转到模拟/多 Pass。',
    '',
    '#967 适合和 #790 连读：#790 看函数本身，#967 看平滑速度积分后如何变成位移。#979 则是 2D 形状函数进入 VFX 的好例子，它的“机械裂缝”来自三角 cell、内心 wedge 和局部开合，而不是真正 3D 装甲。',
  ],
  'pixel-foundations.layered-composition-npr': [
    '### 风格化案例分层读法',
    '',
    '风格化不是“画面好看”的笼统标签。先判断风格来自哪里：',
    '',
    '| 来源 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 2D 分层插画 | #465 Painting with Code Demo、#48 up in the cloud sea、#72 Cyber Fuji 2020 | 有限形状、色块、前中后景、视差和调色板如何组成完整海报。 |',
    '| 纸雕/手工媒介 | #961 Paper-cut Light Box、#974 Noise Holes | 用层级 mask、量化深度、偏移阴影和材质颗粒制造纸张/灯箱感。 |',
    '| NPR 线稿/笔触 | #169 Hand-drawn Sketch、#926 [SH18] Ink Drawing、#45 notebook drawings | 从 3D 或图像中抽取线条、噪声、笔刷、纸面和描边。 |',
    '| 风格化反射材质 | #990 [twitch] Ink & Silver | 不靠真实 BRDF，而用黑墨 sphere field、银色 cage 和多次反射衰减组织黑银对比。 |',
    "| 屏幕/年代风格 | #957 80's raymarching、#333 FixingPixelArt、#884 Gameboy | CRT、扫描线、固定调色板、低分辨率网格和后处理如何统一视觉语言。 |",
    '',
    '#990 Ink & Silver 应作为 livecoding 风格化材质读，而不是流体模拟。它的墨滴感来自周期 sphere field 和 `smin`，银色来自 cage 约束与反射循环；重点是风格取舍，不是物理准确。',
  ],
  'advanced-production.performance-codegolf': [
    '### 短代码与可读版分层读法',
    '',
    '短代码 shader 的学习目标不是照抄，而是把压缩表达恢复成可迁移结构：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 4K intro 时间轴 | #557 MountainBytes、#645 Fantasy Escape、#184 Then and Before | 少量函数如何复用到多个场景，音乐/时间轴如何驱动镜头和场景切换。 |',
    '| 发光体积短式 | #970 Phosphor 2、#1000 Nox、#792 Aurora | 距离反比累积、短循环扰动、`tanh` tone map 和中心/边缘亮度控制。 |',
    '| 短码能量线 | #419 Glowing Fibers、#531 Rocaille、#161 Dust | 重复空间、细线阈值、glow accumulation 和色散如何在很少代码中成立。 |',
    '| 压缩几何/材质 | #721 Primitive Portrait、#270 in my crawl space、#508 HellCarting | 少量 primitive、固定镜头、雾和遮挡如何隐藏几何简化。 |',
    '| 需要展开重读的样本 | #746 One Way Trip、#869 The vanishing of Ashlar | 自动摘要容易只给大类标签，应回到源码恢复变量语义、循环和时间段。 |',
    '',
    '#970 Phosphor 2 和 #1000 Nox 可以作为一对短代码体积案例：前者偏金色发光体积，后者偏灰白月夜雾洞；共同骨架都是基础距离/扰动、沿 ray 累积亮度、最后用 tone map 压缩高动态范围。学习时先写展开版，再考虑压缩。',
  ],
  'volume-natural.celestial-relativistic': [
    '### 宇宙类视觉分层读法',
    '',
    '宇宙类 shader 很容易被“星云/太空”视觉混在一起，学习时先拆成尺度和密度来源：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 解析行星/大气 | #821 Kepler 256o、#814 Orbital Flights | 球体求交、行星纹理、大气 rim、云层和太阳/月球遮挡。 |',
    '| 预计算行星数据 | #749 Protoplanet、#365 Jupiter and Io | Buffer/cubemap 中缓存球面高度、云层或纹理，再在最终 pass 查询。 |',
    "| 分形星云 | #916 Night's Backbone、#7 Star Nest、#160 Galaxy of Universes | Kaliset/fBM/折叠场如何生成大尺度银河和细密星尘。 |",
    '| 体积丝状空间 | #991 Fur Space 3 | 不是天文星云，而是重复细线场的半透明累积；可迁移到光纤、毛发体积和抽象能量轨迹。 |',
    '| 黑洞/引力视觉 | #240 Kerr Newman Black Hole、#59 Gargantua With HDR Bloom | 光线弯曲、吸积盘、红移、bloom 和渐进后处理。 |',
    '',
    '#991 Fur Space 3 应作为“space-fur/细线体积”学习，不要当成真实星云。它没有封闭表面，靠 ray 穿过重复线芯时的透明亮度累积形成空间深度。',
  ],
  'pixel-foundations.coordinates-time-color': [
    '### 坐标与调色分层读法',
    '',
    '基础章节的目标不是背公式，而是建立“片元坐标 -> 形状/时间 -> 颜色”的最短闭环：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 第一张 shader | #9 Shader Art Coding Introduction、#34 GLSL 2D Tutorials | 归一化坐标、中心化坐标、aspect 修正、时间驱动和颜色输出的最小路径。 |',
    '| 调色函数 | #43 Palettes、#369 Smooth HSV | 余弦调色、HSV/RGB 转换、色相连续性和为什么色板是 shader 风格的骨架。 |',
    '| 颜色混合 | #223 Will it blend | 线性空间、感知空间、普通 mix 和不同插值曲线对画面质感的影响。 |',
    '| 坐标投影 | #951 Sphere mappings、#165 Total Noob | 极坐标、球面映射、屏幕到局部域的变换，以及坐标畸变如何变成图案语言。 |',
    '| 发光渐变 | #233 glow shader test 2、#938 Glossy Gradients | 径向距离、迭代余弦、指数衰减和颜色累积如何形成最小 VFX。 |',
    '',
    '建议先让 #9 跑出可控的 uv/time/color，再用 #43 单独练调色板。#951 不应当只当“贴图技巧”，它是理解从屏幕空间进入物体参数空间的早期桥梁。',
  ],
  'ray-geometry.camera-rays': [
    '### 读代码与可视化调试分层读法',
    '',
    '这一章专门训练“看懂 shader 怎么工作”。读法要把算法过程可视化，而不是只盯最终图：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 交互课程 | #91 Raymarching tutorial、#646 Let\'s Make A Ray Marcher | 用按钮/章节切换把一个 renderer 拆成课程，学习如何按概念逐步打开复杂度。 |',
    '| 步进可视化 | #395 SDF Tracing Visualization | 把 ray step、命中阈值、最短距离和失败路径画出来，训练调试 sphere tracing 的直觉。 |',
    '| 元调试场景 | #152 Raymarching in Raymarching | 把算法过程本身变成可渲染几何，适合理解“看不见的循环状态”如何被外显。 |',
    '| 场可视化 | #711 2D Vector Field Flow | 用线、粒子或颜色把向量场/速度场显示出来，适合调试流体、噪声梯度和运动方向。 |',
    '',
    '这章的练习不是复刻画面，而是给任意复杂 shader 加 debug view：显示 uv、法线、步数、材质 ID、深度、密度或速度。先学会看中间量，后面才容易改 shader。',
  ],
  'ray-geometry.analytic-primitives': [
    '### 解析求交分层读法',
    '',
    '解析求交章节要和 SDF 区分开：这里的重点是直接算命中，而不是靠距离场一步步逼近。',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 基础 ray tracer | #654 Annotated Ray Tracing、#314 Ray Tracing - Primitives | 相机基向量、ray origin/direction、球/平面/盒/圆柱求交和命中排序。 |',
    '| 局部坐标求交 | #755 CoordSys - intersection | 射线进入任意局部二维坐标系，适合贴花、平面工具、局部绘制和参数化对象。 |',
    '| 高阶曲面 | #921 Raytraced Quartic Surface、#918 Swept BSpline Surfaces | 解析多项式、旋转曲面、最近根筛选和数值稳定性。 |',
    '| 软件光栅/网格 | #391 Rasterizer - Object、#824 Stop Motion Fox | 当几何不是隐式体时，shader 也能内嵌顶点、三角形和动画 buffer。 |',
    '| 抗锯齿投影 | #629 Sphere - projection、#536 Sphere - antialias | 解析覆盖率、投影轮廓和像素大小如何影响边缘质量。 |',
    '',
    '学习顺序建议是 #654 -> #314 -> #755，再进入高阶曲面。解析求交的优势是稳定和精确，但扩展到复杂布尔或有机形体时通常不如 SDF 灵活。',
  ],
  'sdf-rendering.sdf-repetition-instancing': [
    '### 折叠与分形分层读法',
    '',
    '这章的核心不是“奇怪形状”，而是空间变换如何重复使用同一小段几何或距离估计：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 规则重复 | #750 Menger Sponge | cell repeat、abs fold、scale fold、距离估计和可读的分形骨架。 |',
    '| 真实分形距离估计 | #846 Mandelbulb - derivative、#565 Julia - Quaternion 3 | 迭代轨迹、导数/逃逸半径、法线估计、路径追踪累积和时间重投影。 |',
    '| 拓扑/递归空间 | #564 Alexander horned sphere zoom、#567 Escher gallery | 递归缩放、Droste 变换、图像/几何嵌套和固定镜头错觉。 |',
    '| Portal/非欧空间 | #438 Portal 1 | 坐标被门或窗口重映射后，场景连续性由变换规则维护。 |',
    '| 硬表面折叠 | #915 HardSurface Sphere、#698 Polyhedral Gears | 分形/折叠不只做自然有机，也可以生成面板、齿轮和机械拓扑。 |',
    '',
    '### 92 个条目的人工子路线',
    '',
    '这一章样本很多，不能只按热度顺序读。建议把 92 个条目拆成下面 8 条线，每条线先读最小案例，再读标准案例，最后看视觉风格或工程包装的变体：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 基础坐标重复与发光隧道 | #28 fractal pyramid、#53 Octagrams | #873 Flying into digital tunnel、#718 HexaGold 2 | 核心是 `mod/fract`、局部 cell、距离倒数或 march 内 glow，不需要真正分形导数。 |',
    '| Menger / box fold 可读分形 SDF | #750 Menger Sponge、#196 Menger Journey | #669 Menger Sponge Variation、#778 The cubitree | 有明确层级迭代、孔洞/盒体规则、layer/material 返回值，适合作为分形 SDF 入门主线。 |',
    '| Mandelbrot / Mandelbulb / Julia 真实 DE | #411 Mandelbrot - distance、#709 Mandelbrot - smooth | #178 mandelbulb_、#846 Mandelbulb - derivative、#565 Julia - Quaternion 3、#875 Kleinian Seahorse | 距离来自迭代与导数传播，重点是逃逸半径、derivative、orbit trap 和保守步进。 |',
    '| KIFS / orbit trap / 体积发光 | #241 Simplicity、#79 Phantom Star for CineShader | #614 Larval、#80 Remnant X、#695 Rhodium Fractalscape、#795 kali-traps d | 折叠核不一定给严格表面；orbit trap、closest ratio、密度累积和 bloom 往往比命中点更重要。 |',
    '| 反射群、圆反演与非欧平铺 | #576 Tilings、#605 Poincare Disc Animation | #664 Hyperbolic Poincare Weave、#446 Hyperbolic Group Limit Set | 重复来自 Coxeter 反射、Poincare 圆反演或基本域，不是普通二维 tile 贴图。 |',
    '| 球面/多面体基本域与硬表面 | #64 Geodesic tiling、#525 Spherical polyhedra | #915 HardSurface Sphere、#698 Polyhedral Gears、#506 Shaderdough | 先折到 icosahedron/dodecahedron 基本域，再在局部面上生成面板、齿轮、孔洞或发光线。 |',
    '| Droste、Portal 与递归拓扑空间 | #438 Portal 1、#567 Escher gallery | #564 Alexander horned sphere zoom、#713 Fractal Explorer | 重点是递归坐标、子空间进入/退出、screen-space Droste 或交互式递归状态，而不是普通重复。 |',
    '| 有机/自然化折叠 | #66 Taste of Noise 7、#191 fractal trees gif | #674 Root Sanctum、#939 Mycorrhizae、#655 Radiolarian #3 | 折叠公式服务植物、菌丝、放射虫或有机洞穴，阅读时要区分形体语义和纯抽象分形。 |',
    '',
    '边界判断：Hilbert 曲线、L-system、Truchet、Mandelbrot 2D 图案可以放在这章学习空间算法，但读法不同于 3D raymarch 分形；如果主要问题是抗锯齿、图案排版或 UI 教学，主分类应优先服从学习目的，而不是看到“迭代/重复”就塞进分形。',
    '',
    '读这章时先把每次迭代前后的坐标画出来。很多案例的“空间视差感”来自重复域和相机运动共同作用，不是普通 2D parallax。',
  ],
  'ray-geometry.heightfield-intersection': [
    '### 高度场追踪分层读法',
    '',
    '高度场是介于解析几何和 SDF 之间的实用路线：几何通常写成 `y = h(x,z)`，难点是如何稳定找到交点。',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 最小高度场 | #540 sin_wave | 用简单函数建立高度、切片和法线，先理解单值表面限制。 |',
    '| 自然地形衔接 | #830 Terrian、#512 Elevated | 从函数可视化进入真实地形：先读 height-field 求交、水面排序，再读 L/M/H 高度预算、相机路径和 motion blur。 |',
    '| 三角网格遍历 | #737 Triangulated Heightfield Trick、#743 Triangulated Heightfield Trick 2 | 第一版用方格对角线三角讲 `tr2()` 和单采样顶点滚动，第二版用等边三角网格讲坐标定位、mirror 更新和 barycentric 边线。 |',
    '| 预计算高度 | #248 Precalculated Voronoi Heightmap | 先在 buffer 中生成复杂 heightmap，再在最终 pass 中追踪和着色。 |',
    '| 抽象地表 | #343 Abstract Plane | tile、随机高度、局部法线和低成本材质如何组成可飞行地表。 |',
    '',
    '高度场适合海面、地形、沙丘和地板浮雕；它不适合多层悬垂结构。遇到洞穴、树枝、桥梁或封闭物体时，应转向 SDF、体素或解析网格。',
  ],
  'sdf-rendering.raymarch-visibility': [
    '### 光照可信度分层读法',
    '',
    '这章不是“加一盏灯”，而是学习表面方向、遮蔽和采样如何让几何读得出来：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 法线与遮蔽基础 | #823 Sphere - occlusion、#888 Cheap curvature | 解析 AO、SDF 曲率、法线差分和如何把几何凹凸转成明暗层次。 |',
    '| Soft shadow | #263 Soft Shadow Variation、#799 Analytic Direct Lighting | 阴影 ray、距离比率、半影宽度和解析 2D 光照的对照。 |',
    '| Monte Carlo 入门 | #310 Basic Montecarlo、#426 GLSL smallpt、Simple path tracer | 随机采样、路径累积、噪声和渐进收敛；Basic Montecarlo 负责讲每帧一条路径、alpha 样本数和 `rgb/a` progressive mean，GLSL smallpt 负责讲 Cornell sphere scene、DIFF/SPEC/REFR 分支和 Fresnel 抽样，Simple path tracer 负责讲单帧多样本、左右分屏和 next-event estimation 降噪动机。 |',
    '| 屏幕/场传播 GI | #198 Screen Space Horizon GI、#220 Radiance Cascades 3D、#423 Light Propagation Volume | 从局部遮蔽走向多反弹近似，理解 screen-space horizon、surface probe cascade 和 voxel SH propagation 的边界。 |',
    '| 随机路径追踪 | #250 Path traced GI、#475 stochastic path tracer v1 | 多 buffer 累积、材质采样和稳定收敛问题；Path traced GI 要特别看 world-hit reprojection、previous hit buffer 和 GI-only history。 |',
    '',
    '初学者先从 #263 的 soft shadow 参数开始调，再读 #823 的解析遮蔽。路径追踪案例用来解释极限方向，不要一开始就把所有光照问题都搬到 Monte Carlo。',
  ],
  'lighting-materials.thickness-sss': [
    '### 半透明与 SSS 分层读法',
    '',
    '半透明材质要先区分“看穿表面”“光在内部走了一段”和“只是柔化高光/背光”的不同层级：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 材质测试 | #900 subsurface lighting model、#877 Wax | 厚度近似、背光、散射颜色、粗糙高光和假 SSS 的可控参数。 |',
    '| 专项器官材质 | #627 Realistic Eye | 角膜、虹膜、湿润高光、折射层和多层材质如何服务一个具体对象。 |',
    '| 有机完整场景 | #15 Snail、#615 BabyToy | 黏液、皮肤、软组织、薄膜和环境光共同塑造微距有机质感。 |',
    '| 黏液/凝胶 | #51 Goo、#635 Alien cocoons | SDF 形体、吸收色、内部亮度和边缘 Fresnel 的组合。 |',
    '| 体数据/预计算透射 | #737 Isosurface with SSS | 把 128^3 density 和 light penetration 缓存成 cubemap page，等值面命中后查询透射光，再和反射、高光、屏幕 blur 合成半透明材质。 |',
    '| 透明晶格 | #752 Transparent Lattice、#422 Subsurface lattice | 半透明也可以是结构体，重点是体积路径、重复格架和内部散射近似。 |',
    '',
    '#15 Snail 的价值在“材质服务场景”：壳、身体、黏液和微距光照一起成立。读它时不要只抽 SSS 公式，也要看相机、景深和湿润高光。',
  ],
  'volume-natural.terrain-landscape': [
    '### 地形自然场景分层读法',
    '',
    '地形类 shader 要分清高度函数、侵蚀细节、植被/水体、天空大气和镜头组织五件事：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 基础山地 | #18 Elevated、#922 Terrian | fBM 高度、法线差分、雾、天空和相机飞行的基本组合。 |',
    '| 基础高度场案例家族 | #540 sin_wave -> #830 Terrian -> #512 Elevated -> #7 Sphere FBM Terrain | 先用 `heightAtPos/world/march` 建最小高度场，再读 log-bisection 水面排序、三档高度预算和 true SDF terrain 边界。 |',
    '| 侵蚀与可编辑地貌 | #623 Eroded Terrain Noise -> #815 Advanced Terrain Erosion Filter -> #653 Mouse-Paint Eroded Mountains | 先学导数驱动沟壑，再学 packed erosion filter，最后学鼠标 raw heightmap 如何进入侵蚀解释层和最终渲染。 |',
    '| 大型自然场景管线 | #612 Postcard -> #486 Himalayas -> #712 Swiss Alps | 先用单 pass 云/山/水组合学风景层次，再读资源缓存、地形/云重投影和人形尺度参照，最后学 4x4 Bayer 分帧与 TXAA clamp。 |',
    '| SDF 地貌与近景植被 | #389 Dry Rocky Gorge -> #239 grass field with blades -> #7 Sphere FBM Terrain | 先学 `path(z)` 路径空间峡谷，再学草叶 SDF、terrain guard、repeat 邻域和 TAA 稳定，最后用球体 SDF fBm 划清 true SDF terrain 边界。 |',
    '| SDF 场景扩展与路径通道 | #923 Woods -> #993 Desert Passage -> #692 Desert Passage II | 从材质参数打包的森林 SDF，到 `path(z)` 同步的 gyroid/cellular 洞穴，再到 cubemap 函数缓存的昂贵表面预计算。 |',
    '| 交互地貌 | #653 Mouse-Paint Eroded Mountains | 用户输入如何改变 raw heightmap，侵蚀解释层和 Image 渲染层如何解耦。 |',
    '',
    '自然场景的难点常常不是单个 noise，而是尺度管理：近景要有法线/细节，远景要有剪影/雾，天空和地形颜色要互相统一。',
  ],
  'volume-natural.fire-plasma-combustion': [
    '### 火焰与能量分层读法',
    '',
    '火焰、极光、雷电和爆炸都可以看成“场 + 累积 + 调色”的不同组合：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 2D 火焰 | #97 Fires | 噪声、y 方向衰减、颜色 ramp 和形状扰动的最小火焰模型。 |',
    '| 体积火/太阳 | #176 Sun surface、#271 Flames | 体积 raymarch、密度扰动、发光累积和高动态范围压缩。 |',
    '| 雷电/极光 | #538 LIGHTNING、#24 Auroras | 折线路径、噪声场、视线积分和大气色彩。 |',
    '| 爆炸/重返大气 | #971 Anatomy of an explosion、#904 Re-entry | 球壳、冲击波、烟尘、温度色和速度感。 |',
    '| 反馈火焰 | #420 Fire!Fire! | buffer 中保存热量/速度/残影，火焰从单帧函数变成状态系统。 |',
    '| 完整能量场景 | #181 Campfire at night、#331 Lightsaber Duel | 能量体本身、环境照明、角色/道具和镜头叙事一起组织。 |',
    '',
    '读能量类案例时要问：它是真的体积密度、屏幕空间 glow，还是距离场附近的亮度累积。三者视觉相似，但改法和成本完全不同。',
    '',
    '### 40 个条目的人工子路线',
    '',
    '本章按“屏幕中存的是什么、ray/feedback 如何使用它”分类，而不是按火、太阳、电、爆炸这些视觉名字分类：',
    '',
    '| 子路线 | 先读 | 再读 | 代码判断标准 |',
    '|---|---|---|---|',
    "| 二维火舌与强度场 | #97 Fires、#14 Flame | #330 Ball Of Fire、#768 Flame in the wind、#384 301's Fire Shader - Remix 3、#69 Sparks drifting | 单 Image pass 或局部二维场；y 向衰减、噪声位移、mask/极坐标与颜色 ramp 直接决定火形，没有状态纹理或三维密度积分。 |",
    '| 火星、爆点与 VFX 素材 | #437 Sparks from fire、#876 Bim Boom Bam | #503 Rainbow Laser Beam、#719 Electric Eel Universe | 主体是 2D cell、曲线、sprite/atlas 感的发光元素；学习可控发射、glow 核心/外晕与多尺度分层，而不是体积介质。 |',
    '| 体积火焰、烟尘与爆炸 | #181 Campfire at night、#271 Flames | #46 Volumetric explosion、#57 Hell、#882 Promethean、#971 Anatomy of an explosion、#864 pyroclastic explosion、#904 Re-entry | 沿 view ray 对密度、透射率和发光累积；差异在 SDF 是否约束密度、是否有环境实体、爆炸是径向包围体还是尾迹。 |',
    '| 太阳、等离子球与球内密度 | #176 Sun surface、#61 Main Sequence Star | #361 electron、#21 Plasma Globe、#136 Hot Shower | 画面围绕球/环/行星核组织；重点是极坐标、球壳/内部密度、黑体/能量色与音频或公式驱动，不等于普通火焰。 |',
    '| 闪电、电弧与体积线 | #538 LIGHTNING、#632 Electro | #579 AI not included、#90 Demo - Volumetric Lines、#517 Plasma Waves | 主体是到曲线/capsule 的距离或屏幕曲线 mask；读 progress、端点、噪声扭曲、近核/远晕与事件时序，必要时再看体积云承接。 |',
    '| 极光、flare 与远景光幕 | #24 Auroras、#450 Flaring |  | 极光是低 alpha 的长距离薄层累计，flare 是屏幕/径向信号；两者都可发光，却没有厚云的遮挡模型或火焰的局部包围体。 |',
    '| SDF 能量道具与场景叙事 | #331 Lightsaber Duel、#299 Chain Spell | #601 Blue Red Shiny 2、#231 Alien Core、#394 Torus_Thingy_8 | SDF/Capsule/Torus 等几何先建立可命中形体，再在表面附近或 march 中加 emissive/glow；能量效果服务角色、道具或空间镜头。 |',
    '| 公式密度、隧道与短式 glow | #288 3D Fire [340]、#798 Disco Sun Vortex | #433 Topologica | 主要是公式迭代、距离倒数或短循环累加；应拆开坐标变换、累积量和 tone map，不能把视觉强度误当成完整物理体积。 |',
    '| 反馈火焰与可控场更新 | #420 Fire!Fire!、#266 Combustible Voronoi |  | Buffer 存 force、source、热度或演化场，下一帧再回采/平滑/衰减；先画 pass 图，再决定它是工程近似、反应式效果还是纯时间噪声。 |',
    '',
    '边界判断：`Campfire at night` 是 SDF 场景与参与介质共 march，`Fire!Fire!` 是 force-field feedback，`LIGHTNING` 是事件型曲线 SDF 加雷云局部光，`Auroras` 是无状态的薄层远景光幕。四者都发光，但其数据、空间关系和可改写入口完全不同。',
  ],
  'state-simulation.multipass-feedback': [
    '### 多 Pass 与反馈分层读法',
    '',
    '多 pass 章节必须先画 pass 图。先确认每个 buffer 存什么，再看最终画面如何消费这些状态：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 算法工具 pass | #683 Jump Flooding | 用多轮 buffer 传播距离/最近点，理解算法 pass 不一定直接画最终画面。 |',
    '| 反馈视觉 | #562 Sinking、#827 Neuron proximitors | 上一帧纹理、衰减、注入和扰动如何制造残影、流动或神经网络感。 |',
    '| 光照传播 | #198 Screen Space Horizon GI、#421 Radiance Cascades、#220 Radiance Cascades 3D、#423 Light Propagation Volume | screen-space horizon、2D cascade、3D surface probe 和体素光照如何被缓存、更新和查询；Screen Space Horizon GI 要看 G-buffer、bitmask 与 temporal denoise，3D Radiance Cascades 要看 surface atlas、hit distance 和 visibility-weighted merge，LPV 要看 geometry volume、albedo volume 和 RGB SH radiance 三段 buffer。 |',
    '| 昂贵场预计算 | #692 Desert Passage II、#518 Fractal Explorer Multi-res. | 把复杂距离、分形或表面函数提前放进 buffer/cubemap，最终 pass 降成本。 |',
    '| 路径追踪降噪 | #404 LEGO Denoising、#942 Reservoir sampling | 采样历史、重投影、储层/滤波和画面稳定性的工程取舍。 |',
    '',
    '一个多 pass shader 的学习记录应该写清楚：pass 名称、分辨率、输入输出、初始化条件、是否读取上一帧、哪些像素是状态、哪些像素只是颜色。',
  ],
  'state-simulation.fluid-pressure-vorticity': [
    '### 模拟系统分层读法',
    '',
    '模拟章节要按“状态变量是什么”来读，而不是按最终画面像水、烟还是生态系统来读：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 波动方程 | #304 Wave Propagation Effect | 高度/速度 buffer、邻域采样、阻尼和边界条件。 |',
    '| 二维流体 | #682 Interactive Fluid Simulation、#215 Multistep Fluid Simulation | velocity、pressure、divergence、advection、projection 和多步 pass。 |',
    '| SPH/粒子液体 | #917 3D Water Box、#621 Anisotropic surface reconstruct | 粒子状态打包、邻域搜索、各向异性表面重建和最终水体着色。 |',
    '| 生态/反应系统 | #722 Biological Particles、#925 Humanity | 多物种状态、局部规则、反馈和宏观图案如何从简单更新产生。 |',
    '| 元胞历史 | #923 Towers of Life | 把 Game of Life 的时间历史堆成三维结构，学习状态可视化。 |',
    '| 地貌/水文 | #771 Mountains & Lakes | 地形、水位、沉积或流向状态如何服务自然场景。 |',
    '',
    '### 60 个条目的人工子路线',
    '',
    '这一章不能按“像不像水/烟/生命”来读。先问状态变量和更新规则，再看 Image pass 如何包装视觉：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 单标量波场与反馈入门 | #304 Wave Propagation Effect、#769 Gravitational waves | #945 Drippy Room、#670 Bloody、#958 Dynamical Flame | 纹理主要存高度/位移/单标量，更新靠邻域、阻尼、注入和上一帧。 |',
    '| 反应扩散与标量场图案 | #414 Reaction Diffusion - 2 Pass、#684 Raymarched reaction-diffusion | #805 Lattice Reaction、#11 expansive reaction-diffusion、#777 Vein Melter | 状态是浓度/blur/梯度/位移，重点是 settle、参数敏感性和显示层材质化。 |',
    "| 旋度回采与视觉流体材质 | #33 spilled、#67 molten bismuth | #383 single pass CFD、#108 Suture Fluid、#964 Viscous Fingering vs Dual Vortex、#60 Chimera's Breath | 看起来像流体，但通常没有完整压力投影；核心是多尺度旋度、self-advection 和法线/反射显示。 |",
    '| 速度-压力-密度流体管线 | #682 Interactive Fluid Simulation、#767 Fluid solver | #215 Multistep Fluid Simulation、#675 FFT Fluid、#192 Lattice Boltzmann、#26 Multiscale MIP Fluid | 状态包含 velocity、pressure/divergence、density/ink；学习 advection、projection、solver pass 和负例。 |',
    '| 粒子、agent 与状态纹理内存 | #151 Sinuous、#156 Synaptic | #190 Interactive Shoal of fish、#336 Sand Rain、#493 maze worms、#573 Magic Particles、#379 Crowdy waves 2 | 每个 texel 或固定行列是一个 agent/particle；重点是位置、速度、生命周期、冲突和显示。 |',
    '| 守恒粒子输运与 SPH 液体 | #35 Paint streams、#786 Everflow | #787 My virtual slime molds、#917 3D Water Box、#621 Anisotropic surface reconstruct | 状态需要 encode/decode、reintegration、density/pressure/force 或表面重建，不能按普通粒子特效读。 |',
    "| 网格水文、气候与地球系统 | #771 Mountains & Lakes、#232 Global Wind Circulation | #925 Humanity、#753 Everything's A Caustic | 核心是地形/水深/outflow、压力风场、CO2/生态等多场状态，最终水面或地球只是显示层。 |",
    '| 元胞自动机、生命与离散历史 | #923 Towers of Life、#458 SmoothLife(L) | #99 Rock-Paper-Scissor-4D、#722 Biological Particles、#742 Lava blaster | 状态是 cell/history/species/nearest-site，而不是连续流体；要读更新规则、tick 和长期演化。 |',
    '| 刚体、布料和通用 GPGPU 物理 | #360 2D Cloth、#140 curtain and ball | #740 Squishy balls、#347 physics engine、#855 The Chaos Factory、#463 Lover | buffer 被当成结构化内存；重点是对象槽、约束、碰撞、迭代求解和渲染分离。 |',
    '| 3D 体素/体积状态模拟 | #717 Volumetric 3D fluid、#65 Dry ice 2 | #548 Satin Flow、#585 Waving particle surface | 状态映射到 cubemap/2D atlas 或体积场，Image pass 用 raymarch/体积渲染解释密度。 |',
    '',
    '边界判断：如果没有上一帧状态，只是噪声随时间变化，应转到噪声/体积/风格化；如果只有水面 Fresnel 和折射，不等于水体模拟；如果是游戏对象状态或 UI 控件，应转到 Shader 应用/引擎运行时；如果核心是 3D 体积积分而非状态更新，应转到云雾体积。',
    '',
    '读模拟 shader 时先列状态纹理通道：RGBA 分别存什么、每帧怎么更新、哪里注入外力、哪里做边界处理。最终渲染通常只是把状态翻译成颜色或几何。',
  ],
  'sdf-rendering.modular-sdf-scenes': [
    '### 完整场景组织分层读法',
    '',
    '大型作品不是把很多函数堆一起，而是有清晰的模块边界、预算分配和镜头叙事：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 自然大场景 | #6 Rainforest、#811 Space Glider 2020 VR | 地形、植被、雾、天空、路径和后处理如何在一个镜头里分层。 |',
    '| SDF 角色/微距 | #595 Elephant、#155 Ladybug、#830 Wonderland | 角色/道具拆模块、材质 ID、包围体裁剪和局部细节。 |',
    '| 城市/车辆 | #619 Shuto Highway 83、#992 Mach 1 | 程序道路、建筑重复、速度线、音画节奏和镜头路径。 |',
    '| 非欧/传送空间 | #871 Non-Euclidean world | face traversal、portal transform、空间重映射和可理解性。 |',
    '| 人物/插画工程 | #498 Ishigami Kouko | 大量手工程序形体如何由层级、遮罩、材质和固定构图维持可读性。 |',
    '| 行星级场景 | #63 Planet Shadertoy | 多尺度地形、大气、云层、轨道镜头和曝光控制。 |',
    '',
    '### 47 个条目的人工子路线',
    '',
    '大型场景不要先按题材读。先找复杂度来源：状态时间轴、空间索引、语义对象、材质协议、镜头路径、portal 拓扑还是 pass 后期：',
    '',
    '| 子路线 | 先读 | 再读 | 判断标准 |',
    '|---|---|---|---|',
    '| 场景状态、时间轴与 pass 工程 | #992 Mach 1、#256 Turn n Burn | #257 Homeward、#95 Meta CRT、#83 Enscape Cube | 画面、相机、声音、后期或 TAA 由同一份状态/时间轴驱动。 |',
    '| 自然大场景、路径与远景代理 | #6 Rainforest、#726 ValleyRace | #119 English Lane、#230 Abstract Terrain Objects、#101 Tree in the wind、#496 Imposter Syndrome | 重点是高度场、路径骨架、远景代理、天气/雾和重投影稳定性。 |',
    '| 城市、道路与 grid traversal | #619 Shuto Highway 83、#500 Venice | #85 Skyline、#596 Infinite City、#852 Glow City、#878 Morning city、#865 Rainy London、#208 Tokyo | 城市规模来自 grid/Voronoi/DDA/建筑索引，而不是在全局 SDF 里硬塞所有楼。 |',
    '| SDF 角色、生物与局部材质 | #595 Elephant、#155 Ladybug | #498 Ishigami Kouko、#883 Eve Arrives、#665 On the salt lake、#545 M-O、#524 The Popular Shader | 重点是解剖模块、局部 UV、材质 ID、遮挡层和镜头取舍。 |',
    '| Diorama、建筑和语义对象集合 | #830 Wonderland、#436 Green Field Diorama | #115 Greek Temple、#678 Piano、#673 Matroshka、#332 Columns and Lights | 多对象场景要看 `map -> id -> shade` 协议、对象函数和 bounding/bitmask 裁剪。 |',
    "| 飞行、行星、太空与大尺度环境 | #811 Space Glider 2020 VR、#63 Planet Shadertoy | #879 Space Race、#128 Orbital Megastructure、#960 I've seen | 重点是状态结构、尺度切换、大气/地形缓存、座舱或路径飞行控制。 |",
    '| Portal、非欧拓扑与空间连接 | #871 Non-Euclidean world、#830 Wonderland | #128 Orbital Megastructure、#63 Planet Shadertoy | 如果空间通过 face graph、portal plane 或坐标跳转连接，应先画拓扑图。 |',
    "| 室内、走廊、工业与重复模块 | #358 Alien corridor、#537 Industrial Complex | #332 Columns and Lights、#960 I've seen、#115 Greek Temple、#327 Morning Commute | 复杂度来自重复模块、局部灯光、材质 bump、雾和构图，不是物体数量本身。 |",
    '| 固定镜头叙事与 painted-to-camera | #327 Morning Commute、#353 Surfer Boy | #19 Tribute - Journey!、#182 Red Crash、#29 Selfie Girl | 如果只服务某个镜头，应重点读层级、遮挡、姿态和摄影线索，而不是任意视角泛化。 |',
    '| 材质 ID、调试层与可改写协议 | #436 Green Field Diorama、#678 Piano | #230 Abstract Terrain Objects、#545 M-O、#673 Matroshka、#757 Alien Space Jockey | 适合抽象成可迁移模板：distance + material/object id + local info + shade dispatch。 |',
    '',
    '边界判断：如果主问题是单个角色建模，转到 SDF/角色；如果主问题是城市 grid traversal，和体素/网格遍历交叉读；如果主问题是时间轴短片，转到固定镜头/CineShader；如果只是风格化构图而非可游走场景，应转到风格化插画。',
    '',
    '读完整作品时要写一张“模块表”：相机、几何、材质、光照、体积、后期、输入/状态。然后再看作者如何用材质 ID、包围体和 pass 拆分控制复杂度。',
  ],
  'advanced-production.complete-demo-integration': [
    '### 复刻与 Demoscene 工程分层读法',
    '',
    '复刻和 demoscene 案例的学习价值在“限制内重建系统”，不是只看它像不像原作：',
    '',
    '| 类型 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 经典游戏空间 | #144 Quake Introduction、#375 E1M1 - Hangar、#52 Mario World 1-1 | 关卡结构、碰撞/相机、贴图替代、像素风约束和固定资产的程序化重建。 |',
    '| 复古驾驶/飞行 | #280 Speed Drive 80、#471 Oblivion | 时间轴、道路/隧道重复、后处理、音乐节拍和镜头推进。 |',
    '| Intro 复刻 | #534 Unreal Intro、#699 Brainfiller | 原作镜头语言、路径追踪/体积/音频合成和多段落结构。 |',
    '| 模拟器/Loader | #593 SHTOY128、#526 Terminator | 字符屏、压缩图像、FM 音乐、低分辨率输出和平台风格重现。 |',
    '| 电影场景 | #631 Fight Club End Scene | 场景识别度来自构图、调色、运动和关键元素，而不一定来自完整几何。 |',
    '',
    '复刻案例适合做“拆解练习”：先列原作必须保留的视觉信号，再看 shader 用哪些低成本近似替代模型、贴图、动画和音频资产。',
  ],
};

const topicScores: Record<string, ScoreSignal[]> = {
  'shader-fundamentals': [
    score('foundation.coordinates-color', 16, '基础 shader topic'),
    score('foundation.shaping-2d', 6, '基础形状 topic'),
  ],
  'raymarching-sdf': [
    score('geometry.sdf-primitives-composition', 16, 'Raymarching/SDF topic'),
    score('geometry.ray-setup-intersections', 4, '三维射线 topic'),
  ],
  'procedural-noise': [
    score('foundation.hash-random-noise', 18, '程序噪声 topic'),
  ],
  'fractal-folding': [
    score('geometry.space-repetition-folding', 18, '分形/折叠 topic'),
  ],
  'volumetric-clouds': [
    score('natural.clouds-fog-volume', 18, '体积云雾 topic'),
    score('natural.fire-energy', 4, '发光介质邻近 topic'),
  ],
  'water-terrain-nature': [
    score('natural.terrain-landscape', 10, '自然场景 topic'),
    score('natural.water-ocean', 8, '水体/地形 topic'),
  ],
  'lighting-materials': [
    score('material.normals-shadows-ao', 10, '光照材质 topic'),
    score('material.reflection-refraction-fresnel', 6, '光学材质 topic'),
  ],
  'path-tracing': [
    score('material.pbr-brdf', 5, '真实感渲染 topic'),
    score('composition.large-scene-organization', 6, '路径追踪工程 topic'),
  ],
  postprocessing: [
    score('material.postprocess-color', 12, '后处理 topic'),
  ],
  'multi-pass-feedback': [
    score('systems.multipass-feedback', 10, '多 pass/反馈 topic'),
  ],
  'simulation-fluid': [
    score('systems.simulation-fluid-particles', 10, '模拟/流体 topic'),
  ],
  'patterns-geometry': [
    score('foundation.shaping-2d', 8, '图案几何 topic'),
    score('geometry.space-repetition-folding', 8, '重复几何 topic'),
  ],
  'space-energy': [
    score('natural.space-planet-nebula', 12, '宇宙能量 topic'),
    score('natural.fire-energy', 8, '能量效果 topic'),
  ],
  'audio-sound': [
    score('systems.audio-interaction', 8, '音频 topic'),
  ],
  'interaction-game-ui': [
    score('systems.audio-interaction', 4, '交互 topic'),
    score('systems.shader-app-game-ui', 7, 'UI/游戏 topic'),
  ],
  'texture-media': [
    score('systems.texture-media', 4, '纹理/媒体 topic'),
  ],
  'optimization-code-golf': [
    score('composition.performance-codegolf', 18, '性能/短代码 topic'),
  ],
  'visual-composition': [
    score('composition.style-illustration', 8, '构图风格 topic'),
    score('composition.large-scene-organization', 6, '完整作品 topic'),
  ],
};

const textSignals: Array<[RegExp, ScoreSignal[]]> = [
  [/教程|tutorial|introduction|lesson|howto|reference|函数库|图鉴|入门/i, [score('foundation.reading-debugging', 20, '文本说明是教程/参考')]],
  [/palette|调色|颜色序列|配色|color palette|余弦调色/i, [score('foundation.coordinates-color', 30, '文本强调调色/颜色函数')]],
  [/2D SDF|二维 SDF|sdCircle|sdBox|形状函数|shape function|mask|海报|poster|图标/i, [score('foundation.shaping-2d', 22, '文本强调 2D/形状')]],
  [/hash|随机|noise|噪声|fbm|domain warp|domain warping|域扭曲|噪声驱动噪声|程序纹理|voronoi/i, [score('foundation.hash-random-noise', 18, '文本强调噪声/随机')]],
  [/高度场|height.?field|terrain|地形|山|沙漠|荒原|森林|植被/i, [score('natural.terrain-landscape', 12, '文本强调地形自然')]],
  [/海面|海浪|水体|雨滴|水珠|ocean|sea|water|droplet/i, [score('natural.water-ocean', 14, '文本强调水体')]],
  [/云|雾|烟|体积|volume|volumetric|density|scattering/i, [score('natural.clouds-fog-volume', 14, '文本强调体积云雾')]],
  [/火焰|闪电|极光|等离子|激光|energy|plasma|aurora|fire|flame|lightning/i, [score('natural.fire-energy', 14, '文本强调发光能量')]],
  [/星云|星空|行星|黑洞|宇宙|nebula|planet|space|galaxy/i, [score('natural.space-planet-nebula', 14, '文本强调宇宙')]],
  [/玻璃|折射|反射|Fresnel|透明|crystal|glass|refraction|reflection/i, [score('material.reflection-refraction-fresnel', 14, '文本强调光学透明')]],
  [/PBR|BRDF|GGX|roughness|metallic|Cook-Torrance/i, [score('material.pbr-brdf', 18, '文本强调 PBR/BRDF')]],
  [/皮肤|次表面|SSS|半透明|蜗牛|有机|subsurface|transluc/i, [score('material.transparency-sss', 16, '文本强调半透明/SSS')]],
  [/bloom|景深|DOF|模糊|motion blur|CRT|glitch|tonemap|色调映射|后处理/i, [score('material.postprocess-color', 14, '文本强调后处理')]],
  [/buffer|多 pass|反馈|上一帧|时间累积|reproject|iFrame/i, [score('systems.multipass-feedback', 16, '文本强调多 pass/反馈')]],
  [/流体模拟|fluid solver|CFD|反馈式流体|保守流体|粒子|反应扩散|元胞|advection|velocity field|pressure|vorticity|particle buffer|状态打包/i, [score('systems.simulation-fluid-particles', 18, '文本强调模拟系统')]],
  [/音乐响应|音频驱动|FFT|Sound pass|mainSound|鼠标注入|键盘纹理|交互状态|interactive state|iMouse|keyboard/i, [score('systems.audio-interaction', 14, '文本强调音频/交互')]],
  [/大型|完整|复杂|场景|角色|工程|组织|材质 ID|camera path|镜头/i, [score('composition.large-scene-organization', 10, '文本强调完整场景组织')]],
  [/风格化|插画|笔触|水彩|素描|卡通|NPR|poster|海报|synthwave|复古|stylized/i, [score('composition.style-illustration', 22, '文本强调风格化')]],
  [/短代码|code.?golf|压缩|demoscene|性能|fast|cheap|低成本/i, [score('composition.performance-codegolf', 14, '文本强调性能/短代码')]],
  [/复刻|致敬|remake|tribute|game|GUI|UI|界面|课件/i, [score('systems.shader-app-game-ui', 12, '文本强调应用/UI/复刻')]],
];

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

function hasActiveMusicInput(record: KnowledgeRecord, text: string): boolean {
  if (!hasMusicLikeInput(record.input_types ?? {})) return false;
  return !audioInputMarkedMetadataOnly(text);
}

function hasActiveAudioInput(record: KnowledgeRecord, text: string): boolean {
  if ((record.pass_types?.sound ?? 0) > 0) return true;
  return hasActiveMusicInput(record, text);
}

async function main(): Promise<void> {
  const [taxonomy, records, overrides, mechanismMap, learningPathMap] = await Promise.all([
    readJson<LearningTaxonomy>(taxonomyPath),
    readJson<KnowledgeRecord[]>(shaderIndexPath),
    readJson<LearningOverrideFile>(overridesPath).catch(() => ({
      schema_version: 1,
      reviewed_until_sequence: 0,
      entries: [],
    })),
    readJson<MechanismMapFile>(mechanismMapPath),
    readJson<LearningPathMapFile>(learningPathMapPath),
  ]);

  const chapterByPath = flattenChapters(taxonomy);
  const stageByChapter = buildStageByChapter(taxonomy);
  const overrideById = new Map(overrides.entries.map((entry): [string, LearningOverride] => [entry.id, entry]));
  const knowledgeById = new Map(records.map((record): [string, KnowledgeRecord] => [record.id, record]));
  const mechanismById = new Map(mechanismMap.records.map((record): [string, MechanismRecord] => [record.id, record]));
  const pathById = new Map(learningPathMap.records.map((record): [string, LearningPathRecord] => [record.id, record]));

  const learningRecords = records.map((record) => {
    const path = pathById.get(record.id);
    if (!path) throw new Error(`technical learning path missing: ${record.id}`);
    const classified = buildLearningRecord(record, overrideById.get(record.id), path, chapterByPath, stageByChapter);
    const mechanism = mechanismById.get(record.id);
    if (!mechanism) throw new Error(`mechanism classification missing: ${record.id}`);
    return {
      ...classified,
      learning_order: path.learning_order,
      primary_mechanism: mechanism.primary_mechanism,
      primary_mechanism_title: mechanism.primary_mechanism_title,
      primary_mechanism_group: mechanism.primary_mechanism_group,
      primary_mechanism_group_title: mechanism.primary_mechanism_group_title,
      primary_mechanism_order: mechanism.primary_mechanism_order,
      secondary_mechanisms: mechanism.secondary_mechanisms,
      secondary_mechanism_titles: mechanism.secondary_mechanism_titles,
      mechanism_confidence: mechanism.confidence,
      public_logic_refs: mechanism.public_logic_refs,
      representations: mechanism.representations,
      queries: mechanism.queries,
      state_models: mechanism.state_models,
      shading_models: mechanism.shading_models,
      stability_methods: mechanism.stability_methods,
      engine_targets: mechanism.engine_targets,
    };
  });
  learningRecords.sort((a, b) => a.learning_order - b.learning_order);

  const learningMap: LearningMapFile = {
    schema_version: 2,
    generated_at: new Date().toISOString(),
    taxonomy_source: 'curation/02-知识系统/learning-path-taxonomy-v2.json',
    override_source: 'curation/02-知识系统/learning-overrides.json',
    shader_index_source: 'curation/02-知识系统/机器索引/shader-index.json',
    mechanism_taxonomy_source: 'curation/02-知识系统/mechanism-taxonomy-v1.json',
    mechanism_map_source: 'curation/02-知识系统/机器索引/shader-mechanism-map.json',
    path_map_source: 'curation/02-知识系统/机器索引/shader-learning-path-map.json',
    path_override_source: learningPathMap.override_source,
    total: learningRecords.length,
    reviewed_count: learningRecords.filter((record) => record.review_status === 'manual_deep_read').length,
    reviewed_until_sequence: overrides.reviewed_until_sequence ?? 0,
    records: learningRecords,
    stages: renderStageStats(taxonomy, learningRecords),
  };

  await writeJson(outJsonPath, learningMap);
  await writeText(outJsonlPath, `${learningRecords.map((record) => JSON.stringify(record)).join('\n')}\n`);
  const bookFiles = renderBookFiles(taxonomy, learningMap);
  const teachingFiles = renderTeachingManualFiles(taxonomy, learningMap, knowledgeById);
  await pruneGeneratedCurriculumFiles(taxonomy, bookFiles, teachingFiles);
  for (const file of bookFiles) {
    await writeText(resolve(repoRoot, file.path), file.content);
  }
  for (const file of teachingFiles) {
    await writeText(resolve(repoRoot, file.path), file.content);
  }
  await writeJson(outTeachingManifestPath, buildTeachingManualManifest(taxonomy, learningMap, teachingFiles, knowledgeById));
  await writeText(outProgressPath, renderProgress(taxonomy, learningMap));

  console.log(`[learning:build] classified=${learningRecords.length} reviewed=${learningMap.reviewed_count}`);
  console.log(`[learning:build] wrote ${repoRelative(outJsonPath)}`);
  console.log(`[learning:build] wrote ${repoRelative(outBookPath)}`);
  console.log(`[learning:build] wrote ${repoRelative(outTeachingManifestPath)}`);
  console.log(`[learning:build] wrote ${repoRelative(outProgressPath)}`);
}

function buildLearningRecord(
  record: KnowledgeRecord,
  legacyReview: LearningOverride | undefined,
  path: LearningPathRecord,
  chapterByPath: Map<string, TaxonomyChapter>,
  stageByChapter: Map<string, TaxonomyStage>,
): LearningRecord {
  const chapter = chapterByPath.get(path.primary_chapter);
  const stage = stageByChapter.get(path.primary_chapter);
  if (!chapter || !stage) throw new Error(`invalid technical chapter path: ${path.primary_chapter}`);
  const summary = firstNonEmpty(record.rewritten_summary, record.visual_summary, record.code_understanding);
  const prerequisiteTitles = path.prerequisites.map((chapterPath) => chapterByPath.get(chapterPath)?.title ?? chapterPath);

  return {
    schema_version: 2,
    sequence: record.sequence,
    learning_order: path.learning_order,
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle ?? '',
    author: record.author,
    source_url: record.source_url,
    document_path: record.document_path,
    likes: record.likes,
    topics: record.topics ?? [],
    primary_chapter: path.primary_chapter,
    primary_chapter_title: path.primary_chapter_title,
    primary_stage: path.primary_stage,
    primary_stage_title: path.primary_stage_title,
    secondary_chapters: path.secondary_chapters,
    secondary_chapter_titles: path.secondary_chapter_titles,
    primary_mechanism: 'complete-scene',
    primary_mechanism_title: '完整场景与异构模块组织',
    primary_mechanism_group: 'application-engineering',
    primary_mechanism_group_title: '输入、应用与工程组织',
    primary_mechanism_order: 604,
    secondary_mechanisms: [],
    secondary_mechanism_titles: [],
    mechanism_confidence: 0,
    public_logic_refs: [],
    representations: [],
    queries: [],
    state_models: [],
    shading_models: [],
    stability_methods: [],
    engine_targets: [],
    difficulty: path.difficulty,
    role: path.role,
    priority: path.priority,
    why_learn: compact(summary, 180),
    key_takeaways: takeawaysFor(record, chapter, path.secondary_chapter_titles),
    prerequisite_chapters: path.prerequisites,
    prerequisites: prerequisiteTitles,
    practice_prompts: chapterPractice(chapter).slice(0, 3),
    classification_confidence: path.classification_confidence,
    classification_basis: path.classification_basis,
    path_review_status: path.review_status,
    source_profile: path.source_profile,
    complexity: path.complexity,
    preview_capability: record.preview_capability,
    review_status: legacyReview?.review_status ?? 'auto_from_deep_analysis',
    evidence: {
      score_signals: path.evidence.slice(0, 16).map((item) => ({
        chapter: item.chapter,
        score: item.score,
        reason: `${item.kind}: ${item.reason}`,
      })),
      manual_reasons: unique([...(legacyReview?.reasons ?? []), path.classification_basis]),
      summary_excerpt: compact(summary, 360),
    },
  };
}

function classifyRecord(
  record: KnowledgeRecord,
  override: LearningOverride | undefined,
  chapterByPath: Map<string, TaxonomyChapter>,
  stageByChapter: Map<string, TaxonomyStage>,
): Omit<LearningRecord, 'prerequisite_chapters' | 'classification_confidence' | 'classification_basis' | 'path_review_status' | 'source_profile' | 'complexity'> {
  const scoreMap = new Map<string, { score: number; signals: ScoreSignal[] }>();
  const add = (signal: ScoreSignal) => {
    if (!chapterByPath.has(signal.chapter)) return;
    const item = scoreMap.get(signal.chapter) ?? { score: 0, signals: [] };
    item.score += signal.score;
    item.signals.push(signal);
    scoreMap.set(signal.chapter, item);
  };

  for (const topic of record.topics ?? []) {
    for (const signal of topicScores[topic] ?? []) add(signal);
  }

  const text = [
    record.name,
    record.zh_subtitle,
    record.rewritten_summary,
    record.visual_summary,
    record.code_understanding,
    ...(record.reusable_tips ?? []),
    ...(record.limitations ?? []),
    record.second_pass_review ?? '',
    ...(record.shadertoy_tags ?? []),
  ].join(' ');
  const audioInputActive = hasActiveAudioInput(record, text);
  const musicInputActive = hasActiveMusicInput(record, text);
  for (const [pattern, signals] of textSignals) {
    if (pattern.test(text)) for (const signal of signals) add(signal);
  }

  for (const inputType of Object.keys(record.input_types ?? {})) {
    if (['music', 'musicstream'].includes(inputType) && !musicInputActive) continue;
    if (['music', 'musicstream', 'mic', 'keyboard', 'webcam'].includes(inputType)) add(score('systems.audio-interaction', 6, `输入类型 ${inputType}`));
    if (['texture', 'cubemap', 'video', 'volume'].includes(inputType)) add(score('systems.texture-media', 4, `输入类型 ${inputType}`));
  }

  const passCount = Object.values(record.pass_types ?? {}).reduce((sum, value) => sum + value, 0);
  if (passCount > 1) add(score('systems.multipass-feedback', 3 + Math.min(4, passCount), `pass 数量 ${passCount}`));

  const ranked = [...scoreMap.entries()].sort((a, b) => b[1].score - a[1].score || a[0].localeCompare(b[0]));
  const autoPrimary = ranked[0]?.[0] ?? 'foundation.reading-debugging';
  const autoSecondary = ranked
    .slice(1)
    .filter(([, item]) => item.score >= 12)
    .slice(0, 5)
    .map(([chapter]) => chapter);

  const primary = override?.primary_chapter ?? autoPrimary;
  const secondary = unique([...(override?.secondary_chapters ?? autoSecondary)].filter((chapter) => chapter !== primary && chapterByPath.has(chapter))).slice(0, 6);
  const chapter = chapterByPath.get(primary) ?? chapterByPath.get('foundation.reading-debugging');
  const stage = stageByChapter.get(primary) ?? stageByChapter.get('foundation.reading-debugging');
  if (!chapter || !stage) throw new Error(`invalid chapter path: ${primary}`);

  const difficulty = override?.difficulty ?? inferDifficulty(record, primary, passCount);
  const role = override?.role ?? inferRole(record, primary, difficulty);
  const priority = override?.priority ?? inferPriority(record, role, difficulty, ranked[0]?.[1].score ?? 0);
  const signals = ranked.flatMap(([, item]) => item.signals).slice(0, 12);
  const summary = firstNonEmpty(record.rewritten_summary, record.visual_summary, record.code_understanding);

  return {
    schema_version: 2,
    sequence: record.sequence,
    learning_order: record.sequence,
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle ?? '',
    author: record.author,
    source_url: record.source_url,
    document_path: record.document_path,
    likes: record.likes,
    topics: record.topics ?? [],
    primary_chapter: primary,
    primary_chapter_title: chapter.title,
    primary_stage: stage.id,
    primary_stage_title: stage.title,
    secondary_chapters: secondary,
    secondary_chapter_titles: secondary.map((path) => chapterByPath.get(path)?.title ?? path),
    primary_mechanism: 'complete-scene',
    primary_mechanism_title: '完整场景与异构模块组织',
    primary_mechanism_group: 'application-engineering',
    primary_mechanism_group_title: '输入、应用与工程组织',
    primary_mechanism_order: 604,
    secondary_mechanisms: [],
    secondary_mechanism_titles: [],
    mechanism_confidence: 0,
    public_logic_refs: [],
    representations: [],
    queries: [],
    state_models: [],
    shading_models: [],
    stability_methods: [],
    engine_targets: [],
    difficulty,
    role,
    priority,
    why_learn: compact(summary, 180),
    key_takeaways: takeawaysFor(record, chapter, secondary.map((path) => chapterByPath.get(path)?.title ?? path)),
    prerequisites: prerequisitesFor(primary),
    practice_prompts: chapterPractice(chapter).slice(0, 3),
    preview_capability: record.preview_capability,
    review_status: override?.review_status ?? 'auto_from_deep_analysis',
    evidence: {
      score_signals: signals,
      manual_reasons: override?.reasons ?? [],
      summary_excerpt: compact(summary, 360),
    },
  };
}

function inferDifficulty(record: KnowledgeRecord, primary: string, passCount: number): number {
  let level = 2;
  if (record.topics?.includes('raymarching-sdf')) level += 1;
  if (record.topics?.includes('fractal-folding') || record.topics?.includes('volumetric-clouds')) level += 1;
  if (record.topics?.includes('multi-pass-feedback') || record.topics?.includes('simulation-fluid')) level += 1;
  if (record.topics?.includes('path-tracing')) level += 1;
  if (passCount > 1) level += 1;
  if (primary.startsWith('foundation.')) level -= 1;
  if (/tutorial|introduction|basic|hash/i.test(`${record.name} ${record.zh_subtitle}`)) level -= 1;
  return clamp(level, 1, 5);
}

function inferRole(record: KnowledgeRecord, primary: string, difficulty: number): LearningRole {
  const text = `${record.name} ${record.zh_subtitle} ${record.rewritten_summary}`.toLowerCase();
  if (/tutorial|introduction|lesson|howto|basic|reference|hash functions|glsl 2d/.test(text)) return text.includes('reference') || text.includes('hash') ? 'reference' : 'tutorial';
  if (difficulty >= 5 || primary === 'composition.large-scene-organization') return 'capstone';
  if (difficulty >= 4) return 'advanced';
  if (primary.startsWith('composition.')) return 'case-study';
  return 'core';
}

function inferPriority(record: KnowledgeRecord, role: LearningRole, difficulty: number, scoreValue: number): number {
  const likes = Math.min(30, Math.log10(Math.max(1, record.likes ?? 0) + 1) * 9);
  const roleBoost: Record<LearningRole, number> = {
    tutorial: 24,
    reference: 22,
    core: 18,
    'case-study': 14,
    advanced: 12,
    capstone: 16,
  };
  const previewBoost = record.preview_capability === 'complete' ? 6 : 0;
  const deepBoost = isReviewedKnowledgeRecord(record) ? 6 : 0;
  const difficultyPenalty = Math.max(0, difficulty - 3) * 2;
  return Math.round(clamp(32 + likes + roleBoost[role] + previewBoost + deepBoost + Math.min(10, scoreValue / 8) - difficultyPenalty, 1, 100));
}

function takeawaysFor(record: KnowledgeRecord, chapter: TaxonomyChapter, secondaryChapterTitles: string[]): string[] {
  const tips = (record.reusable_tips ?? []).filter(Boolean).slice(0, 4);
  if (tips.length >= 3) return tips;
  const additions = [
    `${chapter.title}：${chapter.goal}`,
    ...secondaryChapterTitles.slice(0, 2),
  ];
  return unique([...tips, ...additions]).slice(0, 4);
}

function chapterConcepts(chapter: TaxonomyChapter): string[] {
  if (chapter.concepts && chapter.concepts.length > 0) return chapter.concepts;
  return [chapter.title, chapter.goal];
}

function chapterPractice(chapter: TaxonomyChapter): string[] {
  if (chapter.practice && chapter.practice.length > 0) return chapter.practice;
  return [
    `在源码中定位“${chapter.title}”对应的核心函数、输入和输出。`,
    '保留主算法，删去场景装饰与调色，做一个最小可运行版本。',
    '只改变一个关键参数，比较稳定性、性能和视觉结果。',
  ];
}

function prerequisitesFor(chapterPath: string): string[] {
  const stage = chapterPath.split('.')[0];
  if (stage === 'foundation') return ['会打开 ShaderToy 代码', '理解 fragment shader 每像素执行'];
  if (stage === 'geometry') return ['坐标归一化', '基础向量运算', 'mask/距离函数'];
  if (stage === 'material') return ['相机射线', '命中点与法线', '基础光照'];
  if (stage === 'natural') return ['噪声/fBM', '基础 raymarch', '反射/散射概念'];
  if (stage === 'systems') return ['纹理采样', 'Buffer pass', '上一帧反馈'];
  return ['能读懂主要函数边界', '能定位相机、几何、材质和后处理模块'];
}

interface BookFile {
  path: string;
  content: string;
}

function renderBookFiles(taxonomy: LearningTaxonomy, map: LearningMapFile): BookFile[] {
  const byChapter = groupBy(map.records, (record) => record.primary_chapter);
  const reviewed = map.records.filter((record) => record.review_status === 'manual_deep_read');
  const files: BookFile[] = [];
  const indexLines: string[] = [
    '# Shadertoy 1000 Shader 学习地图与教学书',
    '',
    `生成时间：${map.generated_at}`,
    '',
    '这份书按源码中的主导算法和深读报告中的关键算法组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排技术前置和学习顺序，辅助章节用于交叉索引。',
    '',
    '## 使用方法',
    '',
    '1. 先按阶段阅读：片元与二维构造 -> 程序信号 -> 射线与 SDF -> 光照体积 -> 屏幕处理 -> 状态模拟 -> 高级积分与完整作品。',
    '2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。',
    '3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。',
    '4. 分类以本地 GLSL 源码、深读报告的简介/关键算法/效果形成和逐篇复核共同判定；人工覆盖只处理边界案例。',
    '',
    '## 全书状态',
    '',
    `- Shader 总数：${map.total}`,
    `- 人工阅读校正：${map.reviewed_count}`,
    `- 已人工读到序号：${map.reviewed_until_sequence}`,
    `- 学习阶段：${taxonomy.stages.length}`,
    `- 学习章节：${taxonomy.stages.reduce((sum, stage) => sum + stage.chapters.length, 0)}`,
    '',
    '## 学习路线总览',
    '',
  ];

  for (const stage of taxonomy.stages) {
    const stat = map.stages.find((item) => item.id === stage.id);
    indexLines.push(`### ${stage.order}. ${stage.title}`, '', stage.goal, '', `本阶段样本：${stat?.count ?? 0}，人工校正：${stat?.reviewed_count ?? 0}`, '');
    indexLines.push('| 章节 | 样本数 | 目标 |');
    indexLines.push('|---|---:|---|');
    for (const chapter of stage.chapters) {
      const count = byChapter.get(`${stage.id}.${chapter.id}`)?.length ?? 0;
      indexLines.push(`| ${chapter.title} | ${count} | ${chapter.goal.replace(/\|/g, '/')} |`);
    }
    indexLines.push('');
  }

  indexLines.push('## 分卷目录', '');
  indexLines.push('| 分卷 | 样本数 | 内容 |');
  indexLines.push('|---|---:|---|');
  for (const stage of taxonomy.stages) {
    const stat = map.stages.find((item) => item.id === stage.id);
    indexLines.push(`| [第 ${stage.order} 卷：${stage.title}](学习书分卷/${bookVolumeFileName(stage)}) | ${stat?.count ?? 0} | ${stage.goal.replace(/\|/g, '/')} |`);
  }
  indexLines.push(`| [附录 A：全部 Shader 按原始热度序号排列](学习书分卷/附录-全量Shader索引.md) | ${map.total} | 全量索引，适合按原始热门顺序查找。 |`);
  indexLines.push('');

  indexLines.push('## 深度教学手册', '');
  indexLines.push('轻量分卷用于快速浏览；真正的学习与拆解入口在 [深度教学手册](深度教学手册/说明.md)。');
  indexLines.push(`这套手册按 ${taxonomy.stages.reduce((sum, stage) => sum + stage.chapters.length, 0)} 个学习章节拆分，每章包含技术分布、同类 shader 合并阅读、案例做法拆解、独特亮点和对照阅读。`);
  indexLines.push('');

  indexLines.push('## 人工阅读校正样本', '');
  indexLines.push(renderCompactRecordTable(reviewed.sort((a, b) => a.sequence - b.sequence), 60, 1), '');

  files.push({
    path: repoRelative(outBookPath),
    content: indexLines.join('\n'),
  });

  for (const stage of taxonomy.stages) {
    const lines: string[] = [
      `# ${stage.order}. ${stage.title}`,
      '',
      `[返回总目录](../Shader学习书.md)`,
      '',
      stage.goal,
      '',
    ];
    for (let index = 0; index < stage.chapters.length; index += 1) {
      const chapter = stage.chapters[index];
      const chapterPath = `${stage.id}.${chapter.id}`;
      const records = [...(byChapter.get(chapterPath) ?? [])].sort((a, b) => b.priority - a.priority || a.difficulty - b.difficulty || a.sequence - b.sequence);
      lines.push(`## ${stage.order}.${index + 1} ${chapter.title}`, '', chapter.goal, '');
      lines.push('### 要掌握的概念', '');
      lines.push(...chapterConcepts(chapter).map((concept) => `- ${concept}`), '');
      lines.push('### 练习目标', '');
      lines.push(...chapterPractice(chapter).map((item) => `- ${item}`), '');
      lines.push('### 读法', '');
      lines.push(readingAdviceFor(chapterPath), '');
      lines.push('### 核心阅读顺序', '');
      lines.push(renderDetailedRecordTable(records.slice(0, 18), 2), '');
      lines.push('### 本章完整索引', '');
      lines.push(renderCompactRecordTable(records, 1000, 2), '');
    }
    files.push({
      path: repoRelative(resolve(outBookDir, bookVolumeFileName(stage))),
      content: lines.join('\n'),
    });
  }

  const appendixLines = [
    '# 附录 A：全部 Shader 按原始热度序号排列',
    '',
    '[返回总目录](../Shader学习书.md)',
    '',
    renderCompactRecordTable([...map.records].sort((a, b) => a.sequence - b.sequence), 1000, 2),
    '',
  ];
  files.push({
    path: repoRelative(resolve(outBookDir, '附录-全量Shader索引.md')),
    content: appendixLines.join('\n'),
  });

  return files;
}

interface ChapterRef {
  stage: TaxonomyStage;
  chapter: TaxonomyChapter;
  chapterPath: string;
  chapterIndex: number;
}

function renderTeachingManualFiles(
  taxonomy: LearningTaxonomy,
  map: LearningMapFile,
  knowledgeById: Map<string, KnowledgeRecord>,
): BookFile[] {
  const byChapter = groupBy(map.records, (record) => record.primary_chapter);
  const chapterRefs = flattenChapterRefs(taxonomy);
  const files: BookFile[] = [];

  const indexLines = [
    '# Shadertoy 1000 深度教学手册',
    '',
    `生成时间：${map.generated_at}`,
    '',
    '这套手册面向“真的学会怎么写和怎么改 shader”，不是简单列表。它把 1000 个 shader 放进学习路线，同时在每个章节里合并技术相近的案例，指出每个 shader 的做法、亮点、边界和适合对照阅读的对象。',
    '',
    '## 阅读顺序',
    '',
    '0. 如果没有 fragment shader / GLSL 基础，先读 [GLSL 零基础前置课](00-GLSL零基础/说明.md)。',
    '1. 再读 [技术分布总览](00-技术分布总览.md)，建立全局地图。',
    '2. 再看 [整理质量与二次审计路线](01-整理质量与审计路线.md)，了解初次深读覆盖、预览缺口和复杂技术的后续复核重点。',
    '3. 进入对应学习阶段，按章节看“导学路线”和“技术簇与合并阅读”。',
    '4. 每个 shader 先看“做法拆解”和“独特亮点”，再打开深读原文和 GLSL 源码。',
    '5. 做练习时不要孤立看一个 shader，要顺着“对照阅读”比较同类实现。',
    '',
    '## GLSL / Shadertoy 快速前置',
    '',
    '这篇手写速读材料不从 1000 个 shader 自动生成。它面向已有渲染基础、但需要快速熟悉 GLSL / Shadertoy 入口约定的读者，集中说明 fragment shader 数据流、坐标、mask、输入通道、多 pass 和调试读法。',
    '',
    '| 内容 | 手册 |',
    '|---|---|',
    '| GLSL / Shadertoy 快速前置 | [打开](00-GLSL零基础/说明.md) |',
    '',
    '## 推荐学习路径',
    '',
    '| 目标 | 推荐顺序 | 读法 |',
    '|---|---|---|',
    '| 零基础写出第一批 shader | [GLSL 前置课](00-GLSL零基础/说明.md) -> [坐标与调色](01-基础语言/01-坐标时间与调色.md) -> [2D 形状](01-基础语言/02-二维形状Mask与抗锯齿.md) -> [噪声](01-基础语言/03-Hash随机噪声与fBM.md) -> [读代码调试](01-基础语言/04-读代码与调试.md) | 先理解每个像素如何算颜色，再做最小复刻；每次只改一个参数维度：坐标、颜色、时间、mask 或噪声。 |',
    '| 学 SDF / raymarching | [解析求交](02-程序几何/01-相机射线与解析求交.md) -> [SDF 基元](02-程序几何/02-SDF基元组合与Raymarching.md) -> [空间折叠](02-程序几何/03-空间重复折叠与分形.md) -> [体素遍历](02-程序几何/05-体素与网格遍历.md) | 先区分解析命中、距离步进、cell traversal 三种求交思想，再看材质和雾。 |',
    '| 学自然现象 | [高度场](02-程序几何/04-高度场追踪.md) -> [水体](04-自然与能量现象/01-水体与海面.md) -> [地形](04-自然与能量现象/02-地形与自然场景.md) -> [体积云雾](04-自然与能量现象/03-云雾烟与体积积分.md) -> [火焰能量](04-自然与能量现象/04-火焰极光与能量线.md) | 把自然效果拆成几何场、噪声场、光照/散射和后处理，不按题材孤立背代码。 |',
    '| 学材质和真实感 | [法线阴影 AO](03-材质与后处理/01-法线阴影与AO.md) -> [反射折射 Fresnel](03-材质与后处理/02-反射折射与Fresnel.md) -> [PBR/BRDF](03-材质与后处理/03-PBR与BRDF.md) -> [半透明 SSS](03-材质与后处理/04-透明次表面与有机材质.md) -> [后处理](03-材质与后处理/05-后处理色彩与镜头.md) | 先让几何读得出来，再进入光路、材质响应和屏幕空间修饰。 |',
    '| 学状态系统 | [多 Pass 反馈](05-状态系统/01-多Pass反馈与时间累积.md) -> [模拟系统](05-状态系统/02-流体粒子与模拟.md) -> [音频交互](05-状态系统/03-音频交互与输入.md) -> [纹理媒体](05-状态系统/04-纹理媒体与外部资源.md) -> [UI/游戏/文字](05-状态系统/05-Shader应用游戏与文字系统.md) | 画 pass 图，标出每个 buffer 的状态含义，再读 Image pass 如何消费状态。 |',
    '| 学完整作品和改写 | [风格化](06-完整作品/01-风格化插画与非真实感.md) -> [大型场景组织](06-完整作品/02-大型场景组织.md) -> [性能/短代码](06-完整作品/03-性能压缩与Demoscene.md) -> [复刻/Demoscene](06-完整作品/04-复刻致敬与完整Demo.md) | 先拆模块、材质 ID、镜头和预算，再决定要复刻、替换还是改写。 |',
    '',
    '## 技术簇规范',
    '',
    '技术簇是介于章节和单个 shader 之间的学习层，用来合并比较相似案例，说明先读哪个、差异在哪里、常见误解是什么、前端应该展示哪些中间量。',
    '',
    '已落盘技术簇：',
    '',
    '| 主题 | 技术簇 |',
    '|---|---|',
    '| 2D 形状、Mask、描边与抗锯齿 | [打开](技术簇/二维形状Mask与抗锯齿.md) |',
    '| 水体与海面 | [打开](技术簇/水体与海面.md) |',
    '| SDF 基元、布尔组合与 Raymarching | [打开](技术簇/SDF构型与组合.md) |',
    '| 空间重复、镜像折叠与分形距离估计 | [打开](技术簇/空间重复折叠.md) |',
    '| 体素、DDA、网格遍历与离散空间 | [打开](技术簇/体素与网格遍历.md) |',
    '| 反射、折射、Fresnel 与透明材质 | [打开](技术簇/反射折射与透明材质.md) |',
    '| PBR、BRDF、面积光与路径采样 | [打开](技术簇/PBR与BRDF.md) |',
    '| Bloom、景深、运动模糊与风格化后期 | [打开](技术簇/后处理与色彩.md) |',
    '| 复古媒体管线、像素调色与 CRT/VHS 显示 | [打开](技术簇/复古媒体管线.md) |',
    '| 音频、鼠标、键盘与交互 | [打开](技术簇/音频与交互.md) |',
    '| 输入通道、事件边沿与状态调试 | [打开](技术簇/输入状态与控制.md) |',
    '| 多 Pass、反馈 Buffer 与时间累积 | [打开](技术簇/多Pass反馈.md) |',
    '| 纹理、Cubemap、视频、Volume 与外部媒体 | [打开](技术簇/纹理与媒体采样.md) |',
    '| 媒体输入依赖、资源语义与本地预览诊断 | [打开](技术簇/媒体依赖管线.md) |',
    '| 流体、粒子、反应扩散与元胞自动机 | [打开](技术簇/模拟流体与粒子.md) |',
    '| Shader 内应用、小游戏、GUI 与文字系统 | [打开](技术簇/Shader应用游戏与UI.md) |',
    '| Shader 内引擎工程、状态纹理与运行时架构 | [打开](技术簇/Shader引擎运行时.md) |',
    '| 风格化插画、海报、笔触与非真实感渲染 | [打开](技术簇/风格化插画.md) |',
    '| 大型场景组织、材质 ID、模块化与镜头 | [打开](技术簇/大型场景组织.md) |',
    '| CineShader、固定镜头与时间轴短片 | [打开](技术簇/镜头线索与固定视角.md) |',
    '| 性能、压缩表达、Code Golf 与 Demoscene 技巧 | [打开](技术簇/性能与短代码.md) |',
    '| 短码展开训练、变量还原与可读改写 | [打开](技术簇/短代码扩展训练.md) |',
    '| 公式意象、密度积分与短码飞行隧道 | [打开](技术簇/公式密度与隧道.md) |',
    '| 复刻、致敬、完整 demo 与工程案例 | [打开](技术簇/复刻与Demoscene.md) |',
    '| Hash、噪声、fBM 与域扭曲 | [打开](技术簇/噪声fBM与域扭曲.md) |',
    '| 云、雾、烟与体积积分 | [打开](技术簇/云雾与体积渲染.md) |',
    '| 火焰、极光、闪电与能量线 | [打开](技术簇/火焰极光与能量线.md) |',
    '| 地形、高度场与自然场景 | [打开](技术簇/地形与高度场.md) |',
    '| 程序星空、行星与宇宙背景 | [打开](技术簇/太空天体背景.md) |',
    '',
    '## 分阶段目录',
    '',
  ];

  for (const stage of taxonomy.stages) {
    const stageStat = map.stages.find((item) => item.id === stage.id);
    indexLines.push(`### ${stage.order}. ${stage.title}`, '', `${stage.goal} 样本数：${stageStat?.count ?? 0}。`, '');
    indexLines.push('| 章节 | 样本数 | 手册 |');
    indexLines.push('|---|---:|---|');
    for (const ref of chapterRefs.filter((item) => item.stage.id === stage.id)) {
      const records = byChapter.get(ref.chapterPath) ?? [];
      indexLines.push(`| ${ref.chapter.title} | ${records.length} | [打开](${chapterManualPath(ref)}) |`);
    }
    indexLines.push('');
  }

  files.push({
    path: repoRelative(resolve(outTeachingDir, '说明.md')),
    content: indexLines.join('\n'),
  });

  files.push({
    path: repoRelative(resolve(outTeachingDir, '00-技术分布总览.md')),
    content: renderTechnicalDistribution(taxonomy, map),
  });

  files.push({
    path: repoRelative(resolve(outTeachingDir, '01-整理质量与审计路线.md')),
    content: renderCurationQualityReport(taxonomy, map, knowledgeById),
  });

  for (const ref of chapterRefs) {
    const records = [...(byChapter.get(ref.chapterPath) ?? [])].sort((a, b) => b.priority - a.priority || a.difficulty - b.difficulty || a.sequence - b.sequence);
    files.push({
      path: repoRelative(resolve(outTeachingDir, chapterManualPath(ref))),
      content: renderChapterTeachingManual(ref, records, knowledgeById),
    });
  }

  return files;
}

function buildTeachingManualManifest(
  taxonomy: LearningTaxonomy,
  map: LearningMapFile,
  files: BookFile[],
  knowledgeById: Map<string, KnowledgeRecord>,
): unknown {
  const quality = manualQualitySummary(map.records, knowledgeById);
  return {
    schema_version: 1,
    generated_at: map.generated_at,
    source: {
      learning_map: 'curation/02-知识系统/机器索引/shader-learning-map.json',
      shader_index: 'curation/02-知识系统/机器索引/shader-index.json',
      taxonomy: 'curation/02-知识系统/learning-path-taxonomy-v2.json',
    },
    totals: {
      shaders: map.total,
      reviewed: map.reviewed_count,
      stages: taxonomy.stages.length,
      chapters: taxonomy.stages.reduce((sum, stage) => sum + stage.chapters.length, 0),
      files: files.length,
    },
    quality,
    entry: 'curation/02-知识系统/深度教学手册/说明.md',
    quality_report: 'curation/02-知识系统/深度教学手册/01-整理质量与审计路线.md',
    technical_distribution: 'curation/02-知识系统/深度教学手册/00-技术分布总览.md',
    files: files.map((file) => ({
      path: file.path,
      title: /^#\s+(.+?)\s*$/m.exec(file.content)?.[1] ?? file.path,
    })),
  };
}

function renderTechnicalDistribution(taxonomy: LearningTaxonomy, map: LearningMapFile): string {
  const lines = [
    '# 技术分布总览',
    '',
    '[返回教学手册](说明.md)',
    '',
    '这份总览回答两个问题：1000 个 shader 的技术重心如何分布，以及从学习角度应该先合并哪些相似案例一起读。',
    '',
    '## 阶段分布',
    '',
    '| 阶段 | 样本数 | 人工校正 | 核心目标 |',
    '|---|---:|---:|---|',
  ];

  for (const stage of taxonomy.stages) {
    const stat = map.stages.find((item) => item.id === stage.id);
    lines.push(`| ${stage.title} | ${stat?.count ?? 0} | ${stat?.reviewed_count ?? 0} | ${stage.goal.replace(/\|/g, '/')} |`);
  }

  lines.push('', '## 章节分布', '', '| 章节 | 样本数 | 教学手册 |', '|---|---:|---|');
  for (const ref of flattenChapterRefs(taxonomy)) {
    const count = map.records.filter((record) => record.primary_chapter === ref.chapterPath).length;
    lines.push(`| ${ref.stage.title}/${ref.chapter.title} | ${count} | [打开](${chapterManualPath(ref)}) |`);
  }

  lines.push('', '## 角色分布', '', renderCountTable(countByValues(map.records.map((record) => roleLabelForManual(record.role))), '角色', '数量'), '');
  lines.push('## 难度分布', '', renderCountTable(countByValues(map.records.map((record) => `难度 ${record.difficulty}`)), '难度', '数量'), '');
  lines.push('## 高频辅助章节', '', renderCountTable(topCountsFromValues(map.records.flatMap((record) => record.secondary_chapter_titles), 30), '辅助章节', '数量'), '');

  return lines.join('\n');
}

function renderCurationQualityReport(
  taxonomy: LearningTaxonomy,
  map: LearningMapFile,
  knowledgeById: Map<string, KnowledgeRecord>,
): string {
  const quality = manualQualitySummary(map.records, knowledgeById);
  const lines = [
    '# 整理质量与二次审计路线',
    '',
    '[返回教学手册](说明.md)',
    '',
    '这页用于区分三件事：初次深读是否已经覆盖、哪些 shader 已有二次复查记录、哪些复杂技术/媒体/预览条目还需要继续审计。当前 1000 个 shader 已完成初次深读，后续重点转向复杂技术解释、预览能力、媒体资源、音频交互和教学练习质量。',
    '',
    '## 全量质量概况',
    '',
    `- Shader 总数：${quality.total}`,
    `- 初次深读完成：${quality.deep_reviewed}`,
    `- 结构化草稿待补写：${quality.structured_draft}`,
    `- 其他生成/未知状态：${quality.generated_or_unknown}`,
    `- 已有二次复查记录：${quality.second_pass_reviewed}`,
    `- 二次审计候选：${quality.second_pass_candidates}`,
    `- 有本地源码：${quality.source_available}`,
    `- 有本地渲染样张：${quality.render_available}`,
    `- 完整可预览：${quality.complete_preview}`,
    `- 预览/媒体缺口：${quality.preview_gap}`,
    `- 预览或渲染异常状态：${quality.preview_issue}`,
    `- 缺失媒体输入：${quality.missing_media}`,
    '',
    '## 按阶段看质量',
    '',
    '| 阶段 | 总数 | 初次深读 | 二次复查 | 二次审计候选 | 完整可预览 | 下一步方向 |',
    '|---|---:|---:|---:|---:|---:|---|',
  ];

  for (const stage of taxonomy.stages) {
    const records = map.records.filter((record) => record.primary_stage === stage.id);
    const stats = qualityStatsForRecords(records, knowledgeById);
    lines.push(
      `| ${escapeCell(stage.title)} | ${records.length} | ${stats.deepReviewed} | ${stats.secondPassReviewed} | ${stats.secondPassCandidates} | ${stats.completePreview} | ${escapeCell(nextDeepeningHint(records, knowledgeById))} |`,
    );
  }

  lines.push('', '## 按章节看质量', '', '| 章节 | 总数 | 初次深读 | 二次复查 | 二次审计候选 | 完整可预览 | 优先二次审计样本 |', '|---|---:|---:|---:|---:|---:|---|');
  for (const ref of flattenChapterRefs(taxonomy)) {
    const records = map.records
      .filter((record) => record.primary_chapter === ref.chapterPath)
      .sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
    const stats = qualityStatsForRecords(records, knowledgeById);
    const candidate = records.find((record) => isSecondPassCandidate(knowledgeById.get(record.id)) && !hasSecondPassReview(knowledgeById.get(record.id)));
    lines.push(
      `| ${escapeCell(`${ref.stage.title}/${ref.chapter.title}`)} | ${records.length} | ${stats.deepReviewed} | ${stats.secondPassReviewed} | ${stats.secondPassCandidates} | ${stats.completePreview} | ${candidate ? manualRecordLink(candidate) : '暂无未复查候选'} |`,
    );
  }

  const nextCandidates = map.records
    .filter((record) => isSecondPassCandidate(knowledgeById.get(record.id)) && !hasSecondPassReview(knowledgeById.get(record.id)))
    .sort((a, b) => b.priority - a.priority || b.difficulty - a.difficulty || a.sequence - b.sequence)
    .slice(0, 120);

  lines.push(
    '',
    '## 下一批优先二次审计',
    '',
    '这些条目已经完成初次深读，但因为复杂技术、multi-pass、音频/交互、缺媒体或预览限制，还需要继续核对源码关键路径、运行行为、教学练习和改写边界。',
    '',
    renderQualityRecordTable(nextCandidates, knowledgeById, 120, 2),
    '',
  );

  return lines.join('\n');
}

function chapterStudySupplementLines(chapterPath: string): string[] {
  const supplement = chapterStudySupplements[chapterPath];
  return supplement ? [...supplement, ''] : [];
}

function renderChapterTeachingManual(
  ref: ChapterRef,
  records: LearningRecord[],
  knowledgeById: Map<string, KnowledgeRecord>,
): string {
  const chapterRecords = [...records].sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
  const clusters = buildTechnicalClusters(chapterRecords);
  const lines = [
    `# ${ref.stage.order}.${ref.chapterIndex + 1} ${ref.chapter.title}`,
    '',
    '[返回教学手册目录](../说明.md)',
    '',
    `所属阶段：${ref.stage.title}`,
    '',
    ref.chapter.goal,
    '',
    '## 学习定位',
    '',
    '### 要掌握的概念',
    '',
    ...chapterConcepts(ref.chapter).map((concept) => `- ${concept}`),
    '',
    '### 练习目标',
    '',
    ...chapterPractice(ref.chapter).map((item) => `- ${item}`),
    '',
    '### 读法',
    '',
    readingAdviceFor(ref.chapterPath),
    '',
    ...chapterStudySupplementLines(ref.chapterPath),
    '## 导学路线',
    '',
    renderChapterStudyRoute(ref, chapterRecords, knowledgeById),
    '',
    '## 本章技术分布',
    '',
    `- Shader 数量：${chapterRecords.length}`,
    `- 难度范围：${difficultyRange(chapterRecords)}`,
    `- 角色结构：${inlineCounts(chapterRecords.map((record) => roleLabelForManual(record.role)))}`,
    `- 预览能力：${inlineCounts(chapterRecords.map((record) => previewLabelForManual(record, knowledgeById)))}`,
    `- 整理质量：${manualQualityInline(chapterRecords, knowledgeById)}`,
    '',
    '高频辅助技术：',
    '',
    renderCountTable(topCountsFromValues(chapterRecords.flatMap((record) => record.secondary_chapter_titles), 12), '辅助章节', '数量'),
    '',
    '## 技术簇与合并阅读',
    '',
    '同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。',
    '',
  ];

  const mergedClusters = clusters.filter((cluster) => cluster.records.length >= 2);
  const clustersToRender = mergedClusters.length > 0 ? mergedClusters.slice(0, 16) : clusters.slice(0, 8);
  for (const cluster of clustersToRender) {
    const representatives = cluster.records.slice(0, 6);
    lines.push(`### ${cluster.label}（${cluster.records.length}）`, '');
    lines.push(`合并读法：${clusterCommonPoint(cluster, ref.chapter)}`, '');
    lines.push('| 代表 Shader | 难度 | 角色 | 差异看点 |');
    lines.push('|---|---:|---|---|');
    for (const record of representatives) {
      lines.push(`| ${manualRecordLink(record)} | ${record.difficulty} | ${roleLabelForManual(record.role)} | ${escapeCell(uniqueHighlight(record, knowledgeById.get(record.id), 90))} |`);
    }
    lines.push('');
  }

  lines.push('## 案例详解', '');
  for (const record of chapterRecords) {
    lines.push(renderManualRecord(ref, record, chapterRecords, knowledgeById), '');
  }

  return lines.join('\n');
}

function renderManualRecord(
  ref: ChapterRef,
  record: LearningRecord,
  chapterRecords: LearningRecord[],
  knowledgeById: Map<string, KnowledgeRecord>,
): string {
  const source = knowledgeById.get(record.id);
  const neighbors = neighborRecords(record, chapterRecords, 4);
  const sections = [
    `### #${record.sequence} ${headingText(record.name)} / ${headingText(record.zh_subtitle)}`,
    '',
    `- 原站：${record.source_url}`,
    `- 深读：${docLink(record, 3)}`,
    `- 学习位置：${ref.stage.title} / ${ref.chapter.title}`,
    `- 难度与角色：${record.difficulty} / ${roleLabelForManual(record.role)}，优先级 ${record.priority}`,
    `- 整理质量：${recordQualityLabel(source)}`,
    `- 技术标签：${manualTags(record)}`,
    `- Pass/Input：${source ? passInputSummary(source) : '无记录'}`,
    '',
    '**为什么读它**',
    '',
    whyLearnForManual(record, source),
    '',
    '**做法拆解**',
    '',
    teachingBreakdownForManual(record, source),
    '',
    '**独特亮点**',
    '',
    uniqueHighlight(record, source, 480),
    '',
    '**学习动作**',
    '',
    ...record.practice_prompts.slice(0, 3).map((item) => `- ${item}`),
  ];

  if (neighbors.length > 0) {
    sections.push('', '**对照阅读**', '', neighbors.map((item) => manualRecordLink(item)).join('、'));
  }

  if (source?.limitations?.length) {
    sections.push('', '**边界与注意**', '', source.limitations.slice(0, 3).map((item) => `- ${item}`).join('\n'));
  }

  if (source && !isReviewedKnowledgeRecord(source)) {
    sections.push('', '**补写重点**', '', draftReviewFocus(record, source));
  }

  return sections.join('\n');
}

interface TechnicalCluster {
  key: string;
  label: string;
  records: LearningRecord[];
}

function buildTechnicalClusters(records: LearningRecord[]): TechnicalCluster[] {
  const groups = new Map<string, LearningRecord[]>();
  for (const record of records) {
    const key = technicalSignature(record);
    const items = groups.get(key) ?? [];
    items.push(record);
    groups.set(key, items);
  }

  return [...groups.entries()]
    .map(([key, items]) => ({
      key,
      label: key,
      records: items.sort((a, b) => a.learning_order - b.learning_order || b.priority - a.priority || a.sequence - b.sequence),
    }))
    .sort((a, b) => b.records.length - a.records.length || b.records[0].priority - a.records[0].priority || a.label.localeCompare(b.label));
}

function technicalSignature(record: LearningRecord): string {
  return record.primary_mechanism_title || '本章核心技术';
}

function clusterCommonPoint(cluster: TechnicalCluster, chapter: TaxonomyChapter): string {
  const topTechniques = topCountsFromValues(cluster.records.flatMap((record) => record.secondary_chapter_titles), 3)
    .map((item) => item.id)
    .join('、');
  const techniqueText = topTechniques ? ` 共享技术主要是 ${topTechniques}。` : '';
  return `${clusterAdviceFor(cluster.label)}${techniqueText} 本章目标仍然是：${chapter.goal}`;
}

function clusterRouteAdviceFor(label: string): string {
  if (/高度场|海面|地形|单值表面|河流|山谷|沙漠|自然场景/.test(label)) {
    return '比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。';
  }
  if (/相机射线|解析几何|求交/.test(label)) {
    return '比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。';
  }
  if (/SDF|Raymarching|距离场|基元|布尔|组合几何/.test(label)) {
    return '比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。';
  }
  if (/体素|网格|Traversal|DDA|离散空间/.test(label)) {
    return '比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。';
  }
  if (/折叠|分形|重复|镜像|IFS|空间重复/.test(label)) {
    return '比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。';
  }
  if (/Hash|随机|噪声|fBM|程序信号|Voronoi|域扭曲/.test(label)) {
    return '比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。';
  }
  if (/2D|形状|mask|抗锯齿|线段|曲线|图案/.test(label)) {
    return '比较局部坐标、距离函数、填充/描边、`fwidth` 或解析过滤，以及图案如何扩展成动画或材质。';
  }
  if (/法线|阴影|AO|基础光照/.test(label)) {
    return '比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。';
  }
  if (/反射|折射|Fresnel|玻璃|水|晶体/.test(label)) {
    return '比较 Fresnel 权重、反射源、折射路径、吸收/厚度、高光和环境贴图在不同复杂度下的取舍。';
  }
  if (/PBR|BRDF|粗糙度|金属度|路径追踪|采样|MIS|面积光/.test(label)) {
    return '比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。';
  }
  if (/半透明|次表面|SSS|有机/.test(label)) {
    return '比较厚度估计、吸收色、背光、次表面近似和真实体积散射之间的边界。';
  }
  if (/云|雾|烟|体积|火焰|能量|极光|闪电|等离子/.test(label)) {
    return '比较密度场来源、步长、抖动、透射率、单次散射或 glow 累积，以及最终 tone map。';
  }
  if (/后处理|Bloom|景深|模糊|色调|运动模糊|CRT|Glitch/.test(label)) {
    return '比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。';
  }
  if (/多 Pass|反馈|Buffer|时间累积|Reprojection/.test(label)) {
    return '比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。';
  }
  if (/模拟|流体|粒子|反应扩散|元胞/.test(label)) {
    return '比较状态变量打包、更新方程、边界条件、稳定性控制和可视化 pass 如何分离。';
  }
  if (/音频|鼠标|键盘|交互/.test(label)) {
    return '比较输入纹理语义、FFT/waveform 采样、交互状态保存，以及输入是改颜色、改几何还是改时间结构。';
  }
  if (/纹理|Cubemap|视频|媒体/.test(label)) {
    return '比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。';
  }
  if (/文字|UI|游戏|GUI|工具/.test(label)) {
    return '比较输入、状态、控件绘制、字体编码、碰撞/规则和图形输出之间的职责划分。';
  }
  if (/大型场景|场景组织|模块化|镜头|材质 ID|完整作品|角色/.test(label)) {
    return '比较场景模块、材质 ID、相机路径、层级裁剪、预算分配和最终画面如何被组织成完整作品。';
  }
  if (/风格化|插画|海报|笔触|NPR|复古/.test(label)) {
    return '比较风格来自轮廓、色板、笔触、纸张/屏幕材质、后处理还是固定构图。';
  }
  if (/性能|短代码|Code Golf|Demoscene|优化/.test(label)) {
    return '先把压缩表达展开成普通结构，再比较哪些近似省成本、哪些变量被复用成多重语义。';
  }
  if (/宇宙|星空|行星|星云|黑洞/.test(label)) {
    return '比较解析天体、体积星云、分形星尘、光线弯曲和 bloom/曝光如何表达尺度。';
  }
  if (/教程|参考|调试|读 ShaderToy|入门/.test(label)) {
    return '比较代码命名、函数拆分、可视化调试输出和最小可运行骨架，优先抽取可复用学习模板。';
  }
  return '比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。';
}

function clusterAdviceFor(label: string): string {
  if (/高度场|海面|地形|单值表面/.test(label)) {
    return '这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。';
  }
  if (/相机射线|解析几何|求交/.test(label)) {
    return '这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。';
  }
  if (/SDF|Raymarching|距离场|基元|布尔/.test(label)) {
    return '这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。';
  }
  if (/体素|网格|Traversal|DDA|离散空间/.test(label)) {
    return '这一组重点看射线如何跨 cell 前进：cell id、下一边界距离、步进方向和局部命中信息，比最终方块外观更重要。';
  }
  if (/折叠|分形|重复|镜像|IFS/.test(label)) {
    return '这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。';
  }
  if (/Hash|随机|噪声|fBM|程序信号|Voronoi|域扭曲/.test(label)) {
    return '这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。';
  }
  if (/2D|形状|mask|抗锯齿|线段|曲线|图案/.test(label)) {
    return '这一组从局部坐标和距离函数开始读，再看填充、描边、导数抗锯齿和图案重复如何让二维形状成为稳定工具。';
  }
  if (/法线|阴影|AO|基础光照/.test(label)) {
    return '这一组把法线来源、阴影查询和 AO 拆开看。许多画面可信度来自少量方向光、环境项和接触阴影，而不来自复杂材质。';
  }
  if (/反射|折射|Fresnel|玻璃|水|晶体/.test(label)) {
    return '这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。';
  }
  if (/PBR|BRDF|粗糙度|金属度|路径追踪|采样|MIS|面积光/.test(label)) {
    return '这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。';
  }
  if (/半透明|次表面|SSS|有机/.test(label)) {
    return '这一组先判断是屏幕近似、厚度近似还是真正体积路径。半透明成立通常靠背光、吸收色、厚度和柔化法线共同完成。';
  }
  if (/云|雾|烟|体积|火焰|能量/.test(label)) {
    return '这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。';
  }
  if (/多 Pass|反馈|Buffer|时间累积|模拟|流体|粒子/.test(label)) {
    return '这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。';
  }
  if (/后处理|Bloom|景深|模糊|色调/.test(label)) {
    return '这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。';
  }
  if (/纹理|Cubemap|视频|媒体/.test(label)) {
    return '这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。';
  }
  if (/文字|UI|游戏|交互|音频/.test(label)) {
    return '这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。';
  }
  if (/大型场景|场景组织|模块化|镜头|材质 ID|完整作品|角色/.test(label)) {
    return '这一组先拆工程结构：场景模块、材质 ID、相机路径、包围体/裁剪和后处理如何把多个技术组织成一个完整作品。';
  }
  if (/风格化|插画|海报|笔触|NPR|复古/.test(label)) {
    return '这一组先找风格来源：轮廓、色板、笔触、纸张/屏幕材质、固定构图或后处理。不要只按题材相似度比较。';
  }
  if (/性能|短代码|Code Golf|Demoscene|优化/.test(label)) {
    return '这一组要先把短代码还原成可读结构，再判断哪些近似、变量复用和循环压缩值得迁移到正常工程里。';
  }
  if (/宇宙|星空|行星|星云|黑洞/.test(label)) {
    return '这一组先区分解析天体、体积星云、分形星尘和引力镜头。尺度感往往来自曝光、雾化、bloom 和低频运动。';
  }
  if (/教程|参考|调试|读 ShaderToy|入门/.test(label)) {
    return '这一组的价值在可读性。优先抽取函数拆分、命名、调试显示和最小骨架，而不是追求最终画面复杂度。';
  }
  return '这一组先比较主函数路径、数据流和视觉目标，再提炼可迁移技巧，避免只按画面相似度归类。';
}

function uniqueHighlight(record: LearningRecord, source: KnowledgeRecord | undefined, limit: number): string {
  const tips = [
    ...(record.key_takeaways ?? []),
    ...(source?.reusable_tips ?? []),
  ].filter(Boolean);

  const text = firstNonEmpty(
    unique(tips).join('；'),
    source?.visual_summary,
    source?.rewritten_summary,
    record.evidence.summary_excerpt,
  );
  return compact(text, limit);
}

function neighborRecords(record: LearningRecord, records: LearningRecord[], limit: number): LearningRecord[] {
  return records
    .filter((item) => item.id !== record.id)
    .map((item) => ({
      item,
      score:
        overlap(record.secondary_chapters, item.secondary_chapters) * 10 +
        overlap(record.topics, item.topics) * 4 +
        (record.role === item.role ? 3 : 0) +
        (Math.abs(record.difficulty - item.difficulty) <= 1 ? 2 : 0),
    }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.item.priority - a.item.priority || a.item.sequence - b.item.sequence)
    .slice(0, limit)
    .map((item) => item.item);
}

function flattenChapterRefs(taxonomy: LearningTaxonomy): ChapterRef[] {
  return taxonomy.stages.flatMap((stage) =>
    stage.chapters.map((chapter, chapterIndex) => ({
      stage,
      chapter,
      chapterPath: `${stage.id}.${chapter.id}`,
      chapterIndex,
    })),
  );
}

const chapterManualPathById: Record<string, string> = {
  'foundation.coordinates-color': '01-基础语言/01-坐标时间与调色.md',
  'foundation.shaping-2d': '01-基础语言/02-二维形状Mask与抗锯齿.md',
  'foundation.hash-random-noise': '01-基础语言/03-Hash随机噪声与fBM.md',
  'foundation.reading-debugging': '01-基础语言/04-读代码与调试.md',
  'geometry.ray-setup-intersections': '02-程序几何/01-相机射线与解析求交.md',
  'geometry.sdf-primitives-composition': '02-程序几何/02-SDF基元组合与Raymarching.md',
  'geometry.space-repetition-folding': '02-程序几何/03-空间重复折叠与分形.md',
  'geometry.heightfield-tracing': '02-程序几何/04-高度场追踪.md',
  'geometry.voxel-grid': '02-程序几何/05-体素与网格遍历.md',
  'material.normals-shadows-ao': '03-材质与后处理/01-法线阴影与AO.md',
  'material.reflection-refraction-fresnel': '03-材质与后处理/02-反射折射与Fresnel.md',
  'material.pbr-brdf': '03-材质与后处理/03-PBR与BRDF.md',
  'material.transparency-sss': '03-材质与后处理/04-透明次表面与有机材质.md',
  'material.postprocess-color': '03-材质与后处理/05-后处理色彩与镜头.md',
  'natural.water-ocean': '04-自然与能量现象/01-水体与海面.md',
  'natural.terrain-landscape': '04-自然与能量现象/02-地形与自然场景.md',
  'natural.clouds-fog-volume': '04-自然与能量现象/03-云雾烟与体积积分.md',
  'natural.fire-energy': '04-自然与能量现象/04-火焰极光与能量线.md',
  'natural.space-planet-nebula': '04-自然与能量现象/05-星空星云与行星.md',
  'systems.multipass-feedback': '05-状态系统/01-多Pass反馈与时间累积.md',
  'systems.simulation-fluid-particles': '05-状态系统/02-流体粒子与模拟.md',
  'systems.audio-interaction': '05-状态系统/03-音频交互与输入.md',
  'systems.texture-media': '05-状态系统/04-纹理媒体与外部资源.md',
  'systems.shader-app-game-ui': '05-状态系统/05-Shader应用游戏与文字系统.md',
  'composition.style-illustration': '06-完整作品/01-风格化插画与非真实感.md',
  'composition.large-scene-organization': '06-完整作品/02-大型场景组织.md',
  'composition.performance-codegolf': '06-完整作品/03-性能压缩与Demoscene.md',
  'composition.remake-demoscene': '06-完整作品/04-复刻致敬与完整Demo.md',
};

const bookVolumeFileByStage: Record<string, string> = {
  'pixel-foundations': '01-片元语言与二维构造.md',
  'procedural-signals': '02-随机信号与程序纹理.md',
  'ray-geometry': '03-相机射线与直接几何查询.md',
  'sdf-rendering': '04-距离场建模与Raymarching.md',
  'folding-fractals': '05-空间折叠与分形距离估计.md',
  'lighting-materials': '06-光照材质与透明介质.md',
  'volume-natural': '07-体积场与自然现象.md',
  'screen-processing': '08-纹理采样与屏幕空间处理.md',
  'state-simulation': '09-多Pass反馈状态与模拟.md',
  'interaction-media': '10-交互音频与Shader应用.md',
  'advanced-production': '11-随机积分优化与完整作品.md',
};

function chapterManualPath(ref: ChapterRef): string {
  const path = chapterManualPathById[ref.chapterPath];
  if (path) return path;
  return `${String(ref.stage.order).padStart(2, '0')}-${ref.stage.id}/${String(ref.chapterIndex + 1).padStart(2, '0')}-${ref.chapter.id}.md`;
}

function manualRecordLink(record: LearningRecord): string {
  return `#${record.sequence} ${escapeCell(record.name)} / ${escapeCell(record.zh_subtitle)}`;
}

function manualTags(record: LearningRecord): string {
  const tags = unique(record.secondary_chapter_titles).slice(0, 8);
  return tags.length > 0 ? tags.join('、') : '本章核心技术';
}

function passInputSummary(record: KnowledgeRecord): string {
  const pass = inlineCounts(expandCounts(record.pass_types ?? {}));
  const input = inlineCounts(expandCounts(record.input_types ?? {}));
  return `pass ${pass || 'image'}；input ${input || '无外部输入'}；预览 ${record.preview_capability_label ?? record.preview_capability ?? '未知'}`;
}

function previewLabelForManual(record: LearningRecord, knowledgeById: Map<string, KnowledgeRecord>): string {
  return knowledgeById.get(record.id)?.preview_capability_label ?? record.preview_capability ?? '未知';
}

interface ManualQualityStats {
  deepReviewed: number;
  structuredDraft: number;
  generatedOrUnknown: number;
  secondPassReviewed: number;
  secondPassCandidates: number;
  sourceAvailable: number;
  renderAvailable: number;
  completePreview: number;
  previewGap: number;
  previewIssue: number;
  missingMedia: number;
}

function manualQualitySummary(records: LearningRecord[], knowledgeById: Map<string, KnowledgeRecord>): Record<string, number> {
  const stats = qualityStatsForRecords(records, knowledgeById);
  return {
    total: records.length,
    deep_reviewed: stats.deepReviewed,
    structured_draft: stats.structuredDraft,
    generated_or_unknown: stats.generatedOrUnknown,
    second_pass_reviewed: stats.secondPassReviewed,
    second_pass_candidates: stats.secondPassCandidates,
    source_available: stats.sourceAvailable,
    render_available: stats.renderAvailable,
    complete_preview: stats.completePreview,
    preview_gap: stats.previewGap,
    preview_issue: stats.previewIssue,
    missing_media: stats.missingMedia,
  };
}

function qualityStatsForRecords(records: LearningRecord[], knowledgeById: Map<string, KnowledgeRecord>): ManualQualityStats {
  const sources = records.map((record) => knowledgeById.get(record.id));
  const deepReviewed = sources.filter((source) => isReviewedKnowledgeRecord(source)).length;
  const structuredDraft = sources.filter((source) => !isReviewedKnowledgeRecord(source) && isStructuredDraftKnowledgeRecord(source)).length;
  return {
    deepReviewed,
    structuredDraft,
    generatedOrUnknown: records.length - deepReviewed - structuredDraft,
    secondPassReviewed: sources.filter((source) => hasSecondPassReview(source)).length,
    secondPassCandidates: sources.filter((source) => isSecondPassCandidate(source)).length,
    sourceAvailable: sources.filter((source) => source?.source_files?.length).length,
    renderAvailable: sources.filter((source) => source?.render_available).length,
    completePreview: sources.filter((source) => source?.preview_capability === 'complete').length,
    previewGap: sources.filter((source) => source?.preview_capability && source.preview_capability !== 'complete').length,
    previewIssue: sources.filter((source) => hasPreviewOrRenderIssue(source)).length,
    missingMedia: sources.filter((source) => (source?.missing_media_inputs ?? []).length > 0).length,
  };
}

function manualQualityInline(records: LearningRecord[], knowledgeById: Map<string, KnowledgeRecord>): string {
  const stats = qualityStatsForRecords(records, knowledgeById);
  return `初次深读 ${stats.deepReviewed}，二次复查 ${stats.secondPassReviewed}，二次审计候选 ${stats.secondPassCandidates}`;
}

function isReviewedKnowledgeRecord(record: Partial<Pick<KnowledgeRecord, 'deep_status' | 'rights_flags'>> | undefined): boolean {
  return Boolean(/^reviewed(?:_|$)/.test(record?.deep_status ?? '') || record?.rights_flags?.includes('reviewed_visual_and_code'));
}

function isStructuredDraftKnowledgeRecord(record: Partial<Pick<KnowledgeRecord, 'deep_status'>> | undefined): boolean {
  return Boolean(record?.deep_status?.includes('structured_draft'));
}

function hasSecondPassReview(record: Partial<Pick<KnowledgeRecord, 'second_pass_review'>> | undefined): boolean {
  return Boolean(record?.second_pass_review?.trim());
}

function hasPreviewOrRenderIssue(record: Partial<Pick<KnowledgeRecord, 'deep_status'>> | undefined): boolean {
  return /(issue|failed|limited|inconclusive)/i.test(record?.deep_status ?? '');
}

function isSecondPassCandidate(record: KnowledgeRecord | undefined): boolean {
  if (!record || !isReviewedKnowledgeRecord(record)) return false;
  if (hasPreviewOrRenderIssue(record)) return true;
  if (record.preview_capability && record.preview_capability !== 'complete') return true;
  if ((record.missing_media_inputs ?? []).length > 0) return true;
  if ((record.pass_types?.buffer ?? 0) >= 2) return true;
  if ((record.pass_types?.sound ?? 0) > 0) return true;
  if ((record.input_types?.music ?? 0) > 0 || (record.input_types?.musicstream ?? 0) > 0) return true;
  return ['path-tracing', 'simulation-fluid', 'volumetric-clouds', 'multi-pass-feedback'].some((topic) => record.topics.includes(topic));
}

function recordQualityLabel(source: KnowledgeRecord | undefined): string {
  if (!source) return '缺少知识记录';
  if (isStructuredDraftKnowledgeRecord(source)) return `结构化草稿，待补初次深读（${source.deep_status}）`;
  if (isReviewedKnowledgeRecord(source) && hasSecondPassReview(source)) return `已深读，已有二次复查记录（${source.deep_status}）`;
  if (isReviewedKnowledgeRecord(source) && isSecondPassCandidate(source)) return `已深读，建议二次审计（${source.deep_status}）`;
  if (isReviewedKnowledgeRecord(source)) return `已深读，可直接学习（${source.deep_status}）`;
  return `生成记录，待确认深度（${source.deep_status || 'unknown'}）`;
}

function renderChapterStudyRoute(
  ref: ChapterRef,
  records: LearningRecord[],
  knowledgeById: Map<string, KnowledgeRecord>,
): string {
  if (records.length === 0) return '本章暂时没有 shader。';

  const deepRecords = records.filter((record) => isReviewedKnowledgeRecord(knowledgeById.get(record.id))).slice(0, 8);
  const firstRead = deepRecords.length > 0 ? deepRecords : records.slice(0, 8);
  const clusters = buildTechnicalClusters(records).slice(0, 5);
  const secondPassRecords = records
    .filter((record) => isSecondPassCandidate(knowledgeById.get(record.id)) && !hasSecondPassReview(knowledgeById.get(record.id)))
    .sort((a, b) => b.priority - a.priority || b.difficulty - a.difficulty || a.sequence - b.sequence)
    .slice(0, 6);

  const lines = [
    '### 先读代表案例',
    '',
    '优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。',
    '',
    renderStudyRouteTable(firstRead, knowledgeById, 3),
    '',
    '### 横向比较顺序',
    '',
  ];

  for (const cluster of clusters) {
    const representatives = cluster.records.slice(0, 3).map((record) => manualRecordLink(record)).join('、');
    lines.push(`- ${cluster.label}：${cluster.records.length} 个。先读 ${representatives}，${clusterRouteAdviceFor(cluster.label)}`);
  }

  if (secondPassRecords.length > 0) {
    lines.push('', '### 下一批二次审计重点', '', renderStudyRouteTable(secondPassRecords, knowledgeById, 3));
  }

  lines.push('', `本章学习目标：${ref.chapter.goal}`);
  return lines.join('\n');
}

function renderStudyRouteTable(records: LearningRecord[], knowledgeById: Map<string, KnowledgeRecord>, docDepth: number): string {
  const lines = ['| Shader | 质量 | 为什么先读 | 文档 |', '|---|---|---|---|'];
  for (const record of records) {
    lines.push(
      `| ${manualRecordLink(record)} | ${escapeCell(recordQualityLabel(knowledgeById.get(record.id)))} | ${escapeCell(compact(firstNonEmpty(record.why_learn, record.evidence.summary_excerpt), 120))} | ${docLink(record, docDepth)} |`,
    );
  }
  return lines.join('\n');
}

function renderQualityRecordTable(
  records: LearningRecord[],
  knowledgeById: Map<string, KnowledgeRecord>,
  limit: number,
  docDepth: number,
): string {
  const lines = ['| 序号 | Shader | 主章节 | 优先级 | 质量 | 审计焦点 | 文档 |', '|---:|---|---|---:|---|---|---|'];
  for (const record of records.slice(0, limit)) {
    const source = knowledgeById.get(record.id);
    lines.push(
      `| ${record.sequence} | ${escapeCell(record.name)} / ${escapeCell(record.zh_subtitle)} | ${escapeCell(record.primary_chapter_title)} | ${record.priority} | ${escapeCell(recordQualityLabel(source))} | ${escapeCell(compact(draftReviewFocus(record, source), 140))} | ${docLink(record, docDepth)} |`,
    );
  }
  return lines.join('\n');
}

function nextDeepeningHint(records: LearningRecord[], knowledgeById: Map<string, KnowledgeRecord>): string {
  const drafts = records
    .filter((record) => !isReviewedKnowledgeRecord(knowledgeById.get(record.id)))
    .sort((a, b) => b.priority - a.priority || a.sequence - b.sequence);
  if (drafts.length > 0) {
    const topChapter = topCountsFromValues(drafts.map((record) => record.primary_chapter_title), 1)[0]?.id;
    const first = drafts[0];
    return `${topChapter ?? first.primary_chapter_title}；先补 ${manualRecordLink(first)}`;
  }
  const secondPass = records
    .filter((record) => isSecondPassCandidate(knowledgeById.get(record.id)) && !hasSecondPassReview(knowledgeById.get(record.id)))
    .sort((a, b) => b.priority - a.priority || b.difficulty - a.difficulty || a.sequence - b.sequence);
  if (secondPass.length === 0) return '维护已深读案例，继续补充对照阅读和练习设计。';
  const first = secondPass[0];
  return `二次审计 ${manualRecordLink(first)}`;
}

function whyLearnForManual(record: LearningRecord, source: KnowledgeRecord | undefined): string {
  const base = firstNonEmpty(source?.rewritten_summary, record.why_learn, record.evidence.summary_excerpt);
  if (!source || isReviewedKnowledgeRecord(source)) return compact(base, 560);

  const functions = extractFunctionNames(source).slice(0, 5);
  const focus = functions.length > 0
    ? `阅读时先定位 ${functions.join('、')} 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。`
    : '阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。';
  return compact(`${base} ${focus}`, 620);
}

function implementationForManual(record: LearningRecord, source: KnowledgeRecord | undefined): string {
  const base = firstNonEmpty(source?.code_understanding, source?.rewritten_summary, record.evidence.summary_excerpt);
  if (!source || isReviewedKnowledgeRecord(source)) return compact(base, 720);
  return compact(`${base} ${draftReviewFocus(record, source)}`, 820);
}

function teachingBreakdownForManual(record: LearningRecord, source: KnowledgeRecord | undefined): string {
  const byHeading = new Map(
    (source?.code_explanation_sections ?? []).map((section) => [section.heading.trim(), section.content.trim()]),
  );
  const sections = codeTeachingHeadings
    .map((heading) => ({ heading, content: byHeading.get(heading) ?? '' }))
    .filter((section) => section.content.length > 0);

  if (sections.length === 0) return implementationForManual(record, source);

  return sections.map((section) => {
    const content = section.heading === '整体流程伪代码'
      ? `\`\`\`text\n${section.content}\n\`\`\``
      : section.content;
    return `#### ${section.heading}\n\n${content}`;
  }).join('\n\n');
}

function draftReviewFocus(record: LearningRecord, source: KnowledgeRecord | undefined): string {
  const functions = extractFunctionNames(source).slice(0, 6);
  const functionText = functions.length > 0 ? `核对 ${functions.join('、')} 的职责` : '核对核心函数和 mainImage 数据流';
  const techniqueText = record.secondary_chapter_titles.length > 0
    ? `确认 ${record.secondary_chapter_titles.slice(0, 3).join('、')} 与主章节的关系`
    : '确认当前主章节是否对应画面主体';
  const previewText = source?.preview_capability_label ? `结合本地预览能力“${source.preview_capability_label}”补截图判断` : '补截图判断';
  if (source && isReviewedKnowledgeRecord(source)) {
    return `二次审计时先复核本地 GLSL、pass 数据流和预览结果，重点 ${functionText}；${techniqueText}；${previewText}。`;
  }
  return `补写初次深读时先打开本地 GLSL 和预览结果，重点 ${functionText}；${techniqueText}；${previewText}。`;
}

function extractFunctionNames(source: KnowledgeRecord | undefined): string[] {
  if (!source?.code_understanding) return [];
  const match = /主要函数名：([^。|\n]+)/.exec(source.code_understanding);
  if (!match) return unique([...source.code_understanding.matchAll(/`([A-Za-z_][A-Za-z0-9_]*)`/g)].map((item) => item[1])).slice(0, 8);
  const rawFunctionList = match[1]
    .split(' - ')[0]
    .split('Pass 结构')[0]
    .split('bufferReads')[0]
    .trim();
  return unique(
    rawFunctionList
      .split(',')
      .map((item) => item.replace(/[`，。]/g, '').trim())
      .filter(Boolean),
  ).slice(0, 12);
}

function roleLabelForManual(role: LearningRole): string {
  const labels: Record<LearningRole, string> = {
    tutorial: '教程',
    reference: '参考',
    core: '核心',
    'case-study': '案例',
    advanced: '进阶',
    capstone: '封顶',
  };
  return labels[role] ?? role;
}

function difficultyRange(records: LearningRecord[]): string {
  if (records.length === 0) return '无';
  const values = records.map((record) => record.difficulty);
  return `${Math.min(...values)}-${Math.max(...values)}`;
}

function inlineCounts(values: string[]): string {
  return topCountsFromValues(values, 8)
    .map((item) => `${item.id} ${item.count}`)
    .join('，');
}

function countByValues(values: string[]): Array<{ id: string; count: number }> {
  return topCountsFromValues(values, values.length);
}

function topCountsFromValues(values: string[], limit: number): Array<{ id: string; count: number }> {
  const counts = new Map<string, number>();
  for (const value of values.filter(Boolean)) counts.set(value, (counts.get(value) ?? 0) + 1);
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([id, count]) => ({ id, count }));
}

function expandCounts(counts: Record<string, number>): string[] {
  return Object.entries(counts).flatMap(([type, count]) => Array(count).fill(type) as string[]);
}

function renderCountTable(rows: Array<{ id: string; count: number }>, label: string, countLabel: string): string {
  const lines = [`| ${label} | ${countLabel} |`, '|---|---:|'];
  for (const row of rows) lines.push(`| ${escapeCell(row.id)} | ${row.count} |`);
  return lines.join('\n');
}

function overlap(a: string[], b: string[]): number {
  const bSet = new Set(b);
  return a.filter((item) => bSet.has(item)).length;
}

function headingText(value: string): string {
  return value.replace(/\r?\n/g, ' ').replace(/#/g, '').trim();
}

function renderProgress(taxonomy: LearningTaxonomy, map: LearningMapFile): string {
  const lines = [
    '# Shader 学习分类进度',
    '',
    `生成时间：${map.generated_at}`,
    '',
    `- 总数：${map.total}`,
    `- 人工阅读校正：${map.reviewed_count}`,
    `- 已人工读到序号：${map.reviewed_until_sequence}`,
    `- 自动分类待人工复核：${map.total - map.reviewed_count}`,
    '',
    '## 阶段统计',
    '',
    '| 阶段 | 样本数 | 人工校正 |',
    '|---|---:|---:|',
  ];

  for (const stage of map.stages) lines.push(`| ${stage.title} | ${stage.count} | ${stage.reviewed_count} |`);
  lines.push('', '## 章节统计', '', '| 章节 | 样本数 | 人工校正 |', '|---|---:|---:|');
  for (const stage of taxonomy.stages) {
    const stageStat = map.stages.find((item) => item.id === stage.id);
    for (const chapter of stage.chapters) {
      const stat = stageStat?.chapters.find((item) => item.id === `${stage.id}.${chapter.id}`);
      lines.push(`| ${stage.title}/${chapter.title} | ${stat?.count ?? 0} | ${stat?.reviewed_count ?? 0} |`);
    }
  }

  lines.push('', '## 下一轮人工阅读建议', '');
  const nextRecords = map.records
    .filter((record) => record.sequence > map.reviewed_until_sequence)
    .sort((a, b) => a.sequence - b.sequence)
    .slice(0, 40);
  lines.push(renderCompactRecordTable(nextRecords, 40), '');
  return lines.join('\n');
}

function renderDetailedRecordTable(records: LearningRecord[], docDepth: number): string {
  const lines = ['| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |', '|---:|---|---:|---|---|---|'];
  for (const record of records) {
    lines.push(`| ${record.sequence} | ${escapeCell(record.name)} / ${escapeCell(record.zh_subtitle)} | ${record.difficulty} | ${record.role} | ${escapeCell(record.why_learn)} | ${docLink(record, docDepth)} |`);
  }
  return lines.join('\n');
}

function renderCompactRecordTable(records: LearningRecord[], limit: number, docDepth = 1): string {
  const lines = ['| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |', '|---:|---|---|---:|---|---:|---|'];
  for (const record of records.slice(0, limit)) {
    lines.push(`| ${record.sequence} | ${escapeCell(record.name)} / ${escapeCell(record.zh_subtitle)} | ${escapeCell(record.primary_chapter_title)} | ${record.difficulty} | ${record.role} | ${record.priority} | ${docLink(record, docDepth)} |`);
  }
  return lines.join('\n');
}

function bookVolumeFileName(stage: TaxonomyStage): string {
  return bookVolumeFileByStage[stage.id] ?? `${String(stage.order).padStart(2, '0')}-${stage.id}.md`;
}

function readingAdviceFor(chapterPath: string): string {
  if (chapterPath.startsWith('pixel-foundations.') || chapterPath.startsWith('procedural-signals.')) return '先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。';
  if (chapterPath.startsWith('ray-geometry.') || chapterPath.startsWith('sdf-rendering.') || chapterPath.startsWith('folding-fractals.')) return '先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。';
  if (chapterPath.startsWith('lighting-materials.') || chapterPath.startsWith('screen-processing.')) return '先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。';
  if (chapterPath.startsWith('volume-natural.')) return '先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。';
  if (chapterPath.startsWith('state-simulation.') || chapterPath.startsWith('interaction-media.')) return '先画 pass 数据流：每个 buffer 存什么、读哪一帧、如何初始化和更新，再追踪输入、衰减、约束和最终显示。';
  return '先把 shader 拆成模块，再看作者如何压缩表达、安排镜头、隐藏瑕疵和组织完整效果。';
}

function renderStageStats(taxonomy: LearningTaxonomy, records: LearningRecord[]): LearningMapFile['stages'] {
  return taxonomy.stages.map((stage) => {
    const stageRecords = records.filter((record) => record.primary_stage === stage.id);
    return {
      id: stage.id,
      title: stage.title,
      count: stageRecords.length,
      reviewed_count: stageRecords.filter((record) => record.review_status === 'manual_deep_read').length,
      chapters: stage.chapters.map((chapter) => {
        const path = `${stage.id}.${chapter.id}`;
        const chapterRecords = records.filter((record) => record.primary_chapter === path);
        return {
          id: path,
          title: chapter.title,
          count: chapterRecords.length,
          reviewed_count: chapterRecords.filter((record) => record.review_status === 'manual_deep_read').length,
        };
      }),
    };
  });
}

function flattenChapters(taxonomy: LearningTaxonomy): Map<string, TaxonomyChapter> {
  const out = new Map<string, TaxonomyChapter>();
  for (const stage of taxonomy.stages) {
    for (const chapter of stage.chapters) out.set(`${stage.id}.${chapter.id}`, chapter);
  }
  return out;
}

function buildStageByChapter(taxonomy: LearningTaxonomy): Map<string, TaxonomyStage> {
  const out = new Map<string, TaxonomyStage>();
  for (const stage of taxonomy.stages) {
    for (const chapter of stage.chapters) out.set(`${stage.id}.${chapter.id}`, stage);
  }
  return out;
}

function score(chapter: string, value: number, reason: string): ScoreSignal {
  return { chapter, score: value, reason };
}

function groupBy<T>(items: T[], keyFor: (item: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const item of items) {
    const key = keyFor(item);
    const values = out.get(key) ?? [];
    values.push(item);
    out.set(key, values);
  }
  return out;
}

function compact(value: string, limit: number): string {
  const text = value.replace(/\r/g, '').replace(/\s+/g, ' ').trim();
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1)}…`;
}

function firstNonEmpty(...values: Array<string | undefined>): string {
  return values.find((value) => value && value.trim())?.trim() ?? '';
}

function escapeCell(value: string): string {
  return value.replace(/\|/g, '/').replace(/\r?\n/g, ' ');
}

function docLink(record: Pick<LearningRecord, 'document_path'>, depthToCuration: number): string {
  const fromCurationRoot = record.document_path.replace(/^curation\//, '');
  return `[doc](${'../'.repeat(depthToCuration)}${fromCurationRoot})`;
}

function unique<T>(items: T[]): T[] {
  return [...new Set(items)];
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

async function pruneGeneratedCurriculumFiles(
  taxonomy: LearningTaxonomy,
  bookFiles: BookFile[],
  teachingFiles: BookFile[],
): Promise<void> {
  const expectedBookFiles = new Set(
    bookFiles
      .map((file) => resolve(repoRoot, file.path))
      .filter((path) => dirname(path) === outBookDir),
  );
  let removed = await pruneFlatMarkdownFiles(outBookDir, expectedBookFiles);

  await mkdir(outTeachingDir, { recursive: true });
  const expectedStageDirectories = new Set(
    taxonomy.stages.map((stage) => resolve(outTeachingDir, `${String(stage.order).padStart(2, '0')}-${stage.id}`)),
  );
  const teachingEntries = await readdir(outTeachingDir, { withFileTypes: true });
  for (const entry of teachingEntries) {
    if (!entry.isDirectory() || !/^\d{2}-/.test(entry.name) || entry.name === '00-GLSL零基础') continue;
    const directory = resolve(outTeachingDir, entry.name);
    if (expectedStageDirectories.has(directory)) continue;
    await rm(directory, { recursive: true, force: true });
    removed += 1;
  }

  const expectedTeachingFiles = new Set(teachingFiles.map((file) => resolve(repoRoot, file.path)));
  for (const directory of expectedStageDirectories) {
    removed += await pruneFlatMarkdownFiles(directory, expectedTeachingFiles);
  }
  if (removed > 0) console.log(`[learning:build] removed obsolete generated files=${removed}`);
}

async function pruneFlatMarkdownFiles(directory: string, expectedFiles: Set<string>): Promise<number> {
  await mkdir(directory, { recursive: true });
  const entries = await readdir(directory, { withFileTypes: true });
  let removed = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.endsWith('.md')) continue;
    const path = resolve(directory, entry.name);
    if (expectedFiles.has(path)) continue;
    await rm(path, { force: true });
    removed += 1;
  }
  return removed;
}

async function readJson<T>(path: string): Promise<T> {
  return JSON.parse(await readFile(path, 'utf8')) as T;
}

async function writeJson(path: string, value: unknown): Promise<void> {
  await writeText(path, `${JSON.stringify(value, null, 2)}\n`);
}

async function writeText(path: string, value: string): Promise<void> {
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, value, 'utf8');
}

function repoRelative(path: string): string {
  return path.replace(`${repoRoot}\\`, '').replace(/\\/g, '/');
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
