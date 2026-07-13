# Bridge

```yaml
id: Mds3z2
name: Bridge
author: iq
source_url: https://www.shadertoy.com/view/Mds3z2
local_folder: assets/love-top-1000/000150-Mds3z2-Bridge
thumbnail: assets/love-top-1000/000150-Mds3z2-Bridge/thumbnail.jpg
render_sample: artifacts/render-samples/Mds3z2-Bridge.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Bridge 是一个单 pass raymarch 雪地桥梁场景。它用 SDF 组合桥梁结构，用噪声纹理生成雪地高度和树林分布，再通过软阴影、AO、云影、雾化和后处理塑造完整冬季环境。适合学习 SDF 场景组织、程序地形与三平面纹理采样，但受源码版权限制，只应作为本地分析案例。

## 视觉理解

本地截图显示一个冬季雪地桥梁场景：石桥横跨冰雪地面，远处有雪山、树林和浅蓝天空，桥面和栏杆带有脏污石材纹理，地面有细小雪点和阴影。它是完整自然环境中的程序桥模型，不是单纯抽象/SDF 示例。

视觉主题应归入 water-terrain-nature、raymarching-sdf、lighting-materials、texture-media 和 visual-composition。源码头部有严格版权限制，只能作为本地学习和链接式教育引用，不能作为训练或改写素材直接复用。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，使用 3 个 texture 输入：石材/噪声/法线或扰动纹理。`bridge` 用 SDF 组合出桥体、拱、栏杆、柱子和球形装饰，桥面拱形由 `cos(pi*z/20)` 控制。`terrain` 从纹理噪声生成雪地高度，并为桥下河道/低洼区做形状修正。`trees` 在远处网格中按纹理随机种树，用 cone-like SDF 形成林线。

`map` 按 terrain、bridge、水面、trees 组合距离和材质 id。`raycast` 是标准 sphere tracing；`calcNormal` 用四面体采样估算法线；`softshadow` 和 `calcOcc` 提供软阴影与 AO。`shade` 根据材质 id 分配雪地、石桥、水面等材质，并用 `texturize` 做 biplanar / triplanar 风格采样，减少 UV 展开需求。

天空与云影也来自 texture noise：背景先生成蓝天和太阳光，再用 `iChannel1` 做云层混合；地表光照会乘以 `cloudShadow`，让云影影响桥和雪面。

### 教学拆解建议

- 在手册中只保留结构分析和本地复核路径，明确授权限制。
- 拆出 `map -> raycast -> shade -> cloudShadow/post` 的流程图。
- 和可自由复用的桥/建筑 SDF 案例分开放置，避免误导后续改写。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Bridge 是一个单 pass raymarch 雪地桥梁场景。它用 SDF 组合桥梁结构，用噪声纹理生成雪地高度和树林分布，再通过软阴影、AO、云影、雾化和后处理塑造完整冬季环境。适合学习 SDF 场景组织、程序地形与三平面纹理采样，但受源码版权限制，只应作为本地分析案例。

学习要点：
- 这是受限源码的完整冬季 SDF 场景案例，重点是桥、雪地、树线、水面、天空和云影如何组织成统一画面。
- `map` 分层组合 terrain、bridge、水面和 trees，并随距离返回材质 id，让几何查询和 shading 分工清楚。
- 桥梁硬表面由 box、sphere、cone、圆角/重复结构拼出桥体、拱、栏杆和装饰球。
- `texturize` 的 biplanar/triplanar 风格采样把石材、雪地、水面材质贴到 SDF 上，避免显式 UV 展开。
- `cloudShadow`、softshadow、AO、天空、雾化和后处理共同把桥压进冬季环境，完整画面不是只靠几何数量。

练习方向：
- 第一阶段画出 `terrain/bridge/water/trees -> map -> raycast -> shade -> cloudShadow` 的流程图，先用图说明数据流。受限源码案例重点学结构组织，不把具体表达式当作可复制模板。
- 第二阶段做原创简化桥：先桥面和拱，再栏杆重复和装饰球，逐步输出 SDF 距离和最近部件 id。桥梁硬表面适合从大体块到重复细节逐层加。
- 第三阶段给雪地、石桥、水面、树线分别输出 material id 调试色，确认 `map` 分层。每个材质 id 都应能在 `shade` 中走独立颜色、纹理和粗糙度逻辑。
- 第四阶段用三平面采样给圆角盒桥墩贴石材，比较有无显式 UV 的差异。SDF 场景常没有现成 UV，triplanar/biplanar 是把纹理贴到程序硬表面的实用方法。
- 第五阶段增加云影 mask，只乘在地表和桥面光照上，观察场景一致性变化。云影能把天空、雪地和桥连成同一个天气系统，比只改天空颜色更有效。
- 第六阶段逐项打开 soft shadow、AO、雾化和后处理，记录冬季完整场景如何成立。桥、雪、树、天空都要被同一套光照和雾统一。
- 第七阶段做受限源码改写练习：用自己的桥、自己的雪地噪声和自己的纹理替代，只保留“分层 map + material id + 三平面 + 云影”的架构。
- 第八阶段写边界说明：纹理输入强绑定，桥和地形比例手调，授权限制明确；适合学习完整场景组织，不适合抽源码当模板。

### 学习拆解与前端展示补充

- 这篇应作为受限源码的完整 SDF 场景组织案例。前端要把授权边界、来源链接和本地复核路径放在条目头部，后续只展示结构分析。
- 场景流程要画清：`terrain/bridge/water/trees -> map(distance,id) -> raycast -> normal/shadow/AO -> shade -> cloudShadow/fog/post`。
- 几何层要能开关：雪地高度场、桥体大形、拱、栏杆重复、装饰球、水面、远树。每层都应显示距离场灰度和材质 id。
- 材质和环境统一性要单独讲：triplanar/biplanar 纹理、soft shadow、AO、云影、天空、雾化如何把桥压进冬季场景。
- 前端展示建议：做成“Bridge 受限场景结构页”，包含流程图、分层几何开关、material id 调试、三平面纹理示意、云影/雾化对照和原创改写练习入口。

## 其他信息

### 可复用技巧

- 用材质 id 随距离一起返回，能让 `map` 同时服务 raymarch 和 shading。
- 桥梁这类硬表面可用 box、sphere、cone 与重复 `mod` 组合出栏杆细节。
- Terrain、主体模型、水面和树木分层进入 `map`，便于逐项加 bounding volume 优化。
- 三平面纹理采样适合给 SDF 模型贴石材/雪地，不需要显式 UV。
- 云影可以通过把世界点投射到高空纹理坐标来近似，成本比真实云体阴影低。

### 局限

- 源码明确禁止复制、分发、商用、NFT 和 AI 训练；知识库只保留分析摘要和本地复核路径。
- 纹理输入强绑定，换资源会显著改变桥面和雪面质感。
- 场景是手调构图，桥模型和地形比例耦合紧密，复用时需要重建尺度。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/Mds3z2-Bridge.png`
- 本地源码：`assets/love-top-1000/000150-Mds3z2-Bridge/image.glsl`
- 输入资源：`texture` x3，本地预览可加载。

