# GLOW TUTORIAL

```yaml
id: 3s3GDn
name: GLOW TUTORIAL
author: alro
source_url: https://www.shadertoy.com/view/3s3GDn
local_folder: assets/love-top-1000/000154-3s3GDn-GLOW_TUTORIAL
render_sample: artifacts/render-samples/3s3GDn-GLOW_TUTORIAL.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是棕色背景中央的单个暖色发光点。中心接近白色，向外快速衰减成橙色 halo，再平滑融入背景。

## 代码理解

这个 shader 是单点 2D glow 教程。Image pass 先把屏幕坐标归一化到中心，并按宽高比修正 y 方向，得到 `pos`。核心亮度来自 `1.0 / length(pos)`，也就是离发光源越近越亮、外侧逐渐衰减的双曲线。

后面两个参数实际就是半径和强度：半径通过把距离倒数乘 `0.1` 控制整体范围；强度通过 `pow(dist, 0.8)` 改变衰减曲线。代码注释里给出的通用函数等价于 `pow(radius / dist, intensity)`。最终把亮度乘以橙色，再用 `1.0 - exp(-col)` 做简单 tonemapping，避免中心无限曝白。

Common pass 只保留 MIT 许可文本，没有参与渲染逻辑。

## 重写简介

一个极简 glow 教学 shader。它把点光源亮度写成 `radius / distance` 的幂函数，再乘颜色并做指数 tonemap，用最少代码展示半径、强度和颜色如何控制 2D 辉光。

## 可复用技巧

- `pow(radius / distance, intensity)` 是快速做 UI 光点、法术光晕、metaball 预览的基础形状。
- 先按屏幕宽高比修正坐标，圆形 glow 才不会被拉伸。
- 指数 tonemap 能自然压住中心高亮，比直接 clamp 更柔和。

## 局限

- 这是解析单点 glow，不是基于亮部提取的屏幕后处理 bloom。
- 中心距离为 0 附近依赖浮点极值和 tonemap 压制，生产代码通常会加 epsilon。
- 只有一层颜色和一层衰减，复杂光效还需要噪声、遮挡或多源叠加。
