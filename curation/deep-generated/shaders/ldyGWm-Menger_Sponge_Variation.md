# Menger Sponge Variation

```yaml
id: ldyGWm
name: Menger Sponge Variation
author: Shane
source_url: https://www.shadertoy.com/view/ldyGWm
local_folder: assets/love-top-1000/000146-ldyGWm-Menger_Sponge_Variation
thumbnail: assets/love-top-1000/000146-ldyGWm-Menger_Sponge_Variation/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_fractal_reflection
draft_source: curation/generated/shaders/ldyGWm-Menger_Sponge_Variation.md
```

## 视觉判断

Menger Sponge Variation 是一个木质分形空间/隧道。缩略图中可以看到大量棕色木纹方块构成的 Menger-like 立体孔洞，视角像在无限重复的立方结构内部向前看，中心远处有蓝白光源。表面带木材纹理、亮边、高光和微弱反射，不是纯数学线框。

原始标签包括：raymarching, fractal, menger, reflections, wood, sponge。

原始描述线索：作者说明这是标准 repeat Menger Sponge 公式的轻微变体，并认为廉价反射部分值得参考。

## 代码理解

代码结构为单 Image pass，依赖一张木纹/噪声纹理，复杂度 medium。`map` 是四层 Menger 变体：前两层接近普通 void cube 重复，第三层用二分空间制造变化，第四层增加细小孔洞。raymarch 命中后使用 tri-planar 纹理采样和一次短反射追踪。

主要技术归类为：Menger sponge variation、fractal SDF、sphere tracing、tri-planar wood texturing、cheap reflection raymarch、AO、soft shadow、barrel-distorted camera。

- GLSL 行数：379
- GLSL 字节数：14086
- 主要函数名：`map`, `trace`, `refTrace`, `normal`, `calculateAO`, `softShadow`, `tex3D`, `sminP`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 3
- raymarchMentions: 3
- sdfMentions: 23
- lightingMentions: 19
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr |

核心链路：

- `map(q)` 用四段 `abs(fract(...)-...)` 构建分形距离。每层把当前空间划成不同尺度的 void cube，并用 `max` 叠加成“挖洞”效果。
- 第三层不是标准除以 3，而是 `q*2` 的二分细分，给 Menger 结构带来非标准块状变化。
- 第四层 `q*3/.5` 增加非常小的孔洞，负责近景木块上的细密开口。
- `trace` 最多 64 步，阈值 `0.0025*t` 随距离放大；`refTrace` 只走 16 步，用于低成本反射。
- `normal` 用四面体采样减少 `map` 调用次数，并略增采样距离来掩盖命中误差。
- `tex3D` 对输入纹理做 tri-planar blending，根据法线权重在 yz/zx/xy 三个平面采样，避免明显 UV 展开。
- 表面颜色用 `tex3D(iChannel0, sp*2, sn)` 得到木纹，再根据局部 `abs(mod(sp,3)-1.5)` 给内部块面做偏蓝/偏暗调整。
- `softShadow`、`calculateAO` 分别负责阴影和自遮挡；反射分支从命中点沿反射方向再次短 march，采样反射点木纹和光照后以 0.25 混入。
- 相机沿 z 方向随 `iTime` 前进，射线有轻微 barrel distortion，并绕 xy/xz 旋转形成穿行感。

## 重写简介

Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间。适合学习“分形 SDF 如何材质化”和“反射不完整但视觉足够”的取舍。

## 可复用技巧

- Menger 类距离场可逐层 `max` 叠加挖洞，每层尺度不必都严格除以 3。
- 对程序分形加贴图时，tri-planar 比手写 UV 更稳。
- 反射可以只短步数 raymarch，并降低权重，用视觉近似换性能。
- 远处命中阈值随距离增大能减少深处结构的过采样。
- 内部重复结构可用 `mod` 后的局部坐标做材质分区。

## 局限

- 依赖本地纹理输入；没有这张 texture 时木质感会明显下降。
- 分形结构容易 alias，尤其在远处中心孔洞区域。
- 反射不是物理正确，只是二次短 raymarch 的视觉补光。
- 作者注释也提醒 lighting 是即兴调出来的，不应当作严谨 PBR 示例。
- thumbnail: assets/love-top-1000/000146-ldyGWm-Menger_Sponge_Variation/thumbnail.jpg

## 后续复查重点

- 可与 Menger Journey、Fractal Cave、Mandelbulb、wood material 条目关联。
- AI 检索时应把它归为 fractal SDF + materialized procedural structure，而不是普通木墙室内场景。

## 二次复查记录

这条适合放在“Menger/分形空间如何材质化”的学习节点。它的形体不是把标准 Menger 公式原封不动搬进来，而是在 `map` 中把几层 void-cube 逻辑重新组合：前两层给出大孔洞骨架，第三层用二分细分制造非标准块状变化，第四层叠小尺度孔洞。学习者应该从这里理解，分形 SDF 的关键不只是“迭代次数越多越复杂”，而是每一层在视觉尺度上承担不同职责。

材质部分比几何同样重要。`tex3D` 用 tri-planar 方式把木纹纹理投到分形表面，避免给这种无显式 UV 的内部结构展开坐标；`normal`、`calculateAO` 和 `softShadow` 让木块孔洞有接触暗部；`refTrace` 只用 16 步做低成本反射，再用较低权重混回主颜色。它的独特亮点是把抽象数学 sponge 变成“可进入的木质建筑/隧道”，而不是停留在灰色距离场演示。

教学时可以把它拆成三层练习：先只写 Menger void-cube map，观察孔洞尺度；再加入 tri-planar 材质，让分形表面有物质感；最后加入短反射和路径相机，得到“穿行空间”。需要注意它对输入木纹依赖明显，远处孔洞也容易 alias。它适合提供“分形结构材质化”的方法，不适合作为真实建筑结构或物理反射范例。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldyGWm-Menger_Sponge_Variation.md`
- Local folder: `assets/love-top-1000/000146-ldyGWm-Menger_Sponge_Variation`
- Thumbnail: `assets/love-top-1000/000146-ldyGWm-Menger_Sponge_Variation/thumbnail.jpg`

## 质量审计记录

审计结论：这是 Menger 分形空间材质化与廉价反射的案例，源码没有明确统一许可证且依赖木纹纹理。它应放在“分形 SDF 如何变成可进入空间”的章节，而不是只按 Menger 公式归类。

教学拆解应按三层练习：第一层只看 `map` 中几轮 void-cube 逻辑，理解大孔洞、二分变化和小孔洞各自承担的尺度职责；第二层加入 `tex3D` tri-planar 木纹、AO 和 soft shadow，让抽象分形有物质感；第三层加入 `refTrace` 的 16 步短反射和路径相机，形成木质隧道穿行。

质量边界：纹理对木质观感影响大，远处孔洞容易 alias，反射只是低权重二次 raymarch。手册中应把它标为“分形结构材质化/视觉取舍”，不作为物理反射或真实建筑范例。
