# Frozen Lake

```yaml
id: MsXyzN
name: Frozen Lake
author: TDM
source_url: https://www.shadertoy.com/view/MsXyzN
local_folder: assets/love-top-1000/000171-MsXyzN-Frozen_Lake
render_sample: artifacts/render-samples/MsXyzN-Frozen_Lake.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个冰封湖面场景，远处有山和蓝天，前景冰面透亮，内部有纵横裂纹和白雪斑。视觉重点是半透明蓝冰、裂缝深度和远处地平线反射。

## 代码理解

Image pass 加 Common，输入一张噪声纹理作为抖动采样。Common 提供 hash、noise、fbm、Voronoi 和 gamma 工具。场景几何本身很简单：主函数构造相机和方向后，只求视线与 `y=0` 平面的交点，所有冰面细节都在 `getObjectColor` 中通过程序化采样模拟。

裂缝由多套 Voronoi border tracing 组成：`mapCracks1/2` 先对 `p.xz` 加 triangle/sin 扭曲，再取 Voronoi 边界距离；`traceCracks1/2/3` 沿折射后的方向在冰内步进，得到不同尺度裂缝的深度。`getObjectColor` 用噪声调全局厚度 `gth`，叠加四层 crack depth、气泡噪声、雪面 mask、Fresnel 反射和 `getSkyColor`。天空函数用 fbm 生成远山轮廓和云，反射版本会加宽山体边缘。

## 重写简介

一个平面冰湖 shader。它不建模真实冰体，而是在湖面交点处沿折射方向采样多层 Voronoi 裂缝、气泡、雪和天空反射，得到透明冰面与深层裂纹的效果。

## 可复用技巧

- 冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。
- 多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。
- 远山和云可以直接写在 sky function 中，再用 Fresnel 混入冰面。
- 采样噪声纹理做 subpixel jitter，能减轻细裂纹闪烁和锯齿。

## 局限

- 没有真实 3D 冰体几何，裂纹深度是 shader 内部的视觉模型。
- 参数较多，裂纹、雪、气泡和反射之间需要一起调。
- 版权为 CC BY-NC-SA，整理知识库时要保留许可信息。
