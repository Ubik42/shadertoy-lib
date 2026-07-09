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

## 视觉判断

截图是强烈的二维扭曲图案：多条彩色纹理带围绕中心旋转，像被拧成漩涡的柱阵或复古 tunnel 效果。黑色分隔线和重复小纹理让它有 90 年代 demo effect 的味道，而不是三维真实柱子。

## 代码理解

代码只有一个 image pass，核心函数 `segment` 把屏幕空间拆成多段柱状/环状区域，然后对采样坐标做旋转、扭曲、抗锯齿和 motion blur。原描述提到基于 Ring Twister，且可以取消注释看 columns，说明它本质是 2D texture coordinate warp。

这个 shader 的价值在于“低成本复古扭曲”：用少量几何分段和纹理采样就能得到厚重的旋涡柱面，不需要 raymarch 或真实圆柱建模。

## 重写简介

一个 2D 纹理扭曲/柱阵旋涡 shader。它把屏幕分成可抗锯齿的柱状 segment，对纹理坐标施加旋转和运动模糊，生成复古 demo 风格的 Twisted Columns 效果。

## 可复用技巧

- 屏幕空间 segment 可以模拟柱面结构，不必真的建 3D 圆柱。
- 对纹理坐标做极坐标扭曲是 tunnel、twister、spiral 的常用套路。
- 抗锯齿和 motion blur 能让简单 2D trick 看起来更高级。
- 纹理图案的方向性会显著增强扭转感。

## 局限

- 效果强依赖输入纹理，换图后风格会明显变化。
- 不是物理柱体，无法提供真实遮挡或空间导航。
- 视觉目标很单一，更适合作为 postprocess/retro trick 模块。

## 二次复查记录

这条应归到“复古 2D 坐标扭曲 / twister tunnel”章节。源码注释说明它基于 Flyguy 的 Ring Twister，重点是把 90 年代 demo effect 做成抗锯齿、高分辨率、带 motion blur 的版本。它不是 3D 柱子 raymarch，而是在屏幕极坐标中按半径分段，逐段绘制可见的纹理 segment。

`segment` 是核心函数：给定 `x0/x1` 两个边界，把当前片段内的 `u` 映射到纹理横坐标，把 `v` 与 segment id、时间和层序号绑定，采样 `iChannel0` 后加颜色扰动、网格纹理和边缘 alpha。主函数把屏幕坐标变成 `st=(length, atan)`，按 `id=floor(st.x/2)` 分环，每环用 5 个 `sin(a+phase)` 边界拼出扭曲片段。

`numSamples=6` 的时间子采样是另一个教学点。它不是后处理模糊，而是在当前帧内按 1/30 秒偏移重复计算，平均出 motion blur。对于这类高速坐标扭曲，时间采样比只做空间抗锯齿更有效。

## 后续复查重点

- 标签建议：复古 demo、twister、极坐标纹理扭曲、segment alpha、motion blur、纹理滤波。
- 教学中应明确：视觉“柱体”来自屏幕空间分段，不是真实 3D 圆柱。
- 可与 tunnel、log-polar Truchet、Pretty Hip 一起放在 2D 坐标变换路径。

## 质量审计记录

审计结论：这篇应归入 retro 2D coordinate warp / polar segmented twister / temporal supersampling demo effect。它不是三维柱体渲染，而是用极坐标分段和纹理采样制造的复古 twister。

教学手册中建议突出 `segment`：屏幕坐标先转成 `st=(length, atan)`，半径按 `floor(st.x/2)` 分环，角度方向作为纹理纵坐标；每个环用 5 个相位偏移的 `sin(a+phase)` 边界拼出可见 segment，`segment` 内部根据 `x0/x1` 计算局部 `u`，采样 `iChannel0` 并叠网格纹理、颜色扰动、边缘 alpha 和宽度光照。`numSamples=6` 在 1/30 秒范围内重复计算，用时间子采样得到 motion blur。

质量边界：源码未见明确许可证，并注明基于 Flyguy 的 Ring Twister。它适合放进 2D 坐标变换、tunnel/twister 和 retro demo effect 章节；工程复用时需要替换纹理资源并核对来源。
