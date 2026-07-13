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
```

## 简介

Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间。适合学习“分形 SDF 如何材质化”和“反射不完整但视觉足够”的取舍。

## 视觉理解

Menger Sponge Variation 是一个木质分形空间/隧道。缩略图中可以看到大量棕色木纹方块构成的 Menger-like 立体孔洞，视角像在无限重复的立方结构内部向前看，中心远处有蓝白光源。表面带木材纹理、亮边、高光和微弱反射，不是纯数学线框。

原始标签包括：raymarching, fractal, menger, reflections, wood, sponge。

原始描述线索：作者说明这是标准 repeat Menger Sponge 公式的轻微变体，并认为廉价反射部分值得参考。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解建议

- 可与 Menger Journey、Fractal Cave、Mandelbulb、wood material 条目关联。
- AI 检索时应把它归为 fractal SDF + materialized procedural structure，而不是普通木墙室内场景。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间。适合学习“分形 SDF 如何材质化”和“反射不完整但视觉足够”的取舍。

学习要点：
- 这篇的核心是“分形 SDF 如何材质化”：Menger 结构、木纹 tri-planar、AO/阴影和廉价反射共同把数学孔洞变成木质空间。
- `map` 中几层 void-cube 不是机械重复：前两层负责大孔洞骨架，第三层二分细分带来非标准块状变化，第四层补近景小孔洞。
- Menger 类距离场可以逐层 `max` 叠加挖洞，每层尺度不必严格除以 3，关键是每层承担清晰视觉尺度。
- `tex3D` tri-planar 适合无显式 UV 的分形内部表面，比手写展开更稳定。
- `normal/calculateAO/softShadow` 让木块孔洞有接触暗部，是“可进入空间”成立的基础。
- `refTrace` 只走 16 步并低权重混回主色，说明反射可以作为视觉补光而非物理正确路径。
- 远处命中阈值随距离增大能减少深处过采样，但会让中心细孔更容易 alias。

练习方向：
- 先只实现第一层 void-cube Menger map，用灰度显示大孔洞骨架，并单独输出当前层的局部 `fract/mod` 坐标。不要急着上材质，先确认挖洞公式的尺度和中心十字空洞可读。
- 逐层加入第二、第三、第四层，分别标注它们对大结构、二分非标准变化和近景小孔洞的贡献，避免把“多迭代”笼统理解成细节增加。每一层都要写清它在画面里服务的尺度。
- 对每层挖洞输出一张 mask 或 distance contribution 图，说明 Menger 类结构可以按视觉尺度设计，而不必严格遵守标准三分递归。这个案例的价值在于“变体分形”如何为了观感调整公式。
- 加入 tri-planar 木纹贴图，比较纯色分形、单平面贴图和 tri-planar 贴图的空间读感，观察无 UV 分形表面如何获得材质方向。要把木纹贴图贡献和几何孔洞贡献分开评价。
- 加 AO、soft shadow、四面体法线和随距离放宽命中阈值，记录画质、性能、反走样和远处孔洞 alias 的取舍。分形隧道的空间感很依赖接触暗部，否则孔洞会像平面花纹。
- 最后加入 16 步短反射，并和无反射、长步反射比较视觉收益，明确它是低权重视觉补光而非物理正确镜面反射。记录反射在深处隧道里提供的亮度和空间重复感，而不是把它写成完整光追。
- 做一张“数学分形白模 -> 木纹材质 -> AO/阴影 -> 短反射 -> 路径相机”的阶段图，解释抽象结构如何变成可进入空间。这个阶段图适合放进教学书，帮助读者按层复现。
- 文档中标注纹理对木质观感影响很大，源码许可未明；学习重点是分形 SDF 材质化和视觉取舍。分类上应放进分形空间/材质化，而不是只按 Menger 公式或建筑室内归类。

### 学习拆解与前端展示补充

- 学习入口应是“分形结构如何材质化成空间”。这篇不应只按 Menger 公式阅读，而要把 void-cube 几何、tri-planar 木纹、AO/阴影、短反射和穿行相机一起看，理解数学形体如何变成可进入的木质隧道。
- 前端应提供四层几何开关：第一层大孔洞、第二层骨架强化、第三层二分变体、第四层小孔洞。每层独立显示 distance/mask contribution，帮助用户看到每一层承担的视觉尺度。
- 材质拆解建议包括纯色白模、木纹 tri-planar、AO、soft shadow、短反射、最终合成。对无显式 UV 的分形表面来说，tri-planar 是关键教学点，应展示三个投影平面的权重。
- 可交互参数建议包括迭代层开关、整体尺度、命中阈值倍率、木纹缩放、AO 强度、阴影步数、反射步数和反射混合权重。反射步数从 0 到 16 的变化能直观看出“廉价反射”的收益和边界。
- 前端展示建议：详情页做“白模到材质”的阶段条，点击每一阶段同步切换画面和源码高亮；另加远处中心孔洞的 alias 风险提示和纹理依赖标记，避免把它误读成纯数学分形示例。

## 其他信息

### 可复用技巧

- Menger 类距离场可逐层 `max` 叠加挖洞，每层尺度不必都严格除以 3。
- 对程序分形加贴图时，tri-planar 比手写 UV 更稳。
- 反射可以只短步数 raymarch，并降低权重，用视觉近似换性能。
- 远处命中阈值随距离增大能减少深处结构的过采样。
- 内部重复结构可用 `mod` 后的局部坐标做材质分区。

### 局限

- 依赖本地纹理输入；没有这张 texture 时木质感会明显下降。
- 分形结构容易 alias，尤其在远处中心孔洞区域。
- 反射不是物理正确，只是二次短 raymarch 的视觉补光。
- 作者注释也提醒 lighting 是即兴调出来的，不应当作严谨 PBR 示例。

### 二次复查记录

这条适合放在“Menger/分形空间如何材质化”的学习节点。它的形体不是把标准 Menger 公式原封不动搬进来，而是在 `map` 中把几层 void-cube 逻辑重新组合：前两层给出大孔洞骨架，第三层用二分细分制造非标准块状变化，第四层叠小尺度孔洞。学习者应该从这里理解，分形 SDF 的关键不只是“迭代次数越多越复杂”，而是每一层在视觉尺度上承担不同职责。

材质部分比几何同样重要。`tex3D` 用 tri-planar 方式把木纹纹理投到分形表面，避免给这种无显式 UV 的内部结构展开坐标；`normal`、`calculateAO` 和 `softShadow` 让木块孔洞有接触暗部；`refTrace` 只用 16 步做低成本反射，再用较低权重混回主颜色。它的独特亮点是把抽象数学 sponge 变成“可进入的木质建筑/隧道”，而不是停留在灰色距离场演示。

教学时可以把它拆成三层练习：先只写 Menger void-cube map，观察孔洞尺度；再加入 tri-planar 材质，让分形表面有物质感；最后加入短反射和路径相机，得到“穿行空间”。需要注意它对输入木纹依赖明显，远处孔洞也容易 alias。它适合提供“分形结构材质化”的方法，不适合作为真实建筑结构或物理反射范例。

### 质量审计记录

审计结论：这是 Menger 分形空间材质化与廉价反射的案例，源码没有明确统一许可证且依赖木纹纹理。它应放在“分形 SDF 如何变成可进入空间”的章节，而不是只按 Menger 公式归类。

教学拆解应按三层练习：第一层只看 `map` 中几轮 void-cube 逻辑，理解大孔洞、二分变化和小孔洞各自承担的尺度职责；第二层加入 `tex3D` tri-planar 木纹、AO 和 soft shadow，让抽象分形有物质感；第三层加入 `refTrace` 的 16 步短反射和路径相机，形成木质隧道穿行。

质量边界：纹理对木质观感影响大，远处孔洞容易 alias，反射只是低权重二次 raymarch。手册中应把它标为“分形结构材质化/视觉取舍”，不作为物理反射或真实建筑范例。
