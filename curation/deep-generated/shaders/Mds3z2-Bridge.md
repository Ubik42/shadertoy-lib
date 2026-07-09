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
draft_source: curation/generated/shaders/Mds3z2-Bridge.md
```

## 视觉判断

本地截图显示一个冬季雪地桥梁场景：石桥横跨冰雪地面，远处有雪山、树林和浅蓝天空，桥面和栏杆带有脏污石材纹理，地面有细小雪点和阴影。它是完整自然环境中的程序桥模型，不是单纯抽象/SDF 示例。

视觉主题应归入 water-terrain-nature、raymarching-sdf、lighting-materials、texture-media 和 visual-composition。源码头部有严格版权限制，只能作为本地学习和链接式教育引用，不能作为训练或改写素材直接复用。

## 代码理解

单 Image pass，使用 3 个 texture 输入：石材/噪声/法线或扰动纹理。`bridge` 用 SDF 组合出桥体、拱、栏杆、柱子和球形装饰，桥面拱形由 `cos(pi*z/20)` 控制。`terrain` 从纹理噪声生成雪地高度，并为桥下河道/低洼区做形状修正。`trees` 在远处网格中按纹理随机种树，用 cone-like SDF 形成林线。

`map` 按 terrain、bridge、水面、trees 组合距离和材质 id。`raycast` 是标准 sphere tracing；`calcNormal` 用四面体采样估算法线；`softshadow` 和 `calcOcc` 提供软阴影与 AO。`shade` 根据材质 id 分配雪地、石桥、水面等材质，并用 `texturize` 做 biplanar / triplanar 风格采样，减少 UV 展开需求。

天空与云影也来自 texture noise：背景先生成蓝天和太阳光，再用 `iChannel1` 做云层混合；地表光照会乘以 `cloudShadow`，让云影影响桥和雪面。

## 重写简介

Bridge 是一个单 pass raymarch 雪地桥梁场景。它用 SDF 组合桥梁结构，用噪声纹理生成雪地高度和树林分布，再通过软阴影、AO、云影、雾化和后处理塑造完整冬季环境。适合学习 SDF 场景组织、程序地形与三平面纹理采样，但受源码版权限制，只应作为本地分析案例。

## 可复用技巧

- 用材质 id 随距离一起返回，能让 `map` 同时服务 raymarch 和 shading。
- 桥梁这类硬表面可用 box、sphere、cone 与重复 `mod` 组合出栏杆细节。
- Terrain、主体模型、水面和树木分层进入 `map`，便于逐项加 bounding volume 优化。
- 三平面纹理采样适合给 SDF 模型贴石材/雪地，不需要显式 UV。
- 云影可以通过把世界点投射到高空纹理坐标来近似，成本比真实云体阴影低。

## 局限

- 源码明确禁止复制、分发、商用、NFT 和 AI 训练；知识库只保留分析摘要和本地复核路径。
- 纹理输入强绑定，换资源会显著改变桥面和雪面质感。
- 场景是手调构图，桥模型和地形比例耦合紧密，复用时需要重建尺度。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/Mds3z2-Bridge.png`
- 本地源码：`assets/love-top-1000/000150-Mds3z2-Bridge/image.glsl`
- 输入资源：`texture` x3，本地预览可加载。

## 二次复查记录

这篇应作为“完整 SDF 自然场景组织”的分析案例，但要始终保留受限授权边界。它把桥梁硬表面、雪地高度场、远处树线、水面/低洼区域、天空云影和三纹理材质放在同一个单 pass 里。教学上可学习结构组织和取舍，不应把源码表达式当作可直接搬用的模板。

结构上，`map` 是阅读入口：`terrain` 先给雪地高度，`bridge` 用组合 SDF 生成桥体、拱、栏杆和装饰球，`trees` 在远处网格里按随机高度生成 cone-like 树线。材质 id 随距离一起返回，`shade` 再根据 id 分配雪、石材、水面等材质，并通过 `texturize` 做 biplanar/triplanar 风格采样。这个分层很适合讲“几何函数负责距离和 id，材质函数负责纹理与光照”。

它的独特亮点是自然环境的整体性。云影 `cloudShadow` 会影响地表光照，软阴影和 AO 把桥压进雪地，远处雾化让山和树不抢主体。学习手册里可以把它用作“完整画面不是堆更多几何，而是让光照、材质、天空和构图互相一致”的例子。

## 后续复查重点

- 在手册中只保留结构分析和本地复核路径，明确授权限制。
- 拆出 `map -> raycast -> shade -> cloudShadow/post` 的流程图。
- 和可自由复用的桥/建筑 SDF 案例分开放置，避免误导后续改写。

## 质量审计记录

审计结论：这是完整 SDF 冬季桥梁自然场景的结构分析样本，源码带严格使用限制。知识库应保留架构阅读、复核路径和学习要点，不把具体表达式当作可复用模板。

教学拆解应围绕结构而非复制：`map` 分层组合 terrain、bridge、水面和 trees，并随距离返回材质 id；`raycast/normal/shadow/AO` 提供统一几何查询；`shade` 根据 id 做雪、石材、水面和三平面纹理；`cloudShadow` 与天空、雾化、后处理统一冬季光照。

质量边界：纹理输入强绑定，桥和地形比例手调，授权限制明确。手册中应把它放在“受限源码案例：完整场景如何组织”的位置，并与可自由改写案例分开。
