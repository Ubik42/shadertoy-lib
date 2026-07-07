# 数据与知识库流程

当前主链路：

```powershell
npm run ingest:scrape-love-top-1000
npm run ingest:catalog-rebuild -- assets/love-top-1000
npm run curation:batch
npm run curation:deep-draft-backfill
npm run knowledge:build
npm run knowledge:related-build
npm run taxonomy:build
npm run learning:build
npm run knowledge:validate
```

## 分层产物

1. 抓取层：`assets/love-top-1000/**/shader.json`、`meta.json`、`*.glsl`、媒体资源。
2. 整理层：`curation/generated/shaders/*.md` 和结构化整理记录。
3. 深读层：`curation/deep-generated/shaders/*.md`。
4. AI 索引层：`curation/knowledge/generated/shader-index.jsonl`、`search-index.json`、`related-index.json`。
5. 学习分类层：`shader-learning-map.json`。
6. 人类教学层：`teaching-manual/**/*.md`。

## 校验

- `npm run typecheck`
- `npm run knowledge:validate`
- `npm run knowledge:regression`
- `npm run knowledge:smoke`

长期维护时，先修源文档，再重建派生索引和手册。
