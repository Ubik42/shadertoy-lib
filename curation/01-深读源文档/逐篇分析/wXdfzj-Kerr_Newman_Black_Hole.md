# Kerr Newman Black Hole

```yaml
id: wXdfzj
name: Kerr Newman Black Hole
author: baopinsui
source_url: https://www.shadertoy.com/view/wXdfzj
local_folder: assets/love-top-1000/000240-wXdfzj-Kerr_Newman_Black_Hole
render_sample: artifacts/render-samples/wXdfzj-Kerr_Newman_Black_Hole.png
deep_status: reviewed_visual_and_code
```

## 简介

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

## 视觉理解

截图是一个高质量黑洞吸积盘场景：明亮蓝白吸积盘被引力透镜拉成上下弯曲结构，中心有黑洞阴影，周围有星空、橙色粒子轨迹和右上角的小型控制/状态面板。它比普通“黑洞外观”shader 复杂得多。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是核心，接近 1800 行。它声明自己是 Kerr-Newman 时空实时广义相对论渲染器，参数包含自旋、电荷、吸积盘内外半径、厚度、吸积率、红化、饱和度、喷流和相机速度等。几何部分实现 Kerr-Schild 半径、ZAMO 角速度、指标升降、初始动量和解析导数。

光线不是欧式直线 raymarch，而是在 `TraceRay` 中用 `StepGeodesicRK4_Optimized` 对测地线做 RK4 积分，并在接近事件视界/内视界、径向转折、远边界时处理终止和宇宙符号切换。沿途如果穿过吸积盘区域，`DiskColor` 会按盘厚度、Kepler 角速度、噪声扰动、黑体温度、Doppler/引力红移和光子环 boost 累积颜色与透明度；还可加入喷流、网格和背景采样。

Buffer B 一方面保存相机/键盘状态，另一方面沿用 Sonic Ether 的 bloom/mipmap 逻辑；Buffer C/D 做水平和垂直高斯模糊；Image pass 把 Buffer A 的 HDR 结果和多层 bloom 重建到最终画面。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个以 Kerr-Newman 时空为核心的实时黑洞渲染器。它用 RK4 积分追踪弯曲时空中的光线，结合吸积盘体积采样、Kepler 运动、温度颜色、Doppler/引力红移、光子环增强、星空背景和 HDR bloom，生成接近物理解释的旋转带电黑洞画面。

学习要点：
- 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。
- 对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。
- 吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。
- 右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。
- 这里的 ray 不是欧式空间直线，核心学习对象是 Kerr-Newman 时空里的测地线 RK4 积分。
- HDR bloom 不是附属小效果：吸积盘、光子环和高能喷流都需要后期链路才能形成截图里的强烈能量感。

练习方向：
- 第一阶段画 pass 架构。明确 Buffer A 测地线渲染、Buffer B 状态和 bloom 预处理、Buffer C/D blur、Image 合成，并标出键盘状态和历史 buffer 的读写关系。
- 第二阶段做 toy geodesic。单独实现一个二维弯曲射线或简化引力场调试图，显示积分步、终止条件、异常保护和路径弯曲。
- 第三阶段审计 RK4 状态。输出当前半径、步长、速度分量、积分错误保护和终止原因，先理解积分路径，而不是直接追最终黑洞画面。
- 第四阶段只渲染吸积盘基线。显示吸积盘密度、温度颜色和路径穿过盘面的采样次数，不加 Doppler、红移或光子环 boost。
- 第五阶段逐项加入物理增强。依次加入 Doppler、引力红移、光子环 boost、喷流和噪声扰动，记录每一步对黑洞边缘、盘面亮度和能量感的影响。
- 第六阶段复刻参数面板。显示自旋、电荷、盘半径、模式状态和当前积分异常数，把右上角 UI 当作高阶 shader 的教学调参工具。
- 第七阶段单独复现 HDR bloom。比较无 bloom、单层 blur、Buffer B/C/D 多级 blur 对吸积盘、光子环和喷流亮度的贡献。
- 第八阶段写 capstone 边界。它是 Kerr-Newman 测地线、吸积盘和 HDR 后期的高阶参考；本地默认截图不覆盖所有模式，Sonic Ether bloom 来源需要单独追溯授权。
- 增加测地线积分仪表盘。显示当前位置、四动量/速度分量、RK4 子步、步长、半径、终止原因和异常保护，帮助读者把黑洞图像和数值路径联系起来。
- 做吸积盘物理分层。盘密度、温度颜色、Kepler 速度、Doppler、引力红移、光子环 boost、喷流分别开关输出，区分物理/视觉增强。
- 建参数状态面板复刻。自旋、电荷、盘半径、相机速度、宇宙符号、白洞/裸奇点/网格模式都显示成前端可读状态。
- 做 bloom 来源追踪。Buffer A HDR、Buffer B mip/bloom、C/D blur、Image 合成逐层截图，并标记 Sonic Ether 后处理来源需追溯。
- 前端展示建议：提供 geodesic path debugger、disk layer toggles、parameter state UI、mode screenshot queue、bloom pipeline 和 capstone/reference 提示。

