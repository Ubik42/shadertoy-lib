# Photoreal Clouds

```yaml
id: tlcSzs
name: Photoreal Clouds
author: TekF
source_url: https://www.shadertoy.com/view/tlcSzs
local_folder: assets/love-top-1000/000181-tlcSzs-Photoreal_Clouds
render_sample: artifacts/render-samples/tlcSzs-Photoreal_Clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个逐帧累积中的云层光传输场景：蓝天与白云占据主体，前景有棕色实心球/巨型环面遮挡，底部是绿色地面和地平线。画面有明显 Monte Carlo 噪声，但云体的逆光、阴影和地面反照已经能看出多次散射的目标。

## 代码理解

三 pass：Common 放随机哈希、连续 3D noise 和 Catmull-Rom 采样；Buffer A 做随机介质 marcher 并自反馈累积；Image 对累积 HDR buffer 做 tone mapping。

核心抽象是 `ScatterData`，把每个空间点的介质写成 `scatter`、`tint`、`emission`、`scatterTint`、`eccentricity`。`SampleMedia` 用多层 `Noise` 生成云的 SDF，叠加地面和测试物体/环面，把空气、云、地面和物体都看作不同密度的介质。Buffer A 对每个像素跑多个随机 pass，每条 ray 最多 march 150 步；遇到散射事件时，一部分概率直接采样太阳方向并进入 shadow loop，另一部分用 `SphereMap` 生成随机散射方向并按 eccentricity 偏置。最后把 emission 写回 buffer，并在鼠标未按下时和上一帧累积。

Image pass 把 `fragColour.rgb / fragColour.a` 的平均辐射做自定义 HDR-to-LDR 曲线，支持低样本 mosaic preview 和降分辨率时的 Catmull-Rom 重建。

## 重写简介

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

## 可复用技巧

- 把体积、地面和固体统一成 `ScatterData`，能让材质切换只发生在采样函数里。
- 多次散射可以写成随机方向改变，而不是显式 bounce 树。
- Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。
- 低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

## 局限

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 `directLightProportion` 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。

## 二次复查记录

这篇应放在“高级体积路径追踪/云体多次散射”章节，而不是普通 procedural cloud。它的目标不是用几次密度积分快速画一朵云，而是在 Shadertoy 里模拟光在空气、云、地面和固体之间随机散射的过程。学习顺序上，它应该排在基础体积 raymarch、单次散射和相函数之后，用来讨论为什么多次散射会昂贵、为什么需要逐帧累积，以及为什么能量校正很容易出问题。

`ScatterData` 是最重要的抽象：`scatter` 表示每米发生散射的概率，`tint` 表示穿过介质后的吸收/透射颜色，`emission` 表示自发光，`scatterTint` 表示散射后光的颜色，`eccentricity` 表示相函数偏向。`SampleMedia(pos)` 把空气、云、地面和固体都返回成这个结构。云本体先用 `pos.y*pos.y` 做上下不对称的基础 SDF，让云底更平，再叠加低频边界 noise 和多层高频边缘 noise；地面与球/环面也被视为极高密度介质混进同一套模型。

Buffer A 的 marcher 不是“固定方向积分一次密度”。每条 ray 先在介质中前进，按 `pow(1-scatter.scatter, pointH) < rand()` 随机决定是否发生散射事件；发生后，一部分概率变成指向太阳的 direct-light ray，随后进入不再散射的 shadow loop，另一部分用 `SphereMap(rand2())` 生成新方向，并按 `eccentricity` 把方向偏向/背向当前 ray。这样它用随机改向代替显式嵌套 bounce loop，能表达云层间的反照和地面/物体参与的光传输，但必须依赖大量样本收敛。

Image pass 的职责也很工程化：Buffer A 存的是累计的 `rgb` 和样本数 `a`，Image 先做平均，再套自定义 HDR-to-LDR 曲线；低样本时还可用 mosaic preview 或降分辨率 Catmull-Rom 重建改善观感。它的独特亮点是把“介质定义、随机散射、直接光 shadow、逐帧累计、tone mapping”拆成一条完整链路。局限也要在教学里讲清楚：`directLightProportion` 会影响亮度说明估计并不完全无偏，bounce 能量有 clamp 防噪点，单帧噪声高，预览端需要把它标为高成本累积型案例。

## 质量审计记录

审计结论：这篇应归入 CC BY-SA high-cost volumetric path tracing / unified ScatterData media model / progressive cloud multiple scattering。它是高级体积光传输样本，不是快速程序云贴图。

教学手册中建议以 `ScatterData` 为主轴：空气、云、地面、球和环面都由 `SampleMedia` 返回 scatter、tint、emission、scatterTint、eccentricity；Buffer A 每像素跑随机 marcher，在 150 步内按局部散射概率随机改向，部分样本转向太阳并进入 shadow loop，其他样本用 `SphereMap` 和 eccentricity 生成新方向。每帧把 radiance 和 sample count 累积到自反馈 buffer，Image pass 再平均、mosaic preview/Catmull-Rom 重建和 HDR-to-LDR tone mapping。

质量边界：源码标注 Creative Commons Attribution-ShareAlike 4.0。作者注释已指出 `directLightProportion` 会影响亮度，说明估计不是完全无偏；还用 clamp 抑制少见多次散射噪点。它必须标成多帧收敛、高噪声、高成本案例，不能拿单帧截图评价云体质量。
