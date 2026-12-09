# Shadertoy Lib：1000 个 Shadertoy Shader 的中文深读与 AI 知识库

Shadertoy Lib 抓取 Shadertoy 点赞最多的 1000 个 shader，镜像源码与媒体资源，在本地渲染预览，并为每个 shader 写中文深读（整体流程伪代码、逻辑梳理、关键算法、难点效果怎样形成）。它面向想系统学习 shader 技术、或想把 Shadertoy 算法迁移到游戏引擎的图形程序员和技术美术，也给 AI 提供可检索的 shader 知识服务。

> **English summary:** Shadertoy Lib is a local toolkit and Chinese-language knowledge base built from the top 1000 most-loved Shadertoy shaders. It scrapes shader data through a CDP-controlled Chrome, mirrors GLSL passes and media, renders shaders locally in a Vite-based WebGL viewer, and turns 1000 in-depth Chinese analyses into a searchable knowledge index, an 11-stage learning path from basic to advanced techniques, and a local HTTP context service for AI assistants. Built with TypeScript and Node.js.

## 内容一览（Results）

| 内容 | 规模 |
| --- | --- |
| 数据集 | Shadertoy love Top 1000，元数据描述覆盖率 100%（`docs/生成报告/Shader数据库分析.md`） |
| 中文深读 | 1000 篇逐篇分析（`curation/01-深读源文档/逐篇分析`） |
| 学习路径 | 按技术前置关系分为 11 个阶段和细分技术章节；1000 个 Shader 学习地图与分类树 |
| 教学手册 | `curation/02-知识系统/深度教学手册`，另有 `docs/技术专题` 下的专题综述（水体、体积云、PBR、程序场查询与求交等） |
| 本地渲染截图 | `artifacts/render-samples` 下 663 张 |
| AI 检索 | 机器索引、相似 shader 索引、中英术语扩展检索和本地 HTTP 服务（`/search`、`/related`、`/context`） |

数据集本体（`assets/love-top-1000`）和分发包不进入 Git；分发包的下载位置与校验值见 [LARGE_FILES.md](LARGE_FILES.md)。

## 本机路径

- 项目根目录：`D:\cs\_done\shadertoy-lib`
- 本地渲染器包：`frontend/vendor/shadertoy-package`
- 工具包：`tooling/package.json`（`@vibe-shading/shadertoy-lib`）
- 主数据集：`assets/love-top-1000`
- 中文深读：`curation/01-深读源文档/逐篇分析`
- AI 知识索引：`curation/02-知识系统`
- 用户阅读入口：`docs/用户阅读/阅读入口.md`
- 深度教学手册：`curation/02-知识系统/深度教学手册/说明.md`
- Web 查看器：`frontend/preview`

## 架构边界

```text
tooling/
  package.json                # 抓取、知识构建和渲染验证工具包
  src/ingest/                 # 抓取、资产镜像、catalog、断点续跑
  scripts/                    # analyze / backfill / curation / knowledge / render
  dist/                       # 工具包 TypeScript 构建产物

frontend/
  vite.config.ts
  preview/                   # 本地 shader 渲染、中文分析、GLSL 源码、深读原文查看
  scripts/                   # 前端渲染器同步脚本
  vendor/shadertoy-package/  # 本地渲染器源码链接

assets/                       # shader 源码、metadata、缩略图、媒体镜像
artifacts/                    # 渲染截图、验证报告
curation/                     # 中文深读、教学手册、AI 检索索引
docs/                         # 中文文档入口
  用户阅读/                   # 学习路线、质量审计、教学手册入口
  工程说明/                   # 架构、流程、查看器和知识系统说明
  生成报告/                   # 队列、媒体缺口、抓取/渲染报告
```

## 安装与快速开始（Installation & Quick Start）

准备 Node.js 20+。前端渲染器依赖 `@reindernijhoff/shadertoy`，`frontend/vendor/shadertoy-package` 需要链接到它的源码目录（见 `frontend/vendor/README.md`）。然后安装依赖：

```powershell
npm --prefix tooling install
npm --prefix frontend run renderer:build
npm --prefix frontend install
```

需要重新同步本地渲染器构建产物时：

```powershell
npm --prefix frontend run renderer:update
```

## 启动带 CDP 的 Chrome

