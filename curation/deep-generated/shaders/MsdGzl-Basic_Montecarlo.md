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
