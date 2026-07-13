# Extruded Bauhaus Truchet Pattern

```yaml
id: dl2fzz
name: Extruded Bauhaus Truchet Pattern
author: Shane
source_url: https://www.shadertoy.com/view/dl2fzz
local_folder: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern
thumbnail: assets/love-top-1000/000135-dl2fzz-Extruded_Bauhaus_Truchet_Pattern/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_truchet_brdf
```

## 简介

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

## 视觉理解

Extruded Bauhaus Truchet Pattern 是一个挤出的 Bauhaus/Truchet 拼贴材质场景。缩略图里是密集的橙、蓝、金、黑色几何瓷砖，有三角形、圆弧、圆孔和金属铆钉，表面有明显厚度、倒角、AO、金属/陶瓷反射和景深虚化。

原始标签包括：raymarch, truchet, brdf, cook, torrance, traversal, bdrf, bauhaus。

原始描述线索：作者说明这是带简化 Cook-Torrance diffuse/specular lighting 的 extruded Bauhaus Truchet pattern，用于产生硬陶瓷和金属 tile 的感觉。

它依赖两张本地纹理作为 tri-planar 材质纹理/划痕纹理，Buffer A 自读上一帧但主要用于 buffer 输出给 Image 做 DOF 后处理。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Buffer A 渲染线性颜色和深度 + Image 景深/gamma，复杂度为 high。Buffer A 中 `tr` 生成每个方格内的 2D Truchet SDF，`m` 把 2D 图案 extrude 成 3D tile，raymarch 时用 cell boundary trick 限制步长，命中后用 Cook-Torrance/GGX 风格 BRDF 着色。

主要技术归类为：2D Truchet SDF generation、extrusion SDF、cell boundary traversal、raymarching, tri-planar texturing、GGX/Cook-Torrance BRDF、metal/dielectric material split、soft shadow、ambient occlusion、depth of field postprocess。

- GLSL 行数：962
- GLSL 字节数：31424
- 主要函数名：`tr`, `m`, `opExtrusion`, `tex3D`, `softShadow`, `calcAO`, `nr`, `D_GGX`, `G_Smith`, `BRDF`, `DpthFld`, `mainImage`

- bufferReads: 0
- textureSamples: 3
- loops: 5
- noiseMentions: 5
- raymarchMentions: 1
- sdfMentions: 3
- lightingMentions: 32
- derivativeMentions: 2

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:texture /media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- 顶部 define 控制风格：`EDGES` 画边、`HOLES` 随机加铆钉孔、`METAL_AMOUNT=.35` 控制金属比例、`COLOR_VARIETY` 控制调色复杂度。
- `tr(oP,d,id,oID)` 是 2D 图案生成器。它先把平面分成 square cells，并让列随时间滑动；每个 cell 根据 hash 随机旋转，再按 `rnd2` 选择三类 tile：对角三角形、中央圆形方块、三段圆弧。
- `tr` 输出最多三个 2D 距离 `d.xyz` 和对应局部 ID，用于给同一 cell 里的不同子形状赋予不同高度、颜色和材质。
- `hm3(id)` 由 hash 返回三通道高度，`m(p)` 调用 `tr` 后用 `opExtrusion(d,p.z,h,sf)` 把 2D SDF 挤出到 z 方向，叠加一点 bevel 让边缘反光。
- `m` 同时计算 `gCD`，也就是沿当前 ray 到下一个 cell boundary 的距离；raymarch 时步长取 `min(d*.9,gCD)`，避免在同一 cell 内重复追踪过远，也保证每个 cell 基本只处理一次。
- `softShadow` 和主 raymarch 一样设置 `gDir/gRd`，在 shadow ray 上同样利用 cell boundary distance。
- `tex3D` 是 tri-planar texture blending，用表面 normal 权重混合三个方向的纹理采样，避免 UV 展开。
- `BRDF` 实现简化 Cook-Torrance：GGX normal distribution、Schlick-GGX geometry term、Fresnel-Schlick，金属材质用 base color 做 F0，非金属保留 diffuse。
- 命中后根据 `objID` 区分背板和 tile。tile 根据 hash 选择颜色、金属/非金属、roughness、划痕纹理、边缘高光、铆钉孔和 face gradient。
- Buffer A 输出 `vec4(linearColor, t)`，第四通道保存相机距离。
- Image 的 `DpthFld` 读取 Buffer A 的 alpha/depth，以焦点 `focD=2.5` 和 `coc=.5` 计算 blur 半径，25 tap box 采样后做 gamma 输出。

### 教学拆解建议

- 适合归入 patterns-geometry、lighting-materials、raymarching-sdf、postprocessing 和 texture-media 专题。
- 后续若做前端学习页，可给它画一张 `2D tile SDF -> extrusion -> BRDF -> DOF` 的流程图。
- 与 `tripney spears` 都是图案化/版画式重绘，但本篇是纯程序几何和材质，不依赖视频输入。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、PBR、BRDF、粗糙度与金属度、Bloom、景深、运动模糊、色调映射与风格化后期、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

学习要点：
- 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。
- 对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。
- 每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。
- tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。

