# Abstract Glassy Field

```yaml
id: 4ttGDH
name: Abstract Glassy Field
author: Shane
source_url: https://www.shadertoy.com/view/4ttGDH
local_folder: assets/love-top-1000/000357-4ttGDH-Abstract_Glassy_Field
render_sample: artifacts/render-samples/4ttGDH-Abstract_Glassy_Field.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红紫色的玻璃状有机隧道。近处有大块半透明紫色团块，远处是红橙热熔背景，边缘带强烈蓝白高光，整体像在发热液体玻璃结构中穿行。

## 代码理解

单 Image pass。`camPath` 生成随 z 前进的弯曲相机路径，`map` 把空间点相对路径平移后，使用 `cos` 和 `sin` 的三维组合变形，再取长度形成“球化”的 blob 距离场。作者也在注释里说明这是廉价的假场，不是真实材料模型。

`trace` 是基础 raymarch，同时在接近表面时积累 `accum` 作为 glow。命中后通过法线、AO、阴影、环境贴图和反射/折射近似生成玻璃质感；`envMap` 从纹理三平面采样做伪环境映射。相机沿路径前进，光源跟随相机前方，镜头还有轻微畸变。

## 重写简介

一个发热玻璃 blob 通道。它用路径引导的三维正弦场构造有机团块，用 raymarch 命中表面并在接近表面时累积 glow，再以伪环境映射、反射折射、高光和红紫配色做出热熔玻璃般的抽象空间。

## 可复用技巧

- 三维正弦场取长度可以快速生成连续 blob 结构。
- raymarch 中的接近度累积能廉价模拟内部发光。
- 相机路径与距离场共用同一 `camPath`，能避免穿模并引导镜头穿过结构。

## 局限

- 玻璃和折射是视觉近似，不是物理光线多次折射。
- 形体语义抽象，不能拆成明确对象。
- 高度依赖纹理环境映射和强后处理，换输入纹理会明显改变质感。

## 二次复查记录

这篇应放在“视觉近似材质 / 假玻璃与内部发光”的学习节点。它最有价值的地方不是物理正确，而是作者很清楚地把廉价手段组合成了玻璃观感：形体是便宜的正弦场，透明感来自反射/折射方向查环境纹理，热感来自 raymarch 接近表面的累积 glow，细节来自三平面纹理 bump。教学时要明确它是一套“看起来像玻璃”的工程技巧，而不是可迁移到精确折射的光学模型。

`camPath(t)` 同时控制相机和场景中心线，`map(p)` 先把 `p.xy` 减去当前 z 位置的路径偏移，再用 `cos(mod(... + sin(...)))` 生成三维周期场，最后取 `length(p)` 得到球化 blob。这样镜头沿路径前进时，物体也围绕路径分布，减少穿模和空洞。`trace()` 做 128 步 sphere tracing，但在距离表面 `abs(h)<.35` 时把接近度加到全局 `accum`，这不是体积积分，却能把“射线穿过很多近表面区域”转成发热感。

表面阶段的假玻璃链路很完整：`db()` 用四次三平面查纹理做 bump normal，`cao()` 和 `sha()` 提供接触遮蔽和软阴影，`envMap()` 再用反射/折射方向去查同一类三平面环境纹理。`refCol = mix(refr, refl, pow(fr,5.))` 用 Fresnel 近似控制边缘反射，`col = mix(col.xzy, col, di*.85+.15)` 则用漫反射强度做轻微变色，暗示 Beer-Lambert 吸收但没有真实路径长度。最后 `accum` 被映射成橙红 glow 乘回表面，形成“内部充满热液体”的印象。

它的独特亮点是非常诚实的“低预算伪科学”组合：没有二次折射 raymarch，没有内部散射，没有透明排序，但每个视觉线索都服务同一个目标。学习者可以从它抽出三件可复用东西：路径引导的抽象距离场、近表面累积 glow、反射/折射向量查环境纹理的假玻璃材质。与真正 path traced glass 对照时，它能说明为什么游戏/实时 shader 经常先做可信近似，而不是一开始追物理完整。
