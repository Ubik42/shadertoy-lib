# fractal pyramid

```yaml
id: tsXBzS
name: fractal pyramid
author: bradjamesgrant
source_url: https://www.shadertoy.com/view/tsXBzS
local_folder: assets/love-top-1000/000668-tsXBzS-fractal_pyramid
render_sample: artifacts/render-samples/tsXBzS-fractal_pyramid.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是紫色背景中的对称发光结构，像由很多小菱形/金字塔碎片围成的拱门。中央有蓝白雾光，边缘碎片强烈发光，整体不是实体表面写实渲染，而是 raymarch 中累积的发光密度。

## 代码理解

单 Image pass，无外部输入，源码非常短。`map` 是核心：在 8 次循环中持续旋转 `p.xz`、`p.xy`，再对 `p.xz` 取绝对值并减去 0.5。这个“旋转 + 折叠 + 平移”的空间折叠会把一个简单距离估计复制成对称的分形碎片。

`rm` 做 64 步 raymarch，但它不是只在命中处着色。每一步都会按 `palette(length(p)*0.1)/(400*d)` 累积颜色，距离越近发光越强；最后 alpha 也来自 `1/(d*100)`。所以截图中的紫蓝光晕是沿射线积分出来的，不是后期 bloom。

## 重写简介

一个短小的分形 raymarch shader。它用重复旋转、绝对值折叠和平移把空间折成对称的金字塔碎片，再沿射线按距离反比累积颜色，得到发光的紫蓝分形拱门。适合学习空间折叠、距离估计和“未命中也累积发光”的体积式分形表现。

## 可复用技巧

- `abs` 折叠空间可以用很少代码制造镜像重复结构。
- 把 raymarch 每步的距离反比累加到颜色里，可以得到自然 glow。
- 调色板用位置长度驱动，能让近似单一结构产生渐变层次。
- 相机绕原点旋转比移动物体更省事，适合抽象分形展示。

## 局限

- 距离估计并不严格，视觉目标是发光形态而不是精确几何。
- 没有材质、阴影、法线或真实表面光照。
- 结构较单一，主要依赖折叠参数和颜色来变化。
