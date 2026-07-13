# Single-pass gaussian blur - fast

```yaml
id: ltScRG
name: Single-pass gaussian blur - fast
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ltScRG
local_folder: assets/love-top-1000/000156-ltScRG-Single-pass_gaussian_blur_-_fast
render_sample: artifacts/render-samples/ltScRG-Single-pass_gaussian_blur_-_fast.png
deep_status: reviewed_visual_and_code
```

## 简介

一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。

## 视觉理解

截图是被大半径高斯模糊后的街景/建筑输入图像。画面仍能看出道路和建筑大形，但细节被均匀抹开，中心和边缘都没有明显块状采样。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，是一个高斯模糊优化技巧。作者说明相对普通实现约 16 倍加速，原因是把高斯采样放在中间 mip level 做。常量 `samples=35`，`LOD=2`，所以 `sLOD=1<<LOD=4`。

`gaussian(i)` 是标准二维高斯权重，`sigma=samples*.25`。`blur(sp,U,scale)` 中并不遍历 35x35，而是令 `s=samples/sLOD`，实际循环 `s*s` 次。每个采样偏移 `d=vec2(i%s,i/s)*sLOD - samples/2`，即以 4 像素为步长覆盖原本 35 像素核；采样时使用 `textureLod(..., LOD)`，让 mip level 2 自动提供 4x4 区域的预过滤。

因为采样 mip 后 alpha/权重会一起累积，最后返回 `O/O.a` 做归一化。主函数只把屏幕坐标归一化后调用 `blur(iChannel0, U/iResolution.xy, 1/iChannelResolution[0].xy)`。

### 教学拆解建议

- 标签建议：Gaussian blur、mipmap、textureLod、single pass、filter optimization、sampling tradeoff。
- 手册中建议写出采样数从 `samples^2` 到 `(samples/2^LOD)^2` 的变化。
- 可和 Three Pass DOF 对比：本条优化单张图模糊，DOF 条目用 alpha 控制空间可变模糊。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：教程样本。

学习说明：

一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。

学习要点：
- 大半径 blur 可以在中间 mip level 做，采样数按 2^LOD 近似平方下降。
- textureLod 明确指定 mip，避免自动 LOD 破坏核宽控制。
- 高斯权重仍按原始像素偏移计算，保持核形状语义。
- 输出除以累计 alpha/权重，能修正采样权重总和。

练习方向：
- 第一阶段实现慢速参考。写普通 35x35 高斯核，记录采样数、权重归一化、边缘处理、运行成本和结果图，作为后续近似的基准。
- 第二阶段启用 mip-assisted 采样。设置 `LOD=2`、`sLOD=4`，在 mip level 2 上用 `textureLod()` 以 4 像素步长采样，并输出采样点分布和实际读取 mip。
- 第三阶段验证采样数。确认循环从 `samples^2` 下降到 `(samples/2^LOD)^2`，同时高斯权重仍按原始像素偏移计算；对照核宽是否保持语义。
- 第四阶段测试 sampler 条件。分别测试无 mipmap、自动 LOD、显式 `textureLod`、不同 mip filter 和不同纹理 wrap，确认这个技巧对输入配置的依赖。
- 第五阶段比较 blur 家族。对比严格 separable blur、mip-assisted blur、多级 downsample blur、Kawase blur 和 box blur，整理视觉近似、半径控制和性能取舍。
- 第六阶段做边缘与 alpha 测试。用透明图、硬边 UI、HDR 亮点和照片做输入，观察权重归一化、alpha 除法和 mip 预过滤如何影响边缘。
- 第七阶段写教学边界。说明它适合视觉 blur，不适合严格图像处理或需要精确核积分的场景；极大半径时仍应考虑 separable 或 multi-pass。

### 学习拆解与前端展示补充

- 这篇应作为图像滤波优化案例。前端要同时显示慢速 35x35 参考、高斯权重核、mip-assisted 采样点、指定 LOD 和最终结果，让用户看到性能换近似的过程。
- `LOD=2` 的意义需要可视化：原图像素网格、mip level 2 的 4x4 预过滤区域、4 像素步长采样和采样数从 `samples^2` 到 `(samples/2^LOD)^2` 的下降。
- 输入条件必须展示：有 mipmap、无 mipmap、自动 LOD、显式 `textureLod`、不同 wrap/filter 对结果的影响。这个技巧不是随便贴到任意纹理上都成立。
- 它适合与 separable blur、Kawase blur、multi-pass downsample blur 和 DOF 条目对比。前端应把“固定半径视觉 blur”和“空间可变景深 blur”分开。
- 前端展示建议：做成“mip-assisted Gaussian blur 实验台”，包含采样核对照、LOD/mipmap 可视化、采样数/耗时估算、严格高斯 vs 近似结果、alpha/边缘测试和 blur 家族对照。

## 其他信息

### 可复用技巧

- 大半径 blur 可以在中间 mip level 做，采样数按 `2^LOD` 近似平方下降。
- `textureLod` 明确指定 mip，避免自动 LOD 破坏核宽控制。
- 高斯权重仍按原始像素偏移计算，保持核形状语义。
- 输出除以累计 alpha/权重，能修正采样权重总和。

### 局限

- 依赖输入纹理有 mipmap；没有 mip 时效果不成立。
- mip 预过滤会牺牲精确高斯，适合视觉 blur，不适合严格图像处理。
- 单 pass 仍是二维核采样，极大半径时可考虑 separable 或 multi-pass。

### 二次复查记录

这条应放进“图像滤波优化：mip-assisted Gaussian blur 与采样数折中”章节。它不是传统 35x35 全核采样，而是选择 `LOD=2`，令 `sLOD=4`，在 mip level 2 上以 4 像素步长覆盖原始高斯核。硬件 mipmap 预先把 4x4 细节过滤掉，相当于替代一大批近邻采样。

`blur` 中实际循环次数是 `(samples/sLOD)^2`，每个采样偏移 `d` 仍按原始像素单位计算高斯权重 `gaussian(d)`，但读取使用 `textureLod(sp, U + scale*d, float(LOD))`。最后 `O/O.a` 用累计权重归一化，避免核权重总和变化导致亮度偏移。

教学上它适合说明图像处理中的“近似换性能”：大半径视觉 blur 对精确核不敏感，可以借 mip 预过滤降低采样数；但如果输入没有 mipmap，或需要严格数值高斯，这个方法就不成立。

### 质量审计记录

审计结论：这是一个 mip-assisted Gaussian blur 优化案例，源码没有明确统一许可证。它适合放在图像滤波优化章节，用来讲采样数、mipmap 预过滤和视觉近似之间的 tradeoff。

教学拆解应写清楚 `LOD=2` 的含义：在 mip level 2 上采样，相当于硬件先做 4x4 预过滤；实际循环从 `samples^2` 降到 `(samples/2^LOD)^2`，但高斯权重仍按原始像素偏移计算，最终用累计权重归一化。

质量边界：必须有 mipmap；结果是视觉近似，不是严格高斯积分。手册中应与 Three Pass DOF 区分：本条是固定半径单图 blur，DOF 是 alpha 控制的空间可变模糊。
