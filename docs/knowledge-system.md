# 知识系统结构

知识系统同时服务三类使用方式：

- AI 检索：快速拿到 shader 的结构化上下文。
- Web 查看器：浏览、搜索、预览和查看源码。
- 人类学习：按学习路线读技术簇、案例拆解和对照案例。

## 机器索引

- `curation/knowledge/generated/shader-index.json`：完整结构化记录。
- `curation/knowledge/generated/shader-index.jsonl`：RAG/AI ingestion。
- `curation/knowledge/generated/search-index.json`：本地关键词检索。
- `curation/knowledge/generated/related-index.json`：相似 shader。
- `curation/knowledge/generated/preview-capabilities.json`：本地运行能力。
- `curation/knowledge/generated/shader-learning-map.json`：学习分类、难度、角色、练习方向。
- `curation/knowledge/generated/teaching-manual-manifest.json`：教学手册文件清单和整理质量统计。

## 人类文档

- `curation/knowledge/learning-map.md`：主题学习地图。
- `curation/knowledge/topics/*.md`：主题聚合页。
- `curation/knowledge/shader-learning-book.md`：轻量学习书索引。
- `curation/knowledge/teaching-manual/README.md`：深度教学手册入口。
- `curation/knowledge/teaching-manual/01-curation-quality.md`：已深读/草稿分布和下一批补写队列。

## 源文档

`curation/deep-generated/shaders/*.md` 是派生索引的主要依据。修改 shader 理解内容时优先改这里，然后运行：

```powershell
npm run knowledge:build
npm run taxonomy:build
npm run learning:build
```
