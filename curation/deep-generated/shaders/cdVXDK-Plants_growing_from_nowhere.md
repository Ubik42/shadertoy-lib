# Plants growing from nowhere

```yaml
id: cdVXDK
name: Plants growing from nowhere
author: sukupaper
source_url: https://www.shadertoy.com/view/cdVXDK
local_folder: assets/love-top-1000/000183-cdVXDK-Plants_growing_from_nowhere
render_sample: artifacts/render-samples/cdVXDK-Plants_growing_from_nowhere.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅粉背景上的红蓝植物螺旋。叶片和花瓣沿几条空间螺旋向中心收束，远近层次由大小、透明感和雾化处理表现出来，整体像抽象花藤或纸片植物装置。

## 代码理解

单 Image pass。几何核心在 `df`：它对输入点进行多次坐标换轴，然后转到 `log(r), atan, z/r` 组成的 log-spherical / polar-like 空间。这里的 `e`、`f` 坐标再做周期重复，从而把平面条带卷成螺旋植物路径。

`petalDcp` 和 `petal` 构造单个花瓣截面，`repRot` 把二维坐标按角度重复，`flower` 生成旋转花瓣组。`df` 同时计算细茎 `dd` 和花瓣 `ee`，用 `opSmoothUnion` 与 `min` 合成，并用全局材质标记 `m` 区分红色花瓣和蓝白叶片。`rm` 最多 500 步 sphere tracing，命中后用差分法线和单个方向光着色。

## 重写简介

一个用 log-spherical 映射生成螺旋植物的单 pass raymarch shader。它把局部花瓣 SDF 放进对数极坐标重复域中，让叶片/花瓣沿空间螺旋自然生长出来。

## 可复用技巧

- `log(r)` 加 `atan` 的坐标域适合做“向中心无限卷入”的植物/花纹。
- 花瓣可以先写在简单局部坐标里，再通过 repetition 映射到复杂路径。
- 用全局材质标记记录最近 primitive 类型，能在低代码量 shader 中完成双色着色。
- 远处混回 sky color 可以隐藏 raymarch 终止和重复域断裂。

## 局限

- 作者说明存在 domain repetition discontinuity，局部会有不连续。
- 500 步上限偏高，复杂视角可能成本明显。
- 材质和光照很简化，重点是形状映射而非植物真实结构。
