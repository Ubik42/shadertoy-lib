# Snail

```yaml
id: ld3Gz2
name: Snail
author: iq
source_url: https://www.shadertoy.com/view/ld3Gz2
local_folder: assets/love-top-1000/000798-ld3Gz2-Snail
render_sample: artifacts/render-samples/ld3Gz2-Snail.png
deep_status: reviewed_visual_and_code_restricted_micro_nature_transparency_sss_quality
```

## 简介

一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。

## 视觉理解

截图是近景蜗牛爬在植物茎旁，左侧有带水滴的叶片，背景大面积虚化。蜗牛壳有螺旋纹理，身体有半透明湿润质感，叶片水滴能折射背景。它是目前语料里很强的“程序建模 + 摄影构图”样本。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但依赖多张纹理。主体是复杂 SDF 场景：

- `mapShell` 塑造壳体和螺旋。
- `mapSnail` 组合身体、触角、眼睛、足部。
- `mapLeaf` / `mapLeafWaterDrops` 做叶片和水滴。
- `mapOpaque` 与 `mapTransparent` 分开处理不透明物体和透明水滴。
- `shadeOpaque` / `shadeTransparent` 分开材质着色。

代码同时有 SSS、AO、软阴影、透明法线、水滴折射和背景 DOF。蜗牛不是模型，而是许多 SDF primitives、Bezier 距离和纹理扰动组合出来的。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：综合案例。

学习说明：

一个高度完整的程序化微距自然场景。它用 SDF 构造蜗牛身体、壳、触角、叶片和水滴，并把不透明材质、透明水滴、SSS、软阴影、纹理细节和背景虚化组合成摄影感画面。适合学习复杂有机体建模、透明/不透明分层和微距构图。

学习要点：
- 这篇应按渲染管线学习：`mapOpaque` 管叶片、茎、身体和壳，`mapTransparent` 单独管水滴。
- `intersectOpaque` 先确定不透明深度，`intersectTransparent` 再只在这个深度前找水滴，这是水滴覆盖叶片和折射已有颜色的关键。
- 蜗牛形体由多个局部 SDF map 组成：壳体对数螺旋、身体/触角 Bezier 距离、叶片薄片和独立水滴。
- `shadeOpaque` 负责身体湿润高光、壳体条纹、叶片材质和 SSS；`shadeTransparent` 基于法线、Fresnel、深度差和高光叠加水滴透镜感。
- 微距构图同样是技术：背景虚化和固定相机让主体成立，减少远景建模压力。

练习方向：
- 第一阶段做原创小型 SDF 生物。用身体 ellipsoid、腹足胶囊、触角 capsule/Bezier、壳体螺旋或简单圆壳搭出轮廓，先追求有机比例和局部关系，不碰原作具体公式和参数。
- 第二阶段拆对象 map。把叶片、茎、身体、壳体放在 `mapOpaque`，把水滴放在 `mapTransparent`，分别输出 distance、material id、命中深度和法线。复杂微距场景先按渲染管线拆，而不是按画面元素堆。
- 第三阶段实现透明顺序。先追踪不透明深度，再只在这个深度前找水滴；比较透明先行、不透明先行、没有深度限制三种版本。水滴覆盖叶片或背景时，必须知道后面已有颜色。
- 第四阶段做软体 SSS。给身体加入 Fresnel、湿润高光、thickness/SSS 和柔和阴影，对比普通漫反射身体。湿润软体可信度来自边缘亮、薄处透光和高光形状，不只是颜色偏粉。
- 第五阶段做透明水滴。给叶片或地面加几个水滴，测试暗化、近似折射、边缘 Fresnel、高光和背景采样顺序。水滴不需要物理准确，但要读出凸透镜、边缘亮和下面材质被压暗。
- 第六阶段加入局部纹理。壳体条纹、身体细纹、叶脉和水滴微扰都使用独立局部坐标调试。复杂生物场景不能靠一个全局噪声糊过去，纹理必须和对象语义绑定。
- 第七阶段加入微距镜头。背景虚化、固定相机、浅景深和高光散景逐层打开，观察镜头层如何提升程序生物可信度。把远景预算压低，把焦点集中在壳、触角、水滴和叶片边缘。
- 第八阶段写高级边界。该条是受限源码高级 capstone，只适合学习透明/SSS 渲染组织、局部纹理和微距构图；不进入代码模板、训练素材或可复用片段。

### 学习拆解与前端展示补充

