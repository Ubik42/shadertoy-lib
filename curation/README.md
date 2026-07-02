# Shader Curation

这里存放人工/AI 共同整理出来的 Shader 理解条目。

目录约定：

- `shaders/`：单个 shader 的知识卡。
- `deep-dives/`：复杂 shader 的独立说明文档。
- `queue/`：待分析 shader 的分析包，可由脚本生成。
- `generated/`：批量整理结果，包含每个 shader 的生成报告、重写简介、结构化记录和分类合并报告。
- `deep-generated/`：结合截图、源码和 pass 结构逐篇重写的长期深读文档。
- `knowledge/`：从深读文档派生的 AI 检索索引、学习地图和主题页。

整理流程见：

```text
docs/shader-curation-workflow.md
```

生成单个分析包：

```powershell
npm run curation:prepare -- Ms2SD1
```

批量处理当前本地语料：

```powershell
npm run curation:batch -- --force
```

主要输出：

- `curation/generated/shaders/`：每个 shader 的整理报告。
- `curation/generated/descriptions.jsonl`：可导入数据库的重写简介。
- `curation/generated/records.json`：结构化整理记录。
- `curation/generated/category-merge.md`：同类效果的分类合并报告。
- `curation/generated/state.json`：长任务状态，记录处理数量和失败项。

深读文档生成 AI/学习索引：

```powershell
npm run knowledge:build
npm run knowledge:query -- --q="raymarching tunnel" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
```

主要输出：

- `curation/knowledge/generated/shader-index.jsonl`：供 AI/RAG ingestion 的结构化 JSONL。
- `curation/knowledge/generated/search-index.json`：本地关键词检索索引。
- `curation/knowledge/learning-map.md`：人类学习路线。
- `curation/knowledge/topics/*.md`：按技术主题聚合的学习页。
