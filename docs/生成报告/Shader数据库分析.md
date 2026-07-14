# Shader 数据库分析

数据目录：`D:\cs\ubik_playground\shadertoy-lib\assets\love-top-1000`

当前可用 shader：**1000**

## 元数据质量

- 有描述：1000
- 无描述：0
- 描述覆盖率：100%

## 分类概览

| 分类 | 数量 |
|---|---:|
| media-texture | 427 |
| raymarching-sdf | 306 |
| multi-pass-buffer | 284 |
| procedural-noise | 258 |
| game-interactive | 249 |
| water-fluid | 197 |
| cloud-atmosphere | 177 |
| audio-sound | 146 |
| space-astronomy | 141 |
| geometry-pattern | 131 |
| postprocess-filter | 126 |
| lighting-pbr-pathtracing | 114 |
| tutorial-educational | 94 |
| fractal | 79 |
| terrain-nature | 79 |
| fire-energy | 77 |
| uncategorized | 35 |
| text-ui | 29 |

## 高频标签

| 标签 | 数量 |
|---|---:|
| 3d | 188 |
| raymarching | 186 |
| 2d | 147 |
| procedural | 114 |
| noise | 79 |
| volumetric | 52 |
| raymarch | 51 |
| fractal | 50 |
| distancefield | 46 |
| sdf | 45 |
| clouds | 39 |
| water | 39 |
| voronoi | 32 |
| cineshader | 31 |
| terrain | 31 |
| space | 30 |
| tunnel | 28 |
| glow | 27 |
| sound | 26 |
| cloud | 23 |

## 技术结构

Pass 类型：

- image: 1000
- buffer: 579
- common: 173
- sound: 43
- cubemap: 17

输入资源类型：

- buffer: 1173
- texture: 644
- cubemap: 113
- keyboard: 104
- musicstream: 79
- music: 20
- volume: 19
- video: 16
- mic: 1

本地预览可渲染性：

- medium: 624
- easy: 375
- limited: 1

预览能力矩阵：

- complete: 914
- visual-only: 86
- missing-media: 0
- unsupported-audio: 0
- unsupported-video: 0
- unsupported-volume: 0

## 知识库覆盖

- 知识索引记录：1000
- 有本地源码目录：1000
- 有渲染截图引用：663
- 结构化草稿待人工复核：0

## 代表样本

| 名称 | ID | 分类 | 结构 | 本地预览 |
|---|---|---|---|---|
| Seascape | Ms2SD1 | procedural-noise, water-fluid | 1 pass / 0 input | easy |
| Raymarching - Primitives | Xds3zN | procedural-noise, raymarching-sdf | 1 pass / 0 input | easy |
| Rainforest | 4ttSWf | cloud-atmosphere, multi-pass-buffer, procedural-noise, raymarching-sdf, terrain-nature, tutorial-educational, water-fluid | 2 pass / 2 input | medium |
| Clouds | XslGRr | cloud-atmosphere, game-interactive, media-texture, procedural-noise, raymarching-sdf | 1 pass / 3 input | medium |
| Star Nest | XlfGRj | cloud-atmosphere, fractal, game-interactive, space-astronomy | 1 pass / 0 input | easy |
| Protean clouds | 3l23Rh | cloud-atmosphere, game-interactive, procedural-noise | 1 pass / 0 input | easy |

## 面向 AI 检索的结论

- 现有元数据足够支撑第一版 Shader 数据库：标题、作者、点赞、浏览量、标签、描述、pass 结构、输入资源类型、缩略图都已经具备。
- 原始 tags 很有用，但不够统一；建议在入库时保存派生分类 `categories`，便于用户用自然语言检索。
- `artifacts/reports/shader-records.jsonl` 已经把每个 shader 转成一行检索记录，里面包含 `promptText` 字段，可直接用于向量化或关键词检索。
- 当前主知识库入口是 `curation/02-知识系统/机器索引/shader-index.json/jsonl`、`search-index.json` 和 `related-index.json`；CLI 用 `npm --prefix tooling run knowledge:query`，本地 AI 调用服务用 `npm --prefix tooling run knowledge:serve`。
- `npm --prefix tooling run knowledge:validate`、`npm --prefix tooling run knowledge:regression` 和 `npm --prefix tooling run knowledge:smoke` 是当前知识库质量门禁，分别验证索引一致性、检索回归和 HTTP 服务关键端点。
- `npm --prefix tooling run media:gaps` 会生成 `artifacts/reports/media-gap-report.json` 和 `docs/生成报告/媒体缺口报告.md`，用于追踪缺失媒体、镜像失败和后续补资源队列。
- `npm --prefix tooling run curation:review-queue` 会生成 `artifacts/reports/review-queue.json` 和 `docs/生成报告/质量审计队列.md`，用于推进 Top 200 抽检、复杂技术二次深读和预览异常排查。
- 生成式 AI 后续可以先检索相似 shader，再读取对应 `shader.json` 和 `.glsl`，用“参考结构 + 用户描述”生成新 shader。
