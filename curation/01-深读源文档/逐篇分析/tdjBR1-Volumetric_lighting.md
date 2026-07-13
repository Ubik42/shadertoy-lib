# Volumetric lighting

```yaml
id: tdjBR1
name: Volumetric lighting
author: tmst
source_url: https://www.shadertoy.com/view/tdjBR1
local_folder: assets/love-top-1000/000415-tdjBR1-Volumetric_lighting
thumbnail: assets/love-top-1000/000415-tdjBR1-Volumetric_lighting/thumbnail.jpg
render_sample: artifacts/render-samples/tdjBR1-Volumetric_lighting.png
deep_status: reviewed_visual_and_code_cubemap_volume_lighting_quality
```

## 简介

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume 纹理、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

## 视觉理解

缩略图是一个放在透明体积盒里的烟云/星云：盒体左侧和顶部边界能看出来，内部有蓝灰、褐色、黑色密度团，右上方向有光穿入后被烟雾吸收，形成明显的体积遮蔽和柔软阴影。它的目标不是做开放天空云层，而是展示“先把 3D 密度和光照存起来，再从相机方向合成”的体积数据管线。

本地截图几乎只是暗灰背景，没有呈现出明显体积云/烟雾。它没有编译报错，但依赖 Cube A 初始化、cubemap 状态、keyboard debug 状态和足够帧数 settle。当前截图只能说明离线默认帧没有读到完整体积页，不能代表原作。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 的重点是把体积数据和光照预计算到 cubemap。Common 定义体素坐标转换、体积盒、噪声、前向 alpha 合成和 `fDensity`。体积空间是 `[-1,1]^3`，离散为 `BOX_N=128` 的 voxel 坐标 `lmn`。`vcubeFromLMN(page,lmn)` 和 `lmnFromVCube` 把三维 voxel 地址映射到 1024x1024 cubemap face：一个 page 占两个 cube face，每个 face 排列 8x8 个 128x128 slice，因此 cubemap 被当成了结构化 3D volume storage，而不是环境贴图。

`fDensity` 用随机纹理驱动 3D fbm。它先计算一个较低频的 `d2` 作为主密度噪声的扭曲场，再用 `d1` 生成主密度，并根据离体积中心的水平距离提高幂次，让边缘密度更空、中心团块更突出。最后通过几段 `smoothstep` 调曲线，把连续噪声变成可见烟雾密度。

Cube A 分两页写入。Page 1 存当前帧 density；Page 2 对每个 voxel 从该点朝 `LIGHT_POS` 方向 march，沿途读取 Page 1 的密度并累计透射率 `lightAmount`。这等价于为每个 voxel 预计算“从光源到这里还剩多少光”。Image pass 不再每个相机采样点都重新向光源二次 march，而是直接读取 Page 2 的 `(density, lightAmount)`，再沿相机 ray 做前向体积合成。

Image pass 还有两个细节。第一，`getDataInterp` 对八个相邻 voxel 做三线性插值，避免 128^3 数据被看成明显块状格子。第二，键盘 A/S/D/F 分别用于关闭颜色、关闭光照、固定密度、显示 march 步数，说明这个 shader 本身就是一个体积渲染调试实验台。

### 教学拆解

### 1. Cubemap 在这里不是天空盒

普通 cubemap 用于环境反射或天空采样。这里的 cubemap 是一大片可反馈的存储空间。作者把 128^3 voxel 切成 slice，再铺到 cubemap face 上，用 `vcubeFromLMN` 负责地址编码。读懂这个映射后，就能理解很多 Shadertoy 高级作品如何绕过没有 3D texture / SSBO 的限制。

### 2. Page 1 和 Page 2 对应两个阶段

Page 1 是介质本身：每个 voxel 的密度。Page 2 是光照缓存：每个 voxel 从光源方向看过去的剩余光量。这个拆分非常清楚，等价于传统体积渲染中的“先有密度场，再求光线透射”。区别在于它把结果写进 cubemap，供最终相机 pass 直接查表。

### 3. `fDensity` 的视觉目标是烟云团块

密度不是直接一个 fbm。低频噪声先扰动主噪声采样位置，主噪声再被径向幂次压制边缘，并通过多段 smoothstep 增强云块阈值。这样得到的是柔软但有团块边界的烟雾，而不是均匀雾气。缩略图里的棕黑密度核和蓝灰薄边都来自这个密度曲线。

### 4. 预计算光照为什么有用

朴素体积光照通常每个相机采样点都要再向光源 march 一次，成本是“相机步数 x 光照步数”。这里把光源方向的透射率提前写到 Page 2，最终 Image 只做一次相机 march，每步读取 `density` 和 `lightAmount`。这牺牲了动态光源灵活性，但让教学管线更清楚，也更适合 Shadertoy 的 pass 结构。

### 5. 前向合成的直觉

Image 中每个采样点把 `density * step` 转为局部 alpha，再把 `color * lightAmount` 作为这个局部烟雾的颜色，用 `blendOnto` 从前往后累积。密度越高，alpha 越快接近 `QUIT_ALPHA`，ray 可以提前退出；光量越低，烟雾越暗。最终图像就是“可见密度”和“被光照穿透程度”的组合。

### 6. Debug 键位是学习入口

