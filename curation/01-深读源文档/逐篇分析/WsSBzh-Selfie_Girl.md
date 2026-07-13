# Selfie Girl

```yaml
id: WsSBzh
name: Selfie Girl
author: iq
source_url: https://www.shadertoy.com/view/WsSBzh
local_folder: assets/love-top-1000/000649-WsSBzh-Selfie_Girl
thumbnail: assets/love-top-1000/000649-WsSBzh-Selfie_Girl/thumbnail.jpg
render_sample: artifacts/render-samples/WsSBzh-Selfie_Girl.png
deep_status: reviewed_visual_and_code_sdf_character_portrait_restricted_quality_audited
```

## 简介

一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画、多 pass 景深合成，以及“复杂角色为什么需要把背景和人物拆开渲染”。当前本地预览器需要修复 volume/sampler3D 兼容性后才能可靠截图。

## 视觉理解

缩略图是一张完整的程序化角色肖像：女孩穿灰白帽衫，脸部接近卡通风格但有皮肤微细节、眼睛高光、睫毛、嘴唇、辫子和紫色发饰；背景是雪地、木桥和虚化的松林。它看起来像传统 3D 角色渲染，但源码说明它是数学绘画：角色、桥、树林、雪地、景深和动画都由 SDF、曲线和程序噪声生成，没有模型资源。

本地截图不可信，目前是黑屏。渲染时报出 `sampler3D` 精度和 `fbm1` 重载相关编译错误，说明当前预览器没有正确处理这个 shader 的 3D volume 纹理 / GLSL 重载组合。源码和缩略图能确认视觉结构；可靠本地截图需要先修 renderer 兼容。

## 代码理解与教学拆解

### 当前代码阅读

这是一个大型多 pass SDF 作品：

- Common 是几何/噪声库，包含 smooth min/max、球、椭球、盒、torus、Bezier、segment、cone、rhombus、3D/2D texture noise、fbm 和相机函数。
- Buffer A 渲染背景环境：`sdGround` 用大盒体和正弦扰动做雪地/河岸，`sdBridge` 用重复盒体和轻微变形做木桥，`sdForest` 用分块随机和少量近邻树构建松林。`renderBackground` 做 raymarch、材质、软阴影、AO、雾和深度输出，还用上一帧相机矩阵做廉价 TAA。
- Buffer B 对 Buffer A 做景深 gather。它根据背景深度计算 circle of confusion，在邻域内按圆形范围收集颜色，并用 `1/(coc*coc)` 近似保持能量。背景树非常简化，但 DOF 让人脑把它补成真实森林。
- Image pass 渲染人物本体：`sdHair` 用 Bezier 曲线 + domain repetition 做辫子，`sdHoodie` 用变形椭球、torus section、segment 和 sphere 做帽衫，`map` 组合头部、下颌、眼窝、眼球、睫毛、鼻子、嘴唇、牙齿、脖子、肩膀、头发和衣物。`animTurn`、`animBlink`、`animHead` 控制转头、眨眼、嘴部和头部姿态；最后与已模糊的背景合成。

这个作品的重点不是某个单一 SDF primitive，而是“角色建模 + 表情动画 + 背景环境 + 景深合成”的完整程序片。它的源码带有严格作者限制，只适合作为教学分析和原作链接，不应复用、改版或进入训练数据。

### 教学拆解

### 1. 先把它看成三层电影镜头

Buffer A 是背景片场，Buffer B 是镜头景深，Image 是前景演员。这个结构非常重要：如果把人物、桥、树林、DOF 全塞进一个 pass，代码和性能都会失控。拆成背景深度、背景虚化、前景人物后，每层都能用最合适的预算。

### 2. 背景不需要和角色同等精度

背景松树源码里说得很直接：树本身很粗糙，但虚化后观众会补完细节。`sdForest` 只评估附近少量树段，桥和地面也用重复盒体/基础 SDF 搭建。这个取舍很关键：角色肖像的注意力在脸和眼睛，背景只要提供空间和色彩关系。

### 3. 角色脸部是多个局部 SDF 的雕塑

