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

## 简介

一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。

## 视觉理解

截图分成四个竖栏，上半部分显示不同随机分布的噪声纹理，下半部分显示对应直方图。从左到右噪声越来越集中，直方图从接近均匀到三角形，再到更像高斯峰形。

## 代码理解与教学拆解

### 当前代码阅读

代码先实现 PCG 风格的 `pcg2d/pcg3d`，再包装成 `nrand` 均匀随机。`n1rand` 直接返回一个均匀样本；`n2rand` 平均两个样本得到三角分布倾向；`n4rand`、`n8rand` 平均更多独立样本，按中心极限定理逐步接近高斯形。`n4rand_ss` 还给出 Box-Muller 风格的替代高斯写法。

`histogram` 通过多次采样统计每个区间的命中数量，下半区画柱状图。主函数按屏幕横向四栏选择 n1/n2/n4/n8，同一 shader 同时展示纹理观感和统计分布。描述里还提到它和 banding in games 的材料相关，说明用途偏 dithering/noise 设计。

### 教学拆解建议

- 标签建议：随机分布、PCG hash、uniform noise、近似 Gaussian、直方图、dithering 基础。
- 教学中应强调：这是分布演示，不是 texture noise 或 fBm 云噪声。
- 可加入练习：把平均样本数改成 3/5/16，观察直方图和纹理颗粒变化。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：教程样本。

学习说明：

一个随机分布教学 shader。它比较均匀随机、两个样本平均、四个样本平均和八个样本平均产生的纹理与直方图，展示如何从 uniform noise 构造 triangular/近似 Gaussian noise。

学习要点：
- 这篇讲的是随机值的概率分布，不是连续 texture noise；同样是噪声，PDF 会直接改变颗粒观感和抖动偏差。
- 直方图比肉眼看纹理更可靠：上半屏显示视觉颗粒，下半屏显示样本落点统计，能把“更柔和”解释成中间概率更高。
- `n1rand` 是 uniform，`n2rand` 平均两个 uniform 形成三角分布，`n4rand/n8rand` 继续平均后逐步接近钟形。
- 多样本平均体现中心极限定理，但代价是更多 hash 调用；它适合教学和特定采样，不是所有噪声都该这么做。
- 分布/PDF、空间相关性、频谱、蓝噪声和 fBM 是不同层级；这篇只解决值域概率形状。

练习方向：
- 第一阶段用同一个 uniform hash 做基线。实现 1 个样本的 `n1rand`，输出灰度纹理、数值范围、均值和方差；确保后面所有变化只改变值域分布，不改变空间采样方式。
- 第二阶段实现 2、4、8 样本平均。把 `n1rand/n2rand/n4rand/n8rand` 画成四列灰度纹理，并标注每列 hash 调用次数；观察多样本平均如何把均匀分布逐渐推向中心集中。
- 第三阶段为每列加实时直方图。下半屏统计 bucket，确认纹理看起来更柔和时，PDF 真的向中间收缩，而不是 gamma、调色或显示对比造成的错觉。
- 第四阶段扩展样本数。把平均样本数改成 3、5、16，记录分布形状、方差、hash 调用成本、颗粒变化和时间动画下的闪烁差异；用这个实验讲中心极限定理的视觉版本。
- 第五阶段做用途对比。把 uniform、triangular、near-Gaussian 三种噪声分别用于 film grain、dithering、随机阈值遮罩和采样 jitter，比较暗部 banding、颗粒感、偏差和主观“柔和”。
- 第六阶段加入 seed 模式。提供 seed 固定、seed 随时间变化、seed 随像素抖动三种模式，观察有限采样直方图随时间的稳定性；强调直方图是估计，不是解析 PDF 本身。
- 第七阶段区分噪声概念层级。写一页对照：随机分布/PDF、空间相关性、插值 noise、fBM、blue noise、频谱特征分别回答不同问题；避免后续把所有“噪声”混成一类。
- 最后把它放在 dithering、film grain、随机采样章节之前，作为概率分布基础课；这里学的是值域统计，不是连续纹理生成。
- 增加 random-PDF inspector。显示 `n1rand/n2rand/n4rand/n8rand` 样本生成、hash 调用次数、均值、方差和理论分布趋势。
- 做 histogram teaching panel。上半屏纹理颗粒、下半屏 bucket 统计、样本数、seed 模式和有限采样抖动同时显示。
- 建样本数扩展实验。支持 1/2/3/4/5/8/16 样本平均，记录分布形状、中心集中程度、成本和动画闪烁。
- 做用途对照。把 uniform、triangular、near-Gaussian 用于 film grain、dithering、随机阈值、jitter，比较颗粒感、banding 和偏差。
- 前端展示建议：提供 PDF/histogram split view、sample-average slider、PCG/hash seed controls、usage comparison presets、noise-concept taxonomy card 和“随机值分布教材非连续 texture noise/fBM”提示。

## 其他信息

### 可复用技巧

- 对噪声算法，画直方图比只看纹理更能说明分布差异。
- 多个独立均匀样本求平均是构造近似高斯噪声的直观方法。
- 这种条目应归为“随机数/分布/抖动基础”，不是普通灰度纹理。

### 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 统计直方图是有限采样估计，画面会随时间/seed 有轻微变化。

### 二次复查记录

这条应作为“随机数分布基础”的教材条目。很多 shader 学习只讲 hash/noise 怎么生成，却很少讲生成值服从什么分布；这条直接把均匀分布、两个样本平均、四个样本平均、八个样本平均放在四栏中比较，并在下方实时画直方图。它能把“噪声看起来更柔和”解释为概率密度向中间集中，而不是玄学调参。

源码同时提供了 PCG 风格的 `pcg2d/pcg3d` 和传统 hash 备选，默认用 PCG 生成 `[0,1)` 的 uniform random。`n2rand/n4rand/n8rand` 只是把多个独立均匀样本求平均，但根据中心极限定理，样本数越多，分布越接近中间高、两端低的钟形。`histogram` 每个 bucket 采 4096 次，虽然成本不适合生产，但非常适合教学验证。

学习手册里应把它连接到 dithering、film grain、随机采样、blue-noise 之前。先让读者理解“随机值的 PDF 会改变画面观感”，后续再讨论空间相关性、频谱和采样序列。

### 质量审计记录

审计结论：这篇应归入 random distribution fundamentals / PCG hash teaching / histogram-verified dithering noise。它不是噪声纹理效果，而是解释随机值概率分布如何改变画面颗粒感。

教学手册中建议按统计实验讲：`pcg2d/pcg3d` 先提供 uniform random，`n1rand` 保持均匀分布，`n2rand` 平均两个独立样本形成三角分布，`n4rand/n8rand` 平均更多样本后逐步接近高斯形。`histogram` 每个 bucket 采 4096 次，把下半屏画成直方图；上半屏显示同一分布作为纹理时的颗粒观感。它很适合放在 dithering、film grain、随机采样之前。

质量边界：源码未见明确许可证。`histogram` 的高采样统计是教学展示，不适合生产实时路径；学习书应强调“随机分布/PDF”与“空间噪声/频谱/fBm”是不同概念。
