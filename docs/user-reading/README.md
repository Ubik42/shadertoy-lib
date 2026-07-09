# Shadertoy Lib 用户阅读入口

更新时间：2026-07-09

这组文档只放“人应该怎么读、当前做到哪、下一步怎么打磨”。工程日志、机器索引和生成报告仍保留在原目录，避免打乱脚本和前端路径。

## 先读什么

1. [流程复盘](process-retrospective.md)：从抓取、渲染、深读、分类、教学书到前端展示的完整链路。
2. [分类与学习书自检](learning-system-self-audit.md)：当前分类是否足够真实细致、哪里还不够、如何继续优化。
3. [长期执行循环](long-term-execution-loop.md)：后续每批 shader 如何审计、更新、验证、提交。
4. [深度教学手册](../../curation/knowledge/teaching-manual/README.md)：真正面向学习者的主教材入口。
5. [质量审计队列](../review-queue.md)：还没完成质量审计的条目和运行问题。

## 当前状态

- Shader 总数：1000
- 初次深读：1000
- 二次复查：1000
- 质量审计完成：1000
- 仍需质量审计：0
- 有本地源码：1000
- 有本地渲染样张：663
- 完整可预览：914

## 人类学习主入口

- [教学手册总入口](../../curation/knowledge/teaching-manual/README.md)
- [技术分布总览](../../curation/knowledge/teaching-manual/00-technical-distribution.md)
- [整理质量与审计路线](../../curation/knowledge/teaching-manual/01-curation-quality.md)
- [轻量学习书总索引](../../curation/knowledge/shader-learning-book.md)
- [分阶段学习书](../../curation/knowledge/shader-learning-book/)
- [中文树形分类](../../curation/knowledge/taxonomy-map.md)
- [Topic 页面](../../curation/knowledge/topics/)

## AI 和前端入口

- AI 索引：`curation/knowledge/generated/shader-index.jsonl`
- 学习分类：`curation/knowledge/generated/shader-learning-map.json`
- 树形分类：`curation/knowledge/generated/shader-taxonomy.json`
- 教学手册 manifest：`curation/knowledge/generated/teaching-manual-manifest.json`
- Web 查看器：`http://127.0.0.1:5177/preview/`

## 推荐阅读方式

不要从 1000 条列表硬读。先用教学手册建立技术地图，再打开章节下的代表 shader，对照深读原文和 GLSL 源码。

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