推荐用项目脚本：

```powershell
npm --prefix tooling run chrome:launch
```

手动启动方式：

```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="D:\cs\_done\shadertoy-lib\tooling\.chrome-profile"
```

如果要复用主 Chrome 登录态，先关闭普通 Chrome，再运行：

```powershell
.\tooling\scripts\launch-chrome.ps1 -UseDefaultProfile
```

## 抓取配置

主要配置在 `tooling/.env`：

```dotenv
BROWSER_CDP_URL=http://127.0.0.1:9222
SHADERTOY_SORT=love
SCRAPE_LIMIT=24
OUT_DIR=assets/shaders
FETCH_THUMBNAILS=true
FETCH_MEDIA=false
MANUAL_LOGIN=false
```

临时小样本测试：

```powershell
$env:SCRAPE_LIMIT='2'
$env:OUT_DIR='artifacts/scratch-shaders'
npm --prefix tooling run ingest:scrape
```

抓取 love Top 1000：

```powershell
npm --prefix tooling run ingest:scrape-love-top-1000
```

抓到新增 shader 后刷新本地整理、AI 索引和校验：

```powershell
npm --prefix tooling run corpus:refresh-love-top-1000
```

这个入口会先重建 `assets/love-top-1000` 的 catalog，再按数量差异决定是否刷新批量整理卡、中文深读草稿、知识索引、相似索引、中文树形分类、语料报告、媒体缺口报告和复查队列，最后执行知识库校验、检索回归、服务 smoke test 和 TypeScript 构建。

查看媒体资源缺口：

```powershell
npm --prefix tooling run media:gaps
```

输出：

- `artifacts/reports/media-gap-report.json`：机器可读的缺失输入、镜像失败和补资源队列。
- `docs/生成报告/媒体缺口报告.md`：人工阅读的缺口清单。

生成质量审计队列：

```powershell
npm --prefix tooling run curation:review-queue
```

输出：

- `artifacts/reports/review-queue.json`：机器可读的质量审计优先级、分类、状态和原因。
- `docs/生成报告/质量审计队列.md`：人工阅读的 P0/P1/P2 质量审计队列。

带监督重启的长任务：

```powershell
npm --prefix tooling run ingest:supervise
```

旧脚本名 `npm --prefix tooling run scrape`、`npm --prefix tooling run scrape:supervise`、`npm --prefix tooling run scrape:love-top-1000` 仍然保留为兼容入口。

## 数据输出

每个 shader 会保存为独立目录：

- `shader.json`：Shadertoy 形状的原始渲染数据，可直接交给本地渲染器。
- `meta.json`：标题、作者、标签、点赞、浏览量、pass 列表等标准化信息。
- `thumbnail.jpg/png`：缩略图或本地 fallback 截图。
- `image.glsl` / `buffer_a.glsl` / `common.glsl`：拆分后的 GLSL 源码。

数据集根目录会生成：

- `index.md`：人工浏览用索引。
- `index.json`：Web 查看器和脚本使用的机器可读索引。
- `media-map.json`：Shadertoy 托管媒体资源到本地文件的映射。
- `_media/`：texture、video、music、volume 等资源镜像。

## 知识库流程

中文深读和 AI 索引的当前主链路：

```powershell
npm --prefix tooling run curation:prepare
npm --prefix tooling run curation:batch
npm --prefix tooling run knowledge:build
npm --prefix tooling run knowledge:related-build
npm --prefix tooling run learning:all
npm --prefix tooling run knowledge:query -- --q="liquid glass refraction" --limit=8
npm --prefix tooling run knowledge:serve
```

`npm --prefix tooling run knowledge:build` 会从 `curation/01-深读源文档/逐篇分析/*.md` 生成：

- `curation/02-知识系统/机器索引/shader-index.json`
- `curation/02-知识系统/机器索引/shader-index.jsonl`
- `curation/02-知识系统/机器索引/search-index.json`
- `curation/02-知识系统/机器索引/related-index.json`
- `curation/02-知识系统/机器索引/preview-capabilities.json`
- `curation/02-知识系统/机器索引/topics.json`，只作为宽泛检索召回词，不承担主分类。

`npm --prefix tooling run learning:build` 会读取 1000 篇深读报告和 1812 个本地 GLSL Pass，并结合逐篇复核生成：

