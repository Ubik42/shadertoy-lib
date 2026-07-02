# Rendering Comparison

Reference renderers checked locally:

- `mvilledieu/shadertoy-react` at `d92d3e3`
- Local renderer package linked from `source/shadertoy-package`

## What We Save

Each ingested shader folder now contains:

- `shader.json`: Shadertoy-shaped JSON with `info` and `renderpass`.
- `meta.json`: normalized metadata for catalog/list UI.
- `*.glsl`: one readable GLSL file per render pass.

The local dataset can also rebuild:

- `index.md`: human-readable table.
- `index.json`: frontend-friendly catalog.

## shadertoy-react

This package is a small React canvas component. It accepts one fragment shader string through `fs`, injects common Shadertoy uniforms such as `iTime`, `iResolution`, `iMouse`, `iDate`, and supports an array of image/video textures.

It is useful for simple single-pass shaders. It does not directly consume Shadertoy export JSON, and its own README lists multi-pass support as future work. To use it with our local data, a frontend would need an adapter that picks the `image` pass from `shader.json`, passes `pass.code` as `fs`, and maps simple texture inputs into the `textures` prop.

Limitations for mimicking Shadertoy:

- Buffer passes are not handled as Shadertoy render passes.
- `common` code must be manually prepended.
- Cubemap, keyboard, sound pass playback, music FFT/waveform, mic, video/webcam, and volume atlas inputs have local preview runtime coverage.
- It is not a full Shadertoy page renderer.

## shadertoy-package

This package is a TypeScript/JavaScript renderer that accepts Shadertoy-shaped JSON directly:

```ts
new ShadertoyRenderer(container, shader, {
  loop: true,
  pixelRatio: Math.min(window.devicePixelRatio, 2),
  mediaMapping: (url) => mediaMap[url],
});
```

It also exposes React bindings:

```tsx
<ShadertoyRendererComponent shader={shader} loop pixelRatio={2} />
```

This is a much closer fit for our local dataset because it reads `shader.renderpass`, detects `common`, creates buffer passes, maps buffer inputs, and can load textures/cubemaps through `mediaMapping`.

Limitations for mimicking Shadertoy:

- External media still needs a local/CDN mapping if Shadertoy URLs cannot be fetched directly.
- Music streams without direct audio files use fallback FFT data; mic/webcam depend on browser permission; complex volume shaders still need per-shader validation.
- A full Shadertoy-like page still needs our own shell: shader list, player chrome, pass tabs, code viewer, metadata, comments, and error display.

## Recommendation

Use the local `@reindernijhoff/shadertoy` package from `source/shadertoy-package` as the main renderer for a Shadertoy-like frontend. Keep `shadertoy-react` as an optional lightweight renderer for single-pass preview cards or simple decorative previews.

The dataset's `shader.json` plus `index.json` is enough to build a local gallery:

1. Load `assets/sample-shaders/index.json`.
2. Show cards from `name`, `author`, `likes`, `views`, `tags`, and `folder`.
3. On detail view, fetch `${folder}/shader.json`.
4. Render it with `ShadertoyRendererComponent`.
5. Fetch `${folder}/meta.json` for normalized metadata and pass/file tabs.