### 二次复查记录

这篇应作为“完整 SDF 自然场景组织”的分析案例，但要始终保留受限授权边界。它把桥梁硬表面、雪地高度场、远处树线、水面/低洼区域、天空云影和三纹理材质放在同一个单 pass 里。教学上可学习结构组织和取舍，不应把源码表达式当作可直接搬用的模板。

结构上，`map` 是阅读入口：`terrain` 先给雪地高度，`bridge` 用组合 SDF 生成桥体、拱、栏杆和装饰球，`trees` 在远处网格里按随机高度生成 cone-like 树线。材质 id 随距离一起返回，`shade` 再根据 id 分配雪、石材、水面等材质，并通过 `texturize` 做 biplanar/triplanar 风格采样。这个分层很适合讲“几何函数负责距离和 id，材质函数负责纹理与光照”。

它的独特亮点是自然环境的整体性。云影 `cloudShadow` 会影响地表光照，软阴影和 AO 把桥压进雪地，远处雾化让山和树不抢主体。学习手册里可以把它用作“完整画面不是堆更多几何，而是让光照、材质、天空和构图互相一致”的例子。

### 质量审计记录

审计结论：这是完整 SDF 冬季桥梁自然场景的结构分析样本，源码带严格使用限制。知识库应保留架构阅读、复核路径和学习要点，不把具体表达式当作可复用模板。

教学拆解应围绕结构而非复制：`map` 分层组合 terrain、bridge、水面和 trees，并随距离返回材质 id；`raycast/normal/shadow/AO` 提供统一几何查询；`shade` 根据 id 做雪、石材、水面和三平面纹理；`cloudShadow` 与天空、雾化、后处理统一冬季光照。

质量边界：纹理输入强绑定，桥和地形比例手调，授权限制明确。手册中应把它放在“受限源码案例：完整场景如何组织”的位置，并与可自由改写案例分开。
