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

本地截图是纯黑，并且渲染时报 `textureLod` 重载不匹配，说明当前预览链路没有成功编译这个 shader。不能把这张图当成作品视觉。根据源码，它应当是一个带多根旋转触须、末端球体和蓝绿/黄高光的有机球状物体。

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

- 本地预览失败，原因是当前渲染链路对 `textureLod(iChannel0, vec3, lod)` 这类采样不兼容；后续需要针对 3D/volume texture 修补预览器。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。
