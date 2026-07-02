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
