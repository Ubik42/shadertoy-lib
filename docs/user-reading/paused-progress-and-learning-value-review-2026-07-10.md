# Shadertoy Lib 阶段暂停与学习价值复盘

更新时间：2026-07-13

这份报告记录长期 shader 学习整理流程的暂停点，并复盘当前 1000 个 shader 文档、分类、教学手册和前端/AI 索引的真实状态。后续继续长期任务时，以这份报告作为阶段锚点。

## 当前暂停点

- 深度条目总数：1000。
- 初次深读文档：1000。
- 质量审计记录：1000。
- 学习地图覆盖：1000。
- 教学手册覆盖：6 个阶段、28 个章节、31 个 Markdown 文件。
- 本地渲染样张：663。
- 前端完整可预览：914。
- 视觉可读但非完整能力预览：86。
- 已补“前端展示建议”的深度文档：733。
- 已补更规范的“学习拆解与前端展示补充”的深度文档：406。

逐条补“学习拆解与前端展示补充”的流程暂停在按文件名排序的这一批之前：

1. `ssjyWc-Lover_2.md`
2. `ssycDR-Pseudo_Realtime_Path_Tracing.md`
3. `st2BRd-Smoothsteps.md`
4. `stBcW1-Stars_and_galaxy.md`
5. `stVfWc-Reservoir_sampling.md`
6. `t3cfWf-Music_-_Always_With_Me.md`

最近已经完成到 `ssG3Wt-Sea_the_Night.md`。上面 6 个条目的源码/文档已经读过一轮，但还没有写入本批补充段落。

## 已有成果判断

当前最有价值的资产不是单一分类表，而是三层内容叠加：

| 层 | 路径 | 价值 |
|---|---|---|
| 每个 shader 的深读正稿 | `curation/deep-generated/shaders/*.md` | 记录做法、亮点、边界、pass/input、源码阅读结论，是 AI 检索和人类学习的证据层。 |
| 深度教学手册 | `curation/knowledge/teaching-manual/README.md` | 把 1000 个 shader 按 6 阶段 28 章节组织成学习路线，并开始做同类合并阅读。 |
| 前端/AI 索引 | `curation/knowledge/generated/*` | 给前端、搜索、AI RAG 和相关案例推荐消费。 |

这套系统已经能回答：

- 某个 shader 是什么效果、怎么做、适合学什么。
- 某类技术有哪些代表案例和变体。
- 某个 shader 本地能不能预览、是否依赖音频/媒体/交互。
- AI 需要找水体、SDF、透明、音频、反馈、体积等案例时可以从索引命中。

后续继续任务时，以“教学质量”作为主进度，而不是以单个 shader 补段落数量作为主进度。每一批都应从一个真实学习问题出发，横向阅读一组已有深读文档和章节内容，产出能被人类学习、前端展示、AI 检索复用的手册段落、技术簇、案例对照或检索 chunk。

Git 提交作为主题批次的收口记录。一次提交应对应一个清晰教学产物，例如一个技术簇、一组案例对照、一个前端学习视图或一段 AI chunk 结构，而不是几个零散模板字段。

长期循环的效率判断很简单：主要时间应花在读已有 shader 数据、比较相似案例、合并技术路线和写高质量教材上。状态、prompt、计划和 Git 保存只用于恢复、检查和收口；如果这些流程动作开始占据主要时间，就偏离了本项目真正要产出的教学手册和知识库。

## 文档质量复查结论

我抽查了以下章节和索引：

- `01-foundation/01-coordinates-color.md`
- `02-geometry/02-sdf-primitives-composition.md`
- `03-material/02-reflection-refraction-fresnel.md`
- `04-natural/01-water-ocean.md`
- `05-systems/03-audio-interaction.md`
- `00-technical-distribution.md`
- `01-curation-quality.md`
- `shader-taxonomy.json`
- `shader-learning-map.json`

整体结论：章节主线基本成立，代表案例也基本合理。水体章节已经区分了无限海面、海岸/河流、透明体积水、水下氛围、微缩水体叙事；音频章节已经区分了输入契约、频谱到图元、音频进入几何、Sound pass 合成、外部 musicstream；透明材质章节也区分了单次环境折反射、TIR/Fresnel 教学、多层透明、体积晶体和光谱路径追踪。

