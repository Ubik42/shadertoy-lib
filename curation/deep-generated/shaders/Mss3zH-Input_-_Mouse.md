# Input - Mouse

```yaml
id: Mss3zH
name: Input - Mouse
author: iq
source_url: https://www.shadertoy.com/view/Mss3zH
local_folder: assets/love-top-1000/000129-Mss3zH-Input_-_Mouse
thumbnail: assets/love-top-1000/000129-Mss3zH-Input_-_Mouse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_input_mouse_events_restricted_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图几乎是黑屏，左下角只有一部分蓝色圆点。这不是预览失败，而是这个 shader 需要鼠标交互。默认没有点击/拖拽时，画面只显示当前记录到的少量鼠标状态；按下和拖动后才会出现红点、蓝点、白色圆和黄色连线。

这个 shader 是 ShaderToy `iMouse` 语义教程，原草稿把它归为音频响应是错误的。它的价值不在静态画面，而在解释 `iMouse.xy`、`iMouse.zw` 的含义，以及 `z/w` 的符号如何表示按钮状态。

它适合放在“输入 uniform / 交互基础”章节。前端预览如果没有模拟鼠标输入，只看缩略图会误以为没内容，因此知识库里必须显式标注“需要交互才完整”。

## 代码理解

源码注释直接说明了 Shadertoy 鼠标输入：

- `mouse.xy`：最后一次按住按钮期间的鼠标位置。
- `abs(mouse.zw)`：最后一次点击时的鼠标位置。
- `sign(mouse.z)`：按钮是否处于按下状态。
- `sign(mouse.w)`：按钮是否发生点击。

主函数把像素坐标和 `iMouse` 都除以 `iResolution.x`，保持同一坐标空间：

```glsl
vec2 p = fragCoord / iResolution.x;
vec4 m = iMouse / iResolution.x;
```

`distanceToSegment(a,b,p)` 是点到线段距离，用来画拖拽线段。当 `m.z > 0.0` 时，表示左键按住，代码会在 `m.xy` 和 `abs(m.zw)` 之间画黄色线：

```glsl
d = distanceToSegment(m.xy, abs(m.zw), p);
col = mix(col, yellow, 1.0-smoothstep(.004,.008,d));
```

当 `m.w > 0.0` 时，表示发生点击，代码会在屏幕中心画白色大圆。最后无论状态如何，它都会画两个小点：

- 红点：`m.xy`，当前/最后按住位置。
- 蓝点：`abs(m.zw)`，最后点击位置。

使用 `abs(m.zw)` 是因为 Shadertoy 会用 `z/w` 的符号传递状态，位置本身取绝对值后才是坐标。

## 重写简介

一个最小 Shadertoy 鼠标输入语义教程。它把 `iMouse` 归一化到屏幕坐标，用红点显示 `iMouse.xy` 的按住位置，用蓝点显示 `abs(iMouse.zw)` 的点击位置；鼠标按住时，在这两个点之间绘制黄色线段；发生点击时，在中心显示白色圆。它清楚展示了 `iMouse` 的坐标和状态位如何组合使用。

在学习地图里，它应该作为交互 shader 的基础入口。任何拖拽相机、绘图、参数调节、按钮点击或鼠标引力效果，都要先理解这四个分量。

## 教学拆解

建议按四步读：

1. 先读源码注释里的 `iMouse` 语义，这是最重要的信息。
2. 再读归一化坐标。`fragCoord` 和 `iMouse` 必须在同一坐标系比较。
3. 再读 `m.z > 0` 和 `m.w > 0`。一个表示按住，一个表示点击。
4. 最后读红点、蓝点和黄线。它们把抽象输入状态可视化。

练习时可以把蓝点改成拖拽起点，把红点改成当前点，再用黄线控制一个参数范围；也可以把 `m.z` 的判断用于相机暂停/恢复。

## 可复用技巧

- `abs(iMouse.zw)` 才是点击位置，符号位承载状态。
- 交互调试时，把输入点直接画出来比盲调参数可靠。
- 点到线段距离函数可复用到拖拽轨迹、选择框和手势可视化。
- 自动预览如果没有鼠标事件，应标注为交互依赖，避免误判黑屏。

## 局限

- 作者源码声明为教育用途限制，不适合作为自由复用代码直接搬运。
- 只演示左键鼠标语义，不覆盖多点触控、键盘或滚轮。
- 默认静态缩略图信息很少，必须结合源码或交互预览学习。