A/S/D/F 让你分别看颜色、光照、密度和步数影响。对于体积 shader，debug 通道不是附属功能，而是理解管线的必要工具。前端若能暴露这些键位或提供固定截图，会比单张最终图更适合作为教学材料。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试。难度 5，定位：进阶样本。

学习说明：

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume 纹理、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

学习要点：
- Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。
- 把光照穿透预计算到体素里，能把最终相机 pass 简化。
- 三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。
- boxClip 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。

练习方向：
- 第一阶段先把 cubemap 地址系统可视化。把 `vcubeFromLMN()` 与 `lmnFromVCube()` 的结果画成坐标色、slice 编号和 face 编号，确认 128^3 voxel 如何分页铺到 cubemap face；这一步是读懂体积数据存储的入口。
- 第二阶段只生成密度页。Cube A page 1 写入 `fDensity()`，导出 XY/XZ/YZ 三组切片，观察 fbm 扭曲、径向衰减、smoothstep 阈值和空区域；先确保体数据本身有内容，再谈光照。
- 第三阶段实现密度三线性读取。写 `getDataInterp()` 手动取 8 个角插值，并和 nearest 采样比较块状感、边界平滑度和成本；128^3 体素如果没有插值，很容易显出离散台阶。
- 第四阶段预计算光照页。Cube A page 2 对每个 voxel 沿 `LIGHT_POS` march，把透射率写成 `lightAmount`；和相机 pass 每个 sample 实时二次 march 对比成本，理解为什么要把体积光照拆成预计算 pass。
- 第五阶段实现相机合成。Image pass 用 `boxClip()` 求 ray 与体积盒 near/far，只在盒内步进；每步读取 density/light amount，用 `blendOnto()` 前向 alpha 合成，单独显示 transmittance、scattering 和最终颜色。
- 第六阶段复现 debug 键。A/S/D/F 分别关闭颜色、关闭光照、固定密度、显示步数或类似调试模式，用它们排查本地过暗、初始化不足、体积盒未命中和光照页未写入等问题。
- 第七阶段测试分辨率和步数。比较 64^3、128^3、不同相机步长和不同光照步数下的块状感、噪声、亮度和性能；把它作为 Shadertoy 中模拟 3D texture 的工程边界案例。
- 最后将它归为 cubemap volume lighting workaround：体素地址编码、密度页、预计算光照页、相机前向合成四个阶段必须分开教学，最终样张偏暗不影响其架构学习价值。

## 其他信息

### 可复用技巧

- Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。
- 把光照穿透预计算到体素里，能把最终相机 pass 简化。
- 三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。
- `boxClip` 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。
- 键盘切换 debug 通道对理解体积管线很有用，适合前端做教学按钮。

### 局限

- 本地默认截图过暗，需要后续针对初始化帧数和调试键位复核。
- 这更像技术实验，不是完整美术场景；它展示体积光照管线，而不是最终云景美术。
- 依赖 cubemap 状态，批量渲染时容易受 settle time 影响。
- 预计算光照适合单主光和缓慢变化体积；若光源或密度快速变化，Page 2 会成为更新成本。
- 真实工程里应优先使用 volume 纹理 / compute / 3D texture；cubemap 分页主要是 Shadertoy 约束下的技巧。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 复查候选；依赖 Cube A 的体素页写入、keyboard ASDF debug 状态和 cubemap 反馈，本地默认截图过暗。
- Pass / 状态结构：Common 定义 128^3 voxel 到 cubemap 的分页映射、`fDensity`、`blendOnto` 和键盘常量；Cube A 的 page 1 存 density，page 2 沿 `LIGHT_POS` march 后存 light penetration；Image pass 用 `readLMN` 从 page 2 读取 density/lightAmount 并做前向体积合成。
- 资源判断：没有外部模型资源；体积形态由 `fDensity` 的 fbm 和径向密度曲线生成，外部输入主要是随机纹理、keyboard 和 cubemap 历史。
- 预览边界：如果 cubemap 没有经历足够初始化帧，Image 只会读取到不完整 density/light 页，表现为暗灰或近空画面。
- 教学定位：放入“体积渲染 / Cubemap 体素存储 / 预计算透射光 / Volume Debug 通道”章节；后续应单独导出 Cube A page 1 density、page 2 lightAmount 和最终 Image。

### 质量审计记录

这篇应归到“体素体积存储 / cubemap 分页 / 预计算透射光”。本地样张仍然偏暗，不能作为最终视觉质量依据；但源码结构完整，能明确判断它是体积渲染管线实验，而不是开放天空云或普通屏幕雾效。

核心证据在 Common、Cube A 和 Image 的分工。Common 定义 `BOX_N=128`、`vcubeFromLMN()`、`lmnFromVCube()`，把 128^3 voxel 页打包到 cubemap face；`fDensity()` 用 fbm 和径向曲线生成烟雾密度。Cube A 中 page 1 写 density，page 2 对每个 voxel 朝 `LIGHT_POS` march，把透射率写成 `lightAmount`。Image 通过 `getDataInterp()` 三线性读取 page 2，再在相机 ray 上做前向 alpha 合成 `blendOnto()`。

教学上要把它当“Shadertoy 约束下的 volume 纹理/lighting workaround”：先讲体素地址编码，再讲密度页和光照页，最后讲相机合成和 A/S/D/F debug 键位。源码未见标准许可证声明；知识库可学习架构，但复用整段代码前需要确认授权。
