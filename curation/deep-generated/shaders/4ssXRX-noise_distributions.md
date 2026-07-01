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
