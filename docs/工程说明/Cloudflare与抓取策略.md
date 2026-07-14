# Cloudflare 与长任务抓取策略

## 当前结论

这个爬虫没有破解 Cloudflare，也不会自动完成 Turnstile、人机验证、勾选或其他交互验证。它的稳定性来自另一条路径：使用已经通过验证的真实 Chrome 会话，并尽量减少网页端高噪音操作。

截至 2026-07-02，本地 `assets/love-top-1000` 已经按 `love` 排序断点抓取到 663 个 shader：

```json
{
  "love": {
    "from": 660,
    "saved": 659
  }
}
```

当前 catalog 以磁盘扫描为准，可以容忍 `.crawl-state.json` 略落后于实际已保存数量。最新一次恢复时，浏览器 CDP 可连接，但 Shadertoy `/shadertoy` 接口返回 HTTP 403，因此没有新增写入。

## 为什么这条链路可能更稳

相比手动逐个打开网页端 shader，当前爬虫链路更轻：

- 只打开少量 `/results` 列表页获取 shader id。
- 不逐个打开 1000 个 shader 详情页来解析源码。
- shader 本体通过页面内 `fetch('/shadertoy')` 获取，天然携带真实 Chrome 的 cookie、Referer 和登录态。
- 评论接口默认关闭，因为它更容易触发限制。
- 抓取之间有 `DELAY_MS` 间隔。
- 有断点和索引去重，重启后不会重复高频访问已保存内容。
- 缩略图优先走 `/media/shaders/<id>.jpg` 这种静态资源；静态图缺失时才打开 shader 页面截 canvas。

所以它不是在正面对抗 Cloudflare，而是尽量走一个低噪音、同源、真实会话的访问路径。这个路径有可能比人手在网页端连续浏览更不容易触发验证。

## 遇到 Cloudflare 时怎么处理

Cloudflare 验证分两类：

- 普通等待页或 JS 检查：真实 Chrome 有时可以自然通过。
- 明确的人机验证：爬虫不会自动处理，需要人工在 Chrome 中完成。

当前程序的行为是：

- 启动时先打开 love 列表页并探测 `/shadertoy` 接口；接口可用就直接续跑。
- 检测到 Cloudflare 或 403/429 验证阻塞时，不会无限卡住。
- `MANUAL_LOGIN=true` 时，暂停等待人工在浏览器里完成验证；只要接口恢复可用，就继续当前流程。
- `MANUAL_LOGIN=false` 时，明确以非零状态退出，交给 `scrape:supervise` 后续重启。
- HTTP 429 会按限流处理，先等待再重试，不会立刻当成人工验证。
- shader JSON、缩略图和媒体资源请求都有超时，避免浏览器内请求无限挂起。
- 单个页面或 shader 的人工恢复次数由 `CHALLENGE_MAX_RECOVERIES` 控制。
- 429 的退避次数和基础等待时间由 `RATE_LIMIT_MAX_RECOVERIES`、`RATE_LIMIT_BACKOFF_MS` 控制。

人工处理浏览器验证后，可以先运行：

```powershell
npm --prefix tooling run shadertoy:session-check
```

它只检查当前 Chrome CDP 会话和 `/shadertoy` 接口，不会写入 shader 数据。

## 抓取 Top 1000 的建议配置

推荐为点赞前 1000 单独使用一个输出目录：

```powershell
$env:SHADERTOY_SORT='love'
$env:SCRAPE_LIMIT='1000'
$env:OUT_DIR='assets/love-top-1000'
$env:FETCH_THUMBNAILS='true'
$env:FETCH_MEDIA='true'
$env:FETCH_COMMENTS='false'
$env:MANUAL_LOGIN='true'
$env:CHALLENGE_MAX_RECOVERIES='3'
$env:RATE_LIMIT_MAX_RECOVERIES='10'
$env:RATE_LIMIT_BACKOFF_MS='60000'
$env:MAX_ASSET_BYTES='52428800'
npm --prefix tooling run scrape:supervise
```

这会抓取 shader JSON、拆分 GLSL、缩略图，并尽量镜像 Shadertoy 托管的 texture、cubemap、video、music、volume 等媒体文件。

## 风险边界

这条链路不能保证永远不弹 Cloudflare。是否触发仍取决于 IP、频率、会话状态、cookie 年龄、Shadertoy/Cloudflare 当时策略等因素。

更准确的目标是：降低触发概率；触发后不装死；处理后能续跑。
