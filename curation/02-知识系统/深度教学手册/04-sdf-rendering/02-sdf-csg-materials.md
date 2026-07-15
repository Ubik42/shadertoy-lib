# 4.2 CSG、Smooth Blend 与距离布尔

[返回教学手册目录](../说明.md)

所属阶段：04 距离场建模与 Raymarching

组合 union、subtract、intersect、smooth min，并理解距离语义变化。

## 学习定位

### 要掌握的概念

- CSG、Smooth Blend 与距离布尔
- 组合 union、subtract、intersect、smooth min，并理解距离语义变化。

### 练习目标

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

### 组合几何的分层读法

本章样本很多，建议按“几何复杂度来自哪里”来读：

| 来源 | 代表案例 | 学习重点 |
|---|---|---|
| 基元与布尔 | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching、#804 RayMarching starting point | 先掌握 sphere/box/capsule/torus、union/subtract/intersect、normal 和 soft shadow。 |
| 程序曲线与管线 | #756 Quadratic Bezier - distance、#984 cables2、#982 Decorated Christmas Spiral | 曲线、线束和路径装饰都需要局部坐标或 arc length；不要把每根线都当作独立模型硬建。 |
| 参数化表面 | #976 Oldschool Tube、#390 Cellular Tiled Tunnel | 隧道/管壁可以先解析求交或参数化，再在表面做 Voronoi、bump、边线和假反射。 |
| 度量和截面变化 | #978 Torus Hive、#523 TextCandy | 把 `length` 换成 hex/polygon norm，或在局部截面做 abs 折叠，能让普通 torus/字形变成硬边装置。 |
| 机械与时间采样 | #980 Pistons with Motion Blur、#368 Whack-A-Mole Pistons | SDF 可以表达机械关节、连杆和活塞；真实 motion blur 要在快门时间内重复渲染几何状态。 |
| 微缩综合场景 | #981 Storm in a teacup、#848 Arlo | 大场景不是堆公式，而是用结构化返回值、材质 ID、半透明分支和叙事对象组织 `map`。 |

### 91 个条目的人工子路线

不要按热度把 91 个条目一路读完。先判断每个 shader 的几何问题属于哪一类，再选择代表案例深读：

| 子路线 | 先读 | 再读 | 判断标准 |
|---|---|---|---|
| 最小 sphere tracing 与调试常量 | #293 Ray Marching: Part 1、#804 RayMarching starting point | #693 SDF Tutorial 1 : box & balloon、#672 Ray Marching: Part 2 | 重点是 ray、`MAX_STEPS/MAX_DIST/SURF_DIST`、hit/miss、normal，而不是复杂造型。 |
| 基元词典、CSG 与材质 ID | #2 Raymarching - Primitives、#143 HOWTO: Ray Marching | #482 Ray Marching: Part 6、#461 Raymarching Basic | 主要学习 primitive 函数、union/subtract/intersect、smooth min、`vec2(distance,id)`。 |
| 曲线、路径局部坐标与管线 | #756 Quadratic Bezier - distance、#984 cables2 | #982 Decorated Christmas Spiral、#145 h e e e l i x、#603 Tunnel Cable | 复杂度来自 closest point、arc length、path local coord，而不是硬建每根线。 |
| 2D 图案挤出成 3D relief | #659 Extruded Truchet Pattern、#774 Extruded Bauhaus Truchet Pattern | #866 Abandoned Construction、#104 Warped Extruded Skewed Grid、#342 Truchet Tentacles | 先有稳定 2D SDF pattern，再进入 `opExtrusion`、height、bevel、material。 |
| 重复、折叠、度量替换与细胞空间 | #978 Torus Hive、#390 Cellular Tiled Tunnel | #351 Dual 3D Truchet Tiles、#519 Maze Lattice、#642 Random Subdivision Traversal | 复杂度来自 local space transform、cell id、norm 替换，而不是更多对象。 |
| 有机角色、骨架体块与平滑布尔 | #13 Happy Jumping、#708 Mike | #848 Arlo、#744 Flying Centipede、#825 Rabbit Character、#451 DULL SKULL、#648 Meditation | 关注 ellipsoid/capsule/Bezier tube/segment、material id、简化 shadow SDF。 |
| 植物、分子、微观有机 SDF | #533 Echeveria、#349 Echeveria II | #566 Splitting DNA、#639 Bacterium、#647 Entangled Vines、#870 Crypt Roots | 重点是 phyllotaxis、cell repeat、biology semantics，而不是泛泛的抽象管线。 |
| 非严格 SDF、位移、抗锯齿与时间采样 | #397 Raymarching Antialiasing、#490 Metaballs - Quintic | #909 Page Curl Effect on Ball、#919 Ray Marching Experiment 43、#980 Pistons with Motion Blur | distance 可能只是近似；主题是 step safety、filtering、temporal sampling。 |
| 大型道具、机械装置与场景工程 | #195 ED-209、#367 CyberTruck | #924 Simple Greeble - Split4、#847 Shadering Chameleon、#981 Storm in a teacup | `map` 已经是工程协议，要看模块边界、材质 ID、镜头和渲染预算。 |

边界判断：如果主要问题是 cell boundary / DDA / quadtree traversal，应转到体素/网格遍历；如果主要问题是折叠递归/分形 DE，应转到空间重复折叠；如果主要问题是风格化构图/角色叙事，SDF 只是实现手段，主分类应跟学习目的走。

