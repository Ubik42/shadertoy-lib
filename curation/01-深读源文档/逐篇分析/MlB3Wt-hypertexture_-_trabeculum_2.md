# hypertexture - trabeculum 2

```yaml
id: MlB3Wt
name: hypertexture - trabeculum 2
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/MlB3Wt
local_folder: assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2
thumbnail: assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa_component
```

## 简介

一个纯程序 hypertexture 体积 shader。它用 Worley 近邻距离差构造 trabeculum 密度场，再沿视线做固定步长体积采样和 alpha 累积，得到类似骨小梁、纤维网或多孔材料的彩色体积视觉。

## 视觉理解

画面是一个彩色的 trabeculum / 骨小梁式三维体积纹理：大量青绿、红橙、蓝色的纤维和孔洞交织在一个近似球形体积里。它不是实体表面 raymarch，而是沿视线累积密度得到的 hypertexture。

原始标签包括：procedural, noise, perlin, hypertexture, trabeculum。源码中注明 noise 函数来自 iq 的 `XslGRr`，该片段标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；另外 trabeculum 公式处标有 Fabrice Neyret BSD3 说明。复用前应区分片段授权。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部输入。核心是密度场和前向 alpha 累积。

关键路径：

- 顶部宏 `NOISE = 3`、`VARIANT = 2` 决定使用 trabeculum 体积，而不是 Perlin 或普通 Worley 版本。
- `noise()` / `fbm()` 提供基础 3D Perlin-fbm；`worley()` 在 3x3x3 邻域内找最近点距离。
- `tweaknoise(p, step)` 是密度场主函数。它先用球壳和 slab 限制采样范围，再用 Worley 距离差组合生成骨小梁状空隙结构，并随 `iTime` 推动纹理流动。
- `shadedNormal()` 可用沿光方向的密度差近似 Lambert，但当前 `SHADED = 0`，实际颜色按采样步序和时间做彩虹相位变化。
- `mainImage()` 用鼠标控制绕原点的相机，默认鼠标为空时居中；从 `l = .5` 起沿 ray 走 200 次，每次取 `Aloc = tweaknoise(p, true)`，以 `transp *= 1. - Aloc` 做前向透明度累积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 生成一个三栏对比：`NOISE=1` Perlin、`NOISE=2` Worley、`NOISE=3` trabeculum。
- 把 `tweaknoise()` 抽成“体积密度设计”知识卡。
- 在前端查看器里增加“体积 / surface / path tracing”筛选标签。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、半透明、次表面散射与有机材质。难度 3，定位：核心样本。

学习说明：

一个纯程序 hypertexture 体积 shader。它用 Worley 近邻距离差构造 trabeculum 密度场，再沿视线做固定步长体积采样和 alpha 累积，得到类似骨小梁、纤维网或多孔材料的彩色体积视觉。

学习要点：
- Hypertexture 没有唯一表面，射线在密度场中持续累积透明度和颜色；读法要和表面 raymarch 分开。
- Worley 多近邻距离差，例如 `w.z - w.x`、`w.a - w.x`，能生成比普通最近点噪声更像骨小梁/孔隙材料的体积。
- 体积 shader 可以先用球壳、slab 或其他简单几何 mask 限制密度区域，避免全空间采样。
- 固定 200 步前向累积是最小可读骨架，但成本高；后续可加入自适应步长、空域跳跃或低分辨率合成。
- 关闭真实光照时，用采样步序或时间相位调色能快速展示体积层次，但不要误认为物理散射。

练习方向：
- 先写一个球形 mask 内的常量密度体积，理解 `transp *= 1-alpha` 的前向透明度累积，并输出剩余透射率。Hypertexture 没有唯一表面，最小骨架是沿 ray 持续累积密度和透明度。
- 用 Perlin/fBM、普通 Worley、Worley 距离差三种 density 分别渲染同一个体积，比较烟雾、细胞和孔隙结构。密度函数直接决定材质语义：fBM 像烟，普通 Worley 像细胞，距离差更像骨小梁和多孔材料。
- 把 `tweaknoise()` 拆成几何 mask、Worley 距离差、时间流动、颜色映射四个调试输出。这个函数同时承担形体限制、孔隙密度、动画和调色，拆开后才容易迁移。
- 加入一个开关对比无光照彩虹层次、密度差近似光照和真实 light march 的视觉差异。当前版本偏艺术可视化，颜色层次不能误读成真实散射；light march 能增加可信度但成本更高。
- 最后把 trabeculum 密度迁移到骨组织、珊瑚、多孔泡沫三个主题调色中，记录密度函数如何改变材质语义。同一体积结构换调色和尺度后，可以变成不同自然/医学/材料视觉。
- 标注固定 200 步成本较高且当前偏艺术可视化；授权来源混合，工程复用前需重新确认或重写。可复用的是 density field design 方法，不是未核授权代码片段。
- 增加近邻距离调试图。分别输出 Worley 的最近点距离、第二近距离、第三近距离、`w.z-w.x` 和最终 density，让“骨小梁”从距离差几何中显形，而不是只看彩色结果。
- 做采样步长/透明度矩阵。横轴改 ray step 数量，纵轴改 local alpha 缩放，记录层次丢失、过密发白、噪声穿帮和性能变化，形成 hypertexture 调参表。
- 做空域限制实验。比较无限空间采样、球形 mask、slab mask、球壳+slab 组合四种体积边界，说明体积材质需要先限定在哪里存在。
- 做医学/材料解释对照。用同一 density 分别配骨小梁、珊瑚、金属泡沫、抽象能量网四种 palette 和尺度，标注哪些视觉语义来自密度函数，哪些来自颜色与曝光。
- 前端学习页建议提供 density slice、ray accumulation curve、透射率热图和最终图四个视图，帮助区分“没有唯一表面”的 hypertexture 与普通 surface raymarch。

