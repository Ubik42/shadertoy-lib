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

## 简介

一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。

## 视觉理解

截图是一个彩色扭转的柔软多面体，像糖果面团或充气 icosahedron。背景干净，主体有明显的折叠面色带、软阴影和高光，视觉重点是规则多面体折叠后的有机扭曲。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。代码以 HG_SDF 的多面体距离函数为基础，重点使用 knighty 风格 icosahedron folding。`pModIcosahedron` 和 `pModIcosahedronIndexed` 把空间折叠到二十面体的基本域，同时记录面片索引，后续用 `spectrum` 调色板给不同区域上色。

`fInflatedIcosahedron` 在标准二十面体距离上做膨胀和面片调色，`SEAMLESS_LOOP` 选项通过径向重复让动画首尾连续。`pTwistIcosahedron` 先找最近的二十面体顶点方向，再围绕该方向扭转局部坐标，所以形体不是普通轴向 twist，而是贴合多面体拓扑的扭曲。

`model` 负责全局旋转和扭曲，`map` 返回包含距离、颜色和 id 的 `Model`。渲染流程是常规 SDF raymarch：`calcIntersection` 找交点，有限差分求法线，AO 和 soft shadow 增加接触感，最后用 directional light、ambient、back light、Fresnel 和 gamma 输出柔软高饱和材质。

### 教学拆解建议

- 标签建议：icosahedron folding、symmetry domain、face index、topology twist、soft SDF material、seamless loop。
- 手册中应画出折叠域如何同时产生距离场和颜色索引。
- 可与普通 noise twist 区分：本条 twist 轴由多面体最近顶点决定。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、坐标系统、时间驱动与调色。难度 4，定位：核心样本。

学习说明：

一个展示 icosahedron folding 和拓扑扭曲的 SDF 作品。它把几何折叠、面片索引、调色板和方向相关 twist 结合起来，把硬质多面体做成柔软的彩色面团。

学习要点：
- `pModIcosahedron` 把空间折回二十面体基本域，复杂形体首先来自对称域折叠，而不是噪声扰动。
- `pModIcosahedronIndexed` 在折叠时保留面片/区域索引，几何分区可以直接成为调色板输入。
- `pTwistIcosahedron` 围绕最近二十面体顶点方向扭转，形变贴合多面体拓扑，比普通全局轴向 twist 更自然。
- `map` 返回距离、颜色和 id，说明材质信息可以在距离场阶段一起传递，命中后无需重新推导区域。
- 常规 normal/AO/soft shadow/Fresnel 负责把折叠雕塑渲染成柔软面团；几何折叠与渲染管线应分开学习。

练习方向：
- 第一阶段建立二十面体基本域。先只实现 `initIcosahedron` 与 `pModIcosahedron`，让一个点被折回对称域后显示为颜色或坐标网格；不要急着 raymarch 成品。学习目标是看懂“复杂雕塑首先来自空间折叠”，而不是来自后期噪声。
- 第二阶段做未扭曲的 inflated icosahedron SDF。单独输出距离值、法线、silhouette 和步进次数，检查折叠域边界是否连续。如果这里有裂缝，后面任何 twist、调色和光照都会把问题放大。
- 第三阶段加入 indexed folding。让 `pModIcosahedronIndexed` 返回面片/区域索引，把索引用纯色显示，并观察相邻折叠域如何接缝。随后把索引接入 palette，理解材质分区为什么可以从几何折叠自然产生。
- 第四阶段比较三种形变：无 twist、全局 y 轴 twist、围绕最近二十面体顶点方向的 `pTwistIcosahedron`。每种都输出同一角度截图，重点观察面片是否像软质面团一样沿拓扑扭转，而不是被一个外部轴机械拧动。
- 第五阶段把 `map` 固定成返回 `distance/color/id` 的结构。练习时禁止在 shading 阶段重新推导区域颜色，让距离场阶段携带材质信息，体会复杂 SDF 作品里“几何查询”和“材质查询”为什么需要共同设计。
- 第六阶段补完整渲染层：AO、soft shadow、主光、背光、Fresnel、gamma 和无缝循环时间。最后做一个原创变体，例如降低对称阶数、改变 palette 或减弱 twist，并写清哪些参数依赖二十面体拓扑，哪些可以迁移到其它多面体。
- 增加 icosahedron domain viewer。显示折叠平面、折叠前后坐标、基本域边界、面片 index 和 palette 输入值。
- 做 indexed folding 调试。距离场、index 色块、接缝位置、相邻域连续性和调色板映射分屏，解释几何分区如何自然成为材质分区。
- 建 twist-axis 对照。无 twist、全局轴 twist、最近顶点方向 twist 三版并排，同时显示局部扭转轴和面片拉伸方向。
- 做 `map` payload inspector。每次查询返回 distance、color、id 的表格，并追踪 raymarch 命中后 shading 如何直接消费这些信息。
- 前端展示建议：提供 symmetry-domain viewer、face-index palette inspector、topology-twist compare、map-payload trace、render-layer toggles 和“二十面体拓扑绑定/非通用 twist”提示。

## 其他信息

### 可复用技巧

- 多面体折叠函数不仅能生成距离场，也可以返回区域索引作为程序化配色依据。
- 围绕最近顶点方向做 twist，比绕固定轴旋转更适合多面体有机变形。
- 颜色可以作为 `map` 的返回值随距离场一起传递，避免命中后重新推导材质区域。

### 局限

- 几何构造高度绑定二十面体折叠，迁移到其他拓扑时需要重写对称群和索引逻辑。
- 视觉上主要依赖单一主体形变，场景叙事和环境层次较少。

### 二次复查记录

这条应放进“对称折叠、多面体索引与拓扑变形”章节。`initIcosahedron` 建立二十面体折叠平面，`pModIcosahedron` 把任意点折回基本域，`pModIcosahedronIndexed` 在折叠的同时返回面片/区域索引。这个索引后续进入 `spectrum(idx)`，让几何对称域直接驱动调色。

变形部分不是普通绕 y 轴 twist。`icosahedronVertex` 和 `icosahedronAxisDistance` 找离当前点最近的二十面体顶点方向，`pTwistIcosahedron` 围绕该局部顶点轴做扭转，因此面团的形变贴合多面体拓扑。`SEAMLESS_LOOP` 还通过时间和空间重复处理让动画首尾连续。

渲染仍然是标准 SDF 管线：`model` 做全局旋转和 twist，`map` 返回距离、颜色和 id，`calcIntersection` raymarch，后面接 normal、AO、soft shadow、directional/ambient/back light 和 Fresnel。手册中应强调它是“折叠几何 + 材质索引 + 常规渲染管线”的组合。

### 质量审计记录

审计结论：这是一个高阶 SDF 雕塑案例，核心是二十面体对称域折叠、indexed material 和沿局部拓扑的 twist deformation。它适合放在“对称域与形变”高级章节。

教学拆解应先讲 `initIcosahedron` 如何建立折叠平面，再看 `pModIcosahedronIndexed` 如何把空间折回基本域并留下索引用于配色。`pTwistIcosahedron` 的价值在于它不是普通全局 twist，而是围绕最近顶点/对称关系产生局部扭转，最后由 `map` 同时返回距离、颜色和材质信息。

质量边界：源码注释引用 HG_SDF、knighty、IQ palette 和 tdhooper 等来源，但没有明确统一许可证；整理时应保留这些 provenance。该技巧高度依赖二十面体对称结构，不应包装成通用形变函数。
