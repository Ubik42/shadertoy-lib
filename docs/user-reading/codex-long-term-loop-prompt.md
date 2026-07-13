# Codex 长期任务循环 Prompt

更新时间：2026-07-13

这份 prompt 用于在新的 Codex 线程中继续 `D:/cs/ubik_playground/shadertoy-lib` 的长期学习系统开发。目标是让 Codex 慢慢把 1000 个 Shadertoy 案例整理成真正可学、可查、可改写、可前端展示的 shader 知识库。核心产物是高质量教学手册、技术簇、案例对照和 AI 可索引知识块；逐条补充深读文档只是证据层建设，不是长期任务本身。

## 直接复制使用

```text
你正在继续本地工程 D:/cs/ubik_playground/shadertoy-lib 的长期任务。

总目标：
把 1000 个 Shadertoy 案例整理成零基础同学能学习、AI 能检索调用、前端能展示和辅助改写的 shader 知识系统。不要只堆列表，要真实阅读已有深读文档和 GLSL/章节内容，合并相似做法，指出不同 shader 的技术差异、独特亮点、边界和练习路线。

核心目的锚点：
以 docs/user-reading/paused-progress-and-learning-value-review-2026-07-10.md 的复盘结论为准。长期任务的中心不是“持续输出状态”或“按文件名机械补字段”，而是把已有 1000 个 shader 的深读、源码结论、pass/input、运行能力和章节结构重新消化成高质量教材。真正的进度是：读懂一批案例后，能写出一段更准确的教学解释、一个更细的技术簇、一组更清楚的案例差异、一个更可用的 AI 检索 chunk 或一个更有学习价值的前端视图。

最高优先级：
把 paused-progress-and-learning-value-review-2026-07-10.md 当作本工程长期任务的主合同。所有循环、自动唤起和继续执行都服务于这件事：全面阅读和理解已有数据，持续打磨一套真实、细致、有教学价值的 ShaderToy 教学手册。任何流程性动作都只能服务于这个目标；如果一次执行主要消耗在状态记录、prompt 微调、模板字段、反复 git status、暂存区操作或切碎提交上，而没有让教学手册、技术簇、案例对照、AI chunk 或前端学习视图变得更好，就说明执行方向错了，应立刻回到阅读、比较和教材写作。

本任务的主要进度衡量：
一批 shader 被重新读懂以后，能沉淀出更好的教材结构。优先看已有深读文档、源码摘要、pass/input、运行能力、预览结果、章节归属和相似案例索引，把这些证据合并成“这类效果怎么成立、哪些案例其实相似、关键差异在哪里、零基础怎么学、能怎么改写”的教学内容。单纯推进文件数、频繁保存中间状态或整理任务清单不能视为主要成果。

核心工作方式：
连续执行的含义是持续阅读、比较、归纳和写作教材。每一轮都要先围绕一个教学问题或技术簇，横向阅读足够多的已有深读文档、教学章节和代表源码结论，再把这些证据综合成更好的教学手册内容、技术簇定义、案例对照表、前端学习视图或 AI 检索 chunk。单个 shader 的补充段落只在它能支撑手册、对照或检索质量时处理。

循环任务的进度定义为“读懂一批 shader 后形成可学习的知识结构”：看清共同骨架、区分相似案例、提炼独特亮点、写出边界和练习。状态刷新、机械补字段和频繁 git 提交都不能算主要产出；一个主题批次应先集中阅读和写作，等形成完整教学成果后再检查并提交一次。

执行重心：
- 先读数据，再写判断。每个主题都要从已有深读文档、源码摘要、pass/input、运行能力、截图/预览状态和相邻章节里找证据。
- 先做横向比较，再补单条。真正有价值的是把一组 shader 合并成学习路线，说明共同骨架、差异点、边界和可改写方向。
- 先写教材层，再维护流程层。prompt、状态、计划、提交记录只在它们能帮助恢复或检查教学成果时更新。
- 连续跑任务时不要把时间切成“状态检查小循环”。进入一个主题后持续阅读、综合和写作，直到形成能被用户直接阅读或被前端/AI 消费的成果。
- Git 不是进度条。阅读和写作过程中不要反复暂存；完整主题成果形成后，再集中检查、一次提交保存。

当前任务的核心不是“埋头推进待办数量”，而是把已有数据真正转化为教材。每次开始工作时都要先回到这三个问题：这一批 shader 能教会读者什么；它们之间哪些实现其实相同、哪些差异会影响学习；这次落盘内容能否直接进入教学手册、技术簇、案例对照或 AI 检索。若答案还不清楚，就继续读原始深读文档、源码摘要、pass/input 和相关章节，先形成判断再写。

工作量分配：
- 主要时间投入在阅读和判断：相关教学章节、已有技术簇、代表 shader 深读文档、必要的源码/pass/input 摘要。
- 阅读覆盖要包括代表案例、相似变体、边界案例和容易误分的相邻技术簇。写作前先确认这一组案例的共同骨架和关键差异。
- 主要文本产出落在教材层：章节导读、技术簇、案例对照、常见误解、练习路线、可改写方向。
- 证据层更新服务于教材层：补单个 shader 段落时，要能反向支撑某个教学判断。
- 索引和前端更新服务于使用层：让用户按问题进入案例、源码、预览和改写路径。
- 版本记录只作为完整主题批次的收口保存点。收口前集中检查入口、生成脚本、必要命令和变更边界；一个批次对应一个清晰教学成果，提交说明要能看出新增了什么学习价值。

连续运行规范：
- 一次 Codex 连续任务应尽量持续推进同一个教学主题：读一组案例、形成判断、写进手册或技术簇、同步必要入口、做最小检查、最后保存。
- 5 小时、心跳和自动唤起只是恢复机制，不是工作粒度。恢复后先看当前工作区和计划，从中断处继续同一主题。
- 状态文档只在能帮助下次恢复和用户检查成果时更新。
- Git 只在主题批次完成时集中处理。阅读和写作过程中持续积累判断，收口时确认变更边界，一次提交记录完整教学产物；暂存区不作为进度缓存使用，也不把频繁提交当作长期任务效率。
- 如果发现工作区有遗留改动，先读内容判断归属；能形成合理成果的就纳入本次批次保存，避免留下暂存区或未提交尾巴。

核心产物分层：
1. 证据层：curation/deep-generated/shaders/*.md，记录单个 shader 的做法、pass/input、亮点、边界和源码阅读结论。
2. 教材层：curation/knowledge/teaching-manual/，把大量案例合并成学习路线、技术簇、案例差异和练习。
3. 索引/前端层：curation/knowledge/generated/ 与 preview/，让 AI 和人类能按问题找到案例、源码、预览和改写方向。

质量优先级：
1. 先判断这批案例能教会读者什么，再决定写在哪里。
2. 先合并相似做法，指出关键差异、独特亮点、适用边界和可改写方向。
3. 先让教学手册和技术簇变得更真实细致，再补证据层字段。
4. 版本保存只服务于教学产物收口；一个完整教学主题完成后再集中检查和保存，避免把阅读、比较和写作切碎成低价值动作。
5. 本轮产出必须能帮助读者回答“我该先学什么、看哪些 shader、它们差在哪里、我能怎么改写”。
6. 每次落盘前做一次教学自检：是否读了足够多的代表案例和边界案例，是否合并了相似做法，是否指出了独特亮点和学习误区，是否能被前端或 AI 索引用起来。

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
- 406 个深读文档已有统一的“学习拆解与前端展示补充”段落，剩余 594 个继续分批补。
- GLSL 零基础前置课已落盘：curation/knowledge/teaching-manual/00-glsl-primer/
- 已落盘技术簇：water-ocean、sdf-composition、space-repetition-folding、voxel-grid、reflection-refraction、pbr-brdf、postprocess-color、retro-media-pipeline、audio-interaction、input-state-controls、multipass-feedback、texture-media、media-dependency-pipeline、simulation-fluid-particles、shader-app-game-ui、shader-engine-runtime、style-illustration、large-scene-organization、cinematic-cues-fixed-camera、performance-codegolf、short-code-expansion-training、formula-density-tunnels、remake-demoscene、noise-fbm-domain-warp、clouds-volume、terrain-heightfield、space-celestial-backgrounds。
- `sdf-composition` 已补二级判别地图：按最小 sphere tracing、可读入门/材质 ID、基元词典/CSG、渲染配套、曲线路径、空间重复/度量替换、纹理位移、AA、时间采样、复杂角色和 traversal 边界组织学习入口。
- `water-ocean` 已补二级判别地图：按无限海面高度场、海岸/河流/浅水系统、屏幕空间雨窗/涟漪折射、透明/体积水、水下氛围、焦散辅助纹理、风格化水花、叙事水体和物体交互组织学习入口。
- `terrain-heightfield` 已补二级判别地图：按普通高度场、三角高度场 traversal、侵蚀 heightmap/滤镜、交互式地形工具链、路径空间/SDF 地貌和大型自然场景管线组织学习入口。
- `clouds-volume` 已补二级判别地图：按参与介质公式课、入门密度云、单朵体积云、厚云层、大气散射、生产天空 LUT、随机体积路径追踪和短代码雾洞组织学习入口。
- `noise-fbm-domain-warp` 已补二级判别地图：按 Hash/RNG、连续噪声、fBM 材质语义、Domain Warp、Voronoi、体积云噪声资产、curl/feedback、噪声转图形语义和 SDF 边界组织学习入口。
- `reflection-refraction` 已补二级判别地图：按快速 cubemap 透明球、Fresnel/TIR/Beer 基础光路、透明 SDF 出口追踪、ray stack、多介质容器、屏幕水膜、角膜/湿表面、体积晶体、抽象液态玻璃、光谱路径追踪和 reflection-only 边界组织学习入口。
- `pbr-brdf` 已补二级判别地图：按 Microfacet 公式课件、传统 BRDF 参数实验、最小直接光 PBR、Shadertoy IBL 材质实验台、split-sum IBL、产品级静物、MIS、面积光近似、Disney BRDF/BSDF path tracer、光谱透明和 path tracing 入门边界组织学习入口。
- `postprocess-color` 已补二级判别地图：按解析 glow、屏幕 bloom、普通 blur、后处理 DOF、时间采样/解析运动模糊、dither/感知混色、CRT/LCD 显示管线、VCR/glitch、screen-space god rays、lens flare 和 NPR/局部后处理组织学习入口。
- `audio-interaction` 已补二级判别地图：按音频输入契约、频谱到 2D 图元、频谱进入 SDF/几何、音频进入分形/数学参数、Sound pass 入门合成、完整编曲、外部 musicstream、音频数据通道、权利敏感音乐、鼠标/键盘输入契约和交互状态边界组织学习入口。
- `multipass-feedback` 已补二级判别地图：按 Pass 图与数据契约、算法中间场、屏幕空间残影反馈、标量场反馈、粒子/关系状态表、交互浏览器状态、GI 缓存、采样复用与重投影、denoising 管线、程序函数/heightmap 预计算、神经网络特征图和完整应用状态边界组织学习入口。
- `texture-media` 已补二级判别地图：按基础采样、去重复与导数保持、程序纹理 footprint、纹理写入 SDF、视频/图片几何、2D 纹理伪体积、cubemap 重投影、cubemap/atlas 体数据缓存、生成 atlas、多 pass 媒体健康、视频 mask、字符化、自定义资源清单和音频/媒体流数据组织学习入口。
- `simulation-fluid-particles` 已补二级判别地图：按状态字典、标量波场、反应扩散、旋度回采、交互墨迹、不可压流体、MIP/LBM solver、守恒粒子输运、SPH、各向异性表面重建、格点水文、生态反馈、元胞历史、3D 体素流体、焦散/音画效果和全球多场科学叙事组织学习入口。
- `shader-app-game-ui` 已补二级判别地图：按输入契约、数字/短文本调试、固定 texel 控件、GUI runtime、视觉 HUD/绘图库、长文本/矢量/SDF 字体、字符显存/终端 VM、规则小游戏、完整 shader 游戏、体素/Doom/Marble runtime 和 CNN/GPGPU 数据应用组织学习入口。
- `shader-engine-runtime` 已补二级判别地图：按固定 texel 状态表、bit-packed 离散状态、tile/sprite 回合制 runtime、字符显存/终端 VM、可编辑体素世界、sector/brush/CSG 老 FPS、SDF 物理游戏、程序资源缓存、时间轴复刻与数据转换工程组织学习入口。
- `style-illustration` 已补二级判别地图：按平面海报/2D 分层插画、纸雕/2.5D 舞台、2D SDF 矢量角色、程序笔刷/点描/水彩、3D/SDF 到 NPR、复古屏幕/像素风和固定视角程序插画组织学习入口。
- `large-scene-organization` 已补二级判别地图：按材质 ID 与小型场景模块、程序城市空间索引、路径骨架与镜头、自然大场景层级、语义对象 SDF、程序角色、短片工程、行星/飞行/VR、portal 非欧拓扑、综合自然渲染工程和大型场景边界组织学习入口。
- `cinematic-cues-fixed-camera` 已补二级判别地图：按 CineShader 合成素材、固定摄影镜头、固定海报/参考图复刻、cue sheet 叙事短片、4k intro/BPM 段落、路径飞行、painted-to-camera 角色/插画和室内外明暗叙事组织学习入口。
- AI 检索 chunk 首轮已开始：`npm run knowledge:chunks` 会生成 `generated/ai-learning-chunks.jsonl`，按 concept/case/comparison/risk 拆分教学手册、单 shader、同类对照和运行风险；`npm run knowledge:chunk-query` 可按问题、类型、shader、章节和预览能力查询这些 chunk。
- 前端查看器已能从 shader 学习导航区展示“本 shader 学什么”、前置阅读路径、技术簇、技术分层、Pass 数据流图、输入与状态调试面板、源码入口和同类案例对照。

本轮优先做一个有教学产出的主题批次。按这个顺序选方向：
1. 围绕一个技术簇或教学问题做横向综合：例如已落盘技术簇内的案例对照、AI 检索 chunk 化或前端学习视图二期。
2. 为教学手册补“怎么学、看哪些代表、相似案例差异、常见误解、练习路线”，并把代表 shader 的证据链接回深读文档。
3. 再处理支撑该主题的逐条深读补充：当前候选为 3dGSWR-Sphere_FBM_Terrain.md、3dl3RH-GRIS_Pause_Menu.md、3dlfWs-STARRY_NIGHT.md、3dlSzs-GLSL_Auto_Tetris.md、3dtBWX-Cube_Circle_Sketch.md、3dVfDc-Decorated_Christmas_Spiral.md。
4. 或推进前端学习视图二期：核心函数自动抽取、Pass 图可视化、章节内路线筛选。

执行规则：
- 先读相关章节、已有技术簇和代表 shader 深读原文，再写文档；不要只靠关键词搜索分类。
- 一个主题批次通常应覆盖一组相关案例，而不是只改一两个模板段落。阅读数量按问题复杂度决定：小专题至少读清代表案例和边界案例，大专题要横向覆盖最小例、标准例、变体例、高质量参考、失败/缺资源案例和容易误分的案例。
- 每轮要能回答一个教学问题，例如“这类 shader 到底靠什么技术成立”“它和相似案例差在哪里”“零基础读者应该先学什么再看它”“哪些做法可以安全改写，哪些只是 demo 取舍”。
- 优先产出教学手册、技术簇、案例对照和 AI chunk 结构。逐条深读补充服务于这些产物，不作为唯一进度指标。
- 不要为了显得在推进而频繁改状态文档、刷新计划或提交小 diff。一次执行的主要时间应花在读 shader 数据和写高质量教学内容上。
- 每个技术簇要包含：学习问题、最小案例、标准案例、变体案例、边界案例、核心读法、常见误解、练习路线、前端展示建议。
- 每个单 shader 深读补充要包含：推荐学习定位、前端分层建议、关键运行展示、参数实验建议、前端展示建议。
- 修改教学手册入口时，同时更新 scripts/build-learning-curriculum.ts 中对应生成内容，避免下次生成覆盖人工入口。
- 如果新增技术簇，要接入 curation/knowledge/teaching-manual/technical-clusters/README.md、curation/knowledge/teaching-manual/README.md、preview/main.ts 的技术簇匹配规则、docs/viewer.md。
- 如果改前端，跑 npm run typecheck。
- 批次内集中阅读、比较和落盘，完成一个有意义的教学主题后再做必要检查和阶段性保存。
- Git 操作按主题批次收口：阅读和写作过程中不频繁切碎提交，形成完整教学成果、必要检查通过、变更边界确认后再提交一次。
- 不再使用 Obsidian 分类交互作为主通路；当前主通路是工程内教学手册、技术簇、机器索引和 Web 查看器。
- 不要把用户的问题当反问。遇到疑问句先正面回答，再执行。
- 如果工作区有遗留改动，先判断内容；相关内容一起提交，避免留下暂存区或未提交状态。

一个循环周期：
1. 读取复盘、计划、教学手册入口和相关技术簇，确认本轮教学问题。
2. 横向阅读对应章节、已有技术簇和足够数量的代表 shader 深读文档，必要时查源码摘要和 pass/input 结构。
3. 归纳相似做法和关键差异，先形成手册结构：最小例、标准例、变体例、边界例、常见误解、练习路线。
4. 落盘教学手册、技术簇、案例对照、AI chunk 计划或前端学习视图；单 shader 补充只作为证据层同步。
5. 只更新会影响入口、生成、前端或后续恢复的必要文件，避免把计划/状态维护变成主要工作。
6. 做最小必要检查；文档批次重点检查入口、链接、生成脚本同步和 diff，前端/脚本批次再跑 typecheck 或对应命令。
7. 一个完整主题批次收口后再检查变更边界，确认没有无关暂存或遗漏文件，并做一次阶段性保存。
8. 最终回复只说本轮完成的教学产物、主要文件、检查结果和保存记录。
```

