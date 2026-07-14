# Displacement with Dispersion

```yaml
id: 4ldGDB
name: Displacement with Dispersion
author: cornusammonis
source_url: https://www.shadertoy.com/view/4ldGDB
local_folder: assets/love-top-1000/000252-4ldGDB-Displacement_with_Dispersion
render_sample: artifacts/render-samples/4ldGDB-Displacement_with_Dispersion.png
deep_status: reviewed_visual_and_code
```

## 简介

一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。

## 视觉理解

截图是一片强烈的液态彩虹扭曲：颜色像被玻璃、水波或显微镜流体折射过，红绿蓝通道彼此拉开，形成明显的色散和流动纹理。画面更像动态介质的结果，而不是静态滤镜。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 和 Buffer B 都在生成随时间演化的向量/状态场。Buffer A 中有非线性函数、Gaussian 邻域、对角方向采样和 advection，像一个会断裂、聚合的动力系统；Buffer B 再做类似流体的反馈推进。鼠标可以向系统注入扰动。

Image pass 读取这些 buffer 得到位移方向和局部导数，再做色散采样。`sampleWeights(wl)` 给不同波长分配 RGB 权重，`sampleDisp` 沿位移方向做 64 次带波长偏移的采样并加权合成，于是红绿蓝分量不会落在同一点，产生玻璃折射/色散感。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。

学习说明：

一个由反馈动力系统驱动的色散位移 shader。它先在 buffer 中生成流动向量场，再在最终 pass 里沿位移方向进行多波长采样，把图像扭成带红绿蓝分离的液态玻璃效果。

学习要点：
- 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。
- 用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。
- 鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。
- 局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。

练习方向：
- 第一阶段只看反馈状态，不看最终图片。把 Buffer A/B 的位移向量场用 HSV 或红绿通道编码方向与强度，连续观察 reset 后 1、5、20、60 秒的变化，确认它是历史帧驱动的动态介质，而不是静态噪声贴图。
- 第二阶段关闭色散采样，只用位移场对输入图像做一次 UV 偏移。这个版本应建立“动态折射介质”的基线：图像会被流场扭曲，但没有明显 RGB 分离。记录 reset 后重新形成复杂结构所需的时间。
- 第三阶段实现 `sampleWeights(wl)` 和多波长采样。分别测试 8、16、32、64 次 wavelength，观察 RGB 分离、彩边强度、采样噪声、边缘糊化和成本变化。要把“波长偏移导致色散”和“普通图像偏移导致扭曲”分开写。
- 第四阶段练习交互注入。用鼠标向 Buffer A 或状态场注入扰动，再对比只在 Image pass 临时改 UV 的版本；前者会进入反馈系统并持续演化，后者只是当前帧滤镜。这个差别是液态玻璃效果是否有生命感的关键。
- 第五阶段可视化局部导数：curl、divergence、laplacian、梯度方向或邻域能量。把这些调试图和最终折射方向对照，解释为什么位移不是简单平移纹理，而像带有旋涡、张力和破碎边缘的动态介质。
- 最后按三层组织学习页：反馈位移场、单次折射偏移、多波长色散。静态截图只能代表某个历史状态，前端或文档最好配短录屏、reset 按钮说明和鼠标绘制示例。
- 增加反馈状态检查器。Buffer A、Buffer B 分别显示 raw RGBA、向量方向、强度、curl/divergence 和 reset 后帧数，帮助读者确认历史状态是否稳定。
- 做色散采样路径视图。对选中像素画出 64 个 wavelength sample 的 UV 偏移、RGB 权重和累计颜色，说明彩边来自多波长积分而不是简单 RGB 偏移。
- 建单层/多层对照。原图、单次位移、8 次色散、32 次色散、64 次色散、关闭局部导数六版并排，展示成本与视觉收益。
- 做交互注入 replay。鼠标笔刷、space reset、自动扰动三种输入记录短序列，标明扰动进入 feedback 后如何逐帧扩散。
- 前端展示建议：提供 displacement-field inspector、wavelength sampling diagram、dispersion quality slider、mouse-injection replay、history-state badge 和“动态介质非静态滤镜”提示。

## 其他信息

### 可复用技巧

- 把“生成位移场”和“用位移场做折射/色散”拆成不同 pass，能获得更复杂的时间演化。
- 用多次采样模拟不同波长偏移，是做 chromatic dispersion 的直接办法。
- 鼠标向反馈系统注入扰动，比单纯修改最终图像更有生命感。
- 局部导数可用来决定采样方向和法线感，使位移不只是平移纹理。

### 局限

- 多 buffer 反馈和 64 次色散采样成本都不低。
- 效果依赖历史帧，截图只能代表某一时刻的系统状态。
- 这种算法更像动态滤镜/介质，不直接生成具名物体。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把动力系统、位移场和 chromatic dispersion 采样分层记录。
- Pass / 状态结构：Buffer A 读取初始化 texture、keyboard 和自身历史，生成基础动态状态场；Buffer B 读取 Buffer A 并做 reverse advection/邻域推进；Image 读取原始图片和 Buffer A 位移场，输出色散位移图。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A/B 使用 3x3 邻域、反向平流、Gaussian/邻域混合和 mouse/space reset 生成会持续演化的向量/状态场。Image 中 `sampleWeights(wl)` 分配波长到 RGB 权重，`sampleDisp()` 沿归一化位移方向采样 64 次，不同 `wl` 使用不同偏移，因此产生红绿蓝分离的色散。
- 资源判断：外部图片是被扭曲的素材，初始化 texture 是状态种子；核心是反馈位移场和最终多波长采样。
- 预览边界：静态截图只代表某个历史状态，无法展示鼠标绘制扰动、reset 后演化和色散强度随时间变化。
- 知识库用途：适合作为“feedback displacement field”“chromatic dispersion postprocess”“multi-pass image warp”“鼠标注入动态介质”的案例。

### 质量审计记录

审计结论：这篇应归入反馈位移场 + chromatic dispersion 后处理。截图像液态玻璃或彩虹流体，但它不是直接绘制彩色纹理，而是先用多 buffer 动力系统生成位移向量场，再对输入图像做多波长偏移采样。

教学手册中建议按 pass 拆解：Buffer A 是 fracturing dynamical system，用非线性、Gaussian 邻域、反向 advection 和鼠标注入生成基础状态；Buffer B 是 fluid-like feedback，用 curl、divergence、laplacian 和 reverse advection 推进位移场；Image pass 用 `sampleWeights(wl)` 给不同波长分配 RGB 权重，`sampleDisp` 循环 64 次沿位移方向采样，让红绿蓝落在不同位置。这个结构适合解释“动态介质”和“最终折射/色散”应分层设计。

质量边界：它依赖历史帧、texture、keyboard reset 和 mouse paint，静态截图只能表达某一时刻。源码中未看到清晰许可证字段，公开复用应回原页确认；教学上可提炼为可重写的系统架构，而不是直接复制源码。
