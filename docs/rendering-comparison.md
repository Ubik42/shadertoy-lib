# Rendering Comparison

Reference repos checked locally:

- `mvilledieu/shadertoy-react` at `d92d3e3`
- `reindernijhoff/shadertoy-package` at `53c4596`, archived at `D:\_reference\github\reindernijhoff\shadertoy-package` and linked from `source/shadertoy-package`

## What We Save

Each crawled shader folder now contains:

- `shader.json`: Shadertoy-shaped JSON with `info` and `renderpass`.
- `meta.json`: normalized metadata for catalog/list UI.
- `*.glsl`: one readable GLSL file per render pass.

The crawler output can also rebuild:

- `index.md`: human-readable table.
- `index.json`: frontend-friendly catalog.

## shadertoy-react

This package is a small React canvas component. It accepts one fragment shader string through `fs`, injects common Shadertoy uniforms such as `iTime`, `iResolution`, `iMouse`, `iDate`, and supports an array of image/video textures.

It is useful for simple single-pass shaders. It does not directly consume Shadertoy export JSON, and its own README lists multi-pass support as future work. To use it with our crawled data, a frontend would need an adapter that picks the `image` pass from `shader.json`, passes `pass.code` as `fs`, and maps simple texture inputs into the `textures` prop.

Limitations for mimicking Shadertoy:

- Buffer passes are not handled as Shadertoy render passes.
- `common` code must be manually prepended.
- Cubemap, keyboard, music, webcam, and sound passes need custom work.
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

This is a much closer fit for our crawler output because it reads `shader.renderpass`, detects `common`, creates buffer passes, maps buffer inputs, and can load textures/cubemaps through `mediaMapping`.

Limitations for mimicking Shadertoy:

- External media still needs a local/CDN mapping if Shadertoy URLs cannot be fetched directly.
- Sound, video, music stream, webcam, mic, and some specialized inputs still require extra UI/runtime support.
- A full Shadertoy-like page still needs our own shell: shader list, player chrome, pass tabs, code viewer, metadata, comments, and error display.

## Recommendation

Use the local `@reindernijhoff/shadertoy` package from `source/shadertoy-package` as the main renderer for a Shadertoy-like frontend. Keep `shadertoy-react` as an optional lightweight renderer for single-pass preview cards or simple decorative previews.

The crawler's `shader.json` plus `index.json` is enough to build a local gallery:

1. Load `assets/sample-shaders/index.json`.
2. Show cards from `name`, `author`, `likes`, `views`, `tags`, and `folder`.
3. On detail view, fetch `${folder}/shader.json`.
4. Render it with `ShadertoyRendererComponent`.
5. Fetch `${folder}/meta.json` for normalized metadata and pass/file tabs.
