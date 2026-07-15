# 5.4 轨道陷阱、迭代统计与分形材质

[返回教学手册目录](../说明.md)

所属阶段：05 空间折叠与分形距离估计

把迭代轨道中的最小值、次数和方向转成颜色与结构。

## 学习定位

### 要掌握的概念

- 轨道陷阱、迭代统计与分形材质
- 把迭代轨道中的最小值、次数和方向转成颜色与结构。

### 练习目标

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先找 ray setup 和几何查询函数，再看命中条件、距离语义、空间变换和法线。把查询路径画出来比逐行抄公式更重要。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。 | [doc](../../../01-深读源文档/逐篇分析/ttyGzW-Alexander_horned_sphere_zoom.md) |
| #350 Linear To Hilbert / Hilbert 曲线重排可视化 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。 | [doc](../../../01-深读源文档/逐篇分析/llGcDm-Linear_To_Hilbert.md) |
| #570 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | 一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。 | [doc](../../../01-深读源文档/逐篇分析/MsfGRr-Julia_-_Quaternion_1.md) |
| #300 Larval / KIFS 外星分形发光体 | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3） | Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow … | [doc](../../../01-深读源文档/逐篇分析/ldB3Rz-Larval.md) |
| #161 Monster / 受限授权的有机分形角色/雕塑 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | 一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。 | [doc](../../../01-深读源文档/逐篇分析/4sX3R2-Monster.md) |
| #492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_trigonometric_iterations_restricted_deep） | 一个 Pickover popcorn 风格的三角迭代场 shader。它对每个像素从初始坐标出发，重复 100 次 cos 嵌套扰动，累积轨迹距离、方向和指数能量，再把这些统计量映射成颜色、亮度和伪法线浮雕。画面中的旋涡、软带和等值线不… | [doc](../../../01-深读源文档/逐篇分析/Mdl3RH-Iterations_-_trigonometric.md) |
| #753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。 | [doc](../../../01-深读源文档/逐篇分析/Wl2Gz1-mandelbrot_orbit_trap_periods.md) |
| #390 Simplicity / 极简分形场 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。 | [doc](../../../01-深读源文档/逐篇分析/lslGWr-Simplicity.md) |

### 横向比较顺序

- 空间折叠与分形距离估计：7 个。先读 #390 Simplicity / 极简分形场 shader、#492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader、#350 Linear To Hilbert / Hilbert 曲线重排可视化 shader，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- 屏幕空间过滤与后处理：1 个。先读 #721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader，比较输入 buffer、采样核、阈值、深度/速度/亮度控制、色彩空间和多 pass 成本。

本章学习目标：把迭代轨道中的最小值、次数和方向转成颜色与结构。

## 本章技术分布

- Shader 数量：8
- 难度范围：2-5
- 角色结构：案例 2，核心 2，进阶 2，参考 1，教程 1
- 预览能力：完整可预览 8
- 整理质量：初次深读 8，二次复查 8，二次审计候选 5

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 复平面迭代、Mandelbrot 与 Julia 集 | 2 |
| 镜面反射、环境贴图与二次射线 | 2 |
| IFS、KIFS 与固定轮数仿射折叠 | 2 |
| Mandelbox、Mandelbulb 与分形距离估计 | 2 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| 纹理坐标、过滤、LOD 与重采样 | 1 |
| 小游戏、规则系统与状态机 | 1 |
| Diffuse、Specular、Rim 与经验补光 | 1 |
| Soft Shadow 与方向可见度步进 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间折叠与分形距离估计（7）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 复平面迭代、Mandelbrot 与 Julia 集、镜面反射、环境贴图与二次射线、IFS、KIFS 与固定轮数仿射折叠。 本章目标仍然是：把迭代轨道中的最小值、次数和方向转成颜色与结构。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #390 Simplicity / 极简分形场 shader | 3 | 案例 | abs(p)/dot(p,p)+offset 是少量代码生成复杂分形云纹的高性价比公式。；用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。；RGB 使用不同幂… |
| #492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader | 2 | 案例 | 非线性迭代不一定要做 escape time，也可以累积轨迹统计。；p.yx、p.x*p.y 和嵌套三角函数能产生丰富的二维流形变。；对统计场求屏幕导数可得到便宜的浮雕光照。；方… |
| #350 Linear To Hilbert / Hilbert 曲线重排可视化 shader | 3 | 教程 | Hilbert 映射适合用整数坐标和 bit operation 实现，避免浮点误差。；算法可视化可以用左右方框直接比较原空间和重排空间。；分辨率驱动 Hilbert level… |
| #753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化 | 3 | 核心 | orbit trap 不只可用于贴图式调色，也可以记录首次命中迭代数来显示周期信息。；多个 trap 使用不同颜色映射，可以把同一 fractal 的轨道结构分层显示。；小 AA… |
| #300 Larval / KIFS 外星分形发光体 | 4 | 核心 | KIFS 形体可以用 abs -> scale -> offset -> rotate 的短循环快速搭出复杂有机结构。；orbit trap 不只用于分形上色，也可以当作发光密度… |
| #161 Monster / 受限授权的有机分形角色/雕塑 shader | 4 | 进阶 | orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。；cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。；变形矩阵随时间变化时，分形形体能产生“活… |

