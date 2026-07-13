# STARRY NIGHT

```yaml
id: 3dlfWs
name: STARRY NIGHT
author: alro
source_url: https://www.shadertoy.com/view/3dlfWs
local_folder: assets/love-top-1000/000163-3dlfWs-STARRY_NIGHT
render_sample: artifacts/render-samples/3dlfWs-STARRY_NIGHT.png
deep_status: reviewed_code_local_preview_issue_moonlit_cloud_atlas
```

## 简介

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。

## 视觉理解

本地截图接近黑屏，只能看到极弱的亮度变化；这和源码描述的星空、月亮、月光云层不一致。当前判断为本地多 buffer/反馈纹理初始化或通道绑定问题，源码仍按完整多 pass 结构整理。

## 代码理解与教学拆解

### 当前代码阅读

三 pass：Common 放常量和 `saturate/remap`，Buffer A 存交互相机状态，Buffer B 生成噪声 atlas，Image 做最终星空和体积云。

Buffer A 把鼠标方向、相机位置、分辨率变化和鼠标按下状态写进前几个像素。没有鼠标输入时使用默认方向 `(0.1, 0.07)`，让 Image pass 可以从 feedback buffer 恢复视角。

Buffer B 是关键预计算。它在首帧生成一个 6x6 tile 的 3D 纹理 atlas，每个 tile 约 32x32，并带 1 像素 halo。红绿通道保存相邻层级的 Perlin-Worley 噪声，蓝通道保存云图，alpha 通道保存月面纹理。之后帧从 `iChannel1` 读取旧数据；如果分辨率变化，则只更新云图和月面相关内容。

Image pass 先从 Buffer A 取相机方向，再计算月亮方向。星空由 `getStars` 构造：它按纬度层分配随机星点，用 `getGlow` 做闪烁和软光。天空背景在月亮方向附近叠加蓝色 haze；当射线击中月亮球面时，`getMoon` 从 atlas alpha 采样月面斑驳纹理。

云层是盒体体积。`getCloudMap` 从 atlas 蓝通道控制大尺度分布，`getPerlinWorleyNoise` 从红绿通道取 3D 噪声并插值。`clouds` 先按云层高度和 AABB 过滤，再用云图、形状噪声、细节噪声逐步削减密度。

最终渲染用 `mainRay` 沿相机射线采样 64 步体积，`lightRay` 朝月亮方向采样 10 步估计透射。散射项使用 Henyey-Greenstein 相位函数、Beer-Lambert 衰减和能量守恒式 alpha 累积。最后把背景星空按剩余 transmittance 混入，并做 ACES 和 gamma。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度。难度 5，定位：参考样本。

学习说明：

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。

学习要点：
- 这条的主体是月光体积云，星空和月亮主要承担背景、光源和尺度叙事。
- Buffer A 用固定像素保存鼠标方向、相机状态和分辨率变化，保证多 pass 共享同一视角。
- Buffer B 首帧生成 6x6 tile 的 3D Perlin-Worley atlas，并把云图、月面纹理分别写入不同通道。
- Image pass 用云图控制大尺度覆盖，再用 Perlin-Worley 和细节噪声削减云密度边界。
- `mainRay` 和 `lightRay` 结合 Beer-Lambert、Henyey-Greenstein、transmittance/alpha 累积完成月光云层。

