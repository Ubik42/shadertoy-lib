# Fractal Cave

```yaml
id: Xtt3Wn
name: Fractal Cave
author: iq
source_url: https://www.shadertoy.com/view/Xtt3Wn
local_folder: assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave
thumbnail: assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
draft_source: curation/generated/shaders/Xtt3Wn-Fractal_Cave.md
```

## 视觉判断

本地缩略图是一个深色分形洞穴：Menger-like 岩壁结构形成层层孔洞，强烈光束从上方开口射入，画面带明显 Monte Carlo 噪声和间接光收敛痕迹。它应归入 fractal cave、Menger/fractal folding、Monte Carlo path tracing、indirect lighting，而不是普通体积云。

原始标签包括：3d, fractal, menger, pathtracing, montecarlo。

原始描述线索说明它是 distorted Menger fractal 的变体，且大部分照明来自间接光，所以需要时间收敛。

## 代码理解

代码结构为 self-feedback buffer + image，复杂度为 medium。`Buffer A` 做 path tracing 累积，`Image` 做按帧数归一化、gamma、color grading 和 vignette。

主要技术归类应收敛为：fractal SDF、Menger-like repetition、sphere tracing、Monte Carlo path tracing、cosine hemisphere sampling、multi-bounce GI、temporal accumulation、volumetric shaft approximation、restricted IQ license。

- GLSL 行数：289
- GLSL 字节数：8639
- 主要函数名：`calcNormal`, `calculateColor`, `cosineDirection`, `hash`, `intersect`, `mainImage`, `map`, `sdBox`, `setCamera`, `shadow`, `texcube`, `uniformVector`

- bufferReads: 2
- textureSamples: 0
- loops: 5
- noiseMentions: 10
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 6
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `map` 先用 `sdBox` 建立基础盒体，再循环 7 次做 `mod` 重复和 Menger-like 分形切割；中间加入正弦扰动，得到扭曲洞穴结构。
- `intersect` 是标准 sphere tracing，`calcNormal` 用四面体差分估计法线，`shadow` 用同一个 SDF 追踪太阳可见性。
- `calculateColor` 最多 4 次 bounce：命中后叠加直接太阳、天空采样、漫反射/粗糙反射随机方向，并把材质颜色乘进 `colorMask`。
- `cosineDirection` 生成法线半球采样，`uniformVector` 给粗糙反射加随机扰动；每帧按像素和 frame hash 得到不同样本。
- `Buffer A` 直接读取上一帧累积颜色并加上当前样本；`Image` 再除以 `1+iFrame`，因此画面需要多帧收敛。
- 额外的 5 次随机体积采样用 `shadow(pos, sunDir)` 增加洞穴光束/尘雾感。

## 重写简介

Fractal Cave 是 iq 的分形洞穴 path tracing 样本，用扭曲 Menger-like SDF 构造洞穴，再通过多 bounce Monte Carlo 采样和 temporal accumulation 得到强间接光、光束和粗糙岩壁。它适合作为学习“简单 path tracing + 分形 SDF”的源码参考，但许可严格受限，不能作为可复用素材或训练数据。

## 可复用技巧

- 分形洞穴可由 box SDF + `mod` 重复 + 多级 max/min 切割生成，几何密度很高但代码紧凑。
- path tracing 累积可以很简单：buffer 保存颜色总和，display pass 用帧数归一化；适合教学 Monte Carlo 收敛。
- 直接光、天空半球采样、漫反射随机 bounce 和粗糙反射可以在几十行内组成可理解的 GI 示例。
- 在光照结果上叠加少量 shadow-driven volumetric samples，可以增强洞穴光柱，不必完整体积积分。
- 最终的 color grading 和 vignette 对暗洞穴观感影响很大，不能只看 raw radiance。

## 局限

- 源码头部明确限制：不能托管、展示、分发、改作、商用/非商用产品使用、NFT 或训练 AI；这里只能作为学习笔记和链接来源。
- 收敛依赖帧积累，低帧数会有明显噪声。
- 相机和场景是固定构图，复用思路时应重写几何和采样，而不是复制作品。

## 后续复查重点

- 本地截图应标注帧数或 settle 时间，避免把未收敛噪声误判为材质细节。
- 在知识库 UI 中保留 restricted 标记，AI 调用时只允许总结机制，不输出可复用代码。
- 可与 `MsdGzl-Basic_Montecarlo` 对照整理 iq 的 simple path tracing 教学链路。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xtt3Wn-Fractal_Cave.md`
- Local folder: `assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave`
- Thumbnail: `assets/love-top-1000/000133-Xtt3Wn-Fractal_Cave/thumbnail.jpg`

## 二次复查记录

这篇可以作为“从 raymarch 到 path tracing”的桥梁案例。几何 `map` 先用 box SDF 建立大洞穴，再对 xz 做周期重复，循环 7 次把坐标扰动、mod、abs 和 max/min 切割组合成扭曲 Menger 结构。它说明分形洞穴的复杂度主要来自重复和切割规则，不是来自大量独立模型。

照明是它真正高级的部分。`calculateColor` 每帧只给每个像素打一条随机路径，但最多做 4 次 bounce：第一跳求直接太阳和天空可见性，后续用 `cosineDirection` 做漫反射半球采样，或用反射方向加 `uniformVector` 做粗糙反射。Buffer A 把每帧样本累加到上一帧，Image pass 用 `1+iFrame` 归一化，所以画面从噪点逐渐收敛。这是非常清楚的 Monte Carlo 教学结构。

洞穴光束不是完整体积积分，而是在主路径距离内随机取 5 个点，调用 `shadow(pos, sunDir)` 得到太阳可见性，再把结果平方后加到 radiance 里。这个近似很适合教学：少量 shadow-driven 体积样本就能给暗洞穴增加尘雾光柱。手册中应把它放在“分形 SDF + temporal accumulation + 简化体积光”的交叉位置，并清楚标注只能总结机制和学习，不适合作可复用代码来源。

## 质量审计记录

审计结论：这是受限授权的 iq 分形洞穴 path tracing 案例，只能作为机制分析和学习链接，不应作为可复用代码、素材或训练数据来源。它应放在 material.pbr-brdf / Monte Carlo path tracing bridge 节点，并与 restricted 标记绑定。

教学拆解应按两条线讲：几何线中，`map` 用 box SDF、周期重复和 7 次 Menger-like 切割生成扭曲洞穴；光照线中，`calculateColor` 每帧打一条随机路径，最多 4 bounce，用直接太阳、天空半球、漫反射和粗糙反射累积 GI，Buffer A 把样本累加，Image 按帧数归一化。额外随机体积采样用 `shadow(pos,sunDir)` 近似洞穴光束。

质量边界：低帧噪声大、必须说明收敛帧数；授权严格，手册只能抽象讲 temporal accumulation、bounce sampling 和 shadow-driven shafts，不输出可复刻源码。
