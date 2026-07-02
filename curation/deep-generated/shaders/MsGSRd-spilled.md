# spilled

```yaml
id: MsGSRd
name: spilled
author: flockaroo
source_url: https://www.shadertoy.com/view/MsGSRd
local_folder: assets/love-top-1000/000623-MsGSRd-spilled
render_sample: artifacts/render-samples/MsGSRd-spilled.png
deep_status: reviewed_code_render_inconclusive
```

## 视觉判断

本地截图不可信，目前几乎是纯深蓝色。源码说明它是单 pass CFD 的快速版，带 shading，并且需要通过初始纹理/键盘 `i` 重新初始化；我们的自动预览没有正确跑出它应有的反馈状态。文档结论主要基于源码。

## 代码理解

它由 Buffer A 和 Image 组成。Buffer A 保存流体状态，Image 负责把状态转成带法线感的颜色。

Buffer A 的核心是 `getRot`：在当前点周围按多个旋转方向采样邻域，估计局部旋度。`RotNum` 默认 5，注释明确提示可调这个数量来改变旋转计算精度。主循环对不同尺度 `b` 做多次旋转采样，把局部旋度转换成速度 `v`，再用这个速度回采上一帧，实现纯旋转的 self-advection。随机性来自 `randS`，并且每帧变化，作者用它避免 texture caching 造成的固定采样问题。

初始化逻辑很重要：`if(iFrame<=4 || KEY_I>0.5)` 时会从输入纹理重置状态。因此如果预览器没有正确提供初始纹理、键盘通道或反馈尺寸，画面就很容易停在无内容状态。

Image pass 用 `getVal` 读取 Buffer A 的标量值，再用 `getGrad` 做屏幕梯度，构造一个伪法线 `vec3(grad,150)`，最后把它当作高度场进行简单光照。

## 重写简介

一个快速反馈式流体 shader。它不求解完整 Navier-Stokes，而是通过多尺度局部旋度估计和随机采样做自旋转 advection，产生类似墨水/液体泼洒的湍流纹理；最终 Image pass 把标量场梯度当作法线做凹凸着色。适合研究轻量 CFD 近似、旋度驱动流动和反馈初始化问题。

## 可复用技巧

- 只保留旋转/旋度部分，可以用较少状态做出流体感。
- 每帧随机采样能减少固定采样伪影。
- 用标量场梯度生成法线，是给 2D 模拟加材质感的便宜办法。
- 初始化/重置逻辑要单独记录，否则自动渲染很容易截到空状态。

## 局限

- 当前本地截图失败，需要改进反馈初始化和键盘通道模拟后复测。
- 它是视觉 CFD 近似，不保证质量守恒或物理准确。
- 对分辨率、反馈历史和随机采样都敏感。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：Top 200 复查候选；`deep_status=reviewed_code_render_inconclusive`；依赖反馈 buffer、键盘 `i` 重置和初始纹理，默认批量截图容易截到无效深蓝状态。
- Pass / 状态结构：Buffer A 保存流体标量/速度反馈，`getRot` 按 `RotNum=5` 的多方向采样估计局部旋度并 self-advection；Image 读取 Buffer A，`getGrad` 把标量梯度转成伪法线并叠加高光。
- 资源判断：没有外部模型资源；输入纹理只是初始化和随机采样辅助，核心效果来自反馈模拟。
- 当前预览问题：如果没有按 `iFrame<=4` 或 `KEY_I` 正确初始化，Buffer A 会从空反馈开始，Image pass 只能显示接近纯色的高度场。
- 后续排查动作：增加固定初始化帧和键盘通道模拟，保存第 5/30/120 帧演化结果；拆出“旋度驱动 self-advection”和“标量场法线着色”两个学习片段。
