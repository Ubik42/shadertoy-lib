# AI Context Pack

Use this file as the compact operating guide for agents that need to retrieve shader analysis from the local knowledge base.

## Retrieval Contract

1. Prefer `npm run knowledge:query` for ad-hoc lookup.
2. Prefer `generated/ai-learning-chunks.jsonl` when the task needs concept/case/comparison/risk retrieval rather than one-record-per-shader lookup.
3. Prefer `generated/shader-index.jsonl` for simple one shader per line ingestion.
4. Use `generated/shader-taxonomy.json` when the task needs tree navigation, main categories, technique filters or front-end filters.
5. Treat `curation/deep-generated/shaders/*.md` as the human-authored source of truth.
6. Use `render_sample` and `source_files` from each record when visual or code evidence is required.

## Record Fields

- `id`, `name`, `author`, `source_url`: Shadertoy identity.
- `zh_subtitle`: short Chinese subtitle for list UI and compact retrieval.
- `document_path`: deep analysis Markdown.
- `render_sample`: local screenshot path.
- `source_files`: local GLSL files under `local_folder`.
- `topics`: normalized learning/search topics.
- `preview_capability`, `preview_capability_label`, `preview_capability_notes`: current local preview support state.
- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`, `second_pass_review`, `quality_audit`: curated analysis sections.
- `rights_flags`: local reuse and attribution flags extracted from deep status.

## Taxonomy Files

- `generated/shader-taxonomy.json`: one record per shader with `primary_visual_path` as the main category, auxiliary technique paths, confidence and evidence.
- `generated/taxonomy-tree.json`: flattened tree nodes with visual/all-path counts, suitable for front-end navigation.
- `taxonomy-map.md`: human-readable Chinese classification map with representative samples.

## AI Chunk Files

- `generated/ai-learning-chunks.jsonl`: concept, case, comparison and risk chunks for RAG/agent retrieval.
- `generated/ai-learning-chunks-manifest.json`: chunk counts and source contract.
- `ai-learning-chunks.md`: human-readable usage guide for the chunk layer.

## Commands

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
npm run knowledge:chunks
npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8
npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context
npm run taxonomy:build
```

## Available Topics

- `shader-fundamentals` (702): Shader 基础与坐标系统
- `raymarching-sdf` (788): Raymarching / SDF
- `procedural-noise` (577): Procedural Noise / fBM
- `fractal-folding` (215): Fractal / Folding
- `volumetric-clouds` (432): Volumetric / Clouds / Atmosphere
- `water-terrain-nature` (273): Water / Terrain / Nature
- `lighting-materials` (792): Lighting / Materials
- `path-tracing` (79): Path Tracing / Ray Tracing
- `postprocessing` (464): Postprocess / Image Filter
- `multi-pass-feedback` (369): Multi-pass / Feedback
- `simulation-fluid` (231): Simulation / Fluid State
- `patterns-geometry` (491): Patterns / Geometry / Tiling
- `space-energy` (378): Space / Fire / Energy
- `audio-sound` (96): Audio / Sound
- `interaction-game-ui` (415): Interaction / Game / UI
- `texture-media` (496): Texture / Media Sampling
- `optimization-code-golf` (175): Optimization / Code Golf
- `visual-composition` (727): Visual Composition / Style

Indexed shader count: 1000
