# AI 上下文包

这个文件是给 agent 或检索工具使用的简明操作说明，用来从本地知识库里定位 shader 分析。人类学习不需要从这里开始读。

## 检索约定

1. 临时查询优先用 `npm run knowledge:query`。
2. 需要按概念、案例、对照、风险检索时，优先用 `generated/ai-learning-chunks.jsonl`。
3. 只需要一行一个 shader 的基础摄取时，用 `generated/shader-index.jsonl`。
4. 需要树形导航、主分类、技术筛选或前端过滤时，用 `generated/shader-taxonomy.json`。
5. `curation/deep-generated/shaders/*.md` 是人工深读后的权威来源。
6. 需要视觉或源码证据时，读取记录里的 `render_sample` 和 `source_files`。

## 记录字段

- `id`, `name`, `author`, `source_url`：Shadertoy 身份信息。
- `zh_subtitle`：用于列表 UI 和轻量检索的中文副标题。
- `document_path`：深读分析 Markdown。
- `render_sample`：本地截图路径。
- `source_files`：`local_folder` 下的本地 GLSL 文件。
- `topics`：归一化后的学习/检索主题。
- `preview_capability`, `preview_capability_label`, `preview_capability_notes`：当前本地预览支持状态。
- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`, `second_pass_review`, `quality_audit`：整理后的分析段落。
- `rights_flags`：从深读状态提取的本地复用和署名风险标记。

## 分类文件

- `generated/shader-taxonomy.json`：一条记录对应一个 shader，包含主分类路径、辅助技术路径、置信度和证据。
- `generated/taxonomy-tree.json`：带视觉路径/全部路径计数的扁平树节点，适合前端导航。
- `taxonomy-map.md`：带代表案例的中文分类浏览页。

## AI Chunk 文件

- `generated/ai-learning-chunks.jsonl`：给 RAG/agent 检索的概念、案例、对照和风险 chunk。
- `generated/ai-learning-chunks-manifest.json`：chunk 数量和来源约定。
- `ai-learning-chunks.md`：chunk 层的人类可读使用说明。

## 命令

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
npm run knowledge:chunks
npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8
npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context
npm run taxonomy:build
```

## 可用主题

- `shader-fundamentals` (702)：Shader 基础与坐标系统
- `raymarching-sdf` (788)：光线步进 / 距离场 SDF
- `procedural-noise` (577)：程序噪声 / fBM
- `fractal-folding` (215)：分形 / 空间折叠
- `volumetric-clouds` (432)：体积渲染 / 云 / 大气
- `water-terrain-nature` (273)：水体 / 地形 / 自然
- `lighting-materials` (792)：光照 / 材质
- `path-tracing` (79)：路径追踪 / 光线追踪
- `postprocessing` (464)：后处理 / 图像滤镜
- `multi-pass-feedback` (369)：多 Pass / 反馈
- `simulation-fluid` (231)：模拟 / 流体状态
- `patterns-geometry` (491)：图案 / 几何 / 平铺
- `space-energy` (378)：太空 / 火焰 / 能量
- `audio-sound` (96)：音频 / 声音
- `interaction-game-ui` (415)：交互 / 游戏 / UI
- `texture-media` (496)：纹理 / 媒体采样
- `optimization-code-golf` (175)：优化 / 短代码
- `visual-composition` (727)：视觉构图 / 风格

已索引 shader 数量：1000
