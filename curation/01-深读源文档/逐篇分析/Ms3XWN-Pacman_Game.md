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

## 简介

一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。

## 视觉理解

截图显示一个可玩的 Pacman 场景：左侧有分数/计数文字，中间是蓝色迷宫网格，底部左侧能看到发光的 Pacman 和幽灵/点位。当前截图像游戏刚启动或局部画面，重点在“ShaderToy 里完整实现游戏”，不是某个静态图案。

## 代码理解与教学拆解

### 当前代码阅读

Common 定义所有状态纹理地址：Pacman 位置、下一移动方向、剩余点数、游戏状态、四个幽灵位置、模式、生命数和地图 cell 区域。Buffer A 是游戏逻辑和持久状态。它用宏把 31x31 左右对称地图编码进整数表，`loadValue`/`storeValue` 在纹理像素里读写状态，`mainImage` 只计算数据区域，处理 reset、按键输入、Pacman 移动、吃点、幽灵移动、碰撞、生命和 game over。

Buffer B 是较干净的 2D 渲染 pass：`drawMap` 根据 cell 类型画墙、点和能量球，`drawPacman` 用圆形 SDF 加随时间开合的嘴，`drawGhost` 用圆/盒组合和波浪底边画幽灵，`drawScore` 通过整数 LUT 画数字。Image pass 再把 Buffer B 结果经过 Timothy Lottes 风格 CRT 后处理：扫描线、mask、Gaussian horizontal taps、线性/sRGB 转换，做出街机屏幕质感。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个在 Shadertoy 多 pass 中实现的完整 Pacman 小游戏。Buffer A 把地图、角色、幽灵、得分和生命都编码在纹理像素状态里并逐帧更新；Buffer B 用 SDF 绘制迷宫和角色；Image pass 对游戏画面做 CRT 扫描线和荧幕滤镜。

学习要点：
- 小游戏可以把状态机编码进固定 texel 地址，每个像素相当于一个变量、角色状态或地图单元。
- 静态迷宫用宏展开编码，左右对称地图只写半边，再在读取时镜像，能大幅减少源码数据量。
- Buffer A 是真正的游戏循环：读取上一帧状态、处理输入、移动 Pacman/幽灵、吃豆、计分、扣命，再写回状态纹理。
- Buffer B 把状态转换为 2D SDF 画面，Pacman、幽灵、豆子和迷宫都用解析形状绘制，适合无贴图游戏。
- Image pass 只负责 CRT 扫描线、辉光和屏幕质感，逻辑、绘制、后期分层很清楚。

练习方向：
- 先把状态纹理可视化出来：给每个固定地址和地图格子分配颜色，确认“shader 内存布局”。把 Pacman 位置、下一方向、剩余点数、生命、幽灵状态和地图 cell 分区都画出来，先把 Buffer A 当成一张 RAM 表理解。
- 写一个最小 tile map buffer，只实现墙、空地、豆子三类格子，并支持逐帧吃掉豆子。这个练习要真正读取上一帧、修改当前格子、再写回下一帧，避免停留在静态 tile 绘制。
- 实现 Pacman 的方向输入、网格对齐移动和碰墙检测，再把状态写回下一帧。重点是区分“当前移动方向”和“玩家缓存的下一方向”，这样角色转弯才会像网格游戏，而不是像自由移动小球。
- 用 SDF 单独画 Pacman 张嘴动画、幽灵身体、幽灵眼睛和豆子，不接入游戏逻辑，先验证角色绘制。角色 pass 与逻辑 pass 分开后，调画面不会破坏状态机。
- 加入一个幽灵的最小 AI：沿网格移动、遇墙转向、与 Pacman 碰撞后触发生命/重置。再逐步扩展到多个幽灵和能量模式，理解完整游戏规则是如何堆在固定 texel 状态表上的。
- 最后增加 CRT pass，对比干净像素画面和后期屏幕画面，理解游戏质感来自哪一层。扫描线、mask、模糊和 sRGB/linear 处理属于屏幕滤镜，不应和游戏逻辑混在一起读。
- 做状态表单步回放：暂停在某一帧，显示上一帧状态、输入、当前帧写回状态和变化原因。Pacman 这类 shader 游戏最适合用“帧差”解释 feedback buffer 作为 RAM 的工作方式。
- 建立地图编码说明页：把宏编码的半边迷宫还原成完整 31x31 网格，标注墙、豆子、能量球、初始角色位置和可通行区域。宏数据如果不展开，读者很难判断逻辑 bug 是地图还是状态机造成的。
- 做可玩性测试脚本清单：开局移动、吃豆、吃能量球、幽灵碰撞、失去生命、Game Over、Reset、CRT 开关各录一小段。这个条目只有在交互路径可见时，教学价值才完整。

