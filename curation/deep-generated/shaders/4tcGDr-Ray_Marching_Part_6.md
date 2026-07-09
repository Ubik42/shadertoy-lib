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

## 二次复查记录

这条应放进“raymarching 教程骨架：primitive、CSG、camera、Phong”章节。它的价值是结构清楚：`sphereSDF`、`boxSDF`、`cylinderSDF` 提供 primitive，`unionSDF`、`intersectSDF`、`differenceSDF` 对应 min、max、subtract，`shortestDistanceToSurface` 是标准 sphere tracing，`estimateNormal` 是中心差分。

`sceneSDF` 是 CSG 教学最直接的例子。采样点先绕 Y 轴旋转，然后用 cube 与 sphere 的交集做主体，再减去三个互相垂直的 cylinder，形成三向穿孔的 csg nut；六个小球沿 xyz 正负轴 union 到外侧，用来展示平移和 union。这个组合比复杂场景更适合讲布尔逻辑。

渲染端同样完整但不过度复杂：`viewMatrix` 从 eye/center/up 构造 camera basis，命中点法线映射成 ambient debug color，两盏移动点光走 Phong。手册中应把它作为基础章节的“可运行最小完整项目”，供后面的 smooth blend、材质 ID、阴影、AO 逐步扩展。

## 后续复查重点

- 标签建议：raymarch 教程、SDF primitive、CSG difference、中心差分法线、Phong、view matrix。
- 手册中应把这条放在早期基础章节，作为 SDF/CSG 的清晰参考。
- 可与艺术型 raymarch 区分：本条优先教概念分层和函数边界。

## 质量审计记录

审计结论：这条是基础教学骨架，价值在函数边界清晰，而不是视觉复杂度。它应放在 SDF 学习路线早期，作为 primitive、CSG、sphere tracing、normal、camera 和 Phong 的一页完整最小范例。

教学拆解建议沿代码顺序讲。先用 `sphereSDF/boxSDF/cylinderSDF` 建立基础 primitive，再用 `unionSDF/intersectSDF/differenceSDF` 对应 min/max/max(a,-b)，然后进入 `sceneSDF` 的 `intersect(cube,sphere) - union(cylinders)` 三向穿孔示例。外侧六个小球适合展示“平移后 union”的直观效果。

渲染链路也很适合做教材：`rayDirection` 在 view space 中生成光线，`viewMatrix` 把光线转到 world space，`shortestDistanceToSurface` 做 255 步 sphere tracing，`estimateNormal` 用中心差分，`phongIllumination` 叠两个移动点光。后续章节可以在它之上逐步加入材质 ID、smooth CSG、shadow 和 AO。

质量边界：它没有材质 ID、阴影、AO、纹理或 smooth blend，返回的颜色主要是法线 debug 与 Phong 教学。源码没有显式宽松许可证声明，但描述链接到 Jamie Wong 的 ray marching 教程；知识库应把它标为教程参考，适合学习结构，不直接当成项目资产。
