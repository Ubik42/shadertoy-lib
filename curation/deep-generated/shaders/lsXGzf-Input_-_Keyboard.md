# Input - Keyboard

```yaml
id: lsXGzf
name: Input - Keyboard
author: iq
source_url: https://www.shadertoy.com/view/lsXGzf
local_folder: assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard
thumbnail: assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_keyboard_input_demo
draft_source: curation/generated/shaders/lsXGzf-Input_-_Keyboard.md
```

## 视觉判断

画面是黑底上四个彩色圆点，对应方向键左、上、右、下。默认状态下圆点较暗；按键当前按下、单次 keypress 和 toggle 状态会分别影响圆盘、外环和内环的亮度。

这是一个输入机制演示，不是视觉特效本身。它在知识库里应该归为 Shadertoy keyboard texture 的最小教学样本。

## 代码理解

单 Image pass 读取 `iChannel0` 的 keyboard texture。源码中明确使用方向键 ASCII/KeyCode：LEFT=37、UP=38、RIGHT=39、DOWN=40。

键盘纹理的行语义按源码注释为：

- 第 0 行：当前按键状态。
- 第 1 行：本帧 keypress。
- 第 2 行：toggle 状态。

`mainImage()` 只做坐标归一化和 12 次 `texelFetch()`：每个方向键分别读取三行状态，再用 `smoothstep()` 画填充圆盘、keypress 外环和 toggle 内环。视觉内容完全由解析圆形 SDF 组合出来，没有外部媒体资产。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:keyboard `/presets/tex00.jpg` | - |

## 重写简介

一个 Shadertoy 键盘输入纹理的最小可视化示例。它展示了如何用 `texelFetch(iChannel0, ivec2(key, row), 0)` 读取当前按下、单次按下和 toggle 三类状态，并把它们映射成稳定的 UI 反馈。

## 可复用技巧

- 用 key code 作为 x 坐标、状态类型作为 y 坐标，可以直接读取键盘纹理。
- 当前状态、keypress 和 toggle 要分开读，适合不同交互语义。
- 对输入状态做可视化时，圆盘/环形 SDF 比贴图更轻量。
- 这个 shader 可作为调试本地 renderer keyboard support 的基准样本。

## 局限

- 静态缩略图只能看到默认状态；没有真实键盘事件时无法验证高亮变化。
- 它只演示方向键，不包含组合键、文本输入或长状态机。
- 本地预览标记为 `visual-only`，主要是因为交互输入需要人工按键抽检。

## 后续复查重点

- 在 Web 查看器里按方向键验证第 0/1/2 行状态是否与 Shadertoy 一致。
- 把本条与 C64 BASIC、pause menu 等 keyboard shader 建立交叉引用。
- 可补一张键盘纹理三行布局示意图，方便人类学习。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsXGzf-Input_-_Keyboard.md`
- Local folder: `assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard`
- Thumbnail: `assets/love-top-1000/000127-lsXGzf-Input_-_Keyboard/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“Shadertoy keyboard texture / 输入状态可视化”这一类。它是本地 renderer 键盘支持的基准样本，因为只要按方向键，四个圆的填充、外环和内环就应该按三种状态变化。

### 源码确认

源码定义方向键 key code：LEFT=37、UP=38、RIGHT=39、DOWN=40。键盘纹理的 x 坐标是 key code，y 行含义是：0 行当前按下状态，1 行 keypress，2 行 toggle。代码使用 `texelFetch(iChannel0, ivec2(KEY, row), 0).x` 精确读取，不依赖插值采样。

视觉部分很简单：每个方向键对应一个圆心，当前状态控制填充圆亮度，keypress 控制外环，toggle 控制内环。所有圆和环都由 `length(uv-center)` 加 `smoothstep` 解析绘制。

### 和相邻案例的区别

它和 `Input - Time` 都是输入教程，但 keyboard 是状态纹理，需要 renderer 提供特殊 channel。它也和普通 UI 按钮不同，因为它不是处理 DOM/key event，而是读取 Shadertoy 约定的 256x3 keyboard texture。

### 学习建议

本地测试时必须人工按键抽检三行语义：长按看 row 0，单次按下看 row 1，切换态看 row 2。这个条目应保留在知识库的运行能力测试集中。

## 质量审计记录

审计结论：这是 Shadertoy keyboard texture 的基础输入教程，应放在 systems.shader-app-game-ui / input uniforms keyboard 节点。它不是视觉特效，而是验证 renderer 是否正确提供 256x3 键盘状态纹理的基准样本。

教学拆解应从纹理语义讲：key code 是 x 坐标，row 0 表示当前按下，row 1 表示本帧 keypress，row 2 表示 toggle；源码用方向键 37/38/39/40 和 `texelFetch(iChannel0, ivec2(KEY,row),0).x` 精确读取状态。画面中的填充圆、外环、内环分别可视化三行状态，因此长按、单击和切换态是否正确一眼可见。

质量边界：静态缩略图只能看到默认暗态，必须人工按键才能验证。手册中应把它和 Time/Mouse 输入教程并列，并保留为本地运行能力测试条目。
