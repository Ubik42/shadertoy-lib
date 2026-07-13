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

## 简介

一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。

## 视觉理解

截图是一个向远处延伸的方形隧道，墙面由 Menger/fractal 方块切割而成，左右有金属管线和发光像素屏幕。木质/石质纹理通过三平面映射贴在碎块上，透视强，像科幻工业通道。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入纹理。`path` 定义二维弯曲轨迹，`camPath` 让相机跟随同一条轨迹。`map` 先把世界坐标减去 `path(p.z)`，把弯曲空间拉回局部直隧道坐标，再用 `Menger` 构造墙体，用 `tubing` 和屏幕形状补充金属管/面板，返回不同 object id。

Raymarch 最多 96 步。命中后 `calcNormal` 求法线，`tex3D` 根据法线权重做 tri-planar texture，`texBump` 用纹理差分扰动墙面和金属管线。`calcAO`、局部光源、反射颜色、雾和 dotPattern 屏幕共同形成最终画面。

### 教学拆解建议

- 标签建议：Menger tunnel、path deformation、object id、triplanar texture、texture bump、screen detail、Shane。
- 手册中应强调相机和 SDF 必须共享 `path(z)`，否则隧道运动会错位。
- 可与普通直 Menger 分形对比，说明路径变形带来的距离场保守性风险。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、大型场景组织、材质 ID、模块化与镜头。难度 4，定位：核心样本。

学习说明：

一个把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymarch shader。它用统一 path 函数驱动相机与场景变形，再通过三平面纹理、bump、AO 和管线/屏幕细节做成工业通道。

学习要点：
- 这篇是 path-deformed fractal tunnel：路径、Menger 墙体、管线/屏幕 object id 和三平面材质共同成立。
- `path(z)` 与 `camPath(t)` 共享同一轨迹，`map` 中也执行 `p.xy -= path(p.z)`，保证相机和场景弯曲一致。
- 路径变形会破坏距离场严格保距，marching 靠保守步长和容差稳定。
- `Menger` 生成方形分形墙体，`tubing` 生成重复金属管，screen box 负责侧面发光屏幕。
- `objID` 通过距离比较保存墙、管线和屏幕材质，但多次 `map` 调用时要及时缓存，避免 ID 被覆盖。
- `tex3D` 三向投影适合给无 UV 的 raymarched 碎块贴纹理，`texBump` 通过纹理差分增加墙面和管线细节。
- `dotPattern`、局部光、AO、fog 让它从几何隧道变成工业通道场景。

练习方向：
- 先把 `path(z)` 设为 0，做一条直 Menger 隧道，确认墙体距离、法线、AO 和 raymarch 稳定；直隧道是后续路径变形的基准。
- 恢复 `path(z)`，同时让相机使用 `camPath(t)`，检查镜头和几何弯曲是否同步；如果 `map` 和相机没有共享路径，隧道会出现漂移或镜头撞墙。
- 分别加入 `Menger` 墙、`tubing` 管线、screen box，并输出 object id 调试色；每个对象先独立显示距离，再做最小值组合，避免管线和墙体互相吞掉。
- 命中后及时缓存 object id，再做 normal、AO 和 bump 等二次采样；多次 `map()` 调用会刷新全局 id，这类问题在材质分支里很隐蔽。
- 实现 `tex3D` 三平面贴图，再加 `texBump`，比较纯几何、只有贴图、贴图加 bump 三种结果；这条 shader 的工业质感很依赖纹理输入，不是纯几何就能成立。
- 最后加入屏幕 `dotPattern`、AO、局部点光和 fog，记录工业通道层次如何逐步建立；屏幕和点光负责局部视觉锚点，fog 负责远处空间收束。
- 做一张“直隧道、弯曲隧道、加对象、加材质、加后期”的阶段图，用于教学书解释 path-deformed fractal tunnel 的构建顺序。
- 标注路径变形会破坏严格距离，marching 依赖保守步长；缺纹理时材质表现会明显退化。拆成模块时要分离 path deformation、Menger 墙体、管线/屏幕对象和纹理输入。
- 增加 path-deformation inspector。显示原始世界坐标、`path(z)` 偏移、局部直隧道坐标、相机 `camPath`、look-at 和路径同步状态。
- 做 Menger/tube/screen object 面板。分别展示墙体 Menger 距离、管线 `tubing` 距离、screen box、object id、最小值竞争和材质分支。
- 建 triplanar material 调试。显示 `tex3D` 三向权重、纹理采样、`texBump` 差分、AO、局部点光、屏幕 `dotPattern` 和 fog。
- 做距离场风险对照。比较直隧道、弯曲路径、不同保守步长、命中容差和缺纹理版本，标出路径变形后的 marching 稳定性问题。
- 前端展示建议：提供 path-deformation viewer、Menger/tubing/screen layer toggles、object-id cache debugger、triplanar/bump material inspector、march-safety sweep 和“弯曲 Menger 工业通道非纯几何无资源 shader”提示。

