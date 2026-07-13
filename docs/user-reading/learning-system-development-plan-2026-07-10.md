# Shader 学习系统开发计划

更新时间：2026-07-13

这份计划从 [阶段暂停与学习价值复盘](paused-progress-and-learning-value-review-2026-07-10.md) 落盘而来，用于指导后续长期开发。目标不是继续堆列表，而是把 1000 个 Shadertoy 案例整理成零基础学习者能进入、AI 能检索调用、前端能展示和改写的知识系统。

## 当前基线

- 1000 个 shader 已有深读文档和质量审计记录。
- 1000 个 shader 已进入学习地图。
- 深度教学手册覆盖 6 个阶段、28 个章节。
- 733 个深读文档已有“前端展示建议”。
- 406 个深读文档已有“学习拆解与前端展示补充”。
- 前端完整可预览 914 个，视觉可读但非完整能力预览 86 个。

## 开发目标

1. 让零基础同学能先理解 fragment shader、GLSL、坐标、颜色、形状、纹理、输入和调试。
2. 让每个技术专题都有明确的代表案例、变体案例、边界案例和练习路线。
3. 让 AI 检索不只是返回相似标签，而能返回概念、案例、对比、代码路径和改写建议。
4. 让前端从“shader 列表查看器”升级成“学习导航 + 案例拆解 + 可预览实验台”。
5. 让技术标签从宽泛召回变成核心/辅助/运行/噪声分层展示。

## 长期执行原则

长期任务的核心产物是教学手册、技术簇、案例对照和 AI 可索引知识块。单个 shader 的“学习拆解与前端展示补充”是证据层和前端展示层，不应成为唯一进度指标。

连续执行时，优先把时间花在全量材料的真实阅读和横向综合上：从已有深读文档、章节、源码摘要、pass/input 结构里找出一类 shader 的共同骨架，再写出读者能学习的解释、案例差异、边界和练习。版本保存只在完整教学主题收口时进行，用来记录清晰成果。

循环任务的正确粒度是一个教学主题，而不是一串状态更新。每个主题都要读一组真实案例，合并相似做法，指出关键差异、独特亮点、学习前置和可改写方向，再把结果写进手册、技术簇、案例对照或 AI chunk 设计。

这份计划以 [阶段暂停与学习价值复盘](paused-progress-and-learning-value-review-2026-07-10.md) 为当前锚点。后续循环任务的主要消耗应放在读懂已有 1000 个 shader 数据：深读文档、源码结论、pass/input、运行能力、渲染截图、章节归属和相似案例索引。批次产物要能提升“怎么学”和“怎么查”的质量，而不是只留下状态记录。

效率约束：长期任务不是通过频繁 git status、暂存、提交、改 prompt 或刷新状态来体现进度。流程动作只在它们能帮助恢复、检查入口或保存完整教学成果时出现；主时间必须用于阅读已有 shader 数据、比较相似案例、写出可学习的解释和案例差异。一个主题没有形成教材层成果前，不应因为到了某个时间点就切碎保存。

执行时以“教学手册质量”作为主进度。每一批先问清楚：这一组 shader 的共同技术骨架是什么；哪些案例只是同一做法的变体，哪些案例有独特亮点；零基础读者应该按什么顺序读；AI 或前端应该如何索引这些差异。读懂这些问题以后再写文档，落盘内容优先进入教学手册、技术簇、案例对照、练习路线或 AI chunk 结构。

连续任务校准：

- 以 [阶段暂停与学习价值复盘](paused-progress-and-learning-value-review-2026-07-10.md) 作为长期任务的主合同。
- 连续运行的核心动作是阅读、比较、归纳、写作和修订教材。主要进度看教学手册、技术簇、案例对照、AI chunk 和前端学习视图是否变得更准确、更细、更可学。
- 每批围绕一个真实教学主题展开，先横向读足代表案例、变体案例和边界案例，再落盘手册、技术簇、案例对照、AI chunk 或前端学习视图。
- 5 小时刷新、心跳和自动唤起只负责恢复执行；恢复后继续当前主题，不把时间间隔切成独立的小任务。
- Git 提交按完整主题批次收口。一个批次形成清晰教学产物后，再集中检查入口、生成脚本、链接、必要命令和变更边界，并用一次提交保存；暂存区不用来保存半成品进度，提交频率也不作为长期任务进度。

