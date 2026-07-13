# Tentacle Object

```yaml
id: 3tXXRn
name: Tentacle Object
author: fizzer
source_url: https://www.shadertoy.com/view/3tXXRn
local_folder: assets/love-top-1000/000244-3tXXRn-Tentacle_Object
render_sample: artifacts/render-samples/3tXXRn-Tentacle_Object.png
deep_status: reviewed_code_preview_failed
```

## 简介

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。

## 视觉理解

历史本地截图是纯黑，并且渲染时报 `textureLod` 重载不匹配，说明旧预览链路没有成功编译这个 shader。当前样张不能代表原作视觉。根据源码，它应当是一个带多根旋转触须、末端球体和蓝绿/黄高光的有机球状物体；读者应先按源码结构学习，等 volume 采样链路稳定后再更新视觉样张。

## 代码理解与教学拆解

### 当前代码阅读

Common pass 实现了 `inverseSF`，来自 spherical Fibonacci mapping 论文，用于把球面方向映射到均匀分布的 Fibonacci 点。Image pass 的 `dist(p)` 先按半径相关旋转扭动空间，再用 `inverseSF(normalize(p), precis, q)` 找到最近的球面采样点，以此决定触须方向和 ID。

触须长度按 Fibonacci 点 ID 交替变化，`smax` 用来把触须主体和中心体连接，末端球体则用未旋转采样空间保持圆形。`bump(p)` 从体积/纹理通道取 fbm 细节，只在法线估计时加入，使表面有细小纹理但不会干扰主要 SDF marching。`render` 先与包围球相交，再在球内 raymarch，最后用假背光、中心体遮挡、AO、蓝绿条纹和黄色末端高光着色。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。

学习要点：
- Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。
- 主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。
- 包围球裁剪能减少复杂有机体 raymarch 的无效步进。
- 末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

练习方向：
- 第一阶段建立 spherical Fibonacci 分布。在单位球上生成方向点，把任意法线方向映射到最近点 ID，并用伪彩色显示球面 Voronoi 分区和根部密度。
- 第二阶段实现中心球体和单根触须。先做中心球体 + 一根胶囊触须，确认根部连接、半径衰减和末端位置稳定。
- 第三阶段扩展到全部方向。用点 ID 派生长度、粗细、相位和末端大小，观察随机化如何打破机械重复。
- 第四阶段加入半径相关扭转。在 `dist(p)` 中让靠近中心和靠近末端的局部坐标发生不同旋转，做切片调试图确认根部连接仍然连续。
- 第五阶段处理末端球。把末端球保留在未旋转采样空间计算，再与扭转后的触须主体平滑合并，对比末端跟着扭曲和末端保持球形的差异。
- 第六阶段分离 marching 与细节。主 SDF 只用稳定大形体，命中后估法线时再采 3D 噪声/volume fBM 做 bump，比较主几何和表面细节的职责。
- 第七阶段加入包围球裁剪。保留包围球求交，记录有无裁剪时的步数差异和黑屏/未命中区域，帮助排查预览失败。
- 第八阶段写预览边界。当前本地预览受 volume 纹理链路限制，应标为源码已分析、本地预览受限；它是均匀球面分布驱动触须 SDF 的学习案例，不作为封面视觉样张。
- 第九阶段做数量/密度曲线。调整 Fibonacci 点数量、触须半径和长度随机范围，记录从稀疏触角、海胆状尖刺到密集毛发团的过渡，理解球面采样密度对形体语义的影响。
- 第十阶段迁移到其它分布。把 spherical Fibonacci 换成经纬网、随机球面点和手工聚类点，对比均匀性、极点堆积和触须碰撞问题，明确本例为什么选择 Fibonacci 分布。

- 增加 spherical Fibonacci 分布面板。显示单位球方向点、最近点 ID、球面 Voronoi 分区、极点密度和与经纬网/随机点分布的均匀性对照。
- 做触须 SDF 拆层。分别显示中心球、单根触须、全部方向触须、ID 派生长度/半径/相位、根部 smooth 连接和末端球合并。
- 建扭转与末端球对照。显示半径相关扭转前后坐标、触须主体、未旋转空间末端球、末端跟随扭曲错误版和最终稳定版。
- 做预览链路诊断。列出 volume texture、`sampler3D textureLod` overload、包围球求交、主 SDF、normal-only bump 和当前本地黑屏/编译失败状态。
- 前端展示建议：提供 Fibonacci-sphere placement viewer、tentacle-SDF layer stack、twist/end-cap comparison、normal-only bump toggle、preview-diagnostic checklist、unknown-license badge 和“源码已分析但本地预览受限”提示。

## 其他信息

### 可复用技巧

- Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。
- 主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。
- 包围球裁剪能减少复杂有机体 raymarch 的无效步进。
- 末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

### 局限

- 历史本地预览失败，原因是旧渲染链路对 `textureLod(iChannel0, vec3, lod)` 这类 volume 采样不兼容；当前学习价值主要来自源码结构。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是“球面均匀分布驱动 SDF 生长”的案例，预览限制来自 volume 采样链路，不改变它的几何组织价值。
- Pass / 输入：Common + Image。Image 的 `iChannel0` 是 volume 纹理，`iChannel1` 是噪声 texture；没有 video、sound 或 mesh/model 资源。
- 源码确认：Common 的 `inverseSF()` 把球面方向映射到 spherical Fibonacci 近邻点；Image 的 `dist()` 按半径旋转空间，用 `inverseSF(normalize(p), 35.0, q)` 决定触须方向和长度；`bump()` 只在法线估计中做 3 层 volume fbm；`render()` 先做包围球求交，再 80 步 raymarch。
- 调试建议：如果重渲染仍报错，优先检查本地 GLSL 对 `sampler3D textureLod` 的声明/宏替换；如果能编译但黑屏，再看包围球求交和 volume 纹理采样是否全 0。
- 教学拆分：可拆成“spherical Fibonacci placement”“normal-only volume bump”“bounding sphere clipped raymarch”三张知识卡。

### 质量审计记录

审计结论：这篇应归入 spherical Fibonacci placement / organic tentacle SDF，但当前本地样张仍是黑屏，应在前端明确标为“源码已分析、本地预览受限”。黑屏不代表 shader 无内容，源码已经能确认它使用球面 Fibonacci 近邻点在中心球体上均匀分配触须。

教学手册中建议拆三层：Common 的 `inverseSF` 把任意方向映射到最近的球面 Fibonacci 点和 ID；Image 的 `dist` 先按半径扭转空间，再用点 ID 决定触须长度、基部连接和末端球；`bump` 只在法线计算中采 `sampler3D textureLod` 做体积 fbm 细节，因此主 marching 稳定，表面又有纹理。包围球求交则限制了 80 步 raymarch 的有效区间。

质量边界：源码未见明确许可证，且预览失败原因与 volume 纹理 overload/本地渲染链路有关。它适合作为“均匀球面分布如何驱动 SDF 触须”的学习案例；在预览修复前不应作为视觉完成度案例或封面推荐。
