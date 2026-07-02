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
- `rewritten_summary`, `visual_summary`, `code_understanding`, `reusable_tips`, `limitations`: curated analysis sections.
- `rights_flags`: local reuse and attribution flags extracted from deep status.

## Commands

```powershell
npm run knowledge:query -- --q="transparent refraction" --limit=8
npm run knowledge:query -- --topic=multi-pass-feedback --limit=12
npm run knowledge:query -- --id=XtyGWD --json
```

## Available Topics

- `shader-fundamentals` (314): Shader 基础与坐标系统
- `raymarching-sdf` (432): Raymarching / SDF
- `procedural-noise` (290): Procedural Noise / fBM
- `fractal-folding` (104): Fractal / Folding
- `volumetric-clouds` (310): Volumetric / Clouds / Atmosphere
- `water-terrain-nature` (242): Water / Terrain / Nature
- `lighting-materials` (405): Lighting / Materials
- `path-tracing` (69): Path Tracing / Ray Tracing
- `postprocessing` (216): Postprocess / Image Filter
- `multi-pass-feedback` (182): Multi-pass / Feedback
- `simulation-fluid` (214): Simulation / Fluid State
- `patterns-geometry` (223): Patterns / Geometry / Tiling
- `space-energy` (199): Space / Fire / Energy
- `audio-sound` (109): Audio / Sound
- `interaction-game-ui` (198): Interaction / Game / UI
- `texture-media` (417): Texture / Media Sampling
- `optimization-code-golf` (68): Optimization / Code Golf
- `visual-composition` (367): Visual Composition / Style

Indexed shader count: 612
