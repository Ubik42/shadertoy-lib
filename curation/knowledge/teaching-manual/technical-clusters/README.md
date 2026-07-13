# 技术簇规范

[返回教学手册目录](../README.md)

技术簇是介于“章节”和“单个 shader”之间的学习层。章节告诉你大方向，单个 shader 给你具体实现；技术簇负责把相似案例合并比较，说明先读哪个、差异在哪里、哪些误解要避免、前端应该展示哪些中间量。

## 已落盘技术簇

| 章节 | 技术簇文档 | 对应章节 |
|---|---|---|
| 水体与海面 | [water-ocean.md](water-ocean.md) | [04-natural/01-water-ocean.md](../04-natural/01-water-ocean.md) |
| SDF 基元与组合 | [sdf-composition.md](sdf-composition.md) | [02-geometry/02-sdf-primitives-composition.md](../02-geometry/02-sdf-primitives-composition.md) |
| 空间重复/折叠/分形距离估计 | [space-repetition-folding.md](space-repetition-folding.md) | [02-geometry/03-space-repetition-folding.md](../02-geometry/03-space-repetition-folding.md) |
| 体素/网格遍历/DDA | [voxel-grid.md](voxel-grid.md) | [02-geometry/05-voxel-grid.md](../02-geometry/05-voxel-grid.md) |
| 透明/折射/Fresnel | [reflection-refraction.md](reflection-refraction.md) | [03-material/02-reflection-refraction-fresnel.md](../03-material/02-reflection-refraction-fresnel.md) |
| PBR/BRDF/面积光/路径采样 | [pbr-brdf.md](pbr-brdf.md) | [03-material/03-pbr-brdf.md](../03-material/03-pbr-brdf.md) |
| Bloom/景深/运动模糊/风格化后期 | [postprocess-color.md](postprocess-color.md) | [03-material/05-postprocess-color.md](../03-material/05-postprocess-color.md) |
| 复古媒体管线/像素调色/CRT-VHS | [retro-media-pipeline.md](retro-media-pipeline.md) | [03-material/05-postprocess-color.md](../03-material/05-postprocess-color.md) |
| 音频与交互 | [audio-interaction.md](audio-interaction.md) | [05-systems/03-audio-interaction.md](../05-systems/03-audio-interaction.md) |
| 输入通道/事件边沿/状态调试 | [input-state-controls.md](input-state-controls.md) | [05-systems/03-audio-interaction.md](../05-systems/03-audio-interaction.md)、[05-systems/05-shader-app-game-ui.md](../05-systems/05-shader-app-game-ui.md) |
| 多 Pass 与反馈 | [multipass-feedback.md](multipass-feedback.md) | [05-systems/01-multipass-feedback.md](../05-systems/01-multipass-feedback.md) |
| 纹理/Cubemap/视频/Volume/外部媒体 | [texture-media.md](texture-media.md) | [05-systems/04-texture-media.md](../05-systems/04-texture-media.md) |
| 媒体输入依赖/资源语义/本地预览诊断 | [media-dependency-pipeline.md](media-dependency-pipeline.md) | [05-systems/04-texture-media.md](../05-systems/04-texture-media.md) |
| 流体/粒子/反应扩散/元胞自动机 | [simulation-fluid-particles.md](simulation-fluid-particles.md) | [05-systems/02-simulation-fluid-particles.md](../05-systems/02-simulation-fluid-particles.md) |
| Shader 应用/小游戏/GUI/文字系统 | [shader-app-game-ui.md](shader-app-game-ui.md) | [05-systems/05-shader-app-game-ui.md](../05-systems/05-shader-app-game-ui.md) |
| Shader 内引擎工程/状态纹理/运行时架构 | [shader-engine-runtime.md](shader-engine-runtime.md) | [05-systems/05-shader-app-game-ui.md](../05-systems/05-shader-app-game-ui.md) |
| 风格化插画/海报/NPR/笔触 | [style-illustration.md](style-illustration.md) | [06-composition/01-style-illustration.md](../06-composition/01-style-illustration.md) |
| 大型场景/材质 ID/模块化/镜头 | [large-scene-organization.md](large-scene-organization.md) | [06-composition/02-large-scene-organization.md](../06-composition/02-large-scene-organization.md) |
| CineShader/固定镜头/时间轴短片 | [cinematic-cues-fixed-camera.md](cinematic-cues-fixed-camera.md) | [06-composition/02-large-scene-organization.md](../06-composition/02-large-scene-organization.md) |
| 性能/压缩表达/Code Golf/Demoscene | [performance-codegolf.md](performance-codegolf.md) | [06-composition/03-performance-codegolf.md](../06-composition/03-performance-codegolf.md) |
| 短码展开训练/变量还原/可读改写 | [short-code-expansion-training.md](short-code-expansion-training.md) | [06-composition/03-performance-codegolf.md](../06-composition/03-performance-codegolf.md) |
| 公式意象/密度积分/短码飞行隧道 | [formula-density-tunnels.md](formula-density-tunnels.md) | [06-composition/03-performance-codegolf.md](../06-composition/03-performance-codegolf.md) |
| 复刻/致敬/完整 demo/工程案例 | [remake-demoscene.md](remake-demoscene.md) | [06-composition/04-remake-demoscene.md](../06-composition/04-remake-demoscene.md) |
| Hash/噪声/fBM/域扭曲 | [noise-fbm-domain-warp.md](noise-fbm-domain-warp.md) | [01-foundation/03-hash-random-noise.md](../01-foundation/03-hash-random-noise.md) |
| 云雾烟与体积积分 | [clouds-volume.md](clouds-volume.md) | [04-natural/03-clouds-fog-volume.md](../04-natural/03-clouds-fog-volume.md) |
| 地形、高度场与自然场景 | [terrain-heightfield.md](terrain-heightfield.md) | [04-natural/02-terrain-landscape.md](../04-natural/02-terrain-landscape.md) |
| 程序星空/行星/宇宙背景 | [space-celestial-backgrounds.md](space-celestial-backgrounds.md) | [04-natural/05-space-planet-nebula.md](../04-natural/05-space-planet-nebula.md) |

## 固定字段

每个技术簇尽量包含：

- 学习问题：这个簇解决什么。
- 最小案例：最适合初学者打开的 shader。
- 标准案例：最能代表该技术的 shader。
- 变体案例：另一种实现路径。
- 边界案例：容易误分或容易误解的 shader。
- 常见误解：需要主动纠正的概念。
- 练习路线：从复刻到改写。
- 前端展示建议：哪些中间量、pass、参数应被可视化。

## 后续用途

- 前端详情页可以展示“当前 shader 所属技术簇”和同簇对照。
- AI 检索可以先命中技术簇，再返回代表案例和改写路径。
- 自动技术标签可以用技术簇做降噪：弱相关标签折叠，核心技术前置。
