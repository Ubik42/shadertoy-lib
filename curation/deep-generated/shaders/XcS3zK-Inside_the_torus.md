# Inside the torus

```yaml
id: XcS3zK
name: Inside the torus
author: liamegan
source_url: https://www.shadertoy.com/view/XcS3zK
local_folder: assets/love-top-1000/000162-XcS3zK-Inside_the_torus
render_sample: artifacts/render-samples/XcS3zK-Inside_the_torus.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像从扭曲 torus 内部观察一条连续管腔。表面有粉、紫、白的高亮斑纹，局部像液态陶瓷或熔融糖浆，中央和边缘都有强烈的曲面折叠感。

## 代码理解

单 Image pass，标准 raymarch 架构。代码先定义相机、Surface、Model 结构，以及点光、半球光、背光、Fresnel、AO 和软阴影工具。

几何核心在 `model(p)`。空间随时间绕 xz 旋转，再绕 xy 固定旋转并平移。基础距离 `d` 是一个 torus-like 结构：`length(vec2(p.y, length(p.xz)-2.))-1.8+cos(t)*.3`，随后取绝对值，把 torus 壁变成内外对称的厚壳。

表面纹理来自 gyroid 函数 `G(p)=dot(sin(p.yzx),cos(p.zxy))`。`g=G(p.yxz*4.)/4.` 被和基础距离一起放入 `length(vec2(d,g))-.3`，等于用 gyroid 起伏切割/扰动 torus 壁，产生连续的孔洞和花纹。

Raymarch 最多 64 步，交点法线用中心差分。主函数做 2x2 超采样。渲染时背景是浅色到蓝色的径向渐变；命中表面后，根据 normal 和 `surface.colour.r` 的高频余弦混合粉紫和白色，再用漫反射、半球光、背光、Fresnel 和 AO 形成有光泽的抽象内壁。

## 重写简介

一个从 torus 内壁观察的 gyroid raymarch。它把 torus 壳层和 gyroid 场组合成距离函数，再用粉紫材质、Fresnel 和 2x2 超采样得到光滑的抽象管腔。

## 可复用技巧

- `length(vec2(baseDistance, patternField))-radius` 可以把几何外形和程序纹理场融合成真实起伏。
- gyroid 函数很适合给平滑曲面增加连续、无明显格点的有机孔纹。
- 小规模超采样对高对比 raymarch 边缘很有效，代码复杂度低。

## 局限

- torus 内部是抽象建模，没有实体厚度或真实材质参数。
- 软阴影函数存在但当前主体视觉更多依赖直接光和 Fresnel。
