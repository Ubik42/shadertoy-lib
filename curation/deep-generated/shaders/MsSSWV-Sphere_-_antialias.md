# Sphere - antialias

```yaml
id: MsSSWV
name: Sphere - antialias
author: iq
source_url: https://www.shadertoy.com/view/MsSSWV
local_folder: assets/love-top-1000/000162-MsSSWV-Sphere_-_antialias
render_sample: artifacts/render-samples/MsSSWV-Sphere_-_antialias.png
deep_status: reviewed_visual_and_code_mit
```

## 视觉判断

截图是白灰背景上的多颗球体，边缘非常平滑，球与球之间有遮挡、阴影和柔和反射。画面重点不是复杂造型，而是展示单次采样下解析抗锯齿的干净轮廓。

## 代码理解

单 Image pass，MIT。场景包含 12 个动画球体，位置由 `hash3(id*14)` 和时间扰动生成，半径按 `pow(id/(N-1),3)` 拉开大小。渲染不是常规多采样，而是解析求交加覆盖率估计。

基础函数包括 `sphIntersect`、`sphDistances`、`sphSoftShadow` 和 `sphOcclusion`。每个球都能独立求射线交点、视线到球轮廓的距离、软阴影和遮蔽贡献。

`trace` 是关键。对每个球先计算射线到球轮廓的屏幕近似距离 `d` 和命中深度 `t`，再用 `s=max(0,d/t)` 转成相对像素覆盖。如果 `s < px`，说明像素落在球边缘附近，就记录深度、覆盖率 `1-clamp(s/px)` 和球 id。

所有候选交点用 `sort12` 做固定排序网络，按深度合成。覆盖率和相邻交点还会互相修正，处理球体之间重叠边缘的内外关系。这样每个像素只发一条 ray，也能在 silhouette 上得到类似 MSAA 的平滑结果。

`shade` 对命中的球计算法线、地面/天空反射、Fresnel、解析 AO 和所有球贡献的 soft shadow。最后加 gamma、vignette 和 dithering。整套代码展示的是“解析几何知道自己的边缘宽度”时，可以避免昂贵的多重采样。

## 重写简介

一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。

## 可复用技巧

- 对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。
- 固定数量物体适合用排序网络在 shader 内稳定排序。
- 解析 AO/soft shadow 与解析抗锯齿配合，能做出高质量但低采样数的教育 demo。

## 局限

- 方法依赖球体这类可解析形状，不能直接套到任意 SDF 场景。
- 固定 12 球排序网络扩展性有限，物体数量增加会迅速变重。

## 二次复查记录

这条应放进“解析几何抗锯齿：单 ray 覆盖率、深度排序与透明式合成”章节。它不是通过 MSAA 增加采样，而是利用球体可以解析求交和轮廓距离这一点，在每个像素内估计球边缘覆盖率。源码里 `NO_ANTIALIAS` 也保留了对照开关。

`sphDistances` 提供射线与球轮廓相关的距离信息，`trace` 对 12 个球逐个计算命中深度和 `s=max(0,d/t)`，再用像素宽度 `px` 转为覆盖率 `1-clamp(s/px)`。所有候选交点进入 `sort12` 固定排序网络，按深度合成，并在相邻交点处修正覆盖关系，解决球体相互遮挡边缘的内外问题。

渲染质量来自解析体系的整体配合：`sphSoftShadow`、`sphOcclusion`、`shade` 的 Fresnel/反射都围绕球体的解析属性展开。手册中应把它作为“当几何足够明确时，抗锯齿可以变成数学覆盖率问题”的高质量案例，而不是通用 SDF 抗锯齿方案。

## 后续复查重点

- 标签建议：analytic antialiasing、sphere intersection、coverage estimate、sorting network、soft shadow、MIT。
- 手册中建议配图说明 `d/t -> pixel coverage -> depth sorted blend`。
- 可和普通 super sampling 条目对比，解释采样数与几何知识的 tradeoff。

## 质量审计记录

审计结论：这是 IQ 的 MIT 授权解析几何抗锯齿范例。它应放在“几何知识如何替代采样数”的章节，而不是普通 raymarch 或 MSAA 教程。

教学拆解应按 `sphDistances -> coverage -> sort12 -> blend` 讲：每个球体先解析得到轮廓距离和命中深度，再由像素宽度估计覆盖率；12 个球的候选交点进入固定排序网络，按深度和覆盖率合成，同时修正相互遮挡边缘。随后 `sphSoftShadow` 和 `sphOcclusion` 延续解析几何思路完成阴影与遮蔽。

质量边界：方法强依赖球体这类解析形状，不能直接套到任意 SDF 或 mesh；固定 12 球排序网络扩展成本高。它适合讲原理和 tradeoff，不应被包装成通用抗锯齿框架。
