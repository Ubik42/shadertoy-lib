# Spectral Path Tracer Test

```yaml
id: 4s3cRr
name: Spectral Path Tracer Test
author: P_Malin
source_url: https://www.shadertoy.com/view/4s3cRr
local_folder: assets/love-top-1000/000165-4s3cRr-Spectral_Path_Tracer_Test
render_sample: artifacts/render-samples/4s3cRr-Spectral_Path_Tracer_Test.png
deep_status: reviewed_visual_and_code_spectral_path_tracer
```

## 视觉判断

截图是一个透明玻璃、酒液、金属、发光体和纹理地面组成的材质测试场。画面噪声明显但内容完整；噪声来自渐进式 Monte Carlo path tracer 在本地短时间采样下没有充分收敛，不是程序噪声纹理。视觉主体应看作“玻璃/透明介质/光谱色散材质测试”，不是建筑空间。

## 代码理解

四段结构：Common 提供随机数、相机、色彩科学和光谱表；Buffer A 管理可交互飞行相机和每帧路径数量；Buffer B 执行路径追踪并累积；Image 读取累积结果做曝光、色调和显示。

Common 中内置 CIE 1931 380-780nm 标准观察者表、`WavelengthToXYZ`、XYZ/sRGB 转换、色适应、Rec709/Rec2020/P3 色度和黑体辐射。Buffer A 把相机位置、角度、鼠标状态和 path count 存到固定像素，支持 WASD/QE/Shift 和鼠标视角；相机静止时提升累积路径数，分辨率变化时重置。

Buffer B 默认开启 `SPECTRAL=1`，也支持 RGB 分支。每条路径随机选择一个波长，使用波长到 XYZ/sRGB 的转换把标量光谱强度转回显示颜色。场景 distance function 默认走 test scene，包含透明/有色/磨砂玻璃、纹理地面、发光体、金属、酒液、支架等材质。

`Scene_GetMedium` 用 Cauchy 和 Sellmeier 方程给 wine 和 glass 计算折射率，透明材质还带吸收和散射密度。`TraceScene` 最多 10 次 bounce，处理球追踪命中、体积散射寿命、吸收、环境、Fresnel、GGX 采样、反射、折射、漫反射、透明和 inside object 状态。Buffer B 把当前帧结果和上一帧累积相加，alpha 记录已追踪路径数。Image 再除以 alpha、调色、tonemap。

## 重写简介

一个 Shadertoy 上的光谱路径追踪实验。它把波长采样、CIE/XYZ/sRGB 转换、色散折射、吸收散射、玻璃/酒液介质、景深、bloom 和飞行相机都塞进多 pass 渐进渲染流程，是学习“透明材质为什么需要按波长追踪”的重点案例。

## 可复用技巧

- 光谱渲染可先按波长追踪标量能量，再通过 CIE observer 转回 XYZ/sRGB。
- 交互相机和累积计数适合放到独立 Buffer，渲染 pass 只读取状态。
- 玻璃色散可以用波长相关折射率方程驱动，而不是固定 IOR。

## 局限

- 收敛慢，本地短时间截图噪声较重，适合作为算法研究而不是即时预览素材。
- 代码体量大且宏分支多，学习时需要先分清 Common、状态、追踪和显示四层职责。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P1 来自 spectral path tracing、交互相机、multi-pass feedback 和 preview-capability-gap；需要把色彩科学、介质模型和累积分层说清楚。
- Pass / 状态结构：Image 读取 Buffer B 的累积图；Buffer A 读取 keyboard 和自身状态 buffer，保存飞行相机、鼠标状态、stationary 标记和 path count。Common 保存 CIE 1931 380-780nm 表、XYZ/sRGB 转换、Rec709/Rec2020/P3 色度、色适应和黑体函数。Buffer B 读取纹理、cubemap、状态 buffer 和自身历史帧。
- 核心算法：源码默认 `SPECTRAL=1`，每条路径随机采样一个波长，把标量能量经 `WavelengthToXYZLinear`/sRGB 转为显示颜色。`Scene_GetMedium()` 对 wine/glass 使用 Cauchy 与 Sellmeier 方程得到波长相关 IOR，并叠加吸收、散射和透明介质状态；`TraceScene()` 最多 10 次 bounce，处理 Fresnel、GGX、反射、折射、漫反射、环境和体积散射寿命。
- 资源判断：没有模型、视频、声音、volume 或 musicstream；依赖 cubemap、纹理、keyboard 和反馈 buffer。它是算法/色彩科学样本，不是媒体资源驱动样本。
- 当前预览问题：静态截图噪声来自短时间 Monte Carlo 收敛不足；交互相机和累积 path count 无法在单张预览里完整体现。
- 知识库用途：适合作为“光谱渲染入门到 GLSL 实现”“玻璃/酒液色散介质”“CIE/XYZ/sRGB 转换表”“路径追踪状态 buffer”的重点案例。

## 质量审计记录

审计日期：2026-07-08

主分类应偏向“材质与物体 / 玻璃_水晶_宝石”，因为画面主体是透明球、酒液、折射和色散材质。场景有地面和环境反射，但它不是建筑/室内空间展示；多彩颗粒也不是 procedural noise，而是路径追踪采样噪声。

技术标签保留“路径追踪”“PBR_BRDF / GGX”“反射_折射_Fresnel”“体积渲染/介质散射”“Cubemap”“纹理采样”“键盘交互”“多 Pass 管线”。这里的体积相关来自 `Scene_GetMedium()` 的吸收、散射和介质寿命，而不是云层或雾景主题；它没有模型、视频、音乐或 Shadertoy volume 资源。

教学定位：它适合放在“光谱路径追踪 / 透明介质 / 色彩科学”链路。学习时先看 Common 里的 CIE 与色域转换，再看 Buffer A 的状态 buffer，最后读 Buffer B 中 `SPECTRAL=1`、`Scene_GetMedium()`、`TraceScene()` 和累积逻辑。
