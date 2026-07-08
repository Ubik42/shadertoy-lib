# Pacman Game

```yaml
id: Ms3XWN
name: Pacman Game
author: iq
source_url: https://www.shadertoy.com/view/Ms3XWN
local_folder: assets/love-top-1000/000327-Ms3XWN-Pacman_Game
render_sample: artifacts/render-samples/Ms3XWN-Pacman_Game.png
deep_status: reviewed_visual_and_code_pacman_game_cc_by_nc_sa
```

## 视觉判断

截图显示一个可玩的 Pacman 场景：左侧有分数/计数文字，中间是蓝色迷宫网格，底部左侧能看到发光的 Pacman 和幽灵/点位。当前截图像游戏刚启动或局部画面，重点在“ShaderToy 里完整实现游戏”，不是某个静态图案。

## 代码理解

Common 定义所有状态纹理地址：Pacman 位置、下一移动方向、剩余点数、游戏状态、四个幽灵位置、模式、生命数和地图 cell 区域。Buffer A 是游戏逻辑和持久状态。它用宏把 31x31 左右对称地图编码进整数表，`loadValue`/`storeValue` 在纹理像素里读写状态，`mainImage` 只计算数据区域，处理 reset、按键输入、Pacman 移动、吃点、幽灵移动、碰撞、生命和 game over。

Buffer B 是较干净的 2D 渲染 pass：`drawMap` 根据 cell 类型画墙、点和能量球，`drawPacman` 用圆形 SDF 加随时间开合的嘴，`drawGhost` 用圆/盒组合和波浪底边画幽灵，`drawScore` 通过整数 LUT 画数字。Image pass 再把 Buffer B 结果经过 Timothy Lottes 风格 CRT 后处理：扫描线、mask、Gaussian horizontal taps、线性/sRGB 转换，做出街机屏幕质感。

## 重写简介

一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。

## 可复用技巧

- 小游戏可以把状态机编码进低分辨率 buffer，每个像素相当于一个变量或地图单元。
- 宏编码静态地图非常节省外部资源，左右对称地图还可只写半边。
- SDF 角色绘制适合 Pacman 这类几何简单、需要平滑缩放的 2D 游戏。
- 把逻辑 pass、渲染 pass、CRT pass 分离，是 ShaderToy 游戏结构的好范例。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地学习和理解文档。
- 键盘交互和历史 buffer 对预览器支持要求高，静态截图无法展示完整可玩性。
- 游戏规则是高度专用实现，不是通用 ECS 或游戏框架。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、完整交互游戏、multi-pass feedback 和 preview-capability-gap；需要把逻辑 pass、绘制 pass 和 CRT 后期拆开。
- Pass / 状态结构：Common 定义 Pacman、幽灵、分数、生命、模式和地图 cell 的纹理地址。Buffer A 读取 keyboard preset 与自身历史 buffer，执行游戏逻辑和持久状态写回。Buffer B 读取 Buffer A，绘制干净的迷宫、角色、幽灵、点和分数。Image 读取 Buffer A/B，再套 Timothy Lottes 风格 CRT 扫描线、mask 和 sRGB/linear 处理。
- 核心算法：Buffer A 用 `map()` 宏编码左右对称迷宫，并通过 `loadValue`/`storeValue` 把每个变量或地图单元放到固定 texel。主循环处理 reset、方向输入、Pacman 移动、吃点、能量模式、四个幽灵移动、碰撞、生命和 game over。Buffer B/Image 的 `drawMap`、`drawPacman`、`drawGhost`、`drawScore` 用 SDF/整数 LUT 完成 2D 游戏绘制。
- 资源判断：没有模型、视频、musicstream、sound、volume 或贴图驱动玩法；只依赖 keyboard 和反馈 buffer。CRT 滤镜来自公开 Shadertoy 风格代码，整体授权需按 CC BY-NC-SA 3.0 管理。
- 当前预览问题：静态截图不能覆盖移动、吃点、幽灵 AI、死亡和 game over；前端需要支持键盘输入与稳定反馈 buffer，才算可玩。
- 知识库用途：适合作为“shader 内小游戏状态机”“纹理 texel 作为 RAM”“SDF 2D 角色绘制”“CRT 后期拆分”的高价值交互案例。

## 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张能看到分数、蓝色迷宫网格、Pacman 和发光点位，但只覆盖启动/局部状态；它的主体是完整小游戏状态机，不是静态迷宫图案。
- 分类结论：视觉主分类“UI/游戏/教学 / 小游戏”正确，学习主章节“Shader 内应用、小游戏、GUI 与文字系统”正确；辅助理解应突出 feedback buffer 作为 RAM、2D SDF 游戏绘制和 CRT 后处理。
- 源码证据：Common 固定状态 texel 地址；Buffer A 用 `map()` 编码迷宫，用 `loadValue`/`storeValue` 更新 Pacman、点数、生命、四个 ghost、模式和 game over；Buffer B/Image 的 `drawMap`、`drawPacman`、`drawGhost`、`drawScore` 渲染游戏画面，Image 再加 Timothy Lottes 风格 CRT。
- 运行与授权：依赖 keyboard 与反馈 buffer；没有模型、贴图玩法、musicstream、sound 或 mic。许可证为 CC BY-NC-SA 3.0，适合学习分析与链接引用，复用时要遵守非商业/相同方式共享条款。
