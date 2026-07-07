# Starship_reentry

```yaml
id: XX3fDH
name: Starship_reentry
author: negentrope
source_url: https://www.shadertoy.com/view/XX3fDH
local_folder: assets/love-top-1000/000126-XX3fDH-Starship_reentry
thumbnail: assets/love-top-1000/000126-XX3fDH-Starship_reentry/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_screen_space_reentry_streaks_deep
draft_source: curation/generated/shaders/XX3fDH-Starship_reentry.md
```

## 视觉判断

画面是深色背景上的再入/流星光轨：大量橙色和白色亮线沿同一斜向掠过，尾部有烟雾状模糊和相机震动感。它看起来像太空飞船再入大气或高速碎片雨，但代码并没有构建飞船、地球或大气模型，而是在屏幕空间合成高速光迹。

这个案例适合学习“纯 2D/屏幕空间如何制造速度、热量和运动镜头感”。它不是物理模拟，而是一个很短的程序化 VFX 构图。

原始标签包括：noise, distortion, experimental。

原始描述线索：Starship reentry with a bit of camera instability。

## 代码理解

这是 single image pass，无外部媒体依赖。核心不是 raymarch 或 SDF，而是屏幕空间坐标变换、fbm 扰动和多条奇异亮度函数叠加。

- GLSL 行数：62
- GLSL 字节数：1820
- 主要函数名：`rand`, `noise`, `fbm`, `mainImage`
- 关键技术：屏幕空间构图、fbm、循环生成多条光轨、相机 shake、指数亮度、tanh tone mapping

### 坐标先被拉成斜向运动空间

主函数一开始生成 `shake`，用 sin/cos 给屏幕坐标加上很小的时间抖动。随后把归一化屏幕坐标乘以一个 2x2 矩阵，把画面拉伸并旋转成斜向空间。缩略图里所有光轨统一向右下/左上方向延伸，就是这个坐标空间决定的。

这种做法很适合速度线：不需要每条线真的有位置和速度，只要把坐标系变成“沿运动方向拉长”，后面的距离函数自然会形成斜向拖尾。

### fbm 控制烟雾和拖尾密度

`rand` 和 `noise` 是普通 2D value noise，`fbm` 叠加 5 个 octave，并用旋转矩阵减少轴向重复。主函数里 `f = 3.0 + fbm(p + vec2(iTime * 7.0, 0.0))` 会随时间快速横向漂移，参与后面的分母形变。

另一个 `tailNoise` 会对每条光轨的贡献做扰动，并且随着循环编号增大逐渐变弱。这样光迹不是完全干净的几何线，而带有热烟、湍流和不稳定曝光感。

### 50 条光轨如何叠加

循环从 1 到 50，每次用循环编号 `i` 和时间构造一个局部坐标 `v`。`cos(i*i + ...)` 让每条光轨的位置和相位都不同，`sin/cos` 的微小时间项又让它们有轻微漂移。

每条光轨的亮度大致来自“颜色系数 / 距离”。当 `v` 接近某条轨迹中心时，分母变小，贡献变亮；当离开中心时快速衰减。颜色使用循环编号生成，有的偏橙，有的偏白，所以画面会有冷热混合的再入火光。

`thinnessFactor` 随 `i` 增大而增加，让后面的轨迹更细更清楚，前面的轨迹更像模糊底色。所有贡献累加后，形成一片光雨。

### Tone mapping

最后用 `tanh(pow(o / 1e2, 1.5))` 压缩高亮。这个步骤很关键：前面故意把亮度累加到很高，最后用 tanh 把它变成类似曝光饱和的白芯和橙色晕圈。如果没有这一步，画面会要么过曝一片，要么光轨不够亮。

## 重写简介

Starship_reentry 是一个屏幕空间高速光轨 shader。它没有真实飞船和大气，而是把屏幕坐标拉成斜向运动空间，再用 50 次循环叠加受 fbm 扰动的亮度奇异点，最后通过 tanh 压缩得到再入火光的白芯、橙色尾焰和烟雾拖影。它适合作为“少量代码做强烈 VFX 运动感”的案例。

## 教学拆解

1. 先把屏幕坐标旋转和拉伸到运动方向。
2. 加入很小的相机 shake，让画面有高速拍摄感。
3. 用 fbm 做背景烟雾和尾部不稳定性。
4. 循环生成多条轨迹，每条轨迹用距离反比制造亮线。
5. 用循环编号控制颜色、相位和粗细，形成一组有差异的碎片。
6. 最后用 tone mapping 把高动态亮度压成可看的火光。

## 可复用技巧

- 很多高速 VFX 可以先在 2D 屏幕空间解决，不必立即建 3D 场景。
- 坐标矩阵能决定整张图的运动方向和视觉节奏。
- “距离反比 + 高亮压缩”是制作发光线、流星、能量束的常用套路。
- fbm 不一定只做纹理，也可以调制亮度分布和尾迹稳定性。
- 相机 shake 很小也有效，过大反而会破坏可读性。

## 局限

- 这是风格化光轨，不是再入物理模拟；没有热流、气动、遮挡或真实深度。
- 所有光迹都在屏幕空间叠加，缺少三维遮挡和透视层次。
- 轨迹数量固定为 50，复杂度和视觉密度绑定，缺少可控粒子系统结构。
- 如果要生成可导演的飞船镜头，需要额外加入主体形体、相机路径和深度排序。
