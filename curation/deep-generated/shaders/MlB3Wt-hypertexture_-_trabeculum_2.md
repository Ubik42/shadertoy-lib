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
draft_source: curation/generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md
```

## 视觉判断

画面是一个彩色的 trabeculum / 骨小梁式三维体积纹理：大量青绿、红橙、蓝色的纤维和孔洞交织在一个近似球形体积里。它不是实体表面 raymarch，而是沿视线累积密度得到的 hypertexture。

原始标签包括：procedural, noise, perlin, hypertexture, trabeculum。源码中注明 noise 函数来自 iq 的 `XslGRr`，该片段标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0；另外 trabeculum 公式处标有 Fabrice Neyret BSD3 说明。复用前应区分片段授权。

## 代码理解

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

## 重写简介

一个纯程序 hypertexture 体积 shader。它用 Worley 近邻距离差构造 trabeculum 密度场，再沿视线做固定步长体积采样和 alpha 累积，得到类似骨小梁、纤维网或多孔材料的彩色体积视觉。

## 可复用技巧

- Worley 的 `w.z - w.x`、`w.a - w.x` 等距离差可以生成比普通最近点噪声更像“孔隙结构”的体积。
- 体积 shader 可以先用简单几何 mask 限制密度区域，避免全空间采样。
- 不做真实光照时，用采样步序驱动色相能快速展示体积层次。
- `transp` 前向累积是最小可读的体积渲染骨架，适合改造成雾、细胞、云丝或医学风格材质。

## 局限

- 固定 200 步采样成本不低，也没有自适应步长或空域跳跃。
- 当前关闭了 `SHADED` 和 `FOG`，更偏艺术可视化，不是物理体积散射。
- 授权来源混合，作为知识库可学习算法结构；直接复制到商业项目需要重新确认各片段许可。

## 二次复查记录

这个条目应放在“体积密度设计”章节，不要按普通表面 raymarch 来讲。它的核心是 hypertexture：射线不是寻找一个命中表面，而是在体积中连续采样密度，把每一步的颜色按透明度前向累积。读者要先接受“这里没有唯一表面”这个概念，才能理解为什么 200 步采样会看到层层纤维和孔洞。

`NOISE=3`、`VARIANT=2` 是教学切入点。Perlin 适合连续烟雾，Worley 适合细胞/孔洞，而 trabeculum 版本用 Worley 多个近邻距离差构造骨小梁结构。它和普通 Worley 最近点噪声的区别在于：视觉重点不在 cell 中心，而在近邻距离之间形成的薄梁和空隙。

手册里建议把这个 shader 和云、烟、医学体绘制、Voronoi 孔洞放在同一技术树下。它的独特亮点是密度函数非常“材料化”：看起来像骨组织、珊瑚或多孔泡沫，而不是抽象噪声。后续拆书时可以把 `tweaknoise()` 单独提成知识卡，讲清楚几何 mask、Worley 距离差、时间流动和前向透明度累积各自负责什么。

## 后续复查重点

- 生成一个三栏对比：`NOISE=1` Perlin、`NOISE=2` Worley、`NOISE=3` trabeculum。
- 把 `tweaknoise()` 抽成“体积密度设计”知识卡。
- 在前端查看器里增加“体积 / surface / path tracing”筛选标签。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md`
- Local folder: `assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2`
- Thumbnail: `assets/love-top-1000/000132-MlB3Wt-hypertexture_-_trabeculum_2/thumbnail.jpg`

## 质量审计记录

审计结论：这是 hypertexture / trabeculum 体积密度设计案例，应放在 natural.clouds-fog-volume / density field design 节点。它的重点不是找到一个表面，而是用 Worley 近邻距离差构造多孔材料密度，再做前向 alpha 累积得到彩色体积。

教学拆解应从 `tweaknoise()` 入手：球壳和 slab 先限制采样区域，Worley 多近邻距离差生成骨小梁式薄梁和孔洞，时间项让体积结构缓慢流动；`mainImage()` 沿 ray 固定 200 步采样，`transp *= 1.-Aloc` 是最小体积合成骨架。`NOISE=3/VARIANT=2` 很适合和 Perlin 烟雾、普通 Worley 细胞对照，说明不同 noise 不是换纹理，而是换密度函数的形态语言。

质量边界：当前更偏艺术体绘制，关闭了完整光照选项，成本也来自固定步数。授权来源混合，手册中应标成学习结构可复用、代码片段复用需逐段确认。