- `curation/02-知识系统/机器索引/shader-mechanism-map.json`：按代码机制、空间表示、查询方式、状态模型、着色模型、稳定手段和引擎落点组织的机器索引。
- `curation/02-知识系统/机器索引/shader-mechanism-map.jsonl`
- `curation/02-知识系统/learning-path-taxonomy-v2.json`：按技术前置关系定义 11 个阶段和细分技术章节。
- `curation/02-知识系统/learning-path-overrides.json`：只记录需要人工裁决的主技术边界案例。
- `curation/02-知识系统/机器索引/shader-learning-path-map.json`：以源码主线、深读关键算法和复杂度为依据的权威学习顺序。
- `curation/02-知识系统/机器索引/shader-learning-path-map.jsonl`
- `curation/02-知识系统/机器索引/shader-learning-map.json`
- `curation/02-知识系统/机器索引/shader-learning-map.jsonl`
- `curation/02-知识系统/机器索引/深度教学手册-manifest.json`
- `curation/02-知识系统/Shader学习书.md`
- `curation/02-知识系统/学习书分卷/*.md`
- `curation/02-知识系统/深度教学手册/说明.md`
- `curation/02-知识系统/深度教学手册/01-整理质量与审计路线.md`
- `curation/02-知识系统/深度教学手册/**/*.md`
- `artifacts/reports/shader-mechanism-audit.json` 与 `docs/生成报告/Shader机制分类审计.md`
- `artifacts/reports/shader-learning-path-audit.json` 与 `docs/生成报告/Shader技术学习路径审计.md`

`learning:build` 依次执行 `learning:mechanisms`、`learning:path` 和 `learning:curriculum`。`npm --prefix tooling run learning:all` 还会生成 `curation/02-知识系统/1000个Shader学习地图与分类树.md`。

学习路径的首要标准是技术从浅入深：先看 GLSL 源码和深读报告中的主导算法，再把相似实现合并到同一细分章节，最后按前置依赖、源码规模、Pass 管线、控制流和逐篇复核难度排序。视觉主题、热度和横向机制标签只作为辅助证据。每个 Shader 只有一个主学习章节；前端与分类树按“阶段 → 细分技术章节 → Shader”展示。横向机制分类继续回答“画面如何计算、状态如何推进、迁移到引擎的哪个环节”，但不再打断主学习路径。

常用检索方式：

```powershell
npm --prefix tooling run knowledge:query -- --q="liquid glass refraction" --limit=3
npm --prefix tooling run knowledge:query -- --q="液态玻璃 折射" --limit=3
npm --prefix tooling run knowledge:query -- --topic=water-terrain-nature --has-render --limit=3 --context
npm --prefix tooling run knowledge:query -- --related=Ms2SD1 --limit=5 --context
```

本地 AI 调用服务：

```powershell
npm --prefix tooling run knowledge:serve -- --port=8765
```

默认端点：

- `GET /health`：知识库记录数、topic 数和端点列表。
- `GET /search?q=...&limit=...`：返回 compact shader context，支持 `topic`、`has_render`、`has_source`、`audio`、`preview`、`rights` 过滤。
- 检索会做 shader 领域中英术语扩展，例如 `液态玻璃` -> `liquid/glass/refraction`，`体积光/云海` -> `volumetric/clouds/scattering`。
- `GET /shader/<id>`：按 shader id 读取 compact context，`full=true` 返回完整索引记录。
- `GET /related/<id>?limit=...`：按 topic、标签、pass/input 类型和语义词重叠返回相似 shader，可加 `context=true`。
- `GET /topics`：列出 topic 计数。
- `GET /context?q=...&limit=...`：直接返回适合塞给 AI 的纯文本上下文包。
- `POST /context`：传入 `q`、`topic`、`ids`、`filters`、`task`、`max_chars`，返回结构化结果和 `context_pack`。

知识库门禁：

```powershell
npm --prefix tooling run knowledge:validate
npm --prefix tooling run knowledge:regression
npm --prefix tooling run knowledge:smoke
```

