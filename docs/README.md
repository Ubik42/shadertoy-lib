# Shadertoy Lib 文档入口

这个目录分两类内容：

- 稳定工程文档：说明项目架构、数据流、知识库和查看器。
- 生成报告/日志：记录抓取、媒体缺口、复查队列、RenderDoc 调研等阶段性结果。

## 稳定文档

- [用户阅读入口](user-reading/README.md)
- [文档与知识库信息架构](information-architecture.md)
- [工程架构](architecture.md)
- [数据与知识库流程](pipeline.md)
- [知识系统结构](knowledge-system.md)
- [深度教学手册](teaching-manual.md)
- [Web 查看器](viewer.md)
- [开发计划](development-plan.md)

## 当前核心入口

- 项目 README：`README.md`
- 用户阅读入口：`docs/user-reading/README.md`
- 深读源文档：`curation/deep-generated/shaders/`
- AI 检索索引：`curation/knowledge/generated/shader-index.jsonl`
- 学习分类索引：`curation/knowledge/generated/shader-learning-map.json`
- 深度教学手册：`curation/knowledge/teaching-manual/README.md`
- 本地查看器：`http://127.0.0.1:5177/preview/`

## 生成报告

- `top-1000-crawl-log.md`
- `media-gap-report.md`
- `initial-analysis-queue.md`
- `review-queue.md`：二次复查完成后的质量审计队列。
- `local-rendering-validation.md`
- `rendering-comparison.md`
- `renderdoc-integration-analysis.md`
