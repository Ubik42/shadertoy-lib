# Quadratic Bezier - distance

```yaml
id: ldj3Wh
name: Quadratic Bezier - distance
author: iq
source_url: https://www.shadertoy.com/view/ldj3Wh
local_folder: assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance
thumbnail: assets/love-top-1000/000137-ldj3Wh-Quadratic_Bezier_-_distance/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。

## 视觉理解

缩略图是一组像有机藤蔓或软管的三维二次 Bezier 曲线，悬在地面上并投下阴影。材质带噪声纹理和轻微凹凸，整体是偏沙色、木质或生物组织质感的程序曲线场景。

原始标签包括：procedural, 3d, raymarching, distancefield, bezier, quadratic。源码头部明确写有 MIT License，适合作为可复用的解析距离函数学习条目。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass。重点不是普通 primitive 拼接，而是把 3D 二次 Bezier 曲线转为可 raymarch 的距离场。

关键路径：

- `sdBezier(pos, A, B, C)` 是核心函数。二次 Bezier 的最近点参数需要解三次方程，代码区分单根和三根情况，并用 `cos_acos_3()` 近似减少 `acos/cos` 成本。
- `mapD()` 从三点 `A/B/C` 开始，循环生成 8 段连续 Bezier。每段末端用 hash 生成下一段方向，半径按曲线参数变化，得到渐细尾部或虫状厚度。
- `mapDUV()` 在距离之外还返回沿曲线的参数和环向角度，用于在曲线表面构造贴图坐标。
- `mapB()` 通过 `textureLod(iChannel0, uv, 1.0)` 取纹理强度做微小 displacement，`calcNormal()` 用带 bump 的距离函数求法线。
- `intersect()` 先求地面，再用 `iBox()` 给曲线区域做包围盒裁剪，包围盒内最多 128 步 sphere tracing。
- 末端 shading 包含软阴影、AO、Fresnel、天空 dome、地面贴图和雾化，渲染结构是典型 iq 风格的紧凑 raymarch demo。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/3871...jpg` | 0:4dfGRr |

### 教学拆解建议

- 把 `sdBezier()` 单独拆成数学说明卡，解释三次方程求最近参数的分支。
- 做一个本地 variant：固定控制点可视化、显示曲线骨架和最近点参数。
- 和其它 SDF primitive 条目建立“解析距离函数”专题索引。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：相机射线与解析几何求交、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。

学习要点：
- 3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。
- 曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。
- mapDUV() 这类同时返回距离和局部参数的函数，适合后续贴图、条纹、环向花纹和程序材质。
- 先用 iBox() 裁剪 raymarch 区域，可以避免远处大量无效步进。

练习方向：
- 把 `sdBezier(pos,A,B,C)` 单独做成 2D 可视化：显示三个控制点、二次 Bezier 曲线、最近点参数 `t` 和到曲线的 unsigned distance。这个练习要把解析最近点求解和“把曲线采样很多点取最小值”的粗暴方法放在一起比较，直观看到解析方法的精度和稳定性。
- 分别测试单根分支和三根分支的最近点求解，移动控制点让曲线从平缓到强弯曲，观察三次方程分支对最近点的影响。二次 Bezier 到点的最近距离会转化为三次方程，曲率和点的位置会改变候选根数量；学习重点是如何筛选 `t` 落在 `[0,1]` 内的候选，并取真正最小距离。
- 用“上一段终点和切线外推 + hash 随机偏转”连续生成 8 段三维二次 Bezier 软管，并让半径沿段序或曲线参数渐变。这样可以得到类似树枝、触手、血管、藤蔓的有机结构。先只输出距离场，再逐步接入法线、阴影和材质，避免一开始就被复杂外观掩盖几何逻辑。
- 让 `mapDUV` 同时返回距离、曲线参数和环向角，接入条纹、环向花纹或纹理 bump，确认材质确实沿曲线局部坐标流动。曲线参数可以做纵向条纹，环向角可以做绕管花纹，两者组合后能验证局部 UV 是否稳定。若 bump 修改过强，要观察它是否破坏距离场的保守性。
- 给曲线束加 `iBox` 包围盒裁剪，并比较无裁剪、只有地面、包围盒内 raymarch 三种模式的步数和漏判风险。包围盒裁剪的价值是把 raymarch 限制在曲线可能存在的空间内，但盒子过紧会漏掉 bump 或半径变化，过松则优化有限。这个案例适合学习“解析距离 + 局部裁剪 + 有机程序建模”的组合。
- 增加 `sdBezier` 数学卡。显示控制点、候选根、有效 `t`、最近点、距离和三根/单根分支，让二次曲线距离成为独立可复用知识点。
- 做 2D/3D 映射对照。先在曲线平面内解最近点，再显示 3D 点投影、环向角和最终管状半径，说明 3D 二次 Bezier 段仍可借用 2D 公式。
- 建连续段骨架面板。8 段控制点、切线外推、hash 偏转、半径变化和段序颜色同屏显示，帮助理解有机软管不是手工模型。
- 做 SDF 保守性诊断。半径变化、纹理 bump、步长缩放、漏穿位置用热力图标记，提醒该距离在强改造后可能不再安全。
- 前端展示建议：提供 Bezier distance explorer、candidate-root viewer、segment skeleton debugger、curve UV inspector、bounding-box step compare 和 MIT badge。

