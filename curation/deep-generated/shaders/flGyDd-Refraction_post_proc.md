# Refraction + post proc

```yaml
id: flGyDd
name: Refraction + post proc
author: mrange
source_url: https://www.shadertoy.com/view/flGyDd
local_folder: assets/love-top-1000/000166-flGyDd-Refraction_post_proc
render_sample: artifacts/render-samples/flGyDd-Refraction_post_proc.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色地平线前的透明玻璃环/球体组合，主体有清晰折射、反射和后处理光晕。画面不像严格路径追踪，而是实时 SDF 多次反弹加 bloom 的干净 demo。

## 代码理解

三 pass：Buffer A 渲染折射场景，Buffer B 做模糊/bloom，Image 做色调映射。Buffer A 的 `df` 旋转场景并组合 3 个不同朝向的扁 torus 和一个球体，同时写入 `g_mat` 和 `g_beer`，用于材质与 Beer 吸收。

`render` 最多处理 6 次 bounce。它维护 `isInside`，在物体内部把 distance factor 取负，以便继续从内部 marching 到出射面。命中后根据 `1+dot(rd,sn)` 得到 Fresnel 权重，在反射和折射之间切换；内部传播按行进距离用 `exp(-st*g_beer)` 做吸收。未命中时返回带平面 glow 的 skyColor。

Buffer B 的 `dblur` 以旋转步进采样 30 次，结合动画径向 mask 给高亮区域增加模糊 bloom。最终 Image pass 使用 `aces_approx` 和 sRGB 转换输出。

## 重写简介

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

## 可复用技巧

- 折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。
- Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。
- 主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

## 局限

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。
