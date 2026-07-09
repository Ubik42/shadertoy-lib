# h e e e l i x

```yaml
id: 4sVczV
name: h e e e l i x
author: tdhooper
source_url: https://www.shadertoy.com/view/4sVczV
local_folder: assets/love-top-1000/000313-4sVczV-h_e_e_e_l_i_x
render_sample: artifacts/render-samples/4sVczV-h_e_e_e_l_i_x.png
deep_status: reviewed_visual_and_code_helix_path_local_sdf_outline_quality
```

## 视觉判断

截图是一个卡通/玩具质感的粗管螺旋，青紫色金属/车漆高光，黑色描边很明显，背景也是紫色调。形体像一根被卷成多圈的软管或螺旋弹簧，并且局部有“展开/解压”的动画意图。

## 代码理解

单 Image pass。核心不是普通 torus repetition，而是显式建立 helix 坐标系。`closestHelix` 把点转到极坐标，求它到重复螺旋线的最近点；`pModHelix` 再把世界点投影到沿螺旋的局部坐标 `(x,y,z)`，于是后续可以像画直管一样画螺旋管。

`unzip` 和 `addPipe` 控制动画：根据时间、螺旋方向和局部位置决定一段管子是方形截面、圆形截面还是过渡状态。`unzipHelixModel` 把点先变到 helix 坐标，再按 `anim(time, step)` 给不同层级做展开。`raymarch` 里还记录靠近但未命中的轮廓段，用 `shadeOutline` 生成黑描边，因此画面有 GIF/卡通竞赛作品的清晰边界。

## 重写简介

一个把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 helix shader。它求点到重复螺旋线的最近点，把螺旋展开为可绘制的管道坐标，再用时间控制管道截面从方形到圆形的“解压”动画，并叠加黑色轮廓和车漆式高光。

## 可复用技巧

- 对复杂路径建模时，先求最近路径点和局部切线/法线，比直接写全局 SDF 更清晰。
- 螺旋可以转成“沿路径长度 + 截面坐标”的局部空间，再复用普通管道/盒子 SDF。
- 在 raymarch 中检测 `currentDist > lastDist && currentDist < OUTLINE` 可做轮廓捕捉。
- `ANOTHER_LEVEL` 暗示这个结构可以递归深入，适合做螺旋内嵌螺旋的分形动画。

## 局限

- 视觉强依赖固定 camera matrix 和调参 GUI 变量，不是通用 helix 组件。
- 螺旋局部坐标的数学比普通 SDF primitive 更难直接迁移。
- 作为 GIF comp 作品，代码更偏效果和动画循环，不是严格物理模型。

## 二次复查记录

h e e e l i x 是“沿复杂路径建立局部坐标再做 SDF”的重点样本。它不是把 torus 简单重复成螺旋，而是先求点到螺旋曲线的最近点，再把世界点转换成沿螺旋长度、截面横向、截面法向组成的局部坐标。这个思路对管道、轨道、线缆、DNA 螺旋和路径动画都很有教学价值。

`closestHelix` 先把点转到极坐标，把螺旋看成极坐标平面中的重复斜线；`closestPointOnRepeatedLine` 在这个平面中求最近重复线，再转回笛卡尔坐标。`pModHelix` 随后用最近点、法线和切线构建局部坐标。到了这个局部空间，螺旋管就可以像普通直管一样用 `length(p.yz)-.5` 或 `fBox2(p.yz, ...)` 建模。

动画层通过 `pModHelixScale`、`pModHelixUnwrap` 和 `unzipHelixModel` 控制多层螺旋逐步解开。`addPipe` 在方形截面和圆形截面之间混合，因此画面里有“压缩/展开”的玩具感。轮廓不是后处理 Sobel，而是在 raymarch 中检测距离从变小到变大的临界段，用 `shadeOutline` 插入黑描边，这让卡通边界跟随 SDF 轮廓。

复用时最值得抽出的不是整套 GUI 参数，而是“路径坐标化”这层。先用一条路径定义局部 frame，再在局部截面空间建模，是很多复杂程序形体的通用办法。相机、颜色和 GIF 循环可以全部替换。

## 后续复查重点

- 教学书中应和 torus repetition、Bezier tube、raymarch path deformation 对照，说明路径局部空间的优势。
- 可补“world point -> polar helix -> closest point -> local cross-section”的示意图。
- 前端标签建议增加 helix-sdf、path-local-modeling、cartoon-outline。

## 质量审计记录

这篇应归入“路径局部坐标建模 / 螺旋 SDF”，不是简单 torus repetition。它的关键不是画一个螺旋外形，而是对任意世界点求到螺旋曲线的最近点，并建立沿螺旋长度与截面的局部坐标系，然后像直管一样建模。

`closestHelix()` 先把点转到极坐标，把螺旋看成极坐标平面中的重复斜线，再求最近重复线点并转回三维。`pModHelix()` 用最近点、切线和法线把世界点改写为 `(沿路径, 截面横向, 截面法向)`。进入这个空间后，圆截面、方截面和过渡截面都可以用普通 2D SDF 处理。

动画由 `pModHelixScale()`、`pModHelixUnwrap()`、`unzip()` 和 `addPipe()` 控制，表现为螺旋管逐步解压/展开。黑色描边不是后处理 Sobel，而是在 `raymarch()` 中检测距离变化并插入 `shadeOutline()`，所以轮廓紧贴 SDF 外形。

源码未发现标准许可声明。教材应提炼“世界点 -> 螺旋最近点 -> 局部截面 -> 管道建模”的通用方法；颜色、相机、GUI 参数和 GIF 循环不是主要学习对象。