## 其他信息

### 可复用技巧

- 3D 二次 Bezier 每段位于一个平面，可以复用 2D Bezier 最近点公式求距离。
- 曲线建模可以用“上一段终点和切线外推 + hash 随机偏转”生成连续分叉感。
- `mapDUV()` 这类同时返回距离和局部参数的函数，适合后续贴图、条纹、环向花纹和程序材质。
- 先用 `iBox()` 裁剪 raymarch 区域，可以避免远处大量无效步进。

### 局限

- 半径变化后源码注释也说明距离不是严格 SDF，复杂改造时需要注意步长安全性。
- 场景只有单束曲线和地面，不包含通用曲线编辑或多对象数据结构。
- 纹理输入会影响材质观感；如果没有该 texture，曲线仍能渲染，但 bump 和颜色会弱很多。

### 二次复查记录

### 学习定位

这个 shader 应该放在“解析曲线距离函数 / 二次 Bezier SDF”这一类。它非常适合作为曲线 SDF 的核心教材，因为源码明确把最近点求解、连续曲线段生成、局部 UV、纹理 bump、包围盒裁剪和最终 shading 串起来。

### 源码确认

`sdBezier(pos,A,B,C)` 是核心。二次 Bezier 到点的最近距离需要解三次方程，源码里用 `cos_acos_3` 近似处理三根分支，返回距离和曲线参数。`mapD` 从起始三点出发，循环生成 8 段连续 Bezier，每段的下一控制点由 hash 和上一段方向决定，半径沿段序变化，让曲线有有机软管感。

`mapDUV` 在距离之外还返回曲线参数和环向角，用于后续贴图。`mapB` 读取 `iChannel0` 纹理做微小 displacement，`calcNormal` 对带 bump 的距离场求法线。`intersect` 先处理地面，再用 `iBox` 裁剪曲线区域，只有进入包围盒后才做最多 128 步 sphere tracing。

### 和相邻案例的区别

它和普通 capsule/line SDF 的区别是曲线真正弯曲，并且最近点参数可用于材质；和纯程序藤蔓/管线不同，它给出了可复用的解析 Bezier 距离。源码为 MIT，复用价值高。

### 学习建议

读它时先把 `sdBezier` 单独拿出来画 2D 最近点图，再回到 3D 场景。真正复用时要注意半径变化会让距离不再严格保守，复杂曲线或更大 bump 下需要检查 raymarch 步长安全性。

### 质量审计记录

审计结论：这是 MIT 授权的二次 Bezier 曲线解析距离函数与 3D 曲线 raymarch 样本，应放在 geometry.sdf-primitives-composition / analytic curve distance 核心节点。它是可复用数学工具，优先级高。

教学拆解应分两层：数学层先单独讲 `sdBezier(pos,A,B,C)`，它通过解最近点参数的三次方程得到距离和曲线参数；场景层再看 `mapD/mapDUV` 如何连续生成 8 段有机 Bezier 软管，并把曲线参数和环向角带到材质 UV。`mapB` 用纹理做细小 bump，`iBox` 裁剪曲线区域，最后用 normal、AO、shadow 和雾化完成 iq 风格场景。

质量边界：半径沿曲线变化和 bump 会让距离不再严格保守，复杂复用时要检查步长安全；它不是通用曲线编辑器。手册中应把 `sdBezier` 拆成独立数学卡，并保留 MIT 来源。