### 学习拆解与前端展示补充

- 这篇应作为 hypertexture 体积密度设计案例。前端要明确“没有唯一表面”，第一屏显示 density slice、ray accumulation curve、透射率热图和最终图。
- `tweaknoise()` 要拆成四层：球壳/slab mask、Worley 近邻距离、距离差组合、时间流动与最终 density。
- Noise 家族要做三栏：Perlin/fBM、普通 Worley、trabeculum 距离差，使用同一相机和同一体积边界对比材质语义。
- 采样成本要做矩阵：步数、local alpha、透明度累计、过密发白、层次丢失、性能变化和空域限制。
- 前端展示建议：做成“Trabeculum Hypertexture 体绘制页”，包含 density 切片、近邻距离调试、前向 alpha 累积曲线、光照开关、医学/材料 palette 对照和混合授权提示。

## 其他信息

### 可复用技巧

- Worley 的 `w.z - w.x`、`w.a - w.x` 等距离差可以生成比普通最近点噪声更像“孔隙结构”的体积。
- 体积 shader 可以先用简单几何 mask 限制密度区域，避免全空间采样。
- 不做真实光照时，用采样步序驱动色相能快速展示体积层次。
- `transp` 前向累积是最小可读的体积渲染骨架，适合改造成雾、细胞、云丝或医学风格材质。

### 局限

- 固定 200 步采样成本不低，也没有自适应步长或空域跳跃。
- 当前关闭了 `SHADED` 和 `FOG`，更偏艺术可视化，不是物理体积散射。
- 授权来源混合，作为知识库可学习算法结构；直接复制到商业项目需要重新确认各片段许可。

### 二次复查记录

这个条目应放在“体积密度设计”章节，不要按普通表面 raymarch 来讲。它的核心是 hypertexture：射线不是寻找一个命中表面，而是在体积中连续采样密度，把每一步的颜色按透明度前向累积。读者要先接受“这里没有唯一表面”这个概念，才能理解为什么 200 步采样会看到层层纤维和孔洞。

`NOISE=3`、`VARIANT=2` 是教学切入点。Perlin 适合连续烟雾，Worley 适合细胞/孔洞，而 trabeculum 版本用 Worley 多个近邻距离差构造骨小梁结构。它和普通 Worley 最近点噪声的区别在于：视觉重点不在 cell 中心，而在近邻距离之间形成的薄梁和空隙。

手册里建议把这个 shader 和云、烟、医学体绘制、Voronoi 孔洞放在同一技术树下。它的独特亮点是密度函数非常“材料化”：看起来像骨组织、珊瑚或多孔泡沫，而不是抽象噪声。后续拆书时可以把 `tweaknoise()` 单独提成知识卡，讲清楚几何 mask、Worley 距离差、时间流动和前向透明度累积各自负责什么。

### 质量审计记录

审计结论：这是 hypertexture / trabeculum 体积密度设计案例，应放在 natural.clouds-fog-volume / density field design 节点。它的重点不是找到一个表面，而是用 Worley 近邻距离差构造多孔材料密度，再做前向 alpha 累积得到彩色体积。

教学拆解应从 `tweaknoise()` 入手：球壳和 slab 先限制采样区域，Worley 多近邻距离差生成骨小梁式薄梁和孔洞，时间项让体积结构缓慢流动；`mainImage()` 沿 ray 固定 200 步采样，`transp *= 1.-Aloc` 是最小体积合成骨架。`NOISE=3/VARIANT=2` 很适合和 Perlin 烟雾、普通 Worley 细胞对照，说明不同 noise 不是换纹理，而是换密度函数的形态语言。

质量边界：当前更偏艺术体绘制，关闭了完整光照选项，成本也来自固定步数。授权来源混合，手册中应标成学习结构可复用、代码片段复用需逐段确认。
