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
```

## 简介

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

## 视觉理解

画面是一个程序建模的变色龙趴在显示器背后，地面有棋盘网格，屏幕上显示 Mandelbrot/电视效果。变色龙身体是螺旋尾巴、弯曲躯干和头部组合，整体是带动画和边缘抗锯齿优化的 SDF 角色场景。

原始标签包括：cute, mandelbrot, spiral, antialiasing, checkerboard, animation, edge, chameleon。原始描述强调只在边缘做 antialiasing，并可打开 `SHOW_EDGES` 查看抗锯齿位置。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，没有外部输入。源码开头声明 CC BY-NC-SA 3.0。

建模部分由 `spiralTail()`、`body()`、`head()`、`support()` 和 `map()` 组成。尾巴和身体使用极坐标/对数螺旋形状，头部用多个隐式体组合出眼睛和头型，四肢用改造过的 `sdCapsule()`。`support()` 同时生成显示器支架、背板和地面相关几何，材质 id 用负值区分屏幕、背面、地面、支架等。

性能优化很明确：`intersectSphere()` 先检测射线是否可能碰到变色龙，只有命中包围球时才在 `map()` 中计算高成本角色 SDF；否则只计算地面和显示器。`castRay()` 最多 `RAY_STEP=48` 步，并用 `EDGE_WIDTH` 和 `hmin` 做边缘检测。`calcNormal()` 里额外计算 `Edge`，用于判断是否需要多次 AA。

屏幕内容由 `mandelbrot()` 和 `screen()` 生成，带 RGB shift、水平线和亮度脉冲。`render()` 按材质 id 分支 shading，包含 AO、soft shadow、rim light、glow 和距离雾。`mainImage()` 设置轨道相机，`ANTIALIASING=5` 时只在检测到边缘时继续多采样，避免整屏都做高成本 AA。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 做截图标注：包围球优化、边缘 AA、Mandelbrot 屏幕、螺旋尾巴。
- 与 Mike、其它 SDF 角色条目交叉引用，整理角色建模策略差异。
- 在前端索引里加入 `adaptive-aa`, `character-sdf`, `mandelbrot-screen`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、Bloom、景深、运动模糊、色调映射与风格化后期、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。

学习要点：
- 复杂角色可以先做包围球测试，减少未命中射线的高成本 map() 计算。
- calcNormal() 同时估算 edge metric，可以驱动自适应 AA。
- 场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。
- 屏幕内容可以完全程序化生成，不一定需要外部纹理。

练习方向：
- 第一阶段搭角色级包围球裁剪。未命中包围球时只计算地面、显示器和支架，命中后才进入尾巴、身体、头部和四肢的昂贵 SDF，记录空背景区域步数下降。
- 第二阶段分层复刻 blockout。按 `spiralTail/body/head/support/map` 拆尾巴、身体、头部、四肢、支架和屏幕；每层先用简单体块确认比例。
- 第三阶段细化角色部件。尾巴只关心螺旋曲线，身体只关心弯曲胶囊，头部只关心眼睛和嘴部体块，避免一开始把全部参数揉在一起。
- 第四阶段建立材质 ID 调试。用正负区间管理角色、地面、显示器背板、屏幕和支架，确认每个分支命中稳定，再添加 AO、soft shadow 和 rim light。
- 第五阶段加入程序屏幕。用 Mandelbrot/电视扫描线生成屏幕内容，并和角色材质、地面 checkerboard 分开维护，训练场景内屏幕内容的 pass/函数边界。
- 第六阶段实现边缘自适应 AA。在 `calcNormal()` 旁路输出 edge metric，只在边缘明显像素追加多采样，对比全屏 AA、自适应 AA、无 AA 三种成本。
- 第七阶段做授权和复刻策略。保留“角色 SDF 小工程、包围体裁剪、材质 ID、自适应 AA、程序屏幕”的结构，重新设计原创角色外形和配色。
- 第八阶段整理模板。最终文档应把它沉淀为完整 SDF 小场景模板，而不是只记某个角色外形；授权为 CC BY-NC-SA，复用要按非商业相同方式共享处理。

### 学习拆解与前端展示补充

- 这篇应作为完整 SDF 角色小工程案例。前端要把角色建模、支撑场景、屏幕内容、材质 ID、包围球裁剪、自适应 AA 分成模块。
- 建模层要分开：spiralTail、body、head、limbs/support、screen/ground，各自显示 SDF 距离和材质 id。
- 优化层要可见：包围球命中/未命中、跳过昂贵角色 `map()` 的像素、步数统计和空背景加速。
- AA 层要拆：`Edge` metric、无 AA、全屏 AA、自适应边缘 AA、`SHOW_EDGES` 视图和成本对照。
- 前端展示建议：做成“Shadering Chameleon 角色 SDF 工程页”，包含部件 blockout、材质 id、包围球裁剪、Mandelbrot 屏幕、自适应 AA 和原创角色复刻策略。

## 其他信息

### 可复用技巧

- 复杂角色可以先做包围球测试，减少未命中射线的高成本 `map()` 计算。
- `calcNormal()` 同时估算 edge metric，可以驱动自适应 AA。
- 场景材质 id 用正负区间划分，能把角色、地面、屏幕、支架等材质写在同一 pass。
- 屏幕内容可以完全程序化生成，不一定需要外部纹理。

### 局限

- 模型参数非常手调，不适合直接泛化到任意角色。
- 默认 `ANTIALIASING=5`，尽管有边缘优化，移动端或低端 GPU 仍可能吃紧。
- 授权为 CC BY-NC-SA 3.0，复用时要遵守署名、非商业、相同方式共享。

### 二次复查记录

这个条目应放在“完整 SDF 角色场景”章节。它不是单个距离函数技巧，而是把角色建模、场景支撑、屏幕内容、材质 id、软阴影、AO、rim light 和自适应 AA 组织在一个单 pass 里。它适合让读者理解一个成熟 Shadertoy 角色作品的工程层次。

包围球优化是关键。`intersectSphere` 先判断射线是否可能打到变色龙，没命中时 `map()` 就避免计算昂贵的尾巴、身体和头部 SDF。对复杂角色来说，这比一味减少步数更有指导意义：先用便宜的大包围体裁剪高成本局部，再做细节距离场。

自适应 AA 也值得写进手册。`calcNormal()` 顺便估算 `Edge`，主函数在边缘明显时才继续多采样。这个设计说明抗锯齿不一定要全屏平均投入成本；SDF 场景可以把“哪里需要 AA”从距离/法线变化里推出来。和纯视觉案例相比，本例更像一个小型渲染工程。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的完整 SDF 角色场景和边缘自适应 AA 案例，应放在 geometry.sdf-primitives-composition / character scene engineering 节点。它不是单一角色公式，而是角色建模、屏幕内容、材质 id、包围球裁剪、边缘检测和自适应多采样的组合。

教学拆解应突出工程结构：`spiralTail/body/head/support/map` 分别生成尾巴、躯干、头部、支架/屏幕/地面；`intersectSphere()` 先判断射线是否可能碰到角色，没命中时避免昂贵 SDF；`calcNormal()` 同时估算 `Edge`，主函数只在边缘明显处继续 `ANTIALIASING` 多采样；屏幕内容由 `mandelbrot()/screen()` 程序生成，材质 id 用正负区间区分角色、地面、屏幕和支架。

质量边界：模型和参数高度手调，默认 AA 成本不低，授权为非商业相同方式共享。手册中应把它作为“角色 SDF 小工程”案例，重点学习包围体裁剪和边缘 AA。
