# Circle pattern

```yaml
id: lss3Df
name: Circle pattern
author: iq
source_url: https://www.shadertoy.com/view/lss3Df
local_folder: assets/love-top-1000/000219-lss3Df-Circle_pattern
render_sample: artifacts/render-samples/lss3Df-Circle_pattern.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 `fwidth` 保持柔和、稳定的边缘。

## 视觉理解

截图是一张双层交错网格图案：青灰色圆角方形和橙色菱形/圆形彼此错半格排列，局部形状根据噪声变大变小，画面有柔和发光和边缘抗锯齿。它看起来像装饰瓷砖或动态图案墙。

## 代码理解与教学拆解

### 当前代码阅读

代码只有一个 image pass。`noise` 从纹理取平滑噪声，`map` 用噪声和时间控制每个格子的半径。`shapes` 是核心，它用可变指数 `p = pow(32.0, r - 0.5)` 构造 superellipse 距离，半径变化时形状会在圆、圆角方、菱形感之间过渡；`fwidth` 被用来做屏幕空间抗锯齿。

主函数分两层格子：teal 层使用 `floor(uv*NUM)`，orange 层使用 `floor(uv*NUM+0.5)` 做半格偏移。两层分别用 `map` 和 `1.0-map` 控制半径，因此颜色和形状会互补地呼吸。最后加轻微噪声扰动和 vignette。

### 教学拆解建议

- 标签建议：受限源码、程序图案、superellipse、双层错位网格、fwidth 抗锯齿、噪声驱动半径。
- 授权处理：只保留文字理解、来源链接和非训练索引；不要把源码片段并入可复用代码库。
- 可在教学书中与 Voronoi、hex tiling、truchet tile 对比，说明“网格组织”和“cell 内 SDF”是两层独立设计。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM。难度 2，定位：核心样本。

学习说明：

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 `fwidth` 保持柔和、稳定的边缘。

学习要点：
- 这篇的重点不是画圆，而是“网格组织 + cell 内 superellipse SDF”的程序纹样结构。
- 半格偏移的双网格能让两层图案交错呼吸，适合铺装、织物、墙面和动态背景。
- Superellipse 指数随噪声变化时，一个 SDF 就能覆盖圆、圆角方和菱形之间的连续过渡。
- 两层半径用 `map` 与 `1-map` 互补驱动，能让青灰层变大时橙色层自然收缩。
- `fwidth` 是细密图案边缘稳定的核心；固定 smoothstep 宽度在缩放时容易闪烁。

练习方向：
- 先实现单层 `fract/floor` 网格，在每个 cell 里画一个圆，并输出 cell id、局部坐标、圆形距离场和边缘 AA 宽度。网格图案的基础是整数 cell id 和 cell 内局部坐标分工明确。
- 把圆改成 superellipse，调指数从菱形、圆形到圆角方，保存形状族对照，理解一个 SDF 如何覆盖多种装饰形态。superellipse 是装饰图案里很实用的连续形状族，适合做瓷砖、织物和 UI 背景。
- 加入第二层半格偏移网格，并让两层半径由 `map` 与 `1-map` 互补变化，观察交错呼吸如何丰富铺装节奏。一层变大时另一层收缩，能让图案保持整体密度和节奏。
- 用噪声驱动半径和指数，再对比固定 `smoothstep` 与 `fwidth` 抗锯齿在缩放、动画和高分辨率下的稳定性。细密图案必须使用屏幕导数稳定边缘，否则缩放时会闪烁。
- 把这套结构改成瓷砖、织物、科技面板三种调色，理解图案结构和主题包装的关系。同一几何语法换色和边缘处理后，可以变成完全不同的设计材料。
- 做缩放测试。把图案放大、缩小、旋转和做透视投影，检查 `fwidth` 边缘是否仍稳定。密集程序纹样最怕在应用场景里发生摩尔纹。
- 做交互参数练习。用一个 slider 同时驱动两层互补半径，另一个 slider 驱动 superellipse 指数，验证图案能在 UI 背景或装饰材质里平滑变体。
- 教学中保留受限源码处理：只做文字理解、来源链接和非训练索引，不把源码片段并入可复用库。可学习的是网格组织和 superellipse SDF 方法。

### 学习拆解与前端展示补充

- 学习入口应是“网格组织 + cell 内 superellipse”。这篇不是单纯圆形图案，而是用两层半格错位网格和可变指数 superellipse 生成动态装饰纹样。
- 前端应提供 cell 检查器：第一层 cell id、第二层半格偏移 cell id、局部坐标、噪声 `map`、互补半径 `1-map`、superellipse 指数、distance 和 `fwidth` AA 宽度。
- 调试图建议包括单层圆、superellipse 形状族、双层互补、噪声半径、固定 smoothstep AA、`fwidth` AA、缩放/旋转稳定性和最终配色图。
- 可交互参数建议包括网格密度、半格偏移、半径、superellipse 指数、噪声速度、AA 强度、两层配色、vignette 和受限源码提示。应支持瓷砖/织物/UI 背景 preset。
- 前端展示建议：详情页做“程序纹样组件”面板，左侧最终图，右侧按 grid、shape、AA、color 四组开关；放大镜模式展示 `fwidth` 对细密边缘稳定性的作用。

## 其他信息

### 可复用技巧

- 半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。
- superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。
- `fwidth` 是这类细密图案抗锯齿的关键。

### 局限

- 源码声明限制托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖噪声纹理输入。

### 二次复查记录

这条应放在“程序图案 / superellipse 铺装 / 屏幕空间抗锯齿”的学习支线里，而不是只按“圆形图案”归类。它的关键不是画圆，而是把一个网格 cell 内的局部坐标喂给可变指数的 superellipse 距离函数：指数小时偏菱形/圆形，指数大时偏圆角方块。这样一个距离函数就能覆盖多种装饰形态，比给每种图案单独写分支更适合做程序纹样库。

值得讲清楚的是两层网格的互补关系。第一层用 `floor(uv*NUM)` 定位 cell，第二层用 `floor(uv*NUM + 0.5)` 做半格偏移；两层的半径又分别由 `map` 与 `1.0 - map` 驱动，所以画面会出现青灰层变大时橙色层收缩的呼吸节奏。`fwidth` 在这里不是细节，而是核心：细密网格如果只用固定 smoothstep 宽度，会随分辨率和缩放产生闪烁；用屏幕导数后，边缘厚度能跟像素 footprint 对齐。

这条的教学亮点是“用很小的局部 SDF 组织大面积图案”。它适合放在 shader 学习手册的 2D pattern 早中段：学生已经理解 `fract/floor` 网格切分后，再学习如何把 cell 内形状从硬圆升级为可控的 superellipse 族。

### 质量审计记录

审计结论：这篇应归入 2D pattern fundamentals / superellipse cell SDF / restricted educational reference。它不是单纯画圆，而是用可变指数 superellipse 在网格 cell 内控制圆、圆角方和菱形之间的连续过渡。

教学手册中建议放在 `fract/floor` 网格之后：`NUM=9` 定义双层网格，青灰层用 `floor(uv*NUM)`，橙色层用 `floor(uv*NUM+0.5)` 做半格错位；`map` 用纹理噪声驱动半径，另一层用 `1.0-map` 做互补；`shapes` 中 `p=pow(32.0,r-0.5)` 控制 superellipse 指数，`fwidth(d)` 负责屏幕空间抗锯齿。

质量边界：源码声明限制托管、展示、分发、商业/非商业项目、NFT 和神经网络训练。知识库只能保留文字理解、链接和未改截图层面的教育索引，不应把源码片段并入可复用模板。
