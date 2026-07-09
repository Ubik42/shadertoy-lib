# Flaring

```yaml
id: lsSGzy
name: Flaring
author: nimitz
source_url: https://www.shadertoy.com/view/lsSGzy
local_folder: assets/love-top-1000/000180-lsSGzy-Flaring
render_sample: artifacts/render-samples/lsSGzy-Flaring.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是强烈的绿色/黄色径向 flare，中心发亮，边缘有黑绿过渡和旋涡状噪声射线。画面属于 2D procedural flare / energy vortex，重点是方向性条纹和高对比亮斑。

## 代码理解

单 Image pass。顶部 `TYPE` 宏切换五套参数，控制 brightness、ray brightness、gamma、spot brightness、ray density、curvature、RGB 权重和噪声类型。`noise` 默认从 `iChannel0` 纹理采样，也可以打开 `PROCEDURAL_NOISE` 使用 sin hash。`fbm` 有三种模式：ridged、sin(noise) 和普通 FBM。

`mainImage` 把屏幕坐标居中并按 curvature 缩放，计算半径 `r` 和沿两个固定方向的投影 `x/y`。启用 `YO_DAWG` 时，先用两次 fbm 互相扰动 x/y，相当于 domain warping。最终 `val = fbm(vec2(r + y*ray_density, r + x*ray_density - y))`，经过 `smoothstep`、sqrt、颜色反相、中心 spot 混合和 gamma 后得到 flare。

## 重写简介

一个用 ridged/domain-warped FBM 生成程序化 flare 的 2D shader。它把径向距离和方向投影组合成噪声坐标，通过高 gamma smoothstep 抽出射线结构，再用反相和中心 spot 混合形成明亮能量团。

## 可复用技巧

- flare 不一定需要光线几何，径向坐标加 domain-warped FBM 就能形成射线感。
- 把几套视觉风格写成宏参数，是调 procedural effect 的有效方式。
- ridged noise 更适合高对比裂纹/射线，sin-noise 更适合波纹状条带。
- 最后阶段的反相、clamp 和 pow 决定“发亮”观感，应该和噪声生成分开调。

## 局限

- 默认依赖纹理噪声；缺失纹理时视觉会明显变化。
- 参数都是编译期宏，不能在运行时平滑切换风格。
- 它是屏幕空间 flare，不包含真实光源遮挡、镜头模型或 HDR bloom。

## 二次复查记录

这条应归入“2D 程序 flare / energy field”章节。顶部 `TYPE` 宏不是小细节，而是一套风格预设系统：brightness、ray_brightness、gamma、spot_brightness、ray_density、curvature、RGB 权重和 noise 类型共同决定 flare 的形态。当前默认 TYPE 4 开启 `YO_DAWG`，也就是先用 fbm 互相扭曲 x/y，再把结果送进最终射线噪声。

坐标设计很直接：屏幕中心化后按 `curvature` 缩放，`r` 是径向距离，`x/y` 是归一化方向在两个轴上的投影。最终噪声坐标 `vec2(r + y*ray_density, r + x*ray_density - y)` 把径向距离和方向投影混在一起，生成从中心辐射的条纹。ridged noise、sin-noise 或普通 fBm 则决定射线是裂纹状、波纹状还是柔和云状。

后处理阶段决定“发亮”观感：`smoothstep` 拉出高对比射线，`sqrt` 抬亮暗部，颜色反相和中心 spot 混合制造强光团，最后 `pow` 做整体响应。教学中应把它与真实 lens flare 区分开，它是程序化能量图案，不模拟光阑、遮挡或 HDR bloom。

## 后续复查重点

- 标签建议：procedural flare、ridged noise、domain warp、screen-space energy、macro presets、NC-SA。
- 手册中应分开讲“噪声坐标生成”和“曝光/反相/spot 后处理”。
- 可与 bloom/镜头 flare 后处理对比，说明本条是从零生成图案。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA procedural energy flare / ridged-noise ray pattern / macro-preset visual effect。它是从零生成的 2D 能量图案，不是真实镜头 flare 或 HDR bloom。

教学手册中建议拆成两层：`TYPE` 宏是一组风格预设，控制 brightness、ray_brightness、gamma、spot_brightness、ray_density、curvature、RGB 权重和 noise 类型；默认 TYPE 4 开启 `YO_DAWG`，先用 fBm 互相扰动 x/y，再把 `r`、方向投影和 ray_density 组合成最终噪声坐标。后处理用 `smoothstep` 抽射线，`sqrt` 抬暗部，反相、center spot、clamp 和 `pow` 做出发亮观感。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，默认依赖噪声纹理，`PROCEDURAL_NOISE` 只是备用路径。它没有遮挡、光阑形状、ghost、lens dirt 或物理镜头模型，适合作为能量场/背景素材。
