# Basic Montecarlo

```yaml
id: MsdGzl
name: Basic Montecarlo
author: iq
source_url: https://www.shadertoy.com/view/MsdGzl
local_folder: assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo
render_sample: artifacts/render-samples/MsdGzl-Basic_Montecarlo.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

## 视觉理解

截图是带强烈噪点的路径追踪画面：重复分形/盒体结构形成室内峡谷，中央有金属球，阳光从上方照入并在地面产生间接照明。噪点不是渲染失败，而是每像素每帧一条路径、逐帧累积尚未完全收敛的结果。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是 path tracer。`srand` 用像素坐标和帧号初始化旧式随机数，`cosineDirection` 采样半球漫反射方向，`uniformVector` 用于金属粗糙反射。`map` 构造重复盒体和一个小球/地面，`intersect` 仍然用 sphere tracing 找第一个 SDF 命中。

`calculateColor` 最多做 4 次 bounce。每次命中后按材质选择 diffuse 或 metal，显式采样 sun light 和 sky dome light，再把 `colorMask` 乘上表面颜色继续弹射，形成间接光。主函数从上一帧 buffer 读累计值，第一帧清零，然后 `data += vec4(calculateColor(ro, rd), 1.0)`。Image pass 把累计颜色除以样本数，做 tone map、gamma 和 vignette。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

学习要点：
- 这条是渐进式 Monte Carlo/path tracing 结构课，不是普通直接光照 SDF shader。
- Buffer A 每帧每像素只打一条随机路径并累加到历史 buffer，Image pass 用 `rgb/a` 显示逐渐收敛的均值。
- 随机数、半球采样方向、SDF sphere tracing 求交、显式 sun/sky 采样和 bounce 吞吐量构成完整闭环。
- 每个命中点主动估计太阳与天空可见性，再继续随机反弹，能引出 next-event estimation 的降噪意义。
- 随机质量、样本数和帧累积直接决定噪点与偏差，本地有限帧截图不代表长时间收敛质量。

练习方向：
- 第一阶段建立渐进累积框架。写一个每帧每像素 1 sample 的 Buffer A，把 sample count 存进 alpha，Image pass 用 `rgb/a` 求均值；同时输出 sample count、首帧随机种子、当前帧贡献和累积均值四个调试视图。
- 第二阶段做最小 SDF 路径追踪场景。用平面和球体作为唯一几何，先只实现一次 diffuse 半球 bounce，单独显示 first hit normal、albedo、命中距离和是否 miss sky。把几何求交和路径积分分开读。
- 第三阶段加入多 bounce throughput。用 `colorMask` 或 throughput 记录每次反弹后的能量衰减，把 bounce 0、1、2、3 的贡献分别输出。学习者要理解路径颜色不是每次独立算出来的，而是被前面材质不断乘掉。
- 第四阶段加入显式太阳采样。每个命中点主动采样 sun 和 sky dome，再用 shadow 查询可见性；用相同帧数对比“只靠随机路径碰到光源”和“next-event estimation”在噪点、阴影和收敛速度上的差异。
- 第五阶段加入材质分支。分别做 diffuse、metal mirror、rough metal 和不同 albedo，把反射方向、粗糙扰动、throughput 和最终贡献输出。通过这个练习解释材质如何改变路径方向和能量分布。
- 第六阶段研究随机数质量。更换 hash、frame seed、pixel seed、blue-noise/white-noise 输入和半球采样策略，保存同样帧数下的噪点差异。要区分方差、偏差、条纹相关和低频闪烁。
- 第七阶段做收敛曲线。输出 1、4、16、64、256、1024 帧的同一视角截图，记录噪声下降、暗部收敛、caustic 缺失和小光源难采样问题。有限帧静态样张不能代表长时间 path tracing 质量。
- 第八阶段整理原创最小 path tracer。受限源码只作为结构学习材料；可复用练习应另写累积 buffer、SDF 求交、显式光源采样、随机 bounce、throughput 和 tone mapping 这些概念，不复制原实现。

### 学习拆解与前端展示补充

- 这篇应作为渐进式 Monte Carlo/path tracing 结构页。前端要突出受限源码边界，只展示结构、链接和未改截图。
- 累积框架要可见：当前帧 sample、历史 buffer、alpha sample count、`rgb/a` 均值、tone map/gamma/vignette。
- 路径状态要拆：随机种子、first hit、normal、material、throughput、sun/sky 直接光、bounce 方向和每次贡献。
- 收敛要用时间轴：1/4/16/64/256/1024 帧截图、噪声下降、暗部收敛、小光源方差和随机数质量对照。
- 前端展示建议：做成“Basic Montecarlo 渐进路径追踪页”，包含累积 buffer、bounce 路径调试、next-event estimation 对照、随机质量测试和严格受限授权提示。

## 其他信息

### 可复用技巧

- path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。
- 将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 `rgb/a` 得到收敛结果。
- 低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

### 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

### 二次复查记录

这篇是渐进式 path tracing 的基础课，适合放在“Monte Carlo 积分为什么需要累积”的章节。它和单帧多采样 path tracer 不同：Buffer A 每帧只给每个像素打一条随机路径，然后把颜色累加到上一帧 buffer，Image pass 再用 `rgb/a` 得到均值。这种结构让学习者直接看到样本数、噪声和收敛之间的关系，也解释了为什么预览截图会带噪点。

源码层次可以拆成五层。第一层是随机数：`srand(ivec2(fragCoord), iFrame)` 把像素和帧号混成旧式 `rand()` 种子。第二层是采样方向：`cosineDirection(nor)` 做漫反射半球采样，`uniformVector()` 给金属粗糙反射和天空采样使用。第三层是几何：`map()` 用重复盒分形、一个金属小球和地面组成 SDF，`intersect()` 仍然用 sphere tracing 找最近命中。第四层是每个命中点的显式光照：太阳方向与天空方向都被直接采样，并通过 `shadow()` 判断遮挡。第五层才是 bounce：`colorMask` 乘上表面颜色后，漫反射随机半球继续，金属沿反射方向加粗糙扰动继续。

`calculateColor()` 最多做 4 次 bounce，但它不是纯粹“打到光源才有贡献”的 naive path tracer；每个顶点都会显式估计 sun 和 sky dome 的直接光，再继续随机弹射收集间接光。这能在教学上引出 next-event estimation 的动机：完全靠路径偶然命中小光源会非常慢，而在每个表面点主动问一次“光源从这里可见吗”可以大幅降噪。它还保留了雾化远景 `ff = exp2(-0.2*fdis)` 和 Image pass 的 tone map/gamma/vignette，说明 path tracing 输出仍然需要显示映射。

它的独特亮点是“最少工程包住完整路径追踪闭环”：SDF 求交、显式直接光、随机 bounce、逐帧累积、显示平均都在一处。局限也必须严肃标注：源码声明非常严格，只能作为链接和截图层面的教育参考；同时它使用旧式随机数，作者也提示随机质量会影响噪声与偏差。我们的手册应讲思想和结构，不应把源码当可复用素材。

### 质量审计记录

审计结论：这篇应归入 progressive Monte Carlo path tracing / SDF intersection / restricted educational reference。它是路径追踪结构课，不是普通 SDF 光照 shader。

教学手册中建议按闭环讲：Buffer A 每帧每像素打一条随机路径，`srand(ivec2(fragCoord), iFrame)` 初始化随机数，`intersect` 用 sphere tracing 找 SDF 命中；每个顶点显式采样 sun 和 sky dome，用 `shadow` 做遮挡；diffuse 用 `cosineDirection(nor)` 继续弹射，metal 用反射加 `uniformVector` 粗糙扰动；`colorMask` 累乘路径吞吐，最终把 `vec4(calculateColor(...),1)` 累加到 buffer。Image pass 用 `rgb/a` 求均值，再 tone map、gamma 和 vignette。

质量边界：源码明确禁止托管、展示、分发、商业/非商业项目、NFT 和 AI 训练，只能作为链接、归纳和未改截图层面的教育参考。知识库应讲 Monte Carlo 累积、显式直接光和随机 bounce 的思想，不复用源码。
