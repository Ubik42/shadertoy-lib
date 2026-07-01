# Lightsaber Duel

```yaml
id: lsVXRh
name: Lightsaber Duel
author: Maurogik
source_url: https://www.shadertoy.com/view/lsVXRh
local_folder: assets/love-top-1000/000210-lsVXRh-Lightsaber_Duel
render_sample: artifacts/render-samples/lsVXRh-Lightsaber_Duel.png
deep_status: reviewed_code_preview_failed
```

## 视觉判断

本地截图是黑屏；渲染日志里出现 `textureLod` overload/volume texture 相关编译失败。因此这张截图不能代表 shader 原始效果。metadata 和源码显示它应是两个简化角色进行光剑对决，包含绿色/红色光剑、夜景、体积雾和发光散射。

## 代码理解

这是单 Image pass，但源码规模很大。前半部分定义质量档位、体积雾、光剑颜色、SDF primitive、旋转/对齐矩阵和 `StickmanData`。角色由 egg/sphere/capsule/hex prism 等 SDF 组成，手脚、眼睛、嘴和光剑都有独立 deform/rotation。`animateJedi`、`animateSith` 用一系列 pose/hit/parry/whirling/forward 动作片段构成 9.5 秒循环，并通过简化 inverse kinematics 把手、身体和光剑方向对齐。

后半部分 `colorDistanceField` 把角色、地面和重复 hex 柱体放到场景里；`rmAtmosphere` 同时 sphere trace 表面和积分体积雾。每一步都会计算两把光剑到当前采样点的距离，距离越近发光越强；两把光剑接近时还有 contact light 增强。体积部分参考 Seb Hillaire 风格的 volumetric light integration，表面部分用光剑方向做局部照明。

## 重写简介

一个程序动画光剑对决 shader。它用 SDF 组合出两个卡通角色和光剑，通过手写姿态序列与简化 IK 驱动攻击/格挡循环，再用体积雾积分和光剑距离场生成红绿发光、接触闪光和夜景散射。

## 可复用技巧

- 复杂角色不一定需要模型；少量 egg/capsule SDF 加姿态数据就能形成可读角色动画。
- 光剑这类线状强光源可用“到 capsule 的距离场”同时服务于几何、表面照明和体积散射。
- 预览失败时要区分本地 WebGL/volume 支持问题和源码本身的技术价值。

## 局限

- 本地 preview 对 volume texture/`textureLod` 支持不足，当前截图为失败样本。
- 作品包含 Star Wars/lightsaber 语境和外部 IP 指涉；适合作个人学习理解，不应进入训练素材池。
