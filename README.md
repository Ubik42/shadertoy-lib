

# ShaderToy 爬虫
## 使用
准备好 node 环境 20 + 

### 1.安装依赖
```shell
npm install
```
### 2.CDP模式 手动启动浏览器
```powershell
& "C:\Program Files\Google\Chrome\Application\chrome.exe" `      
  --remote-debugging-port=9222 `
  --user-data-dir="D:\xxxxx\shader-crawler-src\.chrome-profile"
```

- **第一个路径修改成你自己系统中chrome浏览器真实路径（新版本chrome）**
- **第二个路径修改成你的项目绝对路径**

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
- `image.glsl` / `buffer_a.glsl` / `common.glsl` 等：拆分后的可读源码

总目录会生成：

- `index.md`：人工浏览用索引
- `index.json`：前端页面/本地 gallery 使用的机器可读索引

## 维护命令

```shell
npm run typecheck
npm run build
npm run shader-json:backfill -- assets/sample-shaders
npm run catalog:rebuild -- assets/sample-shaders
```

`shader-json:backfill` 用于把旧版只含 `meta.json` + `.glsl` 的目录补齐成可渲染的 `shader.json`。

## 前端渲染建议

优先使用 [`@reindernijhoff/shadertoy`](https://github.com/reindernijhoff/shadertoy-package) 渲染本爬虫输出的 `shader.json`。它直接读取 `renderpass`，支持 common/buffer/texture/cubemap，并提供 React 组件。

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
