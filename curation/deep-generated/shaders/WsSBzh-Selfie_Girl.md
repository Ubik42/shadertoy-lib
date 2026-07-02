# Selfie Girl

```yaml
id: WsSBzh
name: Selfie Girl
author: iq
source_url: https://www.shadertoy.com/view/WsSBzh
local_folder: assets/love-top-1000/000649-WsSBzh-Selfie_Girl
render_sample: artifacts/render-samples/WsSBzh-Selfie_Girl.png
deep_status: reviewed_code_render_failed
```

## 视觉判断

本地截图不可信，目前是黑屏。渲染时报出 `sampler3D` 精度和 `fbm1` 重载相关编译错误，说明当前预览器没有正确处理这个 shader 的 3D volume texture/GLSL 组合。源码和元数据明确表明它应当是一个程序化 SDF 场景：女孩自拍、背景森林/桥/地面、景深和动画。

## 代码理解

这是一个大型多 pass SDF 作品：

- Common 是几何/噪声库，包含 smooth min/max、球、椭球、盒、torus、Bezier、segment、cone、rhombus、3D/2D texture noise、fbm 和相机函数。
- Buffer A 渲染背景环境：`sdGround`、`sdBridge`、`sdForest` 构造地面、桥和森林；`renderBackground` 做背景 raymarch、材质、阴影和距离输出。
- Buffer B 对 Buffer A 做景深 gather，根据背景深度的 circle of confusion 扫描邻域并保持能量。
- Image pass 渲染人物本体：`sdHair`、`sdHoodie`、`map` 组合头发、脸、衣服、五官、手和设备；`animTurn`、`animBlink` 和 `animHead` 控制转头、眨眼、嘴部和头部姿态；最后把人物与已模糊的背景合成。

这个作品的重点不是某个单一 SDF primitive，而是“角色建模 + 表情动画 + 背景环境 + 景深合成”的完整程序片。

## 重写简介

一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画和多 pass 景深合成；当前本地预览器需要修复 volume/sampler3D 兼容性后才能可靠截图。

## 可复用技巧

- 复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。
- 用 Bezier/segment SDF 做头发和衣物边缘，比纯球/盒更自然。
- 角色动画可以只改坐标变换和局部参数，不必改整体拓扑。
- 背景先输出深度，再用 gather blur 做可控景深。

## 局限

- 代码体量大，依赖 3D volume texture 和精确 pass 输入，本地复现成本高。
- 单个作品的结构高度定制，不适合直接当通用角色引擎。
- 当前没有可信本地截图，需要后续渲染链路修好后补视觉复核。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 `reviewed_code_render_failed`、volume/sampler3D 编译问题、多 pass 景深和 Top 200 复杂 SDF 角色价值；需要在无截图条件下固化架构事实。
- Pass / 状态结构：Common 是 SDF/Bezier/noise/camera 库，包含 `sampler3D` 版 `noise1/fbm1` 和 2D fBm 重载。Buffer A 渲染背景，`sdBridge`、`sdForest`、地面材质和 `renderBackground` 输出颜色/深度，并带少量历史相机状态；Buffer B 根据 Buffer A 深度做景深 gather；Image 渲染人物，`sdHair`、`sdHoodie`、`map`、Bezier 细节和 `animTurn/animBlink/animHead` 共同控制头发、脸、衣物、手和自拍设备，再与模糊背景合成。
- 资源判断：没有模型资源；角色、森林和桥都是程序 SDF。volume 是噪声纹理，2D texture 用于噪声/材质细节，Buffer A/B 是渲染中间结果，不是外部模型或图片人像。
- 当前预览问题：本地黑屏与 `sampler3D` 精度、`fbm1` 重载和 volume 采样兼容有关；修复 renderer 的 3D texture GLSL 声明后才能补可靠截图。
- 后续排查动作：拆“Bezier SDF 头发/五官”“程序角色表情动画”“背景深度 + DOF gather”三个专题；预览器要增加 sampler3D 精度声明和 volume overload 回归样例。
