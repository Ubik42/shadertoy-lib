# Shader Knowledge System

这个目录是深读文档的派生知识层，用来同时服务 AI 检索调用和人类学习。

## Architecture

```text
curation/deep-generated/shaders/*.md
        |
        v
npm run knowledge:build
        |
        +--> generated/shader-index.json      # structured records
        +--> generated/shader-index.jsonl     # AI/RAG ingestion
        +--> generated/shader-subtitles.json  # all catalog Chinese subtitles
        +--> generated/preview-capabilities.json # local preview capability matrix
        +--> generated/search-index.json      # local weighted term index
        +--> generated/topics.json            # topic graph
        +--> learning-map.md                  # human study route
        +--> topics/*.md                      # topic entry pages
        |
        v
npm run taxonomy:build
        |
        +--> generated/shader-taxonomy.json   # per-shader Chinese tree classification
        +--> generated/taxonomy-tree.json     # counted navigation tree
        +--> taxonomy-map.md                  # human taxonomy browser
        |
        v
npm run learning:build
        |
        +--> generated/shader-learning-map.json  # per-shader learning chapter classification
        +--> generated/shader-learning-map.jsonl # AI/RAG ingestion for learning routes
        +--> shader-learning-book.md             # split-book index and route overview
        +--> shader-learning-book/*.md           # stage volumes and full appendix
        +--> learning-classification-progress.md # manual review progress and next batch
```

## Current State

- Indexed shaders: 1000
- Active topics: 18
- With render samples: 663
- With local source folders: 1000
- Complete preview records: 849

## AI Entry Points

- `generated/manifest.json`: schema, counts and output locations.
- `generated/shader-index.jsonl`: one shader per line, suitable for RAG ingestion or agent batch reading.
- `generated/shader-subtitles.json`: Chinese subtitles for every shader in the local catalog.
- `generated/preview-capabilities.json`: per-shader local preview capability matrix.
- `generated/search-index.json`: weighted term index used by the local query command.
- `generated/shader-taxonomy.json`: Chinese tree classification for main category and technique implementation, including runtime capability.
- `generated/taxonomy-tree.json`: counted taxonomy nodes for front-end tree navigation.
- `generated/shader-learning-map.jsonl`: one shader per line with learning stage, chapter, role, difficulty, and review status.
- `npm run knowledge:query -- --q="raymarching tunnel" --limit=8`: retrieve compact context.
- `npm run knowledge:query -- --topic=raymarching-sdf --limit=12 --json`: machine-readable topic slice.

## Human Entry Points

- [Shader Learning Book](shader-learning-book.md): split teaching book index for the 1000-shader learning route.
- `shader-learning-book/*.md`: per-stage teaching volumes plus the full hotness-order appendix.
- [Learning Map](learning-map.md): staged route from shader basics to multi-pass systems.
- [Learning Classification Progress](learning-classification-progress.md): manual review count and next batch to read.
- [Taxonomy Map](taxonomy-map.md): Chinese tree view for browsing the 1000 shader corpus.
- [AI Context Pack](ai-context-pack.md): compact guide for agents/tools consuming this knowledge base.
- `topics/*.md`: topic pages with recommended entries and direct links back to deep-dive Markdown.

## Refresh

Run this after adding or editing deep-generated shader notes:

```powershell
npm run knowledge:build
npm run taxonomy:build
npm run learning:build
```

Run a quick local search:

```powershell
npm run knowledge:query -- --q="cloud raymarch scattering" --limit=5
```
