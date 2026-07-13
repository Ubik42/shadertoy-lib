# Shader 知识系统

这个目录是深读文档的派生知识层，用来同时服务 AI 检索调用和人类学习。这里不是最适合新手连续阅读的入口；新手建议从 `../../docs/用户阅读/阅读入口.md` 开始。

## 数据流

```text
curation/deep-generated/shaders/*.md
        |
        v
npm run knowledge:build
        |
        +--> generated/shader-index.json      # 结构化记录
        +--> generated/shader-index.jsonl     # AI/RAG 摄取文件
        +--> generated/shader-subtitles.json  # 全目录中文副标题
        +--> generated/preview-capabilities.json # 本地预览能力矩阵
        +--> generated/search-index.json      # 本地加权检索索引
        +--> generated/topics.json            # 主题图谱
        +--> learning-map.md                  # 人类学习路线
        +--> topics/*.md                      # 主题入口页
        |
        v
npm run knowledge:chunks
        |
        +--> generated/ai-learning-chunks.jsonl    # 给 AI/RAG 使用的概念/案例/对照/风险 chunk
        +--> generated/ai-learning-chunks-manifest.json
        +--> ai-learning-chunks.md                 # chunk 层使用约定
        |
        v
npm run taxonomy:build
        |
        +--> generated/shader-taxonomy.json   # 每个 shader 的中文树形分类
        +--> generated/taxonomy-tree.json     # 带数量的导航树
        +--> taxonomy-map.md                  # 分类浏览页
        |
        v
npm run learning:build
        |
        +--> generated/shader-learning-map.json  # 每个 shader 的学习章节分类
        +--> generated/shader-learning-map.jsonl # 学习路线的 AI/RAG 摄取文件
        +--> generated/teaching-manual-manifest.json # 教学手册文件清单
        +--> shader-learning-book.md             # 轻量路线索引
        +--> shader-learning-book/*.md           # 分阶段路线册
        +--> teaching-manual/*.md                # 深度章节教学手册
```

## 当前状态

- 已索引 shader：1000
- 有效主题：18
- 有本地渲染截图：663
- 有本地源码目录：1000
- 完整可预览记录：914

## AI 入口

- `generated/manifest.json`：schema、统计数量和输出路径。
- `generated/shader-index.jsonl`：一行一个 shader，适合 RAG 摄取或 agent 批量读取。
- `generated/shader-subtitles.json`：本地目录中每个 shader 的中文副标题。
- `generated/preview-capabilities.json`：每个 shader 的本地预览能力矩阵。
- `generated/search-index.json`：本地查询命令使用的加权词索引。
- `generated/ai-learning-chunks.jsonl`：按概念、案例、对照、风险拆分的 AI/RAG chunk 层。
- `generated/ai-learning-chunks-manifest.json`：chunk 层 schema、来源文件和数量统计。
- `generated/shader-taxonomy.json`：主分类、技术实现和运行能力的中文树形分类。
- `generated/taxonomy-tree.json`：给前端树形导航使用的带数量节点。
- `generated/shader-learning-map.jsonl`：一行一个 shader，包含学习阶段、章节、角色、难度和复查状态。
- `generated/teaching-manual-manifest.json`：深度教学手册的机器可读文件清单。
- `npm run knowledge:query -- --q="raymarching tunnel" --limit=8`：检索轻量上下文。
- `npm run knowledge:query -- --topic=raymarching-sdf --limit=12 --json`：检索机器可读主题切片。
- `npm run knowledge:chunk-query -- --q="液态玻璃 折射" --type=case --limit=8`：按意图和类型检索学习 chunk。
- `npm run knowledge:chunk-query -- --q="oilArt 黑屏" --type=risk --context`：检索风险/调试上下文 chunk。

## 人类阅读入口

- [Shader 学习书](shader-learning-book.md)：1000 个 shader 学习路线的轻量分册索引。
- [教学手册](teaching-manual/README.md)：包含技术簇、单 shader 拆解和对照路径的深度章节手册。
- [学习地图](learning-map.md)：从 shader 基础到多 pass 系统的阶段路线。
- [分类地图](taxonomy-map.md)：浏览 1000 个 shader 语料的中文树形视图。
- [AI 上下文包](ai-context-pack.md)：给 agent/工具消费知识库的简明说明。
- [AI 学习 Chunk](ai-learning-chunks.md)：概念/案例/对照/风险 chunk 的检索约定。
- `topics/*.md`：主题页，包含推荐条目，并直接链接回深读 Markdown。

## 刷新方式

新增或修改 `deep-generated` 深读文档后运行：

```powershell
npm run knowledge:build
npm run knowledge:chunks
npm run taxonomy:build
npm run learning:build
```

快速做一次本地检索：

```powershell
npm run knowledge:query -- --q="cloud raymarch scattering" --limit=5
npm run knowledge:chunk-query -- --q="黄色海面 云层" --context
```
