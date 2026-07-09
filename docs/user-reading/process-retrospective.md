# 流程复盘

更新时间：2026-07-09

## 当前主流程

```text
Shadertoy 数据抓取
  -> 本地资产镜像和 GLSL 拆分
  -> 本地渲染样张和 preview capability
  -> 中文深读文档
  -> AI 知识索引
  -> 中文树形分类
  -> 学习分类和教学手册
  -> Web 前端展示和 AI 检索调用
  -> 质量审计队列
```

## 1. 抓取和本地资产

主数据集在 `assets/love-top-1000`。每个 shader 目录保存：

- `shader.json`：原始 Shadertoy pass 和输入结构。
- `meta.json`：作者、标签、点赞、浏览量、pass 类型等标准化信息。
- `thumbnail.jpg/png`：源站缩略图或 fallback。
- `image.glsl`、`buffer_a.glsl`、`common.glsl` 等拆分源码。

这一步解决的是“能不能离线读源码、看资源、知道输入类型”。它不保证本地渲染一定成功。

## 2. 本地渲染和 preview capability

本地样张在 `artifacts/render-samples`。当前有 663 个本地渲染样张，914 个记录被判定为完整可预览。

需要区分三类视觉证据：

- 源站缩略图有效：可用于判断视觉主体。
- 本地 render sample 有效：可用于确认当前 viewer 实际能跑。
- 本地 render sample 黑屏/白屏/loading：说明 runtime 链路有问题，但不等于 shader 本身无价值。

因此文档里会显式写“源站缩略图”和“本地 render sample”的差异，例如 `Elephant`、`Lightsaber Duel`、`Subsurface lattice`。

## 3. 中文深读文档

每个 shader 的正稿在 `curation/deep-generated/shaders/*.md`。一篇成熟文档应包含：

- 视觉判断：画面主体是什么，不是什么。
- 代码理解：pass 结构、关键函数、输入和状态。
- 重写简介：给 AI 和人快速理解的摘要。
- 可复用技巧：可以迁移的做法。
- 局限：不能乱泛化的边界。
- 二次复查记录：源码和预览复核。
- 质量审计记录：确认分类、教学价值、运行风险、复用边界。

当前 1000 篇都有二次复查记录，但只有 100 篇有质量审计记录。

## 4. 知识索引和分类

`npm run knowledge:build` 从深读文档生成 AI/前端索引。它会提取标题、中文副标题、topic、pass/input 类型、预览能力、摘要、质量审计等字段。

`npm run taxonomy:build` 生成中文树形分类。现在的分类包含：

- 主分类：视觉主体，供前端浏览。
- 技术实现：几何、信号、材质、模拟、多 pass、运行能力等辅助路径。

分类当前仍是“规则 + 文档文本证据”的混合方法，不是纯人工最终版。每次质量审计发现误分，都应同步修正文档和规则。

## 5. 学习书和教学手册

`npm run learning:build` 生成两套学习材料：

- `shader-learning-book`：轻量学习路线索引，适合快速扫全局。
- `teaching-manual`：深度教学手册，按 28 个章节组织，包含技术簇、同类 shader 合并阅读、逐个 shader 做法和独特亮点。

这套书已经有 1000 个 shader 的学习路径，但质量还不均匀。核心章节已经能读，复杂模拟、音频交互、体积媒体、preview 异常条目还需要继续审计和改写。

## 6. 质量审计队列

`docs/review-queue.md` 和 `reports/review-queue.json` 是后续长期任务的工作队列。

队列不是“未分析列表”，而是“已经二次复查后还需要质量审计或 runtime 跟进”的列表。当前优先级来源包括：

- Top 200 高价值样本。
- 多 pass / feedback / 模拟。
- 体积、音频、视频等媒体输入。
- 本地 preview 或 render sample 异常。
- 授权/外部 IP/训练风险。

## 当前问题

- 用户阅读入口以前分散在 `docs/`、`curation/knowledge/` 和前端里，缺少一个“读这里”的目录。
- 分类会被早期草稿、旧摘要和通用词污染，例如 `Seascape` 曾被 `subsurface` 误带到 SSS。
- 质量审计数量还低，100/1000 只能说明核心样本开始打磨，不能说全库已经最终准确。
- 教学书是可用底稿，不是最终教材。需要继续把同类 shader 合并比较，并给出更具体的练习、误区和改写路线。
