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

## 简介

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

## 视觉理解

截图是在黑色背景和粗糙地面上方的一团半透明 Stanford Bunny 体积。兔子不是实体网格，而像被噪声侵蚀后的白蓝橙色烟雾/云团，底部在地面上留下暖色散射和阴影。

画面重点是“把一个离散体素模型当 participating media 渲染”，而不是传统 SDF 表面。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张地面纹理。核心数据是 `packedBunny[1024]`，每个 `uint` 用 32 个 bit 存一列体素密度，组合成 `32^3` 的 bunny volume。`sampleBunny` 把世界坐标映射到体素坐标，默认做手写三线性过滤；注释里也说明某些平台需要把 `VOLUME_FILTERING_NEAREST` 打开。

`getDensity` 在 bunny occupancy 上叠加 `linearRandFBM` 噪声侵蚀。主渲染先用 `cube` 求相机光线和体积包围盒的 near/far，再以 `0.01` 步长积分体积。每个 sample 会沿光源方向调用 `getShadowTransmittance` 估算体积阴影，并用 Frostbite 风格的改进散射积分更新 `scatteredLuminance` 和 `transmittance`。地面部分单独用纹理和纹理差分法线渲染，再被体积透射和散射混合。

### 教学拆解建议

- 标签建议：bit-packed volume、Stanford Bunny、体素密度、体积阴影、包围盒裁剪、Frostbite 散射。
- 手册中应画出 `uint bit occupancy -> density sample -> shadow transmittance -> surface composite`。
- 可与 3D texture 管线对比：本条把固定小体素资产直接硬编码进 shader。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

学习要点：
- 这篇是 bit-packed voxel asset 作为 participating media 渲染，不是 mesh Stanford Bunny 或 SDF 表面。
- `packedBunny[1024]` 把 `32^3` occupancy 压进 32x32 个 `uint`，y 方向由同一个 uint 的 32 个 bit 表示。
- `sampleBunny` 在 bit occupancy 上做近邻或手写三线性过滤，把离散模型变成可采样密度。
- `getDensity` 把体素占据和 FBM 噪声侵蚀合成，让固定 bunny volume 具有烟雾/云团边缘。
- 主渲染先用 `cube` 求 ray-box near/far，只在体积盒内步进，避免空空间浪费。
- 每个 sample 既更新视线 transmittance，也调用 `getShadowTransmittance` 估算光源方向透射。
- 地面先按纹理和法线渲染，再用 `transmittance*surface + scatteredLuminance` 与体积合成。

练习方向：
- 第一阶段先用极小体素资产练手。定义一个 8^3 或 16^3 的 bit-packed occupancy 数组，写函数从 voxel 坐标计算一维 index、uint 下标和 bit 位；输出当前采样点的 voxel 坐标、bit index、occupancy，确认打包寻址没有错。
- 第二阶段复现 32^3 bunny 的数据思想。把 `packedBunny[1024]` 当作体素资产数据库来理解：x/z 决定 uint 位置，y 方向由一个 uint 的 32 个 bit 表示；画一组 2D slice 预览，让学习者先看到离散 bunny，而不是直接进入体积散射。
- 第三阶段比较 nearest 和手写 trilinear。nearest 会保留硬体素边，trilinear 会把 occupancy 变成软密度；再加入噪声侵蚀和高度/边缘 fade，观察固定模型如何被处理成云雾边界。
- 第四阶段实现 ray-box 裁剪。先用 `cube` 或 slab intersection 求 near/far，只在体积包围盒内步进；统计总步数、空空间步数和有效密度步数，理解体积渲染中裁剪比单纯减少 step size 更关键。
- 第五阶段拆体积积分。分离显示 density、view transmittance、light transmittance、scattered luminance 和最终 alpha；这样调参时能知道画面变暗是密度太高、视线吸收太强，还是光源方向阴影过重。
- 第六阶段加入体积阴影。对每个主 ray sample 沿光源方向调用 `getShadowTransmittance`，固定光照步数后比较无阴影、少步数阴影、高步数阴影；学习重点是体积对象的形体读感来自内部遮光，不只来自外轮廓。
- 第七阶段合成实体地面。先独立渲染纹理地面和法线，再用 `transmittance * surface + scatteredLuminance` 与体积结果合成；观察半透明兔子如何遮挡地面、投射体积阴影并保留背景可见性。
- 最后写迁移边界笔记：巨大常量数组、单 pass 高步数和固定 bunny 数据只适合教学样本；项目级任意模型体渲染应转向 3D texture、离线体素化、streaming 或 volume atlas。

