# Icosahedron twist

```yaml
id: Mtc3RX
name: Icosahedron twist
author: tdhooper
source_url: https://www.shadertoy.com/view/Mtc3RX
local_folder: assets/love-top-1000/000152-Mtc3RX-Icosahedron_twist
render_sample: artifacts/render-samples/Mtc3RX-Icosahedron_twist.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅色背景中的蓝绿扭曲多面体球。表面围绕多个顶点产生旋涡形扭转，边界光滑，像 icosahedron 被柔性扭成 spidroball。

## 代码理解

单 Image pass。前半部分来自 HG_SDF/GDF 风格多面体距离：`fIcosahedron` 用 10 个方向向量的最大点积构造 icosahedron SDF。`initIcosahedron` 和 `pModIcosahedron` 准备 knighty 风格的 icosahedral folding plane，用来把点折到对称基域。

关键是 `icosahedronAxisDistance(p)` 和 `pTwistIcosahedron`。前者先找离当前方向最近的 icosahedron 顶点，再把点和顶点折进基域，计算从该顶点区域中心到边界的归一化距离。后者把最近顶点方向作为旋转轴，把旋转角设为 `dist * amount`，于是每个顶点附近都会产生局部扭转，区域交界处平滑过渡。

`model` 在每个 4 秒周期里先做少量 wobble 旋转，再用 `sin` 控制扭转强度，最后返回扭曲后的 icosahedron 距离。渲染是标准 raymarch、差分 normal 和材质输出；默认材质是 `norm*0.5+0.5`，所以截图呈现法线色。

## 重写简介

一个“按最近 icosahedron 顶点扭曲空间”的 SDF demo。它先用对称折叠判断每个点属于哪个顶点区域，再围绕该顶点方向旋转空间，最后 raymarch 普通 icosahedron，得到多顶点旋涡球。

## 可复用技巧

- 多面体顶点方向可作为局部 twist 轴，构造比全局扭曲更丰富的形变。
- 折叠到对称基域后计算归一化边界距离，可让不同顶点区域无缝衔接。
- 法线色是调试形变连续性很直观的材质。

## 局限

- 扭曲后的距离不是严格 SDF，raymarch 依赖当前强度较温和。
- 最近顶点判断是为 icosahedron 写死的，换多面体需要重写顶点表。
- 默认材质偏调试风格，想要真实物体还需要完整光照。
