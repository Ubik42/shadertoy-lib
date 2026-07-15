# 2.6 Truchet、六边形与结构化格网

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

用格元语义坐标、局部朝向和连通协议构造重复结构。

## 学习定位

### 要掌握的概念

- Truchet、六边形与结构化格网
- 用格元语义坐标、局部朝向和连通协议构造重复结构。

### 练习目标

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 已深读，已有二次复查记录（reviewed_visual_and_code_uv_truchet_tiles_restricted） | 一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。 | [doc](../../../01-深读源文档/逐篇分析/NddGzH-UV_Mapping_Truchet_Tiles.md) |
| #826 Hexagons - distance / 二维六边形距离函数演示 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 | [doc](../../../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md) |
| #810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。 | [doc](../../../01-深读源文档/逐篇分析/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md) |
| #313 Favela / “六边形网格里的等距城市生成器” | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_musicstream_unused） | Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 mu… | [doc](../../../01-深读源文档/逐篇分析/ldGcDh-Favela.md) |
| #922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成… | [doc](../../../01-深读源文档/逐篇分析/XsffWj-Simplex_Truchet_Tubing.md) |
| #90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。 | [doc](../../../01-深读源文档/逐篇分析/4l2cD3-Dual_3D_Truchet_Tiles.md) |
| #108 Weaved 3D Truchet / 三维交织 Truchet 管线 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input） | 三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复… | [doc](../../../01-深读源文档/逐篇分析/4lSBzm-Weaved_3D_Truchet.md) |
| #351 Maze Lattice / 迷宫 lattice 的表面化版本 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。 | [doc](../../../01-深读源文档/逐篇分析/llGGzh-Maze_Lattice.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：8 个。先读 #826 Hexagons - distance / 二维六边形距离函数演示、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- SDF 表面查询与光线步进：8 个。先读 #309 Truchet Tentacles / 3D Truchet 管道场景、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- DDA、体素与离散网格遍历：1 个。先读 #810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。
- 屏幕空间过滤与后处理：1 个。先读 #155 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。
- 网格、Voronoi 与重复图案：1 个。先读 #213 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader，比较 cell id、下一边界距离、步进方向、局部物体生成和连续距离场混合时的安全步长。

本章学习目标：用格元语义坐标、局部朝向和连通协议构造重复结构。

## 本章技术分布

- Shader 数量：19
- 难度范围：2-4
- 角色结构：核心 14，进阶 3，参考 1，教程 1
- 预览能力：完整可预览 19
- 整理质量：初次深读 19，二次复查 19，二次审计候选 11

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 平铺、极坐标、对称与重复图案 | 10 |
| 线段、Bezier、曲线距离与描边 | 3 |
| Sphere Tracing、命中条件与法线估计 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 2 |
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| Value、Gradient、Perlin 与 Simplex Noise | 2 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 规则网格 DDA、体素与单元内求交 | 1 |
| 厚度、背光与次表面散射近似 | 1 |
| 环境遮蔽、接触探针与步进派生轮廓 | 1 |
| 镜面反射、环境贴图与二次射线 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（8）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 平铺、极坐标、对称与重复图案、二维 SDF 基元、布尔组合与轮廓、线段、Bezier、曲线距离与描边。 本章目标仍然是：用格元语义坐标、局部朝向和连通协议构造重复结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #826 Hexagons - distance / 二维六边形距离函数演示 | 2 | 教程 | 六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中… |
| #40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader | 2 | 核心 | log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。；六边形网格可用两套错位矩形网格比较最近中心实现。；tile id hash 是生成 Truchet 变化的… |
| #642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader | 3 | 核心 | 六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增… |
| #364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader | 3 | 核心 | getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可… |
| #181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的... | 3 | 核心 | 2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚… |
| #172 Quadtree Truchet / 多尺度 quadtree Truchet 图案 shader | 4 | 核心 | 多尺度 Truchet 可以用 quadtree 递归思想实现，不必依赖外部图案贴图。；有重叠 tile 时要检查邻居 cell，否则跨边界弧线会被截断。；父层占用检测是多尺度铺… |

### SDF 表面查询与光线步进（8）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 平铺、极坐标、对称与重复图案、Sphere Tracing、命中条件与法线估计、材质载荷、对象装配与复杂 Map 查询。 本章目标仍然是：用格元语义坐标、局部朝向和连通协议构造重复结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #309 Truchet Tentacles / 3D Truchet 管道场景 | 4 | 核心 | 2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结… |
| #718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader | 3 | 核心 | 复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接… |
| #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra... | 4 | 进阶 | 对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch … |
| #351 Maze Lattice / 迷宫 lattice 的表面化版本 | 4 | 核心 | 重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/… |
| #922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader | 4 | 核心 | Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。；对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连… |
| #90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫 | 4 | 进阶 | 3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离… |

## 案例详解

### #636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

