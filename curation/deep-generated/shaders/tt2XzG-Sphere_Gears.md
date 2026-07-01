# Sphere Gears

```yaml
id: tt2XzG
name: Sphere Gears
author: iq
source_url: https://www.shadertoy.com/view/tt2XzG
local_folder: assets/love-top-1000/000295-tt2XzG-Sphere_Gears
render_sample: artifacts/render-samples/tt2XzG-Sphere_Gears.png
deep_status: reviewed_visual_and_code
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

