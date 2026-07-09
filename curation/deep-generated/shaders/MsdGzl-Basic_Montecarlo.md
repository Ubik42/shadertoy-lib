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

## 视觉判断

截图是带强烈噪点的路径追踪画面：重复分形/盒体结构形成室内峡谷，中央有金属球，阳光从上方照入并在地面产生间接照明。噪点不是渲染失败，而是每像素每帧一条路径、逐帧累积尚未完全收敛的结果。

## 代码理解

Buffer A 是 path tracer。`srand` 用像素坐标和帧号初始化旧式随机数，`cosineDirection` 采样半球漫反射方向，`uniformVector` 用于金属粗糙反射。`map` 构造重复盒体和一个小球/地面，`intersect` 仍然用 sphere tracing 找第一个 SDF 命中。

`calculateColor` 最多做 4 次 bounce。每次命中后按材质选择 diffuse 或 metal，显式采样 sun light 和 sky dome light，再把 `colorMask` 乘上表面颜色继续弹射，形成间接光。主函数从上一帧 buffer 读累计值，第一帧清零，然后 `data += vec4(calculateColor(ro, rd), 1.0)`。Image pass 把累计颜色除以样本数，做 tone map、gamma 和 vignette。

## 重写简介

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

## 可复用技巧

- path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。
- 将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 `rgb/a` 得到收敛结果。
- 低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

## 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

## 二次复查记录

这篇是渐进式 path tracing 的基础课，适合放在“Monte Carlo 积分为什么需要累积”的章节。它和单帧多采样 path tracer 不同：Buffer A 每帧只给每个像素打一条随机路径，然后把颜色累加到上一帧 buffer，Image pass 再用 `rgb/a` 得到均值。这种结构让学习者直接看到样本数、噪声和收敛之间的关系，也解释了为什么预览截图会带噪点。

源码层次可以拆成五层。第一层是随机数：`srand(ivec2(fragCoord), iFrame)` 把像素和帧号混成旧式 `rand()` 种子。第二层是采样方向：`cosineDirection(nor)` 做漫反射半球采样，`uniformVector()` 给金属粗糙反射和天空采样使用。第三层是几何：`map()` 用重复盒分形、一个金属小球和地面组成 SDF，`intersect()` 仍然用 sphere tracing 找最近命中。第四层是每个命中点的显式光照：太阳方向与天空方向都被直接采样，并通过 `shadow()` 判断遮挡。第五层才是 bounce：`colorMask` 乘上表面颜色后，漫反射随机半球继续，金属沿反射方向加粗糙扰动继续。

`calculateColor()` 最多做 4 次 bounce，但它不是纯粹“打到光源才有贡献”的 naive path tracer；每个顶点都会显式估计 sun 和 sky dome 的直接光，再继续随机弹射收集间接光。这能在教学上引出 next-event estimation 的动机：完全靠路径偶然命中小光源会非常慢，而在每个表面点主动问一次“光源从这里可见吗”可以大幅降噪。它还保留了雾化远景 `ff = exp2(-0.2*fdis)` 和 Image pass 的 tone map/gamma/vignette，说明 path tracing 输出仍然需要显示映射。

它的独特亮点是“最少工程包住完整路径追踪闭环”：SDF 求交、显式直接光、随机 bounce、逐帧累积、显示平均都在一处。局限也必须严肃标注：源码声明非常严格，只能作为链接和截图层面的教育参考；同时它使用旧式随机数，作者也提示随机质量会影响噪声与偏差。我们的手册应讲思想和结构，不应把源码当可复用素材。

## 质量审计记录

审计结论：这篇应归入 progressive Monte Carlo path tracing / SDF intersection / restricted educational reference。它是路径追踪结构课，不是普通 SDF 光照 shader。

教学手册中建议按闭环讲：Buffer A 每帧每像素打一条随机路径，`srand(ivec2(fragCoord), iFrame)` 初始化随机数，`intersect` 用 sphere tracing 找 SDF 命中；每个顶点显式采样 sun 和 sky dome，用 `shadow` 做遮挡；diffuse 用 `cosineDirection(nor)` 继续弹射，metal 用反射加 `uniformVector` 粗糙扰动；`colorMask` 累乘路径吞吐，最终把 `vec4(calculateColor(...),1)` 累加到 buffer。Image pass 用 `rgb/a` 求均值，再 tone map、gamma 和 vignette。

质量边界：源码明确禁止托管、展示、分发、商业/非商业项目、NFT 和 AI 训练，只能作为链接、归纳和未改截图层面的教育参考。知识库应讲 Monte Carlo 累积、显式直接光和随机 bounce 的思想，不复用源码。
