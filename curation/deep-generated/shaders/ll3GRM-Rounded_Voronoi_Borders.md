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
