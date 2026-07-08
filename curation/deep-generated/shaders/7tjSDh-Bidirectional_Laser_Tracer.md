# Bidirectional Laser Tracer

```yaml
id: 7tjSDh
name: Bidirectional Laser Tracer
author: michael0884
source_url: https://www.shadertoy.com/view/7tjSDh
local_folder: assets/love-top-1000/000231-7tjSDh-Bidirectional_Laser_Tracer
render_sample: artifacts/render-samples/7tjSDh-Bidirectional_Laser_Tracer.png
deep_status: reviewed_visual_and_code_bidirectional_laser_path_tracer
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

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自复杂路径追踪、交互控制、multi-pass feedback 和 preview-capability-gap；需要确认它不是普通单向 path tracer。
- Pass / 状态结构：Buffer A 是控制器，读取 keyboard，并把相机位置、四元数姿态、速度、发射光线起点和方向写入固定像素。Buffer B 是核心渲染器，读取 cubemap、keyboard、控制状态和自身累积 buffer；Image pass 只读取累积结果，做 `XYZtosRGB`、color grade 和显示。
- 核心算法：`traceLaser()` 先生成一条 laser light path，随机波长约 420-750nm，并通过 `DispersionLaw`、`Blackbody`、`WavelengthToXYZLinear` 驱动光谱颜色。`importanceSamplePath()` 按激光路径段长度和到相机路径的距离采样路径段，`connectPath()` 在相机路径的表面或体积散射点连接激光段，属于 bidirectional/next-event-estimation 的激光专用写法。
- 资源判断：没有模型、视频、音乐或 Shadertoy volume 资源；源码里的 `iVolume` 是程序化体积散射事件。实际外部资源是 cubemap、keyboard 和反馈 buffer。
- 当前预览问题：本地静态截图能确认画面方向，但键盘移动、N 发射/切换光线、R 重置累积等交互没有被前端自动演示；短时间截图也不会充分收敛。
- 知识库用途：适合作为“细光源/激光 caustics 难采样”“光源路径缓存”“光谱色散路径追踪”“交互相机状态 buffer”的高价值案例。

## 质量审计记录

审计日期：2026-07-08

主分类保持“宇宙与科幻 / 能量场_激光_等离子”是合理的：画面主体是暗室光学实验中的白色激光、彩虹色散、透明折射体和介质光柱，不是地形、水体或普通抽象光束。它的视觉重点来自激光路径和 caustics，而不是 cubemap 背景。

技术标签应强调“路径追踪”“双向/连接路径思想”“体积散射”“光谱色散”“时间累积”“键盘相机控制”。`iVolume` 是源码里的程序化散射事件，不是 Shadertoy volume 资源；外部媒体只有 cubemap 和 keyboard。文档里提到“没有视频/音乐/模型”是资源排除说明，不应生成“视频输入”标签。

教学定位：它适合放在路径追踪高阶章节，作为“细光源为什么难采样”和“先追光源路径、再从相机路径连接”的案例。和普通单向 path tracer 相比，它更值得学习的是 `traceLaser()` 先缓存激光段，`importanceSamplePath()` 按段长和距离选择候选段，`connectPath()` 在表面/体积散射点上做连接估计。
