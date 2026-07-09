# Desert Passage

```yaml
id: XtyGzc
name: Desert Passage
author: Shane
source_url: https://www.shadertoy.com/view/XtyGzc
local_folder: assets/love-top-1000/000178-XtyGzc-Desert_Passage
render_sample: artifacts/render-samples/XtyGzc-Desert_Passage.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条暖色沙岩洞穴通道，镜头沿着弯曲峡谷/洞道向前，地面和墙面都有粉砂岩质感。远处高亮像洞口天光，近处有雾气和细碎 bump，让画面介于洞穴、沙漠峡谷和程序化岩壁之间。

## 代码理解

单 Image pass，输入一张岩石纹理。`path(z)` 用正弦曲线定义通道中心，camera 和 `lookAt` 都沿同一条路径前进，所以镜头始终顺着通道走。`map` 先用 gyroid-like `dot(cos(p), sin(p.yzx))` 做洞穴基底，再把 `p.xy` 减去路径偏移，叠加椭圆隧道、地面、屋顶截断和 `surfFunc` 的 cellular 纹理扰动。

`cellTile` 是一个低成本 3D cellular pattern：在同一 tile 中放四个球形对象并做旋转/最小值，不使用循环和 hash。这个 cellular 层直接扰动 SDF，另外还有 texture bump 和函数 bump。渲染上用 128 步 sphere tracing、四面体法线、soft shadow、AO、三向纹理采样、mist 积分和暖色天空反射。

## 重写简介

一个沿正弦路径前进的沙漠洞穴 raymarch 场景。它用 gyroid 生成洞体，用快速 cellular tile 破坏洞壁规则性，再通过路径同步相机、岩石纹理 bump、雾和暖色光照做出沙岩通道的深度感。

## 可复用技巧

- 通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。
- 直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 cellular 岩壁。
- 地形/洞穴适合把 SDF 大形、函数 bump、纹理 bump 分成三层处理。
- 雾和天光反射能掩盖远处 marching 误差，并增强尺度感。

## 局限

- 场景强依赖固定 forward camera，换视角后构图不一定成立。
- cellular tile 是视觉近似，不是真实 Voronoi，局部重复可能可见。
- 单 pass 中包含 SDF、纹理、bump、雾和光照，调参耦合较重。

## 二次复查记录

这条应放进“路径驱动的洞穴/峡谷 raymarch 场景”章节。核心结构很清楚：`path(z)` 同时用于 SDF 造型和相机运动，`ro.xy += path(ro.z)`、`lookAt.xy += path(lookAt.z)` 让镜头顺着洞道中心前进，而 `map` 中的 `p.xy -= path(p.z)` 把空间坐标拉回通道局部坐标。这样转弯不是后期相机动画，而是几何和镜头共用同一条中轴线。

洞体大形不是单纯圆柱隧道。`map` 先用 `dot(cos(p), sin(p.yzx))` 一类 gyroid-like 函数制造天然洞壁，再叠加椭圆通道、地面/屋顶限制和 `surfFunc` 的岩石扰动。`cellTile` 很适合作为教学点：它用固定四个移动球状距离场模拟 cellular 岩面，不跑完整 3D Voronoi，也不做 hash neighbor 搜索，因此成本低但足够制造砂岩蜂窝感。

材质层次值得拆开讲。第一层是 SDF 大形，第二层是 `cellTile` 和 trigonometric noise 的函数 bump，第三层是 `tex3D` 三向纹理与贴图 bump。最后的 mist 不是全局雾常数，而是沿 ray 采几层便宜三角噪声，让远处洞道更像有粉尘。它是一条很好的“场景 shader 如何把大形、表面、空气、相机绑在一起”的案例。

## 后续复查重点

- 标签建议：路径隧道、gyroid 洞穴、cellular 岩壁、tri-planar bump、粉尘雾、暖色峡谷。
- 手册中应拆成 `shared path`、`cave SDF`、`surface detail`、`mist/light` 四层讲。
- 可与无限重复 tunnel 区分：本条更强调自然洞穴的局部路径和材质层。

## 质量审计记录

审计结论：这篇应归入 procedural canyon cave / path-synchronized raymarch scene。它的主题不是单纯地形，也不是普通无限隧道，而是“相机路径和 SDF 通道共用同一个 `path(z)`”的自然洞穴场景。

教学手册中建议用四层讲法：第一层是 `path(z)` 同步 camera、lookAt 和 `map` 的局部坐标；第二层是 gyroid-like 主洞体与椭圆通道、地面、屋顶截断；第三层是 `cellTile`、函数 bump 和 tri-planar 岩石贴图的表面分层；第四层是 soft shadow、AO、粉尘 mist 和暖色天光。作者注释也明确强调“大形 raymarch、细节 bump map”的层级取舍，这对学习场景 shader 很有价值。

质量边界：依赖一张砂岩/噪声纹理；源码未见明确许可证。`cellTile` 是低成本 cellular 近似，不是真正完整 3D Voronoi；雾和阴影也有明显视觉近似。它适合教学如何把多种廉价近似组合成可信自然空间，而不是作为物理准确峡谷渲染参考。
