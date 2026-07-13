# A faster triangle noise

```yaml
id: 4t2SDh
name: A faster triangle noise
author: TomF
source_url: https://www.shadertoy.com/view/4t2SDh
local_folder: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise
thumbnail: assets/love-top-1000/000131-4t2SDh-A_faster_triangle_noise/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_triangle_noise_distribution_deep
```

## 简介

一个随机分布可视化 shader。它对比一次均匀随机、两次平均三角分布、一次采样近似三角分布、三次平均和四次平均五种方法，并在画面底部实时绘制直方图。核心价值是展示“随机噪声的分布”如何影响 dithering 和噪声观感，以及如何用非线性重映射减少 RNG 调用。

在学习地图里，它应作为随机数章节的基础补充：hash 输出是否均匀只是第一步，很多视觉问题还取决于你需要均匀、三角、类高斯还是反向分布。

## 视觉理解

缩略图是五个竖向分区的随机噪声对比图，上半部分显示不同随机分布生成的灰度噪声，下半部分显示对应直方图。左侧第一列接近均匀噪声，后面几列逐渐呈现中间值更集中的三角/类高斯分布。黑色竖线把五种方法分开，底部直方图直接说明“噪声值分布”比单帧纹理外观更重要。

这不是材质、光照或自然图案，而是随机数分布教学。标题里的 triangle noise 指两个均匀随机数相加平均后得到的三角分布。作者还提供了 `n2rand_faster`，试图用一次随机采样变换出近似三角分布，避免第二次 RNG 调用。

它适合放在“随机分布与 dithering”章节。很多 shader 只讨论 hash 是否随机，却忽略随机值的分布；这个案例通过直方图让差异可见。

## 代码理解与教学拆解

### 当前代码阅读

`nrand(n)` 是基础 hash：`fract(sin(dot(n,vec2(...)))*43758.5453)`，输出 [0,1) 均匀随机数。后续函数都建立在它上面：

- `n1rand`：一次随机采样，保持均匀分布。
- `n2rand`：两次采样平均，形成三角分布。
- `n2rand_faster`：一次采样通过非线性变换近似三角分布。
- `n3rand`、`n4rand`：三次/四次采样平均，进一步向中心集中。
- `n4rand_inv`：把四次平均后的集中分布再做反向混合，生成不同形态。

最值得看的函数是 `n2rand_faster`。它先把 `nrnd0` 映射到 [-1,1]：

```glsl
float orig = nrnd0*2.0 - 1.0;
nrnd0 = orig * inversesqrt(abs(orig));
nrnd0 = max(-1.0, nrnd0);
nrnd0 = nrnd0 - sign(orig) + 0.5;
```

这段不是再取一个随机数，而是把均匀随机变量通过非线性函数重映射，使输出更倾向中间值。代码注释提醒 `0*rsqrt(0)` 会产生 NaN，因此用 `max(-1.0, nrnd0)` 兜底。它返回的范围原本可到 [-0.5,1.5]，对 dithering 有用；为了直方图显示，又映射回 [0,1]。

`histogram` 是教学可视化核心。它把当前列的 x 坐标映射到 32 个 bucket，对每个 bucket 采样 1024 次随机数，统计落入区间的比例，并画在底部 1/4 高度区域。这样每种随机函数的概率分布直接被画出来。

`mainImage` 根据 `uv.x` 把画面分成五列，分别调用五种随机函数。上方显示随机灰度噪声，下方用 `histogram` 覆盖成统计图，竖线和横线用于分隔区域。

### 教学拆解

建议按五步读：

1. 先读 `nrand`。它是所有分布变体的基础均匀随机。
2. 再读 `n2rand`。两个均匀随机数平均为什么会让中间值更常见。
3. 再读 `n2rand_faster`。它展示了用一次随机数加非线性变换近似三角分布。
4. 再读 `histogram`。直方图让分布差异可见，而不是只看噪声贴图。
5. 最后读 `mainImage` 分栏逻辑。五列上图下图分别对应样本外观和统计分布。

练习时可以把 `ITER_PER_BUCKET` 调低看直方图变噪；也可以把 `n2rand_faster` 换成自己的 remap 函数，观察分布如何变化。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

一个随机分布可视化 shader。它对比一次均匀随机、两次平均三角分布、一次采样近似三角分布、三次平均和四次平均五种方法，并在画面底部实时绘制直方图。核心价值是展示“随机噪声的分布”如何影响 dithering 和噪声观感，以及如何用非线性重映射减少 RNG 调用。

在学习地图里，它应作为随机数章节的基础补充：hash 输出是否均匀只是第一步，很多视觉问题还取决于你需要均匀、三角、类高斯还是反向分布。

学习要点：
- 这篇是随机分布诊断工具，不是材质效果；上半部分看样本外观，下半部分看概率直方图。
- `nrand` 是均匀 hash，`n2rand/n3rand/n4rand` 通过多次均匀采样平均，让值逐步向中心集中。
- `n2rand_faster` 用一次随机数加非线性 remap 近似三角分布，目的是减少额外 RNG 调用。
- 分布变换需要处理 `0*rsqrt(0)` 这类 NaN 和输出范围问题，视觉显示时再映射回 [0,1]。
- `histogram` 每 bucket 采样大量随机数，成本高但非常适合判断 dithering、TAA jitter 和颗粒扰动是否偏斜。

