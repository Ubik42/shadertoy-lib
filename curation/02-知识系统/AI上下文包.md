# AI 上下文包

这个文件是给 agent 或检索工具使用的简明操作说明，用来从本地知识库里定位 shader 分析。

## 检索约定

1. 临时查询优先用 `npm run knowledge:query`。
2. 需要按概念、案例、对照、风险检索时，优先用 `机器索引/ai-learning-chunks.jsonl`。
3. 只需要一行一个 shader 的基础摄取时，用 `机器索引/shader-index.jsonl`。
4. 需要分类、学习顺序和章节关系时，只用 `机器索引/shader-learning-map.jsonl` 与 `1000个Shader学习地图与分类树.md`。
5. `topics` 只用于扩大检索召回，不能作为 Shader 的主分类或学习顺序。
6. `curation/01-深读源文档/逐篇分析/*.md` 是单篇算法判断的权威来源。
7. 需要视觉或源码证据时，读取记录里的 `render_sample` 和 `source_files`。

## 记录字段

- `id`, `name`, `author`, `source_url`：Shadertoy 身份信息。
- `zh_subtitle`：用于列表 UI 和轻量检索的中文副标题。
- `document_path`：深读分析 Markdown。
- `render_sample`：本地截图路径。
- `source_files`：`local_folder` 下的本地 GLSL 文件。
- `topics`：宽泛检索主题，只能用来召回候选，不能替代人工学习分类。
- `preview_capability`, `preview_capability_label`, `preview_capability_notes`：当前本地预览支持状态。
- `code_explanation_sections`：按固定顺序保存“整体流程伪代码、逻辑梳理、关键算法、难点效果怎样形成”，是代码教学和 AI 取证的权威结构。
- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`, `second_pass_review`, `quality_audit`：整理后的分析段落。
- `rights_flags`：从深读状态提取的本地复用和署名风险标记。

## 权威分类文件

- `learning-overrides.json`：1000 条人工深读分类覆盖，`review_status` 全部为 `manual_deep_read`。
- `机器索引/shader-learning-map.jsonl`：每篇唯一主章节、辅助章节、难度、角色与人工复核状态。
- `1000个Shader学习地图与分类树.md`：1000 篇唯一归类的全量树与正式学习顺序。
- `学习分类进度.md`：人工覆盖数量和各阶段、章节计数。

## AI Chunk 文件

- `机器索引/ai-learning-chunks.jsonl`：给 RAG/agent 检索的概念、案例、对照和风险 chunk。
- `机器索引/ai-learning-chunks-manifest.json`：chunk 数量和来源约定。
- `AI学习Chunk说明.md`：chunk 层的人类可读使用说明。

## 命令

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
npm run knowledge:chunks
npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8
npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context
```

## 检索主题（非分类）

- `shader-fundamentals` (930): Shader 基础与坐标系统
- `raymarching-sdf` (803): 光线步进 / 距离场 SDF
- `procedural-noise` (579): 程序噪声 / fBM
- `fractal-folding` (259): 分形 / 空间折叠
- `volumetric-clouds` (455): 体积渲染 / 云 / 大气
- `water-terrain-nature` (287): 水体 / 地形 / 自然
- `lighting-materials` (821): 光照 / 材质
- `path-tracing` (71): 路径追踪 / 光线追踪
- `postprocessing` (574): 后处理 / 图像滤镜
- `multi-pass-feedback` (550): 多 Pass / 反馈
- `simulation-fluid` (254): 模拟 / 流体状态
- `patterns-geometry` (525): 图案 / 几何 / 平铺
- `space-energy` (376): 太空 / 火焰 / 能量
- `audio-sound` (83): 音频 / 声音
- `interaction-game-ui` (439): 交互 / 游戏 / UI
- `texture-media` (584): 纹理 / 媒体采样
- `optimization-code-golf` (205): 优化 / 短代码
- `visual-composition` (770): 视觉构图 / 风格

已索引 shader 数量：1000
