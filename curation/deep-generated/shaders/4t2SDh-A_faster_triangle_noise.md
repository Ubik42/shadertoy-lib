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
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是五个竖向分区的随机噪声对比图，上半部分显示不同随机分布生成的灰度噪声，下半部分显示对应直方图。左侧第一列接近均匀噪声，后面几列逐渐呈现中间值更集中的三角/类高斯分布。黑色竖线把五种方法分开，底部直方图直接说明“噪声值分布”比单帧纹理外观更重要。

这不是材质、光照或自然图案，而是随机数分布教学。标题里的 triangle noise 指两个均匀随机数相加平均后得到的三角分布。作者还提供了 `n2rand_faster`，试图用一次随机采样变换出近似三角分布，避免第二次 RNG 调用。

它适合放在“随机分布与 dithering”章节。很多 shader 只讨论 hash 是否随机，却忽略随机值的分布；这个案例通过直方图让差异可见。

## 代码理解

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

## 重写简介

一个随机分布可视化 shader。它对比一次均匀随机、两次平均三角分布、一次采样近似三角分布、三次平均和四次平均五种方法，并在画面底部实时绘制直方图。核心价值是展示“随机噪声的分布”如何影响 dithering 和噪声观感，以及如何用非线性重映射减少 RNG 调用。

在学习地图里，它应作为随机数章节的基础补充：hash 输出是否均匀只是第一步，很多视觉问题还取决于你需要均匀、三角、类高斯还是反向分布。

## 教学拆解

建议按五步读：

1. 先读 `nrand`。它是所有分布变体的基础均匀随机。
2. 再读 `n2rand`。两个均匀随机数平均为什么会让中间值更常见。
3. 再读 `n2rand_faster`。它展示了用一次随机数加非线性变换近似三角分布。
4. 再读 `histogram`。直方图让分布差异可见，而不是只看噪声贴图。
5. 最后读 `mainImage` 分栏逻辑。五列上图下图分别对应样本外观和统计分布。

练习时可以把 `ITER_PER_BUCKET` 调低看直方图变噪；也可以把 `n2rand_faster` 换成自己的 remap 函数，观察分布如何变化。

## 可复用技巧

- 多个均匀随机数平均会自然形成更集中分布。
- 一次随机数也可以通过非线性 remap 改变分布，但要注意 NaN 和范围。
- 给噪声算法配直方图，比只看纹理更能发现偏差。
- Dithering 有时需要超出 [0,1] 的扰动范围，显示时再映射回去。

## 局限

- 源码未看到明确许可声明，复用时需要做授权过滤。
- `histogram` 为了可视化每像素循环 1024 次，不应照搬到实时材质路径。
- `n2rand_faster` 是否更快取决于目标平台的 RNG 和 `inversesqrt` 成本。
