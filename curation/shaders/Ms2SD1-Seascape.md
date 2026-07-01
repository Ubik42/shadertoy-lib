# Seascape

```yaml
id: Ms2SD1
name: Seascape
author: TDM
source_url: https://www.shadertoy.com/view/Ms2SD1
local_folder: assets/love-top-1000/002218-Ms2SD1-Seascape
render_sample: artifacts/render-samples/Ms2SD1-Seascape.png
rights_notes: Creative Commons BY-NC-SA 3.0 in source comment; reference only for local study unless usage complies.
needs_deep_dive: true
```

## Rewritten Description

A fully procedural ocean renderer showing a low camera skimming across dark blue, wind-chopped water toward a pale horizon. The shader does not use texture inputs. It builds the sea from layered procedural wave octaves, intersects the view ray with the animated height field, estimates normals from the detailed height map, then shades the surface with sky reflection, Fresnel, diffuse water tint, attenuation and a tight sun glint.

## Visual Classification

- procedural ocean
- open water horizon
- animated wave field
- realistic-ish lighting
- no external textures

## Technical Classification

- single image pass
- height-field ray tracing
- procedural noise
- layered wave octaves
- Fresnel reflection/refraction mix
- finite-difference normal estimation

## What The Code Is Doing

The shader treats the ocean as a time-varying height field. `sea_octave` produces a choppy wave cell from sine/cosine patterns distorted by noise. `map` and `map_detailed` stack several octaves at different frequencies and amplitudes. The cheaper map is used for tracing; the detailed map is used for normals.

Ray intersection is not general SDF raymarching. It brackets the height-field crossing between near and far distances, then repeatedly interpolates between the two sides of the surface. This is why the shader can draw a convincing ocean with a single pass and no buffers.

Shading is the second half of the effect: the sky color is reflected on grazing angles, the base water color comes through at steeper angles, and a strong specular term adds small white highlights. The final gamma curve makes the water look denser and more photographic.

## Reuse Patterns

- Use a cheap height map for intersection and a more detailed height map for normal/detail.
- Layer wave octaves with decreasing amplitude and increasing frequency.
- Use Fresnel to make water reflective near the horizon but more transparent/tinted near the viewer.
- Add distance attenuation so near waves get richer water color without needing real volumetric water.

## Generation Guidance

For a new ocean shader, this is a strong reference for procedural wave construction and water shading. It is less useful for shorelines, foam simulation, underwater caustics or interaction with objects, because the scene is only an infinite height-field ocean.

## Render Validation

The local preview produced a coherent ocean screenshot with horizon, detailed wave normals, blue water and specular highlights. This is a good renderability sample for single-pass procedural shaders.
