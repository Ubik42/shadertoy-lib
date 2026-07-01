# Rainforest Deep Dive

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
primary_files:
  - image.glsl
  - buffer_a.glsl
external_models: false
external_textures: false
pass_pattern: self-feedback buffer plus final image composite
```

## Short Answer

This shader does not use model data. It also does not use image textures, cubemaps, videos or mesh assets. The local folder only contains the captured Shadertoy metadata, two GLSL files and the thumbnail.

The multi-pass structure is not split as "terrain pass" and "tree pass". Almost the whole scene is rendered inside Buffer A. The Image pass samples Buffer A and applies a mild vignette.

Buffer A is self-feedback: it reads its own previous frame from `iChannel0`, stores the previous camera matrix in the first pixels of the buffer, and uses reprojection to average the current frame with the previous one. This is the main reason the image stabilizes over time.

## Pass Structure

```text
Buffer A
  input:  Buffer A previous frame
  output: full scene color plus camera data in first row

Image
  input:  Buffer A
  output: final visible image with vignette
```

## What Buffer A Contains

Buffer A is organized into code modules rather than separate render passes:

- utility and camera helpers
- hash, value noise and analytic noise derivatives
- fbm variants for 2D and 3D procedural fields
- cloud density and cloud lighting
- terrain height map, terrain normal and terrain shadow
- tree distance field, tree normal and tree shadow
- sky and atmospheric color
- main ray setup, raymarch, shading, color grading and reprojection

So the shader is conceptually layered, but technically it is one major rendering pass with many functions.

## Terrain

The terrain is a height field:

- `terrainMap(vec2 p)` returns height plus a high-slope/cliff flag.
- `terrainMapD(vec2 p)` returns height plus an analytic normal.
- `raymarchTerrain(...)` marches the camera ray against the terrain height and also detects when the ray enters the tree-height envelope.

The mountain shapes come from layered fbm over world-space x/z coordinates. The cliff look is added by reshaping the height field with smoothstep, then carrying the derivative through by chain rule.

## Trees

The trees are procedural distance-field approximations, not botanical models:

- `treesMap(...)` looks at nearby grid cells around the sample point.
- Each possible tree is positioned with hashes.
- Each tree body is an ellipsoid distance function via `sdEllipsoidY`.
- Noise distorts the ellipsoids so they read as irregular forest canopy.
- Material variation is derived from hash/fbm values.

This works because the camera sees the trees at distance and low detail. Up close they would not look like individual modeled trees.

## Clouds And Atmosphere

Clouds are not a texture layer. They are computed from animated 3D fbm with analytic derivatives:

- cloud density comes from procedural noise
- cloud normals come from the derivatives
- cloud shadows are sampled along the sun direction
- final cloud color is blended over terrain/trees using accumulated opacity

The sky and fog are tuned for this camera, so the scene feels composed rather than generic.

## Reprojection

At the end of Buffer A, the shader:

1. reads the previous camera matrix from the previous frame buffer,
2. projects the current world-space hit point into the previous frame,
3. samples the previous color,
4. mixes old and new color.

This smooths noise and expensive raymarching artifacts. The first frame is therefore not the best judge of the final look; the shader needs a short settling period.

## Local Curation Notes

For our database, this is a strong example of:

- procedural landscape composition
- one-buffer self-feedback rendering
- height-field terrain with analytic derivatives
- fake distant vegetation using ellipsoid SDFs
- procedural clouds with derivative normals
- temporal smoothing through reprojection

It should be classified as "multi-pass" only because Shadertoy uses Buffer A plus Image. Semantically, it is closer to "single scene renderer with temporal feedback and final postprocess" than to a multi-pass renderer where terrain, trees and clouds are rendered into separate buffers.

Rights notes are kept as a downstream-use flag. Local AI-assisted reading and personal understanding notes are in scope for this project; model-training, public dataset, redistribution and commercial derivative workflows need separate filtering or permission.
