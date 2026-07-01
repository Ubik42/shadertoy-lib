# Flames

```yaml
id: MsXGRf
name: Flames
author: iq
source_url: https://www.shadertoy.com/view/MsXGRf
local_folder: assets/love-top-1000/000230-MsXGRf-Flames
render_sample: artifacts/render-samples/MsXGRf-Flames.png
deep_status: reviewed_visual_and_code_restricted_source
```

## 视觉判断

截图是一个浅蓝背景前的奶油色到橙色火焰/流体漩涡。中心有紫红暗斑和向外喷出的细小热点，整体像被空间反演扭曲后的火焰云团，不是普通竖直火苗。

## 代码理解

`map(p)` 先保存原始位置 `r`，再把空间做反演 `p = -4.0*p/dot(p,p)`，这会把远近和曲率大幅扭曲。接着根据时间、半径和高度对 `p.xz` 做旋转扭曲，并加入 3D noise 位移。主体密度来自多 octave 噪声 `f`，这些噪声沿 y 方向随时间上移，形成火焰上涌的纹理。

密度 `den` 由原始高度和噪声共同决定，颜色先在暖白和暗紫之间按密度混合，再叠加三维条纹和局部热点，底部/低处额外混入红橙色。主循环不是 SDF 命中，而是固定 128 步体积积分，每步读取 `map` 的颜色和 alpha，用前向 alpha compositing 累积，并用 dithering 减轻步进条纹。

## 重写简介

一个空间反演和体积噪声结合的火焰 shader。它把采样空间反演、扭转并用多层上升噪声扰动，再通过固定步长体积积分累积暖白、橙色和暗紫的火焰云纹。

## 可复用技巧

- 空间反演能让普通噪声体积产生强烈漩涡和近大远小的结构。
- 固定步长体积积分配合 alpha early exit，适合这种没有明确表面的火焰。
- 噪声沿一个方向持续平移，可以快速表现火焰/烟雾上涌。
- 颜色同时按密度、高度和条纹热点调制，能避免单调渐变。

## 局限

- 源码明确声明：不能托管、展示、分发、商用或非商用使用，不能 mint NFT，不能用于训练 AI 模型；只能作为教育材料链接 URL、注明归属并使用未修改截图。
- 本地整理只用于理解记录，不应把代码或派生结果纳入可训练/可再分发素材。
- 分类时应标记 restricted source / educational reference only。
