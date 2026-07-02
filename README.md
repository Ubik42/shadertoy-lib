

# ShaderToy 爬虫

## 本机标准化路径

- 项目根目录：`D:\cs\ubik_playground\shadertoy-crawler`
- 上游渲染器源码：`D:\_reference\github\reindernijhoff\shadertoy-package`
- 项目内引用：`source\shadertoy-package` 是指向上游渲染器源码的 junction
- 当前前端渲染依赖：`@reindernijhoff/shadertoy` 通过 `file:source/shadertoy-package` 使用本机构建产物

## 使用
准备好 node 环境 20 + 

### 1.安装依赖
```powershell
npm run renderer:build
npm install
```

如果需要同步上游渲染器源码并重新安装本项目依赖：

```powershell
npm run renderer:update
```

### 2.CDP模式 手动启动浏览器
```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `      
  --remote-debugging-port=9222 `      
  --user-data-dir="D:\cs\ubik_playground\shadertoy-crawler\.chrome-profile"
```

- **第一个路径修改成你自己系统中chrome浏览器真实路径（新版本chrome）**
- **第二个路径是当前项目的本地 Chrome profile 路径**

也可以用项目脚本启动：

```powershell
npm run chrome:launch
```

如果要复用主 Chrome 的登录态，先关闭正在运行的普通 Chrome，再用默认 profile 启动带 CDP 的 Chrome：

```powershell
.\scripts\launch-chrome.ps1 -UseDefaultProfile
```

注意：如果主 Chrome 已经在运行，再执行带 `--remote-debugging-port` 的命令，Chrome 可能只会打开一个普通新标签页，不一定会开启 9222 调试端口。

### 3.修改 .env 
主要两个参数
- 分类 支持 #popular,newest,love,hot
SHADERTOY_SORT=love  
- 本次执行爬多少 （默认会续爬，再已经爬到的基础上接着爬，续爬进度和分类挂钩） 
SCRAPE_LIMIT=24 

默认情况下，命令行临时环境变量会覆盖 `.env`，便于做小样本测试：

```powershell
$env:SCRAPE_LIMIT='2'
$env:OUT_DIR='assets/sample-shaders'
npm run scrape
```

如果确实希望 `.env` 永远优先，可以设置：

```dotenv
ENV_OVERRIDE=true
```

## 输出结构

每个 shader 会保存为一个独立目录：

- `shader.json`：接近 Shadertoy 原始导出格式，可直接给前端渲染器使用
- `meta.json`：标准化后的标题、作者、标签、点赞、浏览量、pass 列表等信息
- `thumbnail.jpg/png`：shader 缩略图，开启 `FETCH_THUMBNAILS=true` 时保存
- `image.glsl` / `buffer_a.glsl` / `common.glsl` 等：拆分后的可读源码

总目录会生成：

- `index.md`：人工浏览用索引
- `index.json`：前端页面/本地 gallery 使用的机器可读索引
- `media-map.json`：真实媒体资源镜像映射，开启 `FETCH_MEDIA=true` 时生成
- `_media/`：texture/video/music/volume 等 Shadertoy 托管资源的本地镜像

## 维护命令

```shell
npm run typecheck
npm run build
npm run shader-json:backfill -- assets/sample-shaders
npm run assets:backfill -- assets/sample-shaders
npm run catalog:rebuild -- assets/sample-shaders
npm run scrape:love-top-1000
.\scripts\scrape-love-top-1000.ps1
```

`shader-json:backfill` 用于把旧版只含 `meta.json` + `.glsl` 的目录补齐成可渲染的 `shader.json`。

`assets:backfill` 用于给已有数据补缩略图和真实媒体资源。常用测试方式：

```powershell
$env:OUT_DIR='assets/sample-shaders'
$env:FETCH_MEDIA='true'
$env:ASSET_BACKFILL_LIMIT='5'
$env:MAX_ASSET_BYTES='2097152'
npm run assets:backfill -- assets/sample-shaders
```

缩略图优先走 Shadertoy 静态地址 `/media/shaders/<id>.jpg`。如果静态图不存在，默认会打开 shader 页面并截取 `canvas#demogl`，由 `THUMBNAIL_FALLBACK_SCREENSHOT=true` 控制。

## 长任务运行

普通抓取：

```shell
npm run scrape
```

带监督重启的抓取：

```shell
npm run scrape:supervise
```

监督脚本会在抓取进程异常退出后等待一段时间再重新启动。断点续爬仍由 `.crawl-state.json` 和索引去重承担，所以重启后不会从头重复保存。可通过 `SUPERVISOR_MAX_RESTARTS` 和 `SUPERVISOR_RESTART_DELAY_MS` 控制重启次数和等待时间。

如果中途遇到 Cloudflare，爬虫不会自动破解验证。开启 `MANUAL_LOGIN=true` 时，它会把当前页面/shader 标记为验证阻塞，暂停等待你在浏览器里完成验证，然后重试当前操作。单个操作的人工恢复次数由 `CHALLENGE_MAX_RECOVERIES` 控制；关闭 `MANUAL_LOGIN` 时，验证阻塞会直接退出，让监督脚本稍后重启。

更完整的判断和 Top 1000 抓取配置见 `docs/cloudflare-and-crawl-strategy.md`。

本次 Top 1000 实测记录、问题和处理见 `docs/top-1000-crawl-log.md`。

本地预览与截图验证见 `docs/local-rendering-validation.md`。元数据分类报告见 `docs/shader-database-analysis.md`。

Shader 理解型整理流程见 `docs/shader-curation-workflow.md`，已整理样例在 `curation/shaders/`，批量生成报告在 `curation/generated/`，深读知识库索引在 `curation/knowledge/`。

## 前端渲染建议

优先使用 [`@reindernijhoff/shadertoy`](https://github.com/reindernijhoff/shadertoy-package) 渲染本爬虫输出的 `shader.json`。本机已将源码归档到 `D:\_reference\github\reindernijhoff\shadertoy-package`，项目通过 `source\shadertoy-package` 引用它。它直接读取 `renderpass`，支持 common/buffer/texture/cubemap，并提供 React 组件。

[`shadertoy-react`](https://github.com/mvilledieu/shadertoy-react) 更适合单 pass shader，不能直接消费完整 Shadertoy JSON。可以作为简单预览卡使用，但要模仿 Shadertoy 网页端效果，推荐用 `@reindernijhoff/shadertoy` 做核心渲染器。

更详细的对比见 `docs/rendering-comparison.md`。



## License/授权

禁止任何非商业用途；禁止转发给第三方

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
