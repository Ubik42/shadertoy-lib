# 长期执行循环

更新时间：2026-07-09

## 当前长期任务目标

把 `shadertoy-lib` 从“1000 个 shader 的索引库”持续打磨成：

- AI 可以可靠检索和调用的 shader 知识库。
- 用户可以按学习路径阅读的教学手册。
- 前端可以浏览、筛选、预览、查看源码和深读文档的本地工具。

## 每批工作循环

每批处理 3 个左右 shader，避免一次改太多导致分类、生成物和手册难以复核。

```text
读取 review queue
  -> 选 needs-quality-audit 队首
  -> 查看缩略图和本地 render sample
  -> 阅读深读文档和 GLSL 源码
  -> 判断视觉主体、核心技术、学习角色
  -> 补质量审计记录
  -> 修正分类规则和文档误导词
  -> 重建 knowledge / taxonomy / learning / queue
  -> 抽查结果
  -> 跑校验
  -> commit + push
```

## 单个 shader 的审计标准

一条记录算质量审计完成，需要回答：

- 它看起来到底是什么？
- 它不是哪些容易误判的类型？
- 核心 pass 结构是什么？
- 关键函数和算法路径是什么？
- 是否依赖 texture、volume、audio、video、keyboard、mic？
- 本地 render sample 是否可信？
- 源站缩略图和本地渲染是否冲突？
- 分类、学习章节、学习角色是否合理？
- 是否有授权、外部 IP、训练复用风险？
- 教学上应该怎么读、怎么练、怎么对照？

## 当前队列状态

- Shader 总数：1000
- 质量审计完成：100
- 仍需质量审计：177
- 队列总数：196
- 队列里有些条目已经 quality-audited，但因为 runtime issue 仍保留，例如本地 render sample 黑屏/白屏。

当前 needs-quality-audit 队首：

| 序号 | Shader | 原因 |
|---:|---|---|
| 255 | [SH17B] Pixel Shader Dungeon | complex-technique, interaction-audit, media-runtime-audit, multi-pass-feedback, preview-capability-gap |
| 643 | GLSL Auto Tetris | complex-technique, interaction-audit, multi-pass-feedback, preview-capability-gap, rights-risk-review |
| 713 | Fractal Explorer | complex-technique, interaction-audit, media-runtime-audit, multi-pass-feedback, preview-capability-gap |
| 370 | Insect | media-runtime-audit, preview-or-render-issue, rights-risk-review |
| 597 | Ascii Art | complex-technique, media-runtime-audit, preview-or-render-issue |
| 38 | Simplicity Galaxy | complex-technique, media-runtime-audit, top-200-audit |
| 81 | galaxy3 | complex-technique, interaction-audit, preview-capability-gap, top-200-audit |
| 83 | Enscape Cube | complex-technique, media-runtime-audit, multi-pass-feedback, top-200-audit |

## 每批必须运行的命令

```powershell
npm run knowledge:build
npm run taxonomy:build
npm run learning:build
npm run curation:review-queue
npm run curation:initial-analysis-queue
git diff --check
npm run typecheck
npm run knowledge:validate
npm run knowledge:regression
npm run knowledge:smoke
```

## 提交规范

每批完成后提交并推送。提交信息建议：

```text
docs: audit <case-a> <case-b> and <case-c> cases
```

如果同批还新增了用户阅读文档或流程方案，使用：

```text
docs: organize user reading workflow
```

## 5 小时唤起任务

已注册一个 5 小时后的 heartbeat，用于回到当前线程继续长期审计流程。唤起后先检查 git 状态和 review queue，再从最新队首继续。
