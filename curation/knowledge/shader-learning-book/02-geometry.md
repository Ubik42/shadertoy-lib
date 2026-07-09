# 2. 程序几何：射线、SDF、高度场、体素与空间折叠

[返回总目录](../shader-learning-book.md)

从二维图形进入三维程序场景，理解射线如何命中几何以及几何如何被程序生成。

## 2.1 相机射线与解析几何求交

掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

### 要掌握的概念

- camera ray
- sphere intersection
- plane intersection
- box intersection
- depth

### 练习目标

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 5 | reference | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。 | [doc](../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 5 | reference | 解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。 | [doc](../../deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 2 | tutorial | 带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。 | [doc](../../deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 2 | tutorial | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 5 | reference | Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motio… | [doc](../../deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 918 | Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例 | 5 | reference | 解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模如何进入 ray tracing”的完整链路。 | [doc](../../deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 3 | tutorial | Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。 | [doc](../../deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 5 | reference | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader … | [doc](../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | 4 | tutorial | 一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。 | [doc](../../deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 3 | tutorial | 一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。 | [doc](../../deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 4 | reference | 一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。 | [doc](../../deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | 3 | core | 一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。 | [doc](../../deep-generated/shaders/XdjXWK-Repelling.md) |
| 874 | Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 4 | core | Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个… | [doc](../../deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | 2 | tutorial | 一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。 | [doc](../../deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 3 | core | 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 3 | case-study | 一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 RSph 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。 | [doc](../../deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 881 | Stateless Fight / 无历史状态的多球碰撞渲染案例 | 3 | core | Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮… | [doc](../../deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 2 | tutorial | 一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha 从远到近叠成发光的星形通道。 | [doc](../../deep-generated/shaders/MfjyWK-Starry_planes.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 314 | Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| 921 | Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 相机射线与解析几何求交 | 5 | reference | 96 | [doc](../../deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| 654 | Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| 755 | CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 相机射线与解析几何求交 | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| 824 | Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../../deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| 918 | Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例 | 相机射线与解析几何求交 | 5 | reference | 95 | [doc](../../deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| 629 | Sphere - projection / 解析投影教学 shader | 相机射线与解析几何求交 | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| 835 | Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 相机射线与解析几何求交 | 5 | reference | 94 | [doc](../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| 536 | Sphere - antialias / 解析球体抗锯齿 demo | 相机射线与解析几何求交 | 4 | tutorial | 93 | [doc](../../deep-generated/shaders/MsSSWV-Sphere_-_antialias.md) |
| 732 | Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 相机射线与解析几何求交 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md) |
| 391 | Rasterizer - Object / 片元着色器实现的软件三角形光栅器 | 相机射线与解析几何求交 | 4 | reference | 92 | [doc](../../deep-generated/shaders/4slGzn-Rasterizer_-_Object.md) |
| 712 | Repelling / 解析球体渲染和简易碰撞排斥案例 | 相机射线与解析几何求交 | 3 | core | 91 | [doc](../../deep-generated/shaders/XdjXWK-Repelling.md) |
| 874 | Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 相机射线与解析几何求交 | 4 | core | 90 | [doc](../../deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md) |
| 382 | Da Rasterizer / 手写极简 rasterizer shader | 相机射线与解析几何求交 | 2 | tutorial | 89 | [doc](../../deep-generated/shaders/MsjSzz-Da_Rasterizer.md) |
| 12 | Cube lines / 可配置的发光线条立方体 shader | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../../deep-generated/shaders/NslGRN-Cube_lines.md) |
| 608 | sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 相机射线与解析几何求交 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/XsfBRH-sphere_intersect_pub.md) |
| 881 | Stateless Fight / 无历史状态的多球碰撞渲染案例 | 相机射线与解析几何求交 | 3 | core | 88 | [doc](../../deep-generated/shaders/tslGz7-Stateless_Fight.md) |
| 148 | Starry planes / CC0 的星形平面隧道 | 相机射线与解析几何求交 | 2 | tutorial | 87 | [doc](../../deep-generated/shaders/MfjyWK-Starry_planes.md) |

## 2.2 SDF 基元、布尔组合与 Raymarching

理解距离函数、sphere tracing、法线估计、soft shadow、AO 和材质 ID。

### 要掌握的概念

- SDF primitive
- union/subtract/intersect
- smooth min
- raymarch loop
- normal
- AO

### 练习目标

- 复刻一组 SDF primitive
- 把多个基元组合成一个物件
- 给 SDF 场景增加 soft shadow

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | 2 | reference | 一个 SDF/raymarching 基元图鉴。它把常用距离函数排列成一个可观察场景，展示每个基元在 raymarching 下的几何外观、边缘质量、软阴影和地面接触关系。最重要的价值不是画面本身，而是代码中可复用的距离函数库和标准 raymarching 着色框架。 | [doc](../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | 1 | tutorial | 一个 SDF ray marching 入门教程 shader。它只渲染一个单位球，用最短距离步进演示如何从相机射线找到表面命中，并用红/黑二值颜色展示命中结果。 | [doc](../../deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | 1 | tutorial | 一个结构清晰的 SDF raymarch 入门骨架。它把 shape、distance query、march、normal、camera ray 和 basic shading 都拆成独立函数，适合作为新 shader 的最小起点。 | [doc](../../deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | 2 | tutorial | 这是一个非常适合人类学习的 SDF 教程条目。它没有炫技压缩，反而把 raymarching 的每一步用长变量名和注释展开：如何生成相机射线，如何用 SDF 表示球和盒子，如何用距离作为步长前进，如何求法线和上色。 | [doc](../../deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | 3 | tutorial | 一个 ray marching 入门教学 shader。它用 LESSON 宏把 SDF primitive、布尔运算、空间变换、重复、形变、位移、混合、反射和透明等概念放进同一套 renderer 中，让学习者通过切换课程编号观察不同距离场技术的效果。 | [doc](../../deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | 2 | tutorial | 一个 ray marching 教程 shader。它用最小 SDF 场景渲染单个球体，完整展示从相机射线、sphere tracing、有限差分法线到 Phong 光照的基础流程。 | [doc](../../deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 461 | Raymarching Basic / 极简 raymarching 基础示例 | 2 | tutorial | 一个极简 raymarching 基础示例。它用一个 map 函数混合重复圆管和正弦墙面，沿时间前进的相机做 sphere tracing，再用距离和 ray 方向直接上色，展示 SDF marcher 的最小可运行结构。 | [doc](../../deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | 3 | tutorial | 一个 MIT 许可的 spherical harmonics 教学可视化。它把 l=0..3 的 16 个 real SH 基函数写成显式公式，用 radius = abs(Y_lm(direction)) 构造 SDF lobes，并用正负号给材质配色。 | [doc](../../deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | 4 | tutorial | 一个用解析二次 Bezier 距离函数构造三维有机曲线的 raymarch shader。它把曲线最近点、连续段生成、曲线表面 UV、纹理位移、法线、阴影和 AO 放在一个单 pass 里，是学习“程序曲线变成可渲染 SDF”的高价值样本。 | [doc](../../deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | reference | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。 | [doc](../../deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | 5 | reference | Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景。它把角色建模、地形、纹理过滤和光照全部写在 GLSL 中，尤其适合作为“复杂 SDF 角色如何由 ellipsoid/Bezier/segment 组合出来”和“ray differentials 如何改善 raymarched texture filtering”的学习样本。由于源码许可… | [doc](../../deep-generated/shaders/4dtGWM-Arlo.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | 5 | reference | 一个用 Split4 shape grammar 生成科幻 greeble 的战壕飞行 shader。它把矩形 tile 随机切成 4 个子块并局部递归，挤出为不同高度的科技细节，再用 raymarch、分析阴影、AO、星空和激光做成死亡星战壕式场景。 | [doc](../../deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | 3 | tutorial | 一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。 | [doc](../../deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 4 | tutorial | 一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。 | [doc](../../deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | 5 | reference | 一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。 | [doc](../../deep-generated/shaders/MsXGWr-Mike.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | 5 | reference | Flying Centipede 是一个单 pass 程序生物 shader，用路径函数串起 21 个身体节段，再用 SDF/capped cylinder 组合出腿、触须、甲壳和有机组织。视觉上是暗色飞行蜈蚣，技术上是“沿参数曲线复制局部生物零件”的案例。它适合作为程序怪物、分段身体动画、SDF 生物建模、PBR + fake SSS 着色的学习样本。 | [doc](../../deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | 5 | reference | 一个很完整的 SDF 角色小场景。它同时展示了程序角色建模、材质 id 管理、Mandelbrot 屏幕、包围球优化和边缘自适应抗锯齿，适合归入“程序角色 + 工程优化”专题。 | [doc](../../deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | core | 一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。 | [doc](../../deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 2 | Raymarching - Primitives / SDF/raymarching 基元图鉴 | SDF 基元、布尔组合与 Raymarching | 2 | reference | 100 | [doc](../../deep-generated/shaders/Xds3zN-Raymarching_-_Primitives.md) |
| 293 | Ray Marching: Part 1 / SDF ray marching 入门教程 shader | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../../deep-generated/shaders/llt3R4-Ray_Marching_Part_1.md) |
| 804 | RayMarching starting point / 结构清晰的 SDF raymarch 入门骨架 | SDF 基元、布尔组合与 Raymarching | 1 | tutorial | 98 | [doc](../../deep-generated/shaders/WtGXDD-RayMarching_starting_point.md) |
| 693 | SDF Tutorial 1 : box & balloon / 这是一个非常适合人类学习的 SDF 教程条目 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 98 | [doc](../../deep-generated/shaders/Xl2XWt-SDF_Tutorial_1_box_balloon.md) |
| 143 | HOWTO: Ray Marching / ray marching 入门教学 shader | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 98 | [doc](../../deep-generated/shaders/XllGW4-HOWTO_Ray_Marching.md) |
| 672 | Ray Marching: Part 2 / ray marching 教程 shader | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 96 | [doc](../../deep-generated/shaders/lt33z7-Ray_Marching_Part_2.md) |
| 461 | Raymarching Basic / 极简 raymarching 基础示例 | SDF 基元、布尔组合与 Raymarching | 2 | tutorial | 95 | [doc](../../deep-generated/shaders/Ml2XRD-Raymarching_Basic.md) |
| 822 | SH - visualizer / MIT 许可的 spherical harmonics 教学可视化 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/lsfXWH-SH_-_visualizer.md) |
| 756 | Quadratic Bezier - distance / 用解析二次 Bezier 距离函数构造三维有机曲线的 raym... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/ldj3Wh-Quadratic_Bezier_-_distance.md) |
| 774 | Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../../deep-generated/shaders/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| 848 | Arlo / Arlo 是 iq 用单 pass SDF 重建的卡通恐龙角色场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../../deep-generated/shaders/4dtGWM-Arlo.md) |
| 924 | Simple Greeble - Split4 / 用 Split4 shape grammar 生成科幻 gre... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 95 | [doc](../../deep-generated/shaders/4tXcRl-Simple_Greeble_-_Split4.md) |
| 482 | Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | SDF 基元、布尔组合与 Raymarching | 3 | tutorial | 94 | [doc](../../deep-generated/shaders/4tcGDr-Ray_Marching_Part_6.md) |
| 834 | UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 94 | [doc](../../deep-generated/shaders/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| 708 | Mike / 高质量的 SDF 角色建模案例 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../../deep-generated/shaders/MsXGWr-Mike.md) |
| 744 | Flying Centipede / 单 pass 程序生物 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../../deep-generated/shaders/ttlGR4-Flying_Centipede.md) |
| 847 | Shadering Chameleon V2.0 / 很完整的 SDF 角色小场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 94 | [doc](../../deep-generated/shaders/Msc3z8-Shadering_Chameleon_V2.0.md) |
| 825 | [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 93 | [doc](../../deep-generated/shaders/XlccWH-_SH18_Rabbit_Character.md) |
| 962 | Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | SDF 基元、布尔组合与 Raymarching | 4 | core | 93 | [doc](../../deep-generated/shaders/MlSXzG-Are_Gee_Be.md) |
| 980 | Pistons with Motion Blur / 程序机械 SDF + 真实时间采样运动模糊 + sound p... | SDF 基元、布尔组合与 Raymarching | 4 | reference | 93 | [doc](../../deep-generated/shaders/7lsGRf-Pistons_with_Motion_Blur.md) |
| 566 | Splitting DNA / 原子级 DNA 双螺旋 SDF shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../../deep-generated/shaders/4d2cWd-Splitting_DNA.md) |
| 690 | Phyllotaxes / Phyllotaxes 可作为“程序化植物器官 + 路径追踪摄... | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../../deep-generated/shaders/wllczX-Phyllotaxes.md) |
| 696 | Moebius Ants / Moebius Ants 是纯程序 SDF 场景 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../../deep-generated/shaders/XssczX-Moebius_Ants.md) |
| 702 | ᴇ  s  ᴄ  ʜ  ᴇ  ʀ  ᴡ  ᴀ  ᴠ  ᴇ / 重建模量的 SDF 人物/雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../../deep-generated/shaders/wtf3RM-_s_.md) |
| 866 | Abandoned Construction / 程序化 herringbone 建筑场景 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 93 | [doc](../../deep-generated/shaders/wdVGD3-Abandoned_Construction.md) |
| 397 | Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | SDF 基元、布尔组合与 Raymarching | 4 | reference | 92 | [doc](../../deep-generated/shaders/llXGR4-Raymarching_Antialiasing.md) |
| 490 | Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 92 | [doc](../../deep-generated/shaders/ld2GRz-Metaballs_-_Quintic.md) |
| 451 | DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../../deep-generated/shaders/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| 484 | tardigrade / 多 pass 的程序化水熊虫模型 | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../../deep-generated/shaders/ldcyW4-tardigrade.md) |
| 642 | Random Subdivision Traversal / 随机细分透光方块 traversal shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../../deep-generated/shaders/W3VXWc-Random_Subdivision_Traversal.md) |
| 648 | Meditation for dummies / SDF 人头角色建模 shader | SDF 基元、布尔组合与 Raymarching | 5 | reference | 92 | [doc](../../deep-generated/shaders/Md3GR4-Meditation_for_dummies.md) |
| 185 | Dolphin / 无模型的程序化海豚 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../../deep-generated/shaders/4sS3zG-Dolphin.md) |
| 261 | Danger Noodle / 纯 SDF 建模的近景蛇头 shader | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../../deep-generated/shaders/wlVSDK-Danger_Noodle.md) |
| 340 | Bender / 教育用途的 SDF 卡通角色建模示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../../deep-generated/shaders/4slSWf-Bender.md) |
| 351 | Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 91 | [doc](../../deep-generated/shaders/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| 460 | DULL SKULL - Prologue / SDF 骷髅头解剖练习 | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 91 | [doc](../../deep-generated/shaders/4XsfDs-DULL_SKULL_-_Prologue.md) |
| 519 | Maze Lattice / 迷宫 lattice 的表面化版本 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../../deep-generated/shaders/llGGzh-Maze_Lattice.md) |
| 533 | Echeveria / SDF 多肉植物生成器 | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../../deep-generated/shaders/wlVGRz-Echeveria.md) |
| 641 | Cubic Dispersal / 动态递归细分立方阵列 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 91 | [doc](../../deep-generated/shaders/fldXWS-Cubic_Dispersal.md) |
| 195 | ED-209 / 用 SDF 手工建模的 ED-209 机器人 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../../deep-generated/shaders/wsGczG-ED-209.md) |
| 345 | [SH18] Woman / 固定视角的程序人体雕塑 shader | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../../deep-generated/shaders/4tdcWS-_SH18_Woman.md) |
| 367 | Wait.. what? CyberTruck! / 手工 SDF 建模的 Cybertruck 霓虹展示 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 91 | [doc](../../deep-generated/shaders/wdGXzK-Wait.._what_CyberTruck_.md) |
| 549 | Puffy / SDF 河豚角色 shader | SDF 基元、布尔组合与 Raymarching | 5 | core | 91 | [doc](../../deep-generated/shaders/ltdyDl-Puffy.md) |
| 247 | Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../../deep-generated/shaders/lt2fD3-Kirby_Jump.md) |
| 659 | Extruded Truchet Pattern / 挤出式 Truchet SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 90 | [doc](../../deep-generated/shaders/ttVBzd-Extruded_Truchet_Pattern.md) |
| 170 | Fish swimming / 用骨架式 SDF 建模的游鱼 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/ldj3Dm-Fish_swimming.md) |
| 222 | Robin / 用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/4tl3RM-Robin_.md) |
| 236 | Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须... | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 90 | [doc](../../deep-generated/shaders/3tXXRn-Tentacle_Object.md) |
| 342 | Truchet Tentacles / 3D Truchet 管道场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/ldfGWn-Truchet_Tentacles.md) |
| 349 | Echeveria II / 程序化多肉莲座花 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/WtGXWm-Echeveria_II.md) |
| 639 | Bacterium / 显微镜风格 SDF 细菌场景 | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/MdBSDt-Bacterium.md) |
| 647 | Entangled Vines / Log-bisection 藤蔓穿行 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 90 | [doc](../../deep-generated/shaders/MlBSDW-Entangled_Vines.md) |
| 783 | GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar... | SDF 基元、布尔组合与 Raymarching | 4 | tutorial | 90 | [doc](../../deep-generated/shaders/Mt33W2-GCLH_Commented_.md) |
| 370 | Insect / 固定输入纹理驱动的程序化昆虫动画 | SDF 基元、布尔组合与 Raymarching | 5 | advanced | 90 | [doc](../../deep-generated/shaders/Mss3zM-Insect.md) |
| 84 | CineShader Lava / 简洁的 CineShader raymarch 模板 | SDF 基元、布尔组合与 Raymarching | 2 | core | 89 | [doc](../../deep-generated/shaders/3sySRK-CineShader_Lava.md) |
| 88 | Abstract Corridor / 抽象破碎隧道 raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../../deep-generated/shaders/MlXSWX-Abstract_Corridor.md) |
| 542 | Inside the torus / 从 torus 内壁观察的 gyroid raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../../deep-generated/shaders/XcS3zK-Inside_the_torus.md) |
| 909 | Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../../deep-generated/shaders/XtX3R2-Page_Curl_Effect_on_Ball.md) |
| 976 | Oldschool Tube / 圆柱映射的旧派隧道 shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 89 | [doc](../../deep-generated/shaders/Mly3WV-Oldschool_Tube.md) |
| 145 | h e e e l i x / 把 3D 点变换到螺旋局部坐标后进行 SDF 建模的卡通 he... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/4sVczV-h_e_e_e_l_i_x.md) |
| 273 | Neon World / 重复 SDF 构建的霓虹通道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/MlscDj-Neon_World.md) |
| 368 | Whack-A-Mole Pistons / CC0 的程序化活塞阵列 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/WtXcWB-Whack-A-Mole_Pistons.md) |
| 377 | Sculpture III / 单 pass 的抽象程序雕塑 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/XtjSDK-Sculpture_III.md) |
| 390 | Cellular Tiled Tunnel / 以廉价 3D cellular tile 近似二阶 Voron... | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/MscSDB-Cellular_Tiled_Tunnel.md) |
| 392 | Sphere FBM / 用 sphere fields 构造 FBM 距离场的 SDF 示例 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/Ws3XWl-Sphere_FBM.md) |
| 408 | Steel Lattice / raymarched 钢铁晶格通道 | SDF 基元、布尔组合与 Raymarching | 4 | core | 89 | [doc](../../deep-generated/shaders/4tlSWl-Steel_Lattice.md) |
| 507 | Structures / 极简 SDF 结构实验 | SDF 基元、布尔组合与 Raymarching | 2 | core | 88 | [doc](../../deep-generated/shaders/Ms2SDc-Structures.md) |
| 104 | Warped Extruded Skewed Grid / 扭曲的挤出网格飞行通道 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/wtfBDf-Warped_Extruded_Skewed_Grid.md) |
| 228 | Spiraled Layers / 用 SDF 生成卷曲层片阵列的 raymarch shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/Ns3XWf-Spiraled_Layers.md) |
| 334 | Worms / 程序化 SDF 蠕虫/软管场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/XsjXR1-Worms.md) |
| 439 | MetaHexaBalls / 早期 metaball/hexa-ball raymarch... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/Mss3WN-MetaHexaBalls.md) |
| 473 | Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 88 | [doc](../../deep-generated/shaders/43jXWt-Saturday_weirdness.md) |
| 603 | 大龙猫 - Tunnel Cable / 分段随机路径隧道 runner | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/MfVfz3-_-_Tunnel_Cable.md) |
| 870 | Crypt Roots / 程序根系洞穴 raymarch | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/wdXSWn-Crypt_Roots.md) |
| 914 | yoke 枷锁 - mouse / yoke 枷锁 - mouse 是一个交互式多面体编织链 SD... | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/X3GGW3-yoke_-_mouse.md) |
| 982 | Decorated Christmas Spiral / 阿基米德螺旋装饰 SDF shader | SDF 基元、布尔组合与 Raymarching | 3 | core | 88 | [doc](../../deep-generated/shaders/3dVfDc-Decorated_Christmas_Spiral.md) |
| 120 | Neural Stanford Bunny (5 kb) / 用隐式神经网络压缩的 Stanford Bunny | SDF 基元、布尔组合与 Raymarching | 4 | advanced | 88 | [doc](../../deep-generated/shaders/wtVyWK-Neural_Stanford_Bunny_5_kb_.md) |
| 138 | Neon Lit Hexagons / 实时 raymarch 的霓虹六边形科幻地面 | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../../deep-generated/shaders/MsVfz1-Neon_Lit_Hexagons.md) |
| 172 | Full Spectrum Cyber / 赛博蜂巢隧道 shader | SDF 基元、布尔组合与 Raymarching | 4 | core | 88 | [doc](../../deep-generated/shaders/XcXXzS-Full_Spectrum_Cyber.md) |
| 225 | Just another cube / 极简但完整的发光圆角立方体 raymarch shader | SDF 基元、布尔组合与 Raymarching | 2 | core | 87 | [doc](../../deep-generated/shaders/3XdXRr-Just_another_cube.md) |
| 171 | Trippy Triangle / 用 box SDF 和旋转坐标拼出的彩色 Penrose tr... | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 87 | [doc](../../deep-generated/shaders/fslcDS-Trippy_Triangle.md) |
| 350 | Hologram Boxes / 全息沙盘式 raymarch 场景 | SDF 基元、布尔组合与 Raymarching | 3 | core | 87 | [doc](../../deep-generated/shaders/3tX3R4-Hologram_Boxes.md) |
| 320 | sincos 3d / 极简 3D sine/cosine 霓虹曲线 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../../deep-generated/shaders/XfXGz4-sincos_3d.md) |
| 788 | Endless living creature / 极简有机体 raymarch shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../../deep-generated/shaders/tljXWy-Endless_living_creature.md) |
| 897 | Neon Tunnel / 以 SDF 路径和 glow accumulation 为核心... | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../../deep-generated/shaders/wl2SRK-Neon_Tunnel.md) |
| 919 | Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验 | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../../deep-generated/shaders/lstXRl-Ray_Marching_Experiment_43.md) |
| 978 | Torus Hive / 蓝紫色的环形蜂巢/扭结结构 | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 86 | [doc](../../deep-generated/shaders/NsdXzf-Torus_Hive.md) |
| 49 | 20221105_inercia intended one / livecoding/音乐主题的程序化电子控制台 shader | SDF 基元、布尔组合与 Raymarching | 4 | case-study | 86 | [doc](../../deep-generated/shaders/cs2GWD-20221105_inercia_intended_one.md) |
| 803 | The road to Hell / 周期 tube/hole 布尔隧道 shader | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 85 | [doc](../../deep-generated/shaders/Mds3Rn-The_road_to_Hell.md) |
| 984 | cables2 / 极坐标多股线束 raymarch | SDF 基元、布尔组合与 Raymarching | 2 | case-study | 85 | [doc](../../deep-generated/shaders/wlKXWc-cables2.md) |
| 13 | Happy Jumping / 用 SDF 搭出的软体卡通角色动画 | SDF 基元、布尔组合与 Raymarching | 3 | case-study | 82 | [doc](../../deep-generated/shaders/3lsSzf-Happy_Jumping.md) |

