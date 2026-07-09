# Volumetric Stanford Bunny

```yaml
id: MdlyDs
name: Volumetric Stanford Bunny
author: SebH
source_url: https://www.shadertoy.com/view/MdlyDs
local_folder: assets/love-top-1000/000175-MdlyDs-Volumetric_Stanford_Bunny
render_sample: artifacts/render-samples/MdlyDs-Volumetric_Stanford_Bunny.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是在黑色背景和粗糙地面上方的一团半透明 Stanford Bunny 体积。兔子不是实体网格，而像被噪声侵蚀后的白蓝橙色烟雾/云团，底部在地面上留下暖色散射和阴影。

画面重点是“把一个离散体素模型当 participating media 渲染”，而不是传统 SDF 表面。

## 代码理解

单 Image pass，输入一张地面纹理。核心数据是 `packedBunny[1024]`，每个 `uint` 用 32 个 bit 存一列体素密度，组合成 `32^3` 的 bunny volume。`sampleBunny` 把世界坐标映射到体素坐标，默认做手写三线性过滤；注释里也说明某些平台需要把 `VOLUME_FILTERING_NEAREST` 打开。

`getDensity` 在 bunny occupancy 上叠加 `linearRandFBM` 噪声侵蚀。主渲染先用 `cube` 求相机光线和体积包围盒的 near/far，再以 `0.01` 步长积分体积。每个 sample 会沿光源方向调用 `getShadowTransmittance` 估算体积阴影，并用 Frostbite 风格的改进散射积分更新 `scatteredLuminance` 和 `transmittance`。地面部分单独用纹理和纹理差分法线渲染，再被体积透射和散射混合。

## 重写简介

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

## 可复用技巧

- 小体素资产可以用 bit-packed `uint` 数组直接塞进 shader，适合演示固定 volume。
- 体积 raymarch 先求包围盒 near/far，可以避免在空空间浪费步数。
- 密度采样、光源透射、视线透射要分层写，调参会清楚很多。
- 地面先渲染，再用 `transmittance * surface + scattered` 合成，是体积和实体场景混合的基础模式。

## 局限

- 巨大的常量数组对编译器和驱动都敏感，原作者也标注了平台兼容问题。
- 单 pass 同时做体积、阴影和地面，步数高，移动端风险较大。
- bunny 数据是固定资产，泛化到任意模型需要外部 3D texture 或预处理管线。

## 二次复查记录

这条应放进“离散体素资产与参与介质渲染”章节。它的技术亮点是把 32 立方 Stanford Bunny 体素压进 `packedBunny[1024]`：x/z 定位到数组项，y 方向由同一个 `uint` 的 32 个 bit 表示。`sampleBunny` 再在这些 bit occupancy 上做近邻或手写三线性过滤，把离散模型变成可采样密度。

体积渲染路径很完整。主 pass 先用 `cube` 求 ray 与单位体积盒的 near/far，只在 bunny 包围盒内步进；每个 sample 通过 `getDensity` 把体素占据和噪声侵蚀结合起来，再调用 `getShadowTransmittance` 沿光源方向估算体积阴影。最后用视线 transmittance 混合地面颜色和 `scatteredLuminance`。

教学上应强调它和普通 mesh bunny 的差异：这里没有表面三角形，也没有 SDF 表面命中，而是把模型当作参与介质密度场。它适合接在基础云之后，说明体积渲染不仅能渲云，也能渲体素化物体，并引出“资产编码、包围盒裁剪、体积阴影、实体地面合成”四个工程问题。

## 后续复查重点

- 标签建议：bit-packed volume、Stanford Bunny、体素密度、体积阴影、包围盒裁剪、Frostbite 散射。
- 手册中应画出 `uint bit occupancy -> density sample -> shadow transmittance -> surface composite`。
- 可与 3D texture 管线对比：本条把固定小体素资产直接硬编码进 shader。

## 质量审计记录

审计结论：这篇应归入 bit-packed voxel asset / participating-media object rendering。它是“体素模型作为密度场”案例，不是 mesh Stanford Bunny，也不是 SDF 表面。

教学手册中建议按资产、采样、积分三段讲：`packedBunny[1024]` 把 `32^3` bunny occupancy 压进 32x32 个 `uint`，y 方向由 bit 表示；`sampleBunny` 支持近邻或手写三线性过滤；`getDensity` 在占据体素上叠加 `linearRandFBM` 噪声侵蚀；主渲染先用 `cube` 求 ray-box near/far，只在体积盒内步进，并用 `getShadowTransmittance` 估算体积阴影。地面先按纹理渲染，最后用 `transmittance*surface + scatteredLuminance` 合成。

质量边界：依赖一张地面纹理；源码未见明确许可证。作者明确警告 packed `uint` 数组在部分平台/驱动上会编译失败，必要时要改 `VOLUME_FILTERING_NEAREST 1`。这篇适合教学固定小体素资产和体积散射流程，不适合泛化成任意模型导入方案，后者需要 3D texture 或离线体素化管线。
