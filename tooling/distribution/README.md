# Shadertoy 1000 热门案例学习工程

这是一套围绕 1000 个热门 Shadertoy 案例整理的本地学习工程。它不是按画面题材堆放案例，而是按 Shader 技术依赖从基础到复杂组织学习路径，并把原始 GLSL、运行预览、逐篇深读、公共算法、教学章节和 AI 索引放在同一套可追溯目录中。

## 立即使用

需要 Node.js 20 或更高版本。Windows 双击 `start.cmd`，或在包根目录执行：

```powershell
node serve.mjs
```

然后打开：

```text
http://127.0.0.1:4178/preview/
```

查看器支持按学习地图浏览、搜索、运行本地 Shader、阅读中文分析与原始 GLSL、查看相似案例，以及把用户笔记保存到对应逐篇分析的 `## 简介 / ### 用户笔记`。

## 推荐学习路径

1. 从 [阅读入口](docs/用户阅读/阅读入口.md) 了解整套材料。
2. 阅读 [GLSL 快速前置](curation/02-知识系统/深度教学手册/00-GLSL零基础/说明.md)，统一 Shadertoy 坐标、输入和多 Pass 语境。
3. 打开 [1000 个 Shader 学习地图](curation/02-知识系统/1000个Shader学习地图与分类树.md)，按阶段和章节从浅到深学习。
4. 进入 [深度教学手册](curation/02-知识系统/深度教学手册/说明.md)，在同一技术章节内比较相似实现。
5. 通过 [高价值算法总览](docs/技术专题/高价值算法总览.md) 和 [技术专题覆盖地图](docs/技术专题/技术专题覆盖地图.md) 连接到真实引擎迁移问题。
6. 回到逐篇深读和原始 GLSL，验证报告中的数据流、公式、循环预算与输入依赖。

## 四段代码理解

每个案例的 `代码理解与教学拆解` 使用固定结构：

1. `整体流程伪代码`：只保留算法阶段、输入输出和关键状态流，复杂案例允许使用完整长伪代码。
2. `逻辑梳理`：按执行顺序说明 Pass、坐标、场查询、着色和合成关系。
3. `关键算法`：解释决定结果的公式、循环、采样和数值边界。
4. `难点效果怎样形成`：把视觉结果还原为可验证的技术因果链，并指出容易误判的部分。

前端、机器索引和深度教学手册都只读取这四段。逐篇文档 `其他信息` 中可能保留历史审计文本，但不属于当前教学结构。

## 本地查询

查询脚本不需要安装依赖：

```powershell
node tools/query.mjs --q=水体 --limit=5
node tools/query.mjs --id=Ms2SD1 --full
node tools/query.mjs --chapter=volume-natural.water-wave-surfaces
node tools/query.mjs --q=折射 --json
```

按 ID 查询时默认输出完整四段代码理解；`--json` 适合交给其他程序或智能体继续处理。

## AI 索引入口

AI 应先阅读 [SKILL.md](SKILL.md)，并按以下优先级取证：

1. `curation/02-知识系统/机器索引/shader-learning-path-map.jsonl`：权威学习顺序、主章节、辅章节、难度与分类证据。
2. `curation/02-知识系统/机器索引/shader-index.jsonl`：案例元数据、四段代码理解、源码路径、预览图和权利标记。
3. `curation/02-知识系统/机器索引/ai-learning-chunks.jsonl`：面向检索增强的概念、案例、比较和风险 Chunk。
4. `curation/01-深读源文档/逐篇分析/`：逐篇教学原文；需要精确解释时的主要证据。
5. `assets/love-top-1000/`：原始 GLSL、Shader JSON 和本地媒体；涉及函数、公式或性能时必须回看。
6. `curation/01-深读源文档/公共逻辑/` 与 `docs/技术专题/`：跨案例公共算法与引擎迁移结论。

`PACKAGE-MANIFEST.json` 记录本次包的案例数、源码数、章节覆盖、四标题覆盖和权利标记统计。

## 目录

| 目录 | 内容 |
|---|---|
| `preview/` | 已构建的本地查看器入口 |
| `frontend/` | 查看器源码，可继续开发 |
| `assets/love-top-1000/` | 1000 个案例的 GLSL、元数据与媒体 |
| `artifacts/render-samples/` | 本地渲染图和缩略图 |
| `curation/01-深读源文档/逐篇分析/` | 1000 篇面向学习者的精简深读，只保留中文分析实际展示的内容 |
| `curation/01-深读源文档/公共逻辑/` | 跨案例公共算法 |
| `curation/02-知识系统/深度教学手册/` | 按技术路线组织的章节教材 |
| `curation/02-知识系统/机器索引/` | JSON/JSONL/Chunk 机器索引 |
| `docs/技术专题/` | 面向真实 TA 和引擎迁移的专题 |
| `tools/query.mjs` | 无依赖本地查询工具 |

## 前端开发

分发包保留了前端源码：

```powershell
cd frontend
npm install
npm run dev
```

开发服务器默认地址是 `http://127.0.0.1:5177/preview/`。发布查看器可执行 `npm run build`。

## 权利与边界

工程整理文本、工具和界面采用随包的自定义授权；原始 Shader 的权利仍归各自作者。使用、修改、引用或再次交付前，必须阅读 [RIGHTS.md](RIGHTS.md)，并检查每条记录的 `source_url` 与 `rights_flags`。`restricted_source` 案例不得当作可自由复用源码。

分发版逐篇深读保留简介、用户笔记、视觉理解、四段代码理解、可复用技巧和局限。学习拆解过程、二次复查记录与质量审计记录属于内部维护材料，不进入分发包。
