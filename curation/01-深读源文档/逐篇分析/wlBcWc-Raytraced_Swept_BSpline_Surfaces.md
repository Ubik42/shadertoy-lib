# Raytraced Swept BSpline Surfaces

```yaml
id: wlBcWc
name: Raytraced Swept BSpline Surfaces
author: fizzer
source_url: https://www.shadertoy.com/view/wlBcWc
local_folder: assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces
thumbnail: assets/love-top-1000/000120-wlBcWc-Raytraced_Swept_BSpline_Surfaces/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_bspline_quartic_surface
```

## 简介

解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模如何进入 ray tracing”的完整链路。

## 视觉理解

缩略图是一组透明/半透明的旋转体器皿：左侧玻璃壶带水面，中间红酒杯，右侧深色酒瓶，底部是木纹桌面，背景是模糊环境图。画面的亮点不在模型数量，而在这些器皿轮廓都非常“曲线化”：瓶肩、杯肚、壶颈和内外壁都有连续曲率，能清楚展示 B-spline 旋转曲面的光滑性。

它应归入解析几何求交和透明材质渲染，而不是 SDF raymarching。作者开头明确写了“much faster than raymarching”，核心价值正是把 1D 二次 B-spline 轮廓旋转成曲面，并用四次方程直接求交。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的解析 ray tracer。几何主体不是 mesh，也不是距离场，而是“1D quadratic uniform B-spline profile + surface of revolution”。每个器皿由一串半径控制点定义，`traceSurface` 每次取连续三个 control points 生成一段二次多项式半径函数，再把这段曲线绕轴旋转成曲面。

关键函数分工如下：

- `coeffsForCP` 和 `applyCoeffs`：把二次 uniform B-spline 的三点局部支撑转成当前 section 的二次多项式半径 `r(z)`。
- `intersectSection`：对某一段旋转曲面做 ray intersection。方程本质是射线到旋转轴的径向距离平方 `d^2` 等于半径函数平方 `(az^2+bz+c)^2`，展开后是四次方程。
- `solve_quadric`、`solve_cubic`、`solve_quartic`：通用多项式求根。这里还做了 Newton-Raphson 修正，并用反转系数的技巧避免四次项系数在 `dz` 接近 0 时导致灾难性抵消。
- `intersectCylinder` 和 `box`：提前用 capped cylinder / bounding box 做粗剔除，减少不必要的 quartic 求解。
- `traceSurface`：按 ray 的 y 方向选择 section 遍历顺序，命中第一个有效 section 后可以 break，因为 section 沿旋转轴有序。
- `traceScene`：组合酒杯外壁/内壁、酒面、酒瓶外壁/内壁、玻璃壶外壁/内壁和水面，给不同对象分配 `objid`。
- `render`：用最多 16 次路径深度处理环境采样、Fresnel、折射、全内反射、液体吸收、地面反射和能量衰减。

最有教学价值的部分是 `intersectSection`：它先计算当前二次曲线段的最大半径，用圆柱 bounds 找到可行 t 区间，再在这个区间内解 quartic。求出交点后，法线不是采样估计，而是由旋转方向切线 `tangent_u` 和 profile 切线 `tangent_v` 叉乘得到。

### 教学拆解

建议按四步学习：

1. 先读 `traceScene`，把每个 object id 对应到画面里的外壁、内壁、液面和桌面，确认它不是加载模型，而是控制点数组生成形体。
2. 再读 `traceSurface`，理解 B-spline 的局部性：每个 section 只由三个相邻控制点贡献，沿高度方向分段求交。
3. 再读 `intersectSection`，重点看 `d² = r(z)²` 如何变成 quartic，以及为什么要先用 bounding cylinder 缩小求解范围。
4. 最后读 `render` 的 path loop，理解透明器皿如何通过 Fresnel、折射率切换、吸收和环境采样呈现玻璃/酒/水。

这个案例能很好地区分三种程序几何：SDF raymarching 通过距离步进逼近，解析 primitive 直接求闭式交点，而这里是“曲线段旋转后解多项式”。它比普通 sphere/box 求交更难，但比任意 mesh 更容易写成紧凑 shader。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模如何进入 ray tracing”的完整链路。

学习要点：
- 旋转体器皿很适合用 1D 半径曲线建模；控制点数组比手调大量球/圆柱组合更自然。
- 对每段曲线先做 bounds，再解精确方程，是复杂解析几何在 shader 里可运行的关键。
- 当四次方程某个高阶系数接近 0 时，直接归一化会造成数值问题；反转系数并求 1/t 是值得记住的稳定性技巧。
- 内壁可以复用同一套 surface 求交，只要缩小控制点半径并翻转 normal。

