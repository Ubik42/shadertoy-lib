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

## 简介

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

## 视觉理解

截图是一个从背后/侧后方看的卡通 Bender 角色。主体是灰蓝色金属圆筒和底座，远景是简单天空云层，边缘有明显黑色轮廓线，整体像 cel-shaded 角色模型。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的 SDF 角色建模。源码用 `sdSegment`、`sdCone`、`sdCylinder`、`sdSphere`、`udRoundBox` 和 quadratic Bezier distance 拼出头身、底座、眼睛/嘴、手臂和手指。`map` 返回距离、材质 id 和局部参数；因为作者只建了当前相机能看到的部分，所以它不是完整可旋转模型。

渲染阶段先 raymarch，再按材质 id 着色。牙齿、眼睛边缘和身体缝隙不是单独模型，而是在材质阶段用额外的 box/cylinder mask 乘出来。光照很简洁：定向光、软阴影、Fresnel 边缘光。卡通轮廓通过对相邻几个像素重新发射 ray，比对材质/部件 id 差异，把边界处颜色压暗。

### 教学拆解建议

- 标签建议：受限源码、现有 IP、SDF 角色、固定镜头建模、材质 id、cel shading、邻像素描边。
- 授权处理：只做文字学习与来源链接；不要复用角色、源码或生成训练数据。
- 教学中可把它和“完整模型资产”区分，强调固定视角作品的工程取舍。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个教育用途的 SDF 卡通角色建模示例。它用圆柱、圆锥、球、圆角盒和 Bezier tube 拼出 Bender 的可见部分，再通过材质 id、软阴影和邻像素 raycast 差分生成 cel-shading 黑色轮廓。

学习要点：
- 固定镜头 SDF 角色不一定要完整建模，只要当前视角可见的轮廓、遮挡和表情成立，作品就能读成完整角色。
- `map` 返回距离、材质 id 和局部参数，后续 shading 才能画牙齿、眼眶、身体缝线和手部细节。
- 很多细节不是独立几何，而是在材质阶段用局部 box/cylinder mask 切出来，这是 SDF 角色降复杂度的重要手段。
- 邻像素重新 raycast 并比对部件 id，可以得到稳定的 cel-shading 黑边，比只看最终颜色更贴近角色结构。
- 这是受限源码和现有 IP 案例，学习价值在固定视角建模、材质 mask 和描边方法，不在复用角色或源码。

练习方向：
- 设计一个固定视角原创小角色，只建当前镜头可见的圆柱、圆锥、圆角盒、sphere 和 capsule 部件；先确认 silhouette、遮挡关系和表情读得出来，再考虑局部细节。
- 让 `map` 返回距离、材质 ID 和局部参数，方便后续区分头部、眼眶、身体、手部和细节 mask；调试时用纯色显示每个部件 ID，避免 shading 阶段找不到语义边界。
- 在 shading 阶段用材质 ID 和局部坐标画牙齿、缝线、眼眶、身体条纹等 mask，比较“几何细节”和“材质 mask 细节”的成本；很多角色细节不必成为独立 SDF。
- 对相邻像素重新 raycast，比较部件编号差异生成黑色描边，和单纯深度/法线描边做对照；部件 ID 描边更贴近角色结构，但成本和 pass 组织更重。
- 分开测试 soft shadow、AO、cel-shading 阶调和黑边；卡通角色的可信度来自轮廓、明暗分层和材质语义共同作用。
- 做一个自由相机或侧面视角检查，主动观察模型在哪些角度暴露缺失；这能帮助理解“固定视角完整感”和“完整 3D 资产”的区别。
- 保留受限源码和现有 IP 边界：只学习固定视角建模、材质 mask 和描边方法，不复用角色、源码或特定造型。
- 教学中单独强调：作品读起来完整，不代表已有可转身、可动画、可商用的角色模型；工程复用应改成原创角色和自有实现。
- 增加 SDF 部件爆炸图。分别显示头身圆柱、锥形头顶、底座、眼框、嘴部、手臂、手指和可见缺口，帮助学习者理解固定镜头角色只建了必要部分。
- 做 `map` 返回通道表。列出 distance、materialId、localA、localB 在每个部件中的语义，并输出纯色材质 ID、局部参数热图和最终 shading 对照。
- 做材质 mask 细节练习。把牙齿、眼睛边缘、身体缝线、手指分隔和金属条纹逐个从 shading mask 中抽出，比较几何建模与材质裁切的成本。
- 做描边方法对照。比较邻像素 raycast 部件 ID 差分、深度边缘、法线边缘和最终颜色边缘，记录线条稳定性、结构准确性和额外 raycast 成本。
- 前端学习页建议在标题旁标注受限/现有 IP 学习样本，并提供“primitive parts / material id / local masks / outline / fixed camera audit”五个教学视图。
- 增加 SDF-character parts viewer。显示圆柱头身、锥形头顶、底座、眼部、嘴部、手臂、手指、可见缺口和固定镜头裁剪范围。
- 做 `map` return-channel 面板。分别展示 distance、materialId、localA、localB、命中部件 id、局部参数热图和最终材质分支。
- 建 material-mask 细节调试。单独显示牙齿、眼睛边缘、身体缝线、手指分隔、金属条纹等 shading mask 与对应几何成本对照。
- 做 cel-outline 方法比较。并排展示邻像素 raycast 部件 ID 差分、深度边缘、法线边缘、颜色边缘和最终黑线。
- 前端展示建议：提供 primitive-part exploded view、material-id/local-param debugger、shading-mask layer toggles、outline-method comparison、fixed-camera completeness audit、restricted/IP badge 和“固定视角 SDF 角色学习样本非可复用完整角色资产”提示。

