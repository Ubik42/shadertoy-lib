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

## 视觉判断

截图是被大半径高斯模糊后的街景/建筑输入图像。画面仍能看出道路和建筑大形，但细节被均匀抹开，中心和边缘都没有明显块状采样。

## 代码理解

单 Image pass，是一个高斯模糊优化技巧。作者说明相对普通实现约 16 倍加速，原因是把高斯采样放在中间 mip level 做。常量 `samples=35`，`LOD=2`，所以 `sLOD=1<<LOD=4`。

`gaussian(i)` 是标准二维高斯权重，`sigma=samples*.25`。`blur(sp,U,scale)` 中并不遍历 35x35，而是令 `s=samples/sLOD`，实际循环 `s*s` 次。每个采样偏移 `d=vec2(i%s,i/s)*sLOD - samples/2`，即以 4 像素为步长覆盖原本 35 像素核；采样时使用 `textureLod(..., LOD)`，让 mip level 2 自动提供 4x4 区域的预过滤。

因为采样 mip 后 alpha/权重会一起累积，最后返回 `O/O.a` 做归一化。主函数只把屏幕坐标归一化后调用 `blur(iChannel0, U/iResolution.xy, 1/iChannelResolution[0].xy)`。

## 重写简介

一个单 pass 大半径高斯模糊优化 shader。它在 mip level 2 上以 4 像素步长采样高斯核，用硬件 mip 预过滤代替密集 35x35 采样，从而大幅减少采样次数。

## 可复用技巧

- 大半径 blur 可以在中间 mip level 做，采样数按 `2^LOD` 近似平方下降。
- `textureLod` 明确指定 mip，避免自动 LOD 破坏核宽控制。
- 高斯权重仍按原始像素偏移计算，保持核形状语义。
- 输出除以累计 alpha/权重，能修正采样权重总和。

## 局限

- 依赖输入纹理有 mipmap；没有 mip 时效果不成立。
- mip 预过滤会牺牲精确高斯，适合视觉 blur，不适合严格图像处理。
- 单 pass 仍是二维核采样，极大半径时可考虑 separable 或 multi-pass。

## 二次复查记录

这条应放进“图像滤波优化：mip-assisted Gaussian blur 与采样数折中”章节。它不是传统 35x35 全核采样，而是选择 `LOD=2`，令 `sLOD=4`，在 mip level 2 上以 4 像素步长覆盖原始高斯核。硬件 mipmap 预先把 4x4 细节过滤掉，相当于替代一大批近邻采样。

`blur` 中实际循环次数是 `(samples/sLOD)^2`，每个采样偏移 `d` 仍按原始像素单位计算高斯权重 `gaussian(d)`，但读取使用 `textureLod(sp, U + scale*d, float(LOD))`。最后 `O/O.a` 用累计权重归一化，避免核权重总和变化导致亮度偏移。

教学上它适合说明图像处理中的“近似换性能”：大半径视觉 blur 对精确核不敏感，可以借 mip 预过滤降低采样数；但如果输入没有 mipmap，或需要严格数值高斯，这个方法就不成立。

## 后续复查重点

- 标签建议：Gaussian blur、mipmap、textureLod、single pass、filter optimization、sampling tradeoff。
- 手册中建议写出采样数从 `samples^2` 到 `(samples/2^LOD)^2` 的变化。
- 可和 Three Pass DOF 对比：本条优化单张图模糊，DOF 条目用 alpha 控制空间可变模糊。

## 质量审计记录

审计结论：这是一个 mip-assisted Gaussian blur 优化案例，源码没有明确统一许可证。它适合放在图像滤波优化章节，用来讲采样数、mipmap 预过滤和视觉近似之间的 tradeoff。

教学拆解应写清楚 `LOD=2` 的含义：在 mip level 2 上采样，相当于硬件先做 4x4 预过滤；实际循环从 `samples^2` 降到 `(samples/2^LOD)^2`，但高斯权重仍按原始像素偏移计算，最终用累计权重归一化。

质量边界：必须有 mipmap；结果是视觉近似，不是严格高斯积分。手册中应与 Three Pass DOF 区分：本条是固定半径单图 blur，DOF 是 alpha 控制的空间可变模糊。
