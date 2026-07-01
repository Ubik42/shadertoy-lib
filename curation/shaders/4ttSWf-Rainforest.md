# Rainforest

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
render_sample: artifacts/render-samples/4ttSWf-Rainforest.png
rights_notes: Source comment contains strict reuse and AI training restrictions; keep as reference-only unless permission is obtained.
needs_deep_dive: true
```

## Rewritten Description

A procedural mountain rainforest scene with layered green hills, distant cliffs, soft cloud cover and warm sunlight. The image pass mainly composites and vignettes a buffer result. The heavy work happens in a buffer pass that builds terrain, vegetation-like ellipsoid forms, clouds and lighting through procedural noise, analytic derivatives and raymarching, then uses a feedback/reprojection-style buffer to smooth the final render over time.

## Visual Classification

- procedural landscape
- rainforest / mountain valley
- volumetric-looking clouds
- cinematic terrain lighting
- distant vegetation approximation

## Technical Classification

- multi-pass buffer shader
- terrain raymarching
- analytic noise derivatives
- procedural ellipsoid vegetation
- temporal smoothing / reprojection
- postprocess vignette

## What The Code Is Doing

The image pass is intentionally small: it samples `iChannel0`, applies a gentle vignette, and outputs the result. This means the scene itself is produced in Buffer A.

Buffer A contains the procedural world. The code includes signed ellipsoid helpers, camera setup, hash/noise functions and noise derivatives. The shader uses analytic derivatives so terrain and cloud normals can be computed more cleanly than with naive finite differences. Trees are not individual botanical models; they are distant ellipsoid/noise masses arranged so that, at final resolution, they read as forest canopy.

The buffer feedback is part of the visual quality. Instead of relying only on one expensive sample, it smooths the render across frames. This makes it important to wait before judging a screenshot.

## Reuse Patterns

- Put expensive scene rendering in a buffer and keep the image pass as composition/postprocess.
- Use analytic derivatives for procedural terrain when normals matter.
- Use approximate primitive masses for distant vegetation instead of detailed geometry.
- Use reprojection or temporal accumulation to smooth a noisy/expensive procedural scene.

## Generation Guidance

This is a reference for AI-generated terrain shaders that need to look composed rather than purely mathematical. A new shader can borrow the architecture: buffer renders terrain and atmosphere, image pass handles final tone/vignette. Because of explicit source restrictions, do not treat this code as training data or copyable template.

## Render Validation

The local preview rendered a recognizable green mountain rainforest with clouded sky and strong lighting. Since it uses temporal smoothing, a single early screenshot may be less stable than the shader's settled state.
