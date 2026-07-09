import { mkdir, readFile, writeFile } from 'node:fs/promises';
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
  rewritten_summary: string;
  reusable_tips: string[];
  limitations: string[];
}

interface TaxonomyChapter {
  id: string;
  title: string;
  goal: string;
  concepts: string[];
  practice: string[];
}

interface TaxonomyStage {
  id: string;
  order: number;
  title: string;
  goal: string;
  chapters: TaxonomyChapter[];
}

interface LearningTaxonomy {
  schema_version: 1;
  name: string;
  description: string;
  stages: TaxonomyStage[];
}

interface ShaderTaxonomyRecord {
  id: string;
  sequence: number;
  primary_visual_path: string;
  primary_visual_label_path: string;
  secondary_paths: string[];
  secondary_label_paths: string[];
  confidence: number;
}

interface ShaderTaxonomyFile {
  records: ShaderTaxonomyRecord[];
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
  schema_version: 1;
  sequence: number;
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
  difficulty: number;
  role: LearningRole;
  priority: number;
  why_learn: string;
  key_takeaways: string[];
  prerequisites: string[];
  practice_prompts: string[];
  visual_category?: string;
  technique_paths: string[];
  preview_capability?: string;
  review_status: ReviewStatus;
  evidence: {
    score_signals: ScoreSignal[];
    manual_reasons: string[];
    summary_excerpt: string;
  };
}

