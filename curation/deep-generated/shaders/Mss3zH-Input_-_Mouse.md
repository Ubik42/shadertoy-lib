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

## 二次复查记录

这个条目应作为交互 shader 的第一页。它几乎没有视觉复杂度，但它解释了 Shadertoy 交互的基础协议：`iMouse.xy` 是按住期间的位置，`abs(iMouse.zw)` 是点击位置，`z/w` 的符号表示状态。后续任何鼠标相机、拖拽绘制、吸引力场、UI 控件都依赖这条规则。

教学手册里要明确它的静态预览天然“不好看”。黑屏和少量点不是失败，而是因为输入状态没有被触发。前端查看器如果支持交互，应把它作为测试用例：点击、按住、拖动后，红点、蓝点、黄线和白圆应该分别变化。

它还适合讲调试习惯。交互 shader 开发时，先把输入状态直接可视化，比把鼠标值偷偷接进复杂参数可靠得多。这个条目可以和后续 feedback 鼠标拖拽、orbit camera、绘画 buffer 放在一起，作为“先看输入，再做效果”的规范样例。

## 质量审计记录

审计结论：这是 Shadertoy `iMouse` 语义的基础输入教程，应放在 systems.shader-app-game-ui / input uniforms mouse 节点。它的静态缩略图黑屏不代表失败，因为完整信息依赖点击、按住和拖拽事件。

教学拆解应直接围绕四个分量：`iMouse.xy` 是按住期间的当前位置，`abs(iMouse.zw)` 是最后点击位置，`sign(z)` 表示按钮是否按下，`sign(w)` 表示点击状态。代码把 `fragCoord` 与 `iMouse` 归一化到同一坐标系，按 `m.z>0` 绘制拖拽黄线，按 `m.w>0` 绘制中心白圆，同时用红点和蓝点分别显示当前位置与点击位置。点到线段距离函数也是后续拖拽轨迹、选择框、手势可视化的基础。

质量边界：作者源码为教育用途限制，只覆盖基础鼠标左键语义。手册中应把它设为交互 viewer 的测试用例，要求预览能模拟点击、按住和拖动。