主题批次的阅读底线：

- 读代表案例，确认最小学习路径。
- 读相似变体，合并其实相同的实现套路。
- 读边界案例，说明资源依赖、预览缺口、运行限制和容易误分的原因。
- 读相邻技术簇，避免把纹理、体积、SDF、后处理、反馈、音频等概念混成宽泛标签。
- 写作时要能回答：这类 shader 的技术骨架是什么，哪些 shader 最适合先学，哪些只是高质量参考，哪些适合改写，哪些需要警惕素材或运行条件。

推荐的批次节奏：

| 环节 | 目标 | 产出 |
|---|---|---|
| 选题 | 从一个学习问题或技术簇出发 | 明确本批要回答的问题 |
| 阅读 | 横向读相关章节、技术簇、代表深读文档和必要源码摘要 | 案例共同骨架、差异、边界 |
| 综合 | 合并相似做法，区分最小例、标准例、变体例、边界例 | 教学结构和案例对照 |
| 落盘 | 写进教学手册、技术簇、AI chunk 或前端学习视图 | 可阅读、可检索、可展示的成果 |
| 收口 | 教学成果完整后集中检查入口、生成脚本、必要命令和变更边界 | 一次阶段性保存记录 |

每个开发批次应围绕一个教学问题展开，例如：

- 这类 shader 的核心技术骨架是什么。
- 哪些案例是最小例、标准例、变体例和边界例。
- 相似案例之间的真实差异是什么。
- 零基础学习者要先补哪些 GLSL、坐标、形状、材质或 pass 概念。
- 哪些技术可以安全改写，哪些依赖特定素材、版权、帧历史或 demo 取舍。

保存节奏按完整主题批次收口。批次内可以连续阅读、比较和落盘；等教学解释、技术簇、案例对照或前端学习视图形成完整成果后，再集中检查并保存一次。

Git 提交只作为主题成果的保存记录。一个提交应对应一个能被用户阅读或系统消费的教学产物，例如一个技术簇判别地图、一组案例对照、一个前端学习视图或一次 AI chunk 结构改进。提交说明要体现新增的学习价值。

如果本轮主要改动只是状态、计划或 prompt，而没有同步产生教材、技术簇、案例对照、AI chunk 或前端学习视图改进，应把它视为校准动作，不应重复发生。后续立即回到真实阅读和教学手册建设。

长期产出的验收方式：

- 教学手册能把一组 shader 的共同骨架、关键差异、代表案例、边界案例和练习路线讲清楚。
- 技术簇能指导用户从最小例走到标准例，再读高质量参考和容易误解的边界例。
- 单个 shader 深读补充能反向支撑手册判断，而不是孤立堆模板段落。
- 前端和 AI 索引能把“我要学/改一个效果”的问题导向可读章节、代表 shader、源码和预览。
- 每次阶段保存对应一个完整教学主题，记录信息要能看出本批次新增了什么学习价值。

## 阶段 1：补 GLSL 零基础前置课

状态：首轮已完成，后续随案例复盘继续补例子。

交付物：

- `curation/knowledge/teaching-manual/00-glsl-primer/README.md`
- `01-fragment-mental-model.md`
- `02-types-functions-swizzle.md`
- `03-coordinates-color.md`
- `04-shaping-masks-aa.md`
- `05-texture-inputs.md`
- `06-debugging-reading.md`

完成标准：

- 教学手册入口把 primer 放在 6 个自动生成阶段之前。
- `docs/teaching-manual.md` 说明 primer 是手写稳定前置课。
- 用户阅读入口能直接指向 primer。
- 每篇文档都绑定 2-5 个已有 shader 案例，避免脱离语料库。

## 阶段 2：技术簇规范

状态：进行中，已完成多批手写技术簇。

最新进展：

