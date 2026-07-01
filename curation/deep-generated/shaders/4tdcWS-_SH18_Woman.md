# [SH18] Woman

```yaml
id: 4tdcWS
name: [SH18] Woman
author: reinder
source_url: https://www.shadertoy.com/view/4tdcWS
local_folder: assets/love-top-1000/000207-4tdcWS-_SH18_Woman
render_sample: artifacts/render-samples/4tdcWS-_SH18_Woman.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白噪点感的人体 SDF 场景：人物坐在地上，身体和手脚由柔和曲面组成，头发遮住脸，左侧大片黑暗留白，右侧有地面阴影。画面像低调摄影或雕塑，而不是卡通角色。

## 代码理解

这是单 pass、固定视角优化的人体 SDF。作者明确说明目标是在一个完全程序化 fragment shader 里做有机 SDF 场景，并且模型是为特定 camera 和 lighting setup 调整的。`mapHand` 用圆角盒和多段 capsule 组合手指；`map` 用 `sdCapsuleF`、`sdCapsule`、`udRoundBox` 和 smooth min 拼出双臂、躯干、腿、脚趾和头发。大量硬编码矩阵用于把局部手/身体块旋到正确姿态。

渲染时先用 boxIntersect 限定人物包围盒，再 sphere trace 到人体或地面。身体是灰白材质，头发单独返回 `HAIR`，并用噪声和反射方向做假发丝高光。光照由主光、背光、AO、softshadow 和最终噪点构成；输出接近单色，只保留一点暖色调。

## 重写简介

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

## 可复用技巧

- 有机 SDF 可用 tapered capsule 与 smooth min 做柔和肢体过渡。
- 固定镜头作品可以大量手调局部矩阵，不必追求通用骨骼系统。
- 头发不一定逐根建模，可用整体体积 + 高频噪声高光表达发丝。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。
- 场景针对单一视角建模，换角度可能露出未建全的结构。