## 案例详解

### #721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader

- 原站：https://www.shadertoy.com/view/ttyGzW
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttyGzW-Alexander_horned_sphere_zoom.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：纹理坐标、过滤、LOD 与重采样、小游戏、规则系统与状态机
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个递归拓扑几何的无限缩放 shader。它用 bit stack 表示当前递归分支，在左右子球和父空间之间变换射线，命中局部管状 SDF 后按递归深度着色，并在后处理加入雾与边缘描线。

**做法拆解**

### 当前代码阅读 两 pass 结构。Buffer A 负责追踪 Alexander horned sphere 的递归几何并输出颜色和深度 alpha；Image pass 用 alpha 深度做雾、边缘描线和 vignette。 Buffer A 把递归分支编码为整数 bit stack。pushBranch/popBranch 记录当前进入左/右子球的路径，makeT 根据分支 bits 累积当前子空间的正/逆变换、缩放和 origin。根球半径、子球缩放 SUBSPHERE_ZOOM=2.75、左右子球中心和变换矩阵定义了递归几何骨架。 sdBaseUV(p) 是局部几何 SDF。它用 cpCirc 求点到圆弧/管状链接的最近点，判断当前点属于左链接、右链接还是父级链接，并返回距离和 UV。父级链接会通过左子空间的逆变换回接，形成 Alexander horned sphere 的自相似套接关系。 march(p,nv) 不做普通固定步 raymarch，而是在递归球层级间穿梭。射线先裁到根球，循环中测试当前层的局部物体命中、左右子球入口和当前球出口。进入子球时 push branch 并把射线变换到缩放后的子空间；离开时 pop 回父空间。命中后再把位置/法线变回世界空间，并返回分支深度和 UV。 相机用 camConfig 做无限缩放路径，朝向一个极限点推进，缩放系数按 1/SUBSPHERE_ZOOM 的幂变化。材质颜色随递归深度平滑循环，并叠加黑色脉冲、Blinn 高光、天空反射和少量自发光。Image pass 读取 Buffer A，用 alpha 深度混雾，再比较邻域 alpha 做暗色 …

**独特亮点**

递归几何可用分支 bit stack 表示路径，不必真的展开所有实例。；射线进入子空间时变换坐标，退出时回到父空间，是无限结构追踪的关键模式。；局部 SDF + 层级 sphere entry/exit，比全局暴力 raymarch 更适合自相似几何。；把 log/depth 写入 alpha，可让后处理直接做雾和轮廓。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader、#300 Larval / KIFS 外星分形发光体、#350 Linear To Hilbert / Hilbert 曲线重排可视化 shader、#753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化

**边界与注意**

- 几何与变换关系高度特化，复用到其他递归结构需要重新推导。
- 分支深度有限，远处无限细节仍需截断。
- 交互鼠标路径只影响观察，不改变拓扑本身。

### #350 Linear To Hilbert / Hilbert 曲线重排可视化 shader

