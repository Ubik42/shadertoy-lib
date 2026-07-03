# grass field with blades

```yaml
id: dd2cWh
name: grass field with blades
author: MonterMan
source_url: https://www.shadertoy.com/view/dd2cWh
local_folder: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades
thumbnail: assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_grass_taa
draft_source: curation/generated/shaders/dd2cWh-grass_field_with_blades.md
```

## 视觉判断

画面是低机位草地丘陵，密集草叶覆盖起伏地形，远处被雾和天空蓝逐渐吞没。缩略图能看到草叶个体，而不是单纯贴图草皮。

原始标签包括：grass。原始描述说明目标是用 solid individual grass blades 组成草场，并在 2023-06-29 加入 TAA 平滑 aliasing。

## 代码理解

这是 Common + Buffer A/B/C + Image 的多 pass 草地 renderer。Buffer A 做主 raymarch：`sdGrassBlade2d()` 用圆形相减构造一片 2D 草叶轮廓，`sdGrassBlade()` 把它扩成带厚度的 3D blade。`map()` 先用低迭代 `approxTerrainHeight()` 作为 terrain guard 加速，再在接近地表时计算精确 terrain FBM，并把 xz 平面按 0.25 周期 repeat。每个 cell 通过 `hash42()` 随机旋转、偏移和缩放草叶，同时检查邻近 cell，避免边界漏检。

主循环最多 512 步 raymarch，命中后按 terrain normal、草色 FBM、AO、fresnel 和 fog 着色。Buffer A 的 alpha 存深度，前几个 texel 存当前/上一帧相机位置和目标点，供 TAA 重投影。

Buffer B 是 TAA pass：根据当前深度和相机矩阵把当前像素重建到世界位置，再投影到上一帧 UV，从 Buffer C 历史图中 Catmull-Rom 采样；随后把历史颜色转换到 YCoCg，并用当前 3x3 邻域 min/max 做 neighborhood clipping，最后按 0.9 history weight 混合。Buffer C 复制 Buffer B 作为下一帧历史。Image pass 对 TAA 结果做轻微 sharpen。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1:buffer Buffer A<br>0:buffer Buffer C | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer self-feedback/camera metadata | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer Buffer A<br>1:buffer Buffer C | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer Buffer B | 0:4sXGR8 |

## 重写简介

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

## 可复用技巧

- 单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。
- 先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。
- TAA 需要保存深度和上一帧相机矩阵/位置，不能只混合颜色。
- YCoCg 空间 neighborhood clipping 能降低 TAA ghosting。

## 局限

- 512 步 raymarch 加 TAA 多 pass 成本较高。
- 草叶随机但没有真实风场摆动，动态主要来自相机前进。
- 依赖历史 buffer；首帧或分辨率变化时会有收敛过程。

## 后续复查重点

- 做关闭 TAA、开启 TAA、sharpen 后三张对比。
- 把草叶 SDF 单独可视化，便于复用到其他 vegetation shader。
- 检查本地 renderer 的 Buffer A/B/C 顺序和 history copy 是否与 Shadertoy 一致。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/dd2cWh-grass_field_with_blades.md`
- Local folder: `assets/love-top-1000/000135-dd2cWh-grass_field_with_blades`
- Thumbnail: `assets/love-top-1000/000135-dd2cWh-grass_field_with_blades/thumbnail.jpg`