## 2.3 空间重复、镜像、折叠与分形距离估计

学习少量公式如何通过坐标变换放大成复杂结构。

### 要掌握的概念

- mod repetition
- polar repetition
- abs folding
- IFS
- fractal DE
- kaleidoscope

### 练习目标

- 做一个重复隧道
- 写一个 abs-folding 分形
- 把分形改成发光体积风格

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 5 | reference | Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应… | [doc](../../deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 3 | tutorial | 一个标准、清晰、可复用的 Menger Sponge raymarch 参考。它把“外包盒裁剪”“递归距离场”“材质层级返回值”“阴影二次 march”都写得比较干净，适合作为分形 SDF 的基础模板。 | [doc](../../deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 5 | reference | 一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。 | [doc](../../deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 5 | reference | 一个带时间重投影的四元数 Julia path tracing shader。它用 z^3+c 迭代和导数传播得到分形距离估计，叠加 orbit trap 与切割平面塑造表面，再通过三次漫反射 bounce 和历史帧累积得到柔和 GI。 | [doc](../../deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 5 | reference | Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。 | [doc](../../deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 5 | reference | 一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。 | [doc](../../deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 915 | HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader | 5 | reference | 一个把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader。它先在 Buffer A 生成三角网格 Voronoi 数据，再在 Image pass 中用二十面体折叠把局部图案铺到球面，最后通过 SDF 布尔/圆角运算塑造装甲板、缝隙、发光线和金属反射。适合学习球面铺装、程序 greeble 和多 pass 数据场驱动建模。 | [doc](../../deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 5 | advanced | 一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。 | [doc](../../deep-generated/shaders/tl3GW2-Portal_1.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | 5 | advanced | 一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。 | [doc](../../deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 3 | tutorial | 一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 /z///z'/ * log/z/ 估算到集合边界的距离，并以连续灰阶显示边界细节。 | [doc](../../deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 3 | tutorial | 一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。 | [doc](../../deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 3 | tutorial | Lindenmayer Systems 是一个 2D L-system 分形树 shader。它用路径编码遍历分支规则，用旋转/平移矩阵把采样点映射到每一级枝条局部空间，再以 capped cylinder 距离场画出树干和枝条。适合学习 L-system、IFS 路径展开、2D SDF 图形和风吹枝条动画。 | [doc](../../deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 4 | core | 一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。 | [doc](../../deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 4 | tutorial | 一个 Coxeter triangle group tiling shader。它根据 p/q/r 判断球面、欧氏或双曲空间，构造反射平面并反复折叠点到基本三角域，再用到三条边的距离绘制抗锯齿 tiling 线。 | [doc](../../deep-generated/shaders/4sf3zX-Tilings.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 4 | tutorial | 一个基于圆反演的 Poincare disc 平铺动画。它把点反复反射回中心 polygon，利用反射次数着色，再在局部 polygon 的边弧上绘制随时间运动的矩形图案。 | [doc](../../deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 4 | core | 一个 Poincare 圆盘里的双曲 Truchet 织纹。代码把屏幕点反复反演回基础双曲域，在每个域内随机配对边并画 Bezier 连接线，再用多层描边和外圈装饰做出 Escher 式编织图案。 | [doc](../../deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 4 | core | 一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。 | [doc](../../deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | 4 | reference | 一个高质量 distance field 空间变形样本。它适合学习 infinite repeated grid、非线性空间缩放、变形前后双法线和三向纹理投影的组合，但授权限制很强，只适合作为阅读和概念参考。 | [doc](../../deep-generated/shaders/XtSGDK-Rotating_Structure.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 846 | Mandelbulb - derivative / 经典 Mandelbulb 分形 distance estim... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 96 | [doc](../../deep-generated/shaders/ltfSWn-Mandelbulb_-_derivative.md) |
| 750 | Menger Sponge / 标准、清晰、可复用的 Menger Sponge raymar... | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 95 | [doc](../../deep-generated/shaders/4sX3Rn-Menger_Sponge.md) |
| 564 | Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../../deep-generated/shaders/ttyGzW-Alexander_horned_sphere_zoom.md) |
| 565 | Julia - Quaternion 3 / 带时间重投影的四元数 Julia path tracing s... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../../deep-generated/shaders/3tsyzl-Julia_-_Quaternion_3.md) |
| 698 | Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../../deep-generated/shaders/lt3cz7-Polyhedral_Gears.md) |
| 875 | Kleinian Seahorse / 带路径追踪积累的 Kleinian 分形海马 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../../deep-generated/shaders/Ns2fzy-Kleinian_Seahorse.md) |
| 915 | HardSurface Sphere [2] / 把三角 Voronoi 面板真正雕进球面距离场的硬表面 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 94 | [doc](../../deep-generated/shaders/fdGfW1-HardSurface_Sphere_2_.md) |
| 438 | Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/tl3GW2-Portal_1.md) |
| 567 | Escher's prentententoonstelling / Escher Droste 画廊 shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 93 | [doc](../../deep-generated/shaders/Mdf3zM-Escher_s_prentententoonstelling.md) |
| 411 | Mandelbrot - distance / Mandelbrot distance estimation 示例 | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/lsX3W4-Mandelbrot_-_distance.md) |
| 574 | Linear To Hilbert / Hilbert 曲线重排可视化 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/llGcDm-Linear_To_Hilbert.md) |
| 617 | Lindenmayer Systems / 2D L-system 分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 92 | [doc](../../deep-generated/shaders/XtyGzh-Lindenmayer_Systems.md) |
| 570 | Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../../deep-generated/shaders/XsffWj-Simplex_Truchet_Tubing.md) |
| 576 | Tilings / 白底黑线的圆盘 tiling | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../../deep-generated/shaders/4sf3zX-Tilings.md) |
| 605 | Poincare Disc Animation / 基于圆反演的 Poincare disc 平铺动画 | 空间重复、镜像、折叠与分形距离估计 | 4 | tutorial | 92 | [doc](../../deep-generated/shaders/mlGfzV-Poincare_Disc_Animation.md) |
| 664 | Hyperbolic Poincare Weave / Poincare 圆盘里的双曲 Truchet 织纹 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../../deep-generated/shaders/tljyRR-Hyperbolic_Poincare_Weave.md) |
| 789 | Math Zoo - Alien Orb / 高质量 gyroid 形体展示样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 92 | [doc](../../deep-generated/shaders/tlcXWX-Math_Zoo_-_Alien_Orb.md) |
| 845 | Rotating Structure / 高质量 distance field 空间变形样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | reference | 92 | [doc](../../deep-generated/shaders/XtSGDK-Rotating_Structure.md) |
| 713 | Fractal Explorer / 交互式分形空间漫游器 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 92 | [doc](../../deep-generated/shaders/4s3GW2-Fractal_Explorer.md) |
| 178 | mandelbulb_ / 经典 power-8 Mandelbulb shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/MdXSWn-mandelbulb_.md) |
| 205 | Apollonian / 经典 Apollonian/Kleinian 分形 rayma... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4ds3zn-Apollonian.md) |
| 432 | Planet Fall / 基于球面 Fibonacci 分布的有机星球 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/lltBWB-Planet_Fall.md) |
| 434 | Plants growing from nowhere / 用 log-spherical 映射生成螺旋植物的单 pass... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/cdVXDK-Plants_growing_from_nowhere.md) |
| 444 | Winding Menger Tunnel / 把 Menger 分形墙体沿弯曲路径包裹成隧道的 raymar... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4scXzn-Winding_Menger_Tunnel.md) |
| 506 | Shaderdough / 展示 icosahedron folding 和拓扑扭曲的 S... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4tc3WB-Shaderdough.md) |
| 582 | Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/XldSDs-Mobius_Object.md) |
| 636 | Weaved 3D Truchet / 三维交织 Truchet 管线 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4lSBzm-Weaved_3D_Truchet.md) |
| 655 | Radiolarian #3 / 二十面体折叠的放射虫 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4sdGzs-Radiolarian_3.md) |
| 718 | HexaGold 2 / 结构清晰的六边形 SDF 隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/sltSR2-HexaGold_2.md) |
| 739 | Britney's Spaceship / video texture 驱动的分形飞船 raymarch... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4tX3Rj-Britney_s_Spaceship.md) |
| 778 | The cubitree / 分形方块树 raymarch | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/4dXSzn-The_cubitree.md) |
| 873 | Flying into digital tunnel / 清楚的程序化数字隧道 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 91 | [doc](../../deep-generated/shaders/wsGSRz-Flying_into_digital_tunnel.md) |
| 322 | Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 91 | [doc](../../deep-generated/shaders/MsfGRr-Julia_-_Quaternion_1.md) |
| 709 | Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | tutorial | 90 | [doc](../../deep-generated/shaders/4df3Rn-Mandelbrot_-_smooth.md) |
| 483 | It's a Question of Time / 用 Descartes configuration 生成 Ap... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 90 | [doc](../../deep-generated/shaders/lljfRD-It_s_a_Question_of_Time.md) |
| 606 | Icosahedron twist / “按最近 icosahedron 顶点扭曲空间”的 SDF demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 90 | [doc](../../deep-generated/shaders/Mtc3RX-Icosahedron_twist.md) |
| 196 | Menger Journey / 经典 Menger/KIFS 分形飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/Mdf3z7-Menger_Journey.md) |
| 446 | Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/NstSDs-Hyperbolic_Group_Limit_Set.md) |
| 481 | Angels / 用重复折叠 SDF 制作的群体飞翔场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 90 | [doc](../../deep-generated/shaders/lssGRM-Angels.md) |
| 614 | Larval / KIFS 外星分形发光体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/ldB3Rz-Larval.md) |
| 669 | Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/ldyGWm-Menger_Sponge_Variation.md) |
| 674 | Root Sanctum / 沿弯曲路径飞行的分形根系洞穴 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/3c2fz1-Root_Sanctum.md) |
| 728 | Quadtree Truchet / 多尺度 quadtree Truchet 图案 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/4t3BW4-Quadtree_Truchet.md) |
| 795 | kali-traps d / 以 Kali-set surface trap 为主体的体积穿行样本 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 90 | [doc](../../deep-generated/shaders/4lX3RB-kali-traps_d.md) |
| 695 | Rhodium Fractalscape / 4k intro 移植的 KIFS 水晶分形场景 | 空间重复、镜像、折叠与分形距离估计 | 5 | reference | 90 | [doc](../../deep-generated/shaders/ltKGzc-Rhodium_Fractalscape.md) |
| 53 | Octagrams / 短小的 octagram/arabesque 风格 rayma... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../../deep-generated/shaders/tlVGDt-Octagrams.md) |
| 188 | Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../../deep-generated/shaders/7lKSWW-Truchet_Kaleidoscope_FTW.md) |
| 525 | Spherical polyhedra / 球面正多面体投影 demo | 空间重复、镜像、折叠与分形距离估计 | 3 | tutorial | 89 | [doc](../../deep-generated/shaders/4dBXWD-Spherical_polyhedra.md) |
| 588 | tm gyroid 2 / 双 gyroid 周期曲面 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../../deep-generated/shaders/tXtyW8-tm_gyroid_2.md) |
| 691 | Impossible Ring / 极简不可能环 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 89 | [doc](../../deep-generated/shaders/WslyzX-Impossible_Ring.md) |
| 950 | Möbius balls / 结合 Möbius 带造型、环形球重复和 IBL 材质的 ra... | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 89 | [doc](../../deep-generated/shaders/ldl3zr-M_bius_balls.md) |
| 159 | Sphere Gears / 高度优化的球面齿轮 SDF shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 89 | [doc](../../deep-generated/shaders/tt2XzG-Sphere_Gears.md) |
| 162 | Fractal Flythrough / 程序分形建筑飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../../deep-generated/shaders/4s3SRN-Fractal_Flythrough.md) |
| 237 | Flux Core / CC0 的科幻能量核心 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../../deep-generated/shaders/ltlSWf-Flux_Core.md) |
| 301 | Colored lines / 把 2D IFS 折叠图案转成空间线束的 raymarch s... | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../../deep-generated/shaders/tsBSWD-Colored_lines.md) |
| 372 | Shaderdough fairy / 二十面体折叠和扭曲生成的霓虹抽象体 | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 89 | [doc](../../deep-generated/shaders/4lGyW1-Shaderdough_fairy.md) |
| 80 | Remnant X / 带音乐的分形机械飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../../deep-generated/shaders/4sjSW1-Remnant_X.md) |
| 134 | Inside the mandelbulb II / CC0 的玻璃 Mandelbulb 内外边界渲染 | 空间重复、镜像、折叠与分形距离估计 | 5 | advanced | 89 | [doc](../../deep-generated/shaders/mtScRc-Inside_the_mandelbulb_II.md) |
| 455 | Warp speed / 极简的 warp speed shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/Msl3WH-Warp_speed.md) |
| 521 | Path to the colorful infinity / 极简分形层叠飞行 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/WtjyzR-Path_to_the_colorful_infinity.md) |
| 818 | Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 88 | [doc](../../deep-generated/shaders/Mdl3RH-Iterations_-_trigonometric.md) |
| 287 | Apollian with a twist / CC0 的 2D Apollonian 分形发光图 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/Wl3fzM-Apollian_with_a_twist.md) |
| 357 | mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| 758 | [Inércia 2022] Energetic Flyby / 高速飞过一个发光、反射、带孔洞的分形隧道 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/csjGDD-_In_rcia_2022_Energetic_Flyby.md) |
| 857 | Server Room / 无贴图的分形科幻通道 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/MdySzc-Server_Room.md) |
| 880 | fractal pulse / 灰度 KIFS/Julia 风格分形 raymarch | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 88 | [doc](../../deep-generated/shaders/MlsfR4-fractal_pulse.md) |
| 893 | kaleidoscopic iterative function / 极简 KIFS 分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/MdKyRw-kaleidoscopic_iterative_function.md) |
| 908 | Ancient Temple / “分形距离估计伪装成古代神庙长廊”的 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/4lX3Rj-Ancient_Temple.md) |
| 953 | More Fractal Ropes / 分形绳索 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 88 | [doc](../../deep-generated/shaders/7sscW4-More_Fractal_Ropes.md) |
| 132 | Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/ttscWn-Mandelbrot_Pattern_Decoration.md) |
| 175 | Exit the Matrix / Matrix 风格的 KIFS 体积空间 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | core | 88 | [doc](../../deep-generated/shaders/NlsXDH-Exit_the_Matrix.md) |
| 180 | Tribute to Marc-Antoine Mathieu / 用 SDF 构造的黑白建筑悖论 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/XlfBR7-Tribute_to_Marc-Antoine_Mathieu.md) |
| 281 | Liberation of the True Self / 反射式分形结构 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/tlGfzd-Liberation_of_the_True_Self.md) |
| 318 | Monster / 受限授权的有机分形角色/雕塑 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/4sX3R2-Monster.md) |
| 200 | Circuits / 短小的 2D 分形线路 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../../deep-generated/shaders/XlX3Rj-Circuits.md) |
| 203 | Undulating Urchin / 彩色极坐标管束 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 87 | [doc](../../deep-generated/shaders/332XWd-Undulating_Urchin.md) |
| 241 | Simplicity / 极简分形场 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../../deep-generated/shaders/lslGWr-Simplicity.md) |
| 282 | The Inversion Machine / 带程序化声音的空间反演机器 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 87 | [doc](../../deep-generated/shaders/4dsGD7-The_Inversion_Machine.md) |
| 103 | Generators / 抽象科幻发生器场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../../deep-generated/shaders/Xtf3Rn-Generators.md) |
| 135 | Bubble rings / 用 stereographic projection 渲染 4... | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 87 | [doc](../../deep-generated/shaders/WdB3Dw-Bubble_rings.md) |
| 910 | Iterations - inversion 2 / 纯 2D 螺旋反演迭代 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/4t3SzN-Iterations_-_inversion_2.md) |
| 939 | Mycorrhizae [294] / code-golf 风格的菌丝隧道密度 shader | 空间重复、镜像、折叠与分形距离估计 | 2 | case-study | 86 | [doc](../../deep-generated/shaders/33VGzW-Mycorrhizae_294_.md) |
| 131 | Trailing the Twinkling Tunnel .. / 极简 gyroid 隧道 audiovis shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../../deep-generated/shaders/WfcGWj-Trailing_the_Twinkling_Tunnel_...md) |
| 191 | fractal trees gif / 绿色有机分形树 shader | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../../deep-generated/shaders/llXfRr-fractal_trees_gif.md) |
| 259 | Clearly a bug / 由 raymarch 中的矩阵错误演化出来的抽象发光隧道 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../../deep-generated/shaders/33cGDj-Clearly_a_bug.md) |
| 387 | Ethereal / 短代码的体积分形渲染 | 空间重复、镜像、折叠与分形距离估计 | 3 | case-study | 86 | [doc](../../deep-generated/shaders/ltB3DG-Ethereal.md) |
| 66 | Taste of Noise 7 / 有机噪声形态实验 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/NddSWs-Taste_of_Noise_7.md) |
| 79 | Phantom Star for CineShader / IFS box 体积幻影 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 86 | [doc](../../deep-generated/shaders/ttKGDt-Phantom_Star_for_CineShader.md) |
| 828 | String theory / 极短的 2D 迭代线网 shader | 空间重复、镜像、折叠与分形距离估计 | 1 | case-study | 84 | [doc](../../deep-generated/shaders/XdSSz1-String_theory.md) |
| 10 | Fractal Land / 卡通化分形飞行场景 | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../../deep-generated/shaders/XsBXWt-Fractal_Land.md) |
| 64 | Geodesic tiling / 基于二十面体折叠的球面测地线铺砖 shader | 空间重复、镜像、折叠与分形距离估计 | 4 | advanced | 84 | [doc](../../deep-generated/shaders/llVXRd-Geodesic_tiling.md) |
| 28 | fractal pyramid / 短小的分形 raymarch shader | 空间重复、镜像、折叠与分形距离估计 | 3 | core | 82 | [doc](../../deep-generated/shaders/tsXBzS-fractal_pyramid.md) |

