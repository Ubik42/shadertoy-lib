# Voronoise

```yaml
id: Xd23Dh
name: Voronoise
author: iq
source_url: https://www.shadertoy.com/view/Xd23Dh
local_folder: assets/love-top-1000/000344-Xd23Dh-Voronoise
render_sample: artifacts/render-samples/Xd23Dh-Voronoise.png
deep_status: reviewed_visual_and_code_mit_voronoise_noise_family_quality
```

## 简介

一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。

## 视觉理解

截图是灰度软细胞噪声。它不像硬边 Voronoi，也不像普通 Perlin，画面是模糊的块状细胞、暗洞和柔软过渡的混合。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是 IQ 对 cell noise、Perlin noise、Voronoi 的泛化演示。`hash3` 给每个网格点生成二维偏移和一个随机值。`voronoise(p,u,v)` 会遍历当前格子周围 5x5 邻域，计算 jittered feature point 到采样点的距离，并用一个随 `v` 变化的幂权重 `k` 做加权平均。

参数 `u` 控制 feature point 在格子内的偏移量，从规则格到强随机；参数 `v` 控制权重尖锐程度，从接近 cell/Voronoi 到更平滑的噪声。`mainImage` 默认让两个参数随时间变化，鼠标按下时可手动控制。

### 教学拆解建议

- 可补“cellnoise / perlin-like / voronoi / voronoise”四象限图。
- 许可证为 MIT，复用说明里保留版权声明。
- 与 `Voronoi - distances` 和 `Perspex Web Lattice` 做概念对照。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制。难度 2，定位：教程样本。

学习说明：

一个 Voronoi 与噪声之间的连续泛化函数。它对邻近网格 feature point 的随机值按距离加权平均，并用两个参数控制点的抖动程度和距离权重尖锐度，从而在细胞噪声、平滑噪声和 Voronoi 感之间过渡。

学习要点：
- `Voronoise` 不是只取最近 feature point，而是对邻域 feature point 携带的随机值做距离加权平均。
- `hash3` 的 `xy` 是 cell 内 feature point 偏移，`z` 是该点的随机标量；一个函数同时提供几何位置和纹理值。
- `u` 控制 feature point 从规则格点到随机抖动，`v` 通过 `k = 1 + 63*pow(1-v,6)` 控制权重尖锐度。
- `pattern(0,0)/(0,1)/(1,0)/(1,1)` 可以形成 cell noise、平滑噪声、Voronoi 和 Voronoise 的四象限对照。
- 5x5 邻域让结果稳定但成本较高，多 octave 高频复用时要控制层数和采样预算。

练习方向：
- 第一阶段先实现 `hash3(cell)` 并拆开看。分别可视化 feature point 偏移 `xy`、随机标量 `z`、点在格子内的位置分布和相邻格子的随机连续性；确认一个 hash 同时提供几何位置和纹理值。
- 第二阶段写 5x5 邻域遍历。先只显示最近距离、最近 feature point id 和 cell 边界，再显示所有邻域点到当前像素的距离权重；学习成本最高的部分是理解“邻域点集”而不是最终灰度。
- 第三阶段从 Voronoi 距离切换到 Voronoise 值。先做最近点距离/最近 id 版本，再改成按距离权重混合随机值 `z`；对比“几何边界感”和“连续纹理值”的差异。
- 第四阶段扫参数平面。把 `u` 绑定到 feature point jitter，把 `v` 绑定到权重尖锐度 `k = 1 + 63 * pow(1-v, 6)`，用鼠标或滑杆扫完整参数平面，保存 cell noise、平滑噪声、Voronoi、Voronoise 四个端点。
- 第五阶段做四象限教学图。用 `pattern(0,0)/(0,1)/(1,0)/(1,1)` 或等价参数展示四种噪声族关系，并写清每个象限的 feature point 分布、权重形状和视觉特征。
- 第六阶段测试邻域成本。比较 3x3、5x5、降采样、多 octave 叠加时的边界稳定性、纹理质量和帧率；Voronoise 复用价值高，但 25 点邻域在高频多层材质里要控制预算。
- 第七阶段做材质化实验。在基础函数外加调色、阈值、域扭曲、少量 fBM 或 normal 估计，分别生成岩石、皮肤、泡沫、细胞组织四类预览；记录哪些外观来自 Voronoise 本体，哪些来自后续映射。
- 最后把它和 `Voronoi - distances` 并列教学：那篇讲距离、边界和 cell 几何，本篇讲 feature point 随机值如何通过距离权重混合成连续纹理。

