# Shader 理解型整理流程

## 目标

这个项目的目标不是简单地做“用户输入描述 -> 搜索一个现成 shader”。真正要做的是让 AI 在本地依次分析 shader，结合视觉表现、源码结构和元数据，形成可复用的 Shader 知识库。

每个 shader 最终应该变成一个理解条目，而不只是一个文件夹：

- 它看起来是什么效果。
- 它用什么技术实现。
- 它的 pass 结构是什么。
- 它依赖哪些输入资源。
- 它适合归入哪些视觉/技术分类。
- 它对生成新 shader 有什么可借鉴模式。
- 它是否有 license 或作者限制。
- 复杂 shader 是否需要单独写说明文档。

## 单个 Shader 的整理顺序

1. 读取 `meta.json`、`shader.json` 和拆分后的 `.glsl`。
2. 本地渲染截图，必要时等待几秒观察是否依赖时间积累。
3. 对比截图、缩略图和源码，确认本地渲染是否可信。
4. 识别 pass 结构：单 pass、multi-buffer、feedback、postprocess、sound、cubemap 等。
5. 识别视觉类别：海面、云、地形、星云、分形、UI、游戏、噪声、光照、后处理等。
6. 识别技术类别：raymarching、SDF、fbm、Voronoi、path tracing、reaction diffusion、temporal accumulation 等。
7. 重写简介，不照搬 Shadertoy 原描述。
8. 写出实现机制摘要和可复用技巧。
9. 标记本地渲染限制和版权/训练限制。
10. 如果 shader 足够复杂，写独立长文档。

## 知识条目字段

推荐字段：

```yaml
id:
name:
author:
source_url:
local_folder:
visual_summary:
rewritten_description:
visual_categories:
technical_categories:
pass_structure:
inputs:
render_validation:
core_techniques:
code_reading_notes:
reuse_patterns:
generation_guidance:
limitations:
rights_notes:
needs_deep_dive:
```

## 分类原则

分类不是照抄原始 tags。原始 tags 只作为线索，最终分类要结合截图和代码。

例如：

- `Seascape` 不只是 `water`，还应该标为 `procedural ocean`、`height-field tracing`、`wave fbm`、`Fresnel reflection`。
- `Rainforest` 不只是 `raymarching`，还应该标为 `terrain raymarching`、`analytic derivatives`、`reprojection buffer`、`procedural vegetation`。
- `Star Nest` 不只是 `fractal`，还应该标为 `volumetric fractal`、`kaliset fold`、`space nebula`、`iterative density accumulation`。

## 简介重写规则

重写简介要回答“它真正做到了什么”，而不是翻译原描述。

好的简介应该包含：

- 用户能看到的视觉结果。
- 实现它的关键技术。
- 它的交互或时间变化。
- 它在生成新 shader 时可借鉴的方向。

不要写空泛主题，比如“表达了自然之美”。要复述画面和机制。

## 版权与 AI 使用

每个 shader 都必须保留 source URL、作者和 rights notes。

本项目当前阶段是本地 AI 辅助阅读、归纳和写理解笔记，不等同于训练 AI 模型。训练限制不应该阻止本地分析，但必须作为后续用途过滤字段保留下来。

有些 shader 注释中明确限制再分发、托管、商业使用或 AI training。这样的 shader 可以进入本地学习笔记和索引，但后续如果要训练模型、公开数据集、商业使用或自动生成衍生作品，必须单独过滤或取得授权。

数据库里应至少区分：

- `reference-ok`: 可本地参考、学习、做索引。
- `training-restricted`: 源码或作者声明不允许训练 AI。
- `license-unknown`: 没有明确许可，需要保守处理。
- `permissive`: 源码明确给出 MIT/CC0 等宽松许可。

## 批量处理策略

先不要让 AI 盲目处理 663 个。推荐分层推进：

1. Top 50：人工级深度整理，建立分类和描述标准。
2. Top 200：半自动整理，人工抽检。
3. 全量：批量生成初稿，再用本地渲染和规则检查过滤。

复杂 shader 的判断条件：

- pass 数大于 3。
- 使用 feedback buffer。
- 使用 volume、video、music、sound、cubemap。
- 源码超过 800 行。
- 引入重要技术，如 path tracing、GI、fluid simulation、reaction diffusion、neural/CNN、voxel traversal。

复杂 shader 需要独立文档，不只写一段简介。
