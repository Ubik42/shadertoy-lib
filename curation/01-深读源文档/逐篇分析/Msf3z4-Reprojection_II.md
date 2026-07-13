# Reprojection II

```yaml
id: Msf3z4
name: Reprojection II
author: P_Malin
source_url: https://www.shadertoy.com/view/Msf3z4
local_folder: assets/love-top-1000/000195-Msf3z4-Reprojection_II
render_sample: artifacts/render-samples/Msf3z4-Reprojection_II.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。

## 视觉理解

截图是一座灰白色室内庭院或长廊，柱子、拱窗、楼层边框和远处建筑都来自 cubemap 投影，整体带强烈景深/模糊反射感。右侧柱廊局部几何比较硬，说明 shader 是把环境图重新投射到程序几何上，而不是原始照片直接展示。

## 代码理解与教学拆解

### 当前代码阅读

核心是把 cubemap 当作场景材质与反射来源。`TraceFloor`、`TraceColumn`、`TracePillar`、`TraceBuildingSide`、`TraceScene` 用解析几何追踪地面、柱体、楼板和建筑面；`Project` 与 `SceneColor` 把 cubemap 图像投射到命中的 3D 表面，再用另一张模糊 cubemap 做反射或近似环境光。

这类作品的重点不是生成新几何，而是“把已有全景图变成可移动相机下的近似 3D 场景”。点击显示网格的功能也说明作者关心投影误差和几何对齐。

### 教学拆解建议

- 标签建议：cubemap 重投影、代理几何、image-based rendering、解析 trace、模糊环境反射、调试网格。
- 教学中应明确它解决的是“单张环境图的近似 3D 视差”，不是完整 3D 重建。
- 可与 parallax mapping、skybox projection、photogrammetry proxy geometry 关联。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个 cubemap 重投影实验。它用解析几何搭出室内庭院的柱子、楼层和地面，再把 cubemap 投射回这些表面，并用模糊环境图做反射，让一张环境图获得近似 3D 视差。

学习要点：
- 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。
- 解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。
- 一张清晰 cubemap 负责投影材质，另一张模糊 cubemap 负责反射/环境。
- 调试网格对重投影类 shader 很重要，可以暴露投影拉伸和接缝。
- 代理几何必须按输入环境图手调；它不是通用 PBR 场景，而是 image-based rendering 的粗几何解释器。

练习方向：
- 第一阶段直接显示 cubemap。把清晰 cubemap 当 skybox，确认环境方向、地面、柱廊、建筑侧面、光照方向和相机初始朝向都对齐。先让输入环境图可被正确阅读。
- 第二阶段搭解析代理几何。用 floor、column、pillar、building side 等解析求交搭出粗几何，先用不同 debug 色显示代理类型、命中距离、法线和世界坐标。代理几何是照片产生视差的骨架。
- 第三阶段做重投影材质。命中代理后用 `Project/SceneColor` 把 hit position 投回清晰 cubemap，观察柱子、地面、墙面纹理是否与原图对齐。对齐不好时应优先调代理几何，而不是调材质。
- 第四阶段加入反射环境。用模糊 cubemap 作为反射/环境光，比较无反射、清晰反射、模糊反射对穿帮感、材质可信度和空间感的影响。模糊环境反射能掩盖一些投影误差。
- 第五阶段加入局部 bump。用 cubemap 局部采样差或噪声估算地面/墙面 bump normal，比较纯投影、带 bump、过强 bump 三种效果。IBR 里微表面细节可以增强材质，但也可能暴露环境图分辨率。
- 第六阶段暴露误差。加入鼠标网格 debug，故意移动相机，记录代理几何不准造成的拉伸、裂缝、错位、视差反转和接缝。这个案例应把失败模式也当作教学内容。
- 第七阶段做代理复杂度对照。比较只有 floor、floor+pillar、完整 courtyard proxy 三个版本，记录空间感提升和调参成本。粗几何越多，视差越强，但也越依赖特定环境图。
- 第八阶段写 IBR 边界。标清它解决的是“单张环境图的粗几何视差解释”，不是完整 3D 重建、photogrammetry、NeRF 或通用 PBR 场景；源码与 cubemap 按 CC BY-NC-SA 处理。

### 学习拆解与前端展示补充

- 这篇应作为 cubemap reprojection / image-based rendering 案例。前端要明确它不是自动 3D 重建，而是手调代理几何解释环境图。
- 输入层要拆：清晰 cubemap、模糊 cubemap、直接 skybox、代理几何 debug 和重投影材质。
- 代理几何要可开关：floor、pillar、column、building side、back building，每类显示命中距离、法线、世界坐标和投影 UV。
- 误差要显性展示：网格 overlay、拉伸、错位、裂缝、视差反转、相机移动穿帮和代理复杂度对照。
- 前端展示建议：做成“Reprojection II Cubemap 代理几何页”，包含 TraceScene 分层、SceneColor 投影、模糊反射、网格 debug、proxy 复杂度对照和 CC BY-NC-SA/cubemap 依赖提示。

## 其他信息

### 可复用技巧

- 对照片或 cubemap 做粗几何代理，可以得到比平面贴图更强的空间感。
- 解析 trace 比通用 SDF 更适合柱子、地面、墙面这类规则建筑。
- 一张清晰 cubemap 负责投影材质，另一张模糊 cubemap 负责反射/环境。
- 调试网格对重投影类 shader 很重要，可以暴露投影拉伸和接缝。

### 局限

- 真实几何只是近似代理，视角变化太大时会露出错位。
- 依赖 cubemap 资源，不是完全程序生成。
- 本地截图中部分柱廊较暗，细节仍受输入贴图质量限制。

### 二次复查记录

这条应放进“image-based rendering / cubemap 重投影”章节。它的目标不是用程序 SDF 生成建筑，而是用 `TraceFloor`、`TraceColumn`、`TracePillar`、`TraceBuildingSide` 等解析代理几何重建 cubemap 中的大致空间结构。ray 命中这些代理后，再用 `Project`/`SceneColor` 把 cubemap 重新投回表面，制造可移动相机下的视差。

代理几何越接近原 cubemap 拍摄场景，重投影越可信；反之就会出现柱子错位、贴图拉伸和视角穿帮。代码里 `TraceScene` 明确追踪地面、左右建筑侧面、柱体和背面建筑，说明它是为特定环境图手调的“粗几何重建”，不是通用场景理解。

第二张模糊 cubemap 的角色也重要。清晰 cubemap 负责投影材质，模糊 cubemap 用在反射/环境近似上，避免反射过锐暴露代理几何缺陷。鼠标显示网格的调试功能值得教学保留，因为重投影类 shader 最需要看代理几何和图像边界是否对齐。

### 质量审计记录

审计结论：这篇应归入 cubemap reprojection / analytic proxy geometry / CC BY-NC-SA image-based rendering。它展示的是“用粗几何代理让环境图产生可移动视差”，不是自动场景重建。

教学手册中建议沿 `TraceScene -> SceneColor` 讲：`TraceFloor`、`TracePillar`、`TraceColumn`、`TraceBuildingSide` 用解析平面、box、cylinder 搭出庭院代理；ray 命中代理后，`texture(iChannel0, vHitPos.xyz)` 把清晰 cubemap 重新投回 3D 表面；地面再根据 cubemap 局部采样差估算 bump normal，用 `iChannel1` 的模糊 cubemap 做 Schlick 反射。鼠标网格模式把代理几何边界显示出来，正好能说明重投影误差和拉伸来源。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，且依赖清晰/模糊两套 cubemap 资源。学习书中应把它放进 image-based rendering 路径，强调它需要手调代理几何和指定环境图配套使用。