主要问题有四类。

### 1. 技术标签仍然偏宽

阶段/章节归属比旧的多标签分类可靠。多标签技术路径仍会把弱相关词打进去，例如 `Seascape` 会被同时命中 SDF、SSS、体积、多 pass 等辅助标签。原因是规则会从 topic、标签、摘要、术语里合并信号，召回率高，但精度不够。

后续应把技术标签分成：

| 类型 | 用途 |
|---|---|
| 核心技术 | 这个 shader 的主要实现骨架，例如 heightfield ocean、SDF character、volume cloud。 |
| 辅助技术 | 画面里有用到，但不是学习主线，例如 tone map、AO、反射。 |
| 运行能力 | audio、video、volume、keyboard、mouse、complete preview。 |
| 噪声标签 | 由关键词误触发，需要降权或隐藏。 |

### 2. 同类合并已经开始，但还不够系统

章节顶部的人写分层读法是目前最好的部分，但每个章节还需要进一步沉淀“技术簇”。例如水体不应只是一组 `water`，而应拆成高度场海面、屏幕折射水膜、浅水/河流、体积水、风格化水花、水下后期。音频不应只是一组 `audio`，而应拆成 FFT 输入、频谱图元、音频改几何、Sound pass 作曲、音频当数据通道。

后续要用“技术簇定义”替代单纯标签聚类：每个簇固定写代表案例、变体案例、边界案例、常见误解和练习。

### 3. 零基础 GLSL 前置课不足

当前手册默认读者已经知道 fragment shader、`vec2/vec3`、`mainImage`、`fragCoord`、`iResolution`、`iTime`、`texture`、`fwidth`、`mix/smoothstep/step` 这些基础。对真正 0 基础同学来说，直接进入 `Seascape` 或 SDF 会太陡。

建议新增一组手写固定文档，不作为自动生成章节覆盖：

| 文档 | 内容 |
|---|---|
| `00-glsl-primer/01-fragment-mental-model.md` | 每个像素独立执行、输入/输出、为什么没有对象和 mesh。 |
| `00-glsl-primer/02-types-functions-swizzle.md` | `float/vec/mat`、swizzle、函数、常量、宏、循环。 |
| `00-glsl-primer/03-coordinates-color.md` | `fragCoord -> uv`、宽高比、颜色空间、gamma、palette。 |
| `00-glsl-primer/04-shaping-masks-aa.md` | `step/smoothstep`、距离、mask、描边、`fwidth` 抗锯齿。 |
| `00-glsl-primer/05-texture-inputs.md` | `iChannel`、采样坐标、mipmap、音频纹理、键鼠输入。 |
| `00-glsl-primer/06-debugging-reading.md` | 用颜色显示中间变量、二分读 `mainImage`、禁用模块、pass 图。 |

这些文档要绑定最小案例：`GLSL 2D Tutorials`、`Shader Art Coding Introduction`、`Palettes`、`Smoothsteps`、`Input - Sound`、`RayMarching starting point`。

### 4. 生成文档里仍有局部可读性问题

部分“技术标签”和“横向比较顺序”由自动标签推导，会出现章节内看似跳跃的比较对象。部分长文档里列表被压成一行，阅读体验不如手写教程。单个案例的理解大多准确，但有些条目的“学习动作”仍套用章节通用动作，缺少针对该 shader 的具体练习。

## 如何继续提高应用价值

### 面向 AI 索引调用

应该把知识库拆成更适合检索的 chunk：

- 概念 chunk：如 Fresnel、heightfield tracing、fBM、feedback buffer。
- 案例 chunk：某 shader 的做法、亮点、边界。
- 对比 chunk：同类案例差异表。
- 代码 chunk：关键 GLSL 函数、pass 图、输入输出。
- 风险 chunk：外部媒体、版权、预览缺口、平台限制。

AI 查询“做一个液态玻璃”“黄色海面加云层”“音频控制分形”时，应先命中概念和案例，再给出可改写路径，而不是只返回一堆标签相似的 shader。

### 面向 0 基础学习者

