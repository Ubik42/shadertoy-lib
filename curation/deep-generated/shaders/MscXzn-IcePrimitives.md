# IcePrimitives

```yaml
id: MscXzn
name: IcePrimitives
author: Bers
source_url: https://www.shadertoy.com/view/MscXzn
local_folder: assets/love-top-1000/000224-MscXzn-IcePrimitives
render_sample: artifacts/render-samples/MscXzn-IcePrimitives.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个冰材质基元展示台：地面是交叉纹理，场景里有冰球、冰块、圆环、三棱柱、圆柱、挖孔盒子和扭曲环。每个物体都有半透明、粗糙法线和折射，右上还有四个可调 slider UI。

## 代码理解

Image pass 基于 IQ primitives 的 SDF 集合，包含 plane、sphere、box、round box、torus、tri prism、cylinder、torus88 和 twist。`map` 把这些基元 union 成一组冰物体，并用 `ISOVALUE` 调整等值面厚度。Buffer A 只是 slider 管理，四个 slider 分别控制 normal map scale、isosurface thickness、color/debug 和 refraction index。

渲染上，`renderIce` 会在命中外层冰表面后计算 normal map 扰动，分别追踪反射、折射进入冰内部、离开冰体后的环境，并用旅行距离混合内部冰色/消光。`TRACE_translucentDensity` 使用改造后的 sphere tracing 从内部 march 到出口。作者注释明确说内散射和消光是近似，但这个结构非常适合学习任意 SDF 几何的冰/玻璃折射。

## 重写简介

一个可调参数的 SDF 冰材质基元展示。它把多种 raymarched primitives 组合在同一场景里，通过内部 sphere tracing、折射出口追踪、反射、三平面噪声法线和 slider UI 演示半透明冰块的近似渲染。

## 可复用技巧

- 对透明 SDF 物体，命中外表面后还需要向内部继续 march 找出口。
- 折射、反射和内部旅行距离混合，是冰材质可信度的关键。
- slider buffer 很适合材质实验，能直接调 roughness、厚度、色彩和折射率。
- 三平面噪声法线可以让冰表面粗糙而不需要 UV。

## 局限

- 源码标注 Creative Commons Non-commercial (NC) license。
- 作者也说明散射/消光是粗略近似，不是严格物理模型。
- UI slider 状态会影响外观，本地截图只是默认参数。

## 二次复查记录

IcePrimitives 是“透明 SDF 材质实验台”的高价值样本。它不只是摆了一组 IQ primitive，而是围绕冰/玻璃的核心问题组织代码：外表面命中、粗糙法线、反射、折射进入、内部 travel distance、出口方向、环境二次追踪、近似吸收/内散射和可调参数 UI。教学时应放在 transparent SDF material / refraction pipeline。

Buffer A 是四个 slider 的状态管理。左上/右上 UI 不只是装饰，像素 `(0,0)` 会存 `sliderVal`，Image pass 再通过 `iChannel2` 读取并映射到 `ROUGHNESS`、`ISOVALUE`、`ICE_COLOR`、`REFRACTION_IDX`。这说明 Shadertoy 里简单交互参数可以用 feedback buffer 保存，不需要外部 UI 系统。

几何 `map` 使用 plane、sphere、round box、torus、tri prism、cylinder、torus88、box、twisted torus 和 smooth subtract 组合成展示台，最后 `outData.d = dist - ISOVALUE`。`ISOVALUE` 实际控制等值面厚度/膨胀程度。`sphereTracing` 加了 `bInternal` 参数，内部追踪时把距离符号翻转：外部找进入点，内部找离开点，这是理解透明 SDF 的关键。

`renderIce` 先用三平面噪声 `normalMap` 扰动外表面法线，再算 `refract(dir, normal, 1./REFRACTION_IDX)` 和 `reflect(dir, normal)`。反射只走 `TRACE_reflexion/TRACE_cheap` 到地面或天空；折射会调用 `TRACE_translucentDensity` 在冰体内部 march 到出口，再用出口法线计算二次折射方向，如果发生近似全反射就退回 `reflect`。之后 `TRACE_cheap` 追出射方向看到的地面/天空。

材质合成不是严格物理，但结构完整：内部颜色由 `ICE_COLOR` 在白、灰、蓝、绿、红之间切换，旅行距离 `fTrav` 同时增加雾化和消光感，反射 alpha 使用近似 Fresnel `0.5*(1-abs(dot(dir,n)))`。源码标注 Creative Commons Non-commercial，且作者明确承认内散射/消光是近似；教学书应把它作为透明材质结构教材，而不是物理正确冰模拟。

## 后续复查重点

- 教学书中与 Ray Marching Experiment n°35、Frozen Barrens 的冰材质对照，建立“表面折射、内部出口追踪、场景级冰雪”的层级。
- 可补透明 SDF 的数据流图：outer hit -> refract -> internal trace -> exit normal -> environment trace。
- 前端标签建议补 transparent-sdf-material、internal-sphere-tracing、ice-primitives、slider-buffer-ui、noncommercial-license。

## 质量审计记录

审计结论：这篇应归入 transparent SDF material lab / internal sphere tracing / slider-buffer UI。它不是单纯 primitive 集合，而是透明冰材质的结构化实验台。

教学手册中建议用管线图讲：Buffer A 把四个 slider 的值保存在反馈像素中；Image 读取 `iChannel2` 并映射为 `ROUGHNESS`、`ISOVALUE`、`ICE_COLOR`、`REFRACTION_IDX`；外部 `sphereTracing(..., false)` 命中冰表面后，`renderIce` 加 triplanar normal map，计算反射和折射进入方向；`TRACE_translucentDensity` 用 `sphereTracing(..., true)` 翻转距离符号从内部追到出口，再用出口法线决定二次折射/全反射，最后混合地面/天空、内部旅行距离和近似 Fresnel。它是透明 SDF 学习路线中很好的参考点。

质量边界：源码为 Creative Commons Non-commercial (NC) license，作者也说明内散射和消光只是近似。前端应保留 slider 交互提示，默认样张不能代表所有材质参数。
