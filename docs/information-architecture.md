# 文档与知识库信息架构

本文定义 `shadertoy-lib` 的文档、知识库和前端数据入口。维护时先判断文件属于哪一层，再决定应该手写、生成还是由脚本消费。

## 分层

| 层级 | 路径 | 性质 | 主要读者 | 维护方式 |
|---|---|---|---|---|
| 原始语料 | `assets/love-top-1000/` | Shadertoy 源码、metadata、缩略图、媒体镜像 | 渲染器、分析脚本 | 抓取/回填脚本生成，人工只做必要补资源 |
| 深读源文档 | `curation/deep-generated/shaders/*.md` | 每个 shader 的中文分析、源码理解、二次复查记录 | 人、AI 索引构建脚本 | 人工阅读源码和预览后编辑 |
| 早期参考 | `curation/shaders/`、`curation/deep-dives/`、`curation/generated/` | 历史卡片、单篇深挖、批量草稿 | 维护者 | 保留参考，不作为当前主入口 |
| 派生知识层 | `curation/knowledge/generated/` | JSON/JSONL 索引、分类、预览能力、搜索和主题图 | AI、前端、脚本 | `knowledge:build`、`taxonomy:build`、`learning:build` 生成 |
| 人类学习层 | `curation/knowledge/teaching-manual/`、`curation/knowledge/shader-learning-book/` | 按学习章节组织的教学手册和轻量索引 | 人类学习者 | 由学习构建脚本生成，内容来自深读源文档和分类覆盖 |
| 稳定工程文档 | `docs/*.md` | 架构、流程、查看器、知识系统说明 | 维护者、使用者 | 人工维护 |
| 生成报告 | `docs/*queue*.md`、`docs/*report*.md`、`reports/*.json` | 质量审计、媒体缺口、抓取/验证报告 | 维护者、脚本 | 报告脚本生成，按需人工阅读 |
| 前端查看器 | `preview/` | 本地浏览、渲染、源码和分析展示 | 使用者 | 读取 assets 与 knowledge generated 输出 |

## 当前主链路

```text
assets/love-top-1000/
        |
        v
curation/deep-generated/shaders/*.md
        |
        +--> npm run knowledge:build
        |       -> curation/knowledge/generated/shader-index.jsonl
        |       -> curation/knowledge/generated/search-index.json
        |       -> curation/knowledge/generated/topics.json
        |
        +--> npm run taxonomy:build
        |       -> curation/knowledge/generated/shader-taxonomy.json
        |       -> curation/knowledge/generated/taxonomy-tree.json
        |
        +--> npm run learning:build
                -> curation/knowledge/generated/shader-learning-map.json
                -> curation/knowledge/generated/teaching-manual-manifest.json
                -> curation/knowledge/teaching-manual/
                -> curation/knowledge/shader-learning-book/
```

质量审计链路：

```text
curation/knowledge/generated/shader-index.json
        |
        v
npm run curation:review-queue
        |
        +--> reports/review-queue.json
        +--> docs/review-queue.md
```

`review-queue` 是二次复查完成后的质量审计队列，重点是复杂技术核验、运行时/媒体缺口、交互覆盖、预览异常、授权风险和教学练习质量。

## 权威入口

人类学习：

- `curation/knowledge/teaching-manual/README.md`
- `curation/knowledge/teaching-manual/00-technical-distribution.md`
- `curation/knowledge/teaching-manual/01-curation-quality.md`
- `curation/knowledge/shader-learning-book.md`

AI/RAG：

- `curation/knowledge/generated/shader-index.jsonl`
- `curation/knowledge/generated/shader-learning-map.jsonl`
- `curation/knowledge/generated/search-index.json`
- `curation/knowledge/ai-context-pack.md`
- `npm run knowledge:serve`

前端：

- `curation/knowledge/generated/shader-index.json`
- `curation/knowledge/generated/shader-learning-map.json`
- `curation/knowledge/generated/shader-taxonomy.json`
- `curation/knowledge/generated/preview-capabilities.json`
- `assets/love-top-1000/index.json`

维护者：

- `docs/information-architecture.md`
- `docs/pipeline.md`
- `docs/knowledge-system.md`
- `docs/teaching-manual.md`
- `docs/review-queue.md`
- `docs/media-gap-report.md`

## 维护规则

1. 单个 shader 的教学内容从 `curation/deep-generated/shaders/*.md` 改起。
2. 学习分类从 `curation/knowledge/learning-overrides.json` 改起。
3. 视觉/技术树分类从 taxonomy 规则和覆盖数据改起。
4. `curation/knowledge/generated/*`、`teaching-manual/*`、`shader-learning-book/*`、`reports/*.json` 视为生成物，通过脚本刷新。
5. 前端展示字段需要先落到 generated JSON，再接入 `preview/`。
6. 每次改深读、分类或生成脚本后，至少运行：

```powershell
npm run knowledge:build
npm run taxonomy:build
npm run learning:build
npm run curation:review-queue
npm run knowledge:validate
```

涉及服务、检索或前端消费时继续运行：

```powershell
npm run knowledge:regression
npm run knowledge:smoke
npm run typecheck
```
