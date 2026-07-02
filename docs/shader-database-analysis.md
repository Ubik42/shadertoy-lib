# Shader 数据库分析

数据目录：`D:\cs\ubik_playground\shadertoy-lib\assets\love-top-1000`

当前可用 shader：**663**

## 元数据质量

- 有描述：663
- 无描述：0
- 描述覆盖率：100%

## 分类概览

| 分类 | 数量 |
|---|---:|
| media-texture | 286 |
| raymarching-sdf | 211 |
| multi-pass-buffer | 185 |
| procedural-noise | 177 |
| game-interactive | 164 |
| cloud-atmosphere | 129 |
| water-fluid | 121 |
| audio-sound | 103 |
| space-astronomy | 96 |
| postprocess-filter | 91 |
| geometry-pattern | 90 |
| lighting-pbr-pathtracing | 77 |
| tutorial-educational | 68 |
| fire-energy | 58 |
| fractal | 57 |
| terrain-nature | 48 |
| uncategorized | 21 |
| text-ui | 18 |

## 高频标签

| 标签 | 数量 |
|---|---:|
| raymarching | 136 |
| 3d | 128 |
| 2d | 102 |
| procedural | 82 |
| noise | 56 |
| fractal | 36 |
| volumetric | 35 |
| raymarch | 34 |
| distancefield | 33 |
| sdf | 33 |
| clouds | 27 |
| water | 25 |
| cineshader | 23 |
| glow | 20 |
| voronoi | 20 |
| space | 19 |
| terrain | 19 |
| cloud | 18 |
| tunnel | 16 |
| particles | 15 |

## 技术结构

Pass 类型：

- image: 663
- buffer: 390
- common: 109
- sound: 30
- cubemap: 9

输入资源类型：

- buffer: 789
- texture: 439
- keyboard: 72
- cubemap: 65
- musicstream: 60
- volume: 17
- music: 14
- video: 8

本地预览可渲染性：

- medium: 411
- easy: 252

预览能力矩阵：

- complete: 555
- missing-media: 57
- visual-only: 51
- unsupported-audio: 0
- unsupported-video: 0
- unsupported-volume: 0

## 知识库覆盖

- 知识索引记录：663
- 有本地源码目录：663
- 有渲染截图引用：612
- 结构化草稿待人工复核：51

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
- `reports/shader-records.jsonl` 已经把每个 shader 转成一行检索记录，里面包含 `promptText` 字段，可直接用于向量化或关键词检索。
- 当前主知识库入口是 `curation/knowledge/generated/shader-index.json/jsonl` 和 `search-index.json`；CLI 用 `npm run knowledge:query`，本地 AI 调用服务用 `npm run knowledge:serve`。
- `knowledge:serve` 提供 `/search`、`/shader/<id>`、`/topics` 和 `/context`，可以直接返回 compact context 或按任务组合多个 shader 的上下文包。
- `knowledge:query -- --related=<shaderId>` 和 `/related/<id>` 可以从已有 shader 自动找同类参考，适合做“以这个效果为基础继续生成/改写”的上下文组装。
- `curation/knowledge/generated/related-index.json` 已预计算每个 shader 的相似参考，可供静态索引、Web 查看器或外部 agent 直接读取。
- `npm run knowledge:validate` 和 `npm run knowledge:smoke` 已作为当前知识库质量门禁，分别验证索引一致性和 HTTP 服务关键端点。
- 生成式 AI 后续可以先检索相似 shader，再读取对应 `shader.json` 和 `.glsl`，用“参考结构 + 用户描述”生成新 shader。
