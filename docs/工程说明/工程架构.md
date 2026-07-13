# 工程架构

`shadertoy-lib` 是本机 shader 知识库工程，核心边界是：抓取 Shadertoy 数据、本地镜像资源、本地渲染预览、生成中文深读、构建 AI 索引和人类教学手册。

## 目录分层

```text
assets/                         # shader 原始数据、GLSL、缩略图、媒体镜像
artifacts/                      # 本地渲染截图和验证产物
source/shadertoy-package/       # 本地渲染器依赖源码与构建产物
src/ingest/                     # 抓取、catalog、资源镜像和断点续跑
src/knowledge/                  # 知识检索与本地 HTTP 服务
scripts/                        # 抓取、整理、索引、分类、验证、渲染脚本
preview/                        # Web 查看器
curation/deep-generated/        # 逐篇中文深读源文档
curation/knowledge/generated/   # 机器可读索引
curation/knowledge/teaching-manual/ # 人类学习手册
docs/                           # 工程说明与生成报告
```

## 数据边界

- `assets/love-top-1000` 是本地数据集和源码入口。
- `curation/deep-generated/shaders/*.md` 是知识理解的源文档层。
- `curation/knowledge/generated/*.json*` 是前端、AI 和脚本消费的派生索引。
- `curation/knowledge/teaching-manual/**/*.md` 是面向人类阅读的派生教学层。

## 运行边界

- 抓取和资源镜像通过 `src/ingest` 与 `scripts/*backfill*` 完成。
- 知识库刷新通过 `knowledge:build`、`taxonomy:build`、`learning:build` 完成。
- 查看器只读本地数据和用户备注 API，不承担分类源数据职责。
