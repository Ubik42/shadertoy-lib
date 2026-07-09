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

## 二次复查记录

这条应作为“曲线路径隧道 + 分形墙体”案例。`path(z)` 返回隧道中心线的 xy 偏移，`camPath(t)` 用同一函数驱动相机位置和 lookAt；`map` 中也先执行 `p.xy -= path(p.z)`，把弯曲世界拉回局部直隧道坐标。这样相机、光源和场景变形保持一致，弯曲感才不会脱节。

场景对象分成 walls、tube、screen 三类。墙体用 `Menger` 生成方形分形洞，金属管线用 `tubing` 做重复管状结构，屏幕是附着在隧道侧面的盒状面片。`objID` 通过距离比较得到，用来在命中后区分墙、管线和屏幕材质，但作者也提醒这种全局 ID 方式在多次 `map` 调用时要及时保存。

材质层次来自 `tex3D` 三向投影、`texBump` 纹理差分 bump、AO、局部点光和远处 fog。屏幕用 `dotPattern` 加随机 hue 做自发光像素图案。教学时可把它拆成三步：路径弯曲空间、Menger/管线/屏幕 object id、无 UV 纹理和屏幕装饰。

## 后续复查重点

- 标签建议：Menger tunnel、path deformation、object id、triplanar texture、texture bump、screen detail、Shane。
- 手册中应强调相机和 SDF 必须共享 `path(z)`，否则隧道运动会错位。
- 可与普通直 Menger 分形对比，说明路径变形带来的距离场保守性风险。

## 质量审计记录

审计结论：这篇应归入 path-deformed fractal tunnel / triplanar texture-bump material / object-id raymarch scene。它是贴图驱动材质的弯曲 Menger 隧道，不是纯几何无资源 shader。

教学手册中建议按三段拆：`path(z)` 和 `camPath(t)` 共享同一条弯曲轨迹，`map` 中先 `p.xy -= path(p.z)` 把世界拉回直隧道空间；`Menger`、`tubing`、screen box 通过距离最小值组合，并用 `objID` 分墙体、金属管线和屏幕；命中后 `tex3D` 三平面贴图、`texBump` 纹理差分 bump、AO、局部灯光、屏幕 `dotPattern` 与 fog 共同建立工业通道观感。

质量边界：源码未见明确许可证，并依赖输入纹理。路径变形会破坏距离场严格保距，raymarch 靠保守步长和容差稳定；如果拆成通用模块，需分离 path deformation、Menger object、管线/屏幕材质和纹理输入。
