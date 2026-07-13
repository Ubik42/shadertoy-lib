# Isometric City 2.5D

```yaml
id: MljXzz
name: Isometric City 2.5D
author: knarkowicz
source_url: https://www.shadertoy.com/view/MljXzz
local_folder: assets/love-top-1000/000164-MljXzz-Isometric_City_2.5D
render_sample: artifacts/render-samples/MljXzz-Isometric_City_2.5D.png
deep_status: reviewed_visual_and_code
```

## 简介

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

## 视觉理解

截图是清爽的等距城市：水面、草地、道路、楼房和小树以 2.5D 方式铺开。画风接近像素/低多边形城市，但实现没有使用 raymarch 或真实几何。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理作为 tile noise。代码先定义水、建筑、道路、草地、树木等固定调色板，以及 tile 类型常量。`TileID(tile)` 通过采样 `iChannel0` 决定水/草/岛，再按 tile 坐标每 4 格生成 x/y 道路和交叉口。

主函数把屏幕像素转换成等距坐标：`iso = ((x+2y)/ISO_TILE, (x-2y)/-ISO_TILE)`。同一像素还会计算用于水边界的 `waterIso` 和右移半格的 `isoR`。基础层先绘制水面、岸边阴影、草地、道路和车道线，并根据周围 tile 类型处理海岸接缝。

建筑和树通过手写 painter/zbuffer 完成。`DrawBuilding` 接收候选 building tile 和高度 h，把像素重新投影到建筑局部等距坐标，分别判断 roof、right wall、left wall，并按 `depth=tile.x+tile.y` 更新 `zbuffer`。`DrawTree` 用类似方式画树冠和树干。主函数对 2x2、3x3、4x4、5x5 网格候选楼房依次测试，最后在空草地上画树。

### 教学拆解建议

- 标签建议：isometric tile、2.5D rendering、manual zbuffer、tile rules、water edge、procedural city。
- 手册中建议拆出“屏幕坐标 -> 等距 tile -> tile 类型 -> 对象候选 -> zbuffer”流程。
- 前端可标注“非 raymarch/非 mesh”，方便和 SDF 城市、体素城市区分。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：风格化插画、海报、笔触与非真实感渲染、Hash、随机、噪声与 fBM。难度 4，定位：核心样本。

学习说明：

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

学习要点：
- 等距 tile 可由屏幕坐标线性变换反推，不需要 mesh、raymarch 或真实 rasterizer。
- `TileID` 把噪声纹理和周期道路规则结合，先决定水、草、道路、岛屿等基础城市层。
- 水岸、道路边线、建筑 AO 和海岸接缝都可以通过邻域 tile id 规则判断，成本远低于 3D 几何。
- `DrawBuilding/DrawTree` 把当前像素投回对象局部等距坐标，再判断 roof/left/right face 或树冠/树干。
- `tile.x+tile.y` 是简单但有效的 2.5D 深度排序依据，手写 zbuffer 让多个候选建筑和树能正确遮挡。

练习方向：
- 实现屏幕坐标到等距 tile 坐标的转换，并用颜色显示 tile id、局部 uv、棋盘边界和右移半格候选坐标。等距城市的第一步是反推当前像素可能属于哪些 tile，而不是从 3D 几何投影过来。
- 写 `TileID` 规则：用噪声决定水/草/岛屿，再按 x/y 周期添加道路、交叉口和空地，先只输出平面地图。平面地图决定城市语法，建筑和树木只是后续对象层。
- 画基础水岸、草地、道路和车道线，再用邻域 tile id 做海岸阴影、道路接缝和建筑 AO，理解 2.5D 风格里的低成本邻域规则。很多细节不需要真实几何，只要看相邻 tile 类型即可。
- 实现 `DrawBuilding` 候选对象函数，把当前像素投回对象局部等距坐标，判断 roof/left/right face 并用 `tile.x+tile.y` 手写 zbuffer。遮挡顺序不是硬件深度，而是片元里维护的排序值。
- 用同一套 zbuffer 规则加入树冠/树干和不同尺寸建筑，记录这个片元内绘制管线扩展到复杂遮挡时需要增加哪些规则。它是 fragment shader 手写 tile renderer，不是 mesh、raymarch 或真实 rasterizer。
- 做候选 tile 覆盖测试。让每个像素尝试当前 tile、邻近 tile、右移半格 tile 的候选对象，观察少搜候选时建筑边缘和遮挡会缺失在哪里。2.5D 绘制的难点是候选集，而不是真 3D 求交。
- 做风格扩展。保持同一 tile renderer，替换道路规则、建筑高度分布、水岸颜色和树木密度，生成海岛、工业区、住宅区三种小城。这样能把渲染管线和城市语法分开学习。
- 文档中明确它是纯 2D 片元 tile renderer，不依赖 mesh、raymarch 或 rasterizer。扩展任意对象时需要继续手写局部绘制和 zbuffer 规则。

