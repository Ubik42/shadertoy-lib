# Twisted Columns

```yaml
id: Xl2GRc
name: Twisted Columns
author: iq
source_url: https://www.shadertoy.com/view/Xl2GRc
local_folder: assets/love-top-1000/000195-Xl2GRc-Twisted_Columns
render_sample: artifacts/render-samples/Xl2GRc-Twisted_Columns.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

## 视觉理解

截图是强烈的二维扭曲图案：多条彩色纹理带围绕中心旋转，像被拧成漩涡的柱阵或复古 tunnel 效果。黑色分隔线和重复小纹理让它有 90 年代 demo effect 的味道，而不是三维真实柱子。

## 代码理解与教学拆解

### 当前代码阅读

代码只有一个 image pass，核心函数 `segment` 把屏幕空间拆成多段柱状/环状区域，然后对采样坐标做旋转、扭曲、抗锯齿和 motion blur。原描述提到基于 Ring Twister，且可以取消注释看 columns，说明它本质是 2D texture coordinate warp。

这个 shader 的价值在于“低成本复古扭曲”：用少量几何分段和纹理采样就能得到厚重的旋涡柱面，不需要 raymarch 或真实圆柱建模。

### 教学拆解建议

- 标签建议：复古 demo、twister、极坐标纹理扭曲、segment alpha、motion blur、纹理滤波。
- 教学中应明确：视觉“柱体”来自屏幕空间分段，不是真实 3D 圆柱。
- 可与 tunnel、log-polar Truchet、Pretty Hip 一起放在 2D 坐标变换路径。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 2，定位：案例样本。

学习说明：

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

学习要点：
- 这条是复古 2D 坐标扭曲/twister 案例，不是真实 3D 柱体或 raymarch 场景。
- 屏幕坐标先转为极坐标 `st=(length, atan)`，半径分环后再按 segment 采样纹理。
- `segment` 根据边界 `x0/x1` 计算局部 `u`、边缘 alpha、网格纹理和颜色扰动，模拟可见柱面片段。
- 每个半径环用多组正弦边界拼出扭曲 segment，形成 ring twister/tunnel 的 90 年代 demo 感。
- `numSamples=6` 在当前帧内做时间子采样，得到 motion blur，而不是读取历史帧。

练习方向：
- 第一阶段把屏幕坐标转成极坐标 tunnel。输出 `length`、`atan` 和组合后的 `uv` 调试图，再把一张高频网格纹理贴上去，观察从屏幕平面到环形/隧道坐标的变形。这里要明确：视觉上的“柱体”先来自 2D 坐标重映射，不是真实三维圆柱求交。
- 第二阶段实现单个 `segment(x0,x1)`。给它输入两个角向边界，输出边缘 alpha、局部 `u`、segment id、采样纹理色和边缘宽度调试色。要专门检查边界抗锯齿，否则后续多个 segment 叠加会产生锯齿和闪烁。
- 第三阶段用 3 到 5 条随时间变化的正弦边界拼出一圈 twisted columns。先固定半径环，再增加多层环；随后给每层加入不同相位、颜色扰动、宽度变化和纹理偏移，观察 90 年代 demo 风格的 ring twister 如何从少量数学边界生长出来。
- 第四阶段练习帧内时间子采样。把 `numSamples` 从 1、3、6、12 逐级调整，在高速扭曲时比较清晰度、拖影、闪烁和成本。这里要记录它和后处理 blur 的区别：时间采样会在多个时间点重新计算扭曲形状，而不是对已经成像的结果做空间平均。
- 第五阶段替换输入纹理。分别使用方向性强的线条、棋盘格、噪声、低频图案和纯色，观察纹理频率与方向性如何影响“柱面片段”的可读性。复古 twister 对纹理非常敏感，纹理太弱会失去空间感，太密会产生闪烁。
- 最后把它归档为 2D 极坐标分段扭曲、segment alpha 和 temporal supersampling 的案例。它适合做复古 demo effect、音乐视觉背景和坐标变换练习，不适合作为真实 3D 柱阵、SDF 隧道或物理运动模糊案例。
- 增加 polar-coordinate inspector。显示屏幕 uv、`length`、`atan`、半径环 id、角向纹理坐标和最终采样 uv，解释柱阵来自坐标重映射。
- 做 segment 边界 stepper。每个 `sin(a+phase)` 边界、`x0/x1` 区间、局部 `u`、edge alpha、网格纹理和颜色扰动逐层显示。
- 建 temporal supersampling 面板。1/3/6/12 次帧内采样对比拖影、闪烁、纹理清晰度和成本，区分时间重算与后处理 blur。
- 做输入纹理敏感性矩阵。方向线条、棋盘格、噪声、低频图案、纯色五种输入展示 twister 空间读感差异。
- 前端展示建议：提供 polar-remap viewer、segment-boundary stepper、temporal-sample slider、texture-sensitivity grid、retro-effect badge 和“2D 坐标扭曲非真实柱体”提示。

## 其他信息

### 可复用技巧

- 屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。
- 对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。
- 抗锯齿和 motion blur 能让简单 2D trick 看起来更高级。
- 纹理图案的方向性会显著增强扭转感。

### 局限

- 效果强依赖输入纹理，换图后风格会明显变化。
- 不是物理柱体，无法提供真实遮挡或空间导航。
- 视觉目标很单一，更适合作为 postprocess/retro trick 模块。

### 二次复查记录

这条应归到“复古 2D 坐标扭曲 / twister tunnel”章节。源码注释说明它基于 Flyguy 的 Ring Twister，重点是把 90 年代 demo effect 做成抗锯齿、高分辨率、带 motion blur 的版本。它不是 3D 柱子 raymarch，而是在屏幕极坐标中按半径分段，逐段绘制可见的纹理 segment。

`segment` 是核心函数：给定 `x0/x1` 两个边界，把当前片段内的 `u` 映射到纹理横坐标，把 `v` 与 segment id、时间和层序号绑定，采样 `iChannel0` 后加颜色扰动、网格纹理和边缘 alpha。主函数把屏幕坐标变成 `st=(length, atan)`，按 `id=floor(st.x/2)` 分环，每环用 5 个 `sin(a+phase)` 边界拼出扭曲片段。

`numSamples=6` 的时间子采样是另一个教学点。它不是后处理模糊，而是在当前帧内按 1/30 秒偏移重复计算，平均出 motion blur。对于这类高速坐标扭曲，时间采样比只做空间抗锯齿更有效。

### 质量审计记录

审计结论：这篇应归入 retro 2D coordinate warp / polar segmented twister / temporal supersampling demo effect。它不是三维柱体渲染，而是用极坐标分段和纹理采样制造的复古 twister。

教学手册中建议突出 `segment`：屏幕坐标先转成 `st=(length, atan)`，半径按 `floor(st.x/2)` 分环，角度方向作为纹理纵坐标；每个环用 5 个相位偏移的 `sin(a+phase)` 边界拼出可见 segment，`segment` 内部根据 `x0/x1` 计算局部 `u`，采样 `iChannel0` 并叠网格纹理、颜色扰动、边缘 alpha 和宽度光照。`numSamples=6` 在 1/30 秒范围内重复计算，用时间子采样得到 motion blur。

质量边界：源码未见明确许可证，并注明基于 Flyguy 的 Ring Twister。它适合放进 2D 坐标变换、tunnel/twister 和 retro demo effect 章节；工程复用时需要替换纹理资源并核对来源。