## 其他信息

### 可复用技巧

- 弯曲隧道的关键是场景坐标和相机都沿同一 `path(z)` 对齐。
- 分形墙体与管线/屏幕可用 object id 分材质处理。
- Tri-planar texture 是给 raymarched 盒状碎块贴纹理的实用方法。
- 纹理差分 bump 能显著提升墙面细节，不必增加 SDF 几何。

### 局限

- 曲线路径会让距离场不再严格保距，marching 安全性依赖保守步长。
- 纹理输入强绑定，缺少纹理时材质表现会大幅下降。
- 场景是特定隧道构图，拆成通用 Menger 模块需要先剥离 path 与材质。

### 二次复查记录

这条应作为“曲线路径隧道 + 分形墙体”案例。`path(z)` 返回隧道中心线的 xy 偏移，`camPath(t)` 用同一函数驱动相机位置和 lookAt；`map` 中也先执行 `p.xy -= path(p.z)`，把弯曲世界拉回局部直隧道坐标。这样相机、光源和场景变形保持一致，弯曲感才不会脱节。

场景对象分成 walls、tube、screen 三类。墙体用 `Menger` 生成方形分形洞，金属管线用 `tubing` 做重复管状结构，屏幕是附着在隧道侧面的盒状面片。`objID` 通过距离比较得到，用来在命中后区分墙、管线和屏幕材质，但作者也提醒这种全局 ID 方式在多次 `map` 调用时要及时保存。

材质层次来自 `tex3D` 三向投影、`texBump` 纹理差分 bump、AO、局部点光和远处 fog。屏幕用 `dotPattern` 加随机 hue 做自发光像素图案。教学时可把它拆成三步：路径弯曲空间、Menger/管线/屏幕 object id、无 UV 纹理和屏幕装饰。

### 质量审计记录

审计结论：这篇应归入 path-deformed fractal tunnel / triplanar texture-bump material / object-id raymarch scene。它是贴图驱动材质的弯曲 Menger 隧道，不是纯几何无资源 shader。

教学手册中建议按三段拆：`path(z)` 和 `camPath(t)` 共享同一条弯曲轨迹，`map` 中先 `p.xy -= path(p.z)` 把世界拉回直隧道空间；`Menger`、`tubing`、screen box 通过距离最小值组合，并用 `objID` 分墙体、金属管线和屏幕；命中后 `tex3D` 三平面贴图、`texBump` 纹理差分 bump、AO、局部灯光、屏幕 `dotPattern` 与 fog 共同建立工业通道观感。

质量边界：源码未见明确许可证，并依赖输入纹理。路径变形会破坏距离场严格保距，raymarch 靠保守步长和容差稳定；如果拆成通用模块，需分离 path deformation、Menger object、管线/屏幕材质和纹理输入。
