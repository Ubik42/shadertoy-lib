# Shadertoy 与游戏引擎 Shader 迁移

## 这套库解决什么问题

Shadertoy 适合验证视觉算法。它把相机、全屏几何和片元执行环境准备好，作者可以集中研究坐标、程序图案、SDF、raymarch、噪声、光照、体积、多 Pass 与反馈。

UE、Unity 等游戏引擎还要处理模型、材质、场景光照、深度、阴影、反射、透明排序、LOD、平台差异和美术参数。Shadertoy 代码通常不能原样成为生产材质，但其中的数学、数据流和视觉分层可以迁移。

这套库的用途是回答三个问题：

1. 画面由哪些算法和数据共同形成？
2. 哪些部分可以改写成材质函数、顶点位移、后处理或 Compute Pass？
3. 哪些部分依赖 Shadertoy 的全屏片元环境，进入引擎后必须更换实现方式？

## GLSL 阶段与 Shadertoy 的实际模型

GLSL 不只有顶点和片元两种阶段。桌面 OpenGL 还可以使用细分控制、细分评估、几何和计算着色器。WebGL2 的图形程序只提供顶点与片元阶段。

Shadertoy 运行时绘制一个覆盖屏幕的三角形。固定顶点着色器只输出这个三角形的裁剪空间位置，用户编写的 `Image`、`Buffer A-D` 和 `Cubemap` 主要作为片元程序执行。`Common` 是共享源码，`Sound` 也由运行时包装后离屏计算。

因此，Shadertoy 用户通常不能编写自己的顶点变形、骨骼蒙皮或实例化逻辑。传统管线中由网格和顶点阶段承担的几何工作，在 Shadertoy 中经常改成片元内的 SDF、raymarch 或屏幕空间计算。

## 引擎里的阶段能做什么

顶点着色器按输入顶点执行，常用于模型/相机/投影变换、骨骼蒙皮、Morph Target、实例化、海浪和草地位移，以及向片元阶段传递 UV、法线和顶点色。一次调用通常仍输出一个顶点，不能自由生成任意数量的新图元。

几何着色器位于顶点阶段和光栅化之间，可以读取点、线或三角形并输出零到多个顶点。它能把点扩展成粒子面片、把线扩展成带宽几何，或生成调试轮廓。WebGL2 不支持几何着色器，现代实时渲染也常用实例化、Compute 或 Mesh Shader 替代它。

## 迁移难度

| Shadertoy 内容 | 引擎中的常见落点 | 难度 |
|---|---|---|
| UV 图案、噪声、fBM、域扭曲、调色函数 | Material Function、Shader Graph、Custom HLSL | 低 |
| Fresnel、溶解、扫描、边缘光、程序法线 | 模型材质的像素阶段 | 低到中 |
| 顶点波浪、草地摆动、表面形变 | 顶点位移、World Position Offset | 中 |
| 屏幕折射、景深、描边、全屏 raymarch | 后处理、Custom Render Pass | 中到高 |
| Buffer 反馈、反应扩散、流体和历史积累 | Render Target ping-pong、Render Graph、Compute | 高 |
| 在片元中生成完整 SDF/raymarch 场景 | 局部体积、全屏 Pass 或专用渲染器 | 高 |

迁移时最先处理的是坐标空间。`fragCoord/iResolution` 要换成模型 UV、Object Space、World Space、Tangent Space 或屏幕 UV；`iTime` 变成引擎时间参数；`iChannel` 变成纹理、Scene Color、Scene Depth 或 Render Target；`fragColor` 则拆到 Base Color、Normal、Roughness、Emission、Opacity 等材质输出。

## 水体案例

Shadertoy 的程序波浪、噪声、Fresnel、反射、折射、泡沫和颜色吸收仍可用于引擎。差异主要在几何承载和渲染系统。

`Seascape` 一类作品从每个屏幕像素发射相机射线，与程序高度场求交，再计算法线和颜色。它适合验证无限海面、波形和光学组合，但不适合直接贴到任意三维模型。

游戏引擎通常使用水面网格。低频波浪由顶点位移、Gerstner Wave、FFT 或模拟纹理产生；高频细节来自法线贴图和程序扰动；片元阶段结合 Scene Depth、Fresnel、SSR、平面反射、环境贴图、透射吸收和岸边泡沫。船尾波与交互涟漪通常由 Render Target 或 Compute 更新。

两者的光学和信号处理基础相同，工程结构不同。迁移时应提取高度函数、法线估计、Fresnel、吸收和泡沫等模块，再按引擎的材质与渲染 Pass 重新接线。

## 使用这套库的方法

阅读逐篇报告时，先找出可迁移的函数和数据，再判断它属于模型材质、顶点位移、全屏后处理、Render Target 反馈还是 Compute。不要把 `mainImage` 整段复制进模型材质。先保留算法的输入、输出和视觉作用，再替换 Shadertoy 相机、坐标和通道协议。

相关入口：

- [1000 个 Shader 学习地图与分类树](../../curation/02-知识系统/1000个Shader学习地图与分类树.md)
- [深读源文档说明](../../curation/01-深读源文档/说明.md)
- [水体渲染方法全景](../技术专题/水体渲染方法全景.md)
- [多 Pass、反馈、缓存与 GPU 状态机](../技术专题/多Pass反馈、缓存与GPU状态机.md)
