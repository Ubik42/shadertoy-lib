# Shadering Chameleon V2.0

```yaml
id: Msc3z8
name: Shadering Chameleon V2.0
author: iapafoto
source_url: https://www.shadertoy.com/view/Msc3z8
local_folder: assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0
thumbnail: assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_chameleon_cc_by_nc_sa
draft_source: curation/generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md
```

## 视觉判断

画面是一个程序建模的变色龙趴在显示器背后，地面有棋盘网格，屏幕上显示 Mandelbrot/电视效果。变色龙身体是螺旋尾巴、弯曲躯干和头部组合，整体是带动画和边缘抗锯齿优化的 SDF 角色场景。

原始标签包括：cute, mandelbrot, spiral, antialiasing, checkerboard, animation, edge, chameleon。原始描述强调只在边缘做 antialiasing，并可打开 `SHOW_EDGES` 查看抗锯齿位置。

## 代码理解

这是单 Image pass，没有外部输入。源码开头声明 CC BY-NC-SA 3.0。

建模部分由 `spiralTail()`、`body()`、`head()`、`support()` 和 `map()` 组成。尾巴和身体使用极坐标/对数螺旋形状，头部用多个隐式体组合出眼睛和头型，四肢用改造过的 `sdCapsule()`。`support()` 同时生成显示器支架、背板和地面相关几何，材质 id 用负值区分屏幕、背面、地面、支架等。

性能优化很明确：`intersectSphere()` 先检测射线是否可能碰到变色龙，只有命中包围球时才在 `map()` 中计算高成本角色 SDF；否则只计算地面和显示器。`castRay()` 最多 `RAY_STEP=48` 步，并用 `EDGE_WIDTH` 和 `hmin` 做边缘检测。`calcNormal()` 里额外计算 `Edge`，用于判断是否需要多次 AA。

屏幕内容由 `mandelbrot()` 和 `screen()` 生成，带 RGB shift、水平线和亮度脉冲。`render()` 按材质 id 分支 shading，包含 AO、soft shadow、rim light、glow 和距离雾。`mainImage()` 设置轨道相机，`ANTIALIASING=5` 时只在检测到边缘时继续多采样，避免整屏都做高成本 AA。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

## 可复用技巧

- 复杂角色可以先做包围球测试，减少未命中射线的高成本 `map()` 计算。
- `calcNormal()` 同时估算 edge metric，可以驱动自适应 AA。
- 场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。
- 屏幕内容可以完全程序化生成，不一定需要外部纹理。

## 局限

- 模型参数非常手调，不适合直接泛化到任意角色。
- 默认 `ANTIALIASING=5`，尽管有边缘优化，移动端或低端 GPU 仍可能吃紧。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

## 后续复查重点

- 做截图标注：包围球优化、边缘 AA、Mandelbrot 屏幕、螺旋尾巴。
- 与 Mike、其它 SDF 角色条目交叉引用，整理角色建模策略差异。
- 在前端索引里加入 `adaptive-aa`, `character-sdf`, `mandelbrot-screen`。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md`
- Local folder: `assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0`
- Thumbnail: `assets/love-top-1000/000126-Msc3z8-Shadering_Chameleon_V2.0/thumbnail.jpg`
