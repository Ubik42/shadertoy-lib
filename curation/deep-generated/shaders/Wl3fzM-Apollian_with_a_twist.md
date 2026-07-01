# Apollian with a twist

```yaml
id: Wl3fzM
name: Apollian with a twist
author: mrange
source_url: https://www.shadertoy.com/view/Wl3fzM
local_folder: assets/love-top-1000/000225-Wl3fzM-Apollian_with_a_twist
render_sample: artifacts/render-samples/Wl3fzM-Apollian_with_a_twist.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是灰色背景上的彩色发光圆环与分形轨迹。中心有多层同心圆，周围散布粉、蓝、绿、黄的小圆和装饰性刻度，左上还有一条斜向光带。整体像把 Apollonian 分形转成了发光 UI/星图。

## 代码理解

`apollian(vec4 p,s)` 是核心：它在 7 次循环中把四维点折回 `[-1,1]` 区间，再按 `k=s/dot(p,p)` 做反演缩放，最后用 `abs(p.y)/scale` 得到距离。`weird` 把二维屏幕点扩展为 4D，加入时间变化 offset，并在不同平面上旋转，再调用 `apollian`。`df` 只是缩放包装。

`color` 把这个 2D 距离场当作平面上的发光线条来渲染。它设置两个虚拟光源，估算平面交点和影子距离，用 HSV 随半径变化调色，并对距离场边缘做指数 glow。`postProcess` 加 gamma、对比、饱和度和 vignette。

## 重写简介

一个 CC0 的 2D Apollonian 分形发光图。它把屏幕点嵌入 4D 后做重复折叠和反演缩放，得到随时间扭动的 Apollonian 距离场，再用 HSV 调色、虚拟光源和指数 glow 渲染成彩色圆环星图。

## 可复用技巧

- 2D 图案可以嵌入 4D 分形空间，获得更复杂的时间变化。
- 距离场不一定用于表面命中，也可直接作为发光线条和装饰 UI 的基础。
- HSV 以半径驱动，适合圆环/星图类分形。
- 通过虚拟光源和阴影点估算，可以让平面距离场具有立体投影感。

## 局限

- 源码标注 CC0。
- 这是 2D 分形可视化，不是三维 Apollonian raymarch。
- 标题里 Apollian 应视作 Apollonian 相关拼写变体保留。
