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
npm run knowledge:chunks
        |
        +--> generated/ai-learning-chunks.jsonl    # concept/case/comparison/risk chunks for AI/RAG
        +--> generated/ai-learning-chunks-manifest.json
        +--> ai-learning-chunks.md                 # human contract for chunk usage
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
        +--> generated/teaching-manual-manifest.json # teaching manual file map
        +--> shader-learning-book.md             # compact route index
        +--> shader-learning-book/*.md           # compact stage volumes
        +--> teaching-manual/*.md                # detailed chapter teaching manual
```

## Current State

- Indexed shaders: 1000
- Active topics: 18
- With render samples: 663
- With local source folders: 1000
- Complete preview records: 914

## AI Entry Points

- `generated/manifest.json`: schema, counts and output locations.
- `generated/shader-index.jsonl`: one shader per line, suitable for RAG ingestion or agent batch reading.
- `generated/shader-subtitles.json`: Chinese subtitles for every shader in the local catalog.
- `generated/preview-capabilities.json`: per-shader local preview capability matrix.
- `generated/search-index.json`: weighted term index used by the local query command.
- `generated/ai-learning-chunks.jsonl`: AI/RAG chunk layer split into concept, case, comparison and risk records.
- `generated/ai-learning-chunks-manifest.json`: schema, source files and chunk counts for the chunk layer.
- `generated/shader-taxonomy.json`: Chinese tree classification for main category and technique implementation, including runtime capability.
- `generated/taxonomy-tree.json`: counted taxonomy nodes for front-end tree navigation.
- `generated/shader-learning-map.jsonl`: one shader per line with learning stage, chapter, role, difficulty, and review status.
- `generated/teaching-manual-manifest.json`: machine-readable file map for the detailed teaching manual.
- `npm run knowledge:query -- --q="raymarching tunnel" --limit=8`: retrieve compact context.
- `npm run knowledge:query -- --topic=raymarching-sdf --limit=12 --json`: machine-readable topic slice.
- `npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8`: retrieve AI learning chunks by intent and type.
- `npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context`: retrieve risk/debug context chunks.

## Human Entry Points

- [Shader Learning Book](shader-learning-book.md): compact split-book index for the 1000-shader learning route.
- [Teaching Manual](teaching-manual/README.md): detailed chapter manuals with technique clusters, per-shader breakdowns and comparison paths.
- [Learning Map](learning-map.md): staged route from shader basics to multi-pass systems.
- [Taxonomy Map](taxonomy-map.md): Chinese tree view for browsing the 1000 shader corpus.
- [AI Context Pack](ai-context-pack.md): compact guide for agents/tools consuming this knowledge base.
- [AI Learning Chunks](ai-learning-chunks.md): contract for concept/case/comparison/risk chunk retrieval.
- `topics/*.md`: topic pages with recommended entries and direct links back to deep-dive Markdown.

## Refresh

Run this after adding or editing deep-generated shader notes:

```powershell
npm run knowledge:build
npm run knowledge:chunks
npm run taxonomy:build
npm run learning:build
```

Run a quick local search:

```powershell
npm run knowledge:query -- --q="cloud raymarch scattering" --limit=5
npm run knowledge:chunk-query -- --q="黄色海面 云层" --context
```