- `sdf-composition.md` 已补“SDF 学习判别地图”，按最小 sphere tracing 骨架、可读入门与材质 ID、基元词典与 CSG、渲染配套与调试骨架、曲线和路径局部坐标、空间重复/折叠/度量替换、纹理位移与非严格 SDF、SDF 抗锯齿与细结构过滤、机械结构与时间采样、复杂角色和大型场景、SDF 与 traversal 混合边界重排学习入口。这个簇后续应继续围绕“距离函数协议 -> 局部坐标/组合 -> 采样稳定性 -> 工程组织”的顺序补案例对照。
- `water-ocean.md` 已补“水体学习判别地图”，按无限海面高度场、海岸/河流/浅水系统、屏幕空间雨窗/涟漪折射、透明/体积水、水下氛围/光束、焦散/水光辅助纹理、风格化水花/图形水效、微缩/舷窗/叙事水体和物体交互/漂浮近似重排学习入口。这个簇后续应继续围绕“水的结构职责 -> 求交/法线 -> 材质/路径 -> 场景/后期/叙事”的顺序补案例对照。
- `terrain-heightfield.md` 已补“地形学习判别地图”，按普通高度场、三角高度场 traversal、侵蚀算法/heightmap 工具、交互式地形工具链、路径空间/SDF 地貌和大型自然场景管线重排学习入口。这个簇后续应继续围绕“地表数据结构 -> 求交 -> 材质/状态 -> 镜头/管线”的顺序补案例对照。
- `clouds-volume.md` 已补“云雾学习判别地图”，按参与介质公式课、入门密度云、单朵体积云管线、无纹理厚云层、大气散射、生产天空 LUT、高成本随机体积路径追踪和短代码雾洞重排学习入口。这个簇后续应继续围绕“密度来源 -> 光照/采样模型 -> 缓存/稳定策略 -> 物理边界”的顺序补案例对照。
- `noise-fbm-domain-warp.md` 已补“噪声学习判别地图”，按 Hash/RNG、连续噪声、fBM 与材质语义、Domain Warp、Voronoi/Cellular、Tileable 3D 体积资产、Derivative/Curl/Feedback、噪声转图形语义和 Noise-assisted SDF 边界重排学习入口。这个簇后续应继续围绕“随机基元 -> 连续场 -> 多尺度语义 -> 坐标/距离放大器 -> 领域用途”的顺序补案例对照。
- `reflection-refraction.md` 已补“透明材质学习判别地图”，按快速 cubemap 透明球、Fresnel/TIR/Beer 基础光路、透明 SDF 出口追踪、ray stack、多介质容器、屏幕水膜、角膜/湿表面、体积晶体、抽象液态玻璃、光谱路径追踪和 reflection-only 边界重排学习入口。这个簇后续应继续围绕“视觉透明感 -> 介质光路 -> 内外边界 -> 多介质状态 -> 体积内容 -> 路径采样成本”的顺序补案例对照。
- `pbr-brdf.md` 已补“PBR/BRDF 学习判别地图”，按 Microfacet 公式课件、传统 BRDF 参数实验室、最小直接光 PBR、Shadertoy IBL 材质实验台、完整 split-sum IBL、PBR 静物/产品级综合、直接光 MIS、实时面积光高光近似、Disney BRDF path tracer、Disney BSDF 透明状态、光谱透明和入门 path tracing 边界重排学习入口。这个簇后续应继续围绕“公式分量 -> 光照输入 -> 环境预计算 -> 采样估计器 -> 路径状态 -> 产品管线”的顺序补案例对照。
- `postprocess-color.md` 已补“后处理学习判别地图”，按解析 glow、屏幕 bloom、普通 blur、后处理 DOF、时间采样 motion blur、解析几何 motion blur、dither/量化/感知混色、CRT/LCD/像素艺术显示管线、VCR/glitch、screen-space god rays、lens flare 和 NPR/描边/局部后处理重排学习入口。这个簇后续应继续围绕“输入通道 -> 采样方向 -> 中间 buffer -> 色彩空间 -> 摄影/显示边界”的顺序补案例对照。
- `audio-interaction.md` 已补“音频与交互学习判别地图”，按音频输入契约、频谱到 2D 图元、频谱进入 SDF/几何、音频进入数学参数、Sound pass 入门合成、完整编曲、外部 musicstream、音频数据通道、权利敏感音乐、鼠标/键盘输入契约和交互状态边界重排学习入口。这个簇后续应继续围绕“输入来源 -> 数据契约 -> 映射目标 -> 运行资源 -> 前端调试与降级”的顺序补案例对照。
- `multipass-feedback.md` 已补“多 Pass 与反馈学习判别地图”，按 Pass 图与数据契约、算法中间场、屏幕空间残影反馈、标量场反馈、粒子/关系状态表、交互浏览器状态、GI 缓存、采样复用与重投影、denoising 管线、程序函数/heightmap 预计算、神经网络特征图和完整应用状态边界重排学习入口。这个簇后续应继续围绕“纹理里存什么 -> 谁读上一帧 -> 如何初始化/reset -> 如何调试中间量 -> 最终 Image 如何解释状态”的顺序补案例对照。
- `texture-media.md` 已补“纹理与媒体学习判别地图”，按基础采样、去重复与导数保持、程序纹理 footprint、纹理写入 SDF、视频/图片几何、2D 纹理伪体积、cubemap 环境重投影、cubemap/atlas 体数据缓存、生成 atlas 与多 pass 媒体健康、视频亮度 mask、字符化、自定义资源清单和音频/媒体流数据重排学习入口。这个簇后续应继续围绕“channel 角色 -> 数据进入颜色/几何/状态/缓存 -> 资源 manifest -> 预览诊断 -> 可改写路径”的顺序补案例对照。
- `simulation-fluid-particles.md` 已补“流体、粒子与模拟系统学习判别地图”，按状态字典、标量波场、反应扩散、轻量反馈流体、交互墨迹、不可压流体、MIP/LBM solver、守恒像素粒子输运、SPH 粒子液体、各向异性表面重建、格点水文、生态反馈、离散状态机历史、3D 体素流体、流场焦散/音画效果和全球多场科学叙事重排学习入口。这个簇后续应继续围绕“状态变量 -> 更新规则 -> 初始化/reset -> 显示层 -> 物理边界 -> 负例调试”的顺序补案例对照。
- `shader-app-game-ui.md` 已补“Shader 内应用、小游戏、GUI 与文字系统学习判别地图”，按输入契约、数字/短文本调试、固定 texel 控件、GUI runtime、视觉 HUD/绘图库、长文本/矢量/SDF 字体、字符显存/终端 VM、规则小游戏、完整 shader 游戏、体素/Doom/Marble runtime 和 CNN/GPGPU 数据应用重排学习入口。这个簇后续应继续围绕“输入从哪里来 -> 状态存在哪里 -> UI/业务是否分层 -> 文字和资源如何进入 -> 最终截图能否证明系统正确”的顺序补案例对照和前端 inspector。
- `shader-engine-runtime.md` 已补“Shader 内引擎工程学习判别地图”，按固定 texel 状态表、bit-packed 离散状态、tile/sprite 回合制 runtime、字符显存/终端 VM、可编辑体素世界、sector/brush/CSG 老 FPS、SDF 物理游戏、程序资源缓存、时间轴复刻与数据转换工程重排学习入口。这个簇后续应继续围绕“运行时类型 -> 状态位置 -> 资源初始化 -> 世界数据结构 -> 渲染后端 -> present/UI -> 可回放验证”的顺序补案例对照和前端 runtime inspector。
- `style-illustration.md` 已补“风格化学习判别地图”，按平面海报/2D 分层插画、纸雕/2.5D 舞台、2D SDF 矢量角色、程序笔刷/点描/水彩、3D/SDF 到 NPR、复古屏幕/像素风和固定视角程序插画重排学习入口。这个簇后续应继续围绕“风格来源 -> 中间 buffer -> 线索来自几何还是图像 -> 授权/致敬边界 -> 前端分层实验台”的顺序补案例对照。
- `large-scene-organization.md` 已补“大型场景组织学习判别地图”，按材质 ID 与小型场景模块、程序城市空间索引、路径骨架与镜头、自然大场景层级、语义对象 SDF、程序角色、短片工程、行星/飞行/VR、portal 非欧拓扑、综合自然渲染工程和大型场景边界重排学习入口。这个簇后续应继续围绕“复杂度来源 -> 语义模块 -> 空间加速/proxy -> 材质 ID -> 镜头/时间轴 -> pass/后期 -> 调试层”的顺序补案例对照。
- `cinematic-cues-fixed-camera.md` 已补“固定镜头与电影化 cue 学习判别地图”，按 CineShader 合成素材、固定摄影镜头、固定海报/参考图复刻、cue sheet 叙事短片、4k intro/BPM 段落、路径飞行、painted-to-camera 角色/插画和室内外明暗叙事重排学习入口。这个簇后续应继续围绕“镜头是否固定 -> 时间是否是主体 -> 声音数据契约 -> 层级/构图 -> 可抽帧/可调试视图”的顺序补案例对照和前端 timeline/layer inspector。

