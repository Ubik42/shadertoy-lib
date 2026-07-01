# Shader Rally

```yaml
id: XdcGWS
name: Shader Rally
author: P_Malin
source_url: https://www.shadertoy.com/view/XdcGWS
local_folder: assets/love-top-1000/000258-XdcGWS-Shader_Rally
render_sample: artifacts/render-samples/XdcGWS-Shader_Rally.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个可驾驶拉力车场景：蓝色条纹小车在荒漠/盐碱地表上行驶，身后有两道黄色轨迹或尘土，远处有坡道，天空是浅蓝色。画面明显是游戏视角，而非单张静态图案。

## 代码理解

这是多 pass 车辆物理 demo。Buffer A 保存车辆、刚体、轮胎、相机等状态，包含四元数、动量、力、碰撞、悬挂和轮胎力。`BodyIntegrate` 将力和力矩积分为线动量/角动量，`BodyCollideShapeSphere` 用球形采样点处理车体与地形碰撞，`WheelUpdate` 计算悬挂压缩、轮胎接触、驱动力、侧向力和打滑。

Buffer B 更新轮胎轨迹。Buffer C 是 HDR 主场景渲染，包含地形 SDF、车体 SDF、raymarch、阴影、AO、点光、轮胎轨迹和天空；Image pass 再做景深、tonemap、vignette、color grade 和 gamma。它本质上是一个写在 shader 里的小型越野车游戏。

## 重写简介

一个完整的 shader 车辆物理/拉力驾驶 demo。它用缓冲纹理保存刚体和轮胎状态，实时积分悬挂、碰撞、驱动和打滑，再用 raymarch 渲染地形、车辆、轮胎痕迹和后期，支持键盘驾驶与相机控制。

## 可复用技巧

- 多 pass 可把 shader 从“画面程序”扩展成带持久状态的小游戏。
- 刚体状态适合拆成位置、四元数、动量、角动量和派生矩阵。
- 轮胎模型至少要包含悬挂压缩、接地点速度、驱动力和侧向限制。
- 物理缓冲和渲染缓冲分离，便于调试车辆行为。

## 局限

- 代码体量很大，复用前应先拆成物理、地形、渲染和后期模块。
- 本地截图只能说明默认状态，不能验证驾驶手感。
- 车辆物理是 shader hackery，适合演示，不等同于专业车辆模拟。

