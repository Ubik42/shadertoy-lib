# Enscape Cube

```yaml
id: 4dSBDt
name: Enscape Cube
author: ThomasSchander
source_url: https://www.shadertoy.com/view/4dSBDt
local_folder: assets/love-top-1000/000432-4dSBDt-Enscape_Cube
thumbnail: assets/love-top-1000/000432-4dSBDt-Enscape_Cube/thumbnail.jpg
render_sample: artifacts/render-samples/4dSBDt-Enscape_Cube.png
deep_status: reviewed_visual_and_code_ocean_cloud_cube_taa_preview_gap
```

## 简介

一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外渲染画面”，而不是某个孤立公式。

## 视觉理解

缩略图是一张完成度很高的海面渲染：近景是粗糙起伏的蓝灰海浪，中景有一个黄色 Enscape 立方体 logo 浮在水面上，立方体下方和周围有橙色反射/折射，远处地平线接体积云和亮蓝天空。它的重点不是单独的海面或云，而是“海水、云天、漂浮物、反射、折射、泡沫、TAA 后处理”一起组成可信户外渲染器。

本地截图是黑屏，渲染日志出现 `textureLod` 重载相关编译错误，因此当前图不能代表原效果。源码注释也提到某些 Chrome/WebGL 环境有编译问题；这个作品还依赖 volume 纹理、多个 buffer 和 TAA 高频反馈，离线预览必须先解决兼容性。

## 代码理解与教学拆解

### 当前代码阅读

这是多 pass 工程型 shader。Buffer A 是主场景，包含云、海水、天空、立方体、反射和水面相互作用。`clouds` 使用 weather/noise 纹理建云密度：先用大尺度 weather map 决定云团覆盖，再用 3D fbm 切出云边；`skyRay` 沿大气层 raymarch 云并用 `lightRay` 从采样点朝太阳方向估计透射光，phase function 使用作者拟合的云散射曲线。

水面来自 TDM Seascape 风格的 `sea_octave` 和 `mapWater`。`heightMapTracing` 用海面高度函数做迭代交点查找，`getNormalWater` 用高度差分求法线。`getSeaColor` 是海面可信度的核心：它先算菲涅尔，再决定反射天空还是反射立方体；如果 ray 命中水下/水面附近的 cube，还会走折射路径，把黄色立方体颜色按水体吸收混入海水。泡沫由法线和 cube 入口附近的距离场共同控制。

立方体不是模型资源，而是 `map` 中多个 round box SDF 拼出的 2x2x2 logo。`setupCubeForm` 采样三个局部水面高度，估算 X/Z 方向的波面倾斜，再更新 `cubeForm` 和 `Yelevation`，让 cube 像被海浪托起来一样轻微倾斜。这个做法不是严格刚体浮力，但视觉上足够让物体和海面绑定。

后处理也很工程化。Buffer B 做随机圆盘 bloom、ACES tonemap 和轻微自动曝光。Buffer C 做 Marco Salvi 风格的 TAA：把当前帧和历史帧转到 YCoCg，用邻域均值/方差 clamp 历史，再 0.95 混合。Image pass 只做最终色差和 vignette。整条链路接近真实实时渲染器的分层思路。

### 教学拆解

### 1. 主场景先分成天空、海面、物体三条 ray 路径

Buffer A 的主函数先判断 ray 是否看天空、是否命中 cube、是否命中海面。天空走 `skyRay`，cube 走 SDF raymarch + 材质，海面走 `heightMapTracing` + 水面 shading。这个分流很重要：综合场景不是一个巨大的通用 renderer，而是针对主体类型走最合适的求交方式。

### 2. 体积云负责“环境真实感”

云层不是背景贴图。`skyRay` 进入云层高度范围后逐步采样 density，遇到云密度就调用 `lightRay` 向太阳方向走几步，估计光被云吸收多少。云的形状来自 weather + fbm，云的亮暗来自日光透射和散射相函数。缩略图天空的厚重云影和蓝天过渡都来自这一层。

### 3. 海水可信度来自反射对象切换

