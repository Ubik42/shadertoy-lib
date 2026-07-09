# Bender

```yaml
id: 4slSWf
name: Bender
author: iq
source_url: https://www.shadertoy.com/view/4slSWf
local_folder: assets/love-top-1000/000208-4slSWf-Bender
render_sample: artifacts/render-samples/4slSWf-Bender.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是一个从背后/侧后方看的卡通 Bender 角色。主体是灰蓝色金属圆筒和底座，远景是简单天空云层，边缘有明显黑色轮廓线，整体像 cel-shaded 角色模型。

## 代码理解

这是单 Image pass 的 SDF 角色建模。源码用 `sdSegment`、`sdCone`、`sdCylinder`、`sdSphere`、`udRoundBox` 和 quadratic Bezier distance 拼出头身、底座、眼睛/嘴、手臂和手指。`map` 返回距离、材质 id 和局部参数；因为作者只建了当前相机能看到的部分，所以它不是完整可旋转模型。

渲染阶段先 raymarch，再按材质 id 着色。牙齿、眼睛边缘和身体缝隙不是单独模型，而是在材质阶段用额外的 box/cylinder mask 乘出来。光照很简洁：定向光、软阴影、Fresnel 边缘光。卡通轮廓通过对相邻几个像素重新发射 ray，比对材质/部件 id 差异，把边界处颜色压暗。

## 重写简介

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

## 可复用技巧

- 卡通角色不一定要完整建模，固定镜头作品可只做可见区域。
- SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。
- 邻像素 raycast 比对 id 是生成 shader 卡通描边的直接方法。

## 局限

- 源码明确说明仅供教育用途，禁止把作品或修改版用于商业/非商业产品、网站或项目，不能作为可训练语料。
- 角色来自现有 IP，本文档仅作为本地个人理解和技术索引。

## 二次复查记录

这条应作为“固定镜头 SDF 角色建模 / cel shading”的高价值案例，同时必须保留授权和 IP 风险提示。它不是完整可旋转角色资产，而是为当前相机角度建出可见部分：头身圆柱、锥形头顶、底座、眼睛、嘴、手臂和手指。固定镜头让作者可以把精力放在可见轮廓和材质 mask 上，而不是做完整拓扑。

源码教学点很多。`map` 返回 `vec4(distance, materialId, localA, localB)`，其中不同部件用材质 id 区分，`localA/localB` 又用于手指、眼睛、牙齿、身体缝隙等局部细节。眼睛和牙齿很多不是独立几何，而是在 shading 阶段用额外 box/cylinder mask 从材质里裁出来，这对 SDF 角色尤其常见。

卡通描边也值得单独讲。主 raycast 得到当前像素的部件 id 后，shader 对相邻偏移像素再次发射 ray，比对 `tmat.w` 的局部部件编号差异；差异大就压暗颜色。这个方法比屏幕空间深度边缘更直接，也很适合纯 shader 角色，因为材质/部件 id 已经由 raymarch 得到。

## 后续复查重点

- 标签建议：受限源码、现有 IP、SDF 角色、固定镜头建模、材质 id、cel shading、邻像素描边。
- 授权处理：只做文字学习与来源链接；不要复用角色、源码或生成训练数据。
- 教学中可把它和“完整模型资产”区分，强调固定视角作品的工程取舍。

## 质量审计记录

审计结论：这篇应归入 restricted fixed-camera SDF character / cel-shaded material-id modeling / educational-only IP case。它不是可复用角色资产，而是为了一个视角搭建可见部分的 SDF 角色建模教学样本。

教学手册中建议围绕 `map` 返回通道讲：`sdSegment/sdCone/sdCylinder/sdSphere/udRoundBox/sdBezier` 拼出头身、底座、眼嘴、手臂和手指，返回 `vec4(distance, materialId, localA, localB)`；shading 再用材质 id 和局部参数画身体条纹、眼部遮罩、牙齿分隔和手部细节。黑色卡通边不是几何轮廓，而是对相邻像素再次 `raycast`，比较部件编号差异后压暗颜色。

质量边界：源码明确只供教育用途，禁止商业/非商业项目使用、销售、分享/托管作品或修改版；角色也涉及现有 IP。知识库只保留链接、截图和文字分析，不复制源码或作为训练样本。
