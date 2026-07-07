# 2.1 相机射线与解析几何求交

[返回教学手册目录](../README.md)

所属阶段：程序几何：射线、SDF、高度场、体素与空间折叠

掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

## 学习定位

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

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #314 Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 已深读，建议二次审计（reviewed_visual_and_code） | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些… | [doc](../../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| #921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 已深读，建议二次审计（reviewed_visual_and_code_quartic_raytrace） | 解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面… | [doc](../../../deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| #654 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_ray_tracing_tutorial） | 带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一… | [doc](../../../deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit） | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| #824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 已深读，建议二次审计（reviewed_visual_and_code_multipass_mesh_animation） | Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shad… | [doc](../../../deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| #918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例 | 已深读，已有二次复查记录（reviewed_visual_and_code_bspline_quartic_surface） | 解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模… | [doc](../../../deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md) |
| #629 Sphere - projection / 解析投影教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_mit） | Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参… | [doc](../../../deep-generated/shaders/XdBGzd-Sphere_-_projection.md) |
| #835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik） | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机… | [doc](../../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |

### 横向比较顺序

- 2D 形状函数、mask 与抗锯齿：4 个。先读 #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#629 Sphere - projection / 解析投影教学 shader、#382 Da Rasterizer / 手写极简 rasterizer shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 反射、折射、Fresnel 与玻璃/水/晶体：2 个。先读 #314 Ray Tracing - Primitives / ray-primitive intersection 函数库加...、#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Bloom、景深、运动模糊、色调映射与风格化后期：2 个。先读 #536 Sphere - antialias / 解析球体抗锯齿 demo、#12 Cube lines / 可配置的发光线条立方体 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：2 个。先读 #732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader、#608 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：2 个。先读 #874 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #314 Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 已深读，建议二次审计（reviewed_visual_and_code） | 一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些… | [doc](../../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md) |
| #921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 已深读，建议二次审计（reviewed_visual_and_code_quartic_raytrace） | 解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面… | [doc](../../../deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md) |
| #824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +... | 已深读，建议二次审计（reviewed_visual_and_code_multipass_mesh_animation） | Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shad… | [doc](../../../deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md) |
| #654 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_ray_tracing_tutorial） | 带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一… | [doc](../../../deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md) |
| #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit） | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md) |
| #835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik） | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机… | [doc](../../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md) |

本章学习目标：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

## 本章技术分布

- Shader 数量：18
- 难度范围：2-5
- 角色结构：教程 7，参考 6，核心 4，案例 1
- 预览能力：完整可预览 18
- 整理质量：初次深读 18，二次复查 1，二次审计候选 13

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 18 |
| 技术实现/几何生成/SDF_Raymarching | 16 |
| 技术实现/渲染与材质/法线_阴影_AO | 16 |
| 技术实现/几何生成/解析几何求交 | 15 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 12 |
| 技术实现/后处理/色调映射 | 10 |
| 技术实现/程序信号/Hash_随机 | 8 |
| 技术实现/音视频与输入/纹理采样 | 8 |
| 技术实现/运行能力/依赖外部媒体 | 7 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 6 |
| 技术实现/后处理/抗锯齿 | 6 |
| 技术实现/后处理/Blur_Gaussian_Bokeh | 6 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D 形状函数、mask 与抗锯齿（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/运行能力/可完整预览、技术实现/后处理/抗锯齿。 本章目标仍然是：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 2 | 教程 | 对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。；返回 t,s,r 的 intersector 可以同时解决命中排序和局部… |
| #629 Sphere - projection / 解析投影教学 shader | 3 | 教程 | 用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。；把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。；同时画中心点、两条轴和面积数字… |
| #382 Da Rasterizer / 手写极简 rasterizer shader | 2 | 教程 | 线段和圆可以用屏幕空间距离场实现平滑抗锯齿。；手写矩阵和投影有助于把传统 3D pipeline 拆成 shader 内部步骤。；透明线框适合调试排序、深度感和几何关系。；简单 … |
| #148 Starry planes / CC0 的星形平面隧道 | 2 | 教程 | 对规则切片隧道，plane marching 比通用 SDF raymarch 更直接。；路径的一阶/二阶导数可用于相机朝向和局部图案旋转，减少隧道僵硬感。；2D SDF 图案加… |

### 反射、折射、Fresnel 与玻璃/水/晶体（2）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 技术实现/后处理/色调映射、技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/几何生成/解析几何求交。 本章目标仍然是：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #314 Ray Tracing - Primitives / ray-primitive intersection 函数库加... | 5 | 参考 | 这种条目应当归为“几何相交参考库”，训练价值在函数签名和边界处理。；解析相交和 SDF march 是两条不同路线，前者能给出精确距离和法线。；用 path tracer 可视化… |
| #921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader | 5 | 参考 | 高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。；复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。；折射物体需要内外表面标记；… |

### Bloom、景深、运动模糊、色调映射与风格化后期（2）

合并读法：这一组主体常在屏幕空间完成。先确认输入颜色/深度/亮度，再比较采样核、阈值、混合和 tonemap。 共享技术主要是 技术实现/后处理/抗锯齿、技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #536 Sphere - antialias / 解析球体抗锯齿 demo | 4 | 教程 | 对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。；固定数量物体适合用排序网络在 shader 内稳定排序。；解析 AO/soft shadow 与解析抗锯齿配合，能做… |
| #12 Cube lines / 可配置的发光线条立方体 shader | 3 | 核心 | 壁纸 shader 需要把相机、alpha、阴影、颜色和性能选项做成宏开关。；对规则几何体，不一定要 raymarch；解析相交更可控。；表面线条要结合导数过滤，否则旋转时容易闪… |

