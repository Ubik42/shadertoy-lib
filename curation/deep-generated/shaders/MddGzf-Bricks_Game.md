# Bricks Game

```yaml
id: MddGzf
name: Bricks Game
author: iq
source_url: https://www.shadertoy.com/view/MddGzf
local_folder: assets/love-top-1000/000460-MddGzf-Bricks_Game
render_sample: artifacts/render-samples/MddGzf-Bricks_Game.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个 Arkanoid/打砖块游戏界面：顶部有彩色砖块，底部有挡板和球，左上角有分数。画面有柔和 glow、阴影和细小背景纹理，比普通 UI 绘制更有 shader 质感。

本地截图显示游戏已经初始化，说明 buffer 状态保存和渲染 pass 都正常工作。

## 代码理解

这是典型 Shadertoy multipass 游戏。Buffer A 是 14x14 的“游戏内存”：前几个 texel 保存球位置/速度、挡板位置、分数、状态、最后碰撞信息，后面的 texel 保存每块砖是否存在和被击中时间。Buffer A 读取键盘、鼠标和上一帧状态，完成重置、球运动、碰撞、砖块消除、分数更新。

Image pass 只负责渲染。它从 Buffer A 取状态，用 2D SDF 画边框、砖块、球、挡板、数字和 glow。`doBrick` 根据砖块内存决定透明度、颜色、击中后衰减和中心位置。

## 重写简介

一个完整的 Shadertoy 打砖块游戏。它把游戏逻辑压缩进 14x14 buffer 纹理，用 texel 当寄存器保存球、挡板、分数和砖块状态，再用 2D SDF 和 glow 渲染成可交互的霓虹打砖块界面。

## 可复用技巧

- Shadertoy 没有普通内存，但可以用小尺寸 buffer 纹理当游戏状态寄存器。
- 游戏逻辑和渲染分 pass，可以让 Image pass 保持纯绘制。
- 2D SDF 适合画带圆角、阴影、发光的游戏 UI 元件。

## 局限

- 强依赖键盘/鼠标输入；批量截图只能捕捉初始状态。
- 游戏规则写在 shader 中，调试难度比普通 JS/引擎游戏高。
- 许可证为 CC BY-NC-SA，后续公开复用要注意。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 200 审计、交互游戏、多 pass feedback、keyboard 输入和 musicstream 缺口；需要区分真正影响玩法的输入与声明但未使用的音频槽。
- Pass / 状态结构：Buffer A 是 14x14 游戏内存，第 0 行存 `txBallPosVel`、`txPaddlePos`、`txPoints`、`txState`、`txLastHit`，后续 13x12 区域存砖块可见性和击中时间；它读取上一帧 Buffer A、keyboard 和鼠标，完成 paddle 控制、最多 3 次 sweep collision、墙/挡板/砖块反弹、分数和胜负状态。Image 只读取 Buffer A，用 2D SDF 绘制砖块、球、挡板、边框、数字和碰撞 glow。
- 资源判断：没有模型资源。外部音频流输入声明在 Image ch1，但源码未采样 `iChannel1`；画面和玩法真正依赖的是 Buffer A feedback、keyboard 和鼠标。该 musicstream 更像未参与视觉路径的背景/残留输入，不应阻塞本地视觉预览。
- 当前预览问题：默认截图只能看到初始或自动进行中的局面，不能覆盖键盘/鼠标控制、game over、restart 和 win state。
- 后续排查动作：为预览器增加 scripted paddle/space 输入，导出初始、击砖、game over 三个状态；知识库拆“texel 游戏内存布局”“shader 内 sweep collision”“2D SDF 游戏 UI + glow”三个条目。
