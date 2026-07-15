# 3.3 曲线、多项式与特殊隐式面求交

[返回教学手册目录](../说明.md)

所属阶段：03 相机射线与直接几何查询

处理胶囊、圆环、Bezier、二次曲面和高阶多项式根。

## 学习定位

### 要掌握的概念

- 曲线、多项式与特殊隐式面求交
- 处理胶囊、圆环、Bezier、二次曲面和高阶多项式根。

### 练习目标

- 在源码中定位“曲线、多项式与特殊隐式面求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #934 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 已深读，已有二次复查记录（reviewed_visual_and_code_quartic_raytrace） | 解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面… | [doc](../../../01-深读源文档/逐篇分析/XsGyDh-Raytraced_Quartic_Surface.md) |
| #758 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_bspline_quartic_surface） | 解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模… | [doc](../../../01-深读源文档/逐篇分析/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |

### 横向比较顺序

- 解析射线求交：2 个。先读 #758 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例、#934 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。

本章学习目标：处理胶囊、圆环、Bezier、二次曲面和高阶多项式根。

## 本章技术分布

- Shader 数量：2
- 难度范围：5-5
- 角色结构：参考 2
- 预览能力：完整可预览 2
- 整理质量：初次深读 2，二次复查 2，二次审计候选 2

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 球、平面、盒与解析最近命中 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 解析射线求交（2）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 光学界面、折射、Fresnel 与全反射、球、平面、盒与解析最近命中。 本章目标仍然是：处理胶囊、圆环、Bezier、二次曲面和高阶多项式根。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #758 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例 | 5 | 参考 | 旋转体器皿很适合用 1D 半径曲线建模；控制点数组比手调大量球/圆柱组合更自然。；对每段曲线先做 bounds，再解精确方程，是复杂解析几何在 shader 里可运行的关键。；当… |
| #934 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 5 | 参考 | 高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。；复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。；折射物体需要内外表面标记；… |

## 案例详解

### #934 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader

- 原站：https://www.shadertoy.com/view/XsGyDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsGyDh-Raytraced_Quartic_Surface.md)
- 学习位置：03 相机射线与直接几何查询 / 曲线、多项式与特殊隐式面求交
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quartic_raytrace）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。

**做法拆解**

### 当前代码阅读 这是 Buffer A + Image 的两 pass shader。重点是解析 ray tracing，不是 SDF raymarch。 关键路径： - Buffer A 中 solve_quadric()、solve_cubic()、solve_quartic() 来自 Graphics Gems / NinjaKoala 修正思路，用于求一元二次、三次、四次方程实根。 - quarticIntersect(ro, rd) 先设置四次曲面系数。默认 SHAPE == 0 是 Goursat / tangle cube-like surface，然后把 ray 的 ro + rd*t 代入一般四次曲面方程，展开成 C4*t^4 + C3*t^3 + C2*t^2 + C1*t + C0 = 0，再用 solve_quartic() 求交点。 - quarticNorm(p) 对四次曲面方程做偏导，得到解析法线，并用 transQuartic() / invTransQuartic() 处理物体旋转。 - intersect() 同时测试 quartic、后墙平面和地面平面，返回距离、内外表面标记和 object ID。 - Buffer A 的 mainImage() 做最多 5 次 bounce。命中 quartic 时尝试 refract() 并翻转折射率，不能折射或命中墙面时改为反射；同时做 bump、纹理、Fresnel、jittered shadow 和上一帧 iChannel1 的轻微 temporal blur。 - Image pass 读取 Buffer A，围绕伪光源做 …

**独特亮点**

高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。；复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。；折射物体需要内外表面标记；即使没有完整介质 stack，也要在每次折射后翻转折射率。；后处理 radial blur 可以在单独 Image pass 中读 Buffer A，避免污染主渲染逻辑。

**学习动作**

- 在源码中定位“曲线、多项式与特殊隐式面求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#758 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例

**边界与注意**

- 四次系数展开非常长，适合作为参考，不适合手工频繁修改。
- 作者也在注释中说明折射/反射 loop 是快速拼接版本，没有严格介质栈。
- jittered shadows 和 temporal blur 是视觉 hack，单帧或不同帧率下可能有抖动。

### #758 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例

- 原站：https://www.shadertoy.com/view/wlBcWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md)
- 学习位置：03 相机射线与直接几何查询 / 曲线、多项式与特殊隐式面求交
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bspline_quartic_surface）
- 技术标签：光学界面、折射、Fresnel 与全反射、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模如何进入 ray tracing”的完整链路。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的解析 ray tracer。几何主体不是 mesh，也不是距离场，而是“1D quadratic uniform B-spline profile + surface of revolution”。每个器皿由一串半径控制点定义，traceSurface 每次取连续三个 control points 生成一段二次多项式半径函数，再把这段曲线绕轴旋转成曲面。 关键函数分工如下： - coeffsForCP 和 applyCoeffs：把二次 uniform B-spline 的三点局部支撑转成当前 section 的二次多项式半径 r(z)。 - intersectSection：对某一段旋转曲面做 ray intersection。方程本质是射线到旋转轴的径向距离平方 d^2 等于半径函数平方 (az^2+bz+c)^2，展开后是四次方程。 - solve_quadric、solve_cubic、solve_quartic：通用多项式求根。这里还做了 Newton-Raphson 修正，并用反转系数的技巧避免四次项系数在 dz 接近 0 时导致灾难性抵消。 - intersectCylinder 和 box：提前用 capped cylinder / bounding box 做粗剔除，减少不必要的 quartic 求解。 - traceSurface：按 ray 的 y 方向选择 section 遍历顺序，命中第一个有效 section 后可以 break，因为 section 沿旋转轴有序。 - traceScene：组合酒杯外壁/内壁、酒面、酒瓶外壁/内壁、…

**独特亮点**

旋转体器皿很适合用 1D 半径曲线建模；控制点数组比手调大量球/圆柱组合更自然。；对每段曲线先做 bounds，再解精确方程，是复杂解析几何在 shader 里可运行的关键。；当四次方程某个高阶系数接近 0 时，直接归一化会造成数值问题；反转系数并求 1/t 是值得记住的稳定性技巧。；内壁可以复用同一套 surface 求交，只要缩小控制点半径并翻转 normal。；透明材质演示需要高频环境和桌面纹理，否则曲面折射/反射的轮廓优势不明显。

**学习动作**

- 在源码中定位“曲线、多项式与特殊隐式面求交”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#934 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader

**边界与注意**

- 这套方法适合绕轴旋转的器皿，不适合任意非旋转曲面或复杂拓扑模型。
- Quartic 求解比 sphere/box 昂贵，数值稳定性依赖 bounds、Newton 修正和足够保守的阈值。
- 渲染是教育向透明材质近似，没有完整 caustics、粗糙折射、多重重要性采样或真实体积散射。
