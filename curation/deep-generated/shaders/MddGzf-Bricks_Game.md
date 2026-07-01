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

