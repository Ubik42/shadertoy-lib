# Rounded Voronoi Borders

```yaml
id: ll3GRM
name: Rounded Voronoi Borders
author: Shane
source_url: https://www.shadertoy.com/view/ll3GRM
local_folder: assets/love-top-1000/000163-ll3GRM-Rounded_Voronoi_Borders
render_sample: artifacts/render-samples/ll3GRM-Rounded_Voronoi_Borders.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红橙色的圆润 Voronoi 边界图案。单元边缘像发光的熔岩沟槽，内部有细碎斑点和暗部纹理，整体比普通直线 Voronoi 更柔和。

## 代码理解

单 Image pass。核心来自 Fabrice Neyret 的 rounded Voronoi 公式。`hash22` 为每个网格 cell 生成随时间摆动的特征点，`Voronoi(p)` 扫描 3x3 邻域，记录最近、第二近和第三近距离。

普通 Voronoi 常用 `d.y-d.x` 表示边界距离，这里在开方后使用 `min(2/(1/max(d.y-d.x,.001)+1/max(d.z-d.x,.001)),1)`。它把第二、第三近点的距离差一起纳入，得到更圆润、更均匀的 cell 交界。

`hMap(uv)` 先计算 `h=Voronoi(uv*6)`，再用 `fwidth(h)` 做屏幕空间抗锯齿。`smoothstep` 将边界提成高度 `c`，并在内侧再叠一层较宽的暗边，让边界像有厚度的凹凸结构。

主函数让 uv 随时间平移，取邻近采样 `c2` 与当前 `c` 的差值构造 bump 强度。颜色以暗红为底，通过 `uv*16` 和 `uv*48` 的细尺度 Voronoi 叠加 flecks，再用边界高度加亮橙黄区域，局部蓝色项模拟 bump 高光。最后用 sqrt 做近似 gamma。

## 重写简介

一个圆角 Voronoi 边界材质。它用最近三点距离差生成平滑 cell 交界，再叠加 fwidth 抗锯齿、邻近采样 bump 和多尺度 Voronoi 颗粒。

## 可复用技巧

- 只看第一、第二近点会得到锐利 Voronoi，加入第三近点能让交界更圆润。
- `fwidth` 可以让程序化边界在不同分辨率下保持稳定宽度。
- 对高度场做一个偏移采样差分，就能快速得到可控的 bump 高光。

## 局限

- 这是屏幕空间 2D 材质，没有真实法线场或体积厚度。
- 动画点位是装饰性运动，不遵循物理流动或生长规律。

## 二次复查记录

这条应放进“程序化细胞材质：Voronoi 边界、圆角公式与屏幕空间 AA”章节。它从普通 3x3 邻域 Voronoi 出发，但不只使用最近点和第二近点，而是把第二近、第三近到最近点的距离差一起纳入公式，得到更圆润、厚度更均匀的边界。

`hMap` 把圆角 Voronoi 值转成可着色的高度：先用 `fwidth(h)` 做屏幕空间抗锯齿，再用两层 `smoothstep` 把边界提亮并在内侧压出暗边。主函数再取 `hMap(uv)` 与 `hMap(uv+.004)` 的差值当作简化 bump，让 2D 图案具有熔岩沟槽般的高低感。

教学上它适合说明“程序材质的形状、抗锯齿、bump 和颜色颗粒要一起设计”。`Voronoi(uv*16)` 与 `Voronoi(uv*48)` 提供内部 flecks，边界高度负责橙黄高光，最终 `sqrt` 做近似 gamma。它不是几何厚度，而是屏幕空间材质层叠。

## 后续复查重点

- 标签建议：rounded Voronoi、cellular material、fwidth antialias、height map、bump highlight、lava border。
- 手册中建议对比普通 `d2-d1` Voronoi 和三距离圆角公式。
- 可把 `hMap` 作为独立可复用函数写入程序材质章节。

## 质量审计记录

审计结论：这是一个程序化细胞材质教学案例，源码明确引用 Fabrice Neyret 的 rounded Voronoi 公式，但没有统一 license 声明。它的价值是把 Voronoi 形状公式、屏幕空间 AA、伪高度和颜色颗粒整合成完整材质。

教学拆解应先对比普通 `d2-d1` 边界与第二/第三近距离共同参与的圆角公式，再讲 `hMap` 如何用 `fwidth` 稳定边界宽度，并通过两层 `smoothstep` 做凸起和内侧暗边。最后讲偏移采样差分如何把高度图转成简易 bump 高光。

质量边界：它是 2D 屏幕空间材质，没有真实厚度或物理流动。手册中应把 `hMap` 单独抽出来讲，帮助读者复用到 lava、细胞膜、科幻面板等材质上。
