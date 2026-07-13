# Direct Light using MIS

```yaml
id: 4sSXWt
name: Direct Light using MIS
author: koiava
source_url: https://www.shadertoy.com/view/4sSXWt
local_folder: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS
thumbnail: assets/love-top-1000/000132-4sSXWt-Direct_Light_using_MIS/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mis_direct_lighting
```

## 简介

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

## 视觉理解

Direct Light using MIS 是一个直接光采样策略对比教学 shader。画面是一个简单室内场景：几块黑色平面/挡板、多个彩色球形光源和大球体，整体带强 Monte Carlo 噪声。屏幕分成三个竖向区域：左侧 BRDF/BSDF sampling，中间 MIS，右侧 Light sampling，底部还用像素字体标出策略名称。

原始标签包括：mis, rendering, realtime, directlight, unbiased。

原始描述线索：左侧只用 BSDF sampling，右侧只用 light sampling，中间组合两种策略并使用 Veach/Guibas 的 multiple importance sampling。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为单 Image pass，无外部输入，复杂度 high。它不是多 bounce path tracer，而是一个专门展示直接光估计器差异的 Monte Carlo renderer：场景中有球光源、平面和简单材质，命中表面后根据屏幕分区选择 BSDF 采样、光源采样或二者 MIS 组合。

主要技术归类为：Monte Carlo direct lighting、multiple importance sampling、BSDF sampling、solid-angle light sampling、PDF conversion、Blinn/Lambert BRDF、stratified sampling、motion blur、shader text overlay。

- GLSL 行数：1053
- GLSL 字节数：34172
- 主要函数名：`initSamplingTechnique`, `misWeight`, `PdfAtoW`, `PdfWtoA`, `sampleSphericalLight`, `sphericalLightSamplingPdf`, `chooseOneLight`, `sampleBSDF`, `sampleLight`, `Radiance`, `raySceneIntersection`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 13
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `initSamplingTechnique` 根据像素 x 坐标和鼠标位置把屏幕切成三段：BSDF、MIS、Light；边界像素返回白色分隔线。
- `misWeightBalance` / `misWeightPower` 实现 MIS 权重，当前启用 balance heuristic。
- `PdfWtoA` 和 `PdfAtoW` 处理面积 PDF 与立体角 PDF 互转，避免光源面积采样和方向采样混用时权重错误。
- `initScene` / `updateScene` 设置四个球形光源、墙面和平面，并随时间做轻微运动，`FRAME_TIME` 用于 motion blur。
- `sampleSphericalLight` 可以按 solid angle 采样球光源；如果观察点在球外，采样光源张成的 cone。
- `chooseOneLight` 按距离平方倒数构建 CDF，从多个光源中重要性采样一个光源。
- `sampleBSDF` 先按 Lambertian 或 Blinn 分布采样方向，如果射线直接打到光源，再用光源采样 PDF 计算 MIS 权重。
- `sampleLight` 先采样一个光源点/方向，再用 BRDF PDF 计算 MIS 权重，并通过 shadow ray 判断可见性。
- `Radiance` 根据屏幕当前策略调用 `sampleBSDF`、`sampleLight` 或两者都调用并加权。
- `mainImage` 每像素做 `PIXEL_SAMPLES` 次分层采样，同时抖动时间和子像素，最后 gamma 校正，并叠加 BRDF/MIS/LIGHT 字样。

### 教学拆解建议

- 可作为 lighting-materials、path-tracing、shader-fundamentals 的重点教学样本。
- 如果后续做 AI 调用，应优先抽取“直接光 MIS 的伪代码流程”，不要把整段 1000 行 shader 当作可复用模板。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

Direct Light using MIS 是一个在 shader 内实现的直接光 MIS 教学 renderer。它把同一场景分成三栏，直观看到“只按材质采样”“只按光源采样”和“组合二者 MIS”的噪声差异。它最适合作为学习 PDF、一致性权重、球形面积光采样和直接光估计器的样本，而不是作为追求成片画质的渲染场景。

学习要点：
- 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。
- 做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。
- MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 sampleBSDF 和 sampleLight 分别补对方 PDF。
- 多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。

练习方向：
- 第一阶段搭同屏三栏。用 `initSamplingTechnique()` 把屏幕切成 BSDF、MIS、Light 三栏，保证三栏共用同一场景、相机、样本数、随机种子和运动模糊条件。
- 第二阶段实现 BSDF sampling。写 `sampleBSDF()`，按 Lambert/Blinn 采方向；只有射线打到球光源时才给直接光贡献，并输出 BSDF 方向、PDF 和命中光源 mask。
- 第三阶段实现 light sampling。写 `chooseOneLight()`、`sampleSphericalLight()` 和 `sampleLight()`，把选灯概率、面积 PDF、立体角 PDF 和可见性 shadow ray 全部显示出来。
- 第四阶段统一 PDF 测度。用 `PdfAtoW()` / `PdfWtoA()` 把面积与立体角转换到同一单位，在两条路径中补算对方 PDF，避免 MIS 权重比较不同测度。
- 第五阶段比较权重与噪声。对比 balance heuristic、power heuristic、只 BSDF、只 Light、固定光源、运动光源，以及 2/8/32 samples 下的三栏噪声。
- 第六阶段写教学边界。强调这是直接光估计器和 MIS 权重实验，不是完整 path tracer；单帧噪声是教学现象，手册中应抽成路径/PDF/权重图示。
- 增加单样本路径 inspector。点击像素后显示该样本的命中表面、BSDF 类型、采样方向、是否命中光源、shadow ray 可见性、贡献颜色和最终权重。
- 做 PDF 审计表。逐项列出选灯概率、光源面积 PDF、立体角 PDF、BSDF PDF、转换后的统一 PDF 和 MIS weight，专门抓“单位不一致”的错误。
- 建收敛对比图。固定场景后累积 1/2/8/32/128 samples 的三栏结果和方差热力图，把 MIS 的价值从单帧噪点扩展成可量化收敛差异。
- 做策略适用性案例。分别放小亮光、大面积光、强 glossy、diffuse 遮挡四个场景，观察 BSDF sampling、light sampling 和 MIS 的优势区域。
- 前端展示建议：同屏三栏之外，要有 sample path、PDF table、heuristic switch、sample count slider、variance heatmap 和伪代码折叠页。

