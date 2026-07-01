# [SH16B] Speed Drive 80

```yaml
id: 4ldGz4
name: [SH16B] Speed Drive 80
author: knarkowicz
source_url: https://www.shadertoy.com/view/4ldGz4
local_folder: assets/love-top-1000/000228-4ldGz4-_SH16B_Speed_Drive_80
render_sample: artifacts/render-samples/4ldGz4-_SH16B_Speed_Drive_80.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是 80 年代复古未来风的高速驾驶画面。后方车尾在画面下方，前方是紫粉霓虹网格公路、条纹落日、星点和透视光带，整体有 CRT/色散后期。

## 代码理解

Buffer A 是超过千行的主场景 tracing。它定义了大量 SDF 基元和布尔操作，然后用 `StreetLamps`、`Pyramids`、`Buildings`、`Obelisks`、`Car`、`Curb`、`Tunnel`、`Dashboard` 等函数根据时间组织不同道路段。`Scene` 把地面、路沿、隧道、建筑、车体/车内和灯具合并成距离场，`CastRay` 求交，`SceneNormal`、`SceneReflection` 和 `CastReflectionRay` 处理法线与反射。

画面动感来自多个层次：车的位置有 `gCarOffset`，全局时间决定从金字塔、楼群到方尖碑等段落变化；`VolumetricFog` 和 `SceneBloom` 沿射线累加雾和高亮；Image pass 只做 chromatic aberration，Buffer B 做 radial blur 和 vignette。它更像一个短 demo 的实时场景，而不是单张 retro 纹理。

## 重写简介

一个复古未来高速驾驶 demo shader。它用大量 SDF 函数组合汽车、道路、隧道、灯杆、建筑和仪表盘，以时间驱动场景段落，再通过体积雾、bloom、径向模糊和色散合成 80 年代霓虹高速感。

## 可复用技巧

- 长 demo 场景可以用全局时间在同一 `Scene` 中切换不同建筑/道路段。
- 车外和车内仪表盘可以共用距离场，只按时间或相机状态切换。
- 速度感不只靠几何移动，径向 blur、雾、bloom 和 CRT 色散同样关键。
- 素材库分类时应保留“场景系统”标签，而不是只标 synthwave。

## 局限

- 源码中未看到明确许可声明。
- 这是比赛/挑战风格 demo，代码体量大且强依赖时间轴。
- 本地截图只代表某一段默认相机，没有覆盖完整驾驶流程。