为 28 个章节沉淀稳定技术簇。每个技术簇固定包含：

- 学习问题：这个簇解决什么。
- 最小案例：最适合初学者打开的 shader。
- 标准案例：最能代表该技术的 shader。
- 变体案例：另一种实现路径。
- 边界案例：容易误分或容易误解的 shader。
- 练习：从复刻到改写的 2-4 个任务。
- 前端展示建议：哪些中间量、pass、参数应被可视化。

优先章节：

1. `04-natural/01-water-ocean.md` -> `technical-clusters/water-ocean.md`
2. `02-geometry/02-sdf-primitives-composition.md` -> `technical-clusters/sdf-composition.md`
3. `03-material/02-reflection-refraction-fresnel.md` -> `technical-clusters/reflection-refraction.md`
4. `03-material/03-pbr-brdf.md` -> `technical-clusters/pbr-brdf.md`
5. `05-systems/03-audio-interaction.md` -> `technical-clusters/audio-interaction.md`
6. `05-systems/01-multipass-feedback.md` -> `technical-clusters/multipass-feedback.md`
7. `01-foundation/03-hash-random-noise.md` -> `technical-clusters/noise-fbm-domain-warp.md`
8. `04-natural/03-clouds-fog-volume.md` -> `technical-clusters/clouds-volume.md`
9. `04-natural/02-terrain-landscape.md` 和 `02-geometry/04-heightfield-tracing.md` -> `technical-clusters/terrain-heightfield.md`
10. `03-material/05-postprocess-color.md` -> `technical-clusters/postprocess-color.md`
11. `03-material/05-postprocess-color.md` 和 `05-systems/05-shader-app-game-ui.md` -> `technical-clusters/retro-media-pipeline.md`
12. `02-geometry/03-space-repetition-folding.md` -> `technical-clusters/space-repetition-folding.md`
13. `02-geometry/05-voxel-grid.md` -> `technical-clusters/voxel-grid.md`
14. `05-systems/04-texture-media.md` -> `technical-clusters/texture-media.md`
15. `05-systems/04-texture-media.md` -> `technical-clusters/media-dependency-pipeline.md`
16. `05-systems/02-simulation-fluid-particles.md` -> `technical-clusters/simulation-fluid-particles.md`
17. `05-systems/05-shader-app-game-ui.md` -> `technical-clusters/shader-app-game-ui.md`
18. `05-systems/05-shader-app-game-ui.md` 和 `06-composition/04-remake-demoscene.md` -> `technical-clusters/shader-engine-runtime.md`
19. `06-composition/01-style-illustration.md` -> `technical-clusters/style-illustration.md`
20. `06-composition/02-large-scene-organization.md` -> `technical-clusters/large-scene-organization.md`
21. `06-composition/02-large-scene-organization.md` -> `technical-clusters/cinematic-cues-fixed-camera.md`
22. `06-composition/03-performance-codegolf.md` -> `technical-clusters/performance-codegolf.md`
23. `06-composition/03-performance-codegolf.md` -> `technical-clusters/short-code-expansion-training.md`
24. `06-composition/04-remake-demoscene.md` -> `technical-clusters/remake-demoscene.md`
25. `05-systems/03-audio-interaction.md` 和 `05-systems/05-shader-app-game-ui.md` -> `technical-clusters/input-state-controls.md`

