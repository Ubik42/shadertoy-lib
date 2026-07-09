# Sphere Gears

```yaml
id: tt2XzG
name: Sphere Gears
author: iq
source_url: https://www.shadertoy.com/view/tt2XzG
local_folder: assets/love-top-1000/000295-tt2XzG-Sphere_Gears
render_sample: artifacts/render-samples/tt2XzG-Sphere_Gears.png
deep_status: reviewed_visual_and_code_restricted_sphere_gears_sdf_sound_quality
```

## 视觉判断

截图是一颗机械齿轮球，多个齿轮嵌在球面上互相咬合，金属和暗色材质交错。画面有较强的高光、阴影和运动模糊感，背景保持暗色，让齿轮球的轮廓很突出。

## 代码理解

Image + Sound 两个 pass。Image 里 `gear` 构造单个球面齿轮：先按时间旋转局部坐标，做环形主体，再用 `dents` 做齿，之后用球壳切片、十字支架、中心轴和小球底座组合成完整齿轮。所有部件都是精确 SDF 或 CSG 组合，而不是普通 displacement，所以 raymarch 步长可以保持稳定。

`map` 的亮点是对称优化。作品视觉上有 18 个齿轮，但代码通过坐标重排、绝对值和 45 度旋转，只评估 4 个代表性齿轮，取最近距离作为结果。外层还用 bounding sphere 限制 `intersect` 的 raymarch 范围，避免在空背景里浪费步数。

着色部分包含法线、AO、soft shadow、金属反射、环境项和 AA/motion blur。Sound pass 用 FM base、脉冲噪声和衰减包络生成机械节奏，与齿轮运动相配。

## 重写简介

一个高度优化的球面齿轮 SDF shader：单个齿轮由环、齿、球壳切片、支架和轴组合而成，整个齿轮球通过对称坐标变换只评估少数代表齿轮，再用 bounding sphere、AO、soft shadow、金属高光和程序音效做成完整机械演示。

## 可复用技巧

- 对称场景不要逐个实例求距离，可以把空间折叠到少数代表坐标里。
- 齿轮齿形可先在 2D 角向分区中构造，再嵌入 3D 局部坐标。
- bounding volume 可以显著减少复杂 SDF 场景的 raymarch 空步。
- 精确 SDF 比 displacement 更适合需要快速、稳定步进的机械造型。

## 局限

- 源码声明了非常严格的使用限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录其技术结构。
- 视觉强依赖作者的精细参数和对称布局，修改齿数或拓扑并不简单。
- Sound pass 与动画节奏绑定，单独复用需要重写时间结构。

## 二次复查记录

这篇适合放在“机械 SDF / 对称优化 / 程序音效”的高级章节。它看起来像 18 个齿轮实例，但真正的学习重点是如何用空间折叠减少实例评估，同时保持齿轮几何是稳定的 SDF/CSG 组合。

单个齿轮由 `gear()` 建立。它先根据时间和上下半球方向旋转局部 `q.xz`，再把 `q.y=abs(q.y)` 做镜像。主体是环形距离，齿由 `dents()` 按 12 分角向区域重复，之后用球壳切片限制齿轮贴在球面附近，再加十字支架、中心轴和基座。

`map()` 的优化非常关键。它先计算中心球，再通过 `rot(p.zy)`、`rot(p.xz)`、`rot(p.yx)`、`abs(p)` 和坐标重排，把球面多个对称方向折叠到 4 个代表空间，只调用 4 次 `gear()`。这就是“视觉实例很多，距离函数少评估”的典型做法。

`intersect()` 先对半径 0.535 的 bounding sphere 做解析求交，只有射线进入外包球才做最多 128 步 raymarch。命中后 `tuvw.yzw` 被当作局部材质坐标采样纹理，AO、soft shadow、金属 Fresnel 和 motion blur AA 让机械边缘显得更硬。

Sound pass 较短但和视觉一致：`base()` 做 FM/脉冲机械基底，`sfx1()`、`sfx2()` 用噪声门控和衰减制造齿轮咔嗒/摩擦感，`mainSound()` 通过 5 次延迟衰减叠加得到机械回声。

## 后续复查重点

- 前端源码重点跳转 `gear()`、`dents()`、`map()` 对称折叠、`intersect()` bounding sphere。
- 可补“18 个可见实例只评估 4 个 gear”的示意图。
- 严格保留 rights-risk 标记，避免把它当可复用资产。

## 质量审计记录

这篇应归入“机械 SDF / 对称折叠 / Sound pass 配套”的高级案例。它不是模型资产，也不是普通 displacement 齿轮球；可见的多个齿轮通过精确 SDF/CSG 和空间对称折叠生成，Sound pass 还同步提供机械节奏。

`gear()` 构造单个球面齿轮：环形主体、角向 `dents()` 齿形、球壳裁切、十字支架、中心轴和小基座都是明确距离场组合。`map()` 再通过坐标旋转、绝对值、重排和镜像，把 18 个视觉方向折叠成少数代表调用，实际只评估约 4 个 gear。

性能结构同样值得学。`intersect()` 先解析求外包球交点，只在射线进入 bounding sphere 后进行最多 128 步 march；反射与 motion blur/AA 都按视觉权重做取舍。Sound pass 用 FM、脉冲噪声和包络做机械咔嗒声，与旋转动画匹配。

源码是 IQ 严格受限作品，明确不允许托管、分发、项目使用或 AI 训练。知识库只保留本地分析和链接式引用，教学书可讲对称折叠与机械 SDF 思路，不能把代码作为可复用资产。