### 学习拆解与前端展示补充

- 这篇应作为 bit-packed voxel asset 参与介质渲染案例。前端要明确它不是 mesh bunny，也不是 SDF 表面，而是 occupancy density 被体积积分。
- 资产页要显示 `packedBunny[1024]` 的寻址：x/z 到 uint 下标、y 到 bit 位、32x32x32 slice 预览、nearest 与 trilinear 采样对照。
- 渲染页要拆成 density、噪声侵蚀、ray-box near/far、view transmittance、light transmittance、scattered luminance、最终 alpha。体积调参必须看这些中间层。
- 阴影和地面合成要独立开关：无体积阴影/少步数/高步数阴影、纯地面、`transmittance*surface`、`surface + scattered` 四种对照都应可见。
- 前端展示建议：做成“Volumetric Bunny 体素介质实验台”，包含 bit occupancy 切片、采样过滤对照、包围盒裁剪、体积阴影、地面合成和巨大常量数组/平台兼容性提示。

## 其他信息

### 可复用技巧

- 小体素资产可以用 bit-packed `uint` 数组直接塞进 shader，适合演示固定 volume。
- 体积 raymarch 先求包围盒 near/far，可以避免在空空间浪费步数。
- 密度采样、光源透射、视线透射要分层写，调参会清楚很多。
- 地面先渲染，再用 `transmittance * surface + scattered` 合成，是体积和实体场景混合的基础模式。

### 局限

- 巨大的常量数组对编译器和驱动都敏感，原作者也标注了平台兼容问题。
- 单 pass 同时做体积、阴影和地面，步数高，移动端风险较大。
- bunny 数据是固定资产，泛化到任意模型需要外部 3D texture 或预处理管线。

### 二次复查记录

这条应放进“离散体素资产与参与介质渲染”章节。它的技术亮点是把 32 立方 Stanford Bunny 体素压进 `packedBunny[1024]`：x/z 定位到数组项，y 方向由同一个 `uint` 的 32 个 bit 表示。`sampleBunny` 再在这些 bit occupancy 上做近邻或手写三线性过滤，把离散模型变成可采样密度。

体积渲染路径很完整。主 pass 先用 `cube` 求 ray 与单位体积盒的 near/far，只在 bunny 包围盒内步进；每个 sample 通过 `getDensity` 把体素占据和噪声侵蚀结合起来，再调用 `getShadowTransmittance` 沿光源方向估算体积阴影。最后用视线 transmittance 混合地面颜色和 `scatteredLuminance`。

教学上应强调它和普通 mesh bunny 的差异：这里没有表面三角形，也没有 SDF 表面命中，而是把模型当作参与介质密度场。它适合接在基础云之后，说明体积渲染不仅能渲云，也能渲体素化物体，并引出“资产编码、包围盒裁剪、体积阴影、实体地面合成”四个工程问题。

### 质量审计记录

审计结论：这篇应归入 bit-packed voxel asset / participating-media object rendering。它是“体素模型作为密度场”案例，不是 mesh Stanford Bunny，也不是 SDF 表面。

教学手册中建议按资产、采样、积分三段讲：`packedBunny[1024]` 把 `32^3` bunny occupancy 压进 32x32 个 `uint`，y 方向由 bit 表示；`sampleBunny` 支持近邻或手写三线性过滤；`getDensity` 在占据体素上叠加 `linearRandFBM` 噪声侵蚀；主渲染先用 `cube` 求 ray-box near/far，只在体积盒内步进，并用 `getShadowTransmittance` 估算体积阴影。地面先按纹理渲染，最后用 `transmittance*surface + scatteredLuminance` 合成。

质量边界：依赖一张地面纹理；源码未见明确许可证。作者明确警告 packed `uint` 数组在部分平台/驱动上会编译失败，必要时要改 `VOLUME_FILTERING_NEAREST 1`。这篇适合教学固定小体素资产和体积散射流程，不适合泛化成任意模型导入方案，后者需要 3D texture 或离线体素化管线。
