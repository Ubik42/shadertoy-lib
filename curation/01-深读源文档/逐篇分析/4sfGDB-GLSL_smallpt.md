# GLSL smallpt

```yaml
id: 4sfGDB
name: GLSL smallpt
author: Zavie
source_url: https://www.shadertoy.com/view/4sfGDB
local_folder: assets/love-top-1000/000184-4sfGDB-GLSL_smallpt
render_sample: artifacts/render-samples/4sfGDB-GLSL_smallpt.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

## 视觉理解

截图是 Cornell box path tracing 场景：红色左墙、蓝色右墙、白色顶灯，地面上有一个镜面/玻璃小球和一个较大的半透明球。画面有明显 Monte Carlo 噪声，但全局光、彩色墙面反弹和焦散/反射已经可见。

左下角显示 `image:buffer, buffer:buffer`，说明它用自反馈 buffer 做跨帧累积。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 负责路径追踪和累积，Image pass 只做 gamma 输出。`initSpheres` 用 9 个大/小 sphere 构造 smallpt 经典 Cornell box：超大球模拟墙面、两个物体球和顶光。`intersect` 做解析球求交。

`radiance` 是核心路径追踪循环，支持 `DIFF`、`SPEC`、`REFR` 三种材质：漫反射用随机半球 `jitter`，镜面用 reflect，折射用 Fresnel/Russian roulette 分支。Buffer A 每帧读取上一帧颜色和样本数 `accum.a`，把新样本平均进去。Image pass 对 buffer 结果做 clamp 和 `pow(1/2.2)`。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：相机射线与解析几何求交、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个 GLSL 版 smallpt path tracer。它用解析 sphere 场景构造 Cornell box，在 buffer 中进行多材质路径追踪并跨帧累积样本，Image pass 只负责 gamma 校正显示。

学习要点：
- 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。
- 自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。
- path tracer 文档要明确材质分支：diffuse、specular、refractive。
- 解析求交场景适合教学全局光，比 SDF raymarch 更直观。

练习方向：
- 第一阶段用 9 个 sphere 复刻 Cornell box。先只显示墙体、镜面球、折射球和顶灯的 id 色、法线与命中深度，理解“用超大球模拟平面”的 smallpt 结构如何让场景只需要一种解析求交函数。
- 第二阶段按顺序实现 `radiance()` 的材质分支。每次只打开 `DIFF`、`SPEC` 或 `REFR` 一种材质，显示当前 bounce 的 ray direction、throughput mask、累计 radiance 和命中材质，观察路径状态机如何工作。
- 第三阶段给 diffuse 分支加入余弦半球采样和顶灯 next event prediction。比较只靠随机反弹、直接采样顶灯、二者混合三种版本的噪声、能量偏差和收敛速度，记录源码中已知能量问题的影响。
- 第四阶段实现 progressive accumulation。Buffer A 的 alpha 保存累计样本数，RGB 保存累计均值；分别观察 1、16、64、256、1024 帧时 Cornell box 彩色反弹、镜面反射和玻璃焦散近似如何收敛。
- 第五阶段测试路径控制参数。调整 `SAMPLES`、最大路径深度、Fresnel 概率、Russian roulette 和是否重置累积，记录玻璃球、镜面球、漫反射墙面和顶灯周围噪声变化。
- 最后把它和 MIS Cornell/path tracing 样本对照：smallpt 更适合学路径状态、材质分支和跨帧累积；MIS 样本更适合学直接光采样权重。不要用单帧截图评价最终质量。
- 增加 smallpt scene inspector。9 个 sphere 的位置、半径、材质、是否为墙面/物体/灯和解析相交结果逐项显示。
- 做 radiance path debugger。每个 bounce 的命中物体、材质分支 DIFF/SPEC/REFR、ray direction、throughput mask、emission/direct light 和累计 radiance 记录成表。
- 建 progressive accumulation 面板。上一帧 RGB/alpha 样本数、新样本、累计均值、resize/reset 风险和 1/16/64/256/1024 帧收敛队列并排显示。
- 做材质分支对照。只漫反射、只镜面、只折射、三者混合、带/不带 next event prediction 的噪声和能量差异并排。
- 前端展示建议：提供 Cornell sphere scene map、path-bounce table、feedback-accumulation timeline、material-branch toggles、sample-count scrubber 和“渐进式 path tracer 单帧噪声正常”提示。

## 其他信息

### 可复用技巧

- 用大球模拟平面是 smallpt 经典技巧，能用统一 sphere intersection 表达 Cornell box。
- 自反馈 buffer 的 alpha 可保存累计样本数，RGB 保存累计均值。
- path tracer 文档要明确材质分支：diffuse、specular、refractive。
- 解析求交场景适合教学全局光，比 SDF raymarch 更直观。

### 局限

- 需要多帧收敛，自动截图仍有明显噪声。
- 原注释说明不支持 resize，累积 buffer 尺寸变化会破坏结果。
- 只支持固定球场景，不是通用 mesh/path tracing 管线。

### 二次复查记录

这篇适合放在“渐进式 path tracing / smallpt 移植”的基础章节。它的价值不在画面干净，而在把经典 smallpt 的核心结构搬到 GLSL：球体解析求交、Cornell box、大球模拟墙面、漫反射/镜面/折射三种材质、随机路径和 feedback buffer 跨帧累积。

场景由 9 个 sphere 构成。前 6 个半径 `1e5` 的巨大球模拟左右墙、前后墙、地面和天花板；第 6 个小球是镜面， 第 7 个小球是折射玻璃，第 8 个大球/光源提供顶灯。用球模拟平面让 `intersect()` 只需要一种解析求交函数，这正是 smallpt 适合教学的原因：几何系统极简，注意力集中在路径采样。

`radiance()` 是路径循环。每次命中后根据材质分三支：`DIFF` 用余弦半球随机方向，并可选 next event prediction 直接采样顶灯球体；`SPEC` 只做完美反射；`REFR` 计算折射方向、Fresnel 反射概率和 Russian roulette，在反射与折射之间随机选择。`mask` 保存路径 throughput，`acc` 累积发光和直接采样贡献。

Buffer A 负责 progressive accumulation。每帧每像素跑 `SAMPLES=4` 条路径，从 iChannel0 读取上一帧累计均值和样本数 `accum.a`，再用 `(accum.rgb * accum.a + color) / samples` 更新平均值。Image pass 只把 buffer 结果 clamp 后做 `pow(1/2.2)` 显示。这个结构能解释为什么截图有噪声：它依赖时间收敛，单帧或少帧预览不会干净。

手册中可把它和 `Path tracing cornellbox with MIS` 对照：`smallpt` 用 feedback buffer 累积、多材质和折射，适合讲路径状态；`MIS Cornell` 单 pass、无累积、材质简单，但重点讲面积光直接采样和 MIS 权重。二者合起来能构成“从最小 path tracer 到降噪采样策略”的学习路线。

### 质量审计记录

审计结论：这篇应归入 progressive path tracing / smallpt GLSL port / feedback accumulation。它是学习路径追踪状态机的基础案例，不是通用 mesh renderer 或稳定降噪成品。

教学手册中建议按 smallpt 主循环讲：`initSpheres` 用 9 个球构造 Cornell box，其中 6 个超大球模拟墙面，两个物体球分别为镜面和折射，顶灯也是球；`radiance` 循环保存 `mask` throughput 和 `acc` radiance，材质分为 `DIFF/SPEC/REFR` 三支。漫反射用随机半球并可启用 next event prediction 直接采样顶灯；镜面只反射；折射使用 Fresnel 概率在反射和透射之间随机选择。Buffer A 读取上一帧 `accum.a` 作为样本数，把新样本并入累计均值。

质量边界：源码未见明确许可证，且注释说明基于 Kevin Beason smallpt 与 David Cline slides。作者还标注 next event estimation 有已知能量问题，Russian roulette 和 tent filter 未实现，resize 不会重置累积。知识库应把噪声和多帧收敛作为核心现象，而不是要求单帧截图干净。
