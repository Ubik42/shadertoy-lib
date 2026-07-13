# Subsurface lattice

```yaml
id: wljSz1
name: Subsurface lattice
author: noby
source_url: https://www.shadertoy.com/view/wljSz1
local_folder: assets/love-top-1000/000184-wljSz1-Subsurface_lattice
thumbnail: assets/love-top-1000/000184-wljSz1-Subsurface_lattice/thumbnail.jpg
render_sample: artifacts/render-samples/wljSz1-Subsurface_lattice.png
deep_status: reviewed_visual_and_code_subsurface_lattice_volume_runtime_issue
```

## 简介

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

## 视觉理解

源站缩略图是一个近距离穿行在有机网格内部的画面：蓝绿半透明节点和管状连接形成 lattice，远处逐渐变暗，表面有细密颗粒和柔和高光。本地 `render_sample` 仍是黑屏/loading，因此视觉判断以源站缩略图和源码为准。

源码目标是一个带伪有机材质的距离场 lattice：重复单元里有中心球和连接柱，通过半 Lambert、GGX 高光和 fake subsurface scattering 做半透明/次表面质感。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但依赖 volume 与 texture 输入。`map` 先沿 z 和时间旋转局部坐标，再用 hash 给每个 cell 随机半径和相位；随后 `mod` 做空间重复，用中心 sphere 与三组连接 cylinder 通过 `smin` 合成 lattice。开启 `BUMPY` 时还会采样 volume 纹理 扰动位置。

`march` 最多 100 步推进到表面，`normal` 用差分求法线。命中后代码用两层采样做抗锯齿与简易 motion blur：随机数来自 `iChannel0`，法线和颜色再混入 texture/volume 细节。`subsurface` 从表面附近沿视线反向走 7 步，累计内部路径紧密度；这个值与背面法线朝光程度混合，形成 fake SSS。高光则由 `ggx` 近似。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。

学习说明：

一个体积纹理驱动的 SDF lattice 材质实验。它把重复球/柱单元组成有机网格，用 volume noise 破坏规则度，再用简化 raymarch、GGX 和短程内部采样模拟半透明次表面散射。

学习要点：
- 重复 lattice 可以先写成干净 SDF，再用 volume texture 做细微扰动。
- smin 适合把球与管线连接成有机结构，避免硬交线。
- Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。
- 多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

练习方向：
- 第一阶段关闭 `BUMPY` 建干净 lattice。只用重复 cell、中心球和三组 cylinder 组合结构，用 `smin` 去掉硬交线，输出距离、材质 id、法线和步数。目标是先确认有机网格几何成立，不让 volume 资源问题干扰判断。
- 第二阶段单独验证 volume texture。显示 `texture(iChannel2, p*0.1)` 的灰度切片、三轴切片和沿射线采样曲线，确认 3D texture 路径、mipmap、坐标缩放和 vflip 都正确。只有资源采样稳定后，再把它接回表面扰动。
- 第三阶段加入 BUMPY 扰动。用 volume noise 微调表面距离，比较无扰动、弱扰动、强扰动三版 lattice 的轮廓、法线和命中稳定性。记录何时扰动会破坏薄管结构，导致 raymarch 漏命中或黑屏。
- 第四阶段实现 fake SSS。写短程 `subsurface()` 内部步进，用约 7 步估算背光穿透路径，并和普通 half-Lambert、GGX 高光、volume 颜色混合并排比较。重点说明它是经验次表面散射，不是可校准 BSSRDF。
- 第五阶段分析采样成本。把 samples 从 1、2 提到更多，记录抗锯齿、motion blur、材质噪声和帧耗时变化。这个单 pass 同时承担 raymarch、AA、motion blur 和材质，练习时要把成本写清楚。
- 第六阶段建立黑屏排查链路。如果本地仍异常，按“资源采样 -> 几何命中 -> 材质混合”的顺序输出 volume 灰度图、`map()` 命中距离、step count、法线和最终颜色。不要先调色彩参数，优先确认 3D texture 与距离场命中。
- 增加 lattice geometry layer peel。干净重复 cell、中心 sphere、三向 cylinder、`smin` 连接、BUMPY volume 扰动和最终命中距离逐层显示。
- 做 volume 资源诊断面板。显示 `iChannel2` 三轴切片、mipmap/坐标缩放、vflip 状态、沿 ray 采样曲线和本地黑屏排查结果。
- 建 fake SSS 路径查看器。表面点、反向内部 7 步、背光项、half-Lambert、GGX、volume 颜色和最终蓝绿胶质材质同屏比较。
- 做采样成本矩阵。samples、raymarch 步数、AA、motion blur、subsurface 步数、volume 采样数和画面稳定性并排记录。
- 前端展示建议：提供 clean-lattice/BUMPY toggle、volume-texture debugger、fake-SSS step viewer、sampling-cost matrix、runtime-blackscreen badge 和“经验次表面散射非物理 BSSRDF”提示。

## 其他信息

### 可复用技巧

- 重复 lattice 可以先写成干净 SDF，再用 volume 纹理 做细微扰动。
- `smin` 适合把球与管线连接成有机结构，避免硬交线。
- Fake SSS 可以用少量内部步进估计穿透路径，不必完整体积积分。
- 多采样循环可以同时承担抗锯齿和时间扰动，但要记录采样数成本。

### 局限

- 本地样张仍是失败样本，需继续复核 volume 采样、mipmap、vflip 和 shader viewer 的 3D texture 路径。
- 次表面散射是经验项，不是物理可校准的 BSSRDF。
- 单 pass 同时做 raymarch、AA、motion blur 和材质，参数耦合较重。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括旧 `reviewed_code_preview_limited` 状态、volume 输入和 volumetric/scattering 主题；静态能力为 `complete`，实际需要重渲染确认。
- Pass / 输入：单 Image pass；`iChannel0` 是随机/噪声 texture，`iChannel1` 是 2D texture 细节，`iChannel2` 是 volume 纹理。未发现 mesh/model 资源。
- 源码确认：`map()` 用重复 cell、中心 sphere、三组 cylinder 和 `smin` 生成 lattice；`BUMPY` 分支采样 volume 扰动表面；`march()` 最多 100 步；`subsurface()` 反向 7 步估算内部路径，配合 half-Lambert、GGX 和 volume 颜色形成伪 SSS。
- 教学补充：重渲染时优先检查 volume mipmap/三维采样坐标是否有效；若仍黑屏，导出 `texture(iChannel2, p*0.1)` 的灰度调试图，再排查 raymarch 命中。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为“有机 lattice + fake SSS + volume 噪声扰动”案例进入教学手册；当前本地 runtime 黑屏，前端应标记为渲染链路受限，并优先展示缩略图与源码分析。
- 技术定位：`map()` 先旋转局部坐标，再在重复 cell 内组合中心球和三组连接管，用 `smin` 去掉硬交线；`BUMPY` 采样 `iChannel2` volume noise 扰动表面，让规则网格变成有机组织。
- 材质定位：它不是金属 PBR 案例。GGX 只是高光项，主线是 half-Lambert、短程 `subsurface()` 内部步进、volume 颜色和蓝绿半透明调色共同塑造次表面质感。
- 运行依赖判断：依赖一个 volume 纹理 和两个 2D texture；若本地继续黑屏，优先显示 `texture(iChannel2, p*0.1)` 和 `map()` 的命中距离，而不是先调材质参数。
- 教学练习：关闭 `BUMPY` 观察干净 lattice；把 `samples` 从 2 降到 1 对比 AA/motion blur 成本；注释 `subsurface()` 混合项观察材质从胶质变成普通漫反射。