### Hash、随机、噪声与 fBM（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 3 | 教程 | 对规则 tunnel，先找解析交点比 raymarch 更便宜。；通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。；同一个 3D procedur… |
| #608 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 3 | 案例 | 简单球体不必 raymarch，解析交点更便宜且法线直接可得。；把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。；abs(p)/dot(p,p)-c 这… |

### 多 Pass 管线、反馈 Buffer 与时间累积（2）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/后处理/Blur_Gaussian_Bokeh、技术实现/几何生成/解析几何求交、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：掌握 ray origin/direction、球/平面/盒求交、深度、法线和简单材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #874 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader | 4 | 核心 | Shadertoy buffer 可以当状态纹理使用，保存 UI 和模拟数据。；交互式教学工具可以先用 2D 线段近似曲线，稳定性高。；随机采样 + 时间积累适合光线、粒子、散射… |
| #881 Stateless Fight / 无历史状态的多球碰撞渲染案例 | 3 | 核心 | Buffer 不只用于反馈，也可以当每帧重算的数据表。；“无状态模拟”适合确定性对象数量有限、碰撞可快速近似的场景。；多球场景优先考虑解析相交，不必强行 raymarch。；程序… |

## 案例详解

### #314 Ray Tracing - Primitives / ray-primitive intersection 函数库加...

