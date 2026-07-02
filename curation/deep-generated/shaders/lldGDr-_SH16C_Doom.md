# [SH16C] Doom

```yaml
id: lldGDr
name: [SH16C] Doom
author: P_Malin
source_url: https://www.shadertoy.com/view/lldGDr
local_folder: assets/love-top-1000/000160-lldGDr-_SH16C_Doom
render_sample: artifacts/render-samples/lldGDr-_SH16C_Doom.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

本地截图接近黑屏，只能看到极少量深色像素，未能稳定进入游戏画面。从源码结构看这是一个完整互动 Doom 风格 shader；本地样本更像是启动/输入状态、state buffer 初始化或交互按键没有满足时的黑色前端帧。

## 代码理解

这是一个超大规模多 pass 互动游戏 shader：Common、Buffer A/B/C/D 和 Image 都参与运行，源码总量远超普通视觉 demo。注释说明它来自 ShaderToy 2016 competition Part C，支持开始、移动、转向、开门、射击、跑步、地图、鼠标视角和 Y 轴反转等控制。

Common 层定义了键盘输入、byte packing、状态读写、地图结构、sector/sidedef、点所在 sector 查询和 `Map_Trace`。`Map_Trace` 不是普通 SDF march，而是沿 Doom 式 sector/sidedef 拓扑穿行，处理墙、地板、天花、门、动画 sector 和纹理编号。它相当于把 Doom 地图格式压进纹理像素和 GLSL 数据函数里。

Buffer A 承担静态数据页：地图信息、sector、sidedef、实体出生点、字体、消息和网格数据都由 `MainData` 写到特定像素。运行时还会更新门、动态 sector 高度和灯光。Buffer C 是游戏逻辑核心，读取键盘/鼠标控制，处理 game state、玩家移动、武器、开火、伤害、拾取、怪物 AI、火球、桶爆炸、碰撞、消息和重启/胜利状态。

Image pass 负责最终画面。它读取地图和状态通道，做低分辨率 320x200/4:3 的 Doom 视图、HUD、武器 viewmodel、文字消息、地图和前端淡入淡出。`Scene_Trace` 还用 SDF raymarch 渲染手中武器模型，使 2.5D 地图渲染和局部 3D viewmodel 混合在一个 Shadertoy 里。

## 重写简介

一个把 Doom 式地图、状态机、敌人、武器、HUD 和输入系统塞进 Shadertoy 多 pass 的互动游戏 shader。它用纹理像素存储地图/实体状态，用 sector/sidedef trace 渲染关卡，并在 Image pass 合成低分辨率游戏画面与武器视图。

## 可复用技巧

- 大型互动 shader 可把静态表、状态页和渲染 pass 分离，避免所有逻辑挤在 Image 中。
- Byte packing 和固定像素地址能在 Shadertoy buffer 间实现持久状态。
- Doom 式 sector trace 是学习非 SDF 关卡渲染的好样本。
- HUD、字体、消息系统也可以完全程序化写入 texture buffer。

## 局限

- 本地自动截图没有验证到可玩画面，当前记录以源码阅读为准。
- 依赖键盘/鼠标交互和多 buffer 状态初始化，普通静态预览容易停在黑色或前端状态。
- 工程复杂度极高，更适合作为 Shadertoy 状态机/游戏系统案例，而不是直接复用的小技巧。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_local_preview_issue`、keyboard、musicstream、多 pass feedback 和近黑屏预览；这是超大规模互动游戏 shader，优先记录架构事实。
- Pass / 状态结构：Common 提供 keyboard、byte packing、`GameState_Read/Store`、entity packing、sector/sidedef 读取和 `Map_Trace`；Buffer A 写静态地图、sector、sidedef、字体、消息和实体出生表；Buffer C 是主逻辑，读取 WASD/方向键/Space/Enter/F/Shift/Alt/Tab/L/I，处理玩家、武器、门、敌人 AI、火球、桶爆炸、拾取和 HUD 事件；Buffer D 做 Doom 式 sector trace、sprite/entity 合成和程序纹理；Image 合成 320x200 风格画面、HUD、武器 viewmodel、消息和地图。
- 资源判断：没有模型资源；Doom 地图、实体、贴图和字体都被编码进 shader 数据/程序纹理。缺口报告仅列 SoundCloud musicstream，音乐是氛围输入，不是模型或材质资产来源。
- 当前预览问题：需要 state buffer 经过 boot、skill select、init level、game running 几个状态；静态自动截图停在黑暗前端帧是合理失败模式。
- 后续排查动作：把它作为“非 SDF sector trace 关卡渲染”和“shader 内游戏实体系统”旗舰案例；预览侧应固定按键启动并分别导出 Map buffer、State buffer、Buffer D 和最终 Image。