练习方向：
- 第一阶段只调 Buffer B atlas。做一个 2D atlas 调试页，显示 6x6 tile、halo、每个通道内容和 tile 坐标到 3D 采样坐标的映射。先确认 Perlin-Worley、云图和月面 alpha 都能写入/读取，再进入最终 Image。
- 第二阶段建立最小云体。实现一层 AABB slab 云，只用高度范围和一张 2D 云覆盖图控制密度，输出 ray entry/exit、步数、密度和 alpha。目标是先有可解释的云体积，而不是一开始就叠多层噪声。
- 第三阶段加入 3D Perlin-Worley 形状。比较无细节、只有形状噪声、形状+细节噪声、云图削边四个版本，观察云团边界如何从软块变成破碎的夜云。调试时单独显示密度切片和沿 ray 的累计 alpha。
- 第四阶段写月光散射。让 `lightRay` 朝月亮方向采样约 10 步，加入 Beer-Lambert transmittance 和 Henyey-Greenstein phase，对比不同相位 g 值、吸收系数和步数对云亮边、暗部和银色边缘的影响。
- 第五阶段补背景和调色。加入星点、月面采样、blue-noise offset、ACES、gamma 和曝光控制，逐项开关记录抖动、带状伪影、曝光压缩和夜景色彩的变化。要把星空/月亮定位为光源和背景，不要盖过体积云主体。
- 第六阶段建立黑屏排查流程。若本地预览异常，按顺序导出 Buffer A 状态像素、Buffer B atlas、月面 alpha、云密度切片和最终 Image。这个条目尤其依赖多 pass 初始化，单看最终黑屏不能评价算法或视觉分类。
- 增加 Buffer A/B 初始化检查器。显示相机状态像素、resolution changed 标志、6x6 atlas tile、halo、Perlin-Worley RG、云图 B、月面 alpha 和首帧/settle 后差异。
- 做 atlas-to-3D sampler 面板。tile 坐标、z slice、halo 插值、3D 采样坐标、Perlin-Worley 输出和云图/细节噪声使用路径逐项显示。
- 建云体积积分 debugger。ray entry/exit、64 步 mainRay、density、alpha/transmittance、10 步 lightRay、HG phase 和 Beer-Lambert 贡献同屏显示。
- 做背景/云/调色剥离。星点、月亮、moon alpha、天空 haze、云体积、blue-noise offset、ACES/gamma 和最终夜景逐层开关。
- 前端展示建议：提供 multi-pass atlas health dashboard、cloud-density slice viewer、moonlight-scattering graph、black-screen diagnosis checklist、BufferA/B/Image compare 和“月光体积云为主体/当前预览受限”提示。

## 其他信息

### 可复用技巧

- 复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。
- 多 buffer shader 可以把交互相机状态写进固定像素，避免每个 pass 重算状态。
- 月光云层适合用低分辨率云图控制覆盖，再用 Perlin-Worley 和细节噪声雕刻边界。

### 局限

- 本地预览黑屏，当前样本不能作为视觉质量证明。
- 依赖 self-feedback 和 atlas 首帧初始化，本地 renderer 若 pass 顺序或通道绑定不完全兼容，会直接影响最终画面。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括预览受限、多 pass 反馈、volumetric/cloud/scattering 主题和 Buffer atlas 初始化；需要把黑屏归因到中间 buffer，而不是最终 Image 代码。
- Pass / 状态结构：Buffer A 在固定像素保存 mouse、view direction、resolution changed 和 mouse-down。Buffer B 首帧生成 6x6 tile、每 tile 32x32 且带 halo 的 3D Perlin-Worley atlas，并把云图写入 blue、月面纹理写入 alpha；分辨率变化时复用旧数据并局部更新。Image 从 Buffer A 取相机方向，从 Buffer B 取星空/月面/云噪声，`mainRay` 做 64 步体积云，`lightRay` 朝月亮做 10 步透射，使用 Henyey-Greenstein、Beer-Lambert、blue-noise offset、ACES/gamma。
- 资源判断：没有模型资源；依赖 Buffer A 状态、Buffer B atlas 和 blue-noise texture。历史黑屏通常要先看 Buffer B 是否成功初始化。
- 预览边界：需要导出 Buffer A 状态像素、Buffer B atlas 和 Image；单看最终黑屏无法判断云层或星空算法。
- 调试建议：保存首帧/settle 后 atlas、月面 alpha、Image 最终图；知识库拆“2D atlas for 3D Perlin-Worley clouds”“moonlit volumetric cloud scattering”“buffer state pixels for interactive sky camera”三个条目。

### 质量审计记录

审计日期：2026-07-08

主分类应归入“自然与环境 / 天空与大气 / 云层_云海”，而不是“宇宙与科幻 / 行星_卫星”。月亮和星空是光源与背景，视觉主体和技术主体都是月光体积云：Buffer B 的 3D Perlin-Worley atlas、云图和月面 alpha 共同为 Image pass 服务。

技术标签保留“体积渲染”“多 Pass 管线”“反馈 Buffer”“纹理采样”“蓝噪声/抗锯齿”“Hash_随机”“Value_Perlin_Simplex 噪声”“Voronoi_Cellular”“色调映射”“鼠标”。本地预览继续标记为异常：当前样张黑屏，thumbnail 与源码证据证明预期是月夜云海，但前端应提示需要中间 buffer/atlas 排查。

教学定位：这条是云层章节的高级样本。它不是简单用 2D 噪声画云，而是把 3D 云形状预计算到 2D atlas，再在主 pass 中做月光方向的 Beer-Lambert 透射、Henyey-Greenstein 相位函数和 alpha/transmittance 累积。适合和普通单 pass 云、生产天空 LUT 分开讲。
