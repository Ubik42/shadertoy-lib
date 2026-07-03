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
