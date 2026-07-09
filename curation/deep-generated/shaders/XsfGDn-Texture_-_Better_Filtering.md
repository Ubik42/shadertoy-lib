# Texture - Better Filtering

```yaml
id: XsfGDn
name: Texture - Better Filtering
author: iq
source_url: https://www.shadertoy.com/view/XsfGDn
local_folder: assets/love-top-1000/000251-XsfGDn-Texture_-_Better_Filtering
render_sample: artifacts/render-samples/XsfGDn-Texture_-_Better_Filtering.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个纹理滤波对比画面：大面积模糊色块中间有分界线，左右两侧展示普通双线性采样和改进采样的差别。重点不是造景，而是让滤波伪影在屏幕上直接可见。

## 代码理解

`textureNice` 是核心：它先根据纹理尺寸把 uv 转到 texel 空间，拆出整数 texel 坐标和小数偏移，然后用三次 smoothstep 曲线重映射小数部分，最后仍然只做一次硬件双线性 `texture` 采样。

普通 bilinear 的小数权重是线性的，放大或低分辨率纹理时容易显得块状、过渡生硬。这里把插值权重改成平滑曲线，使 texel 间过渡更柔和。`mainImage` 用一个移动分界线把普通采样和 `textureNice` 并排比较。

## 重写简介

一个单次纹理采样的改进滤波演示。它在采样前重映射 texel 内部的小数坐标，让普通双线性采样获得更平滑的过渡，并用左右分屏展示与默认纹理过滤的差异。

## 可复用技巧

- 在 uv 转 texel 空间后处理 fractional coordinate，可以改变硬件 bilinear 的权重曲线。
- `f*f*(3-2*f)` 是非常便宜的平滑权重替代。
- 对比型 shader 应保留同屏分界线，便于判断改动是否真的有效。
- 只做一次 texture fetch 的滤波技巧适合性能敏感场景。

## 局限

- 源码标注 MIT。
- 改进的是视觉平滑度，不是完整 bicubic 或各向异性过滤。
- 对高频纹理可能变软，不能无脑替代所有采样。

## 二次复查记录

Texture - Better Filtering 是非常适合作为“纹理采样基础”章节的小而准的技术样本。它解决的问题不是 mipmap、各向异性或高质量重建，而是在放大低分辨率纹理时，用一次硬件 bilinear fetch 获得比默认线性权重更柔和的过渡。它的学习价值在于让用户看到：采样坐标在 texel 内的 fractional 部分也可以被设计。

`textureNice` 的流程很短。先用 `textureSize(sam,0).x` 把 uv 映射到 texel 坐标，并加 `0.5` 对齐 texel center；`iuv=floor(uv)` 保留整数 texel，`fuv=fract(uv)` 得到 texel 内部位置；然后用 `fuv*fuv*(3.0-2.0*fuv)` 把线性权重变成三次 smoothstep 权重；最后再转回归一化 uv，交给硬件 `texture` 做一次 bilinear。因为硬件仍然只采一次，所以成本极低。

关键直觉是：普通 bilinear 在 texel 之间按直线过渡，导数在 texel 中心和边界会显得突兀；smoothstep 在 0 和 1 两端导数为 0，因此放大时块感更弱。主函数用 `sin(PI*p.x + 0.7*iTime)` 做移动分界线，一侧是默认采样，一侧是 `textureNice`，这比单独展示最终图更能说明算法收益。

复用边界也要明确：它适合 magnification 场景、低成本像素艺术柔化、远不够预算做 bicubic 的实时 shader；它不能替代 mipmap minification、不能解决斜视角纹理走样，也可能让高频图案变软。源码是 MIT，保留版权声明后可以作为工程工具函数。

## 后续复查重点

- 教学书中放在 texture sampling 章节，和 nearest、bilinear、bicubic、mipmap 对照。
- 可补“texel fractional coordinate remapping”的一维曲线图。
- 前端标签建议补 texture-filtering、single-fetch-smoothing、mit-reference。

## 质量审计记录

审计结论：这篇应作为 texture sampling 基础参考。它解决的是放大低分辨率纹理时 bilinear 权重太线性导致的块状过渡，不是 mipmap、anisotropic filtering 或完整 bicubic 重建。

教学重点是 `textureNice` 的坐标变换：先把 uv 转成 texel 空间，分离整数 texel 和 `fract` 小数位置，再用 `f*f*(3-2*f)` 把小数位置改成端点导数为 0 的平滑权重，最后仍交给硬件做一次 bilinear fetch。这个技巧适合放在“采样坐标也能被设计”的章节。

质量边界：源码 MIT，可作为工程工具函数；它主要用于 magnification，会让高频纹理更软，也不能替代 minification 的 mipmap/各向异性处理。前端应标为 texture-filtering/tutorial/reference。