#976、#982、#984 很适合一起读：它们都说明复杂造型往往来自“先建立稳定局部坐标，再在局部域里放细节”。#978 则说明只改距离度量也能显著改变风格。#980 用来单独学习时间维度：同一个 SDF 在快门期间不断变化，才能得到真正的几何运动模糊。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小… | [doc](../../../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md) |
| #881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sdf_rabbit_character） | 一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。 | [doc](../../../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md) |
| #248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader | 已深读，已有二次复查记录（reviewed_code_preview_limited） | 一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和… | [doc](../../../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md) |
| #304 tardigrade / 多 pass 的程序化水熊虫模型 | 已深读，已有二次复查记录（reviewed_code_local_preview_issue） | 一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。 | [doc](../../../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md) |
| #182 [SH18] Woman / 固定视角的程序人体雕塑 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。 | [doc](../../../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md) |
| #203 DULL SKULL - Prologue / SDF 骷髅头解剖练习 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel… | [doc](../../../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md) |
| #362 Cosmic Marble / 透明 marble blob 的 raymarch 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_refraction_raymarch） | 一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。 | [doc](../../../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md) |
| #434 Puffy / SDF 河豚角色 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。 | [doc](../../../01-深读源文档/逐篇分析/ltdyDl-Puffy.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：13 个。先读 #500 The road to Hell / 周期 tube/hole 布尔隧道 shader、#24 CineShader Lava / 简洁的 CineShader raymarch 模板、#747 Crypt Roots / 程序根系洞穴 raymarch，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 反馈纹理与状态生命周期：1 个。先读 #637 Taste of Noise 7 / 有机噪声形态实验，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #747 Crypt Roots / 程序根系洞穴 raymarch | 已深读，建议二次审计（reviewed_visual_and_code_noise_roots_tunnel_raymarch_deep） | Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 moda 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered s… | [doc](../../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md) |

本章学习目标：组合 union、subtract、intersect、smooth min，并理解距离语义变化。

## 本章技术分布

- Shader 数量：14
- 难度范围：2-5
- 角色结构：核心 7，进阶 3，参考 2，案例 1，教程 1
- 预览能力：完整可预览 14
- 整理质量：初次深读 14，二次复查 13，二次审计候选 9

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 材质载荷、对象装配与复杂 Map 查询 | 6 |
| 扭曲、弯曲、位移与非严格距离场 | 6 |
| SDF 基元与距离函数语义 | 3 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 平铺、极坐标、对称与重复图案 | 2 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 多层透明、Alpha 顺序与薄表面合成 | 1 |
| 二维 SDF 基元、布尔组合与轮廓 | 1 |
| 厚度、背光与次表面散射近似 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 球、平面、盒与解析最近命中 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（13）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、材质载荷、对象装配与复杂 Map 查询、SDF 基元与距离函数语义。 本章目标仍然是：组合 union、subtract、intersect、smooth min，并理解距离语义变化。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #500 The road to Hell / 周期 tube/hole 布尔隧道 shader | 2 | 案例 | mod 加圆形距离是周期管道和孔洞的基础。；不同平面的周期结构相互布尔，会产生很高的视觉密度。；64k intro 风格常用固定步数、短公式和经验调色。；小幅半径 cosine … |
| #24 CineShader Lava / 简洁的 CineShader raymarch 模板 | 2 | 核心 | 多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。 |
| #747 Crypt Roots / 程序根系洞穴 raymarch | 3 | 核心 | 自然隧道不一定要真实生长模拟，坐标重复加噪声就能生成丰富根系。；moda 很适合做放射根、花瓣、触手和洞穴肋骨。；smooth min 半径越大，结构越像有机粘连；越小，越像硬管… |
| #179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例 | 3 | 教程 | 教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。；intersection(cube,sphere)；u… |
| #423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader | 3 | 核心 | 卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesD… |
| #881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader | 4 | 核心 | 角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist… |

## 案例详解

### #179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

- 原站：https://www.shadertoy.com/view/4tcGDr
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tcGDr-Ray_Marching_Part_6.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：3 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 ray marching 教程第六部分的 CSG 示例。它展示旋转变换、SDF primitive、union/intersection/difference、差分法线、view matrix 和 Phong 光照如何串成完整的最小 raymarch demo。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部输入。代码是教学式结构：先定义 rotateX/Y/Z，再定义 CSG 操作 unionSDF、intersectSDF、differenceSDF，以及 boxSDF、sphereSDF、cylinderSDF 三个基础 primitive。sceneSDF 先让整个采样点绕 Y 轴慢速旋转，再用 cube 与 sphere 的交集减去三个互相垂直的 cylinder，得到一个 csg nut；同时把 6 个小球 union 到场景里。 shortestDistanceToSurface 是标准 sphere tracing，最多 255 步，estimateNormal 用中心差分。相机固定在 eye=vec3(8, 5*sin(.2*time), 7)，通过 viewMatrix 生成世界空间光线。材质直接把法线映射到 ambient/diffuse 颜色，照明是两个移动点光的 Phong 模型。 ### 教学拆解建议 - 标签建议：raymarch 教程、SDF primitive、CSG difference、中心差分法线、Phong、view matrix。 - 手册中应把这条放在早期基础章节，作为 SDF/CSG 的清晰参考。 - 可与艺术型 raymarch 区分：本条优先教概念分层和函数边界。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：读 ShaderToy 工程、拆函数与调试、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。 学习…

**独特亮点**

教学代码适合把 primitive、CSG、raymarch、normal、lighting、camera 分成独立函数。；intersection(cube,sphere)；union(cylinders) 是演示 CSG 差集最直观的组合。；法线映射到颜色很适合 debug SDF 是否连续。；小球沿坐标轴 union 到主体外侧，可以直观看到平移和 union 的效果。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#637 Taste of Noise 7 / 有机噪声形态实验、#434 Puffy / SDF 河豚角色 shader、#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习

