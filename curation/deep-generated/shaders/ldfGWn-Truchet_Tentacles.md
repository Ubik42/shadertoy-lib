# Truchet Tentacles

```yaml
id: ldfGWn
name: Truchet Tentacles
author: WAHa_06x36
source_url: https://www.shadertoy.com/view/ldfGWn
local_folder: assets/love-top-1000/000207-ldfGWn-Truchet_Tentacles
render_sample: artifacts/render-samples/ldfGWn-Truchet_Tentacles.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是密集交错的光滑管道/触手，灰白、黄绿、青蓝、紫色金属管在空间中互相穿插，表面有环境反射，深处形成多个圆形隧道孔。整体像 3D 版 Truchet tiling 被做成阳极氧化铝管线。

## 代码理解

这是单 Image pass SDF raymarch，并带 VR 入口。`truchetarc` 在单元格里定义一个超椭圆截面的四分之一圆弧管，`truchetcell` 把三个方向的弧组合成一个 3D Truchet cell。`distfunc` 对世界坐标取 `fract/floor`，用 cell id 的随机值在 8 种翻转/交换方式中选择一种，使相邻格子中管道方向随机变化。

raymarch 最多 64 步，命中后用有限差分 `gradient` 算 normal。AO 近似来自迭代步数，正对视线的高光来自 `pow(dot(normal,-ray_dir),2)`，管体颜色由 `cos(ray_pos/2)` 给出空间渐变，再用 cubemap 对反射方向采样，叠加少量环境光。相机沿着正弦路径穿过这个 3D tiling。

## 重写简介

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

## 可复用技巧

- 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。
- 用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。
- 金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

## 局限

- 依赖 cubemap 资源；未见明确授权条款，先作为个人理解和技术索引资料保留。
- SDF cell 随机连接并不保证从所有视角都没有视觉穿插。
