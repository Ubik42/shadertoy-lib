# Liquid Toy

```yaml
id: fljBWc
name: Liquid Toy
author: leon
source_url: https://www.shadertoy.com/view/fljBWc
local_folder: assets/love-top-1000/000449-fljBWc-Liquid_Toy
render_sample: artifacts/render-samples/fljBWc-Liquid_Toy.png
deep_status: reviewed_code_render_limited
```

## 视觉判断

本地截图是黑屏，渲染日志里出现 `texture` 重载相关编译错误，因此这张图不能代表原 shader 效果。根据源码和描述，它应该是一个可交互的液体/油墨高度场玩具，鼠标或自动圆点持续注入“paint”，画面通过高度梯度产生高光、虹彩和背景混合。

## 代码理解

它有 Image、Buffer A 和 Common。Buffer A 是反馈高度场：`fbm` 从 volume/噪声输入取多尺度扰动，当前帧在鼠标位置或自动圆周轨迹上画一个圆，随后根据上一帧灰度高度的梯度推开 UV，再叠加湍流偏移，最后用 temporal fading 让旧痕迹慢慢消失。

Image pass 读取 Buffer A 的灰度，把 `TEX(uv +/- unit)` 差分成法线。然后用背光、specular、rainbow 和 dither 给这个 fake fluid heightmap 上色。Common 只定义纹理采样和 smoothstep 快捷宏。

## 重写简介

一个反馈式假液体高度场。它在 buffer 中保存会衰减的灰度“液体表面”，用鼠标/自动轨迹注入圆形扰动，再用高度梯度和噪声流场推进上一帧；最终把灰度差分成法线，渲染出油膜、液体、颜料一样的高光和彩色边缘。

## 可复用技巧

- 用单通道高度场做 fake liquid，比完整流体模拟更轻。
- 反馈 buffer + 梯度 UV 偏移可以制造扩散和推挤感。
- Image pass 中把灰度转法线，是很多“液体/凝胶/油膜”效果的关键。

## 局限

- 当前本地渲染失败，需要后续修正 WebGL/volume texture 兼容性后复核画面。
- 效果依赖反馈时间，单帧初始状态意义不大。
- 不是物理流体，适合交互玩具和纹理生成。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_limited`；Buffer A 依赖 `volume` 噪声、鼠标/自动轨迹注入和反馈历史，本地编译还触发 `texture` 重载兼容问题。
- Pass / 状态结构：Common 提供 `TEX`/`trace` 宏；Buffer A 用 `fbm` 采样 volume 噪声，注入圆形 paint，并根据上一帧高度梯度推挤 UV；Image 把灰度高度场差分成 normal，再做背光、specular、rainbow tint 和 dither。
- 资源判断：没有外部模型资源；volume 噪声是流场扰动来源，背景纹理用于 dither/细节。
- 当前预览问题：黑屏主要来自本地 WebGL/采样兼容和反馈未稳定，不能说明视觉效果缺失。
- 后续排查动作：先修正 volume texture 与 `texture` overload，再用自动圆周注入跑 120 帧；输出 height、normal、final 三张调试图，作为 fake liquid heightmap 的范例。
