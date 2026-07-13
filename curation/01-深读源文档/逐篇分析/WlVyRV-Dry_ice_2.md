# Dry ice 2

```yaml
id: WlVyRV
name: Dry ice 2
author: xjorma
source_url: https://www.shadertoy.com/view/WlVyRV
local_folder: assets/love-top-1000/000476-WlVyRV-Dry_ice_2
thumbnail: assets/love-top-1000/000476-WlVyRV-Dry_ice_2/thumbnail.jpg
render_sample: artifacts/render-samples/WlVyRV-Dry_ice_2.png
deep_status: reviewed_visual_and_code_dry_ice_2d_fluid_to_ground_fog
```

## 简介

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

## 视觉理解

截图是一个灰白色雾面/烟雾平铺在地面上，几颗红白小球在雾中作为光源和扰动源。雾面有真实的卷曲和厚薄变化，不像单纯噪声贴图；它更接近“流体场被 3D 体积积分渲染出来”的效果。

本地渲染读到了多 pass 状态，画面稳定且能看出烟雾模拟层。

## 代码理解与教学拆解

### 当前代码阅读

这是六个 pass 的流体/体积组合。Buffer A 保存速度和密度，先从压力场减去梯度，再做 Euler advection，并加入噪声扰动和小球运动造成的注入/排开。Buffer B 计算速度散度。Buffer C 和 Buffer D 是压力求解器，用预生成的大核权重在有限 pass 中近似多轮 pressure solve。Common 放几何相交、小球轨迹和 hash。

Image pass 不是直接显示密度，而是把密度场当作地面上的雾高度：`sampleFog` 从 Buffer A 取密度，`Render` 沿视线切片积分雾，并从小球光源方向再做 shadow integration，所以雾会遮光、发亮、投影。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分。难度 5，定位：综合案例。

学习说明：

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

学习要点：
- 复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。
- 二维流体密度能作为三维体积雾高度来渲染，性价比很高。
- 小球既能作为视觉物体，也能作为流体扰动源和光源。
- 预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

练习方向：
- 第一阶段先拆多 pass 调试视图。Buffer A 显示速度、密度和外力，Buffer B 显示 divergence，Buffer C/D 显示 pressure solve，Image 显示最终雾；先看数据流，不急着调最终颜色。
- 第二阶段只做 advection。单独实现密度和速度回溯平流，关闭压力、阴影和小球扰动，观察状态场如何随时间移动；确认干冰卷曲来自状态推进，而不是 Image pass 的噪声贴图。
- 第三阶段加入扰动源。逐项打开噪声扰动、小球排开项、边界阻尼和密度注入，分别输出它们对速度场和密度场的影响；小球应同时被理解为物体、扰动源和后续光源。
- 第四阶段调不可压近似。先看 divergence，再看 pressure，最后看 subtract gradient 后速度变化；对比无压力、少步 pressure、大核近似 pressure 三种状态，理解多 pass 压力修正在何处发挥作用。
- 第五阶段把 2D 密度解释成贴地体积。用 `sampleFog` 把平面密度转成地面上方雾高度，沿视线切片积分，单独显示雾高度、alpha、透射率和地面交界。
- 第六阶段加入光照与遮挡。逐步打开小球光、shadow integration、地面相交、体积自遮挡和背景混合；调 `nbSlice`、`fogDensity`、`shadowDensity`，记录雾层厚度、遮光和卷曲形态的变化。
- 第七阶段保存关键帧对照。截取 reset 后 1/20/100/300 帧，以及小球不同轨迹下的雾形，说明反馈/流体类 shader 需要时间达到稳定状态。
- 最后把它作为“2D 状态场驱动 3D 贴地雾观感”的案例：多 pass 流体结构值得学，但不要把它当严格 CFD 或真实干冰物理。

## 其他信息

### 可复用技巧

- 复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。
- 二维流体密度能作为三维体积雾高度来渲染，性价比很高。
- 小球既能作为视觉物体，也能作为流体扰动源和光源。
- 预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

### 局限

- 依赖多 buffer 反馈，单帧截图不能代表最终状态。
- 压力求解是近似方案，不适合作为精确 CFD 教程。
- 计算成本高，后续批量渲染需要较长 settle time。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要记录它把 2D 不可压流体解释为低矮 3D 干冰雾的架构。
- Pass / 状态结构：Common 放小球轨迹、球相交和 hash。Buffer A 维护速度/密度，先从压力场减梯度，再做 advection 与小球扰动注入；Buffer B 计算 divergence；Buffer C/D 用预生成核权重近似压力求解；Image 读取 Buffer A，把密度渲染为贴地体积雾。
- 核心算法：Buffer A 的 velocity/density feedback 和 Buffer B 的散度配合 pressure solve 让烟雾趋向不可压。Image 中 `sampleFog()` 把密度当作雾高度，`Render()` 沿视线积分雾，并从小球光源方向做 shadow integration，因此雾层既遮光又被小球照亮。
- 资源判断：没有模型、贴图、视频、musicstream、sound、volume 或 keyboard；小球、地面和雾都是程序生成。
- 当前预览状态：本地预览可看，但需要足够 settle time 才能形成稳定干冰纹理；批量截图应避免只取初始化阶段。
- 知识库用途：适合作为“2D fluid density to 3D fog”“divergence/pressure split passes”“低矮体积雾 shadow integration”“运动物体作为扰动源和光源”的案例。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“2D 不可压流体密度转贴地体积雾”的高级案例进入教学手册。
- 视觉定位：主视觉是贴地干冰雾和红白小球，不是普通云层贴图，也不是单纯烟雾噪声；缩略图和本地样本都能看到稳定的雾面厚度、卷曲纹理和小球照明。
- 技术定位：Buffer A 维护速度/密度并从压力场减梯度，Buffer B 计算 divergence，Buffer C/D 用大核权重近似多轮压力求解，Image 通过 `sampleFog()` 和 `Render()` 把 2D 密度解释为地面上方的体积高度。
- 学习边界：它适合讲 Shadertoy 多 pass 流体架构和“2D 状态场驱动 3D 体积观感”，不适合当作严格 CFD 或真实干冰物理教材。
- 练习建议：先切换到密度调试输出，再观察压力 solve 前后的速度变化；修改 `nbSlice`、`fogDensity`、`shadowDensity` 和小球轨迹，比较雾层厚度、遮光与扰动源之间的关系。