## 其他信息

### 可复用技巧

- 用屏幕分区同时渲染多个算法版本，是讲解采样策略差异的好方式。
- 做光源采样时要明确 PDF 的测度：面积 PDF 和立体角 PDF 不能直接混用。
- MIS 权重只在两种策略都可能生成同一条路径时使用；代码中 `sampleBSDF` 和 `sampleLight` 分别补对方 PDF。
- 多光源可先按近似贡献构建 CDF，再在单个光源内部做几何采样。
- 文字 overlay 可以直接用简单 SDF/像素字母函数绘制，避免外部字体资源。

### 局限

- 单帧噪声明显，代码没有使用历史帧 accumulation buffer。
- 示例只处理直接光，不能代表完整全局光照 path tracing。
- 为教学可读性写了大量 UI 字母和策略分支，作为通用渲染器较臃肿。
- 鼠标改变分隔比例会影响三种策略的屏幕区域，截图对比需固定视口。
- 这是无历史累积的实时对比，教学时应把噪声差异作为采样策略现象解释，而不是把单帧噪声当作渲染错误。
- 光源和材质都被简化为教学场景，不能直接覆盖复杂 BSDF、纹理材质或多次反弹路径。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“直接光估计器对比”而不是完整 path tracer。它的教学价值在于把同一场景分为 BSDF sampling、light sampling、MIS 三栏，直接展示采样分布和 PDF 权重如何影响噪声，而不是展示最终画质。

教学拆解建议按闭环讲：

- 先讲屏幕分区。`initSamplingTechnique()` 用鼠标或默认位置设置 `split1/split2`，左栏只走 `sampleBSDF()`，右栏只走 `sampleLight()`，中栏两者都走并启用 `misWeight()`。
- 再讲测度统一。`PdfWtoA()` 和 `PdfAtoW()` 负责把立体角 PDF 与面积 PDF 互转；如果这一步错了，光源采样和 BSDF 采样会用不同单位比较，MIS 权重会失真。
- 然后讲两条路径。`sampleBSDF()` 先按 Lambert/Blinn 采方向，只有当这条方向正好打到球光源时才贡献直接光；`sampleLight()` 先选一个球光源，再在球光源张成的 solid angle 内采样方向，并用 shadow ray 验证可见性。
- 最后讲 MIS。BSDF 路径打到光时补算 light PDF，light 路径采到方向时补算 BSDF PDF；`misWeight(bsdfPdfW, lightPdfW)` 或反向权重只在两种策略都可能生成同一路径时使用。

源码复核补充：

- 当前启用的是 balance heuristic，power heuristic 被保留为宏开关；这适合做对照练习，让学习者比较不同 MIS 权重的噪声变化。
- `chooseOneLight()` 不是均匀选灯，而是用近似贡献构建 CDF；最终 `lightPdfW = lightPickPdf * sampleRec.pdf`，说明“选灯概率”也是路径 PDF 的一部分。
- `sampleSphericalLight()` 从观察点到球光源构造 cone 采样，最后通过 `PdfAtoW()` 变成立体角 PDF，避免近距离球光源被错误估计。
- `mainImage()` 每像素只做 `PIXEL_SAMPLES = 2`，还带 object/camera motion blur 抖动，所以单帧噪声明显是预期教学效果。

学习定位：

- 适合放在“采样与直接光”章节，和普通 PBR shader 分开；它讲的是估计器，不是材质外观。
- 对 AI 检索很有价值的关键词是：multiple importance sampling、balance heuristic、solid angle sampling、area-to-solid-angle PDF、BSDF sampling、light sampling、direct lighting estimator、spherical area light。
- 后续手册可以把这篇抽象成一段伪代码：`hit surface -> choose estimator -> compute matching PDFs -> apply MIS weight -> accumulate direct light`。

### 质量审计记录

审计结论：这是直接光 multiple importance sampling 的高价值教学 renderer，应放在 material.pbr-brdf / sampling and direct lighting 节点。它的核心不是 PBR 外观，而是把同一条直接光路径的 BSDF sampling、light sampling 和 MIS 估计器放在同屏三栏比较。

教学拆解应按“路径、PDF、权重”三件事展开：`sampleBSDF()` 从材质分布采方向，只有打到球光源才产生直接光；`sampleLight()` 先选择球光源并按 solid angle 采样，再用 shadow ray 判断可见；两条路径都要补算对方 PDF，`PdfAtoW/PdfWtoA` 负责统一面积测度和立体角测度；中栏用 `misWeight()` 把两种可能生成同一路径的估计器组合起来。`chooseOneLight()` 的选灯概率也必须乘进最终 PDF，这是多光源采样里容易漏掉的点。

质量边界：它是无历史累积的直接光对比实验，单帧噪声明显是教学现象，不应当按最终 path tracer 画质评价。手册中应把它抽成伪代码和图示，不建议把整段千行 shader 当作通用模板。