练习方向：
- 第一阶段先画均匀 hash 基线。显示 `nrand()` 噪声图、32 桶直方图、均值和方差；确认 hash 输出是否近似均匀。
- 第二阶段比较多样本平均。给两次、三次、四次均匀采样平均分别画噪声图与直方图，让同屏同时显示“看起来的噪声”和“实际概率分布”。
- 第三阶段实现一次采样三角 remap。专门检查 `0 * rsqrt(0)`、输出超出 `[0,1]`、NaN 传播和平台差异，把修正前后直方图并排显示；理解分布变换的数值边界。
- 第四阶段调 histogram 成本。把 `ITER_PER_BUCKET` 设为 64、256、1024，观察统计噪声、直方图稳定性和每像素成本；明确 histogram 是教学诊断工具，不应直接放进生产材质。
- 第五阶段设计自定义分布。实现反向分布、双峰分布、偏暗分布和偏亮分布，验证直方图是否符合预期；再把同一分布用于亮度抖动，看视觉颗粒如何变化。
- 第六阶段做用途测试。把均匀、三角、类高斯、自定义分布用于 dithering、TAA jitter、胶片颗粒、随机阈值遮罩，对比偏色、闪烁、细节保留和采样偏差。
- 第七阶段写随机数诊断清单。记录 RNG 调用次数、输出范围、NaN 风险、PDF 形状、直方图稳定性和目标用途；把分布选择变成可检查工程步骤。
- 最后标注源码许可不明，复用前需要授权过滤；该条作为 random distribution diagnostics，而不是视觉成品。

### 学习拆解与前端展示补充

- 增加 distribution comparison inspector。并排显示 `nrand`、`n2rand`、`n2rand_faster`、`n3rand`、`n4rand` 的噪声图、均值、方差、峰度倾向和 bucket 命中比例，让学习者区分“看起来随机”和“概率分布不同”。
- 做 `n2rand_faster` remap 调试。显示 `orig` 从 `[0,1]` 到 `[-1,1]` 的映射、`orig*inversesqrt(abs(orig))` 曲线、`0*rsqrt(0)` NaN 风险、输出超界范围和显示用归一化。
- 建 histogram cost panel。把 `ITER_PER_BUCKET` 做成 64/256/1024/4096 档位，对比直方图稳定性、统计噪声、每像素循环成本和教学诊断/生产材质的边界。
- 做 dither usage lab。把均匀、三角、类高斯、反向分布分别用于阈值抖动、胶片颗粒、TAA jitter 和颜色扰动，观察偏色、闪烁、颗粒集中和暗部保留差异。
- 前端展示建议：提供 noise/histogram split view、distribution picker、remap-curve debugger、NaN/range warning overlay、ITER_PER_BUCKET slider、dither-usecase tabs、license-unknown badge 和“随机分布诊断工具非视觉成品 shader”提示。

## 其他信息

### 可复用技巧

- 多个均匀随机数平均会自然形成更集中分布。
- 一次随机数也可以通过非线性 remap 改变分布，但要注意 NaN 和范围。
- 给噪声算法配直方图，比只看纹理更能发现偏差。
- Dithering 有时需要超出 [0,1] 的扰动范围，显示时再映射回去。

### 局限

- 源码未看到明确许可声明，复用时需要做授权过滤。
- `histogram` 为了可视化每像素循环 1024 次，不应照搬到实时材质路径。
- `n2rand_faster` 是否更快取决于目标平台的 RNG 和 `inversesqrt` 成本。

### 二次复查记录

这条应放在“随机数分布比随机外观更重要”的章节。`nrand()` 是基础均匀 hash，`n2rand()` 用两个均匀随机数平均得到三角分布，`n3rand/n4rand` 继续让值向中间集中。它用同屏噪声和直方图告诉学习者：同样看起来是随机灰度，概率分布不同，dithering、颗粒、抖动和颜色扰动的观感会完全不同。

`n2rand_faster()` 是最值得讨论的函数。它只取一次均匀随机数，把它映射到 [-1,1] 后通过 `orig*inversesqrt(abs(orig))` 做非线性重映射，近似出三角分布倾向。这里的技术点不是公式多优雅，而是“用分布变换替代额外 RNG 调用”；同时也要注意 `0*rsqrt(0)` 的 NaN 风险和输出范围处理。

`histogram()` 每个 bucket 采样 1024 次来统计分布，成本很高但非常适合教学可视化。手册中应把它和噪声纹理生成、dither、TAA jitter、随机采样章节互链。改写练习可以保留直方图框架，替换不同 hash/remap 函数，快速判断自己的随机分布是否符合预期。

### 质量审计记录

审计结论：这是随机数分布可视化的基础工具条目，应放在 foundation.hash-random-noise / random distribution diagnostics 节点。它不是材质效果，而是用噪声样本和直方图告诉学习者“随机值的概率分布”会直接影响 dithering、采样抖动和颗粒观感。

教学拆解应围绕五种分布比较：`nrand()` 是均匀 hash；`n2rand()` 用两次均匀采样平均得到三角分布；`n3rand/n4rand` 进一步向中心集中；`n2rand_faster()` 用一次随机数加非线性 remap 近似三角分布，展示用分布变换替代额外 RNG 调用的思路。`histogram()` 虽然很贵，但它把每种函数的概率分布画出来，是建立噪声判断能力的关键。

质量边界：源码未见明确许可，复用应做授权过滤；直方图统计循环不适合直接放进生产材质。手册中应把它作为 noise/dither/TAA jitter 的诊断练习，而不是视觉成品。
