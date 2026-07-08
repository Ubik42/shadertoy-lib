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

## 视觉判断

截图是清爽的等距城市：水面、草地、道路、楼房和小树以 2.5D 方式铺开。画风接近像素/低多边形城市，但实现没有使用 raymarch 或真实几何。

## 代码理解

单 Image pass，输入一张纹理作为 tile noise。代码先定义水、建筑、道路、草地、树木等固定调色板，以及 tile 类型常量。`TileID(tile)` 通过采样 `iChannel0` 决定水/草/岛，再按 tile 坐标每 4 格生成 x/y 道路和交叉口。

主函数把屏幕像素转换成等距坐标：`iso = ((x+2y)/ISO_TILE, (x-2y)/-ISO_TILE)`。同一像素还会计算用于水边界的 `waterIso` 和右移半格的 `isoR`。基础层先绘制水面、岸边阴影、草地、道路和车道线，并根据周围 tile 类型处理海岸接缝。

建筑和树通过手写 painter/zbuffer 完成。`DrawBuilding` 接收候选 building tile 和高度 h，把像素重新投影到建筑局部等距坐标，分别判断 roof、right wall、left wall，并按 `depth=tile.x+tile.y` 更新 `zbuffer`。`DrawTree` 用类似方式画树冠和树干。主函数对 2x2、3x3、4x4、5x5 网格候选楼房依次测试，最后在空草地上画树。

## 重写简介

一个纯 2D 片元实现的等距城市。它用 tile id、等距坐标变换和手写 zbuffer 画出水陆道路、不同高度建筑和树木，不依赖 raymarch、mesh 或 rasterizer。

## 可复用技巧

- 等距 tile 可由屏幕坐标线性变换得到，不必先构建几何。
- 对 2.5D 元素，`tile.x+tile.y` 是简单可用的绘制深度排序依据。
- 水岸、道路和建筑 AO 都可以在 tile 邻域里用规则判断完成，成本很低。

## 局限

- 场景规则固定，建筑类型和城市布局变化有限。
- 手写 zbuffer 只覆盖预设元素，扩展到复杂遮挡需要继续增加规则。

## 二次复查记录

这条应放进“片元内 2.5D 绘制：tile、等距坐标与手写深度”章节。它完全绕开 mesh、raymarch 和真实 rasterizer，而是在 fragment shader 里把屏幕像素反推成等距 tile 坐标，再用规则决定水、草、道路、建筑和树木。

`TileID` 是城市生成的入口：纹理采样给出水/草/岛屿基础，tile 坐标上的周期规则再生成 x/y 道路和交叉口。主函数同时计算 `iso`、`waterIso` 和 `isoR`，分别服务普通 tile、水岸接缝和右移半格的建筑候选。海岸阴影、道路线、建筑 AO 都是邻域 tile id 推出来的。

教学上最值得讲的是 `DrawBuilding` 和 `DrawTree` 的手写 zbuffer。每个候选对象都把像素重新投影到自身局部等距坐标，判断 roof/left/right face 或树冠/树干，再用 `tile.x+tile.y` 更新深度。它是“在一个片元里实现小型 2.5D 绘制管线”的好案例。

## 后续复查重点

- 标签建议：isometric tile、2.5D rendering、manual zbuffer、tile rules、water edge、procedural city。
- 手册中建议拆出“屏幕坐标 -> 等距 tile -> tile 类型 -> 对象候选 -> zbuffer”流程。
- 前端可标注“非 raymarch/非 mesh”，方便和 SDF 城市、体素城市区分。
