# AI Learning Chunks

这层索引把教学手册、技术簇、单 shader 深读、同类对照和运行风险拆成 AI 可直接检索的 JSONL chunk。它不是替代深读文档，而是给 RAG/agent 先定位“该读哪类知识、看哪些案例、差异在哪里、能不能本地预览或改写”。

## 输出

- JSONL：`curation/knowledge/generated/ai-learning-chunks.jsonl`
- Manifest：`curation/knowledge/generated/ai-learning-chunks-manifest.json`

## Chunk 类型

| 类型 | 数量 | 用途 |
|---|---:|---|
| concept | 58 | 教学章节和技术簇，用来回答“先学什么、概念边界是什么”。 |
| case | 1000 | 单个 shader 的学习定位、实现摘要、源码路径和练习方向。 |
| comparison | 1000 | 从 related-index 派生的同类案例对照，用来找参考和差异。 |
| risk | 788 | 媒体/音频/volume/cubemap/交互/授权/预览风险，用来判断能否直接预览或改写。 |

## 字段约定

- `chunk_id`：稳定 ID，例如 `case:Ms2SD1`、`comparison:Ms2SD1`。
- `chunk_type`：`concept`、`case`、`comparison`、`risk`。
- `retrieval_intent`：这条 chunk 适合回答的问题类型。
- `searchable_text`：给全文检索或 embedding 的压缩中文上下文。
- `payload`：结构化证据，保留路径、章节、预览能力、输入类型和同类案例。
- `source_paths` / `source_urls`：返回给用户或 agent 继续深读的权威来源。

## 推荐使用方式

1. 用户问“我要某种效果”时，先检索 `concept` 和 `case`，确定技术簇和代表案例。
2. 用户问“这个 shader 能不能改成某效果”时，追加检索 `comparison`，找相似案例和可替代路径。
3. 用户问“为什么黑屏/没有声音/能不能换资源”时，优先检索 `risk`。
4. 输出答案时把 chunk 当路由层，最终判断仍回到 `curation/deep-generated/shaders/*.md` 和源码。

## 命令

```powershell
npm run knowledge:chunks
npm run knowledge:chunk-query -- --q="液态玻璃 折射" --limit=8
npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context
npm run knowledge:chunk-query -- --shader=Ms2SD1 --type=comparison --json
```

常用筛选：

- `--type concept|case|comparison|risk`
- `--shader Ms2SD1`
- `--chapter natural.water-ocean`
- `--preview complete`
- `--context` 输出可直接给 AI 使用的上下文包。
