# I've seen...

```yaml
id: ll3fz4
name: I've seen...
author: ocb
source_url: https://www.shadertoy.com/view/ll3fz4
local_folder: assets/love-top-1000/000116-ll3fz4-I_ve_seen...
thumbnail: assets/love-top-1000/000116-ll3fz4-I_ve_seen.../thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_voxel_outpost_scene
draft_source: curation/generated/shaders/ll3fz4-I_ve_seen.md
```

## 视觉判断

这是一个 Blade Runner 氛围的外星前哨/体素城市场景，画面由三套交错 voxel 网格、低太阳/月面、红色熔岩裂缝、远处建筑剪影和镜头光斑组成。它应作为“科幻体素城市 / analytic ray tracing / 氛围场景组织”案例学习，不是音频或普通星云背景。

原始标签包括：raytracing, grid, voxel, planet, stars, city, replicant。

原始描述线索：...things you people wouldn't believe. Attack ships on fire off the shoulder of Orion. I watched c-beams glitter in the dark near the Tannhäuser Gate. All those moments will be lost in time, like tears in rain. Replicant outpost. This time... no hope.

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 buffer + image，复杂度为 high。

主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。

- GLSL 行数：867
- GLSL 字节数：26536
- 主要函数名：`Hsh`, `Hsh2`, `boxImpact`, `checkWindow`, `cylinderImpact`, `fewStars`, `flare`, `getCamPos`, `getNextPlan`, `getNextPlanBis`, `getRay`, `gndFactor`, `lava`, `lensflare3D`, `mainImage`, `map`, `mapGnd`, `metalPlate`, `moonGlow`, `shadTrace`, `shadTraceBis`, `shadow`, `sphereImpact`, `starGlow`, `stars`, `tex3D`, `texBump`, `trace`, `traceBis`, `traceGround`, `traceWindow`, `voxInfo`, `voxInfoBis`, `winGlow`

- bufferReads: 0
- textureSamples: 18
- loops: 6
- noiseMentions: 3
- raymarchMentions: 0
- sdfMentions: 3
- lightingMentions: 15
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/95b90082f799f48677b4f206d856ad572f1d178c676269eac6347631d4447258.jpg<br>2:texture /media/a/bd6464771e47eed832c5eb2cd85cdc0bfc697786b903bfd30f890f9d4fc36657.jpg<br>3:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62026323501aa.jpg | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:musicstream https://soundcloud.com/analogsweden/the-escape-moment-lost?in=jack-pittorino/sets/blade-runner-1 | 0:4dXGR8 |

## 重写简介

I've seen... 是一个 Blade Runner 氛围的外星前哨/体素城市场景。主要视觉都在 Image pass 中完成，技术线索包括 analytic ray tracing、三套交错体素网格、窗口/金属/地面材质、星空月面、lava emissive 和 lens flare。Buffer A 只是 musicstream stub，占位输出蓝色，不参与 Image pass。

## 可复用技巧

- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录已完成源码主路径复核，仍需要补鼠标视角和远近景截图。
- 如果后续用于 shader 生成参考，应重点复用 voxel grid traversal、窗口发光和星体/尘埃后处理；musicstream 不是渲染依赖。
- thumbnail: assets/love-top-1000/000116-ll3fz4-I_ve_seen.../thumbnail.jpg
- preview support: musicstream 缺失不阻断静态画面学习；尾随点目录在 Windows 普通路径下不稳。

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是 Blade Runner 氛围的太空/外星前哨 raytracing 场景，主要实现都在 Image pass；Buffer A 只挂了 musicstream stub 并输出蓝色占位，不是核心反馈链路，也没有被 Image 消费。
- 核心路径：Image pass 通过 `voxInfo()`、`voxInfoBis()` 生成三组相交网格与变尺寸 voxel，`trace()`、`traceBis()`、`traceGround()`、`traceWindow()` 分别处理体素结构、远处球体/天体、地面和窗格；`stars()`、`fewStars()`、`starGlow()`、`lensflare3D()` 与 `lava()` 负责星空、镜头光斑和地表发光细节。
- 预览缺口：missing-media 主要来自 SoundCloud musicstream；当前主视觉使用本地纹理通道和程序 tracing，音乐缺失不应阻止静态画面学习。另一个工程注意点是本地 raw 目录名来自标题 `I've seen...`，尾部点在 Windows shell 下不稳，抓取器已修正后续目录清洗规则。
- 可复用价值：适合作为“程序体素城市/前哨 + 星体背景 + 强氛围后处理”的参考。AI 生成相似场景时可复用 voxel 网格划分、窗口检查、星光方向、lava emissive 和 lens flare 层，而不是只描述“太空城市”。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为程序体素前哨/科幻城市氛围案例进入教学手册，而不是 audio 或常规 multi-pass feedback 案例。缩略图显示低太阳/月面、黑色地表、红色熔岩裂缝和远处建筑剪影，视觉重点是空间布局与气氛。
- 技术定位：Image pass 用 `voxInfo()` / `voxInfoBis()` 在多套网格中生成可变尺寸体素与大 dome，用 `trace()`、`traceBis()`、`traceGround()`、`traceWindow()` 分离城市结构、球体、地面和窗格；`stars()`、`moonGlow()`、`lava()`、`lensflare3D()` 和 `winGlow()` 负责背景与发光层。
- 运行依赖判断：Image pass 依赖三张本地 texture；Buffer A 的 musicstream stub 没有被 Image 读取。没有模型资源；尾随点目录需要用扩展路径或清洗后的目录名访问。
- 学习拆解建议：先关闭天空/镜头光斑只看体素网格命中，再单独打开 window glow、lava emissive、moon/stars 和 lens flare；再比较鼠标默认相机与自动相机的城市尺度感。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ll3fz4-I_ve_seen.md`
- Local folder: `assets/love-top-1000/000116-ll3fz4-I_ve_seen...`
- Thumbnail: `assets/love-top-1000/000116-ll3fz4-I_ve_seen.../thumbnail.jpg`