脸不是一个 ellipsoid 加贴图。头、下颌、眼窝、眼皮、睫毛、鼻子、嘴唇、牙齿、脖子分别由不同 primitive 和 smooth min/max 组合。很多局部还会跟 `animData` 变化，例如眨眼影响眼窝和眼皮，嘴部参数影响嘴唇和下颌。学习时应按“局部器官”读，而不是从 `map` 顶部一路线性读到底。

### 4. Bezier SDF 让头发和五官变自然

`sdHair` 用二次 Bezier 曲线表示辫子的主路径，再在曲线局部坐标里重复三股发束。嘴唇、眉眼等也大量用 Bezier/segment。曲线距离场比纯球/盒更适合角色，因为角色需要连续轮廓、细长结构和局部弯曲。

### 5. 动画通过坐标变换和参数注入完成

`animTurn`、`animBlink`、`animHead` 不改变角色拓扑，而是改变头部坐标变换、眼皮形状、鼻子跟随、嘴部开合等参数。这是程序角色的常用思路：模型结构固定，姿态和表情通过坐标空间和局部 SDF 参数变化实现。

### 6. DOF 是让程序肖像像镜头的关键

Buffer B 的景深不是装饰。背景 SDF 很省，但 DOF 把远处树和桥虚化成摄影感背景，突出前景脸部。没有这层，观众会看到背景几何的简化；有了它，画面更像真实摄影或动画电影镜头。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个复杂的程序化角色 SDF shader。它用大量解析距离函数和 Bezier/segment 结构建出自拍女孩、头发、帽衫、脸部细节和动画表情；背景 pass 独立 raymarch 森林、桥和地面，再用景深 buffer 模糊后与前景人物合成。适合研究高复杂度 SDF 角色、程序化表情动画、多 pass 景深合成，以及“复杂角色为什么需要把背景和人物拆开渲染”。当前本地预览器需要修复 volume/sampler3D 兼容性后才能可靠截图。

学习要点：
- 复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。
- 用 Bezier/segment SDF 做头发、嘴唇、眉眼和衣物边缘，比纯球/盒更自然。
- 角色动画可以只改坐标变换和局部参数，不必改整体拓扑。
- 背景先输出深度，再用 gather blur 做可控景深。

练习方向：
- 第一阶段画三层镜头结构。标出 Buffer A 背景颜色/深度、Buffer B 景深 gather、Image 前景人物合成，以及深度、历史相机和 volume noise 的依赖关系。
- 第二阶段拆背景与前景职责。单独显示背景桥、森林、雪地、背景深度和模糊结果，再显示前景人物未合成图，理解复杂角色为什么要和背景分 pass。
- 第三阶段拆人物局部 SDF。单独调试 `sdHair`、`sdHoodie`、脸部 `map` 三组局部函数，分别显示距离、材质 ID、局部坐标和遮罩。
- 第四阶段练 Bezier/segment 细节。用小 Bezier/segment SDF 复刻原创辫子、嘴唇或眉眼之一，调试曲线段数、半径和端点平滑，理解细长结构为什么不用纯球/盒。
- 第五阶段调表情动画。分别调整 `animTurn`、`animBlink`、`animHead`，观察表情动画如何通过坐标变换和局部参数注入实现，而不是换拓扑。
- 第六阶段处理本地兼容。修复或验证 sampler3D、volume noise 和 `fbm1` 重载兼容后，再补背景 DOF 与前景合成的可靠截图；可靠截图前以架构阅读为主。
- 第七阶段写 restricted 定位。标记 restricted-reference：它是固定构图 SDF 肖像，不是通用角色引擎，也没有外部模型或真实人像贴图。
- 补一个 pass 架构可视化器。把 Common 几何库、Buffer A 背景颜色/深度、Buffer B 景深 gather、Image 前景人物，以及 sampler3D/volume noise 依赖画成可点击流程图，避免读者把黑屏兼容问题误解成 shader 内容缺失。
- 做 restricted renderer 兼容清单。逐项记录 sampler3D 精度声明、`fbm1` 重载、volume 绑定、Buffer A/B 接线和截图门槛，前端只把通过清单的截图标为可靠预览。
- 建角色器官图谱。按头发、帽衫、脸、眼睛、嘴、手/自拍设备拆 SDF group，显示材质 id、局部坐标和遮罩，让读者看到复杂角色是由局部数学器官拼装出来的。
- 加背景预算对比。并排显示低细节背景/无 DOF、背景 + DOF、前景人物、最终合成四个阶段，说明背景为什么可以相对粗糙，注意力和成本主要放在前景肖像。
- 前端展示建议：此篇要标成 restricted-reference，默认入口是架构、器官 SDF、Bezier 细节、背景 DOF 和兼容说明，不能把一次失败黑屏当作最终学习证据。

