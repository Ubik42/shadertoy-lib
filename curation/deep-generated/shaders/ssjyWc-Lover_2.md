# Lover 2

```yaml
id: ssjyWc
name: Lover 2
author: FabriceNeyret2
source_url: https://www.shadertoy.com/view/ssjyWc
local_folder: assets/love-top-1000/000513-ssjyWc-Lover_2
render_sample: artifacts/render-samples/ssjyWc-Lover_2.png
deep_status: reviewed_visual_and_code_generative_line_feedback
```

## 视觉判断

本地截图可信。画面是黑底白线的一笔画/绳线图，线条绕成一个接近心形的复杂轮廓并向右拖出长线。它不是普通矢量曲线，而是多 buffer 粒子/曲线松弛的结果。

## 代码理解

Common 定义 texture 访问宏 `A/B/C/D`、高斯核 `G1/G2`、`heart` 目标函数、噪声和梯度。Buffer A 存储粒子/曲线点位置，空格键或首帧初始化；它根据邻居、噪声梯度和目标心形场调整点位。Buffer B 计算每个屏幕点附近最近的曲线段/粒子索引，并把 `heart(U)` 压入 w 通道；Buffer C/D 对 B 的结果做横向/纵向扩散和混合。Image 最终只显示 `B(U).z` 的白线强度。

它的核心是把一组点松弛成连续曲线，再用距离场/最近点查询把曲线渲成线稿。

## 重写简介

一个多 buffer 的生成式一笔画曲线 shader。它用反馈 buffer 保存大量点的位置，在心形目标场、噪声梯度和邻居约束下迭代松弛，再通过最近点/距离扩散把轨迹渲成黑底白线。适合学习反馈式曲线生成、粒子链约束和程序线稿动画。

## 可复用技巧

- 曲线可以由点列反馈迭代生成，而不是直接写解析曲线。
- 最近点 buffer 能把粒子链转成连续线宽。
- 空格键 reset 对实验型反馈 shader 很重要。
- 目标函数如 `heart` 可以作为曲线收敛的隐式吸引场。

## 局限

- 自动截图只捕捉某个迭代状态，最终形态会随时间变化。
- 多 buffer 反馈和键盘 reset 使复现比单 pass 复杂。
- 线条可能交叉，作者描述里也提到仍有 crossings。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、interaction-audit、多 buffer feedback、keyboard reset 和生成式曲线/粒子链主题；需要说明它不是静态线稿，而是状态系统。
- Pass / 状态结构：Common 定义 `A/B/C/D` buffer 采样、`G1/G2` 高斯核、`heart` 隐式目标、noise 和 `grad`。Buffer A 保存点列位置，首帧或空格键 `keyClick(32)` reset，然后用邻居约束、目标场和 D buffer 反馈更新点位；Buffer B 搜索附近最近点/线段，把 heart 场压进 w；Buffer C/D 做横向与纵向扩散混合；Image 只显示 `B(U).z`，把状态场转成黑底白线。
- 资源判断：没有模型、贴图或外部音频；核心依赖是多帧 feedback 和 keyboard 输入。没有按空格时也会在首帧初始化，但交互 reset 是分析复现的重要能力。
- 当前预览问题：静帧可信但只代表某个迭代状态；需要 settle 帧数和 reset 时刻记录，否则不同运行会有形态差异。
- 后续排查动作：导出 reset 后 1/60/300 帧演化序列；知识库拆“feedback point-chain relaxation”“nearest-point buffer line rendering”“keyboard reset for generative state shaders”三个条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“生成式点链反馈 / 曲线松弛 / 最近点线稿渲染 / 键盘 reset”。它不是流体材质案例；多 buffer 的价值在于把一组点持续迭代成一笔画结构，再把点链投影为线宽和亮度场。
- 源码证据：Buffer A 在首帧或 `keyClick(32)` 时重置点列，随后读取相邻 A texel、D buffer 和 `heart`/noise 梯度更新位置；这说明视觉主体来自状态迭代，而不是一次性解析曲线。Buffer B 在局部窗口里搜索最近点和线段，把距离信息写成可显示的线稿场。
- 扩散链路：Buffer C/D 用 `G1` 做横向与纵向扩散混合，让离散点链转成连续、柔和的白线。Image pass 只取 `B(U).z`，最终黑底白线来自中间 buffer 的状态场。
- 预览状态：本地 render sample 与缩略图一致，能代表作品；但不同 settle 帧数会改变曲线纠缠程度，教学截图最好记录 reset 后帧号。
- 教学拆法：先看 Buffer A 的点列如何从随机/目标场收敛，再看 Buffer B 的最近线段查询，最后看 C/D 如何把离散距离场变成屏幕上的一笔画。
