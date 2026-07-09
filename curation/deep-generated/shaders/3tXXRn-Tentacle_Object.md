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

## 视觉判断

历史本地截图是纯黑，并且渲染时报 `textureLod` 重载不匹配，说明旧预览链路没有成功编译这个 shader。当前索引层已经能识别 volume/texture 输入，但仍需重新跑实际渲染确认。根据源码，它应当是一个带多根旋转触须、末端球体和蓝绿/黄高光的有机球状物体。

## 代码理解

Common pass 实现了 `inverseSF`，来自 spherical Fibonacci mapping 论文，用于把球面方向映射到均匀分布的 Fibonacci 点。Image pass 的 `dist(p)` 先按半径相关旋转扭动空间，再用 `inverseSF(normalize(p), precis, q)` 找到最近的球面采样点，以此决定触须方向和 ID。

触须长度按 Fibonacci 点 ID 交替变化，`smax` 用来把触须主体和中心体连接，末端球体则用未旋转采样空间保持圆形。`bump(p)` 从体积/纹理通道取 fbm 细节，只在法线估计时加入，使表面有细小纹理但不会干扰主要 SDF marching。`render` 先与包围球相交，再在球内 raymarch，最后用假背光、中心体遮挡、AO、蓝绿条纹和黄色末端高光着色。

## 重写简介

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。

## 可复用技巧

- Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。
- 主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。
- 包围球裁剪能减少复杂有机体 raymarch 的无效步进。
- 末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

## 局限

- 历史本地预览失败，原因是旧渲染链路对 `textureLod(iChannel0, vec3, lod)` 这类 volume 采样不兼容；当前需要重渲染验证。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 preview failed 和 volume 输入；静态 capability 为 `complete`，运行时需验证 3D texture overload。
- Pass / 输入：Common + Image。Image 的 `iChannel0` 是 volume texture，`iChannel1` 是噪声 texture；没有 video、sound 或 mesh/model 资源。
- 源码确认：Common 的 `inverseSF()` 把球面方向映射到 spherical Fibonacci 近邻点；Image 的 `dist()` 按半径旋转空间，用 `inverseSF(normalize(p), 35.0, q)` 决定触须方向和长度；`bump()` 只在法线估计中做 3 层 volume fbm；`render()` 先做包围球求交，再 80 步 raymarch。
- 当前预览判断：如果重渲染仍报错，优先修本地 GLSL 对 `sampler3D textureLod` 的声明/宏替换；如果能编译但黑屏，再看包围球求交和 volume 纹理采样是否全 0。
- 后续动作：知识库可拆“spherical Fibonacci placement”“normal-only volume bump”“bounding sphere clipped raymarch”。

## 质量审计记录

审计结论：这篇应归入 spherical Fibonacci placement / organic tentacle SDF，但当前本地样张仍是黑屏，应在前端明确标为“源码已分析、预览待修”。黑屏不代表 shader 无内容，源码已经能确认它使用球面 Fibonacci 近邻点在中心球体上均匀分配触须。

教学手册中建议拆三层：Common 的 `inverseSF` 把任意方向映射到最近的球面 Fibonacci 点和 ID；Image 的 `dist` 先按半径扭转空间，再用点 ID 决定触须长度、基部连接和末端球；`bump` 只在法线计算中采 `sampler3D textureLod` 做体积 fbm 细节，因此主 marching 稳定，表面又有纹理。包围球求交则限制了 80 步 raymarch 的有效区间。

质量边界：源码未见明确许可证，且预览失败原因与 volume texture overload/本地渲染链路有关。它适合作为“均匀球面分布如何驱动 SDF 触须”的学习案例；在预览修复前不应作为视觉完成度案例或封面推荐。
