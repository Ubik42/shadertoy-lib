# Ray Marching: Part 6

```yaml
id: 4tcGDr
name: "Ray Marching: Part 6"
author: jlfwong
source_url: https://www.shadertoy.com/view/4tcGDr
local_folder: assets/love-top-1000/000172-4tcGDr-Ray_Marching_Part_6
render_sample: artifacts/render-samples/4tcGDr-Ray_Marching_Part_6.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底中央的彩色 CSG 物体，像一个被三个圆柱穿孔的圆角方块/球体组合，外侧有六个小球沿坐标轴移动。它更像 ray marching 教程结果图，而不是完整场景。

## 代码理解

单 Image pass，无外部输入。代码是教学式结构：先定义 `rotateX/Y/Z`，再定义 CSG 操作 `unionSDF`、`intersectSDF`、`differenceSDF`，以及 `boxSDF`、`sphereSDF`、`cylinderSDF` 三个基础 primitive。`sceneSDF` 先让整个采样点绕 Y 轴慢速旋转，再用 cube 与 sphere 的交集减去三个互相垂直的 cylinder，得到一个 csg nut；同时把 6 个小球 union 到场景里。

`shortestDistanceToSurface` 是标准 sphere tracing，最多 255 步，`estimateNormal` 用中心差分。相机固定在 `eye=vec3(8, 5*sin(.2*time), 7)`，通过 `viewMatrix` 生成世界空间光线。材质直接把法线映射到 ambient/diffuse 颜色，照明是两个移动点光的 Phong 模型。

## 重写简介

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

## 可复用技巧

- 教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。
- `intersection(cube,sphere) - union(cylinders)` 是演示 CSG 差集最直观的组合。
- 法线映射到颜色很适合 debug SDF 是否连续。
- 小球沿坐标轴 union 到主体外侧，可以直观看到平移和 union 的效果。

## 局限

- 没有阴影、AO、环境和材质纹理，视觉目标是教学清晰而不是写实。
- `sceneSDF` 只返回距离，没有材质 ID，扩展多材质要改结构。
- CSG 交界是硬 min/max，缺少 smooth blend。