练习方向：
- 第一阶段先用控制点数组定义一个简单花瓶或酒杯剖面。调用 `coeffsForCP/applyCoeffs` 得到每段二次 B-spline 半径函数，并画出 2D profile 曲线、控制点和 section 分段，确认曲线建模比手拼球/圆柱更自然。
- 第二阶段在 `traceSurface()` 中按高度 section 遍历。每段先用 capped cylinder 或 bounding box 剔除不可能命中的曲线段，输出被剔除和进入精确求交的 section 数量，理解解析曲面 shader 也需要粗筛加速。
- 第三阶段单独推导一个 `intersectSection()`。从 `d^2 = r(z)^2` 出发，把 ray 代入后展开成 quartic，记录系数、有效根、根所在 section 区间、命中点和根排序。这个步骤要把 B-spline profile 和四次方程求交连起来。
- 第四阶段处理数值稳定性。测试高阶系数接近 0、射线近切、根非常远和 section 边界命中的情况；实现反转系数求 `1/t` 或降阶处理，并记录哪类 case 会造成闪烁或漏命中。
- 第五阶段实现解析法线。用 profile 切线和旋转方向切线叉乘得到表面法线，再复用外壁轮廓缩小半径并翻转 normal 做内壁。把外壁、内壁、液体面分别用调试色显示，确认法线方向和折射状态正确。
- 第六阶段加入材质栈：Fresnel、折射率切换、液体吸收、环境贴图、桌面纹理和反射。最后与 SDF 玻璃器皿对比，记录解析 B-spline 旋转体的优势是平滑可控、命中精确，难点是 quartic 稳定性和材质状态管理。

## 其他信息

### 可复用技巧

- 旋转体器皿很适合用 1D 半径曲线建模；控制点数组比手调大量球/圆柱组合更自然。
- 对每段曲线先做 bounds，再解精确方程，是复杂解析几何在 shader 里可运行的关键。
- 当四次方程某个高阶系数接近 0 时，直接归一化会造成数值问题；反转系数并求 `1/t` 是值得记住的稳定性技巧。
- 内壁可以复用同一套 surface 求交，只要缩小控制点半径并翻转 normal。
- 透明材质演示需要高频环境和桌面纹理，否则曲面折射/反射的轮廓优势不明显。

### 局限

- 这套方法适合绕轴旋转的器皿，不适合任意非旋转曲面或复杂拓扑模型。
- Quartic 求解比 sphere/box 昂贵，数值稳定性依赖 bounds、Newton 修正和足够保守的阈值。
- 渲染是教育向透明材质近似，没有完整 caustics、粗糙折射、多重重要性采样或真实体积散射。
- 依赖 cubemap、桌面纹理和 blue-noise/dither 纹理；缺少这些资源时透明效果可读性会下降。
- 未见明确整体授权条款；源码使用了外部 quartic solver 思路，知识库中按学习索引保存。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 95；这是少见的“B-spline 曲线建模 + quartic analytic intersection”样本，能补足解析几何章节。
- 视觉复查：缩略图为玻璃壶、红酒杯、深色酒瓶和木桌；曲面连续、反射折射明显，画面主体是旋转体器皿。
- Pass / 状态结构：单 Image pass，输入 cubemap、桌面纹理和 blue-noise/dither 纹理。没有 buffer feedback。
- 源码关键点：`coeffsForCP`、`intersectSection`、`solve_quartic`、`traceSurface`、`traceScene`、`render` 是阅读主轴。
- 资源判断：没有模型资源；所有器皿由 B-spline 控制点数组程序生成。外部资源用于环境、地面和抖动。
- 后续可扩展笔记：拆成“B-spline profile to surface of revolution”“quartic ray intersection stability”“transparent vessel material stack”“analytic geometry vs raymarching”四个技术卡。

### 质量审计记录

- 分类确认：应放入解析几何/曲线曲面求交章节，同时挂接透明折射材质。它不是 SDF raymarch，也不是 mesh 模型，而是 B-spline 旋转曲面解析 ray tracing。
- 技术可信度：现有分析准确覆盖二次 B-spline profile、section 局部性、quartic 求交、bounds 剔除、法线解析构造、透明器皿材质和资源依赖。需要在手册中明确数值稳定性是核心难点。
- 学习价值：非常适合作为“raymarch 之外的程序几何”案例。学习者能看到曲线控制点如何变成可精确求交的平滑器皿。
- 对照关系：可与解析球/盒求交、SDF 玻璃、A Lonely Diamond 和曲面 ray tracing 案例对照；本例负责 B-spline 旋转体与四次方程求交。
