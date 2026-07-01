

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
