# Supah frosted glass

```yaml
id: 7tyyDy
name: Supah frosted glass
author: supah
source_url: https://www.shadertoy.com/view/7tyyDy
local_folder: assets/love-top-1000/000211-7tyyDy-Supah_frosted_glass
render_sample: artifacts/render-samples/7tyyDy-Supah_frosted_glass.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是极简 frosted glass 演示：浅灰背景上有两个移动圆形，一个蓝色圆，一个灰白半透明圆。两者重叠处出现被柔化、提亮的玻璃感，重点是遮罩、边缘和重叠关系，不是复杂折射。

## 代码理解

源码非常短。`Cir` 根据圆心距离返回圆形 mask，当 `blur=true` 时扩大 smoothstep 的过渡范围，形成模糊边缘。主函数用正弦时间偏移让两个圆相对运动，定义背景灰、蓝色圆和灰白玻璃色三组颜色。合成顺序是先用模糊圆 mask 把蓝色区域混到玻璃色，再用另一个圆覆盖背景，最后用两个圆 mask 的差值恢复被遮挡的蓝色部分。

它并没有采样背后图像做真实 blur/refraction，而是用 analytic mask 和颜色混合模拟“磨砂玻璃在纯色图形上滑过”的视觉要点。这个条目适合归到 2D masking/compositing 教学。

## 重写简介

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

## 可复用技巧

- 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。
- 同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。
- 这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

## 局限

- 没有真实背景采样、折射或多次模糊；只适合作为视觉近似。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