- 原站：https://www.shadertoy.com/view/tl23Rm
- 深读：[doc](../../../deep-generated/shaders/tl23Rm-Ray_Tracing_-_Primitives.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、SDF_Raymarching、鼠标、Blur_Gaussian_Bokeh、色调映射、Hash_随机
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个 ray-primitive intersection 函数库加可视化 path tracer。Common tab 汇总多种解析相交例程，Buffer A 用它们搭出 primitive 展台，并通过反射、折射、景深和帧累积展示这些函数在真实 ray tracing 流程中的用法。

**做法拆解**

Common tab 是核心资产，收集了 ray-primitive intersection 例程：plane、sphere、box、capped cylinder、torus、capsule、capped cone、ellipsoid、rounded cone、triangle、sphere4、Goursat、rounded box 等。每个函数接收 ray origin/direction、距离范围和 normal 输出，返回区间内最近命中距离，未命中返回 MAX_DIST。 Buffer A 用这些函数搭场景。worldhit 逐个调用 intersection 并用 opU 保留最近物体，同时写 material id。render 最多追踪 12 段路径，按 Lambertian、metal、dielectric 三类材质选择漫反射、粗糙反射或折射，并使用随机采样、Fresnel、DOF 和逐帧累积。Image pass 只是把 buffer 的累计颜色除以样本数并做 tone mapping。

**独特亮点**

这种条目应当归为“几何相交参考库”，训练价值在函数签名和边界处理。；解析相交和 SDF march 是两条不同路线，前者能给出精确距离和法线。；用 path tracer 可视化基础函数，比单独画法线/距离更容易暴露错误。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#874 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例

**边界与注意**

- 源码标注 MIT License，并注明大量例程来自 Inigo Quilez 的 intersectors 文章。
- 截图只是一帧累计结果，长时间运行会更干净。

### #921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader

- 原站：https://www.shadertoy.com/view/XsGyDh
- 深读：[doc](../../../deep-generated/shaders/XsGyDh-Raytraced_Quartic_Surface.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_quartic_raytrace）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

解析四次曲面 ray tracing shader。它把 ray 代入一般四次曲面方程求四次根，使用解析偏导法线做透明曲面的折射/反射，再通过 buffer temporal blur 和 image radial blur 得到玻璃曲面、墙面纹理、阴影和 godray 的组合效果。

**做法拆解**

这是 Buffer A + Image 的两 pass shader。重点是解析 ray tracing，不是 SDF raymarch。 关键路径： - Buffer A 中 solve_quadric()、solve_cubic()、solve_quartic() 来自 Graphics Gems / NinjaKoala 修正思路，用于求一元二次、三次、四次方程实根。 - quarticIntersect(ro, rd) 先设置四次曲面系数。默认 SHAPE == 0 是 Goursat / tangle cube-like surface，然后把 ray 的 ro + rd*t 代入一般四次曲面方程，展开成 C4*t^4 + C3*t^3 + C2*t^2 + C1*t + C0 = 0，再用 solve_quartic() 求交点。 - quarticNorm(p) 对四次曲面方程做偏导，得到解析法线，并用 transQuartic() / invTransQuartic() 处理物体旋转。 - intersect() 同时测试 quartic、后墙平面和地面平面，返回距离、内外表面标记和 object ID。 - Buffer A 的 mainImage() 做最多 5 次 bounce。命中 quartic 时尝试 refract() 并翻转折射率，不能折射或命中墙面时改为反射；同时做 bump、纹理、Fresnel、jittered shadow 和上一帧 iChannel1 的轻微 temporal blur。 - Image pass 读取 Buffer A，围绕伪光源做 32 次 radial…

**独特亮点**

高阶隐式曲面不一定要 raymarch：能写成多项式时，可以代入 ray 并求根得到解析交点。；复杂曲面法线可直接对隐式方程求偏导，比差分法线更稳定。；折射物体需要内外表面标记；即使没有完整介质 stack，也要在每次折射后翻转折射率。；后处理 radial blur 可以在单独 Image pass 中读 Buffer A，避免污染主渲染逻辑。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#314 Ray Tracing - Primitives / ray-primitive intersection 函数库加...、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例

**边界与注意**

- 四次系数展开非常长，适合作为参考，不适合手工频繁修改。
- 作者也在注释中说明折射/反射 loop 是快速拼接版本，没有严格介质栈。
- jittered shadows 和 temporal blur 是视觉 hack，单帧或不同帧率下可能有抖动。

### #654 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader

- 原站：https://www.shadertoy.com/view/4ljGRd
- 深读：[doc](../../../deep-generated/shaders/4ljGRd-Annotated_Ray_Tracing.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_ray_tracing_tutorial）
- 技术标签：法线、阴影、AO 与基础光照、解析几何求交、色调映射、Hash_随机、法线_阴影_AO、路径追踪、PBR_BRDF、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

**做法拆解**

这是 single image pass 的基础 ray tracer，不是 Monte Carlo path tracer。代码用显式 struct 定义 ray、light、material、intersection、sphere 和 plane，然后手写 sphere/plane intersection 与多次镜面反射。 关键路径： - struct Ray、Light、Material、Intersect、Sphere、Plane 把教学概念拆得很清楚，适合初学者阅读。 - intersect(Ray, Sphere) 使用 ray-sphere 求交，返回距离、法线和材质；intersect(Ray, Plane) 使用 ray-plane 求交。 - trace(ray) 构造 3 个球和 1 个平面，按距离选择最近命中。球体位置会随 iTime 轻微运动。 - radiance(ray) 最多循环 max_bounces 次；每次命中后先计算 shadow ray，如果到光源方向无遮挡就加 diffuse 光照。 - 材质的 specular 决定 mask 保留多少反射能量，之后用 reflect(ray.direction, hit.normal) 生成下一条镜面反射 ray。 - miss 时返回 ambient 和一个硬编码 spotlight 高光，最后在 mainImage() 里做曝光和 gamma。 这个样本适合学习“ray tracing 基础数据结构与控制流”，比复杂 path tracer 更适合解释 intersection、shadow ray、reflection bou…

**独特亮点**

把 Ray、Material、Intersect、primitive 分成结构体，有助于把 ray tracing 教程写清楚。；shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。；镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。；每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#712 Repelling / 解析球体渲染和简易碰撞排斥案例、#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景、#536 Sphere - antialias / 解析球体抗锯齿 demo、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面或博文确认授权。
- 这是确定性 ray tracing，不含真实全局光、随机积分、BRDF 采样或降噪。
- 几何只覆盖 sphere 和 plane，材质也只有简单 diffuse/specular 混合。

### #755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader

- 原站：https://www.shadertoy.com/view/lsfGDB
- 深读：[doc](../../../deep-generated/shaders/lsfGDB-CoordSys_-_intersection.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit）
- 技术标签：2D 形状函数、mask 与抗锯齿、读 ShaderToy 工程、拆函数与调试、解析几何求交、SDF_Raymarching、Bloom_Glow、Hash_随机、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。

**做法拆解**

单 Image pass。核心函数 intersectCoordSys(ro, rd, dc, du, dv) 求射线与一个由中心 dc、局部基向量 du/dv 定义的平面坐标系的相交，返回 vec3(t, s, r)：t 是射线距离，s/r 是落点在局部坐标系中的二维坐标。 启用版本用三重积和 3x3 线性系统直接求解：分母是 dot(cross(dv,du), rd)，分子分别用 cross(du,dv)、cross(oc,du)、cross(dv,oc) 组合。源码还保留了 plane + projection 的更快但不那么优雅版本。 render() 循环 32 个 disk。每个 disk 的中心由 hash3(i) 随机生成，方向基向量由中心向量构造。若 dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0，说明射线命中单位圆盘，就调用 shade() 根据局部半径、角度和 disk id 生成旋转环纹颜色并加到累积颜色上。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。；返回 t,s,r 的 intersector 可以同时解决命中排序和局部 UV。；多个透明 disk 可用简单 additive 累积实现发光光斑效果。；保留“优雅线性系统版”和“plane projection 快速版”便于教学对比。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#12 Cube lines / 可配置的发光线条立方体 shader、#629 Sphere - projection / 解析投影教学 shader、#148 Starry planes / CC0 的星形平面隧道、#874 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader

**边界与注意**

- 没有深度排序和真实透明混合，颜色只是简单加和。
- disk 没有遮挡和阴影，适合抽象可视化而非真实场景。
- 如果局部基向量接近平行或射线接近平面，数值稳定性需要额外保护。

### #824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

- 原站：https://www.shadertoy.com/view/3dXGWB
- 深读：[doc](../../../deep-generated/shaders/3dXGWB-Stop_Motion_Fox.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_multipass_mesh_animation）
- 技术标签：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、风格化插画、海报、笔触与非真实感渲染、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样
- Pass/Input：pass buffer 2，common 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

Stop Motion Fox 是一个“shader 内嵌低模网格 + buffer 顶点动画 + 三角地形 ray tracing + 后期景深”的完整风格化场景。它的重点不是 SDF，而是如何把小型 mesh 和地形追踪塞进 Shadertoy 多 pass 管线，并通过 8fps 动画量化、低多边形材质、雪地色调和 DOF 做出 stop-motion 质感。

**做法拆解**

代码结构为 Common + Buffer A + Buffer B + Image，复杂度 high。Common 内嵌狐狸网格的顶点和三角面索引；Buffer A 把动画后的顶点烘到一张 64x64 texture；Buffer B 做主要 ray tracing，追踪狐狸三角网格和三角地形；Image 从 Buffer B 取颜色/深度做景深、调色、暗角和胶片噪声。 主要技术归类为：encoded mesh in shader、procedural vertex animation、buffer-baked geometry texture、brute-force triangle intersection、triangulated heightfield traversal、stylized low-poly shading、depth of field postprocess、rights-sensitive asset reuse。 - GLSL 行数：679 - GLSL 字节数：25147 - 主要函数名：animate, getVertex, triIntersect, intersectMesh, intersectShadowMesh, height, intersectTerrain, setCamera, mainImage - bufferReads: 1 - textureSamples: 4 - loops: 7 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - deri…

**独特亮点**

小型模型可以编码进 Common，用 buffer pass 把动画后的顶点烘成 texture，再供主渲染 pass 查询。；对低面数 mesh，暴力三角形求交配合包围盒裁剪在 shader 中可行。；将时间量化到 8fps 是制造 stop-motion 手感的直接方法。；主渲染 pass 输出深度到 alpha，后处理 pass 可独立做景深和风格调色。；地形单三角穿越算法适合雪地/山谷这类单值高度场，比固定步进更稳定。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- 源码包含 CC BY-NC-SA 声明，并使用外部狐狸模型和外部地形算法；知识库中应作为本地学习和来源明确的技术分析，不当作无约束训练/复用素材。
- 狐狸网格只有 576 个三角面，靠风格化低模成立，不适合直接扩展到高精模型。
- intersectMesh 是 brute force，面数增加后成本会快速上升。

### #918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例

- 原站：https://www.shadertoy.com/view/wlBcWc
- 深读：[doc](../../../deep-generated/shaders/wlBcWc-Raytraced_Swept_BSpline_Surfaces.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_bspline_quartic_surface）
- 技术标签：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、曲线_线段距离、SDF_Raymarching、Cubemap、纹理采样
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

解析求交的 B-spline 旋转曲面器皿案例。它用二次 B-spline 控制点定义酒杯、酒瓶和玻璃壶的侧面轮廓，把每段轮廓旋转成曲面后通过四次方程直接求交，再叠加 Fresnel、折射、液体吸收、环境贴图和桌面反射。适合学习“曲线建模如何进入 ray tracing”的完整链路。

**做法拆解**

这是单 Image pass 的解析 ray tracer。几何主体不是 mesh，也不是距离场，而是“1D quadratic uniform B-spline profile + surface of revolution”。每个器皿由一串半径控制点定义，traceSurface 每次取连续三个 control points 生成一段二次多项式半径函数，再把这段曲线绕轴旋转成曲面。 关键函数分工如下： - coeffsForCP 和 applyCoeffs：把二次 uniform B-spline 的三点局部支撑转成当前 section 的二次多项式半径 r(z)。 - intersectSection：对某一段旋转曲面做 ray intersection。方程本质是射线到旋转轴的径向距离平方 d^2 等于半径函数平方 (az^2+bz+c)^2，展开后是四次方程。 - solve_quadric、solve_cubic、solve_quartic：通用多项式求根。这里还做了 Newton-Raphson 修正，并用反转系数的技巧避免四次项系数在 dz 接近 0 时导致灾难性抵消。 - intersectCylinder 和 box：提前用 capped cylinder / bounding box 做粗剔除，减少不必要的 quartic 求解。 - traceSurface：按 ray 的 y 方向选择 section 遍历顺序，命中第一个有效 section 后可以 break，因为 section 沿旋转轴有序。 - traceScene：组合酒杯外壁/内壁、酒面、酒瓶外壁/内壁、玻璃壶外壁/内壁和水面…

**独特亮点**

旋转体器皿很适合用 1D 半径曲线建模；控制点数组比手调大量球/圆柱组合更自然。；对每段曲线先做 bounds，再解精确方程，是复杂解析几何在 shader 里可运行的关键。；当四次方程某个高阶系数接近 0 时，直接归一化会造成数值问题；反转系数并求 1/t 是值得记住的稳定性技巧。；内壁可以复用同一套 surface 求交，只要缩小控制点半径并翻转 normal。；透明材质演示需要高频环境和桌面纹理，否则曲面折射/反射的轮廓优势不明显。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景、#12 Cube lines / 可配置的发光线条立方体 shader

**边界与注意**

- 这套方法适合绕轴旋转的器皿，不适合任意非旋转曲面或复杂拓扑模型。
- Quartic 求解比 sphere/box 昂贵，数值稳定性依赖 bounds、Newton 修正和足够保守的阈值。
- 渲染是教育向透明材质近似，没有完整 caustics、粗糙折射、多重重要性采样或真实体积散射。

### #629 Sphere - projection / 解析投影教学 shader

- 原站：https://www.shadertoy.com/view/XdBGzd
- 深读：[doc](../../../deep-generated/shaders/XdBGzd-Sphere_-_projection.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_mit）
- 技术标签：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、曲线_线段距离、SDF_Raymarching、纹理采样、抗锯齿、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。

**做法拆解**

单 Image pass，无外部输入。核心是 projectSphere，输入球体 vec4(center,radius)、相机矩阵和焦距，输出投影面积、中心、两条轴向量，以及隐式椭圆方程的 6 个系数。它先把球心变到 camera space，再根据球心位置、半径、焦距推导出屏幕椭圆的面积、中心和轴。 iSphere 做真实 ray-sphere intersection，用来绘制 3D 球体；ssSphere 做简化软阴影；gridTextureGradBox 用 dFdx/dFdy 生成抗锯齿地面网格；SampleDigit / PrintInt 在屏幕上画像素面积数字。 mainImage 构造绕原点旋转的相机和 view ray，先渲染地面/球体/光照，再对 3 个球体调用 projectSphere。随后用隐式椭圆方程 a*x*x + b*x*y + c*y*y + d*x + e*y + f 计算当前像素到投影边界的近似距离，叠加红色椭圆、黄色主轴/副轴、红色中心点和面积数字。showMaths 随时间淡入淡出，控制解析覆盖层显示强度。

**独特亮点**

用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。；把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。；同时画中心点、两条轴和面积数字，能让数学推导变成可检查的 debug overlay。；dFdx/dFdy 可用于程序网格抗锯齿，不需要贴图。；在完整场景上叠加解析可视化，有助于检查投影公式和真实 ray hit 是否一致。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#12 Cube lines / 可配置的发光线条立方体 shader、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

**边界与注意**

- 这是球体投影专用公式，不能直接套到任意 mesh 或非均匀缩放物体。
- 代码包含不少调试绘制函数，移植时要把“计算投影”和“可视化 overlay”拆开。
- 当球体接近相机或穿过近裁剪面时，公式边界需要额外工程保护。

### #835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

- 原站：https://www.shadertoy.com/view/tlSSDV
- 深读：[doc](../../../deep-generated/shaders/tlSSDV-Robotic_Arm_Hunting_Lights.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、体素_网格遍历、麦克风_摄像头、鼠标、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader 场景建模”和“在片元着色器中写解析求交库”的工程取舍。

**做法拆解**

代码结构为单 Image pass，无外部输入，复杂度 medium。源码自述重点是“用 ray tracer 替代 raymarching”，因此几何都通过解析 primitive intersection 完成：平面、球、圆柱、圆锥和盒子。机器人姿态由解析 inverse kinematics 算出，目标是随机激活的地面球。 主要技术归类为：analytic ray tracing、primitive intersection library、inverse kinematics、animated robotic arm、grid traversal for sphere field、specular reflection path、emissive lighting、hard shadow approximation。 - GLSL 行数：510 - GLSL 字节数：16715 - 主要函数名：iPlane, iSphere, iCylinder, iCone, iBox, initDynamics, traceSphereGrid, worldhit, getLighting, getEmissive, render, setCamera - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 52 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File |…

**独特亮点**

圆柱、圆锥、盒子等解析求交可以替代 SDF，但场景组合会明显更冗长。；对重复网格物体，用 DDA 找候选 cell，再对单个 primitive 求交，能避免暴力遍历。；解析 IK 可以在 shader 中直接驱动机械臂，不必保存骨骼状态。；高反差暗场中，少量 emissive 光源和硬阴影也能建立强空间感。；多 bounce 不一定要完整 path tracing；固定几次镜面反射即可支持金属/镜面风格。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例、#391 Rasterizer - Object / 片元着色器实现的软件三角形光栅器、#732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader

**边界与注意**

- 作者源码头部标注 CC BY-NC-SA 4.0，公开复用和再分发需要遵守许可。
- 解析 ray tracer 建模很啰嗦，复杂场景比 SDF 难做对称复用和布尔形变。
- 没有软阴影、GI 或廉价 AO，作者也在注释中指出这是 ray tracing 相比 SDF raymarching 的成本劣势。

### #536 Sphere - antialias / 解析球体抗锯齿 demo

- 原站：https://www.shadertoy.com/view/MsSSWV
- 深读：[doc](../../../deep-generated/shaders/MsSSWV-Sphere_-_antialias.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：4 / 教程，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、抗锯齿、色调映射、Hash_随机、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。

**做法拆解**

单 Image pass，MIT。场景包含 12 个动画球体，位置由 hash3(id*14) 和时间扰动生成，半径按 pow(id/(N-1),3) 拉开大小。渲染不是常规多采样，而是解析求交加覆盖率估计。 基础函数包括 sphIntersect、sphDistances、sphSoftShadow 和 sphOcclusion。每个球都能独立求射线交点、视线到球轮廓的距离、软阴影和遮蔽贡献。 trace 是关键。对每个球先计算射线到球轮廓的屏幕近似距离 d 和命中深度 t，再用 s=max(0,d/t) 转成相对像素覆盖。如果 s < px，说明像素落在球边缘附近，就记录深度、覆盖率 1-clamp(s/px) 和球 id。 所有候选交点用 sort12 做固定排序网络，按深度合成。覆盖率和相邻交点还会互相修正，处理球体之间重叠边缘的内外关系。这样每个像素只发一条 ray，也能在 silhouette 上得到类似 MSAA 的平滑结果。 shade 对命中的球计算法线、地面/天空反射、Fresnel、解析 AO 和所有球贡献的 soft shadow。最后加 gamma、vignette 和 dithering。整套代码展示的是“解析几何知道自己的边缘宽度”时，可以避免昂贵的多重采样。

**独特亮点**

对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。；固定数量物体适合用排序网络在 shader 内稳定排序。；解析 AO/soft shadow 与解析抗锯齿配合，能做出高质量但低采样数的教育 demo。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#712 Repelling / 解析球体渲染和简易碰撞排斥案例、#732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader

**边界与注意**

- 方法依赖球体这类可解析形状，不能直接套到任意 SDF 场景。
- 固定 12 球排序网络扩展性有限，物体数量增加会迅速变重。

### #391 Rasterizer - Object / 片元着色器实现的软件三角形光栅器

- 原站：https://www.shadertoy.com/view/4slGzn
- 深读：[doc](../../../deep-generated/shaders/4slGzn-Rasterizer_-_Object.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF_Raymarching、纹理采样、法线_阴影_AO、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个片元着色器实现的软件三角形光栅器。它把程序生成的变形 mesh 投影到屏幕，对每个像素遍历三角形并做重心插值、深度测试和纹理光照，最终渲染出一个多面体对象。

**做法拆解**

单 Image pass，输入一张纹理。func 根据参数生成网格顶点/属性，setRotation、setTranslation 构造模型视图矩阵，主循环遍历 128 个三角形。每个三角形投影到屏幕后，用 cross2d 计算子三角面积判断当前像素是否在三角形内。 通过重心坐标插值法线、遮蔽、UV 和 1/z，再用 pixelShader 做纹理与光照。它本质上在每个像素里循环所有三角形，维护最近深度，模拟常规 GPU raster pipeline 的 primitive assembly、inside test、perspective-correct interpolation 和 fragment shading。

**独特亮点**

用 cross product 的符号可以快速做 2D 三角形 inside test。；透视正确插值要插值 attr/z 和 1/z，最后再相除。；shader 内软件光栅化适合解释传统管线，而不是追求性能。；程序 mesh + 软件 rasterizer 可以作为比较 raymarch/SDF 的教学案例。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#712 Repelling / 解析球体渲染和简易碰撞排斥案例、#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例

**边界与注意**

- 每像素遍历 128 个三角形，复杂度随三角形数线性增长。
- 只有单对象、简单材质和简化深度测试，不是通用渲染器。
- 权利标记含 copyright/redistribution 限制，公开再分发需谨慎。

### #732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader

- 原站：https://www.shadertoy.com/view/4lSXzh
- 深读：[doc](../../../deep-generated/shaders/4lSXzh-Traced_Minkowski_Tube.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_minkowski_tube_no_raymarch）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

**做法拆解**

单 Image pass。源码开头有很长注释，说明核心思想：当相机 ro.xy 固定在原点、沿 z 前进时，内圆柱的交点距离可以近似写成 1/length(rd.xy)。本 shader 将圆柱距离换成 Minkowski 距离，用 power=6 和 scale=vec2(.75,1) 得到圆角方形截面： sDist = 1.0 / pow(dot(pow(abs(rd.xy)*scale, power), vec2(1)), 1/power)。 交点 sp = vec3(0,0,iTime*2) + rd*sDist，法线由 Minkowski surface 的导数近似得到。Voronesque() 是一个 simplex/tetrahedron 风格的 3D Voronoi 近似函数，用同一个值同时做颜色、bump gradient 和反射环境假信息。光照使用相机前方一点光源，包含距离衰减、diffuse、specular 和假反射。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

对规则 tunnel，先找解析交点比 raymarch 更便宜。；通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。；同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。；法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#536 Sphere - antialias / 解析球体抗锯齿 demo、#712 Repelling / 解析球体渲染和简易碰撞排斥案例

**边界与注意**

- 相机假设强：ro.xy 固定在隧道中心，这让解析公式简单，但限制了自由飞行。
- 只适合规则 tube/tunnel 类结构，不能直接替代通用 SDF raymarch。
- Voronesque 是低成本近似，不是严格 Voronoi，边界质量服务于视觉而非几何精度。

### #712 Repelling / 解析球体渲染和简易碰撞排斥案例

- 原站：https://www.shadertoy.com/view/XdjXWK
- 深读：[doc](../../../deep-generated/shaders/XdjXWK-Repelling.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_repelling_spheres_iq_restricted）
- 技术标签：流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、鼠标、纹理采样、色调映射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。

**做法拆解**

这是单 Image pass。iChannel0 是一张外部纹理，用 textureBox() 做 triplanar 投射到球体表面。 源码没有用通用 SDF raymarch，而是用解析球体求交。球体相关函数包括 sphIntersect()、sphNormal()、sphShadow()、sphDistances()、sphSoftShadow() 和 sphOcclusion()。全局数组 sphere[NUMSPHEREES] 存储 15 个球的中心和半径。 animate(time) 先用 hash 和 cos 为每个球生成随时间移动的位置/半径，然后执行 NUMPASES 次两两排斥：如果两个球心距离小于半径和，就沿球心方向把它们推开。trace() 对所有球做解析 intersection，选择最近命中体；shade() 结合 triplanar 纹理、漫反射、高光、球体遮挡和软阴影输出材质。mainImage() 构建绕场景中心的相机，支持鼠标控制，并在末尾做 contrast、gamma、vignette、dither。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr |

**独特亮点**

球体、平面、盒子这类解析体可以优先用 closed-form intersection，性能和稳定性通常优于盲目 raymarch。；两两排斥能快速做出“不会互相穿透”的视觉效果，适合小数量物体。；triplanar textureBox() 让没有 UV 的解析球体也能有表面纹理。；单独写 sphere occlusion / soft shadow 函数，可以让解析 primitive 的光照更完整。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#391 Rasterizer - Object / 片元着色器实现的软件三角形光栅器、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例、#835 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- 排斥是 O(n^2)，球数上去会很快变慢，作者原描述也指出这一点。
- 这是视觉碰撞，不是物理模拟；没有速度、质量、稳定迭代或真实约束求解。
- 源码声明为 iq 严格限制授权：只适合作为教育学习分析，不应复制到产品或训练管线。

### #874 Curved Surface Reflection / 交互式 2D 曲面反射模拟 shader

- 原站：https://www.shadertoy.com/view/msjXDR
- 深读：[doc](../../../deep-generated/shaders/msjXDR-Curved_Surface_Reflection.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_interactive_curve_reflection_feedback_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、曲线_线段距离、鼠标、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

Curved Surface Reflection 是一个交互式 2D 曲面反射模拟 shader。它用反馈 buffer 存储曲线采样、控制点和历史光照；每帧随机发射少量彩色光线，计算与曲线折线段的最近交点，用切线法线做反射，并通过时间积累形成连续光带。它的学习价值在于展示 Shadertoy 里如何把“UI 状态 + 几何数据 + 渲染历史”塞进同一个 buffer。

**做法拆解**

这是 common + self-feedback Buffer A + Image。Buffer A 的 iChannel0 读取自己上一帧，用若干行像素存储曲线、控制点、UI 状态和历史光照；Image pass 负责 tone mapping 和 UI 绘制。 - GLSL 行数：529 - GLSL 字节数：16705 - 主要函数名：lineIntersection, curveIntersection, GetCtrlPos, GetCurvePos, GetValue, NearestPercentSegment, distanceToSegment, FindCurveBounds, mainImage - 关键技术：self-feedback state buffer、Bezier-like curve sampling、line segment intersection、2D reflection、temporal accumulation、interactive control points ### Buffer 行作为数据结构 Buffer A 不是只存颜色。它按 y 坐标划分数据： - y < 1：存平滑后的曲线采样点，约 30 个点。 - 1 <= y < 2：存控制点、光源端点和 spread 控制点。 - 特定行/列：存当前鼠标选中的控制点 index。 - 其他区域：存光线渲染结果和上一帧历史。 这是一种很 Shadertoy 的工程技巧：没有对象/数组持久状态时，就把 buffer 像小型纹理数据库一样使用。 ### 曲线和交点 曲线本身由 6 个控制点生成，Buffer A 先…

**独特亮点**

Shadertoy buffer 可以当状态纹理使用，保存 UI 和模拟数据。；交互式教学工具可以先用 2D 线段近似曲线，稳定性高。；随机采样 + 时间积累适合光线、粒子、散射等高采样问题。；UI 控制点和渲染内容放同一个 buffer 时，要明确分区。；对学习反射，2D 工具比直接上复杂 3D 材质更直观。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#314 Ray Tracing - Primitives / ray-primitive intersection 函数库加...、#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...

**边界与注意**

- 曲线是折线近似，局部法线会受采样密度影响。
- 反射只在 2D 中进行，没有折射、吸收、真实能量守恒。
- self-feedback 状态布局不易维护，扩展更多 UI 会变复杂。

### #382 Da Rasterizer / 手写极简 rasterizer shader

- 原站：https://www.shadertoy.com/view/MsjSzz
- 深读：[doc](../../../deep-generated/shaders/MsjSzz-Da_Rasterizer.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、曲线_线段距离、SDF_Raymarching、抗锯齿、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个手写极简 rasterizer shader。它在 GLSL 里完成旋转/平移矩阵、投影、线段和圆的平滑光栅化，绘出一组透明线框方块和圆形，是理解 3D pipeline 与屏幕空间距离绘制的好样例。

**做法拆解**

函数名直接说明结构：getRotMatrix、getPosMatrix 做物体变换，line 和 circle 做屏幕空间平滑光栅化，fragment 负责把几何投影后的线段/圆形转换成像素颜色。mix3 处理颜色混合。 这类 shader 的学习价值在于“软件 rasterizer 思路”：在 fragment shader 中手动完成模型变换、投影、线段距离和抗锯齿，适合讲解 3D pipeline 的最小实现。

**独特亮点**

线段和圆可以用屏幕空间距离场实现平滑抗锯齿。；手写矩阵和投影有助于把传统 3D pipeline 拆成 shader 内部步骤。；透明线框适合调试排序、深度感和几何关系。；简单 rasterizer 可以作为教学工具，解释比效果更重要。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#629 Sphere - projection / 解析投影教学 shader、#148 Starry planes / CC0 的星形平面隧道、#12 Cube lines / 可配置的发光线条立方体 shader

**边界与注意**

- 它不是完整三角形 rasterizer，没有通用网格、深度缓存或裁剪。
- 视觉目标偏教学，艺术表现比较克制。
- 复杂模型需要大量额外数据结构，不适合直接扩展成完整引擎。

### #12 Cube lines / 可配置的发光线条立方体 shader

- 原站：https://www.shadertoy.com/view/NslGRN
- 深读：[doc](../../../deep-generated/shaders/NslGRN-Cube_lines.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：Bloom、景深、运动模糊、色调映射与风格化后期、2D 形状函数、mask 与抗锯齿、解析几何求交、SDF_Raymarching、纹理采样、抗锯齿、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。

**做法拆解**

单 Image pass，但采样一张背景/纹理输入。源码有大量桌面壁纸参数开关，包括 alpha、阴影、相机位置、旋转速度、形状动画、颜色动画、抗锯齿等。 代码重点不是 SDF raymarch，而是解析几何交互： - box / iBilinearPatch / insides 处理盒体和面。 - calcColor / getColor 生成表面线条颜色。 - boxSoftShadow / segShadow 做阴影。 - 用导数过滤处理边缘抗锯齿。 - 最终根据 alpha 混合背景纹理。

**独特亮点**

壁纸 shader 需要把相机、alpha、阴影、颜色和性能选项做成宏开关。；对规则几何体，不一定要 raymarch；解析相交更可控。；表面线条要结合导数过滤，否则旋转时容易闪烁。；透明/半透明对象需要显式考虑层顺序和自交边缘。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#629 Sphere - projection / 解析投影教学 shader、#881 Stateless Fight / 无历史状态的多球碰撞渲染案例、#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#918 Raytraced Swept BSpline Surfaces / 解析求交的 B-spline 旋转曲面器皿案例

**边界与注意**

- 代码工程化宏很多，阅读成本高。
- 强依赖单个立方体构图，换成复杂模型时这套解析逻辑不能直接复用。

### #608 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader

- 原站：https://www.shadertoy.com/view/XsfBRH
- 深读：[doc](../../../deep-generated/shaders/XsfBRH-sphere_intersect_pub.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、火焰、极光、闪电、等离子与能量线、解析几何求交、SDF_Raymarching、纹理采样、抗锯齿、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 RSph 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。

**做法拆解**

单 Image pass，依赖一个噪声/纹理输入。RSph 是解析 ray-sphere intersection，返回射线击中球体的距离；cube 是未启用的 AABB intersect。主函数设定绕原点的相机，用 RSph 命中一个随时间轻微移动、半径受纹理扰动的球。 命中后根据球面 normal 反射视线，先用 background 生成红色多光源环境。随后用 snow(nml.xy) 采样球面局部坐标，snow 内部沿伪体积步进累积 wind(p)。wind 把点按球体附近距离做径向扰动，再用 abs(fract(...)-.5) 和多轮 p=abs(p)/dot(p,p)-fractparam 生成类似 fractal flow 的热流纹理。 后面的条件分支把 snoise 加到红/蓝通道，并根据 normal xy 范围裁出球面中心区域和局部红斑。最终得到一个红色、带湍流发光纹理的球体。

**独特亮点**

简单球体不必 raymarch，解析交点更便宜且法线直接可得。；把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。；abs(p)/dot(p,p)-c 这类折叠迭代适合制造热流/等离子体纹理。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#732 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader、#755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#712 Repelling / 解析球体渲染和简易碰撞排斥案例、#12 Cube lines / 可配置的发光线条立方体 shader

**边界与注意**

- 代码里保留较多实验分支和注释，结构不够干净。
- 纹理输入参与噪声强度，本地缺失或替换纹理会明显改变外观。
- 光照和表面物理都很经验化，更像 procedural texture demo。

### #881 Stateless Fight / 无历史状态的多球碰撞渲染案例

- 原站：https://www.shadertoy.com/view/tslGz7
- 深读：[doc](../../../deep-generated/shaders/tslGz7-Stateless_Fight.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_stateless_sphere_collision_motionblur_deep）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、抗锯齿、Blur_Gaussian_Bokeh、Hash_随机
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮蔽和手算导数过滤条纹。它的学习价值在于展示“看起来像模拟”的画面也可以由纯函数式帧内求解完成。

**做法拆解**

这是 buffer + image 结构。common.glsl 定义球数量和 hash；buffer_a.glsl 计算当前帧与前一时间采样的球位置；image.glsl 读取 Buffer A，做解析 ray/sphere intersection、条纹纹理、遮蔽和 AA/motion blur。 - GLSL 行数：287 - GLSL 字节数：7778 - 主要函数名：getSphere, hash1, hash3, linesTextureGradBox, occlusion, sphIntersect, sphNormal, sphOcclusion, trace - 关键技术：stateless procedural animation、pairwise sphere repulsion、buffer as computed table、analytic sphere intersection、manual ray differentials、filterable line texture、sphere occlusion、stochastic motion blur ### 为什么叫 Stateless Buffer A 没有读取上一帧。它只根据 iTime 和球 id 重新计算一组球： - 位置由 cos(2π*hash3(id) + speed*time) 决定。 - 半径随 id 的五次方分布，从小球到大球。 - y=0 行写当前时间，y=1 行写稍早的时间。 随后执行 3 次 pairwise repulsion。所有球两两检查，如果距离小于半径和，就把两个球沿连线各推开一半。这样每帧都是“…

**独特亮点**

Buffer 不只用于反馈，也可以当每帧重算的数据表。；“无状态模拟”适合确定性对象数量有限、碰撞可快速近似的场景。；多球场景优先考虑解析相交，不必强行 raymarch。；程序条纹要结合 ray differential 或 fwidth，否则近景会闪。；Motion blur 可以通过随机时间采样几何状态实现，而不是屏幕后处理。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#824 Stop Motion Fox / “shader 内嵌低模网格 + buffer 顶点动画 +...、#921 Raytraced Quartic Surface / 解析四次曲面 ray tracing shader、#712 Repelling / 解析球体渲染和简易碰撞排斥案例、#12 Cube lines / 可配置的发光线条立方体 shader

**边界与注意**

- 只做 3 轮分离，碰撞是近似解，不保证严格物理稳定。
- pairwise O(n^2) 对 40 个球可行，球数变大需要空间划分。
- 只支持球体解析求交；换成复杂几何后这套性能优势会下降。

### #148 Starry planes / CC0 的星形平面隧道

- 原站：https://www.shadertoy.com/view/MfjyWK
- 深读：[doc](../../../deep-generated/shaders/MfjyWK-Starry_planes.md)
- 学习位置：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交
- 难度与角色：2 / 教程，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：2D 形状函数、mask 与抗锯齿、星空、星云、行星与宇宙尺度、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、2D SDF 图形、色调映射、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 CC0 的星形平面隧道。它不是 raymarch 体积，而是沿相机路径逐个求与等距 z 平面的交点，在每个平面上用五角星 SDF 和同心色带生成半透明星形片，再按 alpha 从远到近叠成发光的星形通道。

**做法拆解**

单 Image pass，作者标注 CC0。它是一个 plane marcher：相机沿 offset(z) 定义的路径前进，每隔 planeDist 放置一个横截平面。star5 是五角星 2D SDF；plane 把当前平面交点减去路径 offset，再用路径导数带来的旋转量扭转局部坐标，画出星形边界、内部同心色带和 alpha。 color 沿 ray 的 z 方向逐层求与未来平面的交点，调用 plane 得到带 alpha 的星形片，再用 alphaBlend 从远到近合成，直到不透明度接近 1。最后 mainImage 用路径导数构建相机 basis，并用 ACES + sqrt 输出。

**独特亮点**

对规则切片隧道，plane marching 比通用 SDF raymarch 更直接。；路径的一阶/二阶导数可用于相机朝向和局部图案旋转，减少隧道僵硬感。；2D SDF 图案加 alpha blend 可以快速构造“穿过层层图形”的 3D 体验。；CC0 适合作为可复用的 plane-march 教学样本。

**学习动作**

- 写一个球和平面 ray tracer
- 给解析几何加阴影
- 把表面坐标传给程序纹理

**对照阅读**

#629 Sphere - projection / 解析投影教学 shader、#755 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#12 Cube lines / 可配置的发光线条立方体 shader、#382 Da Rasterizer / 手写极简 rasterizer shader

**边界与注意**

- 场景由离散平面组成，不是真实体积或实体几何。
- 只适合沿路径前进的隧道/切片类效果，侧向观察会露出结构限制。
- 图案强绑定五角星，复用时应把 star5 替换成可参数化 SDF。
