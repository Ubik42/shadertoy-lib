# 3.2 球、平面、盒与解析最近命中

[返回教学手册目录](../说明.md)

所属阶段：03 相机射线与直接几何查询

用闭式方程求交并比较最近正根、法线和材质。

## 学习定位

### 要掌握的概念

- 球、平面、盒与解析最近命中
- 用闭式方程求交并比较最近正根、法线和材质。

### 练习目标

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 解析求交分层读法

解析求交章节要和 SDF 区分开：这里的重点是直接算命中，而不是靠距离场一步步逼近。

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 基础 ray tracer | #654 Annotated Ray Tracing、#314 Ray Tracing - Primitives | 相机基向量、ray origin/direction、球/平面/盒/圆柱求交和命中排序。 |
| 局部坐标求交 | #755 CoordSys - intersection | 射线进入任意局部二维坐标系，适合贴花、平面工具、局部绘制和参数化对象。 |
| 高阶曲面 | #921 Raytraced Quartic Surface、#918 Swept BSpline Surfaces | 解析多项式、旋转曲面、最近根筛选和数值稳定性。 |
| 软件光栅/网格 | #391 Rasterizer - Object、#824 Stop Motion Fox | 当几何不是隐式体时，shader 也能内嵌顶点、三角形和动画 buffer。 |
| 抗锯齿投影 | #629 Sphere - projection、#536 Sphere - antialias | 解析覆盖率、投影轮廓和像素大小如何影响边缘质量。 |

学习顺序建议是 #654 -> #314 -> #755，再进入高阶曲面。解析求交的优势是稳定和精确，但扩展到复杂布尔或有机形体时通常不如 SDF 灵活。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit） | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../../../01-深读源文档/逐篇分析/lsfGDB-CoordSys_-_intersection.md) |
| #687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik） | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机… | [doc](../../../01-深读源文档/逐篇分析/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| #833 Sphere - projection / 解析投影教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参… | [doc](../../../01-深读源文档/逐篇分析/XdBGzd-Sphere_-_projection.md) |
| #468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。 | [doc](../../../01-深读源文档/逐篇分析/MdB3Dw-Analytical_Motionblur_3D.md) |
| #933 Protoplanet / 程序 crater 行星 | 已深读，已有二次复查记录（reviewed_visual_and_code_crater_planet_buffer） | 一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。 | [doc](../../../01-深读源文档/逐篇分析/XsGBDt-Protoplanet.md) |
| #109 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 已深读，已有二次复查记录（reviewed_visual_and_code_minkowski_tube_no_raymarch） | 一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。 | [doc](../../../01-深读源文档/逐篇分析/4lSXzh-Traced_Minkowski_Tube.md) |
| #149 enlightened dark cloud / 解析薄层散射实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。 | [doc](../../../01-深读源文档/逐篇分析/4slGWM-enlightened_dark_cloud.md) |
| #353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。 | [doc](../../../01-深读源文档/逐篇分析/llj3zV-Gas_Giant_.md) |

### 横向比较顺序

- 解析射线求交：13 个。先读 #381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#109 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader、#468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- Hash、噪声与多频程序信号：1 个。先读 #933 Protoplanet / 程序 crater 行星，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- SDF 表面查询与光线步进：1 个。先读 #32 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 混合场景查询与代理加速：1 个。先读 #915 Morning city / 无 SDF、无贴图的程序城市 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 密度场采样与体积积分：1 个。先读 #928 furball / raymarched 毛球，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit） | 一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。 | [doc](../../../01-深读源文档/逐篇分析/lsfGDB-CoordSys_-_intersection.md) |
| #687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景 | 已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik） | Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机… | [doc](../../../01-深读源文档/逐篇分析/tlSSDV-Robotic_Arm_Hunting_Lights.md) |
| #703 Stateless Fight / 无历史状态的多球碰撞渲染案例 | 已深读，建议二次审计（reviewed_visual_and_code_stateless_sphere_collision_motionblur_deep） | Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pas… | [doc](../../../01-深读源文档/逐篇分析/tslGz7-Stateless_Fight.md) |

本章学习目标：用闭式方程求交并比较最近正根、法线和材质。

## 本章技术分布

- Shader 数量：17
- 难度范围：2-5
- 角色结构：核心 6，教程 6，进阶 2，案例 1，参考 1，封顶 1
- 预览能力：完整可预览 17
- 整理质量：初次深读 17，二次复查 13，二次审计候选 13

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 厚度、背光与次表面散射近似 | 3 |
| 平铺、极坐标、对称与重复图案 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 星空、星云、行星与弯曲射线路径 | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| Hash、伪随机与采样序列 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 多层透明、Alpha 顺序与薄表面合成 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 解析射线求交（13）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 光学界面、折射、Fresnel 与全反射、厚度、背光与次表面散射近似、平铺、极坐标、对称与重复图案。 本章目标仍然是：用闭式方程求交并比较最近正根、法线和材质。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader | 2 | 教程 | 对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。；返回 t,s,r 的 intersector 可以同时解决命中排序和局部… |
| #109 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader | 3 | 教程 | 对规则 tunnel，先找解析交点比 raymarch 更便宜。；通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。；同一个 3D procedur… |
| #468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需... | 3 | 教程 | 对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。；用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。；保留 brute forc… |
| #149 enlightened dark cloud / 解析薄层散射实验 | 3 | 教程 | 对教学型散射 shader，先用球体和解析法线建立可控模型，再增加噪声扰动。；用 Rz 保存射线在介质中的路径长度，可以把几何相交和体密度估计拆开。；屏幕分区比较不同公式时，要在… |
| #921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader | 3 | 案例 | 简单球体不必 raymarch，解析交点更便宜且法线直接可得。；把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。；abs(p)/dot(p,p)-c 这… |
| #833 Sphere - projection / 解析投影教学 shader | 3 | 教程 | 用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。；把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。；同时画中心点、两条轴和面积数字… |

## 案例详解

### #381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader

