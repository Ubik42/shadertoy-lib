# Top 1000 抓取记录

## 目标

抓取 Shadertoy `love` 排序下点赞数最高的 1000 个 shader，并保存：

- `shader.json`
- 拆分后的 GLSL pass 文件
- `meta.json`
- `thumbnail.jpg/png`
- Shadertoy 托管的 texture、cubemap、video、music、volume 等媒体镜像

输出目录：

```text
assets/love-top-1000
```

## 当前进度

截至 2026-07-02 本轮恢复尝试后，已落盘：

- shader：663
- 中文深读/结构化草稿：663
- 知识索引记录：663
- 本地预览能力记录：663
- 断点：`love.from = 660`

断点文件：

```json
{
  "love": {
    "from": 660,
    "saved": 659
  }
}
```

当时本地整理状态：

- 663 个 shader 已全部生成中文深读文档。
- 663 条知识索引、相似索引和本地预览能力记录已生成。
- 当时无 `structured_draft_from_generated_card` 草稿遗留。
- 当时媒体缺口报告已生成：57 个 shader 缺少 60 个 `musicstream` 外部流；历史静态资源镜像失败集中在 5 个 previz cubemap 面。
- 当时二次深读/排查队列已生成：361 条进入队列，P0 110、P1 115、P2 136，覆盖 Top 200 抽检池。

## 过程中发现的问题

### Windows 监督器启动失败

第一次执行 `npm run scrape:supervise` 时，Windows 下子进程启动出现 `spawn EINVAL`。

处理：

- 将监督器的 Windows 子进程启动方式改为 `cmd.exe /d /s /c "npm run scrape"`。
- 避免依赖带 `shell: true` 的参数拼接。

### `SCRAPE_LIMIT` 语义容易导致重启后超抓

旧逻辑把 `SCRAPE_LIMIT=1000` 更接近理解成“本轮保存 1000 个”。如果中途重启，可能继续额外保存。

处理：

- 改为以 catalog 实时数量作为目标。
- `SCRAPE_LIMIT=1000` 表示输出目录最终目标是 1000 个唯一 shader。

### HTTP 429 被误当成人工验证

在约 180 个 shader 后，`/shadertoy` 接口开始出现 HTTP 429。它不是可见 Cloudflare 验证页，而是接口限流。

处理：

- 增加 429 专用退避逻辑。
- 遇到 429 后按 `RATE_LIMIT_BACKOFF_MS` 等待，再重试当前 shader。
- 可见 Cloudflare 页面仍走 `MANUAL_LOGIN=true` 的人工等待路径。

### 速度过快会触发限流

`DELAY_MS=1200` 时出现连续 429。

处理：

- 将 Top 1000 任务推荐节奏改为 `DELAY_MS=4000`。
- 调慢后暂未再次观察到连续 429。

### 重启时出现 Cloudflare 等待页

某次重启进入 `/signin` 时出现 `Just a moment...`。真实 Chrome 自己完成了等待页，爬虫检测到可用会话后继续。

结论：

- 普通 Cloudflare JS 等待页有机会由真实 Chrome 自然通过。
- 明确的人机验证仍需要人工处理。

### 2026-07-02 再次恢复时卡在 Cloudflare

本轮继续执行时，Chrome CDP 正常可用，爬虫能连接 `http://127.0.0.1:9222`，但访问 `/signin` 后停在 Cloudflare `Just a moment...`：

- 短跑测试目标：`SCRAPE_LIMIT=670`
- 当前 catalog：663
- 新增写入：0
- Git 工作区：无半截抓取产物
- 后续自动 continuation 再次短跑到 670，仍停在同一 Cloudflare 等待页；已停止测试进程，断点未变化。

处理：

- 结束等待中的 `ingest:scrape` 进程，保留断点。
- 先推进本地分析链路，把剩余 51 条缺失深读转成 `structured_draft_from_generated_card` 草稿，并刷新知识库到 663 条。
- 同步刷新 `corpus:analyze` 报告，使其使用当前媒体运行时和预览能力矩阵口径。
- 下一次需要先在项目专用 Chrome 里完成 Shadertoy/Cloudflare 登录验证，再继续跑抓取脚本。

