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
