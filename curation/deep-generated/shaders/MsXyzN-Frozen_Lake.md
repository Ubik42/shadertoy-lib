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

## 二次复查记录

这条应放进“透明/半透明平面材质：冰、裂纹和反射”章节。几何只是一张 `y=0` 平面，复杂度全部在 `getObjectColor` 内部。它先根据表面点、相机和视线构造折射方向，再沿这个方向调用 `traceCracks1/2/3`，在冰体内部寻找多层 Voronoi crack field。

裂纹层次很细：`mapCracks1/2` 对 `p.xz` 做 triangle/sin 扭曲后取 Voronoi border distance，`traceCracks` 返回裂纹命中深度，随后用 `pow(max(1-depth/gth), HEIGHT_POWER)` 转成发光/发白强度。`gth` 又由低频 3D noise 调制，所以冰层厚度不是均匀常数。

材质合成可以拆成四层：深蓝基底，三组 `noise13(...)*BUBBLES_BRIGHTNESS` 形成气泡，四层 crack depth 混入蓝白裂纹色，最后通过 Fresnel 混入 `getSkyColor(reflect(...), true)` 的山和云反射，再叠雪面 mask。它适合教“平面材质如何通过内部采样显得有厚度”。

## 后续复查重点

- 标签建议：冰材质、Voronoi 裂纹、折射方向采样、Fresnel、雪 mask、天空反射。
- 手册中应画出 `plane hit -> refracted ray -> crack tracing layers -> reflection/snow composite`。
- 可与真实体积冰区分：本条是平面上的视觉模型，重点在材质层。

## 质量审计记录

审计结论：这条应归入“平面材质的体积错觉”，不是水面几何或真实冰体建模。它只求相机射线与 `y=0` 平面的交点，所有厚冰、气泡、裂纹和雪都由 `getObjectColor` 在材质层完成。

教学拆解建议先把冰面视为一个 hit point。`mapCracks1/2` 用扭曲后的 Voronoi border distance 生成裂缝场，`traceCracks1/2/3` 沿折射方向在冰内走少量步数，返回裂缝相对表面的深度。`HEIGHT_POWER`、`CRACKS_THICKNESS`、`CRACKS_ALPHA` 再把深度转成蓝白裂纹强度。

材质合成适合画成流程图：深蓝基础色，三组 `noise13(... )^20` 做气泡，高低频裂纹混色，`getSnowMask` 覆盖局部雪面，最后通过 Fresnel 混入 `getSkyColor(reflect(...), true)` 的山体和云反射。输入噪声纹理主要用于 subpixel jitter，减少细裂纹闪烁。

复用边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并依赖一张噪声纹理。知识库可以详细讲算法，但直接用于项目或重新发布需要保留许可约束。
