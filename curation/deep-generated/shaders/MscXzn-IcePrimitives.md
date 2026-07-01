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