- 增加 macro-scene render pipeline。展示 `mapOpaque`、`mapTransparent`、`intersectOpaque`、`intersectTransparent`、`shadeOpaque`、`shadeTransparent` 和 background DOF 的调用顺序。
- 做 organic-shape atlas。拆壳体螺旋、身体/触角 Bezier、腹足、叶片薄片、叶脉、茎、水滴 SDF 和对应 material id。
- 建 transparency-SSS lab。分别输出身体 SSS/thickness、湿润 Fresnel、高光、叶面水滴深度、透明法线、近似折射、暗化和水滴覆盖已有颜色。
- 做 macro-composition board。对比主体无 DOF、有 DOF、背景采样模糊、左侧叶片/水滴前景、固定相机和焦点区域，说明微距构图如何隐藏远景成本。
- 前端展示建议：提供 opaque/transparent pass tabs、material-id atlas、shell/body/leaf/drop toggles、SSS/transparency debug channels、DOF background toggle、restricted-license/AI-training warning badge 和“高级程序微距自然 capstone 非可复用代码模板”提示。

## 其他信息

### 可复用技巧

- 复杂生物可以拆成多个局部 SDF map，再统一 raymarch。
- 透明水滴最好单独 map 和 shade，不要混在不透明材质里。
- 纹理可以只用于细节/颜色，形体仍由程序距离场控制。
- 背景虚化能把注意力集中到主体上，减少远景建模压力。

### 局限

- 代码体量大，人工理解成本高。
- 依赖纹理输入，不能归为纯程序无资源 shader。
- 源码有严格用途限制，后续训练/公开使用要过滤。

### 二次复查记录

这篇应放在“程序化有机体 + 微距自然场景”的高级章节。它不是单纯把蜗牛用 SDF 捏出来，而是把主体建模、透明水滴、半透明软体材质、叶片细节、背景虚化和摄影构图组合成完整镜头。学习它时最重要的是先拆渲染管线，再看局部公式。

形体层分成四个主要对象：壳、身体、叶片和水滴。`mapShell()` 用对数螺旋距离场生成壳的卷曲骨架，再用 torus/ellipsoid 和 smooth min/max 修壳口与壳体切面；`mapSnail()` 用多段 Bezier 距离做软体躯干和触角，局部半径随参数变化，因此身体不是直管，而是有头部、腹足和触角粗细变化的有机形体；`mapLeaf()` 用变换后的椭球薄片、正弦叶脉和切平面做叶片；`mapLeafWaterDrops()` 与 `mapDrop()` 单独定义透明水滴。

管线层的拆分非常值得学习。`mapOpaque()` 只负责叶片、茎、蜗牛身体和壳，`mapTransparent()` 只负责水滴；`render()` 先追踪不透明物体并记录最近深度，再在这个深度之前追踪透明物体。这样水滴可以覆盖叶片并折射/提亮已有颜色，而不会和不透明材质混成一个难以控制的大 shader。这也是它能表现叶面水珠和蜗牛旁悬挂水滴的关键。

材质层按对象分支。身体材质用纹理和 Fresnel 让湿润软体边缘发蓝发亮，并通过 `calcSSS()` 模拟薄组织透光；壳材质把 `mapShell()` 输出的螺旋参数转成条纹、尖端暗化和高光；叶片材质叠加叶脉、噪声纹理和水滴阴影压暗；透明材质在 `shadeTransparent()` 中基于水滴深度差、法线、Fresnel 和高光叠加玻璃感。它不是物理正确折射，但在微距画面里足够让水滴读成透明凸透镜。

背景层也服务主体。`background()` 用贴图方向采样和大量偏移做廉价模糊 cubemap，避免远景抢戏；相机固定在蜗牛右侧，左侧叶片和水滴提供前景对照，竖直茎干把壳与头部分开。手册中可把它和 `Raymarching - Primitives` 连接：后者给出几何基础，本篇展示这些基础如何通过局部坐标、Bezier 距离、材质分层和构图组合成可信生物场景。

### 质量审计记录

这篇是 1000 个样本里应作为高级 capstone 对待的程序化自然微距场景。它不能只归到“透明材质”或“生物建模”单一标签，因为它同时把 SDF 有机体、贝塞尔距离、螺旋壳体、水滴透明层、SSS、纹理扰动、背景虚化和微距构图串成完整画面。

学习拆解应该按渲染管线而不是按画面对象堆叠：`mapOpaque` 负责叶片、茎、身体和壳，`mapTransparent` 负责水滴；`intersectOpaque` 先确定不透明深度，`intersectTransparent` 再在该深度前找水滴；`shadeOpaque` 处理身体湿润高光、壳体条纹、叶片材质和 SSS，`shadeTransparent` 在已有颜色上叠加水滴暗化、Fresnel、高光和近似透镜效果。这个“不透明先行、透明后处理”的结构是它最值得学习的工程组织。

资源和授权需要被索引系统明确标识：源码依赖多张纹理输入，且 iq 严格声明禁止复用分发和训练 AI 模型。知识库可以把它作为教学解析和阅读路线样本，但不应把源码片段收进可调用代码模板。分类上它应同时打到 `material.transparency-sss`、`composition.large-scene-organization`、`organic-character` 与 `nature.macro` 一类副标签，主线则放在透明/SSS 的高级案例。
