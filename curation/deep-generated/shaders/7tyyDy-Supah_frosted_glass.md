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

## 二次复查记录

这条应归到“2D 合成与 UI 玻璃近似”，不要按真实 frosted glass 光学处理。`Cir` 返回的其实是圆外侧 mask：普通模式用大约一个像素的 smoothstep 做硬边，blur 模式把过渡宽度扩大到 `0.13`，于是同一个圆形距离能同时提供硬裁切和软遮罩。

合成顺序是核心。先用模糊的玻璃圆 `cir2B` 在蓝色底图和灰白玻璃色之间混合，制造被磨砂覆盖的柔化/提亮区域；再用另一个硬圆 `cir1` 覆盖背景；最后用 `clamp(cir1 - cir2, 0, 1)` 恢复被遮挡关系中的蓝色部分。视觉上像玻璃片滑过圆形物体，但底层并没有采样屏幕后面的图像做 blur。

教学上它适合放在 shader UI 章节：很多界面特效只需要 analytic mask、混色和层级关系就能成立，不必一开始做 expensive blur 或折射。它也能帮助读者理解“玻璃感”常由边缘、亮度、遮罩关系共同制造。

## 后续复查重点

- 标签建议：2D UI、frosted glass 近似、圆形 SDF mask、smoothstep 合成、无真实折射。
- 教学中应明确它是合成技巧，不是 cubemap/refraction/blur pipeline。
- 可与真实屏幕空间模糊、液态玻璃、薄膜干涉案例区分。

## 质量审计记录

审计结论：这篇应归入 2D mask compositing / frosted-glass UI approximation / smoothstep circle layering。它不是物理磨砂玻璃，而是用圆形遮罩、软边和混色模拟 UI 玻璃片的观感。

教学手册中建议把 `Cir` 作为核心：它基于 `length(uv)-r` 返回圆形 smoothstep mask，普通模式用 `5./R.y` 做硬边，blur 模式用 `0.13` 做宽软边。主函数先用 `cir2B` 把蓝色底图和灰白玻璃色混合，再用 `cir1` 覆盖背景，最后用 `clamp(cir1-cir2,0,1)` 修复两个圆之间的遮挡层级。这个顺序比公式本身更值得讲。

质量边界：源码未见明确许可证。它没有采样真实背景、没有屏幕空间 blur、没有折射；学习书中应放在 UI 合成/遮罩章节，并和液态玻璃、cubemap 折射、薄膜干涉分开。
