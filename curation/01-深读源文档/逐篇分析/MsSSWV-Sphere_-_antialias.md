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

## 简介

一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。

## 视觉理解

截图是白灰背景上的多颗球体，边缘非常平滑，球与球之间有遮挡、阴影和柔和反射。画面重点不是复杂造型，而是展示单次采样下解析抗锯齿的干净轮廓。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，MIT。场景包含 12 个动画球体，位置由 `hash3(id*14)` 和时间扰动生成，半径按 `pow(id/(N-1),3)` 拉开大小。渲染不是常规多采样，而是解析求交加覆盖率估计。

基础函数包括 `sphIntersect`、`sphDistances`、`sphSoftShadow` 和 `sphOcclusion`。每个球都能独立求射线交点、视线到球轮廓的距离、软阴影和遮蔽贡献。

`trace` 是关键。对每个球先计算射线到球轮廓的屏幕近似距离 `d` 和命中深度 `t`，再用 `s=max(0,d/t)` 转成相对像素覆盖。如果 `s < px`，说明像素落在球边缘附近，就记录深度、覆盖率 `1-clamp(s/px)` 和球 id。

所有候选交点用 `sort12` 做固定排序网络，按深度合成。覆盖率和相邻交点还会互相修正，处理球体之间重叠边缘的内外关系。这样每个像素只发一条 ray，也能在 silhouette 上得到类似 MSAA 的平滑结果。

`shade` 对命中的球计算法线、地面/天空反射、Fresnel、解析 AO 和所有球贡献的 soft shadow。最后加 gamma、vignette 和 dithering。整套代码展示的是“解析几何知道自己的边缘宽度”时，可以避免昂贵的多重采样。

### 教学拆解建议

- 标签建议：analytic antialiasing、sphere intersection、coverage estimate、sorting network、soft shadow、MIT。
- 手册中建议配图说明 `d/t -> pixel coverage -> depth sorted blend`。
- 可和普通 super sampling 条目对比，解释采样数与几何知识的 tradeoff。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。

学习要点：
- 解析球体知道自己的相交深度和轮廓距离，因此可以直接估计像素覆盖率，而不是依赖高成本 MSAA。
- `sphDistances -> d/t -> coverage` 是本篇核心：轮廓距离除以深度后与像素宽度比较，得到边缘透明覆盖。
- 12 个球的候选命中进入 `sort12` 固定排序网络，按深度和覆盖率合成，处理相互遮挡的平滑边缘。
- 覆盖率合成还会修正相邻交点的内外关系，避免多个球重叠时边缘 alpha 简单相加出错。
- 解析 soft shadow、occlusion、Fresnel 和反射与解析 AA 同源，展示几何知识如何替代采样数。

练习方向：
- 第一阶段写单球 ray tracer。先输出普通硬边命中结果，再计算视线到球轮廓的距离、命中深度和像素宽度，把 `d/t` 转成 coverage 做解析 AA，形成硬边/解析覆盖率的并排对照。
- 第二阶段把 coverage、深度、球 id、轮廓距离和像素宽度作为单独调试通道显示。确认半透明覆盖只发生在 silhouette 附近，而不是把整个球当普通 alpha 物体。
- 第三阶段扩展到多个球。先用 3 到 5 个球和简单插入排序，再理解固定 `sort12` 排序网络；按深度合成 coverage，测试球体相互重叠、前后遮挡和边缘内外关系是否正确。
- 第四阶段加入同源解析 shading。实现球体解析 soft shadow、occlusion、Fresnel 和环境反射，和 2x/4x MSAA 版本比较采样成本、边缘质量、阴影质量和运动稳定性。
- 第五阶段测试适用边界。故意换成不可解析 SDF 形体、复杂布尔体或 mesh，记录缺少轮廓距离、精确深度排序或解析属性后，coverage 公式为什么不能直接泛化。
- 最后把结论写成 tradeoff：几何足够明确时，抗锯齿可以转化为数学覆盖率问题；但方法强依赖解析形状和固定候选数量，不是通用 SDF/MSAA 替代品。
- 增加运动稳定测试。让球体横向穿过像素网格，比较无 AA、解析 coverage、2x MSAA、4x MSAA 的边缘闪烁和成本，证明解析 AA 的价值不只在静态截图。
- 做排序错误案例。故意不排序、只按 id 排序或只按覆盖率排序，观察重叠球边缘的错误合成，帮助理解 `sort12` 不是装饰代码，而是多解析物体 AA 的核心。

### 学习拆解与前端展示补充

- 推荐学习定位：这是解析几何抗锯齿专题样本，适合在 ray-sphere intersection、像素覆盖率和深度排序之后学习。
- 前端重点应是公式链路：`sphDistances -> d/t -> pixel coverage -> sort12 -> depth blend`，让用户看到平滑边缘来自解析覆盖率而不是 MSAA。
- 对照模式建议：无 AA、解析 coverage、2x MSAA、4x MSAA、错误排序、正确排序六种模式，用静态和运动测试一起展示。
- 技术边界：它强依赖球体可解析轮廓和固定候选数量，不能直接泛化为任意 SDF 或 mesh 的通用抗锯齿方案。
- 前端展示建议：做成“解析 AA 教学页”，提供 coverage 热图、深度排序列表、重叠边缘放大镜和成本对比。

## 其他信息

### 可复用技巧

- 对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。
- 固定数量物体适合用排序网络在 shader 内稳定排序。
- 解析 AO/soft shadow 与解析抗锯齿配合，能做出高质量但低采样数的教育 demo。

### 局限

- 方法依赖球体这类可解析形状，不能直接套到任意 SDF 场景。
- 固定 12 球排序网络扩展性有限，物体数量增加会迅速变重。

### 二次复查记录

这条应放进“解析几何抗锯齿：单 ray 覆盖率、深度排序与透明式合成”章节。它不是通过 MSAA 增加采样，而是利用球体可以解析求交和轮廓距离这一点，在每个像素内估计球边缘覆盖率。源码里 `NO_ANTIALIAS` 也保留了对照开关。

`sphDistances` 提供射线与球轮廓相关的距离信息，`trace` 对 12 个球逐个计算命中深度和 `s=max(0,d/t)`，再用像素宽度 `px` 转为覆盖率 `1-clamp(s/px)`。所有候选交点进入 `sort12` 固定排序网络，按深度合成，并在相邻交点处修正覆盖关系，解决球体相互遮挡边缘的内外问题。

渲染质量来自解析体系的整体配合：`sphSoftShadow`、`sphOcclusion`、`shade` 的 Fresnel/反射都围绕球体的解析属性展开。手册中应把它作为“当几何足够明确时，抗锯齿可以变成数学覆盖率问题”的高质量案例，而不是通用 SDF 抗锯齿方案。

### 质量审计记录

审计结论：这是 IQ 的 MIT 授权解析几何抗锯齿范例。它应放在“几何知识如何替代采样数”的章节，而不是普通 raymarch 或 MSAA 教程。

教学拆解应按 `sphDistances -> coverage -> sort12 -> blend` 讲：每个球体先解析得到轮廓距离和命中深度，再由像素宽度估计覆盖率；12 个球的候选交点进入固定排序网络，按深度和覆盖率合成，同时修正相互遮挡边缘。随后 `sphSoftShadow` 和 `sphOcclusion` 延续解析几何思路完成阴影与遮蔽。

质量边界：方法强依赖球体这类解析形状，不能直接套到任意 SDF 或 mesh；固定 12 球排序网络扩展成本高。它适合讲原理和 tradeoff，不应被包装成通用抗锯齿框架。
