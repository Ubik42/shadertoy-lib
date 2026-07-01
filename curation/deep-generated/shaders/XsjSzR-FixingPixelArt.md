# FixingPixelArt

```yaml
id: XsjSzR
name: FixingPixelArt
author: TimothyLottes
source_url: https://www.shadertoy.com/view/XsjSzR
local_folder: assets/love-top-1000/000209-XsjSzR-FixingPixelArt
render_sample: artifacts/render-samples/XsjSzR-FixingPixelArt.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图分成三个竖向对比区域，内容是同一张像素图的不同显示方式。左侧更接近原始/硬采样，中间有扫描线和平滑，右侧加入 CRT 弯曲、阴影罩和 RGB mask，整体像街机显示器上的像素艺术后处理对照。

## 代码理解

源码直接声明为 public domain CRT styled scan-line shader。它把输入纹理视作较低的模拟分辨率 `res`，先在 sRGB/linear 之间转换，`Fetch` 按 emulated pixel grid 做采样。`Horz3`、`Horz5` 用高斯权重横向混合邻近 texel，`Tri` 再把上中下三条扫描线按 `Scan` 权重合成，实现像素内部平滑和扫描线亮度衰减。

`Warp` 做 CRT 屏幕弯曲，`Mask` 按屏幕位置生成 RGB shadow mask。`mainImage` 把画面分成三栏：左栏显示未处理采样，中栏关闭 shadow mask、调硬 scanline，右栏启用 warp 与 mask。两条竖向 `Bar` 画分隔线，方便直接比较。

## 重写简介

一个公共领域 CRT 像素艺术后处理 shader。它把输入图按低分辨率网格重新采样，用横向高斯、三线扫描线权重、屏幕弯曲和 RGB shadow mask 模拟街机 CRT，并把原图/扫描线/完整 CRT 三种效果并排比较。

## 可复用技巧

- 像素艺术放大不能只做 blur；要把“低分辨率采样网格”和“显示器像素结构”分开模拟。
- CRT 效果核心组件是 scanline 权重、horizontal filter、screen warp、shadow mask。
- 并排对比是后处理教学 shader 的好形式，能直接展示算法带来的视觉差异。

## 局限

- 依赖一张输入像素图；不是生成图像本身。
- public domain 声明降低复用顾虑，但实际项目仍要确认输入图片的授权。
