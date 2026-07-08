# Lightsaber Duel

```yaml
id: lsVXRh
name: Lightsaber Duel
author: Maurogik
source_url: https://www.shadertoy.com/view/lsVXRh
local_folder: assets/love-top-1000/000210-lsVXRh-Lightsaber_Duel
thumbnail: assets/love-top-1000/000210-lsVXRh-Lightsaber_Duel/thumbnail.jpg
render_sample: artifacts/render-samples/lsVXRh-Lightsaber_Duel.png
deep_status: reviewed_visual_and_code_lightsaber_sdf_volume_runtime_issue
```

## 视觉判断

源站缩略图是有效画面：夜色雾气中两个简化卡通角色进行光剑对决，一把红色、一把绿色，光剑照亮角色、地面和周围体积雾。本地 `render_sample` 仍是黑屏/loading，因此不能用本地截图评价视觉质量，但源码和缩略图可以确认预期效果。

视觉上它应归入“光剑/能量线 + 程序角色动画 + 体积雾夜景”。作品包含明确 Star Wars/lightsaber 语境，只适合作为个人学习和技术拆解参考。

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

- 本地 render sample 仍是失败样本；需要继续排查 volume texture 与 `textureLod` 路径。
- 作品包含 Star Wars/lightsaber 语境和外部 IP 指涉；适合作个人学习理解，不应进入训练素材池。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 volume input、preview failed、复杂 SDF 角色动画、体积雾和外部 IP 风险；需要把技术价值和复用边界分开。
- Pass / 状态结构：单 Image pass。源码定义 `StickmanData/FieldData`、egg/sphere/capsule/hex prism 等 SDF primitive、`animateJedi/animateSith` 时间轴、pose/hit/parry/whirling/forward 动作和简化 IK；`fStickman/fSaber/fHandle` 生成角色与光剑距离场，`colorDistanceField` 合并角色、地面和重复柱体。`rmAtmosphere` 同时 sphere trace 表面并沿 ray 积分雾，采样两把光剑到当前点的距离作为红/绿散射，光剑接近时 `contactLightPower` 增强碰撞闪光。
- 资源判断：没有模型资源；依赖 noise texture ch0 和 volume ch1。当前 capability 已支持 volume，但历史 compile failure 仍要求重跑截图和 `textureLod` 路径验证。
- 当前预览问题：黑屏不能评价动画；需要固定 9.5 秒循环中的关键动作帧，并检查 volume 采样是否非空。
- 后续排查动作：导出 entrance/parry/contact/whirling 四帧，另导出禁用 volume fog 版；知识库拆“SDF stickman animation with pose macros”“lightsaber capsule as geometry and volumetric light”“IP/reference-only shader tagging”三个条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与视觉质量审计，可作为 SDF 角色动画、光剑 capsule 光源和体积散射综合案例进入教学手册；本地 runtime 黑屏问题保留为渲染链路待修项。
- 技术定位：角色完全由 egg/sphere/capsule/hex prism 等 SDF primitive 组合，没有模型资源。`animateJedi` / `animateSith` 用时间片段、姿态宏和简化 IK 驱动 9.5 秒循环，`fSaber` 既是光剑几何距离场，也是表面照明与体积散射的强光源。
- 运行依赖判断：输入包含 noise texture 和 volume texture；旧/当前 render sample 对 volume 或 `textureLod` 仍不稳定，但源站缩略图证明预期画面不是黑屏。
- 教学边界：可学习“程序角色动画”和“线状强光源的体积照明”；外部 IP 指涉要在前端和手册里保留 reference-only 提示。
- 后续渲染排查：先导出禁用 `VOL_FOG` 的表面版，再单独显示 `layeredNoise(iChannel1)`，最后恢复 fog 检查 `rmAtmosphere` 的 transmittance 是否过早归零。