### 2026-07-02 会话探测优化

后续复查发现，旧启动路径会先进入 `/signin`，即使当前浏览器会话可能已经能直接访问 Shadertoy 列表和 `/shadertoy` 接口，也会先暴露在登录页 Cloudflare 检查下。

处理：

- `ensureSignedIn` 启动时先打开 love 列表页并探测 `/shadertoy` 接口。
- 如果接口已经可用，直接继续抓取，不再先跳 `/signin`。
- 如果探测命中 Cloudflare/403/429，才进入人工恢复或失败退出路径。
- `waitForManualClearance` 支持自定义可用性检查，人工验证后只要 `/shadertoy` 接口恢复可用即可继续。
- 增加 `npm run shadertoy:session-check`，用于在正式长跑前单独检查当前 Chrome 会话是否可用。

短跑验证：

```text
SCRAPE_LIMIT=664
MANUAL_LOGIN=false
catalog=663
result=/shadertoy HTTP 403, no new shader saved
```

### 2026-07-02 P0 复查清零后再次检查会话

本轮先继续推进本地知识库整理，把 review queue 中剩余 P0 条目全部补完二次复查记录：

- catalog / knowledge records：663
- review queue：337
- P0：0
- P1：164
- P2：173
- 二次复查文档：95

随后执行：

```powershell
npm run shadertoy:session-check
```

结果：

```text
[login] existing session probe failed (status=403)
[session] Shadertoy session is blocked by Cloudflare or HTTP 403/429
```

结论：

- 当前不能直接续爬到 1000，正式抓取会进入人工验证等待。
- 本轮没有新增 shader 文件，`assets/love-top-1000` 仍是 663 条。
- `.crawl-state.json` 仍为 `love.from=660`、`love.saved=659`，catalog 会在下次续跑时用磁盘扫描结果自愈。
- 下一步先在项目专用 Chrome 中完成 Shadertoy/Cloudflare 验证，再跑 `npm run shadertoy:session-check`；通过后执行 `.\scripts\scrape-love-top-1000.ps1` 和 `npm run corpus:refresh-love-top-1000`。

### 断点状态可能落后于 catalog

强制停止时，目录和 catalog 可能已经多保存了几个 shader，而 `.crawl-state.json` 只在整页处理完成后推进。

处理：

- 启动时 catalog 会扫描磁盘自愈。
- 新增根据 catalog 数量推断续跑 offset 的逻辑。
- 如果 state offset 落后，会从接近 catalog 位置、带一页重叠的 offset 继续，不会从 0 重扫前几百个。

## 继续抓取

推荐使用专用脚本：

```powershell
npm run shadertoy:session-check
.\scripts\scrape-love-top-1000.ps1
npm run corpus:refresh-love-top-1000
```

脚本会设置：

- `SHADERTOY_SORT=love`
- `SCRAPE_LIMIT=1000`
- `OUT_DIR=assets/love-top-1000`
- `FETCH_THUMBNAILS=true`
- `FETCH_MEDIA=true`
- `MANUAL_LOGIN=true`
- `DELAY_MS=4000`
- `RATE_LIMIT_BACKOFF_MS=60000`

继续执行时不会重新抓前 300 多个 shader。它会读取 `index.json`、扫描已有目录、加载 `.crawl-state.json`，然后从断点附近继续；重复 id 会被 catalog 跳过。

`npm run corpus:refresh-love-top-1000` 会在新增 shader 落盘后统一刷新 catalog、批量整理卡、中文深读草稿、知识索引、相似索引、语料报告、媒体缺口报告和二次复查队列，并执行知识库校验、检索回归、服务 smoke test 和 TypeScript 构建。当前数量已经一致时，它只跑 catalog 重建与质量门禁。