- 原站：https://www.shadertoy.com/view/NddGzH
- 深读：[doc](../../../01-深读源文档/逐篇分析/NddGzH-UV_Mapping_Truchet_Tiles.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_uv_truchet_tiles_restricted）
- 技术标签：Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个重点研究 Truchet 管段 UV mapping 的 raymarch shader。它先用重复 torus 生成曲面，再在命中点局部求最近 arc，推导出管截面角和弧线方向角，把二维图案稳定贴到曲面上。

**做法拆解**

### 当前代码阅读 单 Image pass。drep() 对空间做三维重复，truchet() 用两个 torus SDF 组成一块 Truchet 管段，map() 在两个互相旋转的 repeated domain 中选最近的管段，并把命中的局部坐标 hit、tile id sid、checker 和方向 sdir 存到全局变量。 render() 做最多 150 步 raymarch。命中后，关键不是普通着色，而是从命中的局部 Truchet arc 反推出 UV：先比较 hp-hlf 和 hp+hlf 找最近 arc center，再用 atan(g3.y,g3.x) 得到管截面角，用 atan(hp.z, length(g3.yx)-hlf) 得到沿 Truchet 弧线的角，组成 uv = vec2(angle, gz)。然后在这个 UV 上生成小圆、齿轮、棋盘、旋转图案和 hue 颜色。 主函数支持鼠标旋转视角，默认镜头固定。它做两次 bounce：第一次命中会更新 ref 和 FC，第二次用于反射/雾化混合，最终 gamma 校正输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - 将该条纳入“procedural UV mapping on SDF surfaces”学习路径。 - 可补图说明 nearest arc、tube angle、arc angle 三步如何组成 UV…

**独特亮点**

对 Truchet arc 做贴图时，必须先确定最近的 arc center，否则 UV 会跳变。；atan() 可把管截面角和沿弧方向都转成连续 UV 轴。；raymarch 命中时保存全局局部坐标/方向/id，是复杂材质计算的实用技巧。；两次反射 bounce 加上 fog，可以让抽象图案结构有更强空间深度。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#351 Maze Lattice / 迷宫 lattice 的表面化版本、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

**边界与注意**

- CC BY-NC-SA 3.0 授权限制，复用时要保留署名、非商业和相同方式共享要求。
- 源码大量依赖全局变量承载命中状态，可读性不如显式结构体。
- ^^ 写法依赖 GLSL 布尔异或语义，本地编译链需要确认兼容。

### #826 Hexagons - distance / 二维六边形距离函数演示

- 原站：https://www.shadertoy.com/view/Xd2GR3
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xd2GR3-Hexagons_-_distance.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：2 / 教程，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。

**做法拆解**

### 当前代码阅读 单 Image pass。hexagon 是重点：它先把 2D 坐标变换到倾斜的六边形格坐标 q，通过 floor/fract 得到格子 id 和局部坐标。v = mod(pi.x + pi.y, 3.0) 用于处理三类错位单元，ca/cb/ma 决定当前点属于哪种六边形区域。 函数返回四个量：2D cell id、到边界的距离、到中心的距离。主图用它先画一层灰色蜂窝，再用 noise 生成红色区域遮罩；同一 distance 值还驱动格子内部的同心线和阴影层。 ### 教学拆解建议 - 教学书中标注 restricted，保留机制解释，不派生源码模板。 - 可和 Full Spectrum Cyber、Hexagonal Maze Flow、Digital Brain 对照，整理 hex/Voronoi/grid 三类程序网络。 - 前端标签建议增加 restricted、hex-grid-distance、cell-id-coordinate。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统。难度 2，定位：教程样本。 学习说明： 一个二维六边形距离函数演示。它把屏幕坐标映射到斜六边形网格，一次返回 cell id、边界距离和中心距离，再用这些距离画出蜂窝边、同心纹和噪声驱动的红色区域。 学习要点： - 六边形网格最好同时输出 cell id、局部 uv、边界距离和中心距离，后续颜色、噪声、动画、hover 都会更方便。 - mod(p…

**独特亮点**

六边形网格最好同时输出 cell id 和局部距离，后续颜色、噪声、动画都会更方便。；mod(pi.x + pi.y, 3) 可处理六边形格的三种错位分类。；距离到边界和距离到中心可以分别控制外轮廓与内部装饰线。；先画灰层再用噪声图层覆盖，是做六边形地图热区的简单方法。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...

**边界与注意**

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 代码是“dirty maths”风格，偏数学技巧展示，不是完整 UI 组件。
- 只做二维图案，没有交互选格、寻路或语义数据绑定。

### #810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader

- 原站：https://www.shadertoy.com/view/WtSfWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtSfWK-Hexagonal_Grid_Traversal_-_3D.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：规则网格 DDA、体素与单元内求交、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。

**做法拆解**

### 当前代码阅读 这个 shader 的核心不是“画六边形”，而是 3D 六边形网格的高效遍历。hexagonID 和 hexagonCenFromID 在整数坐标里定位当前 hex cell，map 给每个 cell 一个随时间变化的高度。castRay 从射线起点所在 hex cell 开始，预先计算三组侧面法线和顶部方向的交点参数，然后每次只检查当前六棱柱；如果没命中，就根据最近的出口面把 cell ID 移到下一个六边形。 这样每个格子只访问一次，而且顺序正确，比在整个空间做普通 raymarch 稳定。着色阶段还有 calcOcclusion：它用周围面片对当前点的 solid angle 贡献近似解析 AO，castShadowRay 用同样思路做简化阴影。最终材质只是在这个遍历算法上附加木纹、随机色块、镜面和雾化。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：相机射线与解析几何求交、2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。 学习说明： 一个展示 3D 六边形网格 ray traversal 的 shader。它把场景看成高度不同的六棱柱阵列，射线按出口面逐格穿过 hex cell，并用解析环境遮蔽给柱体接缝和高度差增加立体感。 学习要点： - 这篇核心是规则六棱柱阵列的解析 traversal，不是 SDF 画 hex 图案。 - hexagonID 把当前位置映射到整数 hex cell，hexagonCenFromID 再反查 cell 中心，形成可遍历的离散坐标…

**独特亮点**

六边形网格可在整数 ID 空间中遍历，避免固定步长 raymarch。；对规则棱柱，直接求入口/出口面比 SDF marching 更快。；相邻格子的顶面和侧面可用于解析 AO，移动端也能保持稳定。；材质随机色块可以由 cell ID hash 派生，不需要额外纹理表。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#309 Truchet Tentacles / 3D Truchet 管道场景

**边界与注意**

- 源码头部明确禁止托管、再分发、商业/非商业项目使用和 AI 训练；这里只能作为本地理解资料，后续训练或发布必须排除。
- 算法服务规则六边形柱网，不适用于任意网格。
- 高度函数是示范用程序波形，不是外部地形数据。

### #313 Favela / “六边形网格里的等距城市生成器”

- 原站：https://www.shadertoy.com/view/ldGcDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldGcDh-Favela.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_musicstream_unused）
- 技术标签：Hash、伪随机与采样序列、平铺、极坐标、对称与重复图案
- Pass/Input：pass common 1，image 1；input musicstream 1；预览 完整可预览

**为什么读它**

Favela 是一个“六边形网格里的等距城市生成器”。它没有真实 3D 几何，而是用 hex cell 的局部坐标和大量 2D 距离函数画出房屋三面、窗户、屋顶设施和树，再用 hash/noise 让每个格子略有不同。JSON 里的 musicstream 不是当前画面的实际依赖。

**做法拆解**

### 当前代码阅读 代码结构为 Common + Image，复杂度为 medium/high。Common 提供 hash、value noise、fBm 和调色函数；Image 负责六边形坐标、tile 分类、窗户/门/树/水箱绘制、面片阴影和日夜后处理。 主要技术归类为：hexagonal tiling、isometric 2D drawing、procedural city generation、hash-based tile variation、distance-field shapes、fBm wall texture、day-night palette/light transition。 - GLSL 行数：508 - GLSL 字节数：17754 - 主要函数名：dfDiamond, fbm, getHex, hash, hash2, hex, mainImage, noise, palette, rect, rem, stripes - bufferReads: 0 - textureSamples: 0 - loops: 0 - noiseMentions: 20 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 1 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:musicstream https://sound…

**独特亮点**

六边形最近中心坐标 getHex 很适合做等距 tile world，每个 cell id 可直接作为随机种子。；用 pol.x 把一个六边形局部空间分成三个等距面，可以在纯 2D 中画出立体小方块。；条纹函数相交能快速生成窗户阵列，再用偏移 mask 做内缩和 bevel。；局部 hash 控制 tile 类型，能在没有数据结构的情况下生成复杂城市分布。；day/night 不必重算几何，只需在最终颜色层混合并对窗户 mask 加亮。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#474 Geomechanical / 工程化的距离场六边形柱阵、#108 Weaved 3D Truchet / 三维交织 Truchet 管线 shader

**边界与注意**

- 源码头部声明 CC BY-NC-SA 3.0，复用需署名、非商用和同方式共享。
- JSON 中的 musicstream 缺失不会影响当前源码画面，但会让能力矩阵标记为 资源缺口；后续可考虑在预览能力中识别“声明输入但未采样”的情况。
- 几何完全是 2D 绘制，无法自由旋转相机或导出真实模型。

### #922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader

- 原站：https://www.shadertoy.com/view/XsffWj
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsffWj-Simplex_Truchet_Tubing.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、Soft Shadow 与方向可见度步进、Value、Gradient、Perlin 与 Simplex Noise、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是 3D simplex/tetrahedral Truchet pattern。作者注释解释得很清楚：把空间拆成 packed tetrahedrons，每个四面体有四个面，取两对面中心，用管道连接，类似立方体 Truchet tile 换成四面体版本。 simplexTruchet(p) 先用 simplex noise 常见的 skew/unskew 方式把 cubic grid 分解成四面体。i1/i2 判断点落在哪个 tetrahedron，并生成四个顶点 p0..p3。每个 tetrahedron 用 hash31 得到随机值，按三种排列重排顶点，相当于随机旋转 tile。 每个 tile 生成两段 torus 管。对于一对顶点 t0,t1，代码取边中点作为 torus center，用 basis(normalize(t0-t1)) 构造局部正交基，把点变换到 torus 坐标，再调用 tor(q, rad, rad2)。tor 除了基础环面距离，还在环上按角度重复 6 个 hex bolt，并返回 torus 与 bolt 两个距离，objID 用于后续分材质。 map 对管道整体应用随 z 变化的 path(p.z) 扰动，让相机沿弯曲隧道前进。trace 做 96 步 raymarch；getNormal 同时估计法线和 edge 强度；bumpMap 用 triplanar texture 做微表面扰动。doColor 组合 soft shadow、AO、diffuse、specular、fresnel、fake environment ma…

**独特亮点**

Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。；对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连接。；距离函数返回主物体和小配件的分离距离，方便保留 object id 做材质。；edge/curvature 估计可直接用于金属边缘压暗，增强管道细节。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#108 Weaved 3D Truchet / 三维交织 Truchet 管线 shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#313 Favela / “六边形网格里的等距城市生成器”、#351 Maze Lattice / 迷宫 lattice 的表面化版本

**边界与注意**

- 四面体几何推导较专门，直接改 tile 连接关系需要重新验证。
- 大量 texture、shadow、AO 和 bump 采样让单 pass 成本偏高。
- 作者注释提到动画版本存在边界问题，当前版本主要是飞行相机。

### #90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫

- 原站：https://www.shadertoy.com/view/4l2cD3
- 深读：[doc](../../../01-深读源文档/逐篇分析/4l2cD3-Dual_3D_Truchet_Tiles.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边形管体、内发光管、装饰 band、假焦散、雾和 glow 做出机械隧道质感。

**做法拆解**

### 当前代码阅读 这个 shader 的核心是 3D Truchet tile。map 先把空间切成单位立方体，然后用每个 cell 的随机值对局部坐标做轴向重排，使每块 tile 的朝向随机。它不只使用经典的“三个四分之一圆环连接六个面”的 Truchet 块，还混入了另一种“两个圆环加一根直管”的块，所以管线既有弯折也有直穿。 性能上的关键是先用 torTubeTest/straightTubeTest 找最近的主 tube，再只对最近 tube 调用带装饰的 torTube 或 straightTube。这样不用每次都计算所有管道外壳、内管、护套和孔洞。命中后再根据 vObjID 判断主外壳、内发光管还是彩色 band，使用三平面纹理、阴影、AO、边缘项、假 caustic 和全局 glow 做材质。 ### 教学拆解建议 - 标签建议：3D Truchet 进阶、双拓扑 tile、decorated tube、距离筛选优化、对象 ID、glow、假焦散。 - 教学中应画出粗筛选与细装饰两阶段，否则很难理解性能取舍。 - 可与 Truchet Tentacles 配对成“最小实现 -> 工业级装饰实现”的学习路径。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。 学习说明： 一个高密度 3D Truchet 管道迷宫。它把空间切成随机旋转的立方体 tile，并混合两种连接块来生成看似无穷延伸的科幻管线，再用八边…

**独特亮点**

3D Truchet 可以通过随机轴重排快速获得方向变化，不需要存储实际网格。；复杂装饰 tube 先做粗距离筛选，再只细算最近分支，是高密度 SDF 场景的重要优化。；同一距离场可同时返回多个对象距离，用外部排序获得材质 ID。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#309 Truchet Tentacles / 3D Truchet 管道场景、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader

**边界与注意**

- 视觉强依赖作者调好的 tube 装饰和相机路径，直接改参数容易变成噪乱管线。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #108 Weaved 3D Truchet / 三维交织 Truchet 管线 shader

- 原站：https://www.shadertoy.com/view/4lSBzm
- 深读：[doc](../../../01-深读源文档/逐篇分析/4lSBzm-Weaved_3D_Truchet.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：平铺、极坐标、对称与重复图案、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

三维交织 Truchet 管线 shader。它用六边形 cell 坐标和随机弧线组合生成一组互相穿插的管状路径，再用 raymarch 渲染主体、tri-planar 纹理和程序 bump 强化表面细节，适合作为“二维图案立体化”和“复杂表面细节移出距离场主循环”的参考。

**做法拆解**

### 当前代码阅读 这是 single image pass，输入 1 张纹理。主 pass 通过 Truchet() 在六边形格子中生成三条交织弧线及其高度关系，m() / m2() 把交织图案转成距离场，mainImage() 负责 raymarch、法线、光照、雾化和后处理。 关键路径： - getHex() 取得六边形格子的局部坐标和 cell id，后续所有随机旋转、弧线选择和高度变化都以它为基础。 - sTruchet()、polDist()、torDist() 和 Truchet() 组合出六边形内三段弧线，并用 hash 控制每格的转向、层级和遮挡。 - m() 是 raymarch 用的距离函数，返回地面与 Truchet 管线的最小距离；m2() 保留更多表面图案信息，用于 bump。 - bumpFunc() / doBumpMap() 把原本昂贵的表面 Truchet 细节移出 raymarch loop，用梯度采样做 bump normal。 - tex3D() 对 iChannel0 做 tri-planar 纹理投影，用法线权重混合三个轴向采样，避免普通 UV 展开。 - shad()、cAO()、eMap()、rotHue() 提供软阴影、环境遮蔽、假环境反射和色相变化。 这个 shader 的工程价值在于把“2D 程序 pattern -> 3D 距离场主体 -> 表面 bump 细节”拆开处理，既保留复杂图案，又避免把全部装饰逻辑放进主 raymarch 循环。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|…

**独特亮点**

先用 2D cell pattern 生成稳定拓扑，再把 pattern 作为 3D SDF 的横截面或高度控制。；对昂贵装饰细节采用 bump mapping，不把所有微结构都塞进 raymarch distance function。；用 tri-planar projection 给无 UV 的 SDF 物体贴材质，法线权重可以自然隐藏接缝。；为 raymarch 物体保存 objID 或类似全局命中类型，便于地面、主体、边缘和材质走不同 shading 分支。；Shane 类 shader 常把注释写成小教程，适合人类学习时顺着函数层级读。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#313 Favela / “六边形网格里的等距城市生成器”、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 依赖一张外部纹理，本地已镜像并能正常预览，但移植时需要替换为等价纹理或改成全程序材质。
- 代码体量较大，包含多套可切换实现和历史注释；复用时建议先抽出 getHex() + Truchet() + m() 的最小闭环。
- 当前截图只验证了静态视觉，未做长时间性能统计。

### #351 Maze Lattice / 迷宫 lattice 的表面化版本

- 原站：https://www.shadertoy.com/view/llGGzh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llGGzh-Maze_Lattice.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个迷宫 lattice 的表面化版本。它用极简随机方管 distance field 生成三维迷宫，再用边缘检测、hex Truchet 贴面、bump 和反射把结构包装成复杂纹理空间。

**做法拆解**

### 当前代码阅读 单 Image pass。map 来自 Fizzer 的 maze-like lattice 思路：空间按 cube 分块，使用最近 cube face 推导对应 octahedron 的唯一 ID，再把这个 ID hash 成随机数，决定每个 cell 中方形管道沿 x/y/z 哪个方向摆放。距离函数只需 max(p.x,p.y)-.2 一类表达式，就能得到无限迷宫格结构。 trace 做 72 步 raymarch，refTrace 用更少步数给反射使用。normal 同时做边缘检测：先用较大 epsilon 在六个方向测 distance 与中心 distance 的二阶差异，得到 sharp edge；再计算曲率，把内凹边去掉；最后用较小 epsilon 重新求精确法线。 表面纹理由 hexTruchet 生成。texFaces 根据主法线轴选择 2D 投影面，把 hex Truchet、2D noise 和蓝红配色贴到平面；texEdges 给边缘使用更亮更硬的材质。bumpMap 和 bumpMap2 分别给面和边做函数式 bump。主函数再叠加软阴影、AO、镜面、一次低成本反射、雾化背景和 vignette。 ### 教学拆解建议 - 标签建议：maze lattice、cell hash、axis-aligned tube、edge detection、hex Truchet、procedural bump、cheap reflection。 - 手册中建议拆成“拓扑生成”和“表面包装”两张图。 - 可对比纯 SDF 结构条目，说明同样的几何复杂度如何被材质层次放大。 ### …

**独特亮点**

重复 cell 的随机朝向可以只由 cell ID hash 决定，不需要存储拓扑。；法线采样时顺便算二阶差异，是 shader 中做几何边缘描边的实用方法。；对 cuboid/管状结构，用主法线轴选择 2D 投影面可以稳定贴程序纹理。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#474 Geomechanical / 工程化的距离场六边形柱阵

**边界与注意**

- 边缘检测和 bump 都要额外 distance/function tap，成本不低。
- 反射是短步近似，主要增加质感，不是严格几何可见性。

### #474 Geomechanical / 工程化的距离场六边形柱阵

- 原站：https://www.shadertoy.com/view/MdcXzn
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdcXzn-Geomechanical.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：GGX 微表面、PBR 与环境光照、Sphere Tracing、命中条件与法线估计、平铺、极坐标、对称与重复图案、光学界面、折射、Fresnel 与全反射、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期，生成密集的 geomechanical 地表。

**做法拆解**

### 当前代码阅读 单 Image pass，但工程化程度很高，713 行。DF_RoundedHex 定义圆角六棱柱距离场，TRACE_zprime/TRACE_main 组织场景，RAYMARCH_isosurface 负责等值面求交，RAYMARCH_DFAO 和 RAYMARCH_DFSS 分别做距离场 AO 与软阴影。 着色使用完整的 PBR 风格函数：PBR_Fresnel_Schlick_Dielectric、PBR_ABL_Equation、MAT_Plastic 组合出塑料材质，MAT_addFog 添加大气深度，POST_ProcessFX 做后期。ANIM_main 负责把时间驱动的参数写入全局动画状态。 ### 教学拆解建议 - 标签建议：复杂 SDF 工程、六边形重复、圆角棱柱、DFAO、距离场软阴影、PBR 近似、Catmull-Rom 相机。 - 手册中应把它作为“单 pass 工程化组织”示例，重点讲模块边界和调试枚举。 - 可补一个结构图，把 DF_composition -> TRACE_geometry -> MAT_apply -> POST_ProcessFX 串起来。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：参考样本。 学习说明： 一个工程化的距离场六边形柱阵。它以圆角 hex prism 为基础 primitive，组合 raymarch、DFAO/DFSS、塑料 PBR 和雾化后期…

**独特亮点**

把 camera、trace、material、postprocess 分层，是复杂单 pass shader 可维护的关键。；圆角六边形柱体适合构造蜂窝、机械地貌和 sci-fi 地板。；DFAO/DFSS 可以在没有 shadow map 的 SDF 场景中提供扎实接触阴影。；PBR 函数即使用简化灯光，也能让程序几何避免“纯 demo 灰模”。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#636 UV Mapping Truchet Tiles / 重点研究 Truchet 管段 UV mapping 的 ra...、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader

**边界与注意**

- 单文件全局状态较多，抽出到引擎项目时需要重新梳理数据流。
- 70 步级别 raymarch 加 AO/阴影采样，成本明显高于普通几何 demo。
- 权利标记含 creative commons/commercial restriction，训练或再分发要单独过滤。

### #155 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...

- 原站：https://www.shadertoy.com/view/4ssBWS
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ssBWS-tripney_spears.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3_media）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿
- Pass/Input：pass buffer 2，image 1；input buffer 3，cubemap 1，texture 1，video 1；预览 完整可预览

**为什么读它**

tripney spears 是“视频亮度高度图 + 程序版画纹理”的样本。它的算法价值在于把动态视频帧先平滑、再量化、再用 Truchet/halftone 距离场和伪 AO 重绘；具体人像素材和作品名则应作为权利敏感内容处理。

**做法拆解**

### 当前代码阅读 代码结构为 Video -> Buffer A 横向模糊 -> Buffer B 纵向模糊 -> Image 风格化重绘，复杂度为 medium。Image 同时使用随机纹理、cubemap reflection、两个 buffer 结果，把视频亮度量化成层级，再叠加三角 Truchet 线、伪 AO、轮廓线和反射。 主要技术归类为：video-driven stylization、separable blur、brightness quantization、Truchet/halftone pattern、screen-space AO approximation、normal-from-quantized-gradient、cubemap reflection、outline enhancement。 - GLSL 行数：342 - GLSL 字节数：10015 - 主要函数名：TC, dist, gauss, getCol, getRand, getRandN, getReflection, getTri, getVal, htPattern, mainImage, quantize, sFloor, squantize, tr, tr_i - bufferReads: 0 - textureSamples: 7 - loops: 3 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 6 - derivativeMentions: 3 Pass 结构如下： | Pass | Type…

**独特亮点**

对视频输入先做 separable blur，可显著降低边缘噪声，让后续量化和法线估计更稳定。；亮度量化不仅能做 posterize，还能当作高度层，继续派生 AO、轮廓和法线。；fwidth 参与的平滑 floor/quantize 能保留层级感，同时避免法线断裂。；用程序 Truchet/halftone 填充量化层，可把照片/视频转换成可控的线稿版画风格。；cubemap 反射可以低成本制造金属/浮雕观感，但不必改变核心图案算法。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#309 Truchet Tentacles / 3D Truchet 管道场景、#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#313 Favela / “六边形网格里的等距城市生成器”、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

**边界与注意**

- 依赖本地 video、随机纹理和 cubemap；缺任一项都会让画面与原作差异明显。
- 权利上不宜复用具体视频肖像素材；推荐只复用“视频亮度 -> 量化层 -> 程序图案重绘”的流程。
- CC BY-NC-SA 3.0 要求署名、非商用和相同方式共享。

### #172 Quadtree Truchet / 多尺度 quadtree Truchet 图案 shader

- 原站：https://www.shadertoy.com/view/4t3BW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4t3BW4-Quadtree_Truchet.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_quadtree_truchet_multiscale_deep）
- 技术标签：Quadtree、Octree 与层次格网查询、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个多尺度 quadtree Truchet 图案 shader。它在三层 quadtree 尺度上随机选择 tile，优先铺大 tile，再在剩余区域铺小 tile；每个 tile 用 2D 距离场构造圆弧、顶点圆和可选线段，并通过正负距离场组合形成连续的编织通道。最终着色用 smoothstep、距离条纹和色彩渐变表现黑底上的黄绿青蓝多尺度纹样，鼠标可显示底层 quadtree grid。 在学习地图里，它是程序纹样章节的重点案例：它说明复杂装饰图案不一定来自噪声，而可以来自“层级网格 + tile 语法 + 距离场组合”。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，但注释很完整。作者明确说明它是 multiscale、multitile、overlapped、weaved Truchet pattern。核心思路是：先在大网格随机铺一部分 tile，剩下空间再细分成四份，在更小尺度继续随机铺 tile，重复三层。 hash22 为 cell id 生成两个随机值。rndTh[3] 每层有两个参数：.x 控制 Truchet 翻转阈值，.y 控制该尺度 tile 出现概率。三层概率分别约为 .35、.7、1，最后一层必须填满剩余空间。 主循环： 对应 quadtree 的三个尺度。dim 从 1 开始，每层乘 2，代表 tile 频率翻倍。每层内部还扫 3x3 邻域，这是因为 tile 会重叠到邻居 cell，只看当前 cell 会漏掉跨边界的弧线。 为了避免小 tile 覆盖已经被大 tile 占用的区域，代码会计算父层 cell 的随机值： 当父层 tile 已经渲染时，当前层跳过。这就是 quadtree 逻辑的核心：大 tile 优先，小 tile 填剩余空间。 每个 tile 生成两套距离场 d 和 d2。第一套是 Truchet 弧线或可选线段，第二套是顶点圆/背景色。局部坐标 p 会根据随机值交换 x/y、翻转 x，再构造弧线： 这类公式是 2D SDF 里的“圆环带”：length(...) - radius 生成圆，外面再 abs(...)-width 生成有厚度的线。不同角落的圆弧拼起来就是 Truchet tile。 默认路径不是简单把三层直接画出来，而是组合 d 和 d2，形成一条连续曲面： 这段比较…

**独特亮点**

多尺度 Truchet 可以用 quadtree 递归思想实现，不必依赖外部图案贴图。；有重叠 tile 时要检查邻居 cell，否则跨边界弧线会被截断。；父层占用检测是多尺度铺贴里避免覆盖冲突的关键。；Truchet 弧线本质上是圆环距离场，适合用 SDF 方式描边、填充和装饰。；鼠标调试显示底层网格，对这类层级算法非常有帮助。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#309 Truchet Tentacles / 3D Truchet 管道场景、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 源码未看到明确许可声明，论文/灵感来源也需要在复用时保留引用。
- 默认代码为了多种选项和重叠处理牺牲了可读性，学习时应先关掉宏和部分层级。
- 它是 2D 图案生成，不是 raymarching 或自然地形；草稿里的自然分类应忽略。

### #309 Truchet Tentacles / 3D Truchet 管道场景

- 原站：https://www.shadertoy.com/view/ldfGWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWn-Truchet_Tentacles.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的三向管线，并用随机翻转/交换让单元格连续变化；raymarch 命中后叠加 AO、视线高光、空间渐变色和 cubemap 反射，形成闪亮的触手迷宫。

**做法拆解**

### 当前代码阅读 这是单 Image pass SDF raymarch，并带 VR 入口。truchetarc 在单元格里定义一个超椭圆截面的四分之一圆弧管，truchetcell 把三个方向的弧组合成一个 3D Truchet cell。distfunc 对世界坐标取 fract/floor，用 cell id 的随机值在 8 种翻转/交换方式中选择一种，使相邻格子中管道方向随机变化。 raymarch 最多 64 步，命中后用有限差分 gradient 算 normal。AO 近似来自迭代步数，正对视线的高光来自 pow(dot(normal,-ray_dir),2)，管体颜色由 cos(ray_pos/2) 给出空间渐变，再用 cubemap 对反射方向采样，叠加少量环境光。相机沿着正弦路径穿过这个 3D tiling。 ### 教学拆解建议 - 标签建议：3D Truchet、superquadric 管道、随机 cell 朝向、cubemap 反射、VR 入口、轻量 SDF。 - 教学中应把它和复杂装饰版 Truchet 区分，作为最小可理解版本。 - 可加入练习：替换 8 种朝向或调整 SuperQuadPower 观察管道截面变化。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：2D 形状函数、mask 与抗锯齿、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个 3D Truchet 管道场景。shader 把二维 Truchet 弧推广到立方体单元中的…

**独特亮点**

2D Truchet 的核心是“单元内连接规则”，推广到 3D 时可以让三组弧在 xyz 方向互换。；用 8 种坐标翻转/交换选择随机 cell orientation，是保持结构多样性的简单方法。；金属管线场景只需少量 cubemap 反射，就能明显增加材质感。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#155 tripney spears / tripney spears 是“视频亮度高度图 + 程序版画...、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#810 Hexagonal Grid Traversal - 3D / 展示 3D 六边形网格 ray traversal 的 shader

**边界与注意**

- 依赖 cubemap 资源；未见明确授权条款，先作为个人理解和技术索引资料保留。
- SDF cell 随机连接并不保证从所有视角都没有视觉穿插。

### #364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

- 原站：https://www.shadertoy.com/view/llSyDh
- 深读：[doc](../../../01-深读源文档/逐篇分析/llSyDh-Hexagonal_Maze_Flow.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。

**做法拆解**

### 当前代码阅读 hex 是基础六边形等值函数，getHex 返回当前点在最近 hex cell 的局部坐标和唯一 cell ID。dots 生成背景点阵，dfPol 定义圆弧距离，df 则把点阵/纹理应用到 Truchet 弧线上。 主函数先把屏幕坐标缩放并随时间平移，取出 hex cell 后用 cell ID hash 决定是否翻转局部坐标。每个六边形里比较三条候选弧 da/db/dc 的距离，选择最近的一条作为 Truchet 路径；随后用 dBord、arcBord 和多层距离阈值生成管道边框、迷宫墙、点阵和伪光照。流动感来自沿弧的 polar coordinate 动画。 ### 教学拆解建议 - 教学书中和 Hexagons - distance 形成“hex coordinate -> hex Truchet”的递进。 - 可补“arc distance + polar angle 作为流动 UV”的解释图。 - 前端标签建议增加 hex-truchet、flowing-pattern、pseudo-3d-layering。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：空间重复、镜像、折叠与分形距离估计、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个六边形 Truchet 迷宫 shader。它在每个 hex cell 中选择三条候选弧之一，按随机翻转拼成连续迷宫路径，再用点阵、描边、距离场阴影和沿弧动画，把二维图案渲染成伪 3D 的流动机械纹样。 学习要点： - getHex 同时…

**独特亮点**

getHex 同时返回局部坐标和 cell ID，是做六边形图案的基础工具。；Truchet 图案可以通过比较多条候选弧距离来决定当前像素属于哪条路径。；对距离场做多个阈值层，可以一次得到填充、描边、阴影和浮雕边。；沿弧的 polar angle 可作为纹理/流动动画坐标。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...、#313 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 它是二维伪 3D，没有真实深度或可绕行几何。
- 图案规则性强，作为自然纹理使用会显得过于装饰化。
- 迷宫连通性来自局部随机翻转，不是解谜意义上的路径规划。

### #642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader

- 原站：https://www.shadertoy.com/view/NlK3Wt
- 深读：[doc](../../../01-深读源文档/逐篇分析/NlK3Wt-Cyberspace_data_warehouse.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、Shaping、阈值、Mask 与图层混合、二维 SDF 基元、布尔组合与轮廓
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 hex grid 到等距 cube 的赛博数据仓库 shader。它把每个六边形 cell 拆成方块顶面和侧面，在格子上生成开合孔洞、升降发光球和闪烁数据像素，形成无限滚动的蓝色数据空间。

**做法拆解**

### 当前代码阅读 单 Image pass，核心是把 2D hex grid 变成等距立方体。getHex 来自 Shane 的极简六边形网格工具，返回当前 hex cell 和局部坐标。HexToSqr 再把 hex 局部坐标划分成 cube top/right/left 三个面，使一个六边形 tile 看起来像等距立方体。 sphere(hx, st, sm, R) 给每个 cell 生成数据球和孔洞动画。局部时间 T 用 cell hash 错开相位；孔洞直径先打开、保持、再关闭，发光球的 y 高度同步升起、停留、下沉。函数同时负责孔洞内壁、孔边亮线、球体高光和颜色过渡。 pixel(hh, sm, st, s, n, R, C) 在 cube 面上绘制 10x10 风格的数字块。每个像素块由局部 id 和 hash 决定是否亮起，颜色受面朝向影响，侧面还会混入球体反射。tile(uv, C) 组合当前 cell 和邻近几个 cell 的像素块，并在顶面或侧面放置球/反射。 主函数先做屏幕坐标归一化、缩放脉冲、径向畸变和随时间平移，再绘制 tile。因为所有内容都基于 cell id/hash，本质上是一张无限滚动的等距数据地面。 ### 教学拆解建议 - 标签建议：isometric tile、hex grid、cyberspace UI、cell hash animation、data pixels、fake cube。 - 手册中建议画出 hex local coord -> cube face -> sphere/pixel modules。 - 可和 Isometric City 对比：本条是 …

**独特亮点**

六边形 tile 可通过局部坐标划分伪装成等距 cube。；用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。；顶面物体与侧面反射共用同一球体函数，能低成本增加空间感。；数据块这类 UI 细节适合用小网格 id/hash 绘制，不需要纹理。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#172 Quadtree Truchet / 多尺度 quadtree Truchet 图案 shader、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 等距立体是 2D 构造，不是真实 3D camera 或 raymarch 场景。
- 视觉依赖蓝色发光调色，换主题需要重写 face lightness 和 ramp。
- 局部遮挡关系由绘制顺序近似，复杂物体叠加会受限制。

### #718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader

- 原站：https://www.shadertoy.com/view/ttVBzd
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttVBzd-Extruded_Truchet_Pattern.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sdf_truchet）
- 技术标签：厚度、背光与次表面散射近似、线段、Bezier、曲线距离与描边、材质载荷、对象装配与复杂 Map 查询、环境遮蔽、接触探针与步进派生轮廓、显式图层、插画构图与 NPR 合成
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

挤出式 Truchet SDF shader。它把 square-grid blobby Truchet 的 2D 距离场通过 opExtrusion 转成有厚度的 3D 结构，再用 raymarch、AO、软阴影、描边和分层配色渲染成插画式瓷砖图案。

**做法拆解**

### 当前代码阅读 这是 single image pass。核心是先定义 2D Truchet SDF，再用 extrusion 转成 3D SDF，最后用 raymarch、AO、soft shadow 和 toon-like coloring 渲染。 关键路径： - hash21() 根据格子坐标随机决定 tile 方向和偏移。 - dist(vec2 p) 和 tr(vec2 p) 生成 2D blobby Truchet 距离场：圆弧、圆点和边界都在这里组织。 - opExtrusion(sdf, pz, h, sf) 把 2D 距离场沿 z 方向挤出，并给侧边/顶面保留一定圆润过渡。 - m(vec3 p) 是场景 map：对网格坐标做旋转/偏移，计算挤出 Truchet、背板、圆形 beacon 等对象。 - 主循环里用 m(o+r*t) 做 sphere tracing，并累积一点 glow。 - 命中后 nr() 做法线，calcAO() 和 softShadow() 给厚度和接触阴影。 - 末端根据对象 id/距离场分层给蓝色地板、金色 face、白色边缘和黑描边上色。 这个样本适合学习“2D 图案如何挤出成可光照 3D 物体”：先保证 2D SDF 清晰，再用 extrusion 和对象 id 处理厚度、顶面、侧面和底面边缘。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | ### 教学拆解建议 - …

**独特亮点**

复杂 3D 装饰图案可以从 2D SDF 开始，先得到稳定局部距离，再统一挤出。；opExtrusion 是把 logo、花纹、tile、字形转成 3D relief 的常用桥接函数。；对象 id 或距离分层对 Truchet 很重要，否则顶面、侧边、地板和标记点会混在一起。；toon-like 描边可用距离场边缘和光照边界叠加实现，不必单独做后处理 pass。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#90 Dual 3D Truchet Tiles / 高密度 3D Truchet 管道迷宫、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader、#313 Favela / “六边形网格里的等距城市生成器”

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 它是特定 square-grid Truchet，不是通用 SVG/字体挤出器。
- 圆润厚度、描边和配色大量依赖 magic numbers，换图案后需要重新调。

### #213 Truchet + Kaleidoscope FTW / 把 Truchet tile 和万花筒折叠结合的装饰 shader

- 原站：https://www.shadertoy.com/view/7lKSWW
- 深读：[doc](../../../01-深读源文档/逐篇分析/7lKSWW-Truchet_Kaleidoscope_FTW.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、镜像、极坐标折叠与万花筒对称
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

**做法拆解**

### 当前代码阅读 核心函数是 smoothKaleidoscope、truchet_df、plane 和 color。smoothKaleidoscope 先把二维坐标转成极坐标，通过角度折叠和 modMirror1 形成平滑径向镜像；truchet_df 在网格单元中根据 hash 选择弧线、直线或连接方式，输出距离场。 plane 会为每一层设置随机旋转、重复尺度和 kaleidoscope 参数，再计算 Truchet 距离。color 从远到近混合多层平面，并用距离场控制黑白线条、灰度填充和透明度。最终画面不是单层 tile，而是多个被折叠的 Truchet 图案叠加。 ### 教学拆解建议 - 教学书中和 Triangle Grid Contouring、Hexagonal Maze Flow 组成 2D tiling/contour/Truchet 专题。 - 可补“Truchet tile -> kaleidoscope -> layered planes”的流程图。 - 前端标签建议增加 truchet、kaleidoscope、layered-pattern、license-mixed-helper。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平…

**独特亮点**

Truchet tile 适合生成“局部随机但整体连续”的路径图案。；kaleidoscope 折叠可以把普通二维图案转换成强中心构图。；多层平面混合比单层图案更有深度和复杂度。；距离场线条可同时控制描边、填充和透明边缘。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#313 Favela / “六边形网格里的等距城市生成器”、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader

**边界与注意**

- 源码声明主作品为 CC0，但包含若干来自其他作者的辅助函数并带有各自许可注释；复用时需要分别检查。
- 图案偏抽象装饰，不对应真实物体。
- 黑白灰风格很统一，若要做彩色版本需要重新设计层间配色。

### #40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader

- 原站：https://www.shadertoy.com/view/4cVfWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4cVfWG-Hexagon_X5.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_truchet_log_polar_deep）
- 技术标签：平铺、极坐标、对称与重复图案、线段、Bezier、曲线距离与描边
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 log-polar 六边形 Truchet 图案 shader。它先把屏幕坐标映射到对数极坐标，让普通平铺图案向中心形成螺旋递归；再用双网格最近中心法构造六边形 tile，基于 tile id 随机旋转和选择不同线段/圆弧图案；最后用统一的距离绘制函数加描边、高光、木纹底板和 gamma，形成装饰盘式的复杂图案。 在学习地图里，它是 2D pattern 的进阶案例：局部 tile 规则不复杂，但经过极坐标变换后，整体会呈现远超单个 tile 的复杂度。

**做法拆解**

### 当前代码阅读 第一步是坐标变换。屏幕坐标先归一化，然后转成 log-polar： log(length) 把径向距离变成线性坐标，越靠中心重复越密；atan 把角度变成另一维。时间推动 uv，让图案缓慢旋转/滑动。鼠标偏移直接加到极坐标空间里，可以平移图案的相位。 六边形网格在 hexgrid(vec2 uv) 中完成。它同时测试两套错位矩形网格，选择离当前点更近的中心： 返回值 H.xy 是当前 tile 内局部坐标，H.zw 是 tile id。tile id 进入 hash21，决定每个六边形里的图案类型和旋转方向。 局部图案由几组距离值构成。p0/p1/p2 是相对三个六边形关键点的局部坐标，d3=length(...) 用来判断当前点离哪个节点更近，再选择 pp 作为主图案参考。基础线宽 tk 随 uv 和时间轻微变化： 这让线条有一点呼吸感。 背景六边形边界用六边形 SDF 近似： 它在六边形内部采样木纹纹理并染成橙红色，边缘和不同方向叠加明暗，形成像压边 tile 的质感。 draw(float d,float px,inout vec3 C) 是统一画线函数。它用当前距离 d、线宽 tk、描边宽 ln 和 fwidth 反走样，依次混合暗边、主色、高光和黑色 trim： 不同 hs 分支会把 b/g/t 设置成直线、圆弧或双圆弧距离。最后三次 draw(t/g/b) 和可选的实心圆，构成每个 tile 的 Truchet 图案。 ### 教学拆解 建议按六步读： 1. 先读 log-polar 坐标。log(length) 和 atan 是螺旋中心的来源。 2. 再读 hexgrid。它返回…

**独特亮点**

log-polar 变换能把平面 tile 变成向中心递归的螺旋图案。；六边形网格可用两套错位矩形网格比较最近中心实现。；tile id hash 是生成 Truchet 变化的核心。；统一的距离绘制函数便于复用描边、暗边和高光。；外部纹理只用于底板材质，主图案仍保持程序化可控。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#718 Extruded Truchet Pattern / 挤出式 Truchet SDF shader、#108 Weaved 3D Truchet / 三维交织 Truchet 管线 shader

**边界与注意**

- 当前是 2D 图案，不是三维 raymarch 结构。
- 图案类型由硬编码分支控制，扩展 tile 语法需要继续写距离函数。
- log-polar 中心附近会产生极密重复，细节依赖抗锯齿和分辨率。

### #181 Raymarched Hexagonal Truchet / 把六边形 Truchet 图案 raymarch 成浮雕表面的...

- 原站：https://www.shadertoy.com/view/4td3zj
- 深读：[doc](../../../01-深读源文档/逐篇分析/4td3zj-Raymarched_Hexagonal_Truchet.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_hex_truchet_heightfield_relief_quality）
- 技术标签：Voronoi、Worley 与最近特征点搜索、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格中随机翻转局部距离场，折叠出连续圆弧和环形图案，再用轻微高度、法线边缘、Voronoi/噪声纹理和环境高光做成华丽的装饰浮雕。

**做法拆解**

### 当前代码阅读 单 Image pass。heightMap 先把平面点变换到六边形坐标，找到最近 hex center，并按 hex id 随机翻转局部坐标；再比较几个邻接点距离，得到 Truchet 式曲线/圆弧距离。map 把这个 2D 图案折叠成高度值，用 1 - p.z - height * 0.025 变成一个带微小起伏的 XY 平面距离场。 raymarch 部分只需要 32 步，因为它本质上是在追一个被高度图抬起的平面。getNormal 同时计算法线、边缘强度和曲率，用于黑色轮廓和浮雕感；Voronoi、噪声、环境映射和调色把高度图进一步包装成闪亮、复杂的表面纹理。这个 shader 的重点不是真实 3D 结构，而是把 2D hex Truchet 图案转成可光照的 raymarched relief。 ### 教学拆解建议 - 可抽取“2D pattern -> height map -> relief shading”技术页。 - 源码跳转重点为 heightMap()、map()、getNormal()。 - 与 UV Mapping Truchet Tiles 和 hex grid 条目建立专题索引。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。 学习说明： 一个把六边形 Truchet 图案 raymarch 成浮雕表面的程序纹样 shader。它在 hex 网格…

**独特亮点**

2D tile/truchet 图案可以直接作为 height map，用很浅的 SDF 平面做成 3D 浮雕。；hex cell 的唯一中心坐标可以同时作为随机种子和局部坐标锚点。；法线采样时顺便计算 edge/curvature，可以一套采样服务于光照、描边和旧化。；复杂装饰感来自多层小纹理叠加，不一定需要复杂几何。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader、#313 Favela / “六边形网格里的等距城市生成器”、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#40 Hexagon X5 / log-polar 六边形 Truchet 图案 shader

**边界与注意**

- 几何厚度很浅，视觉复杂度主要是材质和描边，不是实际可碰撞结构。
- 调色和风格强绑定，作为通用 Truchet 模块时需要拆掉大量美术层。
- 单 pass 里混合了图案、raymarch、纹理和调色，教学复用前最好拆分。

### #639 Hex marching / 六边形平面层叠出来的霓虹隧道 shader

- 原站：https://www.shadertoy.com/view/NdKyDw
- 深读：[doc](../../../01-深读源文档/逐篇分析/NdKyDw-Hex_marching.md)
- 学习位置：02 随机信号与程序纹理 / Truchet、六边形与结构化格网
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、闪电、极光、霓虹与发光能量线、卷积、模糊、Bloom 与邻域核、Buffer 管线、反馈初始化与状态生命周期
- Pass/Input：pass buffer 2，image 1；input buffer 3；预览 完整可预览

**为什么读它**

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

**做法拆解**

### 当前代码阅读 Buffer A 是主体图案。hextile 把平面映射到六边形格子，返回单元内局部坐标和 cell id；effect 再结合极坐标、hash、offset 和多层线条，生成每个六边形面上的动态纹样。color 沿视线穿过多个平面，把每层平面的图案按距离和 fade 累积起来，形成“向内行进”的空间感。 Buffer B 用 dblur 做方向性模糊/后期拖影，Image pass 只负责显示 Buffer B。这个结构说明作者把复杂图案和后期表现分开，让主逻辑更容易调试。 ### 教学拆解建议 - 教学书中和 tunnel shader、hex tiling、postprocess bloom/blur 三个章节交叉引用。 - 可补“离散平面层叠与 SDF raymarch 的差异”对照图。 - 前端标签建议补 hex-tiling、layered-plane-marching、multipass-glow。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交。难度 3，定位：核心样本。 学习说明： 一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。 学习要点： - hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。 -…

**独特亮点**

hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。；多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。；主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。；HSV 调色适合这种高饱和几何动画。

**学习动作**

- 在源码中定位“Truchet、六边形与结构化格网”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#313 Favela / “六边形网格里的等距城市生成器”、#642 Cyberspace data warehouse / hex grid 到等距 cube 的赛博数据仓库 shader、#922 Simplex Truchet Tubing / 四面体 simplex Truchet 管道 shader、#364 Hexagonal Maze Flow / 六边形 Truchet 迷宫 shader

**边界与注意**

- 源码主声明偏 CC0，但注释中引用的辅助片段有 WTFPL、Unknown、MIT/CC-BY-NC 等混合来源，复用时要逐段确认。
- 画面强依赖后期模糊；只看 Buffer A 会比最终图更硬。
- 技法适合抽象隧道，不适合直接表达实体场景。
