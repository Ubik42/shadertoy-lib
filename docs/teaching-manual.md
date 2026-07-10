# 深度教学手册

深度教学手册位于：

```text
curation/knowledge/teaching-manual/README.md
```

它由 `npm run learning:build` 自动生成，目标是把 1000 个 shader 变成可学习、可比较、可改写的教学体系。

## 结构

- `README.md`：手册总目录。
- `00-glsl-primer/`：手写 GLSL 零基础前置课，不由自动分类生成。
- `technical-clusters/`：手写技术簇规范，用于合并比较相似 shader。
- `00-technical-distribution.md`：技术分布总览。
- `01-curation-quality.md`：整理质量、已深读/草稿分布和下一批补写队列。
- `01-foundation/`：坐标、形状、随机、读代码。
- `02-geometry/`：射线、SDF、高度场、体素、空间折叠。
- `03-material/`：光照、透明、PBR、半透明、后处理。
- `04-natural/`：水体、地形、云雾、火焰、宇宙。
- `05-systems/`：多 pass、反馈、模拟、音频、交互。
- `06-composition/`：风格、工程组织、性能、复刻。

## 每章内容

- 前置课：fragment shader 心智模型、GLSL 类型、坐标颜色、mask/抗锯齿、输入和调试读法。
- 技术簇：代表案例、变体案例、边界案例、常见误解、练习路线和前端展示建议。
- 学习定位：本章概念、练习目标和读法。
- 导学路线：先读代表案例、横向比较顺序和下一批补写重点。
- 技术分布：本章样本数、难度、角色、预览能力、高频辅助技术。
- 技术簇与合并阅读：把技术相近的 shader 放在一起比较。
- 案例详解：逐个 shader 说明为什么读、做法拆解、独特亮点、学习动作、对照阅读和边界。

## 维护方式

手册正文由 `scripts/build-learning-curriculum.ts` 生成。要改内容时：

1. GLSL 零基础前置课，直接改 `curation/knowledge/teaching-manual/00-glsl-primer/*.md`。
2. 技术簇规范，直接改 `curation/knowledge/teaching-manual/technical-clusters/*.md`。
3. 单个 shader 的分析、边界、对照阅读，改 `curation/deep-generated/shaders/*.md`。
4. 学习章节、难度、角色，改 `curation/knowledge/learning-overrides.json`。
5. 章节顶部的人工“分层读法”，改 `scripts/build-learning-curriculum.ts` 中的 `chapterStudySupplements`。
6. 重新生成时运行 `npm run learning:build`；如改了知识索引源，先运行 `npm run knowledge:build && npm run taxonomy:build`。
