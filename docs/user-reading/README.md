# Shadertoy Lib 用户阅读入口

更新时间：2026-07-13

这组文档只放“人应该怎么读、当前做到哪、下一步怎么打磨”。工程日志、机器索引和生成报告仍保留在原目录，避免打乱脚本和前端路径。

## 先读什么

1. [1000 个 Shader 分类学习路线](shader-learning-route-1000.md)：先按阶段和章节看完整学习地图，每章有优先阅读和完整列表。
2. [深度教学手册](../../curation/knowledge/teaching-manual/README.md)：面向学习者的主教材入口，按技术章节解释怎么学。
3. [阶段暂停与学习价值复盘](paused-progress-and-learning-value-review-2026-07-10.md)：最新进度、质量判断、应用价值和后续方案。
4. [学习系统开发计划](learning-system-development-plan-2026-07-10.md)：后续开发阶段、交付物和执行顺序。
5. [流程复盘](process-retrospective.md)：从抓取、渲染、深读、分类、教学书到前端展示的完整链路。
6. [分类与学习书自检](learning-system-self-audit.md)：历史自检记录，部分数字已被最新阶段报告覆盖。
7. [长期执行循环](long-term-execution-loop.md)：后续每批 shader 如何审计、更新、验证、提交。
8. [Codex 长期任务循环 Prompt](codex-long-term-loop-prompt.md)：新线程继续慢慢开发时直接复制的任务说明。
9. [质量审计队列](../review-queue.md)：质量审计和运行问题历史队列。

## 当前状态

- Shader 总数：1000
- 初次深读：1000
- 二次复查：1000
- 质量审计完成：1000
- 仍需质量审计：0
- 高价值二次审计候选：739
- 有本地源码：1000
- 有本地渲染样张：663
- 完整可预览：914
- 视觉可读但非完整能力预览：86
- 已有前端展示建议：733
- 已有学习拆解补充：406

## 人类学习主入口

- [1000 个 Shader 分类学习路线](shader-learning-route-1000.md)
- [教学手册总入口](../../curation/knowledge/teaching-manual/README.md)
- [GLSL 零基础前置课](../../curation/knowledge/teaching-manual/00-glsl-primer/README.md)
- [技术簇规范](../../curation/knowledge/teaching-manual/technical-clusters/README.md)
- [技术分布总览](../../curation/knowledge/teaching-manual/00-technical-distribution.md)
- [整理质量与审计路线](../../curation/knowledge/teaching-manual/01-curation-quality.md)
- [轻量学习书总索引](../../curation/knowledge/shader-learning-book.md)
- [分阶段学习书](../../curation/knowledge/shader-learning-book/)
- [中文树形分类](../../curation/knowledge/taxonomy-map.md)
- [Topic 页面](../../curation/knowledge/topics/)

## AI 和前端入口

- AI 索引：`curation/knowledge/generated/shader-index.jsonl`
- AI 学习 chunk：`curation/knowledge/generated/ai-learning-chunks.jsonl`
- AI chunk 查询：`npm run knowledge:chunk-query -- --q="液态玻璃 折射" --context`
- 学习分类：`curation/knowledge/generated/shader-learning-map.json`
- 树形分类：`curation/knowledge/generated/shader-taxonomy.json`
- 教学手册 manifest：`curation/knowledge/generated/teaching-manual-manifest.json`
- Web 查看器：`http://127.0.0.1:5177/preview/`
- Codex 长期任务 prompt：[codex-long-term-loop-prompt.md](codex-long-term-loop-prompt.md)

## 推荐阅读方式

不要从 1000 个散落深读文档硬读。先打开 [1000 个 Shader 分类学习路线](shader-learning-route-1000.md)，按阶段选择章节，先读每章的“优先阅读”，再用完整列表查同类案例。需要解释原理时，再回到教学手册和技术簇。

教学手册当前以拆分章节为主入口，重点章节已经补入人工“分层读法”：音频、文字/UI、traversal、SDF 几何、透明材质、PBR/面积光、纹理、自然水体、云雾、噪声、后处理、风格化、短代码和宇宙类视觉都可以先看章节顶部的分层表，再进入具体 shader。

适合第一轮学习的路径：

1. `Seascape`：高度场海面和水体着色。
2. `One Sample Blur`：纹理采样和 feedback buffer 的小技巧。
3. `Dynamical Flame`：图像空间反馈模拟。
4. `Subsurface lattice`：SDF lattice、volume texture 和 fake SSS。
5. `Elephant`：大型程序角色 SDF 和多 pass 工程组织。

## 文档分层

| 层级 | 目录/文件 | 用途 |
|---|---|---|
| 用户阅读入口 | `docs/user-reading/` | 给人看的流程、质量状态和下一步方案 |
| 工程文档 | `docs/*.md` | 架构、查看器、渲染、抓取、报告 |
| 深读原文 | `curation/deep-generated/shaders/*.md` | 每个 shader 的人工/半人工分析正稿 |
| 轻量学习书 | `curation/knowledge/shader-learning-book*.md` | 1000 shader 学习路线索引 |
| 深度教学手册 | `curation/knowledge/teaching-manual/**/*.md` | 按章节组织的教学材料 |
| 机器索引 | `curation/knowledge/generated/*` | 前端、AI 检索和脚本消费 |