## 其他信息

### 可复用技巧

- 复杂角色可以拆成 Common 几何库、背景 pass、景深 pass、前景角色 pass。
- 用 Bezier/segment SDF 做头发、嘴唇、眉眼和衣物边缘，比纯球/盒更自然。
- 角色动画可以只改坐标变换和局部参数，不必改整体拓扑。
- 背景先输出深度，再用 gather blur 做可控景深。
- 远景可以低复杂度建模，用景深和构图把预算集中在脸部。

### 局限

- 代码体量大，依赖 3D volume 纹理 和精确 pass 输入，本地复现成本高。
- 单个作品的结构高度定制，不适合直接当通用角色引擎。
- 当前没有可信本地截图，需要后续渲染链路修好后补视觉复核。
- 作者限制非常严格；知识库只记录教学拆解和原作链接，不把它当作可复用素材。
- 它是面向固定构图优化的数学肖像，从其他角度看角色未必成立。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：volume/sampler3D 编译问题、多 pass 景深和 Top 200 复杂 SDF 角色价值；需要在无截图条件下固化架构事实。
- Pass / 状态结构：Common 是 SDF/Bezier/noise/camera 库，包含 `sampler3D` 版 `noise1/fbm1` 和 2D fBm 重载。Buffer A 渲染背景，`sdBridge`、`sdForest`、地面材质和 `renderBackground` 输出颜色/深度，并带少量历史相机状态；Buffer B 根据 Buffer A 深度做景深 gather；Image 渲染人物，`sdHair`、`sdHoodie`、`map`、Bezier 细节和 `animTurn/animBlink/animHead` 共同控制头发、脸、衣物、手和自拍设备，再与模糊背景合成。
- 资源判断：没有模型资源；角色、森林和桥都是程序 SDF。volume 是噪声纹理，2D texture 用于噪声/材质细节，Buffer A/B 是渲染中间结果，不是外部模型或图片人像。
- 预览边界：本地黑屏与 `sampler3D` 精度、`fbm1` 重载和 volume 采样兼容有关；修复 renderer 的 3D texture GLSL 声明后才能补可靠截图。
- 教学定位：放入“程序角色 / SDF 肖像 / Bezier 细节 / 背景深度与 DOF”章节，并标记 restricted-reference；预览器要增加 sampler3D 精度声明和 volume overload 回归样例。

### 质量审计记录

这篇是“程序角色/SDF 肖像”的高级 capstone，不应按黑屏预览降级。缩略图和源码都说明它是完整数学肖像：背景、景深、人物、头发、帽衫、五官和动画都由 SDF/Bezier/程序噪声搭建，没有模型人像资源。

学习拆解要坚持三层镜头结构：Buffer A 渲染桥、森林、雪地和深度，并用低成本 TAA 稳定背景；Buffer B 根据深度做 DOF gather；Image pass 渲染前景女孩并与模糊背景合成。人物部分的 `sdHair`、`sdHoodie`、脸部 `map`、`animTurn`、`animBlink` 体现的是复杂角色如何用局部 SDF、Bezier 曲线和参数动画组织，而不是某个单独 primitive 的炫技。

授权是 iq 严格用途声明，禁止训练 AI 模型和复用分发。知识库只能保留教学解析、链接、截图/缩略图和 renderer 兼容问题记录。索引应额外标注本地预览失败原因：`sampler3D` 精度声明、`fbm1` 重载和 volume 采样兼容，而不是把它归为“无渲染结果”或“资源缺失”。
