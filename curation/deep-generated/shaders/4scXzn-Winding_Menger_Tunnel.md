# Winding Menger Tunnel

```yaml
id: 4scXzn
name: Winding Menger Tunnel
author: Shane
source_url: https://www.shadertoy.com/view/4scXzn
local_folder: assets/love-top-1000/000181-4scXzn-Winding_Menger_Tunnel
render_sample: artifacts/render-samples/4scXzn-Winding_Menger_Tunnel.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个向远处延伸的方形隧道，墙面由 Menger/fractal 方块切割而成，左右有金属管线和发光像素屏幕。木质/石质纹理通过三平面映射贴在碎块上，透视强，像科幻工业通道。

## 代码理解

单 Image pass，输入纹理。`path` 定义二维弯曲轨迹，`camPath` 让相机跟随同一条轨迹。`map` 先把世界坐标减去 `path(p.z)`，把弯曲空间拉回局部直隧道坐标，再用 `Menger` 构造墙体，用 `tubing` 和屏幕形状补充金属管/面板，返回不同 object id。

Raymarch 最多 96 步。命中后 `calcNormal` 求法线，`tex3D` 根据法线权重做 tri-planar texture，`texBump` 用纹理差分扰动墙面和金属管线。`calcAO`、局部光源、反射颜色、雾和 dotPattern 屏幕共同形成最终画面。

## 重写简介

一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。

## 可复用技巧

- 弯曲隧道的关键是场景坐标和相机都沿同一 `path(z)` 对齐。
- 分形墙体与管线/屏幕可用 object id 分材质处理。
- Tri-planar texture 是给 raymarched 盒状碎块贴纹理的实用方法。
- 纹理差分 bump 能显著提升墙面细节，不必增加 SDF 几何。

## 局限

- 曲线路径会让距离场不再严格保距，marching 安全性依赖保守步长。
- 纹理输入强绑定，缺少纹理时材质表现会大幅下降。
- 场景是特定隧道构图，拆成通用 Menger 模块需要先剥离 path 与材质。
