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

## 教学拆解建议

- 补图说明 icosahedron 顶点区域、折叠基域、局部 twist 轴的关系。
- 对比全局 twist、按高度 twist、按最近顶点 twist 三种形变。
- 标注扭曲后距离不再严格保守，raymarch 步长需要留安全余量。

## 学习地图定位

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：教程样本。

学习说明：

一个“按最近 icosahedron 顶点扭曲空间”的 SDF demo。它先用对称折叠判断每个点属于哪个顶点区域，再围绕该顶点方向旋转空间，最后 raymarch 普通 icosahedron，得到多顶点旋涡球。

学习要点：
- 这篇的关键不是普通 twist，而是“形变轴来自多面体自身的顶点方向”，每个顶点区域都有独立旋涡。
- `fIcosahedron` 用多组法向最大点积构造基础多面体，先理解这个 SDF，再读后面的局部形变。
- `pModIcosahedron` 把点折到对称基域，减少重复逻辑，并让最近顶点区域的判断更稳定。
- `icosahedronAxisDistance` 同时给出最近顶点方向和到区域边界的归一化距离，这个距离负责让扭转在区域交界处平滑衔接。
- 扭曲后距离不再严格保守，法线色能快速暴露不连续、折叠错误和 raymarch 步长过大的问题。

练习方向：
- 第一阶段实现普通 icosahedron SDF，并同时输出距离灰度、法线色、边界线和命中步数。先把未扭曲多面体跑稳，后面的 twist 问题才不会和基础距离错误混在一起。
- 第二阶段拆对称折叠。实现 `pModIcosahedron` 后显示折叠前位置、折叠后位置、基域边界、反射次数和最近面/顶点区域，确认点被归约到正确的基本域。
- 第三阶段把最近顶点或最近对称方向可视化成离散色块，并输出到区域边界的归一化距离。这个调试图能直接暴露接缝跳变，也能解释为什么局部 twist 需要依赖区域划分。
- 第四阶段做三种 twist 对照：全局绕轴 twist、按高度变化的 twist、按最近顶点方向驱动的 twist。全局 twist 是常见形变，按顶点方向 twist 才是本例的学习重点。
- 第五阶段调扭转强度、半径衰减和形变范围，并同步调安全步长与最大步数。记录稳定形变、表面漏步、法线跳变和轮廓破碎的临界范围，理解非保守变形对 raymarch 的影响。
- 第六阶段加入局部接缝检查：在区域边界附近放大观察法线、高光和边线是否连续。法线色看起来能过关，不代表金属或晶体材质下不会把接缝放大。
- 第七阶段迁移到 cube/octahedron 版本，明确需要重写方向表、折叠平面、区域距离和最近特征选择。练习重点是“对称域定义”，twist 公式本身并不难。
- 第八阶段换成粗糙塑料、晶体高光、金属三种材质做最终测试，并写边界说明：扭曲后距离不严格保守，默认法线色偏调试视觉；它适合学习多面体对称折叠与局部形变，不适合作为任意 mesh 变形模板。

## 学习拆解与前端展示补充

- 推荐学习定位：这是多面体对称折叠与局部空间形变样本，适合在基础 SDF 多面体和全局 twist 之后学习。
- 前端对照建议：普通 icosahedron、全局 twist、按高度 twist、按最近顶点 twist 四种模式并排，突出本例的独特形变轴来源。
- 调试通道建议：显示折叠基域、最近顶点区域、区域边界距离、twist 强度、法线色和命中步数。
- 技术边界：扭曲后距离不是严格保守 SDF，形变强度过大时需要安全步长和接缝检查。
- 前端展示建议：做成“多面体局部 twist 实验页”，用顶点区域热图解释每个旋涡如何由几何对称性驱动。

## 质量审计记录

审计结论：这是多面体对称域与局部 twist 形变案例，源码没有明确统一许可证。它适合放在空间变形进阶章节，用来说明形变轴可以来自几何自身，而不是固定世界坐标。

教学拆解应分三层：`fIcosahedron` 构造基础多面体距离，`pModIcosahedron` 利用对称折叠把点映射到基域，`pTwistIcosahedron` 判断最近顶点方向并按到区域边界的距离调制旋转角。这样才能解释为什么每个顶点都有独立旋涡而区域交界仍然连续。

质量边界：扭曲后的距离不严格保守，最近顶点逻辑绑定 icosahedron，默认法线色更偏调试。手册中应把它与全局 twist、按高度 twist 做同屏对照。
