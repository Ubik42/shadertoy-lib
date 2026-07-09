# Shaderdough

```yaml
id: 4tc3WB
name: Shaderdough
author: tdhooper
source_url: https://www.shadertoy.com/view/4tc3WB
local_folder: assets/love-top-1000/000167-4tc3WB-Shaderdough
render_sample: artifacts/render-samples/4tc3WB-Shaderdough.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个彩色扭转的柔软多面体，像糖果面团或充气 icosahedron。背景干净，主体有明显的折叠面色带、软阴影和高光，视觉重点是规则多面体折叠后的有机扭曲。

## 代码理解

单 Image pass。代码以 HG_SDF 的多面体距离函数为基础，重点使用 knighty 风格 icosahedron folding。`pModIcosahedron` 和 `pModIcosahedronIndexed` 把空间折叠到二十面体的基本域，同时记录面片索引，后续用 `spectrum` 调色板给不同区域上色。

`fInflatedIcosahedron` 在标准二十面体距离上做膨胀和面片调色，`SEAMLESS_LOOP` 选项通过径向重复让动画首尾连续。`pTwistIcosahedron` 先找最近的二十面体顶点方向，再围绕该方向扭转局部坐标，所以形体不是普通轴向 twist，而是贴合多面体拓扑的扭曲。

`model` 负责全局旋转和扭曲，`map` 返回包含距离、颜色和 id 的 `Model`。渲染流程是常规 SDF raymarch：`calcIntersection` 找交点，有限差分求法线，AO 和 soft shadow 增加接触感，最后用 directional light、ambient、back light、Fresnel 和 gamma 输出柔软高饱和材质。

## 重写简介

一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。

## 可复用技巧

- 多面体折叠函数不仅能生成距离场，也可以返回区域索引作为程序化配色依据。
- 围绕最近顶点方向做 twist，比绕固定轴旋转更适合多面体有机变形。
- 颜色可以作为 `map` 的返回值随距离场一起传递，避免命中后重新推导材质区域。

## 局限

- 几何构造高度绑定二十面体折叠，迁移到其他拓扑时需要重写对称群和索引逻辑。
- 视觉上主要依赖单一主体形变，场景叙事和环境层次较少。

## 二次复查记录

这条应放进“对称折叠、多面体索引与拓扑变形”章节。`initIcosahedron` 建立二十面体折叠平面，`pModIcosahedron` 把任意点折回基本域，`pModIcosahedronIndexed` 在折叠的同时返回面片/区域索引。这个索引后续进入 `spectrum(idx)`，让几何对称域直接驱动调色。

变形部分不是普通绕 y 轴 twist。`icosahedronVertex` 和 `icosahedronAxisDistance` 找离当前点最近的二十面体顶点方向，`pTwistIcosahedron` 围绕该局部顶点轴做扭转，因此面团的形变贴合多面体拓扑。`SEAMLESS_LOOP` 还通过时间和空间重复处理让动画首尾连续。

渲染仍然是标准 SDF 管线：`model` 做全局旋转和 twist，`map` 返回距离、颜色和 id，`calcIntersection` raymarch，后面接 normal、AO、soft shadow、directional/ambient/back light 和 Fresnel。手册中应强调它是“折叠几何 + 材质索引 + 常规渲染管线”的组合。

## 后续复查重点

- 标签建议：icosahedron folding、symmetry domain、face index、topology twist、soft SDF material、seamless loop。
- 手册中应画出折叠域如何同时产生距离场和颜色索引。
- 可与普通 noise twist 区分：本条 twist 轴由多面体最近顶点决定。

## 质量审计记录

审计结论：这是一个高阶 SDF 雕塑案例，核心是二十面体对称域折叠、indexed material 和沿局部拓扑的 twist deformation。它适合放在“对称域与形变”高级章节。

教学拆解应先讲 `initIcosahedron` 如何建立折叠平面，再看 `pModIcosahedronIndexed` 如何把空间折回基本域并留下索引用于配色。`pTwistIcosahedron` 的价值在于它不是普通全局 twist，而是围绕最近顶点/对称关系产生局部扭转，最后由 `map` 同时返回距离、颜色和材质信息。

质量边界：源码注释引用 HG_SDF、knighty、IQ palette 和 tdhooper 等来源，但没有明确统一许可证；整理时应保留这些 provenance。该技巧高度依赖二十面体对称结构，不应包装成通用形变函数。
