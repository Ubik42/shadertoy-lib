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

## 视觉判断

截图是一个灰白色雾面/烟雾平铺在地面上，几颗红白小球在雾中作为光源和扰动源。雾面有真实的卷曲和厚薄变化，不像单纯噪声贴图；它更接近“流体场被 3D 体积积分渲染出来”的效果。

本地渲染读到了多 pass 状态，画面稳定且能看出烟雾模拟层。

## 代码理解

这是六个 pass 的流体/体积组合。Buffer A 保存速度和密度，先从压力场减去梯度，再做 Euler advection，并加入噪声扰动和小球运动造成的注入/排开。Buffer B 计算速度散度。Buffer C 和 Buffer D 是压力求解器，用预生成的大核权重在有限 pass 中近似多轮 pressure solve。Common 放几何相交、小球轨迹和 hash。

Image pass 不是直接显示密度，而是把密度场当作地面上的雾高度：`sampleFog` 从 Buffer A 取密度，`Render` 沿视线切片积分雾，并从小球光源方向再做 shadow integration，所以雾会遮光、发亮、投影。

## 重写简介

一个完整的干冰雾模拟和渲染 demo。它用多 pass buffer 维护二维不可压速度/密度场，通过散度和压力近似让流动更像烟雾，再在 Image pass 中把密度解释成贴近地面的体积雾，加入小球光源、阴影和地面相交，形成可观察的低矮冷雾效果。

## 可复用技巧

- 复杂流体可以拆成速度/密度、散度、压力、渲染四类 pass。
- 二维流体密度能作为三维体积雾高度来渲染，性价比很高。
- 小球既能作为视觉物体，也能作为流体扰动源和光源。
- 预生成大核权重可以在 Shadertoy pass 数有限时模拟多轮 pressure solve。

## 局限

- 依赖多 buffer 反馈，单帧截图不能代表最终状态。
- 压力求解是近似方案，不适合作为精确 CFD 教程。
- 计算成本高，后续批量渲染需要较长 settle time。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 top-200 audit、complex-technique 和 multi-pass feedback；需要记录它把 2D 不可压流体解释为低矮 3D 干冰雾的架构。
- Pass / 状态结构：Common 放小球轨迹、球相交和 hash。Buffer A 维护速度/密度，先从压力场减梯度，再做 advection 与小球扰动注入；Buffer B 计算 divergence；Buffer C/D 用预生成核权重近似压力求解；Image 读取 Buffer A，把密度渲染为贴地体积雾。
- 核心算法：Buffer A 的 velocity/density feedback 和 Buffer B 的散度配合 pressure solve 让烟雾趋向不可压。Image 中 `sampleFog()` 把密度当作雾高度，`Render()` 沿视线积分雾，并从小球光源方向做 shadow integration，因此雾层既遮光又被小球照亮。
- 资源判断：没有模型、贴图、视频、musicstream、sound、volume 或 keyboard；小球、地面和雾都是程序生成。
- 当前预览状态：本地预览可看，但需要足够 settle time 才能形成稳定干冰纹理；批量截图应避免只取初始化阶段。
- 知识库用途：适合作为“2D fluid density to 3D fog”“divergence/pressure split passes”“低矮体积雾 shadow integration”“运动物体作为扰动源和光源”的案例。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“2D 不可压流体密度转贴地体积雾”的高级案例进入教学手册。
- 视觉定位：主视觉是贴地干冰雾和红白小球，不是普通云层贴图，也不是单纯烟雾噪声；缩略图和本地样本都能看到稳定的雾面厚度、卷曲纹理和小球照明。
- 技术定位：Buffer A 维护速度/密度并从压力场减梯度，Buffer B 计算 divergence，Buffer C/D 用大核权重近似多轮压力求解，Image 通过 `sampleFog()` 和 `Render()` 把 2D 密度解释为地面上方的体积高度。
- 学习边界：它适合讲 Shadertoy 多 pass 流体架构和“2D 状态场驱动 3D 体积观感”，不适合当作严格 CFD 或真实干冰物理教材。
- 练习建议：先切换到密度调试输出，再观察压力 solve 前后的速度变化；修改 `nbSlice`、`fogDensity`、`shadowDensity` 和小球轨迹，比较雾层厚度、遮光与扰动源之间的关系。
