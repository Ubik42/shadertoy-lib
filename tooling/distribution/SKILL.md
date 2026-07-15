---
name: shadertoy-learning-kit
description: Use this local package to teach, explain, compare, classify, query, or migrate the 1000 curated Shadertoy shaders with a technical learning path, four-section code analysis, original GLSL, public algorithms, and rights metadata.
---

# Shadertoy Learning Kit

## Purpose

Use this package when the user asks to:

- learn Shader techniques from simple to complex;
- explain a specific Shadertoy program or visual mechanism;
- compare implementations that share technical logic;
- find representative examples for an algorithm;
- migrate a Shadertoy technique to Unity, Unreal Engine, Godot, WebGL, or another rendering pipeline;
- inspect source, Pass topology, inputs, performance risks, or reuse constraints.

Treat the package as a linked evidence system. Do not answer from a title, screenshot, tag, or flattened summary alone.

## Canonical Sources

Use sources in this order:

1. `curation/02-知识系统/机器索引/shader-learning-path-map.jsonl` for learning order, primary chapter, secondary chapters, difficulty and classification evidence.
2. `curation/02-知识系统/机器索引/shader-index.jsonl` for identity, document/source paths, preview image, rights flags and `code_explanation_sections`.
3. `curation/01-深读源文档/逐篇分析/<shader>.md` for the complete teaching report.
4. Files listed in `source_files` for exact GLSL behavior.
5. `curation/01-深读源文档/公共逻辑/` for shared mechanisms explicitly referenced by a case.
6. `docs/技术专题/` for cross-case synthesis and engine migration.
7. `curation/02-知识系统/机器索引/ai-learning-chunks.jsonl` for retrieval candidates, followed by verification against the sources above.

The primary chapter defines the teaching position. Secondary chapters are comparison axes, not competing main classifications.

## Required Four-Section Contract

For code teaching, read only the four entries under `code_explanation_sections` or under the report parent heading `## 代码理解与教学拆解`, in this order:

1. `整体流程伪代码`
2. `逻辑梳理`
3. `关键算法`
4. `难点效果怎样形成`

Do not treat `当前代码阅读` found in historical material under `## 其他信息` as current teaching content.

Preserve long pseudocode when it represents meaningful top-level stages. Summarize only repeated branches or low-level expressions, while retaining inputs, outputs, loops, state transitions, Pass dependencies and termination conditions.

## Workflow

1. Locate candidates:

   `node tools/query.mjs --q=<keyword> --limit=8`

2. For a known shader, obtain the merged record and four teaching sections:

   `node tools/query.mjs --id=<ShadertoyID> --full`

3. Read its primary learning chapter before explaining why it belongs at that point in the path.
4. Read the complete deep report.
5. Open every relevant file in `source_files` when the question depends on exact code, Pass order, a function, formula, loop bound, texture read or numerical edge case.
6. Follow `public_logic_refs` into common-logic documents when comparing or extracting reuse.
7. Check `rights_flags` and `RIGHTS.md` before recommending source reuse or redistribution.

## Answering Rules

- Separate observed facts, report conclusions and your own inference.
- Explain visual causality as data flow: inputs -> coordinate/geometry construction -> sampling or marching -> material/lighting -> compositing/output.
- Distinguish a visual effect from the mechanism that produces it. Similar images may belong to different technical chapters.
- For engine migration, map Shadertoy uniforms and Passes to engine resources, render targets, material stages, meshes/full-screen passes and frame history.
- State which parts transfer directly, which need pipeline reconstruction, and which are only artistic approximations.
- Include the Shader ID and local evidence paths so another agent can reproduce the answer.
- Use original GLSL for exact identifiers. Use pseudocode for teaching structure; do not invent a Chinese-commented source variant.
- Mention performance budgets when loops, ray marching, neighborhood sampling, feedback buffers, path tracing or large media inputs dominate cost.
- Never interpret `reviewed_visual_and_code` as a source-code license. Rights are decided by the original source terms and package authorization.

## Output Shape

For a single-case explanation, prefer:

1. learning position and why it is useful;
2. visible result and actual mechanism;
3. four-section code understanding;
4. key source evidence;
5. reusable engine lesson;
6. limitations, performance and rights.

For a comparison, group by shared mechanism first, then contrast data representation, complexity, quality, controllability and engine migration cost.
