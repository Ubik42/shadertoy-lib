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

## 二次复查记录

这条应放进“距离场与周期场融合：torus 壳层、gyroid 花纹与内部视角”章节。`model(p)` 先通过时间旋转和平移建立观察空间，再用 `length(vec2(p.y, length(p.xz)-2.))-1.8+cos(t)*.3` 得到 torus-like 壳层距离，随后取绝对值形成内外对称的厚壁结构。

独特技巧是把几何距离和 gyroid 场融合，而不是只把 gyroid 当颜色贴图。`G(p)=dot(sin(p.yzx),cos(p.zxy))` 生成连续三周期场，`g=G(p.yxz*4.)/4.` 与基础距离一起进入 `length(vec2(d,g))-.3`，因此表面纹理会变成真实起伏/切割的几何形态。

渲染上它使用常规 raymarch、中心差分法线、AO、半球光、背光和 Fresnel，并在 `mainImage` 做 2x2 超采样，压住高对比粉紫边缘。手册中可把它作为“把抽象场嵌入基本体”的案例：先有 torus 作为大形，再用 gyroid 赋予连续有机孔纹。

## 后续复查重点

- 标签建议：torus interior、gyroid field、distance-field fusion、Fresnel material、2x2 supersampling、abstract tube。
- 手册中建议解释 `length(vec2(baseDistance, patternField))-r` 这种融合写法。
- 可和纯颜色 gyroid 贴图区分：本条 gyroid 参与几何距离。

## 质量审计记录

审计结论：这是一个 torus 壳层与 gyroid 周期场融合的 SDF 案例，源码没有明确统一许可证。它的独特性在于 gyroid 不是颜色纹理，而是直接参与距离场，形成真实起伏和孔纹。

教学拆解应先讲 torus-like 壳层距离和 `abs(d)` 产生的内外厚壁，再讲 `G(p)` gyroid 场如何与基础距离一起进入 `length(vec2(d,g))-.3`。这个“把图案场升维为几何”的写法非常适合与普通贴图/颜色噪声对照。

质量边界：材质是抽象粉紫高光，不对应真实陶瓷或液体；主体视觉依赖 Fresnel、半球光和 2x2 超采样。手册中应把它作为距离场融合技巧，而不是 torus 基础建模教程。