水面法线决定反射方向，菲涅尔决定反射强度。反射 ray 如果打到 cube，就用 `renderCubeFast` 作为反射颜色；否则用 `skyRay` 作为反射天空。这样海水不只是反射环境图，而是能反射场景里的黄色 cube。这个关系是缩略图中橙色倒影成立的关键。

### 4. 漂浮姿态是视觉近似，不是物理模拟

`setupCubeForm` 只采样几个水面点，估算波面倾斜和平均高度，然后旋转/抬升 cube。它没有速度、质量、浮力和角动量，但观众看到的是“物体随波面倾斜”。这种局部高度采样法很适合 shader demo：便宜、稳定、足够解释视觉关系。

### 5. TAA 让高频海浪和云稳定

海面、云和随机 bloom 都有大量高频细节。Buffer C 的 YCoCg TAA 用邻域方差 clamp 防止历史拖影，再强混合历史帧稳定噪声。源码注释说 TAA 需要高 FPS，这也解释了为什么离线低帧预览和原站交互体验可能差很多。

### 6. 后处理被拆成可替换层

Buffer B 做 bloom / ACES / exposure，Image 做色差 / vignette。主渲染不直接管这些显示风格，因此调试时可以先关后处理看 Buffer A，再逐层打开。对知识库前端来说，最好提供 Buffer A、Buffer B、Buffer C 和 Image 四层预览。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：水体与海面、云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：综合案例。

学习说明：

一个海面体积云与漂浮立方体的综合渲染器。它把程序海浪、体积云散射、天空反射、菲涅尔水面、SDF 立方体、水下折射、泡沫、bloom、ACES 和 TAA 组合起来，目标是表现一个在海面上漂浮并被云天环境反射的 Enscape logo 场景。学习价值在于“如何把多个成熟技术块接成一个统一的户外渲染画面”，而不是某个孤立公式。

学习要点：
- 水面反射可以在 skyRay 和 SDF 场景之间切换，得到环境与物体共同反射。
- 浮体姿态可由局部水面高度采样估算，不必模拟刚体。
- 体积云、海面、物体、后处理按 pass/函数分层，能让大型 shader 保持可调试。
- YCoCg + 邻域方差 clamp 是 TAA 中常见的历史限制方法。

练习方向：
- 画出 Buffer A/B/C/Image 的数据流，标出体积云、海面、cube、bloom、TAA 和最终后期的边界；同时记录当前本地编译/预览受 `textureLod` 或 volume 输入影响的风险点。
- 先禁用 Buffer B/C/Image 后期，只让 Buffer A 独立出图，确认 `clouds/skyRay/lightRay`、`mapWater/heightMapTracing` 和 `renderCube` 主渲染链路有效。
- 给 `skyRay`、cube 反射、水下折射、泡沫、体积云和海面法线分别加调试色，定位反射/折射路径在哪里汇合，以及哪些路径依赖天气/噪声/volume 资源。
- 采样局部水面高度估算 cube 姿态，比较这种视觉近似和真实刚体/浮力模拟的差异；记录采样点数量、倾斜稳定性和泡沫接触关系。
- 逐层关闭 bloom、ACES、自动曝光、YCoCg TAA clamp、色差和 vignette，记录大型 shader 调试顺序、历史帧依赖和单帧截图局限。
- 做运行修复路线记录。先检查 `textureLod` 重载和 volume atlas，再检查 Buffer A 单帧，最后恢复 TAA 历史；每一步都对应一张预览图。黑屏状态也要能给出可复查的定位路径。
- 做场景模块替换。把 cube 换成简单球、把海面换成平面、把云换成纯天空，确认综合场景各模块是否独立可运行。大型 shader 的可维护性来自模块隔离。
- 教学中把它拆成综合自然渲染工程案例：体积云、海面反射折射、SDF 漂浮体、TAA 和 bloom 都要能独立预览，不能只评价最终 Image。
- 增加 pass graph inspector。显示 Buffer A 主渲染、Buffer B bloom/ACES/exposure、Buffer C YCoCg TAA、Image 色差/vignette 的输入输出和历史依赖。
- 做主渲染路径剥离。分别展示 `skyRay` 云层、大气天空、`heightMapTracing` 海面、SDF cube、反射 cube、折射 cube、泡沫和最终 Buffer A。
- 建海面-漂浮体耦合面板。显示局部水面高度采样点、cube 倾斜、`Yelevation`、反射方向、折射路径和泡沫距离场，说明这是视觉近似而不是刚体浮力模拟。
- 做运行风险诊断页。记录 `textureLod`、volume/噪声资源、Buffer A 单独出图、TAA 历史帧和黑屏编译问题的排查顺序，避免只用最终 Image 判断作品。
- 前端展示建议：提供 pass-graph viewer、Buffer A/B/C/Image previews、cloud/sea/cube path toggles、floating-cube water-coupling inspector、TAA history clamp debug、compile-risk badge 和“综合自然渲染工程非单一海面 shader”提示。

