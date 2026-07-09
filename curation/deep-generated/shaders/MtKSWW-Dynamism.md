# Dynamism

```yaml
id: MtKSWW
name: Dynamism
author: nimitz
source_url: https://www.shadertoy.com/view/MtKSWW
local_folder: assets/love-top-1000/000244-MtKSWW-Dynamism
render_sample: artifacts/render-samples/MtKSWW-Dynamism.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红蓝白电流状网络从中心向外爆发，线条像 DLA/闪电/神经网络，带明显径向模糊和速度感。它不是普通 fbm 云，而是更尖锐的分叉纹理。

## 代码理解

作者说明已经点明核心：先生成高衰减 fbm，再计算噪声梯度，最后对梯度求散度，得到这种 DLA 感图案。Buffer A 和 Buffer B 分别生成四组不同时间/相位的梯度场；`grdf` 用有限差分取 fbm 梯度并归一化。

Buffer C 的 `div` 对梯度纹理做邻域差分，得到正负散度，并按时间相位给不同通道着色。Image pass 对 Buffer C 做径向采样模糊，权重由 `wcurve` 控制，同时用时间导数调整位移强度，形成向中心/外侧拉伸的爆发感。

## 重写简介

一个“噪声梯度的散度”可视化 shader。它把 fbm 先变成梯度场，再对梯度求散度，得到类似 DLA 的尖锐分叉纹理，最后通过多相位着色和径向模糊做成红蓝电流爆发画面。

## 可复用技巧

- 对 fbm 求梯度再求散度，是从普通噪声得到分叉/裂纹图案的强技巧。
- 多个相位的梯度场放在 RGBA 中，可在后续 pass 混合出复杂颜色层。
- 径向 blur 不只是后期，它能把散度图案变成速度/爆发感。
- 作者认为方法可扩展到 3D，适合后续做体积裂纹或能量云实验。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 多 buffer 结构对单 pass 迁移不友好。
- 画面抽象，不能直接给出具体物体语义。

## 二次复查记录

Dynamism 是“噪声梯度散度”在 shader 中做成作品的优秀技术参考。它的重点不是普通 fbm，而是先把 fbm 当成标量场，数值求梯度，再对梯度场求 divergence。最终的分叉、裂纹、DLA 感来自“梯度流的汇聚/发散”，不是单纯提高噪声频率。

Buffer A 和 Buffer B 负责生成四组不同相位的梯度场。`fbm` 叠 8 层 simplex noise，频率按 2 倍放大、权重按 3.2 衰减；`grdf` 用 `ep=0.0005` 在 x/y 两个方向做中心差分，并归一化成方向向量。A 输出 `vec4(fld, fld2)`，B 输出另外两组相位，因此四个通道实际存了四张不同缩放/时间偏移的梯度图。

Buffer C 才是视觉结构的核心。`div(p, sampler)` 读取中心、上下左右五个 texel，用 `uv_s.y - uv_n.y - uv_e.x + uv_w.x` 近似二维散度；RGBA 两组梯度分别得到两个 divergence。随后 `pow(abs(dv), .5)*sign(dv)` 提高低强度细节，并用四个时间相位 `t1..t4` 和指数 `exp2(dv*tW - tW*ofsc)` 把正散度转成红、蓝、白多层发光。

Image pass 是感知上的“爆发速度感”：它不是简单显示 Buffer C，而是以中心为方向做 15 次径向采样，`wcurve` 控制权重，`drvT` 作为时间深度的导数控制位移强度。这样散度纹理被向中心/外侧拉伸，形成电流网络爆发。源码为 CC BY-NC-SA 3.0，迁移时还要保留多 pass 数据依赖。

## 后续复查重点

- 教学书中单列“gradient/divergence procedural pattern”，和 curl noise、flow field 对照。
- 可补四 pass 数据流图：fbm -> gradient -> divergence -> radial blur。
- 前端标签建议补 divergence-noise、gradient-field、multipass-procedural-pattern、noncommercial-license。

## 质量审计记录

审计结论：这篇应作为 gradient/divergence procedural pattern 的核心案例。红蓝白分叉网络不是普通 fbm 纹理，而是把 fbm 当标量场，先数值求梯度，再对梯度场取散度，最后做多相位着色和径向模糊。

教学手册中建议画四 pass 数据流：Buffer A/B 各存两组不同相位的归一化 `grdf` 梯度；Buffer C 用五点邻域差分 `uv_s.y - uv_n.y - uv_e.x + uv_w.x` 得到散度并按时间相位映射成红蓝白亮线；Image pass 以屏幕中心为方向做 15 次径向采样，用 `wcurve` 和时间导数控制权重/位移。这样能把“噪声 -> 场 -> 导数 -> 视觉速度感”的链条讲清楚。

质量边界：源码为 CC BY-NC-SA 3.0，教学分析可以保留，工程复用要遵守非商业与署名继承。它生成的是抽象能量/DLA 纹理，不能直接解释为真实闪电、电流仿真或可交互流体。