**边界与注意**

- 没有阴影、AO、环境和材质纹理，视觉目标是教学清晰而不是写实。
- sceneSDF 只返回距离，没有材质 ID，扩展多材质要改结构。
- CSG 交界是硬 min/max，缺少 smooth blend。

### #881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader

- 原站：https://www.shadertoy.com/view/XlccWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlccWH-_SH18_Rabbit_Character.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_rabbit_character）
- 技术标签：SDF 基元与距离函数语义、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用 SDF 平滑布尔组合搭出来的卡通角色 shader。它展示了如何从基础球/胶囊/圆柱形状拼出有表情、有轻微动作的兔子，而不依赖模型资源。

**做法拆解**

### 当前代码阅读 单 Image pass。rabdist(p) 是主体 SDF：用多次 smin() 平滑并集组合头、身体、耳朵、脖子、腿、肚子、尾巴、眼睛、鼻子、嘴、牙齿和手臂。很多部位先做 abs(p.x) 获得左右对称，再通过 rotmat(cos(time)*...) 给耳朵、腿、身体和手臂加轻微动画。 眼睛和嘴部有状态变化：pupdist 保存瞳孔距离，后续用于把瞳孔渲染成深色；嘴巴在两种 SDF 形态间用时间 gg 混合。floordist() 加入地面，f() 取兔子和地面的最小距离。 主函数进行最多 100 步 sphere tracing。命中后用有限差分 sceneNorm() 求法线，ambientOcclusion() 做 18 步沿法线采样。光照很轻量：方向光差分、环境/反弹色、地面 AO、兔身 Fresnel 高光和橙色背景混合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 与其他 SDF character、cartoon、smooth union 条目建立交叉引用。 - 可提取“眼睛/嘴巴/牙齿材质分离”的角色建模技巧。 - 前端可在详情中标注这是单 pass、无外部资产的角色样本。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真…

**独特亮点**

角色 SDF 可以用左右对称和 smin 大幅减少形体函数数量。；对耳朵、腿、嘴巴这类部位做局部坐标旋转，比整体骨骼系统轻很多。；用全局变量记录特殊部位距离，例如 pupdist，可在命中后决定材质颜色。；AO + 反弹环境色足以让白色卡通角色不显得扁平。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#182 [SH18] Woman / 固定视角的程序人体雕塑 shader、#637 Taste of Noise 7 / 有机噪声形态实验、#434 Puffy / SDF 河豚角色 shader、#24 CineShader Lava / 简洁的 CineShader raymarch 模板

**边界与注意**

- 角色构造高度手写，扩展到复杂角色需要大量局部坐标和 SDF 调参。
- 没有纹理、骨骼或物理动画，动作只是周期性形变。
- 版权许可没有在源码中明确列出，复用前应按原作者/页面信息再次确认。

### #248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

