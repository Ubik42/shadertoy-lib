# Oldschool Tube

```yaml
id: Mly3WV
name: Oldschool Tube
author: Shane
source_url: https://www.shadertoy.com/view/Mly3WV
local_folder: assets/love-top-1000/000115-Mly3WV-Oldschool_Tube
thumbnail: assets/love-top-1000/000115-Mly3WV-Oldschool_Tube/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cylindrical_voronoi_tunnel_bump_deep
```

## 简介

Oldschool Tube 是一个圆柱映射的旧派隧道 shader。它用解析圆柱求交得到隧道表面，再把 Voronoi 图案映射到圆柱 UV 上，通过函数式 bump mapping 生成凸起、凹槽和边缘，最后叠加近相机光照、假反射和内部发光。它的重点不是 SDF 几何，而是“一个简单解析表面 + 丰富程序材质”如何撑起完整隧道飞行。

## 视觉理解

画面是一个向前飞行的圆柱隧道，墙面像蜂巢/宝石镶嵌：灰色金属网格包住一块块凸起的多边形窗，内部有橙红高光和反射。它不是传统 SDF marching 隧道，而是老派“圆柱映射 tunnel effect”的现代增强版：直接求射线与圆柱层的交点，再在圆柱表面做 Voronoi bump、边缘和光照。

这个案例很适合学习“隧道效果不一定要 raymarch 整个场景”。圆柱参数化 + 贴图/程序 bump 就能得到强烈纵深感。

原始标签包括：voronoi, tunnel, oldschool, bump, cylinder。

原始描述线索：A simple, oldschool, cylindrically-mapped, tunnel flythrough with some bump mapping, and bump-based edging.

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，无外部媒体依赖。核心是解析圆柱交点、圆柱 UV、Voronoi pattern 和函数式 bump mapping。

- GLSL 行数：335
- GLSL 字节数：12000
- 主要函数名：`rot`, `n3D`, `hash22`, `Voronoi`, `bumpFunction`, `bumpFunction2`, `doBumpMap`, `mainImage`
- 关键技术：oldschool tunnel、cylindrical mapping、Voronoi cells、function bump mapping、bump-based edge detection、假反射/电光

### 圆柱隧道不是 raymarch 出来的

主函数先构造视线 `rd`，让它随时间旋转。相机原点 `ro` 沿 z 方向前进。对于半径为 1 的圆柱层，命中距离直接由射线 xy 分量长度计算，得到表面位置 `sp` 和初始法线 `sn`。

这比普通 SDF raymarch 便宜很多：隧道几何本身是解析命中，复杂度集中在表面纹理和法线扰动上。

### 圆柱 UV 和 Voronoi

`bumpFunction(p)` 把 3D 圆柱表面位置转成 2D uv：

- u 来自 `atan(p.y, p.x)`，表示圆周角。
- v 来自 `p.z / 8`，表示沿隧道方向的位置。

然后对 uv 做 Voronoi。Voronoi 的第一、第二近邻差值形成细胞边界；代码再把某些细胞边界区域标记成“webbing”，其余是凸起的窗格/宝石。

### bump 里顺便做边缘

`doBumpMap` 不只从 `bumpFunction` 差分出法线扰动，还额外计算了 edge：比较中心采样和六个邻域采样的差异，得到局部变化强的地方。这个 edge 会在最终颜色里压暗，形成描边/凹槽效果。

这点很值得学：边缘不一定要来自几何轮廓或 normal discontinuity，程序 bump 函数自身也能提供“材质内部边缘”。

### 第二层 bump 和发光

`bumpFunction2` 用 3D value noise 做重复轮廓环，主要用于 webbing 区域的细纹。它和 Voronoi bump 分开计算，避免影响边缘检测。

发光部分通过折射方向取另一个圆柱 Voronoi pattern，生成类似内部电光或窗内火光的颜色。它不是体积光，而是表面材质上的一层程序发光 mask。

### 光照和后处理

光源放在相机附近，适合飞行隧道：视线附近总有前景被照亮。代码用距离衰减、bump 凹槽暗化、漫反射、高光、假反射、边缘压暗和黑雾混合，最后 sqrt gamma 输出。

### 教学拆解

1. 用解析公式求射线与圆柱层交点，避免无意义 raymarch。
2. 把圆柱表面转成 `(angle, z)` UV。
3. 在 UV 上生成 Voronoi cell，区分凸起块和网格缝。
4. 对 bump 函数做差分，扰动圆柱法线。
5. 用 bump 邻域差异生成内部描边。
6. 加近相机灯光、假反射和雾，形成飞行隧道纵深。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

Oldschool Tube 是一个圆柱映射的旧派隧道 shader。它用解析圆柱求交得到隧道表面，再把 Voronoi 图案映射到圆柱 UV 上，通过函数式 bump mapping 生成凸起、凹槽和边缘，最后叠加近相机光照、假反射和内部发光。它的重点不是 SDF 几何，而是“一个简单解析表面 + 丰富程序材质”如何撑起完整隧道飞行。

学习要点：
- 旧派 tunnel 首先是解析圆柱表面：射线与固定半径圆柱层直接求交，不必对整个隧道做 SDF raymarch。
- 圆柱 UV 由 `atan(p.y,p.x)` 和 `p.z` 组成，稳定的参数化坐标是墙面图案、bump 和前进动画的基础。
- Voronoi 第一/第二近邻差可分出 cell 内块面、webbing 缝隙、裂纹和发光窗。
- `doBumpMap` 不只扰动法线，还通过 bump 中心/邻域差异得到内部 edge 线，边缘来自材质高度场而不是物体轮廓。
- 墙面凸起主要是 bump/normal 假象，几何本体仍是圆柱；复杂感集中在程序材质和布光。

