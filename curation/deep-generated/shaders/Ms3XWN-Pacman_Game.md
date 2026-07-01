# Pacman Game

```yaml
id: Ms3XWN
name: Pacman Game
author: iq
source_url: https://www.shadertoy.com/view/Ms3XWN
local_folder: assets/love-top-1000/000327-Ms3XWN-Pacman_Game
render_sample: artifacts/render-samples/Ms3XWN-Pacman_Game.png
deep_status: reviewed_visual_and_code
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