### 学习拆解与前端展示补充

- 这篇应作为片元内 2.5D 等距 tile renderer 案例。前端第一屏要标明非 mesh、非 raymarch、非真实 rasterizer。
- 坐标链路要可视化：屏幕 uv、等距 `iso`、`waterIso`、右移半格 `isoR`、tile id、tile local uv 和候选对象范围。
- 城市语法要分层：水/草/道路/岛屿基础地图、海岸接缝、道路边线、建筑 AO、建筑候选、树木候选逐项开关。
- 手写 zbuffer 是重点：`DrawBuilding/DrawTree` 的局部投影、roof/left/right face、`tile.x+tile.y` 深度、zbuffer 更新和遮挡失败例都应展示。
- 前端展示建议：做成“Isometric City 2.5D 片元渲染页”，包含坐标反推、TileID 规则、邻域接缝、候选对象覆盖、手写 zbuffer 和城市风格扩展预设。

## 其他信息

### 可复用技巧

- 等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。
- 对 2.5D 元素，`tile.x+tile.y` 是简单可用的绘制深度排序依据。
- 水岸、道路和建筑 AO 都可以在 tile 邻域里用规则判断完成，成本很低。

### 局限

- 场景规则固定，建筑类型和城市布局变化有限。
- 手写 zbuffer 只覆盖预设元素，扩展到复杂遮挡需要继续增加规则。

### 二次复查记录

这条应放进“片元内 2.5D 绘制：tile、等距坐标与手写深度”章节。它完全绕开 mesh、raymarch 和真实 rasterizer，而是在 fragment shader 里把屏幕像素反推成等距 tile 坐标，再用规则决定水、草、道路、建筑和树木。

`TileID` 是城市生成的入口：纹理采样给出水/草/岛屿基础，tile 坐标上的周期规则再生成 x/y 道路和交叉口。主函数同时计算 `iso`、`waterIso` 和 `isoR`，分别服务普通 tile、水岸接缝和右移半格的建筑候选。海岸阴影、道路线、建筑 AO 都是邻域 tile id 推出来的。

教学上最值得讲的是 `DrawBuilding` 和 `DrawTree` 的手写 zbuffer。每个候选对象都把像素重新投影到自身局部等距坐标，判断 roof/left/right face 或树冠/树干，再用 `tile.x+tile.y` 更新深度。它是“在一个片元里实现小型 2.5D 绘制管线”的好案例。

### 质量审计记录

审计结论：这是一个片元内 2.5D 等距城市绘制案例，依赖一张噪声/随机纹理输入。源码没有明确统一许可证。它的价值在于展示 fragment shader 也可以手写 tile 渲染管线，而不依赖 mesh、raymarch 或真实 rasterizer。

教学拆解应按渲染管线组织：屏幕坐标先反推 `iso` tile 坐标，`TileID` 用纹理和周期规则决定水、草、道路、岛屿，再由邻域 tile 处理水岸、道路和 AO。建筑/树木部分用候选对象遍历和 `tile.x+tile.y` 手写 zbuffer 完成遮挡排序。

质量边界：规则城市变化有限，遮挡系统只覆盖预设建筑和树；扩展到任意对象需要继续增加绘制规则。学习手册中应把它归入 2.5D/tile rendering，而不是程序化 3D 城市。
