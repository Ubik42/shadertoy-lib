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

## 二次复查记录

这篇是当前库里“shader 内建小型游戏引擎”的代表案例。Buffer A 用固定地址读写车辆状态，像一个手写的 ECS/存档表：车身位置、四元数旋转、线动量、角动量、四个轮子的转向/旋转/悬挂/角速度、每个轮子的接触点和打滑量、相机与上一帧相机都放在特定 texel 里。键盘输入驱动油门、刹车、转向、翻车恢复和调试开关，然后统一进入物理更新。

物理部分虽然是近似的，但结构很完整。车身用四元数刚体积分，`BodyIntegrate` 把力和力矩积分成动量与旋转；车体碰撞用多个球形采样点测试地形 SDF，再施加冲量和摩擦；`WheelUpdate` 则计算弹簧阻尼悬挂、接地点速度、驱动力、制动力、侧向轮胎力和打滑限制。它把“车在地上跑”的视觉效果拆成了可解释的机械关系，而不是简单让模型沿曲线移动。

后续 pass 把物理结果继续用于视觉反馈。Buffer B 根据轮胎接触状态写轮胎痕迹和打滑强度；Buffer C 用地形 SDF、车体/轮胎距离场、阴影、AO、点光和轮胎痕迹渲染 HDR 主画面；Image pass 再做运动模糊、景深、调色和 gamma。教学上应把它拆成“状态存储、刚体积分、轮胎接触、轨迹反馈、SDF 渲染、镜头后期”六层。它的亮点不是物理足够真实，而是在 shader 限制内把驾驶、地表反馈和镜头表现串成了可运行的闭环。

## 质量审计记录

审计结论：这篇应归入 shader app/game systems 的 capstone，而不是普通渲染样张。截图只是拉力车画面，真正的学习价值在多 pass 状态机、键盘输入、车辆物理、轮胎轨迹反馈和场景渲染闭环。

教学手册中建议单独成节：Buffer A 是固定 texel 地址的车辆状态表，负责四元数刚体、动量、轮胎、悬挂、相机和键盘输入；Buffer B 把轮胎接触和打滑写成地面痕迹；Buffer C 把地形、车体、轮胎、阴影、AO、反射和轨迹痕迹渲染成 HDR 场景；Image pass 做镜头后期。它非常适合展示“shader 不只是 fragment effect，也能用 buffer 当状态内存写出交互系统”。

质量边界：车辆物理是演示级 hackery，不能等同专业车辆模拟；本地截图也不能评价驾驶手感。前端应把 keyboard、multi-buffer、game-demo、stateful-simulation 标清楚，教学书中应把它放在基础 raymarch/feedback 之后，作为系统整合案例。
