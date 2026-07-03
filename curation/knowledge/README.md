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
npm run learning:taxonomy-build
        |
        +--> generated/shader-learning-taxonomy.json # learning-first classification
        +--> generated/learning-taxonomy-tree.json   # counted learning tree
        +--> learning-taxonomy-map.md                 # human learning taxonomy browser
        +--> docs/learning-taxonomy-review-queue.md   # long-term review queue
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
- `generated/shader-taxonomy.json`: Chinese tree classification for visual subject, technique, runtime and learning use.
- `generated/taxonomy-tree.json`: counted taxonomy nodes for front-end tree navigation.
- `generated/shader-learning-taxonomy.json`: learning-first classification for study route planning and AI retrieval filters.
- `generated/learning-taxonomy-tree.json`: counted learning taxonomy nodes for course-like navigation.
- `npm run knowledge:query -- --q="raymarching tunnel" --limit=8`: retrieve compact context.
- `npm run knowledge:query -- --topic=raymarching-sdf --limit=12 --json`: machine-readable topic slice.

## Human Entry Points

- [Learning Map](learning-map.md): staged route from shader basics to multi-pass systems.
- [Taxonomy Map](taxonomy-map.md): Chinese tree view for browsing the 1000 shader corpus.
- [Learning Taxonomy Map](learning-taxonomy-map.md): learning-first tree for deciding what to study next.
- [Learning Taxonomy Review Queue](../../docs/learning-taxonomy-review-queue.md): long-term queue for correcting low-confidence classifications.
- [AI Context Pack](ai-context-pack.md): compact guide for agents/tools consuming this knowledge base.
- `topics/*.md`: topic pages with recommended entries and direct links back to deep-dive Markdown.

## Refresh

Run this after adding or editing deep-generated shader notes:

```powershell
npm run knowledge:build
npm run taxonomy:build
npm run learning:taxonomy-build
```

Run a quick local search:

```powershell
npm run knowledge:query -- --q="cloud raymarch scattering" --limit=5
```
