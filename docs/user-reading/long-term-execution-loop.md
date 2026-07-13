# 长期执行循环

更新时间：2026-07-13

## 当前长期任务目标

把 `shadertoy-lib` 从“1000 个 shader 的索引库”持续打磨成：

- AI 可以可靠检索和调用的 shader 知识库。
- 用户可以按学习路径阅读的教学手册。
- 前端可以浏览、筛选、预览、查看源码和深读文档的本地工具。
- 零基础同学可以从 GLSL 入门、技术专题、代表案例和改写练习逐层学习的案例教材。

## 每个主题批次工作循环

每批围绕一个教学问题或技术簇推进。批次大小由“能否讲清楚一个学习主题”决定，通常需要横向阅读 8-20 个相关深读文档、已有章节和代表源码结论。

```text
读取复盘和开发计划
  -> 选定一个教学问题或技术簇
  -> 阅读相关教学章节、已有技术簇和代表 shader 深读文档
  -> 归纳共同骨架、关键差异、独特亮点、边界和练习路线
  -> 落盘教学手册、技术簇、案例对照、AI chunk 计划或前端学习视图
  -> 同步必要入口和生成脚本
  -> 做最小必要检查
  -> 主题批次完成后一次提交
```

## 主题批次验收标准

一个主题批次完成，需要回答：

- 这组 shader 的共同技术骨架是什么？
- 哪些是最小例、标准例、变体例和边界例？
- 相似案例之间的真实差异是什么？
- 零基础读者需要先补哪些 GLSL、坐标、材质、pass 或调试概念？
- 哪些做法适合改写，哪些依赖素材、版权、帧历史、输入或 demo 取舍？
- 前端应该展示哪些中间量、pass、源码入口、同类对照和练习？
- AI 检索应该切出哪些概念 chunk、案例 chunk、对比 chunk 和风险 chunk？

## 单个 shader 补充标准

单个 shader 的补充用于支撑主题批次。需要回答：

- 它在本主题里扮演什么学习角色？
- 核心 pass 结构、关键函数和算法路径是什么？
- 它和同主题相似 shader 的差异在哪里？
- 本地预览能力、输入依赖和运行边界是什么？
- 前端应该如何分层展示它？
- 用户可以做哪些参数实验或小改写？

## 常用检查命令

按改动范围选择最小必要检查。改前端时运行 typecheck；改索引生成脚本时运行对应 build/validate；只改手写文档时至少做 diff 检查。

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

完整教学主题收口后提交一次。提交信息建议：

```text
docs: add <topic> learning cluster
```

如果同批主要改用户阅读流程，使用：

```text
docs: organize user reading workflow
```

## 循环任务提示

循环继续时先读：

```text
docs/user-reading/paused-progress-and-learning-value-review-2026-07-10.md
docs/user-reading/learning-system-development-plan-2026-07-10.md
docs/user-reading/codex-long-term-loop-prompt.md
curation/knowledge/teaching-manual/README.md
curation/knowledge/teaching-manual/technical-clusters/README.md
```