练习方向：
- 第一阶段完全不用 raymarch，解析求射线与固定半径圆柱层的交点。输出命中距离、圆柱表面位置和法线，确认相机前进时表面连续且不会穿帮。这个步骤要建立一个观念：旧派 tunnel 很多时候先是参数化表面，不是三维 SDF 场景。
- 第二阶段把命中点转成圆柱 UV：`atan(p.y,p.x)` 作为周向坐标，`p.z` 作为前进方向。加入随时间变化的 z 偏移，观察纹理如何产生向前飞行的 tunnel 运动感；再调整周向缩放和 z 向重复，控制隧道纹理的拉伸。
- 第三阶段在圆柱 UV 上生成 Voronoi 图案。分别显示第一近邻、第二近邻、二者差值、cell id、webbing 缝隙、裂纹和发光窗，理解复杂墙面不是靠真实几何凸出，而是靠参数化表面上的程序材质函数。
- 第四阶段练习 bump 与内部 edge。对 bump 函数做邻域差分，得到法线扰动；再比较中心值与邻域采样，提取材质内部变化强的位置作为 edge 线。把这个 edge 与后处理描边和物体轮廓线区分开：它来自材质高度场的局部变化。
- 第五阶段分层开关完整画面：圆柱基面、Voronoi 图案、bump 法线、edge 压暗、假反射、电光、近相机光照和色调映射。每层都截图比较，训练阅读“简单大几何 + 丰富表面函数”这一类 shader 的方式。
- 最后做边界记录：几何本体始终是圆柱，蜂巢凸起、凹槽和发光窗主要是 normal、bump、颜色与边缘遮蔽的假象；不会出现真实分叉、洞口遮挡或可绕行结构。它适合作旧派 tunnel、圆柱 UV 和程序材质案例。

### 学习拆解与前端展示补充

- 这篇应作为解析圆柱隧道 + 程序材质案例。前端要突出它不是完整 SDF raymarch，隧道表面由圆柱解析求交得到。
- 圆柱基础要显示：ray、命中距离、表面点、原始法线、`atan` 周向坐标、z 向坐标和前进动画。
- Voronoi 材质要拆：F1/F2、差值、cell id、webbing、凸起窗格、发光 mask 和圆柱 UV 拉伸。
- Bump/edge 要独立：bump 函数、差分法线、邻域 edge、edge 压暗和假反射/电光分层。
- 前端展示建议：做成“Oldschool Tube 圆柱 UV 实验台”，包含解析求交、UV 网格、Voronoi bump、内部 edge、发光窗、近相机灯光和真实几何边界提示。

## 其他信息

### 可复用技巧

- 隧道类效果优先考虑解析圆柱/球面/平面交点，未必需要完整 raymarch。
- 圆柱 UV 是制作“贴在隧道墙上”的图案的核心。
- Voronoi 的近邻差适合做蜂巢、镶嵌、裂纹和发光窗。
- bump 函数的邻域差可以顺便提供边缘线。
- 把大几何和表面细节分开，会让性能和结构都更稳定。

### 局限

- 几何本体始终是圆柱，墙面凸起主要是法线假象，不是真实轮廓。
- 隧道不会出现真实分叉、洞口或遮挡结构。
- 颜色和发光是艺术化叠加，不是物理材质。
- 代码说明很多但函数较密，学习时应先拆出“圆柱求交”和“Voronoi bump”两个最小实验。

### 二次复查记录

这个条目应放在“解析表面 + 程序材质”的隧道章节。它视觉上像复杂 3D 飞行隧道，但几何本体只是半径固定的圆柱层，命中距离由 `rad / length(rd.xy)` 直接得到。这个案例能纠正一个常见误解：隧道效果不一定要 SDF raymarch，很多旧派 tunnel 首先是参数化表面和贴图运动。

最值得教学的是圆柱 UV：`atan(p.y,p.x)` 给周向坐标，`p.z` 给前进方向。只要这组坐标稳定，Voronoi、noise、条纹、发光窗都可以贴到隧道墙上。复杂感主要来自表面函数和 bump，而不是空间中真的有凸起几何。

`doBumpMap` 里的 edge 计算也很有价值。它比较 bump 函数中心与邻域采样，得到材质内部变化强的位置，再用它压暗边缘，形成漫画式凹槽。这个技巧可以和 NPR 轮廓、后处理边缘区分开：这里的边线来自“程序材质高度场的局部二阶变化”，不是物体外轮廓。

### 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下可用，但教学书里应额外标注为“解析圆柱隧道 + 程序材质”，因为主体几何并不是完整 SDF raymarch。
- 技术可信度：现有分析准确抓住圆柱求交、圆柱 UV、Voronoi bump、edge 检测和假发光。需要把“墙面凸起主要是 bump/normal 假象”讲清，避免把它误解成真实蜂巢几何。
- 学习价值：适合作为旧派 tunnel effect 的现代化案例。它能帮助读者理解：强纵深感可以由解析表面、稳定参数化坐标、程序纹理和相机前进共同构成。
- 对照关系：可和 raymarched 隧道、Voronoi 地形、Truchet/蜂巢图案并排讲。它的独特位置是把复杂感集中在圆柱表面函数，而不是在 3D 空间里堆 primitive。
