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

## 二次复查记录

这篇应放在“多面体 SDF 与局部空间形变”的学习单元。它不是简单对整个物体做全局 twist，而是先判断当前点属于 icosahedron 的哪个顶点区域，再围绕最近顶点方向做局部旋转。这样每个顶点附近都有自己的旋涡，区域交界又通过对称折叠和归一化距离保持连续。

核心拆法是三层：第一层 `fIcosahedron` 用多组法向点积最大值构造基础 icosahedron；第二层 `pModIcosahedron` 把点折回对称基域，用更少的逻辑处理所有顶点；第三层 `pTwistIcosahedron` 用 `icosahedronAxisDistance` 得到最近顶点方向和离区域边界的距离，再把这个距离映射为 twist 强度。学习它时应把“多面体的对称性”放在“扭曲公式”之前。

它的独特亮点是提供了一个比常见 `pTwist(p.y)` 更结构化的形变模板：形变轴来自几何自身，而不是世界坐标。这个思路可以推广到其他对称体、晶体、宝石或程序角色的局部变形，但前提是能定义稳定的区域归属和边界距离。

## 后续复查重点

- 补图说明 icosahedron 顶点区域、折叠基域、局部 twist 轴的关系。
- 对比全局 twist、按高度 twist、按最近顶点 twist 三种形变。
- 标注扭曲后距离不再严格保守，raymarch 步长需要留安全余量。

## 质量审计记录

审计结论：这是多面体对称域与局部 twist 形变案例，源码没有明确统一许可证。它适合放在空间变形进阶章节，用来说明形变轴可以来自几何自身，而不是固定世界坐标。

教学拆解应分三层：`fIcosahedron` 构造基础多面体距离，`pModIcosahedron` 利用对称折叠把点映射到基域，`pTwistIcosahedron` 判断最近顶点方向并按到区域边界的距离调制旋转角。这样才能解释为什么每个顶点都有独立旋涡而区域交界仍然连续。

质量边界：扭曲后的距离不严格保守，最近顶点逻辑绑定 icosahedron，默认法线色更偏调试。手册中应把它与全局 twist、按高度 twist 做同屏对照。
