# GRIS Pause Menu

```yaml
id: 3dl3RH
name: GRIS Pause Menu
author: glk7
source_url: https://www.shadertoy.com/view/3dl3RH
local_folder: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu
thumbnail: assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_keyboard_pause_menu_restricted
draft_source: curation/generated/shaders/3dl3RH-GRIS_Pause_Menu.md
```

## 视觉判断

画面是黑底白线的 GRIS 风格暂停菜单：多个同心圆、虚线圆、轨道点和十字线组成极简 UI，中心与轨道上的小点缓慢转动。视觉上是游戏菜单/星盘/仪式图形。

原始标签包括：menu, gris。源码标注 CC BY-NC-SA 4.0，并说明视觉基于 GRIS 游戏的 pause menu。

## 代码理解

这是 Buffer A + Image 的键盘交互 UI shader。Buffer A 只使用一个像素保存状态：`fragColor.x` 是平滑后的当前位置，`fragColor.y` 是按键输入累计的目标速度/位置。它读取 keyboard texture 中的 LEFT/RIGHT/UP：左右键改变 `y`，上键把 `y` 清零，`x += (y-x)*iTimeDelta*10` 做平滑追随，最终 clamp 到 [-1,1]。

Image pass 完全用 2D SDF 画 UI。`point()`、`circle()`、`dotted_circle()`、`dotted_line()`、`rings()`、`rings2()` 生成点、圆、虚线圆、虚线线段和多重圆环。大量 `rot(iTime * speed)` 让不同轨道缓慢旋转。核心交互点 `p3` 的角度来自 Buffer A 的 `texelFetch(iChannel0, ivec2(0),0).x * pi * 0.5`，所以左右键会移动某个菜单光点。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard `/presets/tex00.jpg`<br>0:buffer self-feedback | 0:4dXGR8 |

## 重写简介

一个键盘驱动的极简暂停菜单。Buffer A 读取方向键并保存一个平滑状态值；Image pass 用纯 2D SDF 绘制同心圆、虚线圆、轨道点和旋转装饰，其中一个点由键盘状态控制。

## 可复用技巧

- 复杂 UI 装饰可以完全用 SDF point/circle/ring/dotted primitives 构造。
- 交互状态不需要整张 buffer，单个像素即可保存菜单游标。
- `iTimeDelta` 平滑追随能让键盘输入更像 UI 动画，而不是硬跳。
- keyboard texture 的 key code 读取适合做 Shadertoy 内小型交互。

## 局限

- 许可为 CC BY-NC-SA 4.0，且视觉受 GRIS 菜单启发，复用需要谨慎。
- 当前交互只影响一个状态量，不是完整菜单系统。
- 本地预览如果不支持 keyboard texture，只能看到自动旋转的静态 UI。

## 后续复查重点

- 在前端预览能力中明确标注 keyboard 输入。
- 录制左右键/上键的状态变化，补动态图。
- 将 2D SDF UI primitives 抽成“程序化菜单图形”学习片段。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dl3RH-GRIS_Pause_Menu.md`
- Local folder: `assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu`
- Thumbnail: `assets/love-top-1000/000142-3dl3RH-GRIS_Pause_Menu/thumbnail.jpg`

## 二次复查记录

这篇的学习价值在于它把 shader 当成“程序化 UI 动画系统”，而不是风景或材质。Buffer A 只用一个像素保存菜单状态：一个通道是当前平滑值，一个通道是目标/输入值。左右键改变目标，上键清零，当前值用 `iTimeDelta` 缓慢追随目标。这个做法非常小，但它说明 Shadertoy 的反馈 buffer 不一定要存图像，也可以存 UI 状态、时间状态或交互状态。

Image pass 则是一套纯 2D SDF 图形语法。点、圆、虚线圆、虚线线段、多重圆环这些 primitive 被组合成 GRIS 风格的暂停菜单，再用不同角速度的旋转制造星盘般的节奏。核心交互点的角度直接来自 Buffer A，所以视觉上的“菜单游标”与键盘状态有明确连接。

它适合放在教学手册的“程序化界面与图形符号”小节中。读者可以从它学到三件事：第一，UI 图形也可以用距离场组合出来；第二，单像素反馈足够承载简单状态机；第三，平滑追随比直接跳变更接近真实菜单动效。它不是完整菜单框架，但作为 shader UI 原型非常清晰。

## 质量审计记录

审计结论：这是程序化游戏 UI 与 Shadertoy 键盘交互案例，源码标注 CC BY-NC-SA 4.0 且视觉参考 GRIS，需要在教学手册中保留授权和来源边界。它应放在 systems.shader-app-game-ui / 程序界面章节，而不是普通 2D 图案或游戏完整系统。

教学拆解应分成“状态”和“绘制”两层：Buffer A 用单像素 self-feedback 存储菜单状态，keyboard texture 读取左右/上键，`iTimeDelta` 平滑追随目标值；Image pass 用点、圆、虚线圆、虚线段、多重圆环等 2D SDF primitive 组合成星盘式菜单，并把 Buffer A 状态映射到游标角度。这个结构能很好说明 shader buffer 不只存颜色，也能存交互状态。

质量边界：它不是可直接复用的通用菜单框架，本地预览必须支持 keyboard texture 才能体验交互；视觉风格有明确参考来源，重写时应抽象为“圆环轨道式菜单语言”，避免复制原构图。
