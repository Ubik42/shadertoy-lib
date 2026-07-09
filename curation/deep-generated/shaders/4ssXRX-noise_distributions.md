# noise distributions

```yaml
id: 4ssXRX
name: noise distributions
author: hornet
source_url: https://www.shadertoy.com/view/4ssXRX
local_folder: assets/love-top-1000/000213-4ssXRX-noise_distributions
render_sample: artifacts/render-samples/4ssXRX-noise_distributions.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图分成四个竖栏，上半部分显示不同随机分布的噪声纹理，下半部分显示对应直方图。从左到右噪声越来越集中，直方图从接近均匀到三角形，再到更像高斯峰形。

## 代码理解

代码先实现 PCG 风格的 `pcg2d/pcg3d`，再包装成 `nrand` 均匀随机。`n1rand` 直接返回一个均匀样本；`n2rand` 平均两个样本得到三角分布倾向；`n4rand`、`n8rand` 平均更多独立样本，按中心极限定理逐步接近高斯形。`n4rand_ss` 还给出 Box-Muller 风格的替代高斯写法。

`histogram` 通过多次采样统计每个区间的命中数量，下半区画柱状图。主函数按屏幕横向四栏选择 n1/n2/n4/n8，同一 shader 同时展示纹理观感和统计分布。描述里还提到它和 banding in games 的材料相关，说明用途偏 dithering/noise 设计。

## 重写简介

一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。

## 可复用技巧

- 对噪声算法，画直方图比只看纹理更能说明分布差异。
- 多个独立均匀样本求平均是构造近似高斯噪声的直观方法。
- 这种条目应归为“随机数/分布/抖动基础”，不是普通灰度纹理。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 统计直方图是有限采样估计，画面会随时间/seed 有轻微变化。

## 二次复查记录

这条应作为“随机数分布基础”的教材条目。很多 shader 学习只讲 hash/noise 怎么生成，却很少讲生成值服从什么分布；这条直接把均匀分布、两个样本平均、四个样本平均、八个样本平均放在四栏中比较，并在下方实时画直方图。它能把“噪声看起来更柔和”解释为概率密度向中间集中，而不是玄学调参。

源码同时提供了 PCG 风格的 `pcg2d/pcg3d` 和传统 hash 备选，默认用 PCG 生成 `[0,1)` 的 uniform random。`n2rand/n4rand/n8rand` 只是把多个独立均匀样本求平均，但根据中心极限定理，样本数越多，分布越接近中间高、两端低的钟形。`histogram` 每个 bucket 采 4096 次，虽然成本不适合生产，但非常适合教学验证。

学习手册里应把它连接到 dithering、film grain、随机采样、blue-noise 之前。先让读者理解“随机值的 PDF 会改变画面观感”，后续再讨论空间相关性、频谱和采样序列。

## 后续复查重点

- 标签建议：随机分布、PCG hash、uniform noise、近似 Gaussian、直方图、dithering 基础。
- 教学中应强调：这是分布演示，不是 texture noise 或 fBm 云噪声。
- 可加入练习：把平均样本数改成 3/5/16，观察直方图和纹理颗粒变化。

## 质量审计记录

审计结论：这篇应归入 random distribution fundamentals / PCG hash teaching / histogram-verified dithering noise。它不是噪声纹理效果，而是解释随机值概率分布如何改变画面颗粒感。

教学手册中建议按统计实验讲：`pcg2d/pcg3d` 先提供 uniform random，`n1rand` 保持均匀分布，`n2rand` 平均两个独立样本形成三角分布，`n4rand/n8rand` 平均更多样本后逐步接近高斯形。`histogram` 每个 bucket 采 4096 次，把下半屏画成直方图；上半屏显示同一分布作为纹理时的颗粒观感。它很适合放在 dithering、film grain、随机采样之前。

质量边界：源码未见明确许可证。`histogram` 的高采样统计是教学展示，不适合生产实时路径；学习书应强调“随机分布/PDF”与“空间噪声/频谱/fBm”是不同概念。
