# AI Context Pack

Use this file as the compact operating guide for agents that need to retrieve shader analysis from the local knowledge base.

## Retrieval Contract

1. Prefer `npm run knowledge:query` for ad-hoc lookup.
2. Prefer `generated/shader-index.jsonl` for ingestion into a vector store or external RAG pipeline.
3. Treat `curation/deep-generated/shaders/*.md` as the human-authored source of truth.
4. Use `render_sample` and `source_files` from each record when visual or code evidence is required.

## Record Fields

- `id`, `name`, `author`, `source_url`: Shadertoy identity.
- `zh_subtitle`: short Chinese subtitle for list UI and compact retrieval.
- `document_path`: deep analysis Markdown.
- `render_sample`: local screenshot path.
- `source_files`: local GLSL files under `local_folder`.
- `topics`: normalized learning/search topics.
- `preview_capability`, `preview_capability_label`, `preview_capability_notes`: current local preview support state.
- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`, `second_pass_review`: curated analysis sections.
- `rights_flags`: local reuse and attribution flags extracted from deep status.

## Commands

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
```

## Available Topics

- `shader-fundamentals` (421): Shader 基础与坐标系统
- `raymarching-sdf` (805): Raymarching / SDF
- `procedural-noise` (537): Procedural Noise / fBM
- `fractal-folding` (198): Fractal / Folding
- `volumetric-clouds` (387): Volumetric / Clouds / Atmosphere
- `water-terrain-nature` (242): Water / Terrain / Nature
- `lighting-materials` (783): Lighting / Materials
- `path-tracing` (110): Path Tracing / Ray Tracing
- `postprocessing` (401): Postprocess / Image Filter
- `multi-pass-feedback` (337): Multi-pass / Feedback
- `simulation-fluid` (174): Simulation / Fluid State
- `patterns-geometry` (441): Patterns / Geometry / Tiling
- `space-energy` (303): Space / Fire / Energy
- `audio-sound` (241): Audio / Sound
- `interaction-game-ui` (323): Interaction / Game / UI
- `texture-media` (812): Texture / Media Sampling
- `optimization-code-golf` (121): Optimization / Code Golf
- `visual-composition` (622): Visual Composition / Style

Indexed shader count: 1000