## 其他信息

### 可复用技巧

- 高复杂物理 shader 应把“核心渲染、相机状态、blur/bloom、最终合成”分成多个 pass。
- 对测地线积分这类过程，必须记录状态、终止条件和异常保护，否则很难调试。
- 吸积盘不是一张贴图，而是沿光线路径体积采样噪声、温度和红移。
- 右上角状态面板说明它也承担教学/调参工具功能，不只是静态作品。

### 局限

- 这是超复杂物理/数值 shader，后续值得单独写一篇“黑洞渲染管线”长文，不适合只抽成简单技巧。
- Buffer B/C/D 和 Image 注释说明改编自 Sonic Ether 的 `Gargantua With HDR Bloom`，复用需要追溯其授权。
- 本地截图能验证视觉输出，但没有验证所有键盘控制、白洞/裸奇点/网格等模式。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把 GR 核心、交互状态和 bloom 后处理链路分开归档。
- Pass / 状态结构：Buffer A 是核心 Kerr-Newman 测地线渲染，读取 keyboard/相机状态/历史 buffer；Buffer B 读取 keyboard 与 Buffer A/B，保存相机向量、位置、时间等状态，同时执行 Sonic Ether 风格 mip/bloom 预处理；Buffer C/D 做水平/垂直高斯模糊；Image 重建 HDR bloom 并合成最终画面。
- 核心算法：Buffer A 实现 Kerr-Schild 半径、Kerr geometry scalar/gradient、指标升降、`StepGeodesicRK4_Optimized()` 测地线 RK4 积分和 `TraceRay()` 终止/宇宙符号切换。`DiskColor()` 沿光线路径采样吸积盘，结合 Kepler 角速度、黑体温度、Doppler/引力红移、光子环 boost、喷流和噪声扰动累积颜色。
- 资源判断：没有模型、贴图、视频、musicstream、sound 或 volume；复杂度来自纯 GLSL 数值物理和多 buffer 状态。后处理代码有 Sonic Ether 来源，需要追溯授权。
- 预览边界：默认截图只覆盖一个参数状态；键盘参数调整、白洞/裸奇点/网格/喷流等模式未被自动验证。它需要单独长文和多状态截图。
- 知识库用途：适合作为“Kerr-Newman spacetime renderer”“geodesic RK4 in GLSL”“relativistic accretion disk shading”“HDR bloom pipeline with state buffer”的高阶物理渲染案例。

### 质量审计记录

审计结论：这篇应作为独立高阶物理渲染长文，而不是普通 black-hole shader。它的核心是 Kerr-Newman 时空中的光线测地线积分、吸积盘体积采样、相机状态缓存和 HDR bloom 后处理链路，复杂度已经超过一般 Shadertoy 技法条目。

教学手册中建议拆成四章：Buffer A 讲 Kerr-Schild 半径、指标升降、`StepGeodesicRK4_Optimized` 与 `TraceRay` 的终止条件；`DiskColor` 讲吸积盘厚度、Kepler 运动、黑体温度、Doppler/引力红移和光子环增强；Buffer B 讲键盘/鼠标相机状态如何写入纹理底行；Buffer C/D/Image 讲高斯模糊、mip/bloom 和最终合成。右上角拓扑/状态面板也应作为教学调参 UI 记录。

质量边界：本地截图只验证了默认状态，没有覆盖键盘移动、白洞/裸奇点、喷流、网格和不同参数组合；后处理代码还带 Sonic Ether bloom 来源，复用前要追溯授权。学习书中应把它标为 capstone/reference，不要把它压缩成“一页黑洞效果教程”。
