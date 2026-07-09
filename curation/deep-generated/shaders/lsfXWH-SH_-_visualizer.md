# SH - visualizer

```yaml
id: lsfXWH
name: SH - visualizer
author: iq
source_url: https://www.shadertoy.com/view/lsfXWH
local_folder: assets/love-top-1000/000129-lsfXWH-SH_-_visualizer
thumbnail: assets/love-top-1000/000129-lsfXWH-SH_-_visualizer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_spherical_harmonics_mit
draft_source: curation/generated/shaders/lsfXWH-SH_-_visualizer.md
```

## 视觉判断

画面是 16 个三维 lobes 组成的球谐函数阵列，按 l=0..3 四个 band 排列。每个小物体由黄色/蓝色两侧表示函数符号或正负瓣，背景灰色，整体像数学/物理教材中的 spherical harmonics 或 atomic orbitals 展示。

原始标签包括：3d, sphericalharmonics, spherical, harmonics。源码为 MIT 许可，适合作为可复用教学样本。

## 代码理解

这是单 Image pass 的球谐函数可视化。源码显式写出 `SH_0_0` 到 `SH_3_6` 共 16 个 real spherical harmonics 基函数，常量来自 Wikipedia 表格。`map(p)` 把世界空间分成 16 个中心点，每个点相对坐标归一化为方向 `n`，计算对应 SH 值 `r`，再把距离场定义为 `length(p_i) - abs(r)`，因此正负 lobes 的半径都来自函数绝对值，`sign(r)` 存到材质通道用于配色。

`intersect()` 先用大盒子裁剪 raymarch 范围，再最多 100 步 marching，步长乘 0.3 以稳定捕捉薄瓣。命中后 `calcNormal()` 差分法线，材质在橙黄和蓝绿之间按符号混合。光照很简洁：基于 normal.y 的环境项、背向视线的 SSS/fresnel 近似和少量 occlusion。鼠标 x 可以改变相机绕阵列旋转。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 `radius = abs(Y_lm(direction))` 构造 SDF lobes，并用正负号给材质配色。

## 可复用技巧

- 数学函数可直接转为 SDF：方向函数决定半径，距离为 `length(p)-radius`。
- 将函数符号存入材质通道，便于把正负区域可视化。
- 先用 bounding box 限制 raymarch 范围，适合展示许多小物体。
- 这是学习 SH / atomic orbital 形状的好基准条目。

## 局限

- 可视化只到三阶 band，没有展示高阶 SH 或系数组合。
- 形状是函数图像，不是具体材质或场景。
- `SHOW_SPHERES` 分支默认关闭，若要讲解函数值映射可做对比图。

## 后续复查重点

- 加入 SH 公式和 lobes 排列的图解页。
- 与 PBR/IBL 中的 spherical harmonics irradiance 条目建立概念链接。
- 生成正负色、纯球体和默认形状三种截图，帮助人类学习。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsfXWH-SH_-_visualizer.md`
- Local folder: `assets/love-top-1000/000129-lsfXWH-SH_-_visualizer`
- Thumbnail: `assets/love-top-1000/000129-lsfXWH-SH_-_visualizer/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“数学函数可视化 / spherical harmonics SDF lobes”这一类。它是 MIT 许可的球谐教学样本，价值在于把公式、符号和三维形状直接连接起来。

### 源码确认

源码显式写出 `SH_0_0` 到 `SH_3_6` 共 16 个 real spherical harmonics 基函数。`map(p)` 把空间分配到 16 个中心点，对每个中心的相对坐标取方向 `n`，计算对应 SH 值 `r`。距离定义为 `d - abs(r)`，材质通道存 `sign(r)`，因此正负瓣共享几何半径但用不同颜色显示。

`intersect` 用包围盒限定 raymarch 区域，再以较小步长系数追踪薄 lobes。命中后 `calcNormal` 差分求法线，材质按符号在橙黄和蓝绿之间切换。`SHOW_SPHERES` 分支可把函数形状换成球体参照，但默认关闭。

### 和相邻案例的区别

它和普通 SDF primitive 不同，半径来自方向函数；和 PBR 中的 SH irradiance 不同，这里可视化的是基函数形状本身。它适合建立“SH basis 是什么样”的直觉，再进入 IBL/辐照度压缩。

### 学习建议

读它时先看 l=0、l=1，再逐步到 l=2、l=3。若做教学页，可以并排显示公式、正负颜色和 `SHOW_SPHERES` 对照，让学习者理解 `abs(r)` 与 `sign(r)` 的分工。

## 质量审计记录

审计结论：这是 MIT 授权的 spherical harmonics 基函数可视化样本，应放在 geometry.sdf-primitives-composition / mathematical function visualization 节点。它的核心是把 SH 公式、正负符号和三维 lobes 直接连起来，适合作为 IBL/SH irradiance 之前的直觉入口。

教学拆解应按函数到几何讲：源码显式写出 `SH_0_0` 到 `SH_3_6` 16 个 real SH 基函数；`map(p)` 把空间分成 16 个中心点，对相对方向 `n` 计算函数值 `r`，用 `length(p)-abs(r)` 做 lobe 距离，用 `sign(r)` 存正负材质。包围盒先限制 raymarch 范围，较小步长系数捕捉薄瓣，材质用黄/蓝区分符号。

质量边界：只展示到 l=3，且是基函数形状，不是 PBR 中的 irradiance 重建。手册中应配公式、正负色和 sphere baseline 三联图。
