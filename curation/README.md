# Shader Curation

这里是 shader 知识整理层，分成三类内容：原始整理产物、逐篇深读源文档、从深读派生出来的索引和教学材料。

## 目录约定

- `shaders/`：早期人工单篇知识卡，保留为参考。
- `deep-dives/`：复杂 shader 的独立说明文档，保留为参考。
- `queue/`：待分析 shader 的分析包，可由脚本生成。
- `generated/`：批量整理草稿，包含每个 shader 的生成报告、重写简介、结构化记录和分类合并报告。
- `deep-generated/`：当前知识库的源文档层，结合截图、源码和 pass 结构逐篇重写。
- `knowledge/`：派生知识层，包含 AI 检索索引、主题页、学习分类、轻量学习书和深度教学手册。

## 人类学习入口

- `../docs/用户阅读/阅读入口.md`：用户阅读总入口。
- `../docs/用户阅读/1000个Shader分类学习路线.md`：1000 个 shader 的分阶段分类学习路线。
- `knowledge/teaching-manual/README.md`：深度教学手册总入口，按 28 个学习章节拆分。
- `knowledge/teaching-manual/00-technical-distribution.md`：1000 个 shader 的技术分布总览。
- `knowledge/teaching-manual/01-curation-quality.md`：整理质量统计和下一批深读补写队列。
- `knowledge/shader-learning-book.md`：轻量学习路线索引，适合快速扫目录。
- `knowledge/topics/*.md`：按主题聚合的推荐条目。

## AI / 前端入口

- `knowledge/generated/shader-index.jsonl`：一行一个 shader 的 RAG/AI ingestion 文件。
- `knowledge/generated/search-index.json`：本地关键词检索索引。
- `knowledge/generated/shader-learning-map.json`：前端使用的学习分类、难度、角色、练习方向。
- `knowledge/generated/teaching-manual-manifest.json`：教学手册文件清单和整理质量统计。
- `knowledge/generated/preview-capabilities.json`：本地预览能力矩阵。

整理流程见：

```text
docs/工程说明/信息架构.md
docs/工程说明/Shader整理流程.md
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