## 其他信息

### 可复用技巧

- 卡通角色不一定要完整建模，固定镜头作品可只做可见区域。
- SDF 返回材质 id/局部参数，后续可画牙齿、缝线、眼眶等细节 mask。
- 邻像素 raycast 比对 id 是生成 shader 卡通描边的直接方法。

### 局限

- 源码明确说明仅供教育用途，禁止把作品或修改版用于商业/非商业产品、网站或项目，不能作为可训练语料。
- 角色来自现有 IP，本文档仅作为本地个人理解和技术索引。

### 二次复查记录

这条应作为“固定镜头 SDF 角色建模 / cel shading”的高价值案例，同时必须保留授权和 IP 风险提示。它不是完整可旋转角色资产，而是为当前相机角度建出可见部分：头身圆柱、锥形头顶、底座、眼睛、嘴、手臂和手指。固定镜头让作者可以把精力放在可见轮廓和材质 mask 上，而不是做完整拓扑。

源码教学点很多。`map` 返回 `vec4(distance, materialId, localA, localB)`，其中不同部件用材质 id 区分，`localA/localB` 又用于手指、眼睛、牙齿、身体缝隙等局部细节。眼睛和牙齿很多不是独立几何，而是在 shading 阶段用额外 box/cylinder mask 从材质里裁出来，这对 SDF 角色尤其常见。

卡通描边也值得单独讲。主 raycast 得到当前像素的部件 id 后，shader 对相邻偏移像素再次发射 ray，比对 `tmat.w` 的局部部件编号差异；差异大就压暗颜色。这个方法比屏幕空间深度边缘更直接，也很适合纯 shader 角色，因为材质/部件 id 已经由 raymarch 得到。

### 质量审计记录

审计结论：这篇应归入 restricted fixed-camera SDF character / cel-shaded material-id modeling / educational-only IP case。它不是可复用角色资产，而是为了一个视角搭建可见部分的 SDF 角色建模教学样本。

教学手册中建议围绕 `map` 返回通道讲：`sdSegment/sdCone/sdCylinder/sdSphere/udRoundBox/sdBezier` 拼出头身、底座、眼嘴、手臂和手指，返回 `vec4(distance, materialId, localA, localB)`；shading 再用材质 id 和局部参数画身体条纹、眼部遮罩、牙齿分隔和手部细节。黑色卡通边不是几何轮廓，而是对相邻像素再次 `raycast`，比较部件编号差异后压暗颜色。

质量边界：源码明确只供教育用途，禁止商业/非商业项目使用、销售、分享/托管作品或修改版；角色也涉及现有 IP。知识库只保留链接、截图和文字分析，不复制源码或作为训练样本。