学习路径应改成三层入口：

1. GLSL 入门课：先学像素、坐标、颜色、形状、纹理和调试。
2. 技术小专题：水体、SDF、体积、透明、音频、反馈等，每个专题 5-10 个代表案例。
3. 作品拆解：选择完整 shader，画 pass 图、拆模块、做一个小改写。

每个专题都需要固定结构：

- 先看最小例。
- 再看标准例。
- 再看高质量参考。
- 最后看一个容易误解的边界例。
- 给一个可完成的改写练习。

### 面向前端

前端最应该新增的不是更多标签，而是学习辅助视图：

- “本 shader 学什么”卡片。
- “它和相似案例的区别”表格。
- “核心函数/关键 pass”入口。
- “从零基础到此案例需要先读什么”前置路径。
- “可改写方向”列表。
- “不适合直接复用的原因”提示。

前端默认展示学习章节和技术簇，弱相关辅助标签折叠到高级信息里。

## 后续执行方案

详细执行计划已落盘到 [Shader 学习系统开发计划](learning-system-development-plan-2026-07-10.md)。

### 第一阶段：补零基础手册

先写 `00-glsl-primer`，把最小 shader mental model 补齐。完成后前端和教学手册入口都应把它放在 6 阶段之前。

### 第二阶段：做技术簇规范

为 28 个章节各补 3-8 个技术簇，每个簇包含代表案例、变体案例、边界案例、练习和误解提示。这个层级比自动技术标签更适合教学。

### 第三阶段：标签置信度分层

把现有技术标签改成核心/辅助/运行/噪声四类，前端默认只显示核心技术和运行能力。对 `Seascape` 这类典型案例，清理 SSS、体积、多 pass 等弱相关展示。

### 第四阶段：继续逐条深度补充

从 `ssjyWc-Lover_2.md` 继续补“学习拆解与前端展示补充”。每批补文档时，重点写：

- 推荐学习定位。
- 前端分层展示。
- 关键参数实验。
- 同类对照。
- 边界和误解。

### 第五阶段：前端学习视图

把教学手册、技术簇、深读文档、源码和预览真正串起来：在 shader 详情页上方显示学习路径和对照案例，让用户不是在 1000 条里迷路，而是按“今天学什么”进入。

## 当前可以如何检查已有内容

### 读文档

从这里开始：

```text
D:\cs\ubik_playground\shadertoy-lib\docs\user-reading\README.md
```

主教材入口：

```text
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\README.md
```

建议优先抽查这些章节：

```text
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\01-foundation\01-coordinates-color.md
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\02-geometry\02-sdf-primitives-composition.md
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\03-material\02-reflection-refraction-fresnel.md
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\04-natural\01-water-ocean.md
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\teaching-manual\05-systems\03-audio-interaction.md
```

看单个 shader 深读：

```text
D:\cs\ubik_playground\shadertoy-lib\curation\deep-generated\shaders\Ms2SD1-Seascape.md
D:\cs\ubik_playground\shadertoy-lib\curation\deep-generated\shaders\Xds3zN-Raymarching_-_Primitives.md
D:\cs\ubik_playground\shadertoy-lib\curation\deep-generated\shaders\NddSzl-Synthwave_song_sound_.md
```

### 打开前端

```powershell
cd D:\cs\ubik_playground\shadertoy-lib
npm run preview:dev
```

然后打开：

```text
http://127.0.0.1:5177/preview/
```

前端里建议检查：

- 搜索 `Seascape`，看预览、源码、中文分析、原站链接。
- 搜索 `Input - Sound`，检查音频输入教学案例。
- 搜索 `CURIOUS CRYSTAL`，看透明/体积晶体案例。
- 搜索 `Lover 2`，这是下一批待补学习拆解的起点。

### 看机器索引

```text
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\generated\shader-index.jsonl
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\generated\shader-learning-map.json
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\generated\shader-taxonomy.json
D:\cs\ubik_playground\shadertoy-lib\curation\knowledge\generated\preview-capabilities.json
```

这些文件用于前端和 AI 检索，不适合作为主要阅读材料。人类阅读优先看 `teaching-manual` 和 `deep-generated`。
