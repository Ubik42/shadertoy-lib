# Bidirectional Laser Tracer

```yaml
id: 7tjSDh
name: Bidirectional Laser Tracer
author: michael0884
source_url: https://www.shadertoy.com/view/7tjSDh
local_folder: assets/love-top-1000/000231-7tjSDh-Bidirectional_Laser_Tracer
render_sample: artifacts/render-samples/7tjSDh-Bidirectional_Laser_Tracer.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗室里的光学实验：一束白色激光穿过多个球体、圆盘和透明方块，出现彩虹色折射、散射光柱和强噪声采样颗粒。画面不是实时光栅效果，而明显是累积式路径追踪，噪点和光线能说明它在做随机采样。

## 代码理解

结构分三层。Buffer A 是控制器，保存相机位置和姿态，支持 WASD、QR、R、N 等按键。Common 很大，包含相机、四元数、随机数、谱色转换、材质和几何相交等底层工具。Buffer B 是核心 path tracer，Image pass 只把累积 buffer 除以样本数并 tone map。

关键不是普通单向 path tracing，而是“先存一条激光路径，再用它做 next event estimation”。`traceLaser` 生成并保存光源路径；`importanceSamplePath` 按路径段长度以及与相机路径段的距离给激光路径段加权；`connectPath` 在相机路径命中或体积散射时，重要性采样一段激光路径并尝试连接。`processHit` 处理表面散射/折射，`iVolume` 为介质散射提供随机事件。这样激光穿过透镜和体积时，采样更容易打到真正有贡献的光路。

## 重写简介

一个带相机控制的双向激光路径追踪 shader。它先追踪并缓存激光路径，再在相机路径的表面或体积散射点上重要性采样这些光路段做 next event estimation，从而渲染折射体、散射介质和光谱分离的彩色激光实验。

## 可复用技巧

- 对细激光这类低概率光源，缓存光源路径比盲目从相机路径采样更有效。
- 路径段重要性可结合段长度和到相机路径的距离来估算。
- 光谱转 RGB 能让折射/色散在路径追踪里自然出现。
- 控制器 buffer 与累积 buffer 分离，适合长期采样和交互相机。

## 局限

- 源码中未看到明确许可声明。
- 结果依赖多帧累积，单张截图仍有明显噪声。
- 分类时应优先标为 bidirectional path tracing / laser caustics / volumetric scattering，而不是普通光束效果。