## 阶段 3：标签置信度分层

状态：已开始，学习导航首轮已接入 Web 查看器。

现有技术标签召回率高，但会把弱相关词打进前端展示。后续需要把标签拆成四类：

| 类别 | 前端默认展示 | 用途 |
|---|---|---|
| 核心技术 | 是 | 学习主线，例如高度场海面、SDF 角色、体积云。 |
| 辅助技术 | 折叠 | 补充画面可信度，例如 AO、tone map、Fresnel。 |
| 运行能力 | 是 | audio、video、volume、keyboard、mouse、complete preview。 |
| 噪声标签 | 隐藏或低权重 | 关键词误触发、旧摘要污染、泛 topic 污染。 |

第一批手动校正目标：

- `Ms2SD1-Seascape`：核心应是高度场海面、水体着色、Fresnel 反射；弱化 SSS、体积、多 pass。
- `Xds3zN-Raymarching_-_Primitives`：核心应是 SDF 基元图鉴，不应被分形标签主导。
- `NddSzl-Synthwave_song_sound_`：核心应是 Sound pass 编曲和音画同步。
- `slccDX-CURIOUS_CRYSTAL`：核心应是透明晶体、折射、内部密度和体积散射。

## 阶段 4：证据层深度补充

状态：进行中，上一批 6 个条目已完成统一补充段落；后续补充应优先服务于技术簇、教学手册和前端学习视图。