- 原站：https://www.shadertoy.com/view/lsfGDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsfGDB-CoordSys_-_intersection.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_coord_system_intersection_mit）
- 技术标签：二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、平铺、极坐标、对称与重复图案、Hash、伪随机与采样序列、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个展示“射线与任意局部二维坐标系相交”的 iq 教学 shader。它不需要 SDF，直接把射线交点变成 disk 局部坐标，再在局部坐标中画环形纹理。

**做法拆解**

### 当前代码阅读 单 Image pass。核心函数 intersectCoordSys(ro, rd, dc, du, dv) 求射线与一个由中心 dc、局部基向量 du/dv 定义的平面坐标系的相交，返回 vec3(t, s, r)：t 是射线距离，s/r 是落点在局部坐标系中的二维坐标。 启用版本用三重积和 3x3 线性系统直接求解：分母是 dot(cross(dv,du), rd)，分子分别用 cross(du,dv)、cross(oc,du)、cross(dv,oc) 组合。源码还保留了 plane + projection 的更快但不那么优雅版本。 render() 循环 32 个 disk。每个 disk 的中心由 hash3(i) 随机生成，方向基向量由中心向量构造。若 dot(tmp.yz,tmp.yz)<1.0 && tmp.x>0.0，说明射线命中单位圆盘，就调用 shade() 根据局部半径、角度和 disk id 生成旋转环纹颜色并加到累积颜色上。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 将本条加入“iq intersectors / ray-surface intersection”学习链。 - 前端可把它作为 MIT 许可、可安全复用的几何交点样本标注。 - 可补一张 dc/du/dv 局部坐标系示意图。 ### 学习拆解与改写 主学习章节：程序几何：射线、…

**独特亮点**

对平面贴花、disk、portal、billboard，直接求局部坐标比三维 raymarch 更高效。；返回 t,s,r 的 intersector 可以同时解决命中排序和局部 UV。；多个透明 disk 可用简单 additive 累积实现发光光斑效果。；保留“优雅线性系统版”和“plane projection 快速版”便于教学对比。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#833 Sphere - projection / 解析投影教学 shader、#149 enlightened dark cloud / 解析薄层散射实验、#44 Spherical polyhedra / 球面正多面体投影 demo、#703 Stateless Fight / 无历史状态的多球碰撞渲染案例

**边界与注意**

- 没有深度排序和真实透明混合，颜色只是简单加和。
- disk 没有遮挡和阴影，适合抽象可视化而非真实场景。
- 如果局部基向量接近平行或射线接近平面，数值稳定性需要额外保护。

### #687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