- 原站：https://www.shadertoy.com/view/DlyyWR
- 深读：[doc](../../../01-深读源文档/逐篇分析/DlyyWR-DULL_SKULL_-_Prometheus.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_code_preview_limited）
- 技术标签：镜面反射、环境贴图与二次射线、平铺、极坐标、对称与重复图案
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电影感材质。

**做法拆解**

### 当前代码阅读 Common 收集基础 SDF：smooth min/max、sphere、ellipsoid、rounded box、capsule、hollow sphere、capped torus、polar repetition 和旋转工具。Image 的 map 是主体，手工雕刻上半身、手臂、手指、颅骨、颧骨、眼窝、鼻孔、上下颌、牙齿等结构。它大量使用 sMin/sMax 做 CSG 软融合/切割，用 RotSin 随时间给颈部、手臂、手指和下颌加入微动画。 渲染部分是常规 sphere tracing：March 最多 64 步，CalcNormal 用四面体采样减少 map 内联压力，CalcAO 与 CalcSoftshadow 来自 iq 风格。SHADE 宏提供多个风格；当前 SHADE == 4 是 golden reflection，命中后用 cubemap 反射、specular、AO、fresnel 和 fog 组合出金属骷髅材质。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、反射、折射、Fresnel 与玻璃/水/晶体、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。 学习说明： 一个以人体骨骼和骷髅为主题的 SDF 雕刻 shader。它用经典 CSG primitive 拼出复杂骨骼形体，再通过时间驱动的旋转和 soft boolean 制造有机形变，最后用 AO、软阴影、fresnel、cubemap 反射和 fog 做电…

**独特亮点**

复杂 SDF 角色可以先用 capsule/ellipsoid/rounded box 定大形，再用 smooth subtraction 切洞。；手指、牙齿等重复细节适合写成小函数并配合 polar repetition。；四面体法线采样能减少复杂 map 的调用次数。；多风格 shader 可用 SHADE 宏保留材质实验路径，文档里记录当前启用分支。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#526 Entangled Vines / Log-bisection 藤蔓穿行 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#304 tardigrade / 多 pass 的程序化水熊虫模型、#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习

**边界与注意**

- 历史本地截图不可用，无法验证最终金色反射外观；当前需要重跑 cubemap 路径。
- map 几百行手工雕刻，参数与角色强绑定，复用需要先拆模块。
- 复杂 CSG 加动画会让 normal、AO 和 soft shadow 对小参数变化很敏感。

### #304 tardigrade / 多 pass 的程序化水熊虫模型

- 原站：https://www.shadertoy.com/view/ldcyW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldcyW4-tardigrade.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_code_local_preview_issue）
- 技术标签：扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 4，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。

**做法拆解**

### 当前代码阅读 六 pass：Common 提供 BlurPass；Buffer A 渲染主体；Buffer B/C/D 逐级 blur；Image 读最终 buffer 做噪声扰动和色调。Buffer A 的 Tardigrade 是建模核心：用 sdEllipsoid、sdSphere、smin/smax 组合身体、头、嘴、牙齿和四组对称腿。Leg 调用 Claws，每个爪子由三根细长 ellipsoid 旋转组合。TransformPosition 随时间扭动坐标，给水熊虫轻微蠕动。 表面细节通过 ZCylindricalDisplace 和 textureLod 在身体上做环状位移。RayMarch 最多 128 步，NorCurv 用四点法线同时估计曲率，Lighting 输出 diffuse/specular/rim 三项。TriplanarTexture 用纹理按法线权重采样，BackGround 用噪声和 sun 方向生成背景亮度。Image pass 对最终 buffer 做 SinusNoise 轻微扭曲，再把颜色、深度/迭代信息混成高对比结果。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。 学习说明： 一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后…

**独特亮点**

生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。；对称肢体用 symPos = vec3(-abs(pos.x),...) 能把左右建模成本减半。；曲率项配合 triplanar texture 能给软体表面增加褶皱感。；多级 blur buffer 适合给微距/柔焦类画面补后期质感。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#526 Entangled Vines / Log-bisection 藤蔓穿行 shader、#434 Puffy / SDF 河豚角色 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader

**边界与注意**

- 历史本地 renderer 下多 buffer 链未正常出图，预览为黑屏；当前静态能力已覆盖 buffer/texture，需重新验证运行结果。
- Common 里的 blur 双循环疑似有 j 循环条件写成 i <= 2.0 的问题，依赖 Shadertoy 编译/展开行为时需要复查。
- 模型由大量手调椭球和旋转构成，修改姿态或比例需要逐项调参。

### #182 [SH18] Woman / 固定视角的程序人体雕塑 shader

- 原站：https://www.shadertoy.com/view/4tdcWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tdcWS-_SH18_Woman.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Hash、伪随机与采样序列、扭曲、弯曲、位移与非严格距离场、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth min 和大量局部姿态矩阵拼出坐姿女性、手指、脚趾和头发，再用 AO、软阴影、背光、发丝噪声高光与胶片噪点做成黑白摄影质感。

**做法拆解**

### 当前代码阅读 这是单 pass、固定视角优化的人体 SDF。作者明确说明目标是在一个完全程序化 fragment shader 里做有机 SDF 场景，并且模型是为特定 camera 和 lighting setup 调整的。mapHand 用圆角盒和多段 capsule 组合手指；map 用 sdCapsuleF、sdCapsule、udRoundBox 和 smooth min 拼出双臂、躯干、腿、脚趾和头发。大量硬编码矩阵用于把局部手/身体块旋到正确姿态。 渲染时先用 boxIntersect 限定人物包围盒，再 sphere trace 到人体或地面。身体是灰白材质，头发单独返回 HAIR，并用噪声和反射方向做假发丝高光。光照由主光、背光、AO、softshadow 和最终噪点构成；输出接近单色，只保留一点暖色调。 ### 教学拆解建议 - 标签建议：CC BY-NC-SA 4.0、有机 SDF、固定视角人体、tapered capsule、头发噪声高光、黑白摄影。 - 教学中必须说明固定视角手调是主要前提，不能误导为通用人体建模方案。 - 可与 Bender、procedural hand、SDF creature 案例对比“硬表面角色”和“有机角色”的差别。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。 学习说明： 一个固定视角的程序人体雕塑 shader。它用 capsule、圆角盒、smooth…

**独特亮点**

有机 SDF 可用 tapered capsule 与 smooth min 做柔和肢体过渡。；固定镜头作品可以大量手调局部矩阵，不必追求通用骨骼系统。；头发不一定逐根建模，可用整体体积 + 高频噪声高光表达发丝。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#434 Puffy / SDF 河豚角色 shader、#637 Taste of Noise 7 / 有机噪声形态实验、#526 Entangled Vines / Log-bisection 藤蔓穿行 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International。
- 场景针对单一视角建模，换角度可能露出未建全的结构。

### #203 DULL SKULL - Prologue / SDF 骷髅头解剖练习

- 原站：https://www.shadertoy.com/view/4XsfDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/4XsfDs-DULL_SKULL_-_Prologue.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、材质载荷、对象装配与复杂 Map 查询、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 SDF 骷髅头解剖练习。它把头骨拆成 ellipsoid、capsule、hollow sphere 和 smooth boolean 切割，重点展示如何用简单线性代数和布尔操作塑造眼窝、颧骨、鼻腔、下颌和牙齿，再用 fresnel/雾突出形体。

**做法拆解**

### 当前代码阅读 Image + Common。Common 提供 iq 风格 SDF primitive：sphere、ellipsoid、rounded box、capsule、hollow sphere、smooth min/max、polar repetition 和 GetRayDir。Image 的 map 只聚焦骷髅头：Transform 随时间摆动头骨，随后用 ellipsoid 建头部大形，用 smooth subtraction/union 切出底部、额头、太阳穴、上颌、颧骨、鼻孔、下颌、眼窝和牙齿。 牙齿用 pModPolar(..., 32.0) 做环向重复，眼球作为单独 material id。RM 最多 32 步，calcNormal 用四面体采样减少 map 调用。最终 shading 非常克制：命中后主要是 pow(1.0 + dot(rd,n), 2.0) 的 fresnel，眼睛加亮，远处混白雾并做 gamma。 ### 教学拆解建议 - 标签建议：SDF 角色雕刻、解剖分块、smooth boolean、polar repetition、头骨、牙齿重复。 - 手册中应把头骨拆成“脑颅、面中部、颌骨、孔洞、牙齿”五类 SDF 操作讲。 - 可与材质型骷髅 shader 区分：本条主要教形体建模，不教骨质 PBR。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个 S…

**独特亮点**

角色头骨这种复杂形体可以先按解剖部位拆分，再用 smooth min/max 逐块组合。；牙齿等环形重复结构适合 polar repetition，不需要逐个建模。；先做单色 fresnel 版本有利于检查 SDF 形体，不被材质掩盖。；四面体法线适合这种 map 很重的雕刻 shader。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#434 Puffy / SDF 河豚角色 shader、#362 Cosmic Marble / 透明 marble blob 的 raymarch 示例、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader、#637 Taste of Noise 7 / 有机噪声形态实验

**边界与注意**

- 这是特定骷髅雕刻，不是通用人体骨骼库。
- 视觉很依赖手调参数和固定相机，移动过大容易暴露简化。
- 只有简单 fresnel/雾，没有完整 AO、阴影或材质层。

### #362 Cosmic Marble / 透明 marble blob 的 raymarch 示例

- 原站：https://www.shadertoy.com/view/llSSWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/llSSWW-Cosmic_Marble.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_refraction_raymarch）
- 技术标签：球、平面、盒与解析最近命中、光学界面、折射、Fresnel 与全反射、多层透明、Alpha 顺序与薄表面合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个透明 marble blob 的 raymarch 示例。外层 SDF 用噪声和 smooth union 生成柔软球体，命中后发出折射射线，在内部 SDF 小球上再次求交，并用 rim、AO、软阴影和暗角强化玻璃弹珠观感。

**做法拆解**

### 当前代码阅读 这是单 Image pass 的 SDF raymarch。map() 定义外层主体：半径约 1.75 的球体叠加随时间变化的 3D value noise，并用 smin() 软并入两个小球凸起，使外壳像流动的 marble blob。map2() 定义内部小球和细小附着物，供折射射线进入后再次 raymarch。 相机由 doCamera() 绕原点旋转，calcLookAtMatrix() 生成视线。主 renderRayMarch() 命中外层后进入 renderColor()：差分法线、扰动法线、rim 项、软阴影和 ambient occlusion 一起决定外壳质感。关键效果是命中外壳后用 refract(rd, normal, 0.85) 发出二次射线，再调用 renderRayMarch2() 查找内部 map2() 结构；内部颜色用折射方向和法线混合，形成彩色玻璃珠感。未命中时只给地面平面做简化阴影。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - | ### 教学拆解建议 - 画一张外层 map() 与内部 map2() 的射线路径图。 - 尝试加入 Beer-Lambert 吸收，让厚处更深色。 - 与 Liquid in glass、quartic refractive surface 等透明材质条目建立交叉引用。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处…

**独特亮点**

外壳和内部物体分成 map() / map2() 两套 SDF，能清楚表达折射后的二次命中。；smin() 适合把球体融合成有机形体，避免硬边拼接。；扰动法线不必改变真实几何，也能增加 marble 表面流动感。；简单 refract() 加二次 raymarch 就能做出“透明外壳包裹内部物”的效果。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习、#304 tardigrade / 多 pass 的程序化水熊虫模型、#637 Taste of Noise 7 / 有机噪声形态实验、#434 Puffy / SDF 河豚角色 shader

**边界与注意**

- 折射只做一次，没有完整多次内部反弹或介质吸收。
- 噪声直接加在距离值上，形体会有艺术化抖动，不是物理精确玻璃。
- 地面阴影和 AO 都是近似，适合学习，不适合直接当真实渲染基准。

### #434 Puffy / SDF 河豚角色 shader

- 原站：https://www.shadertoy.com/view/ltdyDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltdyDl-Puffy.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：5 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input musicstream 1；预览 完整可预览

**为什么读它**

一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命中标志驱动局部配色，最后混合水下分形雾和反射 glow。

**做法拆解**

### 当前代码阅读 单 Image pass，是一套完整 SDF 角色建模和水下背景。代码使用大量全局变量保存眼睛、嘴、鳍、尾巴、膨胀程度、光照方向和动画状态。 建模由多个函数组成。body 是变形椭球主体，会随 puff 膨胀；thorns 在身体上生成刺状 displacement；skin 用分形迭代给表皮细小起伏。finn、finns、tail 分别用扇形/薄片距离函数和时间旋转做鱼鳍和尾巴摆动。 眼睛和嘴是局部 SDF。mouth(p) 用 dir_mouth 对齐到嘴方向，再用椭圆距离和 max(-p.x, mo) 切出嘴部凹陷。eye 是小球，color_eyes 再在眼睛局部坐标中画瞳孔和高光。 de(p) 是总距离函数。它先做身体摆动旋转，再计算各部件距离，用 smin/smax 平滑合并身体、眼睛、鳍、尾和嘴。函数还设置 heye/hmouth/hfinns/htail 等命中标志，供颜色函数按部位切换材质。 背景 fractal(p) 是水下分形雾。march 最多 80 步，命中后求 normal、阴影、反射方向和部位颜色；未命中或反射部分混合水色 glow、分形背景和沿路近表面积累 v。相机默认围绕鱼缓慢运动，鼠标可控制观察方向。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：水体与海面、大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制。难度 5，定位：核心样本。 学习说明： 一个 SDF 河豚角色 shader。它用平滑布尔组合身体、刺、眼睛、嘴、鳍和尾巴，并用全局命…

**独特亮点**

角色 SDF 可以在距离函数里同时记录“哪个部件命中”，让材质函数不用重新判断所有形状。；smin/smax 组合适合把生物部件柔和接入主体，避免硬拼接。；水下氛围可通过命中前的近表面积累和背景分形共同营造。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#526 Entangled Vines / Log-bisection 藤蔓穿行 shader、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#203 DULL SKULL - Prologue / SDF 骷髅头解剖练习

**边界与注意**

- 角色细节大量依赖经验形变和全局变量，拆改成本较高。
- 本地截图中主体偏小，细节需要较大窗口或不同时间点更容易观察。

### #423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader

- 原站：https://www.shadertoy.com/view/lt2fD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt2fD3-Kirby_Jump.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。

**做法拆解**

### 当前代码阅读 sceneDist 用基本 SDF 拼角色：shoesDist 处理两只红鞋，主体是球，左右手臂是拉伸椭球，嘴巴通过 smax 从身体里裁掉一块，舌头再用小球/椭球加回。smin 让身体、手臂和舌头连接柔和，smax 用于切割嘴部。 主渲染做 80 步 raymarch，命中后用 sceneNorm 求法线，向灯光方向追 shadow ray，并计算 ambient occlusion。材质通过命中位置和 shoesDist 判断皮肤、鞋、嘴、舌头和地面；背景用粉色渐变与 starShape 画出星星，地面有柔和阴影和反弹绿光。 ### 教学拆解建议 - 教学书中和 Smiley Tutorial、Robin 对照：2D 表情、SDF 卡通角色、完整 SDF 生物场景。 - 可补“smin 软连接 vs smax 软切割”的角色造型示意。 - 前端标签建议补 sdf-cartoon-character、smooth-boolean-modeling、ip-reference。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：风格化插画、海报、笔触与非真实感渲染、法线、阴影、AO 与基础光照。难度 3，定位：核心样本。 学习说明： 一个纯代码建模的 Kirby 角色 SDF shader。它用球、拉伸椭球、smooth min 和 smooth max 拼出身体、手、鞋、嘴和舌头，再用 AO、阴影、反弹光和星星背景构成一张跳跃角色静帧。 学习要点： - 卡通角色可以用少量 SDF primitiv…

**独特亮点**

卡通角色可以用少量 SDF primitive 加 smooth min/smooth max 完成。；嘴巴这类凹形细节适合用 smooth max 从主体中裁切。；shoesDist 既可参与几何，也可在着色阶段作为材质 mask。；背景星星和地面软阴影能显著提升角色完成度。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#637 Taste of Noise 7 / 有机噪声形态实验、#24 CineShader Lava / 简洁的 CineShader raymarch 模板、#434 Puffy / SDF 河豚角色 shader、#500 The road to Hell / 周期 tube/hole 布尔隧道 shader

**边界与注意**

- Kirby 是 Nintendo 既有角色，本地理解可以，公开复用需注意 IP。
- 作者说明“只为这张构图和光照建模”，模型不具备通用动画骨架。
- 未在源码中看到明确许可声明。

### #526 Entangled Vines / Log-bisection 藤蔓穿行 shader

- 原站：https://www.shadertoy.com/view/MlBSDW
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlBSDW-Entangled_Vines.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input_cc_by_nc_sa_component）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、扭曲、弯曲、位移与非严格距离场、MIS、显式光源采样与光谱传输、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Log-bisection 藤蔓穿行 shader。它用三组重复圆柱 SDF 和 smooth min 生成交错藤蔓，再用 Nimitz 风格 log-bisection tracing 寻找命中点，结合 tri-planar 纹理 bump、软阴影、AO、暖色调色和假薄雾渲染出昏暗有机隧道。

**做法拆解**

### 当前代码阅读 这是 single image pass，输入 1 张纹理。核心由三部分构成：重复扭曲管线的 SDF、log-bisection tracing、纹理 bump + 雾化后处理。 关键路径： - map(vec3 p) 生成藤蔓结构：分别在 xy、yz、xz 平面用 mod() 构造重复圆柱，再用 sin/cos perturb 扭曲位置，用 sminP() 平滑合并三组管线，并用 p.x*p.y*p.z 加一点整体 bump。 - logBisectTrace() 来自 Nimitz 思路：先用带 log 的步进靠近零点，如果跨过符号再用二分法收敛。它适合这种薄管线/交错结构，能减少普通 sphere tracing 的低效小步。 - tex3D() 对输入纹理做 tri-planar 采样；doBumpMap() 用 12 次纹理采样估计灰度梯度，给无 UV 管线增加细节法线。 - softShadow()、calculateAO()、getNormal() 提供局部阴影、AO 和四点法线估计。 - trigNoise3D() / getMist() 用三角噪声在视线方向采样 4 层假薄雾。 - firePalette() 把灰度映射到黑体/火焰式暖色，最终和 fog/mist 混合出 dusk 气氛。 这个样本适合学习“重复 SDF 管线 + 特殊 tracing + tri-planar 纹理 bump”的组合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | im…

**独特亮点**

对交错细管结构，普通 sphere tracing 容易慢；log-bisection 可以作为薄结构命中优化参考。；三个正交平面的重复圆柱相互 smooth min，可以快速搭出藤蔓、血管、管网或晶格隧道。；无 UV 的 SDF 管线可用 tri-planar 纹理 + 灰度梯度 bump 获得强表面细节。；少量视线方向噪声采样就能做出可接受的 mist overlay，不必完整体积积分。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#434 Puffy / SDF 河豚角色 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#500 The road to Hell / 周期 tube/hole 布尔隧道 shader、#304 tardigrade / 多 pass 的程序化水熊虫模型

**边界与注意**

- 源码中 log-bisection tracing 段落标注为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 来源组件，复用时要按限制处理。
- 依赖外部纹理，移植时需要替换材质输入。
- 画面质量依赖暖色后处理和纹理 bump；只抽出 map() 会显得单薄。

### #24 CineShader Lava / 简洁的 CineShader raymarch 模板

- 原站：https://www.shadertoy.com/view/3sySRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/3sySRK-CineShader_Lava.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：2 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cineshader_smooth_union_blob_alpha_quality）
- 技术标签：厚度、背光与次表面散射近似、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。

**做法拆解**

### 当前代码阅读 单 Image pass，代码非常短。map 循环 16 次，每次用伪随机相位控制一个移动球体的位置和半径，然后用 opSmoothUnion 把所有球体融合成一个软 blob。射线是正交的：从屏幕平面 z=3 向 -z march。 命中后用四点差分 calcNormal 算法线，颜色由 cos((b + iTime*3.0) + uv.xyx*2.0 + vec3(0,2,4)) 产生随时间变化的彩色带，并乘以深度衰减。alpha 通道记录厚度，注释说明最大厚度是 2m。 ### 教学拆解建议 - 与有机细胞、metaball、液态玻璃 blob 条目建立 smooth union 对照。 - 可补 alpha 厚度输出在合成中的用途说明。 - 前端源码重点跳转 opSmoothUnion()、map()、alpha 输出行。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：半透明、次表面散射与有机材质、坐标系统、时间驱动与调色。难度 2，定位：核心样本。 学习说明： 一个简洁的 CineShader raymarch 模板。它用 16 个随时间漂移的球体通过 smooth union 融合成软质 blob，正交 raymarch 得到表面和厚度，再用法线亮度、余弦调色和深度衰减输出可用于合成的彩色熔岩团。 学习要点： - 标题叫 Lava，但技术主体是 smooth union 软 blob；不要把它当真实熔岩裂缝或热流材质样本。 - 多个随时间漂移的 sphere 通过 opSmooth…

**独特亮点**

多球 smooth union 是生成软体、熔岩、细胞团的基础套路。；正交 raymarch 适合屏幕合成资产和体积贴片。；alpha 输出厚度对后续合成/透明混合很有用。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#434 Puffy / SDF 河豚角色 shader、#423 Kirby Jump / 纯代码建模的 Kirby 角色 SDF shader、#637 Taste of Noise 7 / 有机噪声形态实验

**边界与注意**

- 视觉较模板化，缺少真实熔岩纹理和发光裂缝。
- 不含复杂光照、阴影或环境反射。
- 适合归为“smooth union blob / CineShader template”，不要只按标题归为火山熔岩。

### #747 Crypt Roots / 程序根系洞穴 raymarch

- 原站：https://www.shadertoy.com/view/wdXSWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/wdXSWn-Crypt_Roots.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_noise_roots_tunnel_raymarch_deep）
- 技术标签：fBM、Ridged 与多频分形信号、Dithering、量化与抗色带噪声、平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Crypt Roots 是一个程序根系洞穴 raymarch。它先用 3D noise/fbm 扰动空间，再用多组 moda 角向重复生成管状根须，并通过 smooth min 把根、藤、岩质肋骨融成一体；渲染层使用 dithered stepping、随距离放宽的命中阈值、四面体法线和多方向冷暖光，形成粗糙地下通道。它的学习价值在于展示自然有机结构可以由几组坐标变换和管状距离场组织出来。

**做法拆解**

### 当前代码阅读 这是 single image pass，无外部纹理。代码内置 3D value noise 和 4 层 fbm，用于扰动几何与表面颜色。 - GLSL 行数：131 - GLSL 字节数：4353 - 主要函数名：fbm, getNormal, hash, look, mainImage, map, moda, noise, random, rot, smoothmin - 关键技术：raymarching、3D noise/fbm、polar repetition、smooth min root blending、dithered stepping、tetrahedral normal、multi-light procedural rock shading ### 噪声扰动 map(pos) 一开始就计算： - chilly = noise(pos * 2.) - salty = fbm(pos * 20.) salty 先轻微推拉 z，再用 smoothstep 变成局部脊状扰动；chilly 则把 pos.xy 推偏。这样后面即使用规则重复生成根须，也会被噪声打散，避免太机械。 ### 根须结构 第一组结构把 p.xz 按 cell 重复，并按 cell id 旋转，再对 p.yz 做 5 次角向重复： - moda(p.yz, 5.0) - scene = length(p.yz)-.02 这相当于生成围绕局部轴线的细管束。 第二组结构使用 pp.xz *= rot(pp.y * 5.)，让横截面随 y 扭转，再 moda(pp.xz, 3.0) 生成三向根系。第三组在全局中 mod…

**独特亮点**

自然隧道不一定要真实生长模拟，坐标重复加噪声就能生成丰富根系。；moda 很适合做放射根、花瓣、触手和洞穴肋骨。；smooth min 半径越大，结构越像有机粘连；越小，越像硬管交叉。；距离相关命中阈值是低成本 LOD。；四面体 normal 适合 map 成本较高的有机场景。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#526 Entangled Vines / Log-bisection 藤蔓穿行 shader、#434 Puffy / SDF 河豚角色 shader、#248 DULL SKULL - Prometheus / 以人体骨骼和骷髅为主题的 SDF 雕刻 shader、#500 The road to Hell / 周期 tube/hole 布尔隧道 shader

**边界与注意**

- 根系拓扑不可控，更多是视觉即兴结构，不适合精确关卡路径。
- 没有材质 ID，所有结构共享同一套着色。
- smooth min 过多会让局部形体变糊，需要靠纹理和光照补细节。

### #637 Taste of Noise 7 / 有机噪声形态实验

- 原站：https://www.shadertoy.com/view/NddSWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/NddSWs-Taste_of_Noise_7.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：4 / 进阶，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_organic_sdf_noise_feedback_quality）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。

**做法拆解**

### 当前代码阅读 Image pass 只负责显示 Buffer A。Common 放 hash、平滑最小值和旋转矩阵。真正内容在 Buffer A。 map(vec3 p) 先做 5 单位网格重复，再用 cell 的 hash 给每个格子不同相位。循环里反复对 p.xz 折叠、平移、旋转，用球体距离和平滑混合积累出一个 kaleidoscopic SDF。material 全局变量随局部形状更新，最后用 IQ cosine palette 按 material 和位置染色。主函数只走 30 步 raymarch，并用每像素 white noise 做 dithering，避免带状硬边。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：进阶样本。 学习说明： 一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。 学习要点： - 复杂度来自重复网格、abs 折叠、旋转、球体 SDF 和 smin 的组合，而不是某个具体植物或生物模型。 - 每个 cell 的 hash 相位让局部结构有差异，重复空间提供数量，折叠和 smooth min 提供分枝与柔软融合。 - 全局 material 在 map() 内随 shape/scene 的混合更新，把几何生成过程直接转化为调色依据。 - 30 步左右的 ra…

**独特亮点**

对 SDF 空间做重复和折叠，可以快速生成“自然但非具体”的有机花纹。；用全局 material 记录距离场内部状态，可把几何生成过程转化成颜色。；少步数 raymarch 加随机距离扰动，能让复杂纹理更柔和。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#881 [SH18] Rabbit Character / 用 SDF 平滑布尔组合搭出来的卡通角色 shader、#434 Puffy / SDF 河豚角色 shader、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader、#179 Ray Marching: Part 6 / ray marching 教程第六部分的 CSG 示例

**边界与注意**

- 语义非常抽象，难以从代码直接映射到明确物体。
- 图案依赖随机和折叠参数，改动小参数会大幅改变视觉。
- 适合作为风格/纹理样本，不适合作为可控场景样本。

### #500 The road to Hell / 周期 tube/hole 布尔隧道 shader

- 原站：https://www.shadertoy.com/view/Mds3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mds3Rn-The_road_to_Hell.md)
- 学习位置：04 距离场建模与 Raymarching / CSG、Smooth Blend 与距离布尔
- 难度与角色：2 / 案例，优先级 85
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_periodic_boolean_tube_tunnel_deep）
- 技术标签：性能预算、压缩表达与 Demoscene、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个周期 tube/hole 布尔隧道 shader。它用 mod 在不同坐标平面上重复圆形距离场，生成 tunnel、hole、tube、bubble 等基础结构，再用 min/max/mix 和符号翻转做并集、交集和裁切；相机沿 z 前进并旋转，固定步数 march 后用近似法线和距离调色，形成 64k intro 风格的地狱道路。 在学习地图里，它是“布尔组合如何堆出复杂隧道”的案例。它说明早期 demoscene shader 常靠周期 primitive 干涉，而不是大段噪声或贴图。

**做法拆解**

### 当前代码阅读 基础相机从屏幕坐标得到 ray： 相机沿 z 方向前进，同时 ray 做 y/z 与 x/y 旋转，制造坠入隧道的旋转感。 draw_scene(vec3 p) 中每个结构都是周期距离。比如 tunnel1： 这表示 xy 平面上以 tunnel1_p 为周期重复的圆形管结构。tunnel2 类似，但半径随 y 和 z 的 cosine 波动： hole1/hole2/hole3 分别在 xz、yz、xy 平面上生成不同周期和半径的孔洞。tube 是更细的周期管，半径随 z 高频震荡；bubble 是很小的周期泡状结构。 最终布尔组合集中在一行： 这里 min 倾向并集，max 倾向交集/裁切，负号把内外翻转。虽然可读性压缩，但可以理解为：用两个大 tunnel 定义主结构，用 hole 系列挖穿和裁切，再用 -tube 限制/叠入细管。复杂感主要来自多个不同周期结构相互干涉。 主函数固定 march 96 步： 没有 early break，符合 64k intro 的紧凑写法。命中后用三个偏移点估计法线： 这不是标准中心差分，因为没有减去基准值，但在这个高对比风格里足够得到表面方向变化。最终颜色由法线分量、距离 t 和屏幕 y 混合得到，没有真实材质模型。 ### 教学拆解 建议按六步读： 1. 先读 mod(p.xy,period)，理解周期圆形结构。 2. 再分别看 tunnel/hole/tube/bubble，把每个 primitive 单独画出来。 3. 再读最终 return max(min(...),-tube)，逐层拆布尔关系。 4. 再读相机旋转，理解为什么画面像向前坠落…

**独特亮点**

mod 加圆形距离是周期管道和孔洞的基础。；不同平面的周期结构相互布尔，会产生很高的视觉密度。；64k intro 风格常用固定步数、短公式和经验调色。；小幅半径 cosine 扰动能让重复结构不那么死板。；相机旋转比几何动画更便宜，也能制造强运动感。

**学习动作**

- 在源码中定位“CSG、Smooth Blend 与距离布尔”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#526 Entangled Vines / Log-bisection 藤蔓穿行 shader、#434 Puffy / SDF 河豚角色 shader、#747 Crypt Roots / 程序根系洞穴 raymarch、#182 [SH18] Woman / 固定视角的程序人体雕塑 shader

**边界与注意**

- 距离函数经过复杂布尔和符号翻转后不严格，march 稳定性依赖保守系数。
- 没有 early break，固定 96 步在空白区域也会计算。
- 法线估计不标准，适合风格化但不适合真实光照。
