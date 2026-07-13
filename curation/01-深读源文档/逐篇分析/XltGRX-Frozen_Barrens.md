# Frozen Barrens

```yaml
id: XltGRX
name: Frozen Barrens
author: knarkowicz
source_url: https://www.shadertoy.com/view/XltGRX
local_folder: assets/love-top-1000/000230-XltGRX-Frozen_Barrens
render_sample: artifacts/render-samples/XltGRX-Frozen_Barrens.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

## 视觉理解

截图是寒冷外星荒原：前景有巨大的蓝色冰板/晶体，地面覆雪并带有风蚀纹理，天空里有一颗巨大的黄褐色天体和雾状星尘。画面像 No Man's Sky 式的科幻冰原探索场景。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是主场景。`Terrain` 生成起伏雪地高度，`Scene` 把地形距离与重复布置的冰柱/冰板几何合并。`CastRay` 做地形和冰结构的距离场求交，命中后根据位置、法线、反射方向和 PBR helper 计算雪、冰、环境反射与折射。`Sky` 绘制大天体、星空、太阳和远景颜色，`VolumetricFog` 沿视线叠加低空雾，让冰原远处融入天光。

后期由 Bloom downsample、水平/垂直 blur 和 Image pass 的 ACES/vignette 完成。源码还提供 `FREE_CAMERA`，默认镜头是作者预设路径，取消注释后可用鼠标自由看场景。

### 教学拆解建议

- 教学书中拆到“冰雪材质”“外星地形”“多通道后期”三个索引入口。
- 可补 Buffer A/B/C/D/Image 的数据流图，说明 bloom 在四分之一分辨率上的代价控制。
- 前端标签建议补 icy-terrain、sdf-crystals、triplanar-ice-material、volumetric-fog、multi-pass-bloom。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

学习要点：
- 冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。
- 冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。
- 低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。
- Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。
- 天空大天体、星点、体积雾和冰面反射共同支撑“异星冰原”叙事，不应只学冰块材质。
- Bloom 在四分之一分辨率 downsample 后做横纵模糊，是高亮冰缘可控扩散的工程取舍。

练习方向：
- 第一阶段生成雪地高度场。先只输出地形高度、法线、坡度和雪层 mask，确认冰原底面成立。
- 第二阶段加入多尺度晶体 SDF。叠加重复 `RoundBox`/晶体结构，分开显示地形、冰板、大晶体、小晶体，确认冰板是场景结构而不是蓝色纹理。
- 第三阶段构建冰材质。给冰板加入三平面 normal 扰动、表面高光、环境反射、折射层和 Fresnel，比较蓝色 diffuse 与透明冰材质的差距。
- 第四阶段拆地表和晶体关系。测试晶体密度、倾斜角、重复尺度和雪面遮挡，观察外星地表尺度感如何从高度场和 SDF 结构共同产生。
- 第五阶段实现低空体积雾。用高度衰减和噪声密度压远景，单独输出雾量、远景衰减和最终合成，观察雾如何隐藏远处简化。
- 第六阶段写天空叙事。实现 `Sky` 的大行星、星点和太阳，并让环境反射参与冰面颜色，让天空天体和冰面反射互相呼应。
- 第七阶段实现 bloom 链路。做四分之一分辨率 downsample、横向/纵向 blur、Image 合成，比较高亮冰缘和太阳在不同 blur 强度下的扩散。
- 第八阶段做镜头路线测试。固定低机位、俯视、贴近晶体和远眺四个镜头，记录哪些层在近景负责材质细节，哪些层在远景负责外星尺度，避免只按默认相机理解场景。
- 第九阶段整理工程管线。画出 Buffer A 场景渲染、Buffer B/C/D bloom downsample/blur、Image 合成之间的数据流，标明哪些 pass 可降级、哪些 pass 会直接影响冰缘高光。
- 第十阶段输出六层拆解。按地形、晶体、冰材质、体积雾、天空、bloom 六层截图，形成可分别学习冰材质、外星地形和多 pass 后期的管线说明。

## 其他信息

### 可复用技巧

- 冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。
- 冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。
- 低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。
- Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。

### 局限

- 源码中未看到明确许可声明。
- 本地截图只验证默认相机，未测试 `FREE_CAMERA`。
- 分类时应同时标注 icy terrain、alien planet、SDF crystals、multi-pass bloom。

### 二次复查记录

Frozen Barrens 是“多 pass 科幻冰原场景”的综合型样本。它不是单一冰材质测试，而是地形高度场、重复 SDF 晶体、PBR 风格冰雪着色、体积雾、天体天空和 bloom/ACES 后期共同完成的场景。教学时适合放在 alien terrain showcase / icy material pipeline，也可作为多通道 Shadertoy 工程结构案例。

Buffer A 承担主渲染。`Terrain(vec2 p)` 用三角函数和噪声纹理生成起伏雪地高度；`Scene(vec3 p)` 把地形距离与多组重复、倾斜、圆角化的冰板/晶体合成，重复尺度有 200、150、70、30 等层级，因此既有大地貌也有近处结构。`CastRay` 最多 128 步命中场景，`SceneNormal` 求法线后进入材质阶段。

冰雪材质的重点是“分层而不是单色”。地表根据纹理和法线方向得到 snow mask，雪用高粗糙度，冰用低粗糙度和环境反射。`NormalMapTex` 与 `NormalMap` 采用三平面思路把纹理扰动投到复杂表面；冰层还使用折射方向和 triplanar 权重采样，让蓝色冰板内部有厚度和透光感。源码里有 PBR helper：Visibility、Distribution、Fresnel、LightSpecular，这让冰面高光比普通 lambert 更有硬冷质感。

氛围层非常完整。`Sky` 生成渐变天空、太阳、巨大行星、星点和流星；`VolumetricFog` 沿视线 64 步积分，带高度衰减、噪声密度和 Schlick 相函数，把远处冰原压进雾里。默认相机沿 40 秒路径贴近地形运动，`FREE_CAMERA` 可切到鼠标自由视角。后期链路清晰：Buffer B 以四分之一分辨率做 bloom downsample，Buffer C/D 分别做横向和纵向 32 半径高斯模糊，Image pass 合成 bloom、vignette、ACESFilm 和 gamma。

独特亮点是它把很多“看起来贵”的内容拆成可管理模块：主 pass 解决几何和材质，后续 pass 只处理高亮扩散和色调映射。学习时不应只记“冰原很好看”，而要拆成地形、晶体、冰雪 BRDF、体积雾、天空、后期六个层次。

### 质量审计记录

审计结论：这篇应归入 multi-pass alien terrain / SDF ice crystals / PBR-ish ice material / bloom pipeline。它不是单个冰材质 demo，而是完整异星冰原场景：地形、高耸冰板、天空天体、体积雾和后期共同成立。

教学手册中建议按管线拆：Buffer A 的 `Terrain` 生成雪地高度，`Scene` 用多尺度重复 `RoundBox` 和 `UnionRound` 加入倾斜冰板与小晶体；命中后用三平面法线扰动、雪层 mask、反射、折射层采样和 Fresnel/Distribution/Visibility helper 做冰雪材质；`Sky` 提供大天体、星点、太阳和环境反射；`VolumetricFog` 用 64 步低空雾压远景。Buffer B/C/D 是四分之一分辨率 bloom downsample 和横纵模糊，Image 再合成 bloom、vignette、ACES 和 gamma。

质量边界：源码未见明确许可证，默认样张只覆盖作者预设相机，`FREE_CAMERA` 未在本地验证。教学书中应把它拆进“冰材质”“外星地形”“多 pass bloom”三个入口。
