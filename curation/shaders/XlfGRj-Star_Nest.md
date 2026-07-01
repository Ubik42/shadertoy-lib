# Star Nest

```yaml
id: XlfGRj
name: Star Nest
author: Kali
source_url: https://www.shadertoy.com/view/XlfGRj
local_folder: assets/love-top-1000/001172-XlfGRj-Star_Nest
render_sample: artifacts/render-samples/XlfGRj-Star_Nest.png
rights_notes: Source comment says MIT; keep author attribution.
needs_deep_dive: true
```

## Rewritten Description

A single-pass volumetric fractal star field that looks like a deep nebula full of dust, colored stars and a bright blue-white cluster. The shader casts rays through a tiled folded fractal field, repeatedly applies an absolute-value inversion formula, accumulates density-like brightness across volume steps, and uses distance-based fading and saturation control to create a space-cloud look.

## Visual Classification

- fractal nebula
- star field
- volumetric space dust
- animated camera drift
- mouse-rotatable view

## Technical Classification

- single image pass
- iterative fractal fold
- volumetric accumulation
- tiling space transform
- distance fading
- color grading by ray distance

## What The Code Is Doing

The shader constructs a view ray from the pixel coordinate and rotates it using time and mouse input. It then walks forward through the ray in fixed volume steps.

At each step, the sample position is folded into a tiled cell, then repeatedly transformed with an absolute-value inversion formula. The accumulated change in length acts like a density/detail measurement. That value is amplified, faded with distance, and added into the final color. The color uses the ray distance powers to bias the field toward warm and blue space tones.

The result is not a physical star renderer. It is an artistic volumetric fractal where repeated folding creates the illusion of enormous star clouds and nested dust.

## Reuse Patterns

- Use space folding to make a small formula look infinite.
- Use iterative length-change accumulation as a density proxy.
- March a fixed number of volume steps and fade far samples.
- Use simple color accumulation to turn scalar density into nebula color.

## Generation Guidance

This is a compact reference for creating cosmic fractal scenes. It is useful when the desired result is a dense, magical star cloud rather than physically accurate astronomy. The same structure can be adapted for tunnels, crystalline fog, magical particles or abstract volumetric backgrounds.

## Render Validation

The local preview produced a dense star-field screenshot with colored dust and a bright cluster, matching the expected visual identity of the shader.
