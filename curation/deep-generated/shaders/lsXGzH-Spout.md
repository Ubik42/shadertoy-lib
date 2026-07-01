# Spout

```yaml
id: lsXGzH
name: Spout
author: P_Malin
source_url: https://www.shadertoy.com/view/lsXGzH
local_folder: assets/love-top-1000/000305-lsXGzH-Spout
render_sample: artifacts/render-samples/lsXGzH-Spout.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个砖墙里的管口喷出透明水柱，水流弯曲落入地面水槽，管口和地面有明显反射/折射，水体里能看到扭曲的墙砖纹理。画面重点是 raymarch 透明材质，而不是粒子喷泉。

## 代码理解

单 Image pass。`GetDistanceScene` 建立墙、地面/沟槽、管口和水体距离场。水柱部分使用简单运动学：根据 `x / velocity` 得到时间 `t`，用 `s = 0.5*a*t*t` 把水柱 y 方向下落，形成从管口抛出的弧线；水的 SDF 是被这个轨迹变形后的圆柱/管状体，并叠加噪声产生表面波纹。

`Raymarch` 支持透明物体的正反方向步进。`GetReflection` 发出反射 ray，`GetTransmission` 对透明材质做折射 ray，并在 `DOUBLE_SIDED_TRANSPARENCY` 下追到水体背面再折出，同时按传播距离做吸收。`GetSceneColourPrimary` 把命中点的材质、反射、透射、Fresnel、Blinn-Phong、阴影、AO 和雾合成。

## 重写简介

一个折射水柱 raymarch 实验。它用 SDF 建出砖墙、管口、地面水槽和由运动学抛物线变形的透明水流，再用反射、双面折射、Fresnel、吸收、阴影和 AO 让水柱扭曲并反射周围环境。

## 可复用技巧

- 水流路径可以先用简单运动学定义，再在路径局部坐标里构造圆柱 SDF。
- 透明 SDF 需要双面追踪：进入表面、内部传播、离开表面，再采样背景。
- Fresnel + Schlick + 吸收距离是做水/玻璃质感的核心组合。
- `GetSceneColourPrimary/Secondary` 分层很适合递归反射/折射结构。

## 局限

- 水柱不是流体模拟，形状主要来自抛物线轨迹和噪声扰动。
- 透明折射成本较高，低质量宏会明显影响结果。
- 砖墙和水槽是专用 SDF 场景，不是通用材质库。