- 原站：https://www.shadertoy.com/view/llGcDm
- 深读：[doc](../../../01-深读源文档/逐篇分析/llGcDm-Linear_To_Hilbert.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Hilbert 曲线重排可视化 shader。它实现二维坐标到 Hilbert 序号及反向映射，并在两个方框中对比普通 raster order 图案和 Hilbert order 重排后的图案。

**做法拆解**

### 当前代码阅读 单 Image pass，主题是 linear/raster order 与 Hilbert curve order 的互相映射。hilbert(ivec2 p, int level) 将二维整数坐标转换为 Hilbert 序号，ihilbert(int i, int level) 做反向转换；两者都改写自 Wikipedia 算法，用 bit shift 和象限旋转实现。 主函数根据分辨率选择 level：宽度超过 512、1024、2048 时分别提高到 8、9、10。res=1<<level 后，在屏幕中摆放两个 res x res 的方框。右框始终用普通 p=(ip-c2)/res 坐标绘制，左框根据 TRANSFORM 选择映射方向。默认 TRANSFORM=0，即把左框坐标转成 Hilbert 序号，再当作 raster 坐标 vec2(i%res, i/res)/res 来采样图案。 图案本身每 4 秒切换一种：水平线、垂直线、圆和圆形波。动画相位用 cosine smooth 插值。所有图案都先在逻辑坐标 p 中计算亮度 f，再把 f 混入白色。框外区域只是深色背景和边框。 这个 shader 的价值在于直观看到局部连续性的差异：普通线/圆经过 Hilbert 重排后会被折成保持局部性的复杂路径，而反向模式则可以展示 Hilbert buffer 拉回 raster 后的形状变化。 ### 教学拆解建议 - 标签建议：Hilbert curve、space-filling curve、integer mapping、buffer reorder、algorithm visual…

**独特亮点**

Hilbert 映射适合用整数坐标和 bit operation 实现，避免浮点误差。；算法可视化可以用左右方框直接比较原空间和重排空间。；分辨率驱动 Hilbert level，能在不同屏幕上保持方框大小和计算量合理。；几种简单图形轮流播放，比静态一张图更容易观察映射特性。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#300 Larval / KIFS 外星分形发光体、#492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader、#753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化

**边界与注意**

- 这是教学/调试图，截图字节小但画面有效。
- 只展示 2D buffer reorder，不涉及缓存性能或实际图像压缩应用。
- TRANSFORM 需要改源码切换，运行时没有 UI 控制。

### #570 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader

- 原站：https://www.shadertoy.com/view/MsfGRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsfGRr-Julia_-_Quaternion_1.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：5 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：复平面迭代、Mandelbrot 与 Julia 集、Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线，再通过 orbit trap、软阴影和高光塑造金属雕塑质感。

**做法拆解**

### 当前代码阅读 源码说明这是作者 2007 demo Kindernoiser 的移植，并链接 quaternion Julia 文章。代码定义 qsqr、qmul、qconj、qlength2 等四元数运算。map 迭代四元数 Julia，同时维护导数/Green function 梯度，用解析方式得到距离估计；描述里也明确说 normal 来自 Green function 梯度，而不是数值差分。 intersect 用距离估计 raymarch，calcNormal 依赖解析梯度，softshadow 处理阴影。orbit trap 被用来伪造 ambient occlusion 和材质变化。render 负责相机、阴影、漫反射/高光、雾化和后期。这个条目应归为“高阶分形距离估计/解析法线”，不是一般抽象造型。 ### 教学拆解建议 - 标签建议：受限源码、四元数 Julia、距离估计、Green function 法线、orbit trap、解析梯度。 - 授权处理：只保留来源链接和文字分析，不进入源码模板、训练集或可复用片段库。 - 教学中可与 Mandelbulb、Menger sponge、折叠分形并列，突出“迭代公式不同，距离估计策略也不同”。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照。难度 5，定位：进阶样本。 学习说明： 一个四元数 Julia 集 raymarch shader。它用四元数迭代和距离估计生成三维分形，并用 Green function 梯度计算解析法线…

**独特亮点**

四元数 Julia 的核心不是普通 SDF，而是迭代距离估计和导数传播。；解析法线能减少复杂分形表面的差分噪声。；orbit trap 适合同时服务 AO、材质和局部细节标记。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#390 Simplicity / 极简分形场 shader、#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化、#161 Monster / 受限授权的有机分形角色/雕塑 shader

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 静帧不能体现 quaternion 参数随时间变化的结构演化。

### #300 Larval / KIFS 外星分形发光体

- 原站：https://www.shadertoy.com/view/ldB3Rz
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldB3Rz-Larval.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：IFS、KIFS 与固定轮数仿射折叠、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow 和环境反射调色。

**做法拆解**

### 当前代码阅读 单 Image pass，依赖一个 cubemap。GetSceneDistance 是核心：对位置做 abs 折叠、缩放、偏移和旋转，循环 16 次得到 KIFS 形体，同时用 orbit trap 风格的最小距离 fTrap 记录内部纹理亮度。最终距离是折叠后长度按累计缩放还原再减去常量半径。 Raycast 只 march 24 步，返回命中距离、当前距离、trap 值和 d/t 的最小值。TraceRay 用差分法线反射采样 cubemap，把环境贴图转成近似 HDR，再把 trap 值作为内部橙色发光强度。外轮廓 glow 来自 march 过程中记录的 closest ratio，因此即使没有真正命中表面，边缘附近也会形成红橙光晕。 mainImage 让相机绕原点缓慢旋转，鼠标按下时改为控制分形旋转轴。末端 ApplyPostFx 做暗角、曝光和 gamma。源码还提供 mainVR，说明这个单 pass 结构可以扩展到 VR 射线入口。 ### 教学拆解建议 - 为 KIFS 章节补 abs -> scale -> offset -> rotate 的迭代示意。 - 把 orbit trap 上色和 closest-ratio 外发光分开讲，避免混成一个“bloom”概念。 - 在前端输入信息中标注 cubemap 对冷暖关系的重要性。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水…

**独特亮点**

KIFS 形体可以用 abs -> scale -> offset -> rotate 的短循环快速搭出复杂有机结构。；orbit trap 不只用于分形上色，也可以当作发光密度或内部纹理。；march 过程中记录 distance / t 的最小值，可以给未命中的边缘区域做外发光。；cubemap 反射能用很少代码给抽象物体补环境感。；曝光和 gamma 放在最后，方便把高强度 glow 控制到可显示范围。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#390 Simplicity / 极简分形场 shader、#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化、#161 Monster / 受限授权的有机分形角色/雕塑 shader

**边界与注意**

- 形体主要来自固定 KIFS 参数，缺少明确可控的语义结构。
- 表面没有真实透明折射，亮点和内发光是视觉近似。
- 依赖 cubemap 输入，换环境贴图会显著改变冷暖关系。

### #161 Monster / 受限授权的有机分形角色/雕塑 shader

- 原站：https://www.shadertoy.com/view/4sX3R2
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sX3R2-Monster.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：镜面反射、环境贴图与二次射线、Diffuse、Specular、Rim 与经验补光、Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。

**做法拆解**

### 当前代码阅读 map 是核心：它把点反复取绝对值、乘旋转/缩放矩阵 mm，循环 22 次，同时记录 orbit trap 值 m 和一个材质辅助量 h。最终距离是 (length(p)-0.25)/k，因此主体来自折叠迭代产生的分形/有机形状。intersect 做 100 步 raymarch，calcNormal 用差分法线，calcAO 用随机半球附近采样近似环境遮蔽。 材质部分根据 orbit trap 和 h 混合象牙/金色条带。光照不靠点光源，而是从 cubemap 随机采样 32 个方向做 diffuse，再用 reflect 采 cubemap 做强 specular。时间轴会修改矩阵、相机和目标点，让形体慢慢变形/旋转。 ### 教学拆解建议 - 标签建议：受限源码、折叠分形、orbit trap 材质、有机雕塑、cubemap 环境光、程序角色。 - 教学中应重点解释“形体迭代值如何同时驱动材质”，不要只写成“分形怪物”。 - 授权处理：保留来源链接和文字分析；不要复制源码进入模板库或训练集。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个受限授权的有机分形角色/雕塑 shader。它用绝对值折叠、旋转矩阵和 orbit trap 生成复杂壳状形体，再用 cubemap 漫反射采样、AO、软阴影和反射高光做出象牙金色材质。 学习要点： - map 中的绝对值折叠、旋转、缩放和平移共同定义形体…

**独特亮点**

orbit trap 不只可做 AO，也能驱动条纹材质和局部颜色。；cubemap 多方向采样可以替代一部分显式灯光，让复杂表面更自然。；变形矩阵随时间变化时，分形形体能产生“活体雕塑”式动画。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#300 Larval / KIFS 外星分形发光体、#570 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader、#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#350 Linear To Hilbert / Hilbert 曲线重排可视化 shader

**边界与注意**

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖 cubemap 环境。

### #492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader

- 原站：https://www.shadertoy.com/view/Mdl3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdl3RH-Iterations_-_trigonometric.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：2 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_trigonometric_iterations_restricted_deep）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Pickover popcorn 风格的三角迭代场 shader。它对每个像素从初始坐标出发，重复 100 次 cos 嵌套扰动，累积轨迹距离、方向和指数能量，再把这些统计量映射成颜色、亮度和伪法线浮雕。画面中的旋涡、软带和等值线不是噪声，而是非线性迭代路径的可视化。 在学习地图里，它适合作为“迭代不一定要逃逸，也可以累积轨迹统计”的案例。它连接了分形、流场、orbit trap 和抽象纹理。

**做法拆解**

### 当前代码阅读 源码带严格教育用途限制。核心函数很短： 输入点 p 被自身的乘积项、交换坐标 p.yx、时间相位 t 和嵌套 cos 扰动。它不像 Mandelbrot 那样有明确逃逸判定，而是每个像素固定迭代 100 次。 主函数中 t 是四维相位： 正负速度和不同 offset 让 x/y 两个方向的扰动不同步。对每个像素，初始 p 缩放 1.5 后作为 z，随后循环： 这三个累积量很关键： - s.x：当迭代轨迹靠近初始点时贡献大，形成高亮密度。 - s.y：根据从初始点到当前迭代点的角度累积方向性。 - s.z：指数衰减的距离能量，用于调色相位。 循环结束后 s /= 100，再通过 cosine palette 生成基础颜色。col *= 0.5 + 0.5*s.y 给方向统计量调制亮度，col *= s.x 强调轨迹聚集区域，0.94+0.06*sin(10.0*length(z)) 添加细微等值纹。 dFdx(s.x) 和 dFdy(s.x) 被当作高度场梯度，构造一个假法线： 再用固定光方向轻微压暗/提亮，让 2D 统计场有柔软浮雕感。最后用 vignette 收住边缘。 ### 教学拆解 建议按五步读： 1. 先读 iterate。理解点如何被自身坐标和三角函数扰动。 2. 再读 100 次循环。这里没有提前退出，每个像素都累积完整轨迹。 3. 再读 s.x/s.y/s.z。三种统计量分别表示靠近程度、方向和距离能量。 4. 再读颜色映射。cosine palette 和统计量乘法决定了软色带。 5. 最后读导数假法线。2D 密度场也能通过 dFdx/dFdy 获得浮雕光感。 练习时可以把迭…

**独特亮点**

非线性迭代不一定要做 escape time，也可以累积轨迹统计。；p.yx、p.x*p.y 和嵌套三角函数能产生丰富的二维流形变。；对统计场求屏幕导数可得到便宜的浮雕光照。；方向统计量可以作为颜色/亮度调制，避免只有距离密度的单调结果。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#390 Simplicity / 极简分形场 shader、#300 Larval / KIFS 外星分形发光体、#753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化

**边界与注意**

- 作者源码声明严格教育用途限制，并明确禁止训练 AI 模型；复用必须遵守原说明。
- 100 次迭代每像素成本固定，移动端或大分辨率要谨慎。
- 参数较艺术化，缺乏直观物理意义，适合作为抽象迭代教材。

### #753 mandelbrot orbit trap periods / Mandelbrot orbit trap 周期可视化

- 原站：https://www.shadertoy.com/view/Wl2Gz1
- 深读：[doc](../../../01-深读源文档/逐篇分析/Wl2Gz1-mandelbrot_orbit_trap_periods.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：复平面迭代、Mandelbrot 与 Julia 集
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。

**做法拆解**

### 当前代码阅读 mandelEscapeIters 执行标准 Z = Z^2 + C 迭代，并记录逃逸步数。额外的两个 orbit trap 分别是绕 orbitCenter1 半径约 1.0 的圆环，以及绕 orbitCenter2 半径约 0.2 的圆环。当轨道点第一次接近这些 trap 时，函数记录当时的迭代数 cycleLength1/2。 主函数选定 Mandelbrot 的观察中心和范围，做 2x2 AA。基础颜色来自逃逸步数归一化后的蓝色调；如果某个像素的轨道碰到第一个 trap，就叠加灰白周期亮度；如果碰到第二个 trap，就把周期数除以采样数后送入 HSV，产生彩色弧线。鼠标可以移动 orbit trap 的偏移。 ### 教学拆解建议 - 标签建议：Mandelbrot、orbit trap、周期可视化、HSV 编码、数学图案、2x2 AA。 - 教学中应区分 escape count 和 trap hit iteration 两种信息来源。 - 可与 Julia orbit trap、distance estimation fractal、周期域标记放在同一数学可视化章节。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：坐标系统、时间驱动与调色。难度 3，定位：核心样本。 学习说明： 一个 Mandelbrot orbit trap 周期可视化。它在常规逃逸时间之外追踪迭代轨道何时穿过两个移动圆形 trap，并把命中的迭代周期转成灰白线和 HSV 彩色弧线，从而显示集合附近轨道的周期结构。 学习要点：…

**独特亮点**

orbit trap 不只可用于贴图式调色，也可以记录首次命中迭代数来显示周期信息。；多个 trap 使用不同颜色映射，可以把同一 fractal 的轨道结构分层显示。；小 AA 对细线 fractal 很重要，否则 trap 线条容易闪烁或断裂。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#300 Larval / KIFS 外星分形发光体、#492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader、#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader、#350 Linear To Hilbert / Hilbert 曲线重排可视化 shader

**边界与注意**

- 视觉主要服务数学结构展示，场景性和材质性较弱。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #390 Simplicity / 极简分形场 shader

- 原站：https://www.shadertoy.com/view/lslGWr
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslGWr-Simplicity.md)
- 学习位置：05 空间折叠与分形距离估计 / 轨道陷阱、迭代统计与分形材质
- 难度与角色：3 / 案例，优先级 87
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、IFS、KIFS 与固定轮数仿射折叠、平铺、极坐标、对称与重复图案
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。

**做法拆解**

### 当前代码阅读 核心 field(p) 来自 fractalforums 的简单分形公式。它在 32 次循环里反复做 p = abs(p) / dot(p,p) + offset，也就是绝对值折叠加球面反演，再用当前半径平方 mag 与上一次 prev 的差值做指数权重累积。半径变化越接近某种稳定/周期状态，亮度贡献越强。 mainImage 只把屏幕坐标放进一个固定 3D 切片，并加一点慢速时间偏移；颜色由场值 t 的不同幂映射到 RGB：红通道用 t^3，绿通道用 t^2，蓝通道用 t，所以亮处偏金白，暗处偏蓝。边缘 vignette 让画面集中在中心区域。 ### 教学拆解建议 - 教学书中和 Mandelbox、Fractal Land、Nebula 类条目区分“切片公式”和“raymarched fractal”。 - 可补“abs fold + sphere inversion + orbit trap brightness”的示意。 - 前端标签建议补 inversion-fractal-field、formula-texture、abstract-energy-cloud。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。 学习说明： 一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。 学习要点…

**独特亮点**

abs(p)/dot(p,p)+offset 是少量代码生成复杂分形云纹的高性价比公式。；用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。；RGB 使用不同幂次映射，可以用一个标量场得到自然的热光色。；微小时间偏移足够让静态分形产生缓慢漂移。

**学习动作**

- 在源码中定位“轨道陷阱、迭代统计与分形材质”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#300 Larval / KIFS 外星分形发光体、#570 Julia - Quaternion 1 / 四元数 Julia 集 raymarch shader、#492 Iterations - trigonometric / Pickover popcorn 风格的三角迭代场 shader、#721 Alexander horned sphere zoom / 递归拓扑几何的无限缩放 shader

**边界与注意**

- 未在源码中看到明确许可声明。
- 这是单个 3D 切片/场可视化，不是真正体积 raymarch。
- 语义偏抽象，适合做能量云、宇宙雾和背景纹理。