- 原站：https://www.shadertoy.com/view/tlSSDV
- 深读：[doc](../../../01-深读源文档/逐篇分析/tlSSDV-Robotic_Arm_Hunting_Lights.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_raytracer_ik）
- 技术标签：MIS、显式光源采样与光谱传输、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader 场景建模”和“在片元着色器中写解析求交库”的工程取舍。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，无外部输入，复杂度 medium。源码自述重点是“用 ray tracer 替代 raymarching”，因此几何都通过解析 primitive intersection 完成：平面、球、圆柱、圆锥和盒子。机器人姿态由解析 inverse kinematics 算出，目标是随机激活的地面球。 主要技术归类为：analytic ray tracing、primitive intersection library、inverse kinematics、animated robotic arm、grid traversal for sphere field、specular reflection path、emissive lighting、hard shadow approximation。 - GLSL 行数：510 - GLSL 字节数：16715 - 主要函数名：iPlane, iSphere, iCylinder, iCone, iBox, initDynamics, traceSphereGrid, worldhit, getLighting, getEmissive, render, setCamera - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 1 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 52 - derivativeMentions: 0 Pass 结构如下： | Pass | Ty…

**独特亮点**

圆柱、圆锥、盒子等解析求交可以替代 SDF，但场景组合会明显更冗长。；对重复网格物体，用 DDA 找候选 cell，再对单个 primitive 求交，能避免暴力遍历。；解析 IK 可以在 shader 中直接驱动机械臂，不必保存骨骼状态。；高反差暗场中，少量 emissive 光源和硬阴影也能建立强空间感。；多 bounce 不一定要完整 path tracing；固定几次镜面反射即可支持金属/镜面风格。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#892 Protophore / 摄影棚布光的反射分形物体、#109 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#933 Protoplanet / 程序 crater 行星

**边界与注意**

- 作者源码头部标注 CC BY-NC-SA 4.0，公开复用和再分发需要遵守许可。
- 解析 ray tracer 建模很啰嗦，复杂场景比 SDF 难做对称复用和布尔形变。
- 没有软阴影、GI 或廉价 AO，作者也在注释中指出这是 ray tracing 相比 SDF raymarching 的成本劣势。

### #833 Sphere - projection / 解析投影教学 shader

- 原站：https://www.shadertoy.com/view/XdBGzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdBGzd-Sphere_-_projection.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿、线段、Bezier、曲线距离与描边、预计算缓存、昂贵查询复用与加速层、纹理坐标、过滤、LOD 与重采样、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Sphere - projection 是一个解析投影教学 shader：它同时渲染 3D 球体和该球体在屏幕上的椭圆投影，并给出屏幕像素覆盖面积。它适合作为 LOD、屏幕空间估算和几何调试可视化参考，而不是作为自然天体或 SDF 场景参考。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。核心是 projectSphere，输入球体 vec4(center,radius)、相机矩阵和焦距，输出投影面积、中心、两条轴向量，以及隐式椭圆方程的 6 个系数。它先把球心变到 camera space，再根据球心位置、半径、焦距推导出屏幕椭圆的面积、中心和轴。 iSphere 做真实 ray-sphere intersection，用来绘制 3D 球体；ssSphere 做简化软阴影；gridTextureGradBox 用 dFdx/dFdy 生成抗锯齿地面网格；SampleDigit / PrintInt 在屏幕上画像素面积数字。 mainImage 构造绕原点旋转的相机和 view ray，先渲染地面/球体/光照，再对 3 个球体调用 projectSphere。随后用隐式椭圆方程 a*x*x + b*x*y + c*y*y + d*x + e*y + f 计算当前像素到投影边界的近似距离，叠加红色椭圆、黄色主轴/副轴、红色中心点和面积数字。showMaths 随时间淡入淡出，控制解析覆盖层显示强度。 ### 教学拆解建议 - 补一页说明 camera space 下球心/半径如何推导屏幕椭圆。 - 把计算函数和 debug overlay 绘制拆开讲，便于工程复用。 - 与包围盒投影、屏幕空间 AABB、粒子 impostor 做对照。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。…

**独特亮点**

用 camera-space 球心和半径直接推导屏幕椭圆，比对物体采样或包围盒估算更精确。；把解析结果转成隐式椭圆方程，片元里可直接画出投影边界。；同时画中心点、两条轴和面积数字，能让数学推导变成可检查的 debug overlay。；dFdx/dFdy 可用于程序网格抗锯齿，不需要贴图。；在完整场景上叠加解析可视化，有助于检查投影公式和真实 ray hit 是否一致。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#928 furball / raymarched 毛球

**边界与注意**

- 这是球体投影专用公式，不能直接套到任意 mesh 或非均匀缩放物体。
- 代码包含不少调试绘制函数，移植时要把“计算投影”和“可视化 overlay”拆开。
- 当球体接近相机或穿过近裁剪面时，公式边界需要额外工程保护。

### #468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...

- 原站：https://www.shadertoy.com/view/MdB3Dw
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdB3Dw-Analytical_Motionblur_3D.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 教程，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：运动模糊、重投影与时域屏幕效果
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Analytical Motionblur 3D 可作为“无需时间超采样的几何运动模糊”模板。它最适合用于球体、胶囊、线性移动简单体等可写解析求交的对象；对复杂 mesh 或 SDF 场景则需要近似或回到多采样。

**做法拆解**

### 当前代码阅读 代码结构是单 image pass 的解析运动模糊，复杂度为 medium，许可证为 MIT。 主要技术归类为：lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；simulation: simulation / iterative state；postprocess: postprocess / screen filter。 - GLSL 行数：156 - GLSL 字节数：5274 - 主要函数名：getPosition, getVelocity, iSphere, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 核心链路： - getPosition(time) 和 getVelocity(time) 定义球中心的线性近似运动；主路径里把速度缩放到一帧时间 ve/24.0。 - 移动球求交函数 iSphere(ro, rd, sp, ve, out…

**独特亮点**

对可解析几何，直接求快门时间覆盖率通常比屏幕后处理 blur 更稳定。；用解析结果返回 coverage，再对背景和物体色混合，可以避免大量时间采样。；保留 brute force 分支做视觉对照，是写教学 shader 时很有价值的结构。；单次着色取时间区间中点，能把成本压低到近似普通 raytrace。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#703 Stateless Fight / 无历史状态的多球碰撞渲染案例、#833 Sphere - projection / 解析投影教学 shader、#773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...、#933 Protoplanet / 程序 crater 行星

**边界与注意**

- 示例只覆盖线性移动球体；旋转物体、形变物体、遮挡排序复杂场景不能直接套用。
- 只在区间中点着色，和 32 次 brute force 的外观会有差异，尤其是光照和 normal 在快门内变化较大时。
- 这不是屏幕空间通用 motion blur，不能拿来直接模糊任意已有帧。

### #933 Protoplanet / 程序 crater 行星

- 原站：https://www.shadertoy.com/view/XsGBDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsGBDt-Protoplanet.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_crater_planet_buffer）
- 技术标签：fBM、Ridged 与多频分形信号、星空、星云、行星与弯曲射线路径、预计算缓存、昂贵查询复用与加速层
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序 crater 行星。Buffer A 预计算球面高度贴图，把多尺度撞击坑和 FBM 存成可复用 height map；Image pass 对球体求交、读取高度扰动法线，再用光照和早期热色项渲染原行星。

**做法拆解**

### 当前代码阅读 这是 Common + Buffer A + Image 的两 pass 行星渲染。Common 提供球体求交 iSphere()、hash 与 FBM。Buffer A 先把球面展开成经纬度贴图，对每个 texel 转回球面坐标 p，再用 craters() 生成程序撞击坑高度。craters() 在 5x5x5 邻域内做 cell/hash 距离查找，并用 sin(2*PI*sqrt(d)) 形成坑环。多尺度循环叠加 5 组 crater，再加少量 FBM，最终把高度写入 R 通道，并用 ZW 存分辨率标记避免重复生成。 Image pass 只做行星显示：相机绕球旋转或由鼠标控制，经 iSphere() 命中单位球后，用经纬度 map(q) 读取 Buffer A 高度。normal() 通过采样高度差对球面法线做扰动，形成 crater bump。颜色按高度在灰岩和暗褐之间混合，早期几秒用 heat = 2/pow(iTime,2) 让坑/熔融纹理发红发亮。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buf A | buffer | buffer_a.glsl | 0:buffer self-feedback | 0:4dXGR8 | ### 教学拆解建议 - 给 cra…

**独特亮点**

程序行星可以先把昂贵地貌预计算到 buffer，再在主 pass 中当 height map 使用。；球面经纬度映射足以做静态天体表面，便于和普通 2D 纹理管线对接。；crater 函数可通过 cell hash + 环状距离函数生成撞击坑群。；用高度差扰动球面法线，比真正 displacement 更便宜。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#833 Sphere - projection / 解析投影教学 shader、#847 Repelling / 解析球体渲染和简易碰撞排斥案例

**边界与注意**

- 行星轮廓仍是完全球体，crater 只影响 shading，不改变 silhouette。
- 经纬度映射在极区会有采样拉伸。
- 热色项随时间衰减，长时间运行后画面更像冷却后的坑洼岩石行星。

### #109 Traced Minkowski Tube / 解析求交的圆角方形 tunnel shader

- 原站：https://www.shadertoy.com/view/4lSXzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lSXzh-Traced_Minkowski_Tube.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_minkowski_tube_no_raymarch）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析求交的圆角方形 tunnel shader。它不用循环步进，而是把 oldschool cylinder tunnel 的交点公式推广到 Minkowski 截面，再用 3D Voronesque 函数给内壁上色和 bump。

**做法拆解**

### 当前代码阅读 单 Image pass。源码开头有很长注释，说明核心思想：当相机 ro.xy 固定在原点、沿 z 前进时，内圆柱的交点距离可以近似写成 1/length(rd.xy)。本 shader 将圆柱距离换成 Minkowski 距离，用 power=6 和 scale=vec2(.75,1) 得到圆角方形截面： sDist = 1.0 / pow(dot(pow(abs(rd.xy)*scale, power), vec2(1)), 1/power)。 交点 sp = vec3(0,0,iTime*2) + rd*sDist，法线由 Minkowski surface 的导数近似得到。Voronesque() 是一个 simplex/tetrahedron 风格的 3D Voronoi 近似函数，用同一个值同时做颜色、bump gradient 和反射环境假信息。光照使用相机前方一点光源，包含距离衰减、diffuse、specular 和假反射。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 把该条和传统 cylindrical tunnel、raymarched tunnel、Voronoi bump 交叉引用。 - 可补一张 rd -> sDist -> sp -> uv/function 的解析流程图。 - 检索标签里应突出“无 raymarch / analytic tu…

**独特亮点**

对规则 tunnel，先找解析交点比 raymarch 更便宜。；通过 Minkowski power 可以在圆形、圆角方形和更硬边界之间调形状。；同一个 3D procedural function 可同时驱动 albedo、bump 和伪反射，让效果成本很低。；法线来自解析 surface derivative，再叠加 bump gradient，比屏幕空间假光照更稳定。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#833 Sphere - projection / 解析投影教学 shader、#149 enlightened dark cloud / 解析薄层散射实验、#687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- 相机假设强：ro.xy 固定在隧道中心，这让解析公式简单，但限制了自由飞行。
- 只适合规则 tube/tunnel 类结构，不能直接替代通用 SDF raymarch。
- Voronesque 是低成本近似，不是严格 Voronoi，边界质量服务于视觉而非几何精度。

### #149 enlightened dark cloud / 解析薄层散射实验

- 原站：https://www.shadertoy.com/view/4slGWM
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGWM-enlightened_dark_cloud.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：云、烟、雾的多尺度密度场、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透明云层亮边与暗部。

**做法拆解**

### 当前代码阅读 单 Image pass。代码先引入 iq 的 hash/noise/fbm，再用 perturb3 对观察射线做噪声扰动，让解析球面呈现烟云边界。intersectSphere 与全局 Rz 记录射线在球体薄层中的有效路径长度；computeNormal 得到被扰动后的球面法线；computeTransmittance 根据 NDotL、NDotO 和 LDotO 计算光从薄层穿出的透射量。 核心对比在 constantDensityTransmittance 和 linearDensityTransmittance。默认开启 LINEAR_DENSITY，用 DENS、H、球半径和入射/观察夹角估算薄 skin 内的密度积分。mainImage 再把透射量乘以高能量 sunColor，用 alpha 与 skyColor 混合，并画出当前光源方向的小标记。 ### 教学拆解建议 - 标签建议：薄层散射、解析球求交、transmittance、扰动边界、诊断分屏、鼠标光向。 - 可与真正 volumetric cloud raymarch 对比：本条闭式便宜但表达范围窄。 - 手册中应解释 Rz 的几何意义，否则公式看起来像魔法常数。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。 学习说明： 一个解析薄层散射实验。它用噪声扰动的球体近似云/烟的表面，用闭式公式估计薄层内的光透射，再把结果混合到天空色中，用来观察不同光照方向下的半透…

**独特亮点**

对教学型散射 shader，先用球体和解析法线建立可控模型，再增加噪声扰动。；用 Rz 保存射线在介质中的路径长度，可以把几何相交和体密度估计拆开。；屏幕分区比较不同公式时，要在文档中标注诊断线，避免误认为是画面错误。；鼠标控制光向的 shader 做批量截图时，应记录默认鼠标状态。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#933 Protoplanet / 程序 crater 行星、#353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader

**边界与注意**

- 作者原描述已说明没有处理曲率影响，物理上只是薄层近似。
- 本地截图展示的是默认光向下的诊断画面，不覆盖交互光照的完整变化。
- 代码没有真正 raymarch 体积云，复用时不能当作通用 volumetric cloud 模板。

### #353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader

- 原站：https://www.shadertoy.com/view/llj3zV
- 深读：[doc](../../../01-深读源文档/逐篇分析/llj3zV-Gas_Giant_.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与弯曲射线路径
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。

**做法拆解**

### 当前代码阅读 单 Image pass，输入一张纹理作为条带色源。相机由 doCamera 构造 look-at 矩阵，默认绕单位球缓慢旋转，也可由鼠标控制。doCastSphere 做解析 ray-sphere 求交，命中单位球后用法线位置生成球面 UV：atan(pos.x,pos.z) 和 asin(pos.y)。 行星材质在 doMaterial 中完成。map 把球面 UV 拉成横向条带，field 用 3D noise 的有限差分生成类似流场的二维位移，distort 多次沿流场迭代扰动坐标，再采样纹理颜色并乘以 fbm，得到流动的大气带。doLighting 使用星光方向做 diffuse，并在背光边缘叠加类似 forward scattering 的高光。背景用方向向量投影到近似 cubemap 平面，再多轮旋转/噪声生成星点；主星和 lens flare 由屏幕空间距离函数补上。 ### 教学拆解建议 - 标签建议：解析球体、gas giant、球面 UV、flow field distortion、星空背景、lens flare。 - 手册中应对比 sphere analytic hit 与 SDF raymarch 的取舍。 - 可与体积云行星区分：本条主线是表面纹理扭曲和经验边缘光。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个解析球体加程序化大气条带的 gas giant…

**独特亮点**

对规则球体优先用解析求交，性能和边缘稳定性都比 SDF marching 好。；用 noise 有限差分当作二维流场，可以把普通纹理扭成类似气体涡旋的条带。；背光边缘项 pow(1-ndr,10) 很适合给行星加薄大气轮廓。；背景星点可以从 ray direction 直接投影，避免额外 cubemap 资源。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#149 enlightened dark cloud / 解析薄层散射实验、#892 Protophore / 摄影棚布光的反射分形物体

**边界与注意**

- 行星云带依赖输入纹理，换资源后色相和细节会显著变化。
- 球体没有真实体积大气，边缘辉光是经验项。
- lens flare 是屏幕空间装饰，遮挡关系只做了很粗略的判断。

### #847 Repelling / 解析球体渲染和简易碰撞排斥案例

- 原站：https://www.shadertoy.com/view/XdjXWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdjXWK-Repelling.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_repelling_spheres_iq_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体渲染和简易碰撞排斥案例。它适合学习“已知 primitive 时不必 raymarch”的思路：球体可以直接求交、求法线、求阴影，再把简单的 pairwise separation 当作视觉上的碰撞响应。

**做法拆解**

### 当前代码阅读 这是单 Image pass。iChannel0 是一张外部纹理，用 textureBox() 做 triplanar 投射到球体表面。 源码没有用通用 SDF raymarch，而是用解析球体求交。球体相关函数包括 sphIntersect()、sphNormal()、sphShadow()、sphDistances()、sphSoftShadow() 和 sphOcclusion()。全局数组 sphere[NUMSPHEREES] 存储 15 个球的中心和半径。 animate(time) 先用 hash 和 cos 为每个球生成随时间移动的位置/半径，然后执行 NUMPASES 次两两排斥：如果两个球心距离小于半径和，就沿球心方向把它们推开。trace() 对所有球做解析 intersection，选择最近命中体；shade() 结合 triplanar 纹理、漫反射、高光、球体遮挡和软阴影输出材质。mainImage() 构建绕场景中心的相机，支持鼠标控制，并在末尾做 contrast、gamma、vignette、dither。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751f2a5a59c9b181dfe3b5564a04b724c657732d0bf09c99db.jpg | 0:4dfGRr | ### 教学拆解建议 - 和 raymarch…

**独特亮点**

球体、平面、盒子这类解析体可以优先用 closed-form intersection，性能和稳定性通常优于盲目 raymarch。；两两排斥能快速做出“不会互相穿透”的视觉效果，适合小数量物体。；triplanar textureBox() 让没有 UV 的解析球体也能有表面纹理。；单独写 sphere occlusion / soft shadow 函数，可以让解析 primitive 的光照更完整。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#703 Stateless Fight / 无历史状态的多球碰撞渲染案例、#933 Protoplanet / 程序 crater 行星、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#892 Protophore / 摄影棚布光的反射分形物体

**边界与注意**

- 排斥是 O(n^2)，球数上去会很快变慢，作者原描述也指出这一点。
- 这是视觉碰撞，不是物理模拟；没有速度、质量、稳定迭代或真实约束求解。
- 源码声明为 iq 严格限制授权：只适合作为教育学习分析，不应复制到产品或训练管线。

### #32 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须...

- 原站：https://www.shadertoy.com/view/3tXXRn
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tXXRn-Tentacle_Object.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_failed）
- 技术标签：本章核心技术
- Pass/Input：pass common 1，image 1；input texture 1，volume 1；预览 完整可预览

**为什么读它**

一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。

**做法拆解**

### 当前代码阅读 Common pass 实现了 inverseSF，来自 spherical Fibonacci mapping 论文，用于把球面方向映射到均匀分布的 Fibonacci 点。Image pass 的 dist(p) 先按半径相关旋转扭动空间，再用 inverseSF(normalize(p), precis, q) 找到最近的球面采样点，以此决定触须方向和 ID。 触须长度按 Fibonacci 点 ID 交替变化，smax 用来把触须主体和中心体连接，末端球体则用未旋转采样空间保持圆形。bump(p) 从体积/纹理通道取 fbm 细节，只在法线估计时加入，使表面有细小纹理但不会干扰主要 SDF marching。render 先与包围球相交，再在球内 raymarch，最后用假背光、中心体遮挡、AO、蓝绿条纹和黄色末端高光着色。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个基于 spherical Fibonacci 点分布的有机触须物体 shader。它把球面方向映射到均匀采样点，沿这些方向长出交替长度的触须和末端球体，再用扭转、bump 法线和假次表面背光塑造旋转的生物状形体。 学习要点： - Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。 - 主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面…

**独特亮点**

Spherical Fibonacci 点适合在球面上均匀放置触须、刺、毛发或采样方向。；主 SDF 和法线专用 bump 场分开，可以保留稳定 marching，又得到细节表面。；包围球裁剪能减少复杂有机体 raymarch 的无效步进。；末端球用未旋转空间采样，可避免触须旋转时球形被拉扯。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#847 Repelling / 解析球体渲染和简易碰撞排斥案例、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- 历史本地预览失败，原因是旧渲染链路对 textureLod(iChannel0, vec3, lod) 这类 volume 采样不兼容；当前学习价值主要来自源码结构。
- 源码没有提供当前截图可验证的视觉结果，本报告主要基于代码理解。
- 未在源码中看到明确许可声明。

### #773 [4k] Sync Cord - Revision 2020 / 音乐同步的 4k intro 风格 buffered rayt...

- 原站：https://www.shadertoy.com/view/Ws2cDD
- 深读：[doc](../../../01-深读源文档/逐篇分析/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：5 / 封顶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、音频纹理、频谱分析与音画映射
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1，musicstream 1；预览 完整可预览

**为什么读它**

一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。

**做法拆解**

### 当前代码阅读 结构为 Common、Buffer A、Image。Common 只放音乐同步偏移和随机函数。Buffer A 是主渲染：box、cyl、plane 在全局 trace 状态里不断更新最近命中，trace 组合线缆、盒体和柱状结构；主循环使用多 sample、随机镜头偏移和反射递归来做 DOF 与路径追踪式光照。 Image pass 从 Buffer A 读取结果，并用 25 次附近采样做后期扩散/模糊。音乐流用于 BPM/section timing，让相机、灯光和随机段落与音频同步。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。 学习要点： - 这篇要按 4k intro 的时间轴来读：ttime、bpm、section 先决定当前段落，后面的相机、灯光、roughness 和场景分支都围绕节拍变化。 - Buffer A 不是标准 SDF，而是 box、cyl、plane 按最近命中更新的解析 ray tracer；线缆、盒体和柱体都用过程式求交组织。 - 40 sample、m…

**独特亮点**

小型 demo 可把随机函数和时间同步放 Common，主 pass 专注场景。；用 buffer 累积多 sample 可以在低代码量下模拟 DOF、反射和噪声质感。；音频驱动最好同时记录无音频预览状态，方便离线知识库复查。；box/cyl/plane 以过程式命中更新组织，比完整 SDF map 更贴近简化 ray tracer。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...、#703 Stateless Fight / 无历史状态的多球碰撞渲染案例、#687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- musicstream 会影响最终节奏，本地静态截图不能代表完整 demo。
- 画面依赖采样积累，短 settle 时间下噪声偏高。
- 4k intro 写法压缩较强，变量语义需要人工整理后才适合教学。

### #892 Protophore / 摄影棚布光的反射分形物体

- 原站：https://www.shadertoy.com/view/XljGDz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XljGDz-Protophore.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox、侧向彩色灯和一次反射 raymarch 把它渲染成黑白高光强烈的概念产品模型。

**做法拆解**

### 当前代码阅读 几何由 sphereIter 生成，它反复用球形/半径参数折叠空间，DistanceToObject 只需调用这个分形距离函数就能得到主体。渲染前先用 SphereIntersect 与包围球相交，命中包围球后才开始最多 290 步的 raymarch，减少空射线成本。 真正决定观感的是布光。源码明确把 GetEnvColor2 当作程序化环境贴图：顶部是巨大的矩形 softbox，侧面有紫色和黄色条形光，底部还有从上到下的渐变来模拟地面反弹光。命中表面后计算法线、多层 ambient occlusion，并沿反射方向再追踪一小段，用 GetEnvColor2(ref, sunDir) 给 glossy 反射上色。因此它不是“分形本身很亮”，而是用摄影棚反射塑造出运动汽车广告那种硬壳质感。 ### 教学拆解建议 - 教学书中和 Flux Core、Reflective fractal、lighting/material 章节交叉引用。 - 可补“程序 softbox 环境贴图如何塑造反射材质”的示意。 - 前端标签建议补 reflective-fractal-object、studio-lighting-envmap、cc0-template。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个摄影棚布光的反射分形物体。shader 用球形折叠距离场生成多层嵌套外壳，再用程序化 softbox…

**独特亮点**

用包围球提前裁剪分形 raymarch，可以显著减少无效步进。；程序化环境光足以产生产品摄影式反射，不一定需要 HDR 贴图。；多尺度 AO 能让分形内部缝隙保持深度。；反射再 march 一次可以让自遮挡和内部结构出现在高光里。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#703 Stateless Fight / 无历史状态的多球碰撞渲染案例、#687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景、#847 Repelling / 解析球体渲染和简易碰撞排斥案例、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader

**边界与注意**

- 源码标注 CC0，可自由复用但仍应保留作者信息以便追踪来源。
- 主要价值在几何和布光，不适合训练为真实物理材质范例。
- 分形结构语义抽象，分类时应标为 reflective fractal object / studio lighting。

### #44 Spherical polyhedra / 球面正多面体投影 demo

- 原站：https://www.shadertoy.com/view/4dBXWD
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dBXWD-Spherical_polyhedra.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 教程，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 dodecahedron/icosahedron/cube/octahedron 的球面 tiling。

**做法拆解**

### 当前代码阅读 单 Image pass。作者的核心想法是把正多面体的各个面投影到球面：不是显式构建球面网格，而是对方向向量反复旋转到某个面朝向，再用 uv = vec2(p.z,p.y)/p.x 做类似面投影。每种正多面体都有对应函数：dod、ico、octa、cub。 纹理函数 texpent、textri、textri2、texcub 分别绘制五边形、三角形、方形面内的程序线条和颜色。多面体函数在循环里旋转方向、生成 uv、采样对应纹理，并用 min 合并多个面投影，最后 1-col 得到亮线。 主函数用 ray-sphere intersection iSphere2 判断是否命中单位球。即使命中前，也按视线方向绘制背景投影；命中后同时采样球前表面和后表面，并按当前 sel 选择多面体类型混合。鼠标和时间共同旋转相机。 ### 教学拆解建议 - 标签建议：spherical projection、regular polyhedra、face UV、transparent sphere、dodecahedron、icosahedron。 - 手册中建议说明“旋转到面朝向”如何替代显式面网格。 - 可和对称折叠 SDF 区分：本条产生的是球面纹理投影，不是实体距离场。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、相机射线与解析几何求交。难度 3，定位：教程样本。 学习说明： 一个球面正多面体投影 demo。它用多组预设旋转把方向投到各个正多面体面上，再在面坐标里画程序纹理，展示 d…

**独特亮点**

球面分片不一定要 mesh，可通过方向旋转加平面投影在 fragment shader 中完成。；前后球面同时采样能让透明球体出现内外层图案。；正多面体面旋转矩阵可预计算，实时 shader 里只保留少量循环。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#847 Repelling / 解析球体渲染和简易碰撞排斥案例、#32 Tentacle Object / 基于 spherical Fibonacci 点分布的有机触须...、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader

**边界与注意**

- 注释也指出 tetrahedron 面太少会产生重变形，因此没有纳入。
- 旋转参数手工硬编码，扩展到任意球面 tiling 需要额外生成工具。

### #915 Morning city / 无 SDF、无贴图的程序城市 shader

- 原站：https://www.shadertoy.com/view/XsBSRG
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsBSRG-Morning_city.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_grid_polygon_city_windows_deep）
- 技术标签：规则网格 DDA、体素与单元内求交、模块化 SDF 场景、材质 ID 与镜头组织
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个无 SDF、无贴图的程序城市 shader。它用整数街区 DDA 找到射线经过的建筑 cell，再用解析平面求交计算屋顶、墙面和地面命中；每个建筑由随机高度、多层收缩 footprint、程序窗格、屋顶边框和街区地面组成。它展示了另一条城市渲染路线：不靠通用 raymarch，而是利用城市天然网格结构做定制几何求交。 在学习地图里，它是“程序建筑生成与解析求交”的案例。它适合和 SDF 城市、voxel 城市、grid DDA 城市对照阅读。

**做法拆解**

### 当前代码阅读 基础求交函数有三个： 它们分别求射线与水平屋顶/地面、x 向墙面、y 向墙面的交点。每个函数先按固定平面解参数 t，再检查交点是否落在矩形范围内，并返回距离和局部二维坐标。这个设计让后面的墙面贴图可以直接使用 pol.yz 之类的局部坐标。 主函数中相机有几段路径：默认绕城市缓慢移动，某些时间段改成沿街道飞行或固定观察。之后通过 camDir/camSide/camUp 构造射线。 城市遍历从相机所在格子开始： 每轮处理一个街区 squarer，根据 rand(squarer) 和 rand(floor(squarer/10.0)) 决定建筑高度。quartalR 让 10x10 区域有相似城市密度，中心区更高，边缘更低： 楼体不是单个 box，而是最多 4 个高度层 j。每层会根据随机值收缩或偏移 footprint： 随后对当前层的屋顶 polygonXY、两侧墙 polygonYZ/polygonXZ 分别求交，保留最近命中。命中类型 k 决定调用 textureRoof 还是 textureWall。如果没有命中建筑，但射线与地面交点落在当前格子，则调用 textureGround。 没命中当前格子后，用类似 DDA 的比较决定下一步跨 x 还是跨 y： 墙面纹理 textureWall 是画面信息密度最高的部分。它根据 building id squarer 生成 wallColor 和 windowColor，再用 wsize 把墙面划分为窗格。contur 处理外边框和内部竖向结构，window = floor(...) 是单个窗户 id。窗户亮灭由两类随机控制： random …

**独特亮点**

城市街区天然适合 grid traversal，不必把所有建筑放进一个全局 SDF。；解析平面求交能快速得到墙面局部坐标，方便程序窗格和屋顶图案。；楼高可由大区块随机和 cell 随机叠加，既有城市分区又有单栋变化。；窗口贴图可以完全由局部坐标、楼层 hash 和 smoothstep 抗锯齿生成。；可选车灯、屋顶边框和地面基座能显著提高城市可信度。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader、#353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#687 Robotic Arm Hunting Lights / 解析 ray tracer 版的 Shadertoy 机械臂场景

**边界与注意**

- 没有真实光照模型，建筑主要靠程序颜色、窗口发光和距离衰减表现。
- 楼体是轴对齐矩形平面组合，不支持斜墙、曲面或复杂屋顶。
- 手写条件较多，扩展建筑语法时需要小心维护局部坐标逻辑。

### #703 Stateless Fight / 无历史状态的多球碰撞渲染案例

- 原站：https://www.shadertoy.com/view/tslGz7
- 深读：[doc](../../../01-深读源文档/逐篇分析/tslGz7-Stateless_Fight.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_stateless_sphere_collision_motionblur_deep）
- 技术标签：运动模糊、重投影与时域屏幕效果、Hash、伪随机与采样序列
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

Stateless Fight 是一个无历史状态的多球碰撞渲染案例。它每帧用 hash 和时间公式生成 40 个球，在 Buffer A 中即时做 3 轮 pairwise repulsion，并保存当前/前一时刻位置；Image pass 读取这个球表，用解析 ray/sphere 求交渲染条纹球，通过随机时间插值做 motion blur，并用解析球遮蔽和手算导数过滤条纹。它的学习价值在于展示“看起来像模拟”的画面也可以由纯函数式帧内求解完成。

**做法拆解**

### 当前代码阅读 这是 buffer + image 结构。common.glsl 定义球数量和 hash；buffer_a.glsl 计算当前帧与前一时间采样的球位置；image.glsl 读取 Buffer A，做解析 ray/sphere intersection、条纹纹理、遮蔽和 AA/motion blur。 - GLSL 行数：287 - GLSL 字节数：7778 - 主要函数名：getSphere, hash1, hash3, linesTextureGradBox, occlusion, sphIntersect, sphNormal, sphOcclusion, trace - 关键技术：stateless procedural animation、pairwise sphere repulsion、buffer as computed table、analytic sphere intersection、manual ray differentials、filterable line texture、sphere occlusion、stochastic motion blur ### 为什么叫 Stateless Buffer A 没有读取上一帧。它只根据 iTime 和球 id 重新计算一组球： - 位置由 cos(2π*hash3(id) + speed*time) 决定。 - 半径随 id 的五次方分布，从小球到大球。 - y=0 行写当前时间，y=1 行写稍早的时间。 随后执行 3 次 pairwise repulsion。所有球两两检查，如果距离小于半径和，就把两个球沿连线各推…

**独特亮点**

Buffer 不只用于反馈，也可以当每帧重算的数据表。；“无状态模拟”适合确定性对象数量有限、碰撞可快速近似的场景。；多球场景优先考虑解析相交，不必强行 raymarch。；程序条纹要结合 ray differential 或 fwidth，否则近景会闪。；Motion blur 可以通过随机时间采样几何状态实现，而不是屏幕后处理。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#847 Repelling / 解析球体渲染和简易碰撞排斥案例、#468 Analytical Motionblur 3D / Analytical Motionblur 3D 可作为“无需...、#933 Protoplanet / 程序 crater 行星、#892 Protophore / 摄影棚布光的反射分形物体

**边界与注意**

- 只做 3 轮分离，碰撞是近似解，不保证严格物理稳定。
- pairwise O(n^2) 对 40 个球可行，球数变大需要空间划分。
- 只支持球体解析求交；换成复杂几何后这套性能优势会下降。

### #921 sphere intersect pub / 解析球体交点加 procedural 热流纹理的 shader

- 原站：https://www.shadertoy.com/view/XsfBRH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfBRH-sphere_intersect_pub.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 RSph 命中，表面颜色来自沿 normal 坐标采样的 fractal wind/snow 噪声，背景用红色高光环境增强反射。

**做法拆解**

### 当前代码阅读 单 Image pass，依赖一个噪声/纹理输入。RSph 是解析 ray-sphere intersection，返回射线击中球体的距离；cube 是未启用的 AABB intersect。主函数设定绕原点的相机，用 RSph 命中一个随时间轻微移动、半径受纹理扰动的球。 命中后根据球面 normal 反射视线，先用 background 生成红色多光源环境。随后用 snow(nml.xy) 采样球面局部坐标，snow 内部沿伪体积步进累积 wind(p)。wind 把点按球体附近距离做径向扰动，再用 abs(fract(...)-.5) 和多轮 p=abs(p)/dot(p,p)-fractparam 生成类似 fractal flow 的热流纹理。 后面的条件分支把 snoise 加到红/蓝通道，并根据 normal xy 范围裁出球面中心区域和局部红斑。最终得到一个红色、带湍流发光纹理的球体。 ### 教学拆解建议 - 写一个纯解析球 + normal uv 的最小版本，再逐步加入 wind 和反射背景。 - 标注噪声纹理输入对外观的影响，避免把它误判为完全无输入程序纹理。 - 和行星/熔岩球 shader 合并比较：解析交点、表面坐标、体积壳层的区别。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：Hash、随机、噪声与 fBM、火焰、极光、闪电、等离子与能量线。难度 3，定位：案例样本。 学习说明： 一个解析球体交点加 procedural 热流纹理的 shader。球体本身用 RSph 命中，表面颜色来自…

**独特亮点**

简单球体不必 raymarch，解析交点更便宜且法线直接可得。；把球面 normal 的 xy 当二维纹理坐标，可以快速做行星/熔岩表面。；abs(p)/dot(p,p)-c 这类折叠迭代适合制造热流/等离子体纹理。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#933 Protoplanet / 程序 crater 行星、#833 Sphere - projection / 解析投影教学 shader、#353 Gas Giant! / 解析球体加程序化大气条带的 gas giant shader、#847 Repelling / 解析球体渲染和简易碰撞排斥案例

**边界与注意**

- 代码里保留较多实验分支和注释，结构不够干净。
- 纹理输入参与噪声强度，本地缺失或替换纹理会明显改变外观。
- 光照和表面物理都很经验化，更像 procedural texture demo。

### #928 furball / raymarched 毛球

- 原站：https://www.shadertoy.com/view/XsfGWN
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsfGWN-furball.md)
- 学习位置：03 相机射线与直接几何查询 / 球、平面、盒与解析最近命中
- 难度与角色：4 / 进阶，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_shell_volume_fur_kajiya_kay_quality）
- 技术标签：厚度、背光与次表面散射近似、密度采样、吸收与前到后体积合成、多层透明、Alpha 顺序与薄表面合成、火焰、等离子与燃烧密度场、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。

**做法拆解**

### 当前代码阅读 单 Image pass。先用球相交找到毛层入口，然后沿射线在球体体积内分层采样。furDensity 把三维位置转球面 UV，读取毛发纹理，用 furThreshold 决定哪里有毛，并按半径位置 t 让毛发沿长度衰减。 furNormal 对密度场做差分当作法线，furShade 使用 Kajiya-Kay 风格的发丝高光近似：基色来自第二张纹理，深度越靠外越亮，并叠加 specular。前向 alpha 合成让毛层逐步累积，透明度到 0.95 就提前停止。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个 raymarched 毛球。它把球体外壳当作体积毛层，沿视线分层采样由球面纹理控制的毛发密度，再用密度梯度估算法线、纹理上色和发丝高光合成出蓬松彩色毛发。 学习要点： - 这篇展示的是 shell/volume hair 近似：不生成单根发丝，而是在球外壳内分层采样密度。 - 球相交先限定毛层入口和出口，后续 64 层采样只发生在球体附近，避免全屏体积成本。 - furDensity 把三维采样点投到球面 UV，再用密度纹理和径向位置控制毛发是否存在、长度如何衰减。 - 密度梯度可以临时代替毛发表面法线，配合 Kajiya-Kay 风格高光，让体积层具有发丝方向感。 - 前向 alpha 合成适合毛层、草丛、绒毛这类半透明高频材质，但迁移到角色毛发还需要 UV、毛向、长度图和阴影。 练习方向： - 第一阶…

**独特亮点**

毛发可以建模为壳层体积密度，而不是单根曲线。；球面 UV + density texture 能控制毛发分布和长度。；前向 alpha 合成适合半透明毛层/草丛/绒毛。

**学习动作**

- 在源码中定位“球、平面、盒与解析最近命中”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#833 Sphere - projection / 解析投影教学 shader、#381 CoordSys - intersection / 展示“射线与任意局部二维坐标系相交”的 iq 教学 shader、#933 Protoplanet / 程序 crater 行星、#149 enlightened dark cloud / 解析薄层散射实验

**边界与注意**

- 毛发方向主要受球面和纹理控制，不是真实发丝动力学。
- 只适合近似球体毛发，泛化到任意模型需要 UV/法线支持。
- 依赖两张纹理输入。
