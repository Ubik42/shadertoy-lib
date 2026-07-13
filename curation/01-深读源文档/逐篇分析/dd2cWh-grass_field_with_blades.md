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
```

## 简介

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

## 视觉理解

画面是低机位草地丘陵，密集草叶覆盖起伏地形，远处被雾和天空蓝逐渐吞没。缩略图能看到草叶个体，而不是单纯贴图草皮。

原始标签包括：grass。原始描述说明目标是用 solid individual grass blades 组成草场，并在 2023-06-29 加入 TAA 平滑 aliasing。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 做关闭 TAA、开启 TAA、sharpen 后三张对比。
- 把草叶 SDF 单独可视化，便于复用到其他 vegetation shader。
- 检查本地 renderer 的 Buffer A/B/C 顺序和 history copy 是否与 Shadertoy 一致。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

学习要点：
- 这不是草贴图，而是在地形上 raymarch 大量独立 SDF 草叶；远景稳定性同样依赖 TAA。
- `sdGrassBlade2d/sdGrassBlade` 把一片 2D 弯曲草叶轮廓扩成有厚度的 3D thin blade，是植被几何的最小单元。
- `approxTerrainHeight` 先做地形 guard，只有接近地表时才计算精确 terrain 和邻近 cell 草叶，节省大量距离查询。
- repeat cell 需要检查 3x3 邻域，并用 `hash42` 随机旋转、偏移、缩放草叶，避免边界漏检和整齐重复。
- Buffer B/C 的历史重投影、Catmull-Rom 采样、YCoCg neighborhood clipping 和 0.9 history weight 是密集草叶抗闪烁的核心。

练习方向：
- 第一阶段单独调草叶 SDF。可视化 `sdGrassBlade2d`，调草叶宽度、弯曲、厚度和尖端，再扩成 3D thin blade，确认单片草距离场稳定。
- 第二阶段建立 repeat cell 草场。在平面上重复草叶，先只检查当前 cell，再加入 3x3 邻域，对比边界漏检、最近草叶跳变和重复格子感。
- 第三阶段加入随机参数。给每个 cell 随机旋转、偏移、缩放、高度和弯曲，输出 cell id 与随机参数，观察草场从网格变成自然分布。
- 第四阶段加入 FBM 地形与地形 guard。用 `approxTerrainHeight` 先排除远离地表的 ray，可视化哪些 ray 跳过草叶距离计算，理解密集植被预算控制。
- 第五阶段做距离和步数热图：近景草叶、远景草叶、地形、天空分别用不同颜色标出 raymarch 成本。草地是否可用不只看画面，还要看哪些区域在吃步数。
- 第六阶段拆 TAA 管线。导出关闭 TAA、开启 TAA、Image sharpen 后三张图，观察远处草叶闪烁、history ghosting 和锐化伪影。
- 第七阶段检查历史数据一致性。确认 Buffer A/B/C 的深度、上一帧相机矩阵、motion/reprojection 和 YCoCg neighborhood clip 一致；TAA 不是简单颜色混合。
- 第八阶段写边界说明：这是高成本独立 SDF 草叶 + TAA 稳定化案例，不是草贴图；缺真实风场、碰撞和植物生长系统，重点学习草叶几何和历史抗闪烁。

### 学习拆解与前端展示补充

- 增加 grass-blade SDF atlas。显示 `sdGrassBlade2d`、圆形相减轮廓、底部裁切、3D 厚度扩展、单片草叶法线和尖端形状。
- 做 repeat-cell grass debugger。展示当前 cell、3x3 邻域、`hash42` 随机旋转/偏移/缩放、最近草叶距离、边界漏检对照和草叶分布参数。
- 建 terrain-guard performance panel。输出 `approxTerrainHeight`、精确 terrain、跳过草叶计算区域、raymarch step 热图、近景草/远景草/地形/天空成本。
- 做 TAA pipeline comparison。对比关闭 TAA、开启 Buffer B/C 重投影、Catmull-Rom 历史采样、YCoCg neighborhood clipping、0.9 history mix 和 Image sharpen 后的稳定性。
- 前端展示建议：提供 blade SDF single-view、cell-neighborhood overlay、terrain guard heatmap、step-count cost map、TAA on/off/sharpen comparison、history reprojection debug、license-unknown badge 和“独立 SDF 草叶 + TAA 稳定化非草贴图”提示。

## 其他信息

### 可复用技巧

- 单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。
- 先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。
- TAA 需要保存深度和上一帧相机矩阵/位置，不能只混合颜色。
- YCoCg 空间 neighborhood clipping 能降低 TAA ghosting。

### 局限

- 512 步 raymarch 加 TAA 多 pass 成本较高。
- 草叶随机但没有真实风场摆动，动态主要来自相机前进。
- 依赖历史 buffer；首帧或分辨率变化时会有收敛过程。

### 二次复查记录

### 学习定位

这个 shader 应该放在“显式草叶 SDF / 地形 guard / TAA 稳定化”这一类。它不是普通草贴图，而是在地形上 raymarch 大量独立草叶；又不是只靠几何技巧，最终画面稳定性很大程度依赖 Buffer B/C 的时间抗锯齿。

### 源码确认

Buffer A 的 `sdGrassBlade2d` 用两个圆形相减，再裁掉底部和侧边，得到一片弯曲草叶的 2D 轮廓。`sdGrassBlade` 把这个 2D 轮廓扩成有厚度的 3D thin blade。`map` 先用 `approxTerrainHeight` 得到近似地形高度，如果离地很远就直接返回 terrain guard；接近地表后再调用高迭代 `calcTerrainHeight`，然后把 xz 按 `repeatPeriod = 0.25` repeat。

为了避免 cell 边界漏掉草叶，源码检查当前 cell 周围 3x3 邻域。每个邻居用 `hash42(neighborId)` 做旋转、偏移和缩放随机化。主 raymarch 最多 512 步，并根据投影像素大小放宽远处命中条件。Buffer A alpha 写深度，前几个 texel 写当前/上一帧相机位置和目标点。

### TAA 链路

Buffer B 读取当前深度重建世界位置，再投影到上一帧相机得到历史 UV。历史颜色用 Catmull-Rom 9 tap 采样，然后转换到 YCoCg，在当前 3x3 邻域 min/max 盒内 clipping，再按 0.9 历史权重混合。Buffer C 复制 Buffer B 作为下一帧历史，Image pass 再做轻微锐化。

### 学习建议

这个案例要分两部分学：先学 Buffer A 的草叶 SDF 和 terrain guard，再学 Buffer B/C 的 TAA。只看 raymarch 会低估它的工程重点，因为密集草叶的远景闪烁主要靠重投影和 neighborhood clipping 控制。复用时应先抽出单片草叶 SDF 可视化，再逐步接入 repeat、地形和 TAA。

### 质量审计记录

审计结论：这是独立草叶 SDF 草场和 TAA 稳定化结合的高成本自然场景案例，源码没有明确统一许可证。它应放在 natural.terrain-landscape / vegetation raymarch TAA 节点，而不是普通草贴图。

教学拆解应分两半：Buffer A 用 `sdGrassBlade2d/sdGrassBlade` 构造单片草叶，地形 guard 先排除远离地面的 ray，接近地面后在 repeat cell 和 3x3 邻域中随机旋转/缩放草叶并 raymarch；Buffer B/C 读取深度与相机元数据做历史重投影、Catmull-Rom 采样、YCoCg neighborhood clipping 和 0.9 历史混合。密集草叶能稳定，TAA 和草叶 SDF 同样重要。

质量边界：512 步 raymarch 与多 pass 历史缓冲成本高，首帧/分辨率变化需要收敛；缺真实风场。手册中应配关闭 TAA、开启 TAA、锐化后三张对比。