## 其他信息

### 可复用技巧

- 遍历邻域 feature point 后不只取最近点，也可以按距离权重平均随机值。
- `u` 控制点位 jitter，`v` 控制权重 sharpness，是很干净的噪声参数化方式。
- 鼠标映射参数空间适合做程序纹理教学/调参界面。

### 局限

- 这是基础噪声函数演示，没有场景或材质语义。
- 5x5 邻域比简单 value noise 或 classic Voronoi 更贵。
- 输出是单通道灰度，实际美术使用还需要调色、域扭曲或分层。

### 二次复查记录

这篇适合放在“程序噪声谱系 / Voronoi 与 Perlin 的中间态”章节。它的核心不是画出某种材质，而是提供一个参数化观点：cell noise、Perlin-like noise、Voronoi 都可以看成同一个邻域特征点加权函数的不同参数端点。

`hash3()` 给每个整数格点生成三维随机值，其中 `xy` 是 feature point 在 cell 内的偏移，`z` 是该点携带的随机标量。`voronoise(p,u,v)` 遍历 5x5 邻域，计算 jittered feature point 到当前采样点的距离，然后按距离权重累加 `o.z`，最后返回 `a.x/a.y`。

两个参数很清晰。`u` 乘在 feature point 偏移上，`u=0` 时点固定在格点，`u=1` 时变成随机 Voronoi 点；`v` 通过 `k = 1 + 63*pow(1-v,6)` 控制权重尖锐程度，低 v 更接近硬 cell，高 v 更平滑。作者注释里给出的关系可以作为手册公式：cellnoise = pattern(0,0)，perlin = pattern(0,1)，voronoi = pattern(1,0)，voronoise = pattern(1,1)。

这篇应和 `Voronoi - distances` 区分。`Voronoi - distances` 解决 cell 边界距离和等距线的几何问题；`Voronoise` 解决“如何把 feature point 的随机值连续混合成噪声”的纹理问题。二者都扫邻域，但目的不同。

复用时要记住它比较贵：5x5 邻域共 25 个 feature point，每个点有 smoothstep、pow 和加权。适合作为高质量基础纹理或教学参数空间，不适合作为每像素多层高频实时噪声的唯一方案。

### 质量审计记录

这篇的学习定位应明确为“程序噪声谱系”，不是材质、场景或特效成品。画面只是灰度噪声预览，真正的知识点是把 feature point 的抖动幅度和距离权重尖锐度参数化，从而在 cell noise、Perlin-like smooth noise、Voronoi 和 Voronoise 之间连续过渡。

源码核心集中在 `hash3()` 与 `voronoise(p,u,v)`。`hash3` 给整数格点生成 feature point 的局部偏移和随机标量；`voronoise` 扫 5x5 邻域，计算 jittered point 到采样点的距离，用 `k = 1 + 63*pow(1-v,6)` 改变权重衰减，再输出随机标量的加权平均。`u` 控制点是否贴在格点或自由抖动，`v` 控制结果是硬 cell 还是柔和混合。

教材里应把它放在 `Voronoi - distances` 之前或并列比较：前者讲距离、边界和 cell 几何，本篇讲特征点随机值如何混合成连续纹理。复用价值很高，但它默认 25 点邻域，作为基础纹理可以，作为多 octave 高频实时材质需要预算成本。

授权边界清楚：源码标注 MIT，进入知识库和示例代码时应保留版权和许可声明。
