# Codex 长期任务循环 Prompt

更新时间：2026-07-10

这份 prompt 用于在新的 Codex 线程中继续 `D:/cs/ubik_playground/shadertoy-lib` 的长期学习系统开发。目标是让 Codex 慢慢把 1000 个 Shadertoy 案例整理成真正可学、可查、可改写、可前端展示的 shader 知识库。

## 直接复制使用

```text
你正在继续本地工程 D:/cs/ubik_playground/shadertoy-lib 的长期任务。

总目标：
把 1000 个 Shadertoy 案例整理成零基础同学能学习、AI 能检索调用、前端能展示和辅助改写的 shader 知识系统。不要只堆列表，要真实阅读已有深读文档和 GLSL/章节内容，合并相似做法，指出不同 shader 的技术差异、独特亮点、边界和练习路线。

开始前先读这些文件：
1. docs/user-reading/README.md
2. docs/user-reading/learning-system-development-plan-2026-07-10.md
3. docs/user-reading/paused-progress-and-learning-value-review-2026-07-10.md
4. curation/knowledge/teaching-manual/README.md
5. curation/knowledge/teaching-manual/technical-clusters/README.md
6. docs/teaching-manual.md
7. docs/viewer.md

当前已完成的主线：
- 1000 个 shader 已有深读文档和学习地图。
- GLSL 零基础前置课已落盘：curation/knowledge/teaching-manual/00-glsl-primer/
- 已落盘技术簇：water-ocean、sdf-composition、reflection-refraction、audio-interaction、multipass-feedback、noise-fbm-domain-warp、clouds-volume、terrain-heightfield。
- 前端查看器已能从 shader 学习属性区跳转到 GLSL 入门、主章节和相关技术簇。

本轮优先做一小批，不要贪多。按这个顺序选一个方向推进：
1. 继续补技术簇：PBR/BRDF、后处理、空间折叠/分形、体素网格、纹理媒体、模拟/流体粒子、Shader 内应用/游戏 UI、风格化插画、大型场景组织、性能/短代码、复刻/Demoscene。
2. 或继续逐条深读展示补充：ssjyWc-Lover_2.md、ssycDR-Pseudo_Realtime_Path_Tracing.md、st2BRd-Smoothsteps.md、stBcW1-Stars_and_galaxy.md、stVfWc-Reservoir_sampling.md、t3cfWf-Music_-_Always_With_Me.md。
3. 或推进前端学习视图：本 shader 学什么、前置阅读路径、同类案例差异表、核心函数/pass 图入口、核心/辅助/运行标签分层。

执行规则：
- 先读相关章节和代表 shader 深读原文，再写文档；不要只靠关键词搜索分类。
- 每个技术簇要包含：学习问题、最小案例、标准案例、变体案例、边界案例、核心读法、常见误解、练习路线、前端展示建议。
- 每个单 shader 深读补充要包含：推荐学习定位、前端分层建议、关键运行展示、参数实验建议、前端展示建议。
- 修改教学手册入口时，同时更新 scripts/build-learning-curriculum.ts 中对应生成内容，避免下次生成覆盖人工入口。
- 如果新增技术簇，要接入 curation/knowledge/teaching-manual/technical-clusters/README.md、curation/knowledge/teaching-manual/README.md、preview/main.ts 的技术簇匹配规则、docs/viewer.md。
- 如果改前端，跑 npm run typecheck。
- 不要每一小步都重建知识库或反复验证；批次结束后做必要检查即可。
- 不再使用 Obsidian 分类交互作为主通路；当前主通路是工程内教学手册、技术簇、机器索引和 Web 查看器。
- 不要把用户的问题当反问。遇到疑问句先正面回答，再执行。
- 如果工作区有遗留改动，先判断内容；相关内容一起提交，避免留下暂存区或未提交状态。

一个循环周期：
1. 读取当前入口和计划，确认本轮选择的一个小方向。
2. 读取对应章节、已有技术簇、5-12 个代表 shader 深读文档。
3. 落盘文档或前端改动。
4. 更新必要入口和计划状态。
5. 做最小必要检查。
6. git status，确认无暂存残留。
7. 用清晰 commit message 提交。
8. 最终回复只说本轮完成了什么、主要文件、检查结果和 commit。
```

## 当前下一批建议

优先继续补技术簇，因为这能最快提升“人类学习”和“AI 检索”的结构质量。

| 优先级 | 技术簇 | 对应章节 |
|---:|---|---|
| 1 | PBR、BRDF、粗糙度、金属度、面积光 | `03-material/03-pbr-brdf.md` |
| 2 | Bloom、景深、运动模糊、色调映射、CRT/像素风后期 | `03-material/05-postprocess-color.md` |
| 3 | 空间重复、镜像、折叠、分形距离估计 | `02-geometry/03-space-repetition-folding.md` |
| 4 | 体素、网格遍历、DDA、离散空间 | `02-geometry/05-voxel-grid.md` |
| 5 | 纹理、Cubemap、视频、Volume、外部媒体 | `05-systems/04-texture-media.md` |
| 6 | 流体、粒子、反应扩散、元胞自动机 | `05-systems/02-simulation-fluid-particles.md` |
| 7 | Shader 内应用、小游戏、GUI、文字系统 | `05-systems/05-shader-app-game-ui.md` |

## 批次结束标准

- 新增或改动的文档能从用户入口一路点到。
- 技术簇不只是概念讲解，必须落到已有 shader 案例。
- 前端相关入口和文档入口保持一致。
- `git status --short` 为空。
- 最终回复包含 commit hash。
