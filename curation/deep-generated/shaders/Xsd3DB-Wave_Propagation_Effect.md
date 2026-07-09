# Wave Propagation Effect

```yaml
id: Xsd3DB
name: Wave Propagation Effect
author: tomkh
source_url: https://www.shadertoy.com/view/Xsd3DB
local_folder: assets/love-top-1000/000219-Xsd3DB-Wave_Propagation_Effect
render_sample: artifacts/render-samples/Xsd3DB-Wave_Propagation_Effect.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一张石材或地面纹理被水波扰动，局部有圆形涟漪向外传播。画面效果不复杂，但它非常适合作为“离散波方程 + ping-pong buffer”的基础样本。

## 代码理解

它有 Image、Buffer A、Buffer B 三个 pass。A 和 B 代码基本相同，互相读取上一帧和上一步数据，形成双 buffer 波场。每个像素读取中心高度 `p11` 以及上下左右 `p10/p01/p21/p12`，核心传播式是把中心偏离量和四邻域平均量合成，再乘 `.99` 做阻尼，最后映射回 0 到 1。

外部激励有两种：鼠标按下时在鼠标位置写入圆形扰动；没有鼠标时按时间伪随机落下雨滴。Image pass 从当前波场估算梯度 `grad`，用梯度偏移采样背景纹理，再加 diffuse/specular，得到假位移和水面高光。

## 重写简介

一个经典二维水波传播示例。两个 buffer 交替保存波场高度，用中心像素和四邻域执行离散波方程，并通过鼠标或自动雨滴注入扰动；最终 pass 根据高度梯度偏移背景纹理并叠加简单光照。

## 可复用技巧

- A/B ping-pong 比单 buffer 更直观，适合教学和调试波场。
- 波场值存成 0.5 附近的偏移，传播后再乘阻尼，可以避免无限振荡。
- 仅用高度梯度做纹理偏移，就能让普通图片看起来像水面折射。

## 局限

- 依赖一张背景纹理。
- 作者注释说明算法基于 Hugo Elias 的老水波教程和 PolyCube 版本，整理时应保留来源链。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

Wave Propagation Effect 是“二维离散波方程 + ping-pong buffer + 假折射”的基础样本。它不是 Navier-Stokes 流体，也不是真实水面几何；它只存一个高度场标量，但足以演示涟漪传播、阻尼、鼠标/雨滴注入和基于梯度的屏幕空间折射。教学时应放在 feedback simulation fundamentals。

Buffer A 和 Buffer B 代码完全相同，但输入互相交叉：A 从 A 当前和 B 邻域读，B 从 B 当前和 A 邻域读。这相当于保存当前步和上一步波场。每个像素读取中心 `p11` 和四邻域 `p10/p01/p21/p12`，传播式为 `d += -(p11-.5)*2. + (p10+p01+p21+p12-2.)`。因为高度以 0.5 为静止基线，`p11-.5` 表示中心偏移，四邻域和减 2 表示邻域偏移总和。

扰动注入有两类：鼠标按下时以鼠标位置写入 `smoothstep(4.5,.5,length(...))` 的圆形脉冲；否则用 `floor(iTime*2.)` 生成伪随机雨滴位置，在每个整数时间附近用 `amp=1.-step(.05,fract(t))` 注入短脉冲。传播后乘 `.99` 做阻尼，再 `d=d*.5+.5` 映射回 0..1；`d *= min(1.,float(iFrame))` 用于第 0 帧清空。

Image pass 从当前波场取四邻域差分构造 `grad=normalize(vec3(p21-p01,p12-p10,1.))`，用 `grad.xy*.35` 偏移背景纹理采样，制造水面折射；再用固定 light 计算 diffuse 和 specular。作者注释明确说明有一 buffer 版本，但这里用 A/B 两个 buffer 是为了每两步更新更动态，也更适合教学。

## 后续复查重点

- 教学书中作为反馈模拟基础案例，后接更复杂的流体、反应扩散和粒子反馈。
- 可补 0.5 基线高度、当前/上一帧 ping-pong 的数据流示意。
- 前端标签建议补 wave-equation-feedback、ping-pong-buffer、heightfield-refraction、hugo-elias-water。

## 质量审计记录

审计结论：这篇应归入 2D wave equation feedback / ping-pong heightfield / fake refraction tutorial。它不是 Navier-Stokes 流体，而是离散高度场波传播的经典最小案例。

教学手册中建议把公式写清楚：Buffer A/B 互相读取当前步和上一步，每个像素拿 `p11` 与四邻域 `p10/p01/p21/p12`，用 `d += -(p11-.5)*2. + (p10+p01+p21+p12-2.)` 表示中心回弹和邻域传播；`.99` 是阻尼，`d*.5+.5` 把偏移重新映射到 0..1。Image pass 再用四邻域差分构造 `grad`，偏移背景贴图并加 diffuse/specular。

质量边界：源码未见明确许可证，且作者明确基于 PolyCube 版本和 Hugo Elias 水波教程。学习书应讲数据流和方程，不把它误归类为真实流体解算。