下一批：

1. `3dGSWR-Sphere_FBM_Terrain.md`
2. `3dl3RH-GRIS_Pause_Menu.md`
3. `3dlfWs-STARRY_NIGHT.md`
4. `3dlSzs-GLSL_Auto_Tetris.md`
5. `3dtBWX-Cube_Circle_Sketch.md`
6. `3dVfDc-Decorated_Christmas_Spiral.md`

每个条目补充格式：

```md
## 学习拆解与前端展示补充

- 推荐学习定位：...
- 前端分层建议：...
- 关键运行展示：...
- 参数实验建议：...
- 前端展示建议：...
```

使用方式：

- 当一个技术簇缺少代表案例证据时，优先补相关 shader 的学习拆解段落。
- 当教学手册要写横向对照时，先读 5-12 个相关深读文档，再挑最能说明差异的条目补证据。
- 当只是按文件名机械推进时，应检查是否能同时沉淀一个教学主题；不能沉淀时，先回到技术簇或手册综合。

## 阶段 5：前端学习视图

状态：已开始，学习导航首轮已接入 Web 查看器。

核心 UI 改造：

- shader 详情页顶部增加“本 shader 学什么”卡片。
- 展示前置阅读路径。
- 展示同类案例差异表。
- 展示核心函数和 pass 图入口。
- 默认展示核心技术和运行能力，弱相关辅助标签折叠。
- 对用户备注继续自动保存。

已完成首轮：

- 在中文分析页的学习导航区展示“本 shader 学什么”摘要。
- 展示 GLSL 入门、主章节、辅助章节和相关技术簇入口。
- 展示核心实现、辅助/输入、运行能力三层技术标签。
- 展示 Pass、输入、Pass 名称和本地源码入口。
- 展示 renderpass 数据流图，标出 iChannel 输入、buffer 来源、自反馈、媒体/键盘/纹理依赖，并支持按 pass 跳源码。
- 展示输入与状态调试面板，按鼠标、键盘、音频、buffer 状态和媒体依赖给出数据契约、调试动作和人工测试清单。
- 展示静态相似索引里的同类案例对照入口。

数据来源：

- `curation/knowledge/generated/shader-learning-map.json`
- `curation/knowledge/generated/shader-index.json`
- `curation/knowledge/generated/related-index.json`
- `curation/deep-generated/shaders/*.md`
- 后续新增的技术簇定义。

## 阶段 6：AI 检索 chunk 化

状态：首轮已开始，已新增 `npm run knowledge:chunks` 生成 concept/case/comparison/risk 四类 AI 学习 chunk，并用 `npm run knowledge:chunk-query` 支持按问题、类型、shader、章节和预览能力查询。

把知识库拆成更适合 AI 调用的 chunk：

- 概念 chunk：Fresnel、heightfield tracing、fBM、feedback buffer。
- 案例 chunk：单个 shader 的做法、亮点、边界。
- 对比 chunk：同类 shader 差异表。
- 代码 chunk：关键 GLSL 函数、pass 图、输入输出。
- 风险 chunk：外部媒体、版权、预览缺口、平台限制。

完成后，AI 查询“我要一个液态玻璃效果”“黄色海面加云层”“音频控制分形”时，应返回可执行的改写路径，而不是只有相似 shader 列表。

## 当前执行顺序

1. 完成阶段 1 的 `00-glsl-primer`。
2. 把 primer 入口接入教学手册、用户阅读入口和生成脚本。
3. 继续细化二级技术簇和教学手册横向综合：已落盘技术簇内的案例对照、AI 检索 chunk 化。
4. 围绕当前技术簇补证据层深读段落；下一候选批次是 `3dGSWR` 批次。
5. 继续前端学习视图二期：核心函数自动抽取、Pass 图可视化、章节内路线筛选。
