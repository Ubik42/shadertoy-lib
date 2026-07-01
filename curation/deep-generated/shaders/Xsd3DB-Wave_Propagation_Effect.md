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
