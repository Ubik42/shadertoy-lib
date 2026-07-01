# Shader Curation

这里存放人工/AI 共同整理出来的 Shader 理解条目。

目录约定：

- `shaders/`：单个 shader 的知识卡。
- `deep-dives/`：复杂 shader 的独立说明文档。
- `queue/`：待分析 shader 的分析包，可由脚本生成。
- `generated/`：批量整理结果，包含每个 shader 的生成报告、重写简介、结构化记录和分类合并报告。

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
