# Underground Passageway

```yaml
id: XdcfDf
name: Underground Passageway
author: Shane
source_url: https://www.shadertoy.com/view/XdcfDf
local_folder: assets/love-top-1000/000174-XdcfDf-Underground_Passageway
render_sample: artifacts/render-samples/XdcfDf-Underground_Passageway.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条潮湿的地下岩石通道，镜头朝向远处冷蓝色洞口，地面有沙土，顶上有混凝土/金属通风结构。整体比普通洞穴更像人工废弃通道，岩壁纹理细且有明显 bump。

## 代码理解

两 pass：Buffer A 在初始若干帧生成一张可重复岩石高度图，Image pass 用它做通道几何和材质。Buffer A 的 `splatter` 是核心纹理算法：在 7x7 邻域 cell 中放带旋转、缩放、偏移的 `rock` 楔形/方形对象，取最近距离并混合多层频率，最后把结果存在 alpha 通道。

Image pass 中 `path(z)` 定义隧道中心线，相机、灯光和 SDF 都沿同一条路径前进。`map` 先把 `p.xy` 减去路径偏移，再组合圆/八边形截面的岩洞、地面、重复通风管、shaft holes 和 vent grid，并把四类距离保存到 `vObjID` 供材质识别。渲染用 128 步 trace、函数 bump、三向纹理 bump、soft shadow、AO、曲率 `curve` 和砂岩/沙地混合。

## 重写简介

一个路径同步的地下通道 raymarch 场景。它先在 buffer 中生成可重复岩石高度图，再把该纹理包到弯曲隧道 SDF 上，结合通风井、地面、bump、曲率和雾做出潮湿岩洞通道。

## 可复用技巧

- 成本高的程序化岩石纹理可以放到 buffer 初始化阶段，主 pass 只采样。
- 通道类场景同样要让 camera path、light path 和 SDF path 使用同一函数。
- `vObjID` 保存多个候选距离，命中后再决定材质，比只返回最小距离更利于交界混合。
- 岩壁可信度主要来自多层 bump、AO、曲率暗化和沙地/岩石交界过渡。

## 局限

- Buffer A 初始生成逻辑和主 pass 强耦合，换分辨率或输入时需要验证缓存刷新。
- 纹理和 bump 采样较多，实时性能压力不小。
- 视觉围绕固定前进镜头设计，自由视角下重复通风结构会更明显。

## 二次复查记录

这条应放进“预计算程序纹理驱动的场景细节”章节。Buffer A 是核心教学点：`splatter` 在 7x7 邻域 cell 中摆放带旋转、缩放、偏移的楔形/方形 rock，高成本地生成岩石高度图；主 pass 只在 `iFrame < 10` 或分辨率变化时重算，后续把 alpha 通道当作可重复 rock texture 使用。

Image pass 是路径通道场景的完整版本。`path(z)` 同时作用于相机、lookAt、灯光和 SDF，`p.xy -= path(p.z).xy` 把隧道几何包到弯曲中心线上。`map` 中把岩洞、vent shaft、shaft holes、vent grid、ground 四类候选距离分别保存在 `vObjID`，命中后再从 `svVobjID` 判断材质，比单纯返回最小距离更利于交界过渡。

材质和光照细节很多，但主线应抓住三层：预计算岩石高度图负责宏观表面，函数 bump 与 tri-planar texture bump 增加近景细节，`curve`、AO、soft shadow 和 vent 灯光塑造潮湿地下通道氛围。它可以和 `Desert Passage` 对照：两者都用路径隧道，本文更强调 buffer 预计算和人工结构嵌入。

## 后续复查重点

- 标签建议：预计算高度图、rock splatter、路径通道、vent shaft、vObjID 材质识别、tri-planar bump。
- 手册中应画出 `Buffer A rock heightmap -> Image tunnel SDF -> bump/material/lighting`。
- 可与纯函数洞穴区分：本条展示何时值得把高成本程序纹理缓存到 buffer。
