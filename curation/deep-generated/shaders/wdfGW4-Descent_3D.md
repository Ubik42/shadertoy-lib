# Descent 3D

```yaml
id: wdfGW4
name: Descent 3D
author: mhnewman
source_url: https://www.shadertoy.com/view/wdfGW4
local_folder: assets/love-top-1000/000232-wdfGW4-Descent_3D
render_sample: artifacts/render-samples/wdfGW4-Descent_3D.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫蓝色赛博城市的高空俯冲视角。画面里有密集方形高楼、横向蓝色窗带、霓虹竖牌和粉紫雾气，视角像从楼群之间向下滑落。它不是传统室内 Descent 迷宫，而是把 grid marching 用到城市峡谷里。

## 代码理解

`castRay` 是核心，它从相机所在 block 开始，用 3D grid marching/DDA 穿过楼群格子，返回命中距离、建筑高度偏移和命中的面向。楼的位置和高度来自 hash/noise，因此城市没有模型数据。命中后 `window` 根据局部坐标和高度生成横向窗带，`addSign` 依据楼块 hash 随机挂出发光广告牌。

环境氛围由距离雾和水平光束叠加。`addLight` 在多个高度平面上计算穿过城市的彩色光带，主函数把四个方向的光束加回画面，再用雾色混合远处楼群。顶部的 `FAST_DESCENT` 与 `BLACK_AND_WHITE` 是两个可选模式，说明作者把这个 shader 当作 Descent 2D 版本的 3D 扩展实验。

## 重写简介

一个基于 grid marching 的程序化霓虹城市俯冲 shader。它用哈希生成楼块高度、窗带和竖向招牌，用 DDA 穿越城市格子求交，再叠加紫蓝雾和水平光束，形成高速下降穿楼群的赛博夜景。

## 可复用技巧

- 城市楼群适合用网格 DDA 求交，比逐个 box raymarch 更直接。
- 楼块 hash 可以同时驱动高度、窗色、招牌出现概率和广告样式。
- 多个固定高度的光束能快速增强城市体积感。
- 可选宏保留不同速度/调色版本，方便后续批量实验。

## 局限

- 源码中未看到明确许可声明。
- 几何主要是格子楼块，不适合归为自由形态建筑建模。
- 画面强依赖雾和霓虹调色，换色后识别度会下降。

## 二次复查记录

Descent 3D 是“用网格 DDA 穿越程序化城市峡谷”的样本。它看上去像 SDF 霓虹城市，但核心求交并不是对每栋楼做传统 sphere tracing，而是沿 block 网格逐格穿行。教学定位应是 grid marching city / procedural cyberpunk composition。

`castRay` 从相机所在格子开始，计算射线进入下一个 x/y 网格边界所需距离，逐格推进并测试当前 block 的建筑高度、侧面和楼顶。楼高来自 `hash1(block)` 与距离中心的衰减，城市因此有随机天际线但仍围绕中心形成可读构图。这个方法比逐个 box 遍历更适合无限城市：楼块天然落在规则网格上，DDA 只访问射线真正穿过的格子。

视觉复杂度来自命中后的程序化贴花，而不是真实模型数量。`window` 按局部楼面坐标生成横向窗带，颜色和亮灭受 hash 控制；`addSign` 在楼块上随机挂出发光竖牌；`addLight` 在多个高度平面上叠加水平光束。雾色把远楼压成紫蓝块面，近处窗带和招牌提供城市尺度细节。

独特亮点是“结构简单，城市感强”：几何只是哈希楼块，但 DDA、窗带、招牌、光束和雾一起让观众相信镜头在高速下坠。学习时可以把它和 repeated SDF tunnel 区分开：这里的空间组织是格子导航和 block 命中，更接近体素/瓦片城市。

## 后续复查重点

- 教学书中和 Neon World、cityscape 类条目对照：grid city、SDF corridor、heightfield city 的空间组织差异。
- 可补 DDA 穿格子的二维示意，用于解释为什么它适合城市楼块。
- 前端标签建议补 grid-marching-city、procedural-neon-windows、cyberpunk-descent。
## 质量审计记录

审计结论：这篇应归入 grid-marching city / procedural neon signage / voxel-block composition。它不是常规 SDF 城市，也不是加载模型的 cityscape；核心是 `castRay` 沿楼块网格逐格推进，在命中的 block 内再解析楼体、窗带和招牌。

教学手册中建议把 DDA 穿格子画成二维示意：射线从当前 `block=floor(eye.xy)` 出发，比较到下一个 x/y 边界的距离，逐格访问；每个 block 用 hash 决定高度、局部盒体、招牌朝向、窗户尺寸和亮灭。`window` 负责楼面条带细节，`addSign` 生成霓虹广告牌字符，`addLight` 在固定高度叠加水平光束，雾把远处城市压成紫蓝层次。

质量边界：源码未见明确许可证，描述中说明它复用 Glow City 的 grid marching engine。学习书中应把它和 SDF 隧道、heightfield 城市、真实 mesh 城市区分开，它更接近“规则网格中的解析建筑系统”。
