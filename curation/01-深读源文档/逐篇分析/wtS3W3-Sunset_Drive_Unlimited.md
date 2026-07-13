# Sunset Drive Unlimited

```yaml
id: wtS3W3
name: Sunset Drive Unlimited
author: spolsh
source_url: https://www.shadertoy.com/view/wtS3W3
local_folder: assets/love-top-1000/000212-wtS3W3-Sunset_Drive_Unlimited
render_sample: artifacts/render-samples/wtS3W3-Sunset_Drive_Unlimited.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

## 视觉理解

截图是 synthwave 赛车游戏的标题/开局画面：紫红天空、网格山脉、道路透视线、车辆剪影、UI 标题和 `Press [space] to start`。这不是单纯动画，而是完整可交互小型游戏的第一屏。

## 代码理解与教学拆解

### 当前代码阅读

这是 Image + Common + 四个 buffer 的多 pass 作品。Buffer A 维护游戏状态，读取 keyboard 和自身反馈，记录 splash/game 状态、玩家横向位置、速度、距离、分数、高分、碰撞和 coin 信息。Buffer B 是主 3D 场景，负责 raymarch 道路、线框地形、玩家车、对向车、coin、雾和 bloom 贡献。Buffer C 负责字体纹理 UI、标题、分数、高分和 blur。Buffer D 做最终后期，包括 barrel distortion、chromatic aberration、ACES/tone mapping 和边缘处理；Image pass 读取 Buffer D，并可受 musicstream 影响。

源码注释把它定位为 retro futuristic game and animation，是 Brick Driver/80s raymarching 一类作品的延伸。它的价值不只在画面，而在 Shadertoy 限制下把“状态机 + 输入 + 关卡滚动 + UI + 后期”拆成可运行管线。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：综合案例。

学习说明：

一个 Shadertoy 内的可玩 synthwave endless racer。它用反馈 buffer 存游戏状态和键盘输入，用 raymarch 渲染公路、车辆、coin 与网格地形，再通过单独 UI/后期 pass 合成标题、分数、色差、桶形畸变和音乐氛围。

学习要点：
- 这是 Shadertoy 内完整小游戏 capstone，包含状态机、键盘输入、玩法循环、UI、后期和 musicstream 氛围。
- Buffer A 充当游戏内存，保存 splash/game 状态、玩家位置、速度、距离、分数、高分、碰撞和 coin。
- Buffer B 渲染 raymarch 公路、车辆、coin、网格地形、雾和 bloom，是玩法空间的主画面。
- Buffer C 负责字体 UI、标题、分数和高分，Buffer D 做 barrel distortion、chromatic aberration、ACES 与复古后期。
- synthwave 风格来自低地平线透视、网格山、紫橙色板、强光晕、色差和音乐共同作用。

练习方向：
- 第一阶段写最小游戏状态 buffer。支持 `splash/game` 两个状态、空格开始、左右移动、速度、距离和重置；把每个状态值映射到固定像素并输出调试表，确认 Shadertoy buffer 能承担小型游戏内存。
- 第二阶段画四 pass 数据流图。将状态、3D 场景、字体 UI、后期分成四个 pass，标出每个 pass 的输入输出和依赖关系；先让每个 pass 输出纯色调试图，再接完整数据。
- 第三阶段做无限公路和玩家车。用速度/距离推进道路线、道路曲率、玩家车位置和相机，单独测试 splash 态、游戏态、暂停/重置和速度变化。
- 第四阶段加入玩法对象。加入对向车、障碍物和 coin，并用固定像素存储 coin、碰撞、分数、高分和重置标记。验证重启游戏后状态如何更新，高分如何保留，碰撞如何触发 reset。
- 第五阶段拆 UI pass。单独绘制标题、分数、高分、提示文字和方向 blur，确认 UI 能读取状态 buffer 并在 splash/game 两种状态下切换。shader app 的 UI 不应和场景渲染耦合过深。
- 第六阶段加入 synthwave 场景风格。逐步加入紫橙色板、网格地形、低地平线、太阳/远山、bloom、桶形畸变、色差和 ACES/tone mapping，整理 synthwave 游戏画面的风格配方。
- 第七阶段做输入/音频回归。测试 keyboard、持久 buffer、状态重置、musicstream fallback 和静音状态，确认玩法主体不依赖外部音乐才能运行。音乐是氛围增强。
- 第八阶段写 capstone 边界。它是 shader app/game capstone，学习目标是 feedback-buffer 状态机、玩法循环、UI、后期和风格整合；授权为 CC BY-NC-SA，完整复用需遵守约束。

## 其他信息

### 可复用技巧

- Buffer A 可作为小型游戏状态内存，配合 keyboard 输入实现开始、移动、碰撞和高分。
- 游戏 shader 应把状态、场景、UI、后期分 pass，避免一个 Image pass 承担所有逻辑。
- 80s/synthwave 风格主要靠低地平线透视、网格地形、强 bloom、紫橙配色和色差后期一起完成。

### 局限

- 依赖键盘、反馈 buffer、三张纹理和 SoundCloud musicstream；静态截图只能验证标题态。
- 源码/metadata 显示 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并包含音乐来源信息，不能简单当成无约束训练素材。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括资源缺口、媒体运行时审计、交互游戏、多 pass 反馈和预览能力缺口；需要区分“音乐缺失”和“shader 资源缺失”。
- Pass / 状态结构：Buffer A 读取 keyboard 和自身历史 buffer，维护 `GS_SPLASH`/`GS_GAME`、左右移动、加速、分数、高分、coin 位置/是否拾取和碰撞重置。Buffer B 读取纹理与状态 buffer，渲染道路、车辆、coin、网格地形、雾和 bloom。Buffer C 读取字体纹理、状态和场景 buffer，输出标题、press space、score/highscore 等 UI。Buffer D 做 barrel distortion、chromatic aberration、ACES 和最终后期。Image 读取 Buffer D，并声明 musicstream 输入。
- 核心算法：这是在 Shadertoy buffer 中实现的小型 endless racer，不只是风格动画。Buffer A 把键盘和游戏状态写成固定像素内存；Buffer B 的 `car`、`carFront`、`carLights`、`drawCoin`、`drawGame3D` 等函数组织 3D 游戏画面；Buffer C 负责字体 UI，Buffer D 负责 retro/synthwave 后期。
- 资源判断：没有模型、视频、volume 或本地 Sound pass；缺口集中在 SoundCloud `musicstream`（`https://soundcloud.com/rombo_rama/lifelike-so-electric`）。纹理和字体通道已作为普通 image/media 资源进入本地资产链路，视觉游戏主体可分析。
- 预览边界：前端静态截图只能看到 splash/title 态；需要 keyboard 事件、持久 buffer 和 musicstream fallback 才能完整体验游戏。音乐缺失不代表爬虫没拉到 shader 源码。
- 知识库用途：适合作为“Shadertoy 内游戏状态机”“keyboard + feedback buffer”“synthwave raymarch racer”“字体 UI + 后期分 pass”的交互案例；复用时注意 CC BY-NC-SA 3.0 和音乐来源。

### 质量审计记录

审计结论：这篇应归入 shader app/game capstone / feedback-buffer state machine / synthwave endless racer。它不是单帧视觉特效，而是在 Shadertoy 多 pass 限制里实现状态、输入、玩法、UI 和后期的完整小游戏。

教学手册中建议把 Common/Buffer 分工画成系统图：Common 定义 `AppState`、`GS_SPLASH/GS_GAME`、分数、高分、coin 和固定像素读写；Buffer A 读取 keyboard 与历史 buffer，推进玩家位置、速度、碰撞、coin 拾取和状态切换；Buffer B 渲染道路、车、coin、网格山、反射、雾和 bloom；Buffer C 画字体 UI 并做方向 blur；Buffer D 做 barrel distortion、chromatic aberration 和 ACES；Image 最后输出，并声明 musicstream。它是学习“shader 作为小应用”的重要案例。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并引用音乐来源。前端静态截图只验证标题态，完整学习需要 keyboard、持久 buffer、状态重置和 musicstream fallback；分类时应标为交互游戏系统，而不是单纯 synthwave 风格图。