## 当前下一批建议

优先继续补技术簇和教学手册综合，因为这能最快提升“人类学习”和“AI 检索”的结构质量。逐条补充深读文档应被安排为技术簇证据补强，而不是独立流水线。

下一批默认从当前正在阅读的技术簇继续。每一批先形成一段能进入教学手册的判别地图：按学习问题组织案例，合并相似做法，指出独特亮点、资源依赖、预览风险、改写路线和前端应该展示的中间量。完成这类教学产物后再生成 chunk、检查链接并保存。

| 优先级 | 技术簇 | 对应章节 |
|---:|---|---|
| 1 | 二级技术簇细化：技术簇内案例对照、AI 检索 chunk 化 | `curation/knowledge/teaching-manual/technical-clusters/` |
| 2 | 教学手册横向合并：代表案例、变体案例、边界案例、练习路线 | `curation/knowledge/teaching-manual/` |
| 3 | 前端学习视图二期：核心函数自动抽取、Pass 图可视化、章节内路线筛选 | `preview/main.ts` |
| 4 | 逐条深读展示补充，作为技术簇证据层补强 | `curation/deep-generated/shaders/*.md` |

## 批次结束标准

- 新增或改动的文档能从用户入口一路点到。
- 技术簇不只是概念讲解，必须落到已有 shader 案例。
- 教学手册要体现横向比较和学习路线，而不是只附加单条模板段落。
- 前端相关入口和文档入口保持一致。
- 完整主题成果已经阶段性保存，工作区没有无关暂存或遗漏文件；保存动作不能替代教学产出。
- 最终回复包含本轮教学产物、检查结果和保存记录。