## 2.4 高度场追踪：海面、地形与单值表面

掌握海面、山地、沙丘等单值表面如何用高度函数和区间搜索快速求交。

### 要掌握的概念

- height map
- height field tracing
- terrain march
- 法线差分
- LOD height
- relaxation marching

### 练习目标

- 写一个噪声地形
- 实现海面高度场求交
- 按距离降低法线细节

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 5 | tutorial | Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。 | [doc](../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 4 | tutorial | 一个针对规则高度场三角网格的 ray traversal 技巧演示。它把 grid DDA、对角线划分和滚动更新三角顶点结合起来，实现每步单 height sample 的 ray-triangle 测试。 | [doc](../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 4 | core | 一个把多尺度 Voronoi 预计算成 heightmap 再 raymarch 的石材 shader。它先在 buffer 中生成可重复的抽象岩石高度图，再把高度图当作凹凸平面渲染，配合 tri-planar 纹理、曲率暗化、AO 和高光得到复杂矿物表面。 | [doc](../../deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | 4 | core | 一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。 | [doc](../../deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | 2 | tutorial | 一个黑白正弦高度场切片 shader。它用随 z 和时间变化的高度函数定义波面，再用周期 z 条带只保留细线，raymarch 出线框式波浪。 | [doc](../../deep-generated/shaders/tsKSzR-sin_wave.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 743 | Triangulated Heightfield Trick 2 / 三角网格高度场 ray tracing 技巧演示 | 高度场追踪：海面、地形与单值表面 | 5 | tutorial | 96 | [doc](../../deep-generated/shaders/tlXSzB-Triangulated_Heightfield_Trick_2.md) |
| 737 | Triangulated Heightfield Trick / 针对规则高度场三角网格的 ray traversal 技巧演示 | 高度场追踪：海面、地形与单值表面 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/XlcBRX-Triangulated_Heightfield_Trick.md) |
| 248 | Precalculated Voronoi Heightmap / 把多尺度 Voronoi 预计算成 heightmap 再 r... | 高度场追踪：海面、地形与单值表面 | 4 | core | 91 | [doc](../../deep-generated/shaders/ldtGWj-Precalculated_Voronoi_Heightmap.md) |
| 343 | Abstract Plane / 随机 3D tile 抽象地表 shader | 高度场追踪：海面、地形与单值表面 | 4 | core | 89 | [doc](../../deep-generated/shaders/4sGSRV-Abstract_Plane.md) |
| 540 | sin_wave / 黑白正弦高度场切片 shader | 高度场追踪：海面、地形与单值表面 | 2 | tutorial | 88 | [doc](../../deep-generated/shaders/tsKSzR-sin_wave.md) |

## 2.5 体素、网格遍历与离散空间

理解 DDA、voxel traversal、方块世界和离散 cell 如何替代连续 SDF。

### 要掌握的概念

- DDA
- voxel
- grid traversal
- cell id
- voxel AO
- edge rendering

### 练习目标

- 写一个 2D/3D DDA
- 给体素块加边线
- 把 hash cell 变成随机城市/方块地形

### 读法

先找 ray setup 和求交函数，再看 `map` 或 traversal 如何返回距离/材质。读几何类 shader 时，把空间变换画出来比逐行抄公式更重要。

### 核心阅读顺序

| 序号 | Shader | 难度 | 角色 | 为什么读 | 文档 |
|---:|---|---:|---|---|---|
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 5 | reference | 一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。 | [doc](../../deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 5 | reference | 一个把 SDF 场景离散成体素 mipmap，再在最终 pass 中用 cone tracing 近似全局光照的 Shadertoy 工程样本。重点不在几何复杂度，而在“如何用 cubemap pass 当作 3D voxel texture 和 temporal mipmap 存储”。 | [doc](../../deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 5 | reference | 一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。 | [doc](../../deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 5 | reference | 一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。 | [doc](../../deep-generated/shaders/4ds3WS-Minecraft.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 5 | reference | Voxel Terrain Minmax Traversal 是一个把高度场压进 cubemap，并用 minmax mipmap/quadtree traversal 加速体素地形求交的复杂地形 shader。画面上是块状峡谷、草地、蓝天和云，但知识库里更值得索引的是它的数据组织方式：cubemap 不只是环境贴图，而是承载高度、标记和层级 minmax… | [doc](../../deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 5 | reference | Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据… | [doc](../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 5 | reference | 一个非常有工程价值的 cubemap 体数据打包样本。它展示了如何把昂贵的 3D cellular/Voronoi isosurface 预计算到 cubemap，再在 Image pass 中以平滑采样方式实时 raymarch。 | [doc](../../deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 969 | Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch... | 5 | reference | Polar Grid Raymarch Traversal 是一个极坐标网格 traversal 与 SDF raymarch 混合案例。它把径向线和圆弧构成的 polar cell 当作空间分区，用 gCD 约束 raymarch 步长，避免跨过 cell 边界；局部几何则由高度函数、纹理和 opExtrusion() 挤出成不同高度的径向柱块。Buff… | [doc](../../deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 999 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 5 | reference | 一个基于 snub polygon 镶嵌的 raymarch 城市场景。它把空间划分为非正交多边形单元，每个单元按噪声高度挤出成建筑或塔，再用 cell 边界约束步长来稳定遍历复杂镶嵌结构。 | [doc](../../deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 4 | tutorial | 一个 quadtree 方格棱柱 raymarch shader。它把二维 SDF 方块按 quadtree 规则细分，再挤出为不同高度的 3D prism，并用 cell-boundary 距离限制步进，是学习“网格结构 + SDF raymarch + 准遍历”的高价值样本。 | [doc](../../deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 5 | reference | 一个混合 voxel DDA 与 cell 内 SDF 的圆角体素 renderer。它先用整数网格快速找到被占用 voxel，再在当前 cell 中 raymarch 圆角盒距离场，让每个方块拥有圆润边缘、局部法线和更丰富的光照。 | [doc](../../deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 3 | tutorial | Sphere of cubes 是一个用网格穿越算法渲染“球形体素块阵”的小型 ray tracing 样本。它先用解析球体裁剪射线范围，再在规则立方体网格中逐格前进，找到第一个中心落入球体内部的立方体并按命中面轴上色。适合学习 DDA/grid traversal、体素占用判断和无需 SDF 的程序几何求交。 | [doc](../../deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 946 | Sparse grid marching / 稀疏重复网格 marching 技术示例 | 3 | tutorial | Sparse grid marching 是一个稀疏重复网格 marching 技术示例。它把空间划成 cell，绝大多数 cell 为空；空 cell 返回当前射线到 cell 边界的退出距离，少数 cell 才返回球、四面体或盒形物体的 SDF。它的核心学习价值是：在程序 SDF 场景中，空间划分和空区域跳跃往往比单个距离函数更重要。 | [doc](../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 4 | advanced | 一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。 | [doc](../../deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 4 | core | 一个使用 2D grid DDA 加速程序化灯笼场景的 raytracing 示例。每个格子隐式生成一盏灯，射线按格子遍历，只测试当前格子的球/杆，再用邻域解析公式近似 AO 和发光贡献。 | [doc](../../deep-generated/shaders/4sB3D1-Lanterns.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 4 | core | 一个可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景。代码用 SDF 拼出 Pac-Man、gum、地面和 ghost，再用特殊追踪器在靠近表面时切入 voxel cell 检查，得到像素游戏角色变成三维方块体的效果。 | [doc](../../deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 3 | core | 一个 branchless DDA 体素 raycaster。它把体素遍历中的“选择下一个轴”改写成向量 mask 运算，减少 GPU 上的分支分歧，并用程序体素场渲染灰白方块通道。 | [doc](../../deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 4 | advanced | 一个用 2D regular grid 作为加速结构的无限圆柱地形 raytracer。它沿射线在 xz 网格中 DDA 前进，每格只与当前柱体求交，首次命中即停止，从而高效渲染大量高度不同的圆柱阵列。 | [doc](../../deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |

### 本章完整索引

| 序号 | Shader | 主章节 | 难度 | 角色 | 优先级 | 文档 |
|---:|---|---|---:|---|---:|---|
| 940 | Isosurface with SSS / 把 128^3 密度场和光穿透结果打包进 cubemap page | 体素、网格遍历与离散空间 | 5 | reference | 98 | [doc](../../deep-generated/shaders/WdjfDG-Isosurface_with_SSS.md) |
| 837 | Voxel Cone Tracing / 把 SDF 场景离散成体素 mipmap | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../../deep-generated/shaders/WdlyWs-Voxel_Cone_Tracing.md) |
| 896 | Cube Castle / 程序化体素城堡生成器 | 体素、网格遍历与离散空间 | 5 | reference | 97 | [doc](../../deep-generated/shaders/DtBGzt-Cube_Castle.md) |
| 554 | Minecraft / 完整的程序化 Minecraft 体素渲染器 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/4ds3WS-Minecraft.md) |
| 720 | Voxel Terrain Minmax Traversal / 把高度场压进 cubemap | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/csscD4-Voxel_Terrain_Minmax_Traversal.md) |
| 816 | Asteroid Debris / 用 cubemap face 预计算 3D 距离场 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/tsGXWm-Asteroid_Debris.md) |
| 867 | Geometric Cellular Surfaces / 非常有工程价值的 cubemap 体数据打包样本 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/Wt33zH-Geometric_Cellular_Surfaces.md) |
| 969 | Polar Grid Raymarch Traversal / 极坐标网格 traversal 与 SDF raymarch... | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/XXscRs-Polar_Grid_Raymarch_Traversal.md) |
| 999 | Snub Polygon Raymarch Traversal / 基于 snub polygon 镶嵌的 raymarch 城市场景 | 体素、网格遍历与离散空间 | 5 | reference | 96 | [doc](../../deep-generated/shaders/W3V3zR-Snub_Polygon_Raymarch_Traversal.md) |
| 894 | 2D SDF Quadtree Prisms / quadtree 方格棱柱 raymarch shader | 体素、网格遍历与离散空间 | 4 | tutorial | 95 | [doc](../../deep-generated/shaders/mltyDX-2D_SDF_Quadtree_Prisms.md) |
| 568 | Rounded Voxels / 混合 voxel DDA 与 cell 内 SDF 的圆角体素... | 体素、网格遍历与离散空间 | 5 | reference | 95 | [doc](../../deep-generated/shaders/4djGWR-Rounded_Voxels.md) |
| 793 | Sphere of cubes / 用网格穿越算法渲染“球形体素块阵”的小型 ray tracin... | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/7ds3zB-Sphere_of_cubes.md) |
| 946 | Sparse grid marching / 稀疏重复网格 marching 技术示例 | 体素、网格遍历与离散空间 | 3 | tutorial | 93 | [doc](../../deep-generated/shaders/XlfGDs-Sparse_grid_marching.md) |
| 194 | Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 体素、网格遍历与离散空间 | 4 | advanced | 93 | [doc](../../deep-generated/shaders/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| 839 | Lanterns / 使用 2D grid DDA 加速程序化灯笼场景的 raytr... | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../../deep-generated/shaders/4sB3D1-Lanterns.md) |
| 843 | Voxel Pac-Man / 可在平滑 SDF 和体素化外观之间切换的 Pac-Man 场景 | 体素、网格遍历与离散空间 | 4 | core | 93 | [doc](../../deep-generated/shaders/MlfGR4-Voxel_Pac-Man.md) |
| 401 | Branchless Voxel Raycasting / branchless DDA 体素 raycaster | 体素、网格遍历与离散空间 | 3 | core | 92 | [doc](../../deep-generated/shaders/4dX3zl-Branchless_Voxel_Raycasting.md) |
| 238 | Grid of Cylinders / 用 2D regular grid 作为加速结构的无限圆柱地形... | 体素、网格遍历与离散空间 | 4 | advanced | 92 | [doc](../../deep-generated/shaders/4dSGW1-Grid_of_Cylinders.md) |
| 469 | Volumetric Stanford Bunny / 把 32 立方 Stanford Bunny 体素硬编码进 s... | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../../deep-generated/shaders/MdlyDs-Volumetric_Stanford_Bunny.md) |
| 553 | A lot of spheres / 用规则网格加速的动态球体光线追踪 shader | 体素、网格遍历与离散空间 | 4 | core | 92 | [doc](../../deep-generated/shaders/lsX3WH-A_lot_of_spheres.md) |
| 244 | Wolfenstein 3D / 纯程序贴图的 Wolfenstein 3D raycaster | 体素、网格遍历与离散空间 | 3 | core | 91 | [doc](../../deep-generated/shaders/4sfGWX-Wolfenstein_3D.md) |
| 265 | Descent 3D / 基于 grid marching 的程序化霓虹城市俯冲 shader | 体素、网格遍历与离散空间 | 4 | core | 91 | [doc](../../deep-generated/shaders/wdfGW4-Descent_3D.md) |
| 157 | Hybrid SDF-Voxel Traversal / 混合 SDF 与体素 DDA 的遍历实验 | 体素、网格遍历与离散空间 | 5 | advanced | 91 | [doc](../../deep-generated/shaders/dtVSzw-Hybrid_SDF-Voxel_Traversal.md) |
| 797 | Voxel Corridor / 体素化隧道走廊 shader | 体素、网格遍历与离散空间 | 4 | core | 90 | [doc](../../deep-generated/shaders/MdVSDh-Voxel_Corridor.md) |
| 58 | Cubescape / 音乐响应的圆角方块地景 shader | 体素、网格遍历与离散空间 | 4 | advanced | 88 | [doc](../../deep-generated/shaders/Msl3Rr-Cubescape.md) |
| 748 | Outline #1: Voxel tunnel / live-coding 风格的体素隧道 shader | 体素、网格遍历与离散空间 | 2 | case-study | 87 | [doc](../../deep-generated/shaders/MscBRs-Outline_1_Voxel_tunnel.md) |
| 20 | Voxel Edges / 体素边缘检测 shader | 体素、网格遍历与离散空间 | 3 | core | 84 | [doc](../../deep-generated/shaders/4dfGzs-Voxel_Edges.md) |
