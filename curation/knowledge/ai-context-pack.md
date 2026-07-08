# AI Context Pack

Use this file as the compact operating guide for agents that need to retrieve shader analysis from the local knowledge base.

## Retrieval Contract

1. Prefer `npm run knowledge:query` for ad-hoc lookup.
2. Prefer `generated/shader-index.jsonl` for ingestion into a vector store or external RAG pipeline.
3. Use `generated/shader-taxonomy.json` when the task needs tree navigation, main categories, technique filters or front-end filters.
4. Treat `curation/deep-generated/shaders/*.md` as the human-authored source of truth.
5. Use `render_sample` and `source_files` from each record when visual or code evidence is required.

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

## Commands

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
npm run taxonomy:build
```

## Available Topics

- `shader-fundamentals` (663): Shader 基础与坐标系统
- `raymarching-sdf` (782): Raymarching / SDF
- `procedural-noise` (560): Procedural Noise / fBM
- `fractal-folding` (203): Fractal / Folding
- `volumetric-clouds` (423): Volumetric / Clouds / Atmosphere
- `water-terrain-nature` (265): Water / Terrain / Nature
- `lighting-materials` (776): Lighting / Materials
- `path-tracing` (80): Path Tracing / Ray Tracing
- `postprocessing` (441): Postprocess / Image Filter
- `multi-pass-feedback` (350): Multi-pass / Feedback
- `simulation-fluid` (224): Simulation / Fluid State
- `patterns-geometry` (446): Patterns / Geometry / Tiling
- `space-energy` (345): Space / Fire / Energy
- `audio-sound` (102): Audio / Sound
- `interaction-game-ui` (391): Interaction / Game / UI
- `texture-media` (492): Texture / Media Sampling
- `optimization-code-golf` (152): Optimization / Code Golf
- `visual-composition` (697): Visual Composition / Style

Indexed shader count: 1000
