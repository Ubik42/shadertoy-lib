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

- `shader-fundamentals` (345): Shader 基础与坐标系统
- `raymarching-sdf` (468): Raymarching / SDF
- `procedural-noise` (322): Procedural Noise / fBM
- `fractal-folding` (114): Fractal / Folding
- `volumetric-clouds` (254): Volumetric / Clouds / Atmosphere
- `water-terrain-nature` (151): Water / Terrain / Nature
- `lighting-materials` (449): Lighting / Materials
- `path-tracing` (55): Path Tracing / Ray Tracing
- `postprocessing` (231): Postprocess / Image Filter
- `multi-pass-feedback` (198): Multi-pass / Feedback
- `simulation-fluid` (128): Simulation / Fluid State
- `patterns-geometry` (250): Patterns / Geometry / Tiling
- `space-energy` (218): Space / Fire / Energy
- `audio-sound` (116): Audio / Sound
- `interaction-game-ui` (220): Interaction / Game / UI
- `texture-media` (467): Texture / Media Sampling
- `optimization-code-golf` (80): Optimization / Code Golf
- `visual-composition` (411): Visual Composition / Style

Indexed shader count: 663