`knowledge:validate` 检查索引 schema、路径、倒排索引、topic、preview capability、树形分类和 manifest 一致性；`knowledge:regression` 检查中文查询扩展、topic/filter、相似参考、Shadertoy URL、context pack 和副标题索引；`knowledge:smoke` 会启动随机端口服务并测试 `/health`、`/search`、`/shader`、`/topics`、GET/POST `/context`。

## Web 查看器

启动本地查看器：

```powershell
npm --prefix frontend run dev
```

默认地址：

```text
http://127.0.0.1:5177/preview/
```

查看器支持：

- 本地渲染 shader。
- 搜索标题、作者、标签、中文分析和技术主题。
- 查看中文分析。
- 查看 GLSL 源码。
- 查看深读 Markdown 原文。
- 打开完整教学手册。
- 查看原始 metadata。
- 按学习分类、预览能力和搜索文本浏览。
- 对包含 `sound` pass 的 shader 生成 30 秒本地音频并播放。
- 对 `music` / `musicstream` 生成 WebAudio FFT/waveform 纹理；外部流缺失时使用 synthetic fallback。
- 支持 `mic` / `webcam` 授权后的实时输入纹理。
- 支持 `video` 媒体纹理和 Shadertoy BIN `volume` 资源 atlas 采样。
- 按本地预览能力筛选，并显示完整可预览、视觉可预览、媒体缺失和运行时受限等状态。

## 分发包

生成面向学习者和 AI 的独立工程压缩包：

```powershell
npm --prefix tooling run distribution:build
```

输出位于 `artifacts/distribution/shadertoy-learning-kit-v2/` 和同名 `.zip`。分发包包含可直接启动的前端、1000 个本地案例、渲染图、逐篇深读、技术手册、机器索引、无依赖查询器，以及包根目录的 `README.md`、`SKILL.md`、`RIGHTS.md` 和 `PACKAGE-MANIFEST.json`。构建器会先校验 1000 篇报告均具有“整体流程伪代码、逻辑梳理、关键算法、难点效果怎样形成”四段结构。

## 维护命令

```powershell
npm --prefix tooling run typecheck
npm --prefix tooling run build
npm --prefix tooling run media:gaps
npm --prefix tooling run curation:review-queue
npm --prefix tooling run knowledge:related-build
npm --prefix tooling run knowledge:validate
npm --prefix tooling run knowledge:smoke
npm --prefix tooling run distribution:build
npm --prefix tooling run ingest:shader-json-backfill -- assets/love-top-1000
npm --prefix tooling run ingest:assets-backfill -- assets/love-top-1000
npm --prefix tooling run ingest:catalog-rebuild -- assets/love-top-1000
npm --prefix tooling run corpus:analyze
npm --prefix tooling run render:samples
```

## 相关文档

- `docs/文档导航.md`
- `docs/用户阅读/阅读入口.md`
- `curation/02-知识系统/1000个Shader学习地图与分类树.md`
- `docs/工程说明/Cloudflare与抓取策略.md`
- `docs/工程说明/信息架构.md`
- `docs/工程说明/工程架构.md`
- `docs/工程说明/知识系统.md`
- `docs/工程说明/教学手册说明.md`
- `docs/工程说明/Web查看器.md`
- `docs/生成报告/Top1000抓取日志.md`
- `docs/生成报告/本地渲染验证.md`
- `docs/生成报告/Shader数据库分析.md`
- `docs/生成报告/渲染对比.md`

## License / 授权

禁止任何非商业用途；禁止转发给第三方。

This repository is provided under a custom, source-available license.

Copyright (c) 2026 The Author. All rights reserved.

Permission is granted to the individual recipient of this source code to use, run, and modify it solely for that person's own internal, personal, non-commercial use.

The recipient may not:

- use this software, or any modified version of it, for any commercial purpose;
- sell, sublicense, rent, lease, distribute, publish, or otherwise provide the source code or any substantial portion of it to any other person or entity;
- allow teammates, employers, clients, contractors, or affiliated parties to access or use this source code;
- publish this source code to any public or private repository, code-hosting service, forum, shared drive, or dataset.

No ownership or intellectual property rights are transferred by delivery of this source code. All rights not expressly granted are reserved by the author.

If you want commercial use rights, multi-user rights, redistribution rights, or any other rights beyond the limited permission above, you must obtain prior written permission from the author.

Any use in breach of these terms automatically terminates the license.