### 学习拆解与前端展示补充

- 这篇应作为 shader 内小游戏 RAM 和状态机案例。前端第一屏要显示 Common 固定 texel 地址表、地图 cell 区域和 Buffer A 当前状态。
- 游戏循环要单步可视化：上一帧状态、键盘输入、方向缓存、Pacman 移动、吃豆、幽灵移动、碰撞、生命/得分写回。
- 地图宏要展开成完整网格：半边编码、镜像规则、墙/豆/能量球/出生点/通道，方便排查逻辑来自地图还是状态。
- 渲染和后期要分开：Buffer B 干净 SDF 游戏画面、角色绘制、分数 LUT、Image CRT 扫描线/mask/blur/sRGB 转换。
- 前端展示建议：做成“Pacman Game Shader RAM 页”，包含状态 texel 表、帧差回放、地图展开、角色 SDF、CRT 开关、键盘交互脚本和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 小游戏可以把状态机编码进低分辨率 buffer，每个像素相当于一个变量或地图单元。
- 宏编码静态地图非常节省外部资源，左右对称地图还可只写半边。
- SDF 角色绘制适合 Pacman 这类几何简单、需要平滑缩放的 2D 游戏。
- 把逻辑 pass、渲染 pass、CRT pass 分离，是 ShaderToy 游戏结构的好范例。

### 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地学习和理解文档。
- 键盘交互和历史 buffer 对预览器支持要求高，静态截图无法展示完整可玩性。
- 游戏规则是高度专用实现，不是通用 ECS 或游戏框架。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、完整交互游戏、多 pass 反馈和预览能力缺口；需要把逻辑 pass、绘制 pass 和 CRT 后期拆开。
- Pass / 状态结构：Common 定义 Pacman、幽灵、分数、生命、模式和地图 cell 的纹理地址。Buffer A 读取 keyboard preset 与自身历史 buffer，执行游戏逻辑和持久状态写回。Buffer B 读取 Buffer A，绘制干净的迷宫、角色、幽灵、点和分数。Image 读取 Buffer A/B，再套 Timothy Lottes 风格 CRT 扫描线、mask 和 sRGB/linear 处理。
- 核心算法：Buffer A 用 `map()` 宏编码左右对称迷宫，并通过 `loadValue`/`storeValue` 把每个变量或地图单元放到固定 texel。主循环处理 reset、方向输入、Pacman 移动、吃点、能量模式、四个幽灵移动、碰撞、生命和 game over。Buffer B/Image 的 `drawMap`、`drawPacman`、`drawGhost`、`drawScore` 用 SDF/整数 LUT 完成 2D 游戏绘制。
- 资源判断：没有模型、视频、musicstream、sound、volume 或贴图驱动玩法；只依赖 keyboard 和反馈 buffer。CRT 滤镜来自公开 Shadertoy 风格代码，整体授权需按 CC BY-NC-SA 3.0 管理。
- 预览边界：静态截图不能覆盖移动、吃点、幽灵 AI、死亡和 game over；前端需要支持键盘输入与稳定反馈 buffer，才算可玩。
- 知识库用途：适合作为“shader 内小游戏状态机”“纹理 texel 作为 RAM”“SDF 2D 角色绘制”“CRT 后期拆分”的高价值交互案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张能看到分数、蓝色迷宫网格、Pacman 和发光点位，但只覆盖启动/局部状态；它的主体是完整小游戏状态机，不是静态迷宫图案。
- 分类结论：视觉主分类“UI/游戏/教学 / 小游戏”正确，学习主章节“Shader 内应用、小游戏、GUI 与文字系统”正确；辅助理解应突出 feedback buffer 作为 RAM、2D SDF 游戏绘制和 CRT 后处理。
- 源码证据：Common 固定状态 texel 地址；Buffer A 用 `map()` 编码迷宫，用 `loadValue`/`storeValue` 更新 Pacman、点数、生命、四个 ghost、模式和 game over；Buffer B/Image 的 `drawMap`、`drawPacman`、`drawGhost`、`drawScore` 渲染游戏画面，Image 再加 Timothy Lottes 风格 CRT。
- 运行与授权：依赖 keyboard 与反馈 buffer；没有模型、贴图玩法、musicstream、sound 或 mic。许可证为 CC BY-NC-SA 3.0，适合学习分析与链接引用，复用时要遵守非商业/相同方式共享条款。
