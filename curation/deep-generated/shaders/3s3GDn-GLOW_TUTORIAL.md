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

## 二次复查记录

这个 shader 应放在“辉光与曝光”的入门位置，而且要明确它和 bloom 的差别。这里没有采样邻域、没有多尺度模糊，也没有从场景亮部提取高光；它是在每个像素直接根据到中心点的距离计算一个解析亮度。公式 `pow(radius / dist, intensity)` 的意义很直观：半径调覆盖范围，指数调衰减速度，颜色只是在亮度之后做染色。

它的教学价值在于把 glow 拆成三个最小概念：距离场、衰减曲线、tonemapping。`1.0 / length(pos)` 说明亮度场可以直接从距离反推；`pow` 说明美术感受常常来自曲线；`1.0 - exp(-col)` 说明高亮需要压缩到显示范围。把这三件事讲清楚后，学习者再看 bloom、体积光、镜头眩光时会知道哪些部分是“发光源”，哪些部分是“屏幕扩散”。

独特亮点是它足够小，适合作为前端里的互动教学例子。把 radius、intensity、color 暴露成滑条，画面变化会非常直接。它也适合拿来解释 metaball：多个 glow 源的亮度相加后再阈值化，就能从点光晕过渡到粘连形状。

## 后续复查重点

- 为手册补一个“analytic glow vs bloom”的对照小节。
- 提供带 epsilon 的安全版函数，并加入 radius/intensity 的可调练习。
- 后续和 `lsBfRc` 一起讲，让读者看到解析光晕和 buffer bloom 的工程差异。

## 质量审计记录

审计结论：这是解析式 glow 的最小教学样本，Common pass 只包含 MIT 许可文本。它应作为辉光章节的第一个例子，用来建立“距离场、衰减曲线、曝光压缩”三个基础概念。

教学拆解应从 `pos` 的宽高比修正开始，再讲 `radius / distance` 如何产生中心高亮和外侧衰减，最后讲 `pow` 与指数 tonemap 如何改变观感。这里的 glow 不是从亮部图像扩散出来的 bloom，而是每个像素直接计算到光源的解析亮度。

质量边界：中心点附近需要 epsilon 保护，单点衰减也不能替代真实屏幕后处理。手册中应把它做成交互练习，暴露 radius、intensity、color 三个参数。
