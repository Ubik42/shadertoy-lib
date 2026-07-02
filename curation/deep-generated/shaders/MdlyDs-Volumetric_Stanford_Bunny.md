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