## 其他信息

### 可复用技巧

- 水面反射可以在 `skyRay` 和 SDF 场景之间切换，得到环境与物体共同反射。
- 浮体姿态可由局部水面高度采样估算，不必模拟刚体。
- 体积云、海面、物体、后处理按 pass/函数分层，能让大型 shader 保持可调试。
- YCoCg + 邻域方差 clamp 是 TAA 中常见的历史限制方法。
- 前端复查大型 shader 时应允许查看中间 buffer，而不是只看最终 Image。

### 局限

- 当前本地 WebGL 编译失败，需要兼容 `textureLod` / volume 纹理 后再复核截图。
- 代码量大且混用多来源技术，适合拆分成云、水、反射、TAA 子文档。
- 作者注释也提到某些 Chrome 环境有编译问题。
- 这不是通用海洋物理模拟；海浪、浮体和泡沫都服务于固定镜头的可信表现。
- TAA 对帧率和历史稳定性敏感，批量截图单帧不一定能展示最终质量。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 200 复查候选；体积云、海面、TAA、bloom 和 `textureLod`/volume 输入都让本地单帧容易失败。
- Pass / 状态结构：Buffer A 是主渲染器，包含 `clouds`/`skyRay`/`lightRay` 体积云、`sea_octave`/`mapWater`/`heightMapTracing` 海面、`renderCube` 漂浮立方体和水面反射；Buffer B 做 bloom、ACES 和自动曝光；Buffer C 做 YCoCg clamp TAA；Image 做色差和 vignette。
- 资源判断：没有传统模型资源；Enscape cube 是 SDF 组合立方体，外部依赖主要是 weather/noise 纹理和 volume 噪声。
- 预览边界：黑屏与源码注释里的 Chrome 编译问题一致，优先看 `textureLod` 重载、volume 纹理 和 Buffer A 是否能独立出图。
- 教学定位：放入“综合自然渲染 / 海面反射折射 / 体积云 / 工程后处理链”章节；后续先禁用后处理只渲染 Buffer A，再分别输出云层、海面、cube 反射路径。

### 质量审计记录

本条不适合作为单一“天空大气散射”分类。画面主体是海面、体积云和漂浮 Enscape 立方体的综合场景，学习路线应放在“完整作品组织/综合自然渲染”作为 capstone；视觉筛选主类更接近“海面_海浪”，辅助为云层、大气散射、反射折射、后处理 TAA。

它的教学价值在系统集成：Buffer A 同时处理天空云层、海面高度场、SDF cube、海水反射/折射和泡沫；Buffer B 做 bloom、ACES 和自动曝光；Buffer C 做 YCoCg TAA；Image 做色差和暗角。这个结构适合展示大型 shader 如何拆成主渲染、显示映射、时间稳定和最终风格四层。

当前黑屏不应降低它的知识价值，但必须标注为运行风险。源码自己提示 Chrome 编译兼容问题，旧截图也显示 `textureLod`/volume 组合失败。后续调试顺序应是：先只跑 Buffer A 并关闭后处理，再检查 volume 纹理 atlas 和 `textureLod` 重载，最后恢复 TAA 历史帧。

二次开发时不要直接从 Image pass 改颜色。想改海面，应动 `mapWater/getSeaColor`；想改立方体，应动 `map/renderCube/setupCubeForm`；想改电影感，应动 Buffer B/C 和 Image。这个分层说明比单个公式更重要。