interface LearningMapFile {
  schema_version: 1;
  generated_at: string;
  taxonomy_source: string;
  override_source: string;
  shader_index_source: string;
  shader_taxonomy_source: string;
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

const repoRoot = resolve(process.cwd());
const taxonomyPath = resolve(repoRoot, 'curation/knowledge/learning-taxonomy-v1.json');
const overridesPath = resolve(repoRoot, 'curation/knowledge/learning-overrides.json');
const shaderIndexPath = resolve(repoRoot, 'curation/knowledge/generated/shader-index.json');
const shaderTaxonomyPath = resolve(repoRoot, 'curation/knowledge/generated/shader-taxonomy.json');
const outJsonPath = resolve(repoRoot, 'curation/knowledge/generated/shader-learning-map.json');
const outJsonlPath = resolve(repoRoot, 'curation/knowledge/generated/shader-learning-map.jsonl');
const outTeachingManifestPath = resolve(repoRoot, 'curation/knowledge/generated/teaching-manual-manifest.json');
const outBookPath = resolve(repoRoot, 'curation/knowledge/shader-learning-book.md');
const outBookDir = resolve(repoRoot, 'curation/knowledge/shader-learning-book');
const outTeachingDir = resolve(repoRoot, 'curation/knowledge/teaching-manual');
const outProgressPath = resolve(repoRoot, 'curation/knowledge/learning-classification-progress.md');

const chapterStudySupplements: Record<string, string[]> = {
  'systems.audio-interaction': [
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
  'systems.shader-app-game-ui': [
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
    '学习路线可以先写 #986 的数字 HUD，再用 #998 打印一行短文本；需要展示段落时转向 #994；想把文字参与 3D 几何或材质时再看 #985。这样能避免一开始就把字体、排版、状态和 3D 几何混成一个大问题。',
  ],
  'geometry.voxel-grid': [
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
    '| 预计算体数据 | #837 Voxel Cone Tracing、#867 Geometric Cellular Surfaces、#816 Asteroid Debris | 用 cubemap/atlas 存体素或距离场，再在最终 pass 采样；核心是体数据打包、mipmap 或插值。 |',
    '',
    '读 #969 和 #999 时尤其要注意：它们不是普通“后处理”或“城市外观”条目，真正的教学价值在于 traversal。#969 用极坐标网格与 SDF raymarch 结合，#999 用 snub 多边形 cell 边界距离 `gCD` 限制步长；两者都说明 `t += distance` 在复杂 cell 空间里不一定足够安全。',
  ],
  'material.reflection-refraction-fresnel': [
    '### 透明材质分层读法',
    '',
    '透明材质不要一上来就追完整 path tracer。先按“视觉成立需要哪些路径”分层学习：',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 单次环境折反射 | #975 DragonBall、#16 Playing marble | 最小球体 SDF、cubemap reflection/refraction、rim/Fresnel 近似和主题化 decal；适合先建立透明物体观感。 |',
    '| Fresnel/TIR 教学 | #963 Reflect Refract TIR Fresnel RayT、#492 a study of glass | 反射路径、折射路径、全内反射、吸收和 Fresnel 权重如何组织；这层开始关注光路而不是只看外观。 |',
    '| 多层透明 | #607 Multiple Transparency、#454 Liquid in glass | ray stack、air/glass/water 状态机、多介质边界和吸收累积；适合理解玻璃容器、液体和多物体穿透。 |',
    '| 体积晶体 | #892 Creation Stone、#833 CURIOUS CRYSTAL、#663 Cloudy crystal | 外壳折射进入内部密度场，结合 cubemap、Beer-Lambert、体积散射和后处理。 |',
    '| 光谱/路径追踪 | #515 Spectral Path Tracer Test、#656 Path Tracing (Disney BSDF) | 波长采样、色散、BSDF lobe、渐进累积和 MIS；成本高，但能解释物理现象。 |',
    '',
    '#975 DragonBall 适合当“透明材质起步练习”，但要明确星形和 glow 是屏幕空间伪装；#963 则适合当“真正讨论折射路径”的入门。两者放在一起读，能帮助区分“视觉看起来像玻璃”和“光路结构真的成立”。',
  ],
  'material.pbr-brdf': [
    '### BRDF 与面积光分层读法',
    '',
    'PBR 章节里要区分三类问题：材质响应、光源采样和完整路径积分。',
    '',
    '| 层级 | 代表案例 | 学习重点 |',
    '|---|---|---|',
    '| 公式课件 | #36 Physically Based Shading | D/G/F、roughness、metallic、diffuse/specular 能量分配和交互式参数解释。 |',
    '| IBL 管线 | #745 PBR + IBL、#313 Image Based PBR Material | irradiance、prefiltered env、BRDF LUT 和 cubemap 预积分；重点是环境光如何变成材质输入。 |',
    '| 直接光与 MIS | #794 Direct Light using MIS、#714 Veach 1997 Fig 9.4 | BRDF sampling、light sampling、PDF 和 MIS 权重；重点是采样噪声和无偏估计。 |',
    '| 面积光近似 | #972 Area lights | 不完整路径追踪也能演示面积光高光：球灯/管灯在光源形体上找接近反射方向的点，并把光源角半径折算进有效 roughness。 |',
    '| Disney/path tracing | #997 Path Tracing (Disney BRDF)、#656 Path Tracing (Disney BSDF) | 多材质 lobe、渐进累积和真实路径采样；适合在理解前面公式后再读。 |',
    '',
    '#972 Area lights 应放在点光源与完整 path tracing 之间。它的价值是解释“光源有尺寸后，高光形状为什么变宽、为什么不再只指向光源中心”，而不是宣称它已经解决完整面积光积分。',
  ],
  'systems.texture-media': [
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
  'geometry.sdf-primitives-composition': [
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
    '#976、#982、#984 很适合一起读：它们都说明复杂造型往往来自“先建立稳定局部坐标，再在局部域里放细节”。#978 则说明只改距离度量也能显著改变风格。#980 用来单独学习时间维度：同一个 SDF 在快门期间不断变化，才能得到真正的几何运动模糊。',
  ],
  'natural.water-ocean': [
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
  'natural.clouds-fog-volume': [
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
    '#1000 Nox 应作为短代码云雾骨架读：基础空间距离 -> sine/fbm 扰动 -> 亮度累积 -> 动态范围压缩。不要把它和 #770 这种生产型体积云混在一个复杂度层级里。',
  ],
  'foundation.hash-random-noise': [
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
    '#974 Noise Holes 是本章很好的“噪声后处理链”样本：simplex noise 只是原料，真正的视觉来自阈值、重映射、层级量化、配色和偏移阴影。#987 Just snow 则展示 hash 如何替代粒子状态。',
  ],
  'material.postprocess-color': [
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
    '#995 应作为 god rays 的最小屏幕空间近似学习：它不是真实体积散射，而是“光源减遮挡 mask 的径向 blur”。读懂这一点后，再把 `BA()` 换成真实场景 buffer，就能理解 demo 与工程后处理的差别。',
  ],
  'foundation.shaping-2d': [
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
    '#967 适合和 #790 连读：#790 看函数本身，#967 看平滑速度积分后如何变成位移。#979 则是 2D 形状函数进入 VFX 的好例子，它的“机械裂缝”来自三角 cell、内心 wedge 和局部开合，而不是真正 3D 装甲。',
  ],
  'composition.style-illustration': [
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
  'composition.performance-codegolf': [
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
  'natural.space-planet-nebula': [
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

const visualPathScores: Array<[RegExp, ScoreSignal[]]> = [
  [/water|ocean|rain-droplets|caustics/, [score('natural.water-ocean', 22, '主分类是水体')]],
  [/terrain|vegetation/, [score('natural.terrain-landscape', 20, '主分类是地形/植被')]],
  [/sky-atmosphere/, [score('natural.clouds-fog-volume', 18, '主分类是天空大气')]],
  [/cosmic-sci-fi\.stars|cosmic-sci-fi\.nebula|planet|black-hole/, [score('natural.space-planet-nebula', 22, '主分类是宇宙/行星')]],
  [/energy-laser-plasma/, [score('natural.fire-energy', 20, '主分类是能量/等离子')]],
  [/glass|crystal|gem|liquid|slime/, [score('material.reflection-refraction-fresnel', 16, '主分类是透明/液体材质')]],
  [/wax-skin|organic-character/, [score('material.transparency-sss', 16, '主分类是有机/半透明材质')]],
  [/metal-pbr/, [score('material.pbr-brdf', 18, '主分类是 PBR/金属材质')]],
  [/abstract-pattern\.fractal/, [score('geometry.space-repetition-folding', 18, '主分类是分形')]],
  [/tiling|geometry-array/, [score('foundation.shaping-2d', 10, '主分类是图案几何')]],
  [/postprocess-media/, [score('material.postprocess-color', 18, '主分类是后处理')]],
  [/ui-game-education/, [score('systems.shader-app-game-ui', 18, '主分类是 UI/游戏/教学')]],
  [/architecture|mechanical|human-face|creature/, [score('composition.large-scene-organization', 12, '主分类是复杂对象/场景')]],
];

const techniquePathScores: Array<[RegExp, ScoreSignal[]]> = [
  [/geometry\.heightfield/, [score('geometry.heightfield-tracing', 22, '技术是高度场追踪')]],
  [/geometry\.sdf-raymarching/, [score('geometry.sdf-primitives-composition', 18, '技术是 SDF/Raymarching')]],
  [/geometry\.analytic-intersection/, [score('geometry.ray-setup-intersections', 18, '技术是解析几何求交')]],
  [/geometry\.voxel-grid/, [score('geometry.voxel-grid', 22, '技术是体素/网格遍历')]],
  [/geometry\.two-d-sdf|geometry\.curve-segment/, [score('foundation.shaping-2d', 14, '技术是 2D SDF/线段距离')]],
  [/procedural-signal\.(hash-random|noise|fbm|domain-warp|voronoi)/, [score('foundation.hash-random-noise', 12, '技术是程序信号')]],
  [/procedural-signal\.fractal-folding/, [score('geometry.space-repetition-folding', 20, '技术是分形/折叠')]],
  [/rendering-material\.reflection-refraction-fresnel/, [score('material.reflection-refraction-fresnel', 18, '技术是反射/折射/Fresnel')]],
  [/rendering-material\.pbr-brdf/, [score('material.pbr-brdf', 22, '技术是 PBR/BRDF')]],
  [/rendering-material\.subsurface-scattering/, [score('material.transparency-sss', 20, '技术是次表面散射')]],
  [/rendering-material\.volumetric-rendering/, [score('natural.clouds-fog-volume', 16, '技术是体积渲染')]],
  [/rendering-material\.path-tracing/, [score('composition.large-scene-organization', 12, '技术是路径追踪工程')]],
  [/postprocess/, [score('material.postprocess-color', 15, '技术是后处理')]],
  [/state-simulation\.(multi-pass|feedback-buffer|temporal-accumulation)/, [score('systems.multipass-feedback', 20, '技术是多 pass/反馈/时间累积')]],
  [/state-simulation\.(fluid|particles|reaction-diffusion|cellular-automata)/, [score('systems.simulation-fluid-particles', 22, '技术是模拟/粒子/反应扩散')]],
  [/media-input\.(music|sound|keyboard|mouse|mic|webcam)/, [score('systems.audio-interaction', 18, '技术是音频/输入交互')]],
  [/media-input\.(texture|cubemap|video)/, [score('systems.texture-media', 14, '技术是纹理/媒体输入')]],
];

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
  const [taxonomy, records, shaderTaxonomy, overrides] = await Promise.all([
    readJson<LearningTaxonomy>(taxonomyPath),
    readJson<KnowledgeRecord[]>(shaderIndexPath),
    readJson<ShaderTaxonomyFile>(shaderTaxonomyPath),
    readJson<LearningOverrideFile>(overridesPath).catch(() => ({
      schema_version: 1,
      reviewed_until_sequence: 0,
      entries: [],
    })),
  ]);

  const chapterByPath = flattenChapters(taxonomy);
  const stageByChapter = buildStageByChapter(taxonomy);
  const shaderTaxonomyById = new Map(shaderTaxonomy.records.map((record): [string, ShaderTaxonomyRecord] => [record.id, record]));
  const overrideById = new Map(overrides.entries.map((entry): [string, LearningOverride] => [entry.id, entry]));
  const knowledgeById = new Map(records.map((record): [string, KnowledgeRecord] => [record.id, record]));

  const learningRecords = records.map((record) => classifyRecord(record, shaderTaxonomyById.get(record.id), overrideById.get(record.id), chapterByPath, stageByChapter));
  learningRecords.sort((a, b) => a.sequence - b.sequence);

  const learningMap: LearningMapFile = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    taxonomy_source: 'curation/knowledge/learning-taxonomy-v1.json',
    override_source: 'curation/knowledge/learning-overrides.json',
    shader_index_source: 'curation/knowledge/generated/shader-index.json',
    shader_taxonomy_source: 'curation/knowledge/generated/shader-taxonomy.json',
    total: learningRecords.length,
    reviewed_count: learningRecords.filter((record) => record.review_status === 'manual_deep_read').length,
    reviewed_until_sequence: overrides.reviewed_until_sequence ?? 0,
    records: learningRecords,
    stages: renderStageStats(taxonomy, learningRecords),
  };

  await writeJson(outJsonPath, learningMap);
  await writeText(outJsonlPath, `${learningRecords.map((record) => JSON.stringify(record)).join('\n')}\n`);
  const bookFiles = renderBookFiles(taxonomy, learningMap);
  for (const file of bookFiles) {
    await writeText(resolve(repoRoot, file.path), file.content);
  }
  const teachingFiles = renderTeachingManualFiles(taxonomy, learningMap, knowledgeById);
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

function classifyRecord(
  record: KnowledgeRecord,
  taxonomy: ShaderTaxonomyRecord | undefined,
  override: LearningOverride | undefined,
  chapterByPath: Map<string, TaxonomyChapter>,
  stageByChapter: Map<string, TaxonomyStage>,
): LearningRecord {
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

  if (taxonomy) {
    for (const [pattern, signals] of visualPathScores) {
      if (pattern.test(taxonomy.primary_visual_path)) for (const signal of signals) add(signal);
    }
    for (const path of taxonomy.secondary_paths ?? []) {
      for (const [pattern, signals] of techniquePathScores) {
        if (pattern.test(path)) for (const signal of signals) add(signal);
      }
    }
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

  const difficulty = override?.difficulty ?? inferDifficulty(record, taxonomy, primary, passCount);
  const role = override?.role ?? inferRole(record, primary, difficulty);
  const priority = override?.priority ?? inferPriority(record, role, difficulty, ranked[0]?.[1].score ?? 0);
  const signals = ranked.flatMap(([, item]) => item.signals).slice(0, 12);
  const summary = firstNonEmpty(record.rewritten_summary, record.visual_summary, record.code_understanding);

  return {
    schema_version: 1,
    sequence: record.sequence,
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
    difficulty,
    role,
    priority,
    why_learn: compact(summary, 180),
    key_takeaways: takeawaysFor(record, chapter, taxonomy),
    prerequisites: prerequisitesFor(primary),
    practice_prompts: chapter.practice.slice(0, 3),
    visual_category: taxonomy?.primary_visual_label_path,
    technique_paths: taxonomy?.secondary_label_paths ?? [],
    preview_capability: record.preview_capability,
    review_status: override?.review_status ?? 'auto_from_deep_analysis',
    evidence: {
      score_signals: signals,
      manual_reasons: override?.reasons ?? [],
      summary_excerpt: compact(summary, 360),
    },
  };
}

function inferDifficulty(record: KnowledgeRecord, taxonomy: ShaderTaxonomyRecord | undefined, primary: string, passCount: number): number {
  let level = 2;
  if (record.topics?.includes('raymarching-sdf')) level += 1;
  if (record.topics?.includes('fractal-folding') || record.topics?.includes('volumetric-clouds')) level += 1;
  if (record.topics?.includes('multi-pass-feedback') || record.topics?.includes('simulation-fluid')) level += 1;
  if (record.topics?.includes('path-tracing')) level += 1;
  if (passCount > 1) level += 1;
  if ((taxonomy?.secondary_paths.length ?? 0) > 8) level += 1;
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

function takeawaysFor(record: KnowledgeRecord, chapter: TaxonomyChapter, taxonomy: ShaderTaxonomyRecord | undefined): string[] {
  const tips = (record.reusable_tips ?? []).filter(Boolean).slice(0, 4);
  if (tips.length >= 3) return tips;
  const additions = [
    `${chapter.title}：${chapter.goal}`,
    ...(taxonomy?.secondary_label_paths.slice(0, 2) ?? []),
  ];
  return unique([...tips, ...additions]).slice(0, 4);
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
    '这份书不是按“画面像什么”浏览，而是按“学习者应该拿它学什么”组织 1000 个 shader。每个 shader 只有一个主学习章节，另有若干辅助章节；主章节用于安排学习路线，辅助章节用于交叉索引。',
    '',
    '## 使用方法',
    '',
    '1. 先按阶段阅读：基础语言 -> 程序几何 -> 材质 -> 自然现象 -> 状态系统 -> 完整作品。',
    '2. 每章先看“核心样本”，再看“进阶/案例/封顶样本”。',
    '3. 遇到大型 shader，不要从第一行开始硬读；先定位 pass、相机、几何、材质、后处理，再回到章节练习。',
    '4. 当前分类由深读摘要全量生成，并叠加人工阅读覆盖；后续会继续按批次扩大人工覆盖范围。',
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
    indexLines.push(`| [第 ${stage.order} 卷：${stage.title}](shader-learning-book/${bookVolumeFileName(stage)}) | ${stat?.count ?? 0} | ${stage.goal.replace(/\|/g, '/')} |`);
  }
  indexLines.push(`| [附录 A：全部 Shader 按原始热度序号排列](shader-learning-book/appendix-all-shaders.md) | ${map.total} | 全量索引，适合按原始热门顺序查找。 |`);
  indexLines.push('');

  indexLines.push('## 深度教学手册', '');
  indexLines.push('轻量分卷用于快速浏览；真正的学习与拆解入口在 [Teaching Manual](teaching-manual/README.md)。');
  indexLines.push('这套手册按 28 个学习章节拆分，每章包含技术分布、同类 shader 合并阅读、案例做法拆解、独特亮点和对照阅读。');
  indexLines.push('');

  indexLines.push('## 首批人工阅读校正样本', '');
  indexLines.push(renderCompactRecordTable(reviewed.sort((a, b) => a.sequence - b.sequence), 60, 1), '');

  files.push({
    path: repoRelative(outBookPath),
    content: indexLines.join('\n'),
  });

  for (const stage of taxonomy.stages) {
    const lines: string[] = [
      `# ${stage.order}. ${stage.title}`,
      '',
      `[返回总目录](../shader-learning-book.md)`,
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
      lines.push(...chapter.concepts.map((concept) => `- ${concept}`), '');
      lines.push('### 练习目标', '');
      lines.push(...chapter.practice.map((item) => `- ${item}`), '');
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
    '[返回总目录](../shader-learning-book.md)',
    '',
    renderCompactRecordTable([...map.records].sort((a, b) => a.sequence - b.sequence), 1000, 2),
    '',
  ];
  files.push({
    path: repoRelative(resolve(outBookDir, 'appendix-all-shaders.md')),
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
    '1. 先读 [技术分布总览](00-technical-distribution.md)，建立全局地图。',
    '2. 再看 [整理质量与二次审计路线](01-curation-quality.md)，了解初次深读覆盖、预览缺口和复杂技术的后续复核重点。',
    '3. 进入对应学习阶段，按章节看“导学路线”和“技术簇与合并阅读”。',
    '4. 每个 shader 先看“做法拆解”和“独特亮点”，再打开深读原文和 GLSL 源码。',
    '5. 做练习时不要孤立看一个 shader，要顺着“对照阅读”比较同类实现。',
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
    path: repoRelative(resolve(outTeachingDir, 'README.md')),
    content: indexLines.join('\n'),
  });

  files.push({
    path: repoRelative(resolve(outTeachingDir, '00-technical-distribution.md')),
    content: renderTechnicalDistribution(taxonomy, map),
  });

  files.push({
    path: repoRelative(resolve(outTeachingDir, '01-curation-quality.md')),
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
      learning_map: 'curation/knowledge/generated/shader-learning-map.json',
      shader_index: 'curation/knowledge/generated/shader-index.json',
      taxonomy: 'curation/knowledge/learning-taxonomy-v1.json',
    },
    totals: {
      shaders: map.total,
      reviewed: map.reviewed_count,
      stages: taxonomy.stages.length,
      chapters: taxonomy.stages.reduce((sum, stage) => sum + stage.chapters.length, 0),
      files: files.length,
    },
    quality,
    entry: 'curation/knowledge/teaching-manual/README.md',
    quality_report: 'curation/knowledge/teaching-manual/01-curation-quality.md',
    technical_distribution: 'curation/knowledge/teaching-manual/00-technical-distribution.md',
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
    '[返回教学手册](README.md)',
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
  lines.push('## 高频技术路径', '', renderCountTable(topCountsFromValues(map.records.flatMap((record) => record.technique_paths), 30), '技术路径', '数量'), '');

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
    '[返回教学手册](README.md)',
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
    '[返回教学手册目录](../README.md)',
    '',
    `所属阶段：${ref.stage.title}`,
    '',
    ref.chapter.goal,
    '',
    '## 学习定位',
    '',
    '### 要掌握的概念',
    '',
    ...ref.chapter.concepts.map((concept) => `- ${concept}`),
    '',
    '### 练习目标',
    '',
    ...ref.chapter.practice.map((item) => `- ${item}`),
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
    renderCountTable(topCountsFromValues(chapterRecords.flatMap((record) => record.technique_paths), 12), '技术路径', '数量'),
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
    implementationForManual(record, source),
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
      records: items.sort((a, b) => b.priority - a.priority || a.sequence - b.sequence),
    }))
    .sort((a, b) => b.records.length - a.records.length || b.records[0].priority - a.records[0].priority || a.label.localeCompare(b.label));
}

function technicalSignature(record: LearningRecord): string {
  const secondary = record.secondary_chapter_titles.slice(0, 1);
  if (secondary.length > 0) return secondary.join(' + ');

  const techniques = record.technique_paths
    .filter((path) => !path.includes('/运行能力/'))
    .map((path) => path.split('/').slice(-1)[0])
    .slice(0, 2);
  if (techniques.length > 0) return techniques.join(' + ');

  return '本章核心技术';
}

function clusterCommonPoint(cluster: TechnicalCluster, chapter: TaxonomyChapter): string {
  const topTechniques = topCountsFromValues(cluster.records.flatMap((record) => record.technique_paths), 3)
    .map((item) => item.id)
    .join('、');
  const techniqueText = topTechniques ? ` 共享技术主要是 ${topTechniques}。` : '';
  return `${clusterAdviceFor(cluster.label)}${techniqueText} 本章目标仍然是：${chapter.goal}`;
}

function clusterAdviceFor(label: string): string {
  if (/高度场|海面|地形|单值表面/.test(label)) {
    return '这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。';
  }
  if (/SDF|Raymarching|距离场|基元|布尔/.test(label)) {
    return '这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。';
  }
  if (/折叠|分形|重复|镜像|IFS/.test(label)) {
    return '这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。';
  }
  if (/反射|折射|Fresnel|玻璃|水|晶体/.test(label)) {
    return '这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。';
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
  if (/文字|UI|游戏|交互|音频/.test(label)) {
    return '这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。';
  }
  return '这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。';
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

function chapterManualPath(ref: ChapterRef): string {
  return `${String(ref.stage.order).padStart(2, '0')}-${ref.stage.id}/${String(ref.chapterIndex + 1).padStart(2, '0')}-${ref.chapter.id}.md`;
}

function manualRecordLink(record: LearningRecord): string {
  return `#${record.sequence} ${escapeCell(record.name)} / ${escapeCell(record.zh_subtitle)}`;
}

function manualTags(record: LearningRecord): string {
  const tags = unique([
    ...record.secondary_chapter_titles,
    ...record.technique_paths.map((path) => path.split('/').slice(-1)[0]),
  ]).slice(0, 8);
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
    lines.push(`- ${cluster.label}：${cluster.records.length} 个。先读 ${representatives}，比较它们的几何入口、材质项、pass 分工和性能取舍。`);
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

function draftReviewFocus(record: LearningRecord, source: KnowledgeRecord | undefined): string {
  const functions = extractFunctionNames(source).slice(0, 6);
  const functionText = functions.length > 0 ? `核对 ${functions.join('、')} 的职责` : '核对核心函数和 mainImage 数据流';
  const techniqueText = record.technique_paths.length > 0
    ? `确认 ${record.technique_paths.slice(0, 3).join('、')} 是否真的构成画面主体`
    : '确认当前技术标签是否对应画面主体';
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
  return `${String(stage.order).padStart(2, '0')}-${stage.id}.md`;
}

function readingAdviceFor(chapterPath: string): string {
  if (chapterPath.startsWith('foundation.')) return '先看最终画面和 `mainImage`，再找坐标变换、mask、调色函数。不要急着读所有宏，先把每个像素如何变色讲清楚。';
  if (chapterPath.startsWith('geometry.')) return '先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。';
  if (chapterPath.startsWith('material.')) return '先固定几何，只观察材质函数：normal、shadow、Fresnel、BRDF、透明和后期。适合做 A/B 截图比较每个项打开前后的变化。';
  if (chapterPath.startsWith('natural.')) return '先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。';
  if (chapterPath.startsWith('systems.')) return '先画 pass 数据流：每个 buffer 存什么、读哪一帧、Image pass 如何显示。状态系统不要只看最终画面，要看初始化、更新、衰减和交互输入。';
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
