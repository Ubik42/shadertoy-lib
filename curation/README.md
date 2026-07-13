# Shader 整理后台资料层

结论：`curation` 值得保留，但不作为用户直接学习的主入口。这里放的是知识库的证据层、脚本产物和 AI/前端索引来源；真正面向人类连续阅读的文档放在 `docs/用户阅读/`。

## 推荐阅读入口

按这个顺序看：

1. `../docs/文档导航.md`：整个工程文档导航。
2. `../docs/用户阅读/阅读入口.md`：用户阅读入口。
3. `../docs/用户阅读/1000个Shader分类学习路线.md`：1000 个 shader 的分类学习路线。
4. `knowledge/teaching-manual/README.md`：深度教学手册入口。
5. `knowledge/teaching-manual/00-technical-distribution.md`：技术分布总览。
6. `knowledge/teaching-manual/01-curation-quality.md`：整理质量统计和后续补写队列。

## 目录保留策略

| 目录 | 是否保留 | 用途 | 阅读建议 |
|---|---|---|---|
| `deep-generated/` | 保留 | 1000 个 shader 的权威逐篇深读源文档，前端索引和教学手册都依赖这里。 | 只在查具体 shader 时打开。 |
| `knowledge/` | 保留 | 从深读文档派生出的 AI 检索索引、主题页、分类图、学习路线和教学手册。 | 人类可以从 `teaching-manual/README.md` 开始读。 |
| `generated/` | 保留为草稿层 | 早期批量扫描和分类合并结果，用于追溯自动整理依据。 | 不作为教学内容主入口。 |
| `queue/` | 保留 | 单个 shader 的待分析包模板和临时工作区。 | 只在补写新分析时使用。 |
| `shaders/` | 保留为历史样例 | 最早手写的少量 shader 知识卡，已被 `deep-generated/` 覆盖。 | 当作历史参考，不作为最终知识源。 |
| `deep-dives/` | 保留为历史深挖 | 早期对复杂 shader 的独立深读，后续会逐步并入教学手册或归档。 | 只在复查对应案例时使用。 |

## 为什么不直接删除

- `deep-generated/` 和 `knowledge/generated/` 是前端展示、搜索、AI 检索、教学手册生成的输入层，删除会破坏工程链路。
- `generated/` 记录了早期批量整理的判断和合并簇，后续复查分类质量时仍能对照。
- `queue/` 是补写单条分析的工作流入口，后续还会用。
- `shaders/` 和 `deep-dives/` 数量很少，保留成本低；等内容完全并入当前教学手册后，可以整体移入 `curation/archive/`。

## 后续清理原则

1. 所有用户可见说明使用中文。
2. 脚本生成的 README、分析包和索引说明也使用中文，避免重新生成后回到英文。
3. 历史英文卡片先中文重写并标注“历史参考”。
4. Shader 原名、作者名、技术缩写、topic id、JSON 字段名和文件名可以保留英文，因为它们是稳定索引键。
5. 真正不再被脚本、前端、教学手册引用的历史稿，再统一归档或删除。

## 常用命令

生成单个分析包：

```powershell
npm run curation:prepare -- Ms2SD1
```

批量处理当前本地语料：

```powershell
npm run curation:batch -- --force
```

刷新深读文档派生出的 AI/学习索引：

```powershell
npm run knowledge:build
npm run knowledge:chunks
npm run taxonomy:build
npm run learning:build
```

本地检索：

```powershell
npm run knowledge:query -- --q="raymarching tunnel" --limit=8
npm run knowledge:chunk-query -- --q="液态玻璃 折射" --context
```
