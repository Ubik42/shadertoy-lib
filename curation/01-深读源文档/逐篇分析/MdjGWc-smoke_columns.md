# smoke columns

```yaml
id: MdjGWc
name: smoke columns
author: Antonalog
source_url: https://www.shadertoy.com/view/MdjGWc
local_folder: assets/love-top-1000/000148-MdjGWc-smoke_columns
thumbnail: assets/love-top-1000/000148-MdjGWc-smoke_columns/thumbnail.png
render_sample: artifacts/render-samples/MdjGWc-smoke_columns.png
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

体积烟柱 raymarch shader。它用纹理噪声和 turbulence 扭曲烟柱密度场，沿视线积分半透明白灰烟雾，再用 alpha under 合成到干裂地面纹理上，是学习 domain distortion 烟雾的简洁样本。

## 视觉理解

本地截图是多个白灰色烟柱从龟裂土地上升起：地面来自一张岩石/干裂纹理，烟柱呈半透明团雾状，底部更亮更密，向上逐渐扩散并被风或域扭曲拉长。画面不是完整流体模拟，更像用密度函数 raymarch 出来的 procedural smoke billboard/volume。

原始描述提到它跟随 Texturing & Modelling: A Procedural Approach 第 9 章，关键词是 distort domain、raymarch density 和 simplify。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，依赖两张纹理：`iChannel0` 用作地面颜色纹理，`iChannel1` 用作噪声/查表纹理。核心流程是地面平面求交 + 烟雾密度体 raymarch + alpha under 合成。

关键路径：

- `MakeViewRay()` 固定相机与视线，让画面俯看地面并穿过多个烟柱体积。
- `Noise()` / `Noise2()` 从 `iChannel1` 采样 3D 噪声近似，`Turbulence2()` 做多 octave 累积。
- `PhaseShift2()` 用低频 turbulence 扭曲 `p.xz`，让烟柱横向摆动、卷曲，而不是笔直上升。
- `Density(p)` 是烟柱核心：先用噪声控制形变，再根据高度、半径和扰动计算密度，输出可以被 raymarch 积分的 scalar field。
- `March()` 沿视线从上边界到地面采样烟雾，命中密度后构造白灰色 `vec4(c,dens)`，通过 `BlendUnder()` 做 front-to-back alpha 合成。
- `mainImage()` 先求地面交点并采样 `iChannel0`，再将 `March()` 得到的烟雾叠到地面上。

这个样本适合学习“简化体积烟”的最小工程组合：纹理噪声、domain distortion、密度函数、少量 raymarch 步进和 alpha compositing。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - |

### 教学拆解建议

- 和 `Curling Smoke`、`Chill Smoke Orb`、`enlightened dark cloud` 对比，整理烟雾从低成本到复杂体积光的层级。
- 抽出 `Density + March + BlendUnder` 最小模板，作为体积烟知识页。
- 检查 `iChannel1` 噪声纹理在本地镜像缺失时的 fallback 质量。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

体积烟柱 raymarch shader。它用纹理噪声和 turbulence 扭曲烟柱密度场，沿视线积分半透明白灰烟雾，再用 alpha under 合成到干裂地面纹理上，是学习 domain distortion 烟雾的简洁样本。

学习要点：
- 先写清楚 Density(p)，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。
- 低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分层更容易调。
- 烟雾这类半透明体积适合用 front-to-back alpha 合成，累积 alpha 接近 1 时可提前停止。
- 地面纹理和烟雾体积解耦，移植时可以替换地面，不影响核心烟柱算法。

练习方向：
- 先只做地面平面求交和 `iChannel0` 干裂纹理采样，建立烟雾叠加前的背景基线。地面和烟柱是解耦的：地面提供参照、遮挡和色彩对比，烟雾本身来自独立密度场。先固定背景，后续调烟不会误把地面纹理当作体积细节。
- 单独可视化 `Density(p)` 的高度、半径和噪声阈值，调出底部浓、顶部散的烟柱截面。烟柱的可信度主要由密度函数决定：底部应更集中，向上逐渐散开，边缘要被噪声打破但不能完全碎成点。
- 分别打开 `PhaseShift2()` 的低频 turbulence 和高频 `Noise/Noise2`，观察 domain distortion 与边缘破碎的分工。低频扭曲负责整根烟柱摆动，高频噪声负责边缘撕裂和内部颗粒；分层调试比直接堆噪声更可控。
- 实现 `March()` 固定步数体积积分和 `BlendUnder()` front-to-back alpha 合成，测试 alpha 接近 1 时提前退出。烟雾是半透明体积，颜色和 alpha 应沿视线累积；前向合成能自然处理近处烟遮挡远处烟，early-out 可避免浓烟区域浪费步数。
- 替换地面纹理、噪声纹理和烟柱数量/半径/高度，验证核心 `Density + March + BlendUnder` 模板的可移植性。这个模板可以迁移到尘土、蒸汽、火山烟、魔法雾，但不包含速度场、阴影投射、多重散射或真实流体。
- 增加密度切片调试。沿 xz、xy 和相机视线方向显示 `Density(p)` 切片，标出底部密度、顶部衰减、半径边界和被噪声打碎的区域，确认烟柱结构来自标量场而不是后期模糊。
- 做 domain distortion 前后对照。显示原始柱体密度、低频 `PhaseShift2` 扭曲后密度、高频 noise 边缘破碎和最终 raymarch，解释烟柱摆动与颗粒边缘的分工。
- 做 alpha under 累积曲线。选一条射线记录每步 sample density、sample alpha、累计 alpha、累计颜色和 early-out 步数，帮助学习者理解半透明烟如何被逐步合成。
- 做纹理依赖检查。分别替换地面纹理、噪声纹理、纯程序 noise 和缺失纹理 fallback，记录地面观感、烟雾颗粒和边缘破碎的变化。
- 前端学习页建议提供 “ground baseline / density slices / distortion layers / alpha accumulation / final smoke” 五个视图，把它作为简化体积烟模板。

### 学习拆解与前端展示补充

- 这篇应作为简化体积烟模板。前端要提供 ground baseline、density slices、distortion layers、alpha accumulation、final smoke 五个同步视图。
- `Density + PhaseShift2 + March + BlendUnder` 是学习主线。前端应显示原始柱体密度、低频 turbulence 扭曲、高频 noise 边缘破碎、最终密度和 raymarch 结果。
- alpha under 累积需要曲线图：每步 sample density、sample alpha、累计 alpha、累计颜色、early-out 步数。这样用户能理解半透明烟是沿视线逐步合成。
- 纹理依赖要清楚：地面纹理、噪声纹理、纯程序 noise fallback、缺失纹理状态分别影响什么。避免把地面裂纹误当成烟雾体积细节。
- 前端展示建议：做成“Smoke Columns 体积烟实验台”，包含地面/烟雾解耦、密度切片、domain distortion、alpha 合成曲线、纹理输入检查和无真实流体/散射边界说明。

## 其他信息

### 可复用技巧

- 先写清楚 `Density(p)`，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。
- 低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分层更容易调。
- 烟雾这类半透明体积适合用 front-to-back alpha 合成，累积 alpha 接近 1 时可提前停止。
- 地面纹理和烟雾体积解耦，移植时可以替换地面，不影响核心烟柱算法。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 依赖两张外部纹理，尤其噪声纹理会影响烟雾颗粒和地面观感。
- 没有真实流体速度场、阴影投射、光散射或与地形交互，属于视觉近似。
- 当前截图只验证默认相机，不代表密度参数在所有角度都稳定。

### 二次复查记录

这篇适合放在“简化体积烟：密度场与 alpha 合成”的基础案例。它没有流体速度场，也没有多重散射；核心就是 `Density(p)` 定义烟柱在哪、哪里浓、哪里破碎，`March` 沿视线采样这个密度场，`BlendUnder` 把半透明烟雾叠到地面上。

教学时应把 `PhaseShift2` 单独拎出来。低频 turbulence 扭曲 `p.xz`，让烟柱横向摆动和卷曲；高频噪声则破坏边缘。这个“先扭曲 domain，再查密度”的方法是烟、云、火和魔法雾都很常见的基础套路。

它的价值在于足够小：地面平面求交、噪声纹理、密度函数、固定步数 raymarch、alpha under 合成，几件事就能组成可读的烟柱。手册里可作为进入更复杂体积光之前的最低可用模板。

### 质量审计记录

审计结论：这是简化体积烟柱的密度场 raymarch 与 alpha under 合成案例，源码没有明确统一许可证且依赖两张纹理。它应放在体积烟雾入门，作为复杂体积光和流体模拟之前的最低可用模板。

教学拆解应围绕 `Density + PhaseShift2 + March + BlendUnder`：低频 turbulence 先扭曲 `p.xz` 让烟柱摆动，高频噪声破坏边缘，`Density` 按高度和半径输出浓度，`March` 固定步数沿视线积分半透明灰白烟，`BlendUnder` 将烟叠到地面平面纹理上。

质量边界：没有速度场、阴影投射、多重散射或地形交互；噪声纹理对颗粒和边缘形态影响大。手册中应把它和更复杂烟雾/云体案例组成从低成本到体积光的层级。