练习方向：
- 第一阶段只做 2D 图案。写 `tr`：在 square cell 内生成三角形、中心圆形方块、三段圆弧三类 2D distance，并为每个子形状保留 ID。
- 第二阶段随机化 tile 布局。给 cell 加随机旋转、列滑动和局部子 ID，可视化每个 tile 的图案类型、方向和子形状编号，先确认 Bauhaus/Truchet 平面构图成立。
- 第三阶段挤出成 3D。用 `opExtrusion` 把 2D distance 挤出成带 bevel 的 tile，分别输出顶面、侧面、bevel 和孔洞 mask，确认图案真的变成可打光几何。
- 第四阶段让 ID 驱动材质。用子形状 ID 控制高度、颜色、metalness、roughness 和孔洞，比较统一材质与按 ID 分材质的可读性。
- 第五阶段加入 cell-aware traversal。在 raymarch 与 shadow ray 中加入到下一 cell boundary 的距离 `gCD`，比较普通步进和 cell-aware traversal 在密集网格中的采样成本。
- 第六阶段接完整材质与后处理。加入 tri-planar 纹理、简化 Cook-Torrance/GGX、划痕、铆钉孔和 Buffer A 深度 alpha，让 Image pass 做 DOF。
- 第七阶段画流程图。整理 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF`，说明它是图案到几何到材质的完整链，不只是 Truchet 公式。

### 学习拆解与前端展示补充

- 增加 `tr` 2D-pattern inspector。显示 square cell、随机旋转、列滑动、三角形/圆形方块/三段圆弧距离、子形状 ID 和局部 tile 类型。
- 做 extrusion pipeline panel。展示 2D distance、`opExtrusion` 顶面/侧面/bevel、随机高度 `hm3`、孔洞/铆钉和 z 向厚度。
- 建 cell-aware traversal debugger。输出 `gCD` 到下一 cell boundary 的距离、普通步进 vs `min(d*.9,gCD)`、shadow ray 中的边界步进和采样成本。
- 做 material-BRDF layer split。按 ID 展示 color、metalness、roughness、tri-planar texture、划痕、edge highlight、简化 GGX/Schlick BRDF 和 DOF alpha 深度。
- 前端展示建议：提供 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF` 流程图、tile-id debug、extrusion cross-section、cell-boundary traversal meter、triplanar texture tabs、DOF before/after、texture dependency badge 和“2D 图案挤出材质墙非单纯 Truchet/严格 PBR 标准库”提示。

## 其他信息

### 可复用技巧

- 先设计 2D SDF pattern，再用 `opExtrusion` 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。
- 对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。
- 每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。
- tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。
- Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

### 局限

- Buffer A 非常大，教学时应按 `tr -> m -> raymarch -> material -> DOF` 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。
- `gCD` cell boundary trick 与方格 Truchet 结构强绑定，迁移到其他拓扑需要重新推导。
- 源码体量较大，教学时应补几何层、材质层和重复结构示意图，方便区分 Truchet 构型与着色。

### 二次复查记录

### 学习定位

这个 shader 应该放在“2D 图案挤出到 3D 材质 / Truchet 程序瓷砖”这一类。它不是单纯 Truchet pattern，也不是单纯 BRDF demo，而是完整展示了从平面图案生成、挤出几何、cell traversal、材质 ID、tri-planar 纹理、Cook-Torrance 近似到 DOF 后处理的整条链路。

### 源码确认

Buffer A 的 `tr` 是核心图案函数。它按 square cell 切分平面，让列随时间滑动，每个 cell 随机旋转，再用随机值选择三类图案：对角三角形、中心圆形方块、三段圆弧。`tr` 输出三个 2D distance 和对应 ID，后面用这些 ID 驱动高度、颜色和材质。

`m(p)` 调用 `tr` 得到 2D 距离后，用 `opExtrusion(d, p.z, h, sf)` 把图案挤出成 z 向 tile，并用 bevel 增强边缘反光。它还计算 `gCD`，也就是当前 ray 到下一个方格边界的距离；主 raymarch 用 `t += min(d*.9, gCD)`，shadow ray 也用类似逻辑，避免在大网格里盲目小步追踪。

### 材质与后处理

材质部分用 `tex3D` 做 tri-planar 纹理采样，再根据 tile ID 随机决定配色、金属或介质、roughness、划痕、边缘和铆钉孔。`BRDF` 里有 GGX 分布、Smith 几何项和 Schlick Fresnel，作者也明确这是视觉用简化实现。Buffer A 把线性颜色和深度写出，Image pass 的 `DpthFld` 读取 alpha 深度做景深，再 gamma 输出。

### 学习建议

这篇不适合从头顺读。建议按 `tr -> opExtrusion/m -> raymarch/gCD -> material ID -> BRDF -> DOF` 六段拆开。它尤其适合用流程图教学，因为每一层都把上一层的结果变成下一层的输入：2D distance 变几何，ID 变材质，深度变后处理。

### 质量审计记录

审计结论：这是 2D Bauhaus/Truchet SDF 图案挤出为 3D 材质墙，并接 tri-planar texture、BRDF 和 DOF 的完整案例，源码没有明确统一许可证且依赖两张纹理。它应放在 geometry.sdf-primitives-composition / 2D pattern extrusion 节点，并与 material.pbr-brdf 交叉引用。

教学拆解应严格分段：`tr` 在 square cell 内生成三类 Truchet/Bauhaus 2D distance 和子形状 ID；`m/opExtrusion` 把 2D 距离挤出成带 bevel 的 tile，并保留高度、材质、孔洞和边界信息；`gCD` 用到下一 cell boundary 的距离限制主 ray 和 shadow ray 步长；材质层用 ID 驱动颜色、metalness、roughness、划痕和铆钉孔；Image pass 读取 Buffer A 深度做 DOF。它是“图案 -> 几何 -> 材质 -> 后处理”的完整链。

质量边界：BRDF 是视觉简化，`gCD` 与方格拓扑强绑定，纹理缺失会削弱材质细节。手册中应画 `2D tile SDF -> extrusion -> material ID -> BRDF -> DOF` 流程图。
