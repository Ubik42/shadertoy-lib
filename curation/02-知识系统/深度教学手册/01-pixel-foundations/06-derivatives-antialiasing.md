# 1.6 屏幕导数、像素覆盖率与抗锯齿

[返回教学手册目录](../说明.md)

所属阶段：01 片元语言与二维构造

理解 fwidth、dFdx/dFdy、像素锥和解析带限。

## 学习定位

### 要掌握的概念

- 屏幕导数、像素覆盖率与抗锯齿
- 理解 fwidth、dFdx/dFdy、像素锥和解析带限。

### 练习目标

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。 | [doc](../../../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md) |
| #487 Filtering procedurals / 程序纹理抗锯齿教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。 | [doc](../../../01-深读源文档/逐篇分析/MdjGR1-Filtering_procedurals.md) |
| #595 Sphere - antialias / 解析球体抗锯齿 demo | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | 一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。 | [doc](../../../01-深读源文档/逐篇分析/MsSSWV-Sphere_-_antialias.md) |
| #326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。 | [doc](../../../01-深读源文档/逐篇分析/ldscWH-Smooth_Noise_Contours.md) |
| #369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。 | [doc](../../../01-深读源文档/逐篇分析/llXGR4-Raymarching_Antialiasing.md) |
| #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 | [doc](../../../01-深读源文档/逐篇分析/WtScDt-Bandlimited_Synthesis_1.md) |
| #961 Isoline triangle / fwidth 等值线三角图案 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的… | [doc](../../../01-深读源文档/逐篇分析/Xt3yDS-Isoline_triangle.md) |
| #308 isovalues 3 / 短小的噪声等值线反馈 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_noise_isolines_fwidth_feedback_quality） | 一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。 | [doc](../../../01-深读源文档/逐篇分析/ldfczS-isovalues_3.md) |

### 横向比较顺序

- 2D SDF、曲线与覆盖率：4 个。先读 #397 Circle pattern / 交错双网格程序图案、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 纹理投影、映射与过滤：2 个。先读 #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#487 Filtering procedurals / 程序纹理抗锯齿教学 shader，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 解析射线求交：2 个。先读 #648 Cube lines / 可配置的发光线条立方体 shader、#595 Sphere - antialias / 解析球体抗锯齿 demo，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 坐标、时间与直接着色：1 个。先读 #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- SDF 表面查询与光线步进：1 个。先读 #369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。

本章学习目标：理解 fwidth、dFdx/dFdy、像素锥和解析带限。

## 本章技术分布

- Shader 数量：10
- 难度范围：2-4
- 角色结构：教程 4，核心 3，参考 2，进阶 1
- 预览能力：完整可预览 10
- 整理质量：初次深读 10，二次复查 10，二次审计候选 4

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 纹理坐标、过滤、LOD 与重采样 | 3 |
| Shaping、阈值、Mask 与图层混合 | 3 |
| 二维 SDF 基元、布尔组合与轮廓 | 2 |
| 光学界面、折射、Fresnel 与全反射 | 2 |
| 球、平面、盒与解析最近命中 | 2 |
| 厚度、背光与次表面散射近似 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| Buffer 管线、反馈初始化与状态生命周期 | 1 |
| Value、Gradient、Perlin 与 Simplex Noise | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 2D SDF、曲线与覆盖率（4）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合、厚度、背光与次表面散射近似。 本章目标仍然是：理解 fwidth、dFdx/dFdy、像素锥和解析带限。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #397 Circle pattern / 交错双网格程序图案 | 2 | 核心 | 半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。；superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。；fwidth 是这类细密图案抗… |
| #326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader | 3 | 教程 | fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；… |
| #961 Isoline triangle / fwidth 等值线三角图案 shader | 3 | 教程 | 画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周… |
| #308 isovalues 3 / 短小的噪声等值线反馈 shader | 3 | 核心 | sin(k * scalarField) 的零交叉可以快速生成等值线。；fwidth 是屏幕空间等值线抗锯齿的关键。；给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。 |

### 纹理投影、映射与过滤（2）

合并读法：这一组要把纹理当作数据接口读：采样坐标、导数、mipmap、atlas/cubemap 打包和缺资源时的降级路径都要记录。 共享技术主要是 纹理坐标、过滤、LOD 与重采样、球、平面、盒与解析最近命中。 本章目标仍然是：理解 fwidth、dFdx/dFdy、像素锥和解析带限。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader | 3 | 教程 | 程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳… |
| #487 Filtering procedurals / 程序纹理抗锯齿教学 shader | 4 | 参考 | 对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。；程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。… |

### 解析射线求交（2）

合并读法：这一组先把相机射线和解析命中公式读清楚。解析求交通常没有步进误差，适合球、盒、平面、圆柱和简单二次曲面。 共享技术主要是 光学界面、折射、Fresnel 与全反射、球、平面、盒与解析最近命中、Shaping、阈值、Mask 与图层混合。 本章目标仍然是：理解 fwidth、dFdx/dFdy、像素锥和解析带限。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #648 Cube lines / 可配置的发光线条立方体 shader | 3 | 核心 | 壁纸 shader 需要把相机、alpha、阴影、颜色和性能选项做成宏开关。；对规则几何体，不一定要 raymarch；解析相交更可控。；表面线条要结合导数过滤，否则旋转时容易闪… |
| #595 Sphere - antialias / 解析球体抗锯齿 demo | 4 | 进阶 | 对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。；固定数量物体适合用排序网络在 shader 内稳定排序。；解析 AO/soft shadow 与解析抗锯齿配合，能做… |

## 案例详解

### #962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

- 原站：https://www.shadertoy.com/view/XtBfzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtBfzz-Filtered_grid_box_2D_.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析抗锯齿程序化网格教学 shader。它通过射线微分估计每个像素覆盖的纹理空间范围，再对格线做 box filter 积分，和朴素 fract + step 网格进行左右对比。

**做法拆解**

### 当前代码阅读 单 Image pass，主题是不用 supersampling 或 mipmap，直接解析过滤程序化 2D grid。gridTexture(p) 是朴素版，用 fract(p) 和 step 判断格线，远处或斜视角下会 alias。gridTextureGradBox(p, ddx, ddy) 是过滤版，先估计一个像素在纹理空间里的覆盖宽度 w=max(abs(ddx),abs(ddy))+0.01，再解析积分格线在 [p-w/2, p+w/2] 内覆盖了多少比例。 过滤函数的关键式是把坐标端点 a、b 拆成 floor 与 fract，并用 min(fract(x)*N,1) 计算每个周期内格线占比。最终返回 (1-i.x)*(1-i.y)，相当于 box filter 下的格子填充率。 场景部分是常规解析 raytrace：一个平面和四个球，配软阴影、AO 和简单光照。更重要的是它手动计算 ray differentials：对邻近像素的相机射线求交，再转成当前命中面的纹理坐标差分 ddx_uv/ddy_uv。这样即使不是 rasterizer pipeline，也能给程序化纹理提供过滤 footprint。 屏幕分割由 iMouse.x 或默认阈值控制，左/右分别显示 naive 与 filtered 结果，方便直接比较。 ### 教学拆解建议 - 标签建议：procedural AA、ray differentials、box filter、grid texture、MIT、sampling theory。 - 手册中建议配公式说明 p +- w/2 的 box 覆盖率如何替代 s…

**独特亮点**

程序化纹理也需要 footprint；raytracing/raymarching 中可手动追踪邻近像素射线来估计。；对周期性线条，解析积分通常比简单 smoothstep 更稳定。；教学型 shader 可用屏幕分割同时显示错误版和修正版。；平面和球体都能统一到 texCoords + differentials 接口。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#487 Filtering procedurals / 程序纹理抗锯齿教学 shader、#648 Cube lines / 可配置的发光线条立方体 shader、#397 Circle pattern / 交错双网格程序图案

**边界与注意**

- 当前过滤核是 box filter，视觉上稳定但不一定最锐利。
- 只演示 2D grid，对更复杂的程序化图案需要重新推导积分。
- 手动 ray differentials 会增加场景代码复杂度。

### #487 Filtering procedurals / 程序纹理抗锯齿教学 shader

- 原站：https://www.shadertoy.com/view/MdjGR1
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdjGR1-Filtering_procedurals.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：纹理坐标、过滤、LOD 与重采样、球、平面、盒与解析最近命中
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序纹理抗锯齿教学 shader。它用 ray differentials 估计每个像素在命中表面的纹理覆盖范围，并只对程序纹理做自适应 supersampling，而不是对整个渲染和光照做高倍采样，从而以更低成本降低远处纹理闪烁。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 当前像素、右一像素和上一像素各生成一条相机射线；只有主射线执行平面与四个球体的完整解析求交。 2. 主射线命中后，用命中点法线建立局部切平面，再让两条邻居射线与该平面相交，估计相邻像素在同一局部表面会落到哪里。 3. 三个世界位置都乘 64 转成程序纹理坐标；邻居坐标减中心坐标，得到一个屏幕像素覆盖的纹理平行四边形。 4. 材质函数按 20 单位单元生成三维棋盘身份、随机色、各向噪声和地面格边；球体材质通过 matid 关闭部分格线变化。 5. 覆盖越大，横纵采样数越多，每轴最多 10；过滤版只在这个纹理足迹内多次调用材质函数并求平均。 6. 屏幕分界左侧显示单点纹理，右侧显示过滤纹理；阴影、遮蔽、镜面、雾和 gamma 都在材质选定后只计算一次。 这是单 Image pass，没有外部纹理和反馈。自适应循环上限为 10 x 10 = 100 次材质查询，但场景求交与光照不会随该数量重复。 ### 关键算法 **1. 三条射线只共享一次可见性结果。** 伪代码中的 [1] 复用射线微分程序纹理过滤。calcRayForPixel 对 F、F+(1,0)、F+(0,1) 使用同一旋转相机，得到主、右、上三条射线。intersect 只处理主射线：先求 y=0 平面，再对四个球体使用解析二次方程并保留最近正交点。邻居射线的用途只是估计像素足迹，不重复球体求交、AO 或阴影。 **2. 邻居射线与主命中切平面相交。** 伪代码中的 [2] 对应： 把邻居射线写成 O+tD，切平面满足 dot(X-P,N)=0，可得 t=dot(P-O,N)/dot(D,N)。它近似回答“右…

**独特亮点**

对 raytraced/raymarched 场景，可以通过邻近像素射线与切平面交点估算纹理 footprint。；程序纹理过滤应独立于光照采样，避免把高成本乘到整个渲染路径上。；对比演示用屏幕分割线非常直观，适合技术说明类 shader。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#648 Cube lines / 可配置的发光线条立方体 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿

**边界与注意**

- 当前示例只处理 primary ray 的纹理 footprint，反射、折射和复杂间接路径需要额外推导。
- MIT 允许复用，但需要保留版权与许可声明。

### #595 Sphere - antialias / 解析球体抗锯齿 demo

- 原站：https://www.shadertoy.com/view/MsSSWV
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsSSWV-Sphere_-_antialias.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：光学界面、折射、Fresnel 与全反射、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个解析球体抗锯齿 demo。它对每个球估算像素覆盖率，排序后按覆盖合成，再叠加解析软阴影、遮蔽和 Fresnel，从单 ray 生成平滑球体轮廓。

**做法拆解**

### 当前代码阅读 单 Image pass，MIT。场景包含 12 个动画球体，位置由 hash3(id*14) 和时间扰动生成，半径按 pow(id/(N-1),3) 拉开大小。渲染不是常规多采样，而是解析求交加覆盖率估计。 基础函数包括 sphIntersect、sphDistances、sphSoftShadow 和 sphOcclusion。每个球都能独立求射线交点、视线到球轮廓的距离、软阴影和遮蔽贡献。 trace 是关键。对每个球先计算射线到球轮廓的屏幕近似距离 d 和命中深度 t，再用 s=max(0,d/t) 转成相对像素覆盖。如果 s < px，说明像素落在球边缘附近，就记录深度、覆盖率 1-clamp(s/px) 和球 id。 所有候选交点用 sort12 做固定排序网络，按深度合成。覆盖率和相邻交点还会互相修正，处理球体之间重叠边缘的内外关系。这样每个像素只发一条 ray，也能在 silhouette 上得到类似 MSAA 的平滑结果。 shade 对命中的球计算法线、地面/天空反射、Fresnel、解析 AO 和所有球贡献的 soft shadow。最后加 gamma、vignette 和 dithering。整套代码展示的是“解析几何知道自己的边缘宽度”时，可以避免昂贵的多重采样。 ### 教学拆解建议 - 标签建议：analytic antialiasing、sphere intersection、coverage estimate、sorting network、soft shadow、MIT。 - 手册中建议配图说明 d/t -> pixel coverage -> depth …

**独特亮点**

对解析几何可以直接从轮廓距离推覆盖率，替代高成本 MSAA。；固定数量物体适合用排序网络在 shader 内稳定排序。；解析 AO/soft shadow 与解析抗锯齿配合，能做出高质量但低采样数的教育 demo。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#648 Cube lines / 可配置的发光线条立方体 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#308 isovalues 3 / 短小的噪声等值线反馈 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader

**边界与注意**

- 方法依赖球体这类可解析形状，不能直接套到任意 SDF 场景。
- 固定 12 球排序网络扩展性有限，物体数量增加会迅速变重。

### #326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader

- 原站：https://www.shadertoy.com/view/ldscWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldscWH-Smooth_Noise_Contours.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Shaping、阈值、Mask 与图层混合、纹理坐标、过滤、LOD 与重采样、厚度、背光与次表面散射近似
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。

**做法拆解**

### 当前代码阅读 单 Image pass。作者的目标是不用超采样也得到接近抗锯齿的 contour line。关键函数是 sFract：它用 fwidth(x) 估计屏幕空间变化宽度，再把普通 fract 变成边界平滑的 fractional value；sFloor 则由 x - sFract(x) 得到平滑 floor。 噪声部分使用 hash33、r2 和 tetraNoise 生成类似 simplex 的三维噪声。func 把噪声值做轻微量化/锥形处理，mainImage 在原点周围取四个偏移采样，用差值推导边缘和高光，再通过 rotHue 和多段混色得到当前的暖色等高线外观。 ### 教学拆解建议 - 标签建议：fwidth、smooth fract、smooth floor、contour AA、程序等高线、Shane noise。 - 手册中可补一个 fract 跳变与 sFract 平滑边界的曲线图。 - 应与 raymarch cone AA 区分：本条过滤的是 2D/函数域 discontinuity。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个单 pass 的抗锯齿噪声等高线 shader。它不是靠多重采样硬堆画质，而是用 fwidth 构造 smooth fract / smooth floor，让量化噪声的分界线自然变软，再叠加偏移采样形成线条高光和纸片感。 学习要点： - fwi…

**独特亮点**

fwidth 可以用来给程序化阶梯、fract、floor、grid line 做屏幕空间抗锯齿。；等高线效果应把“噪声值生成”和“值域量化/线条提取”分开写，便于替换噪声源。；用几次邻域采样估计边缘高光，成本比完整法线/光照低。；颜色映射可放在最后，先保证 contour mask 本身稳定。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#487 Filtering procedurals / 程序纹理抗锯齿教学 shader、#595 Sphere - antialias / 解析球体抗锯齿 demo、#648 Cube lines / 可配置的发光线条立方体 shader

**边界与注意**

- 抗锯齿质量依赖导数函数，极端缩放或非标准渲染管线下可能变化。
- 它是视觉化等高线，不是带真实高度单位的地形数据。
- 大部分技巧服务于 2D 程序纹理，不能直接解决 3D raymarch 表面的 aliasing。

### #369 Raymarching Antialiasing / raymarched 软管场景，用来展示距离场抗锯齿

- 原站：https://www.shadertoy.com/view/llXGR4
- 深读：[doc](../../../01-深读源文档/逐篇分析/llXGR4-Raymarching_Antialiasing.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：4 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。

**做法拆解**

### 当前代码阅读 单 Image pass。map 用分格 id 构造大量 sdSegment 线段状距离场，返回距离和材质 id；calcNormal、calcOcc 和 shade 负责基础 SDF 着色。 mainImage 的 raymarch 循环不是只判断射线是否命中，而是把像素看成有宽度的 cone。源码注释明确提到把 ray 变成 cone 并检测它与像素覆盖的重叠程度；因此边缘可得到连续覆盖率，而不是单点命中/未命中的二值结果。 ### 教学拆解建议 - 标签建议：SDF 抗锯齿、cone tracing、像素覆盖率、细线过滤、材质 ID、版权受限学习材料。 - 可在手册中给出 threshold = pixel_world_size * t 的几何解释。 - 应与普通多重采样对比：本方法少采样但近似，SSAA 更通用但更贵。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。 学习说明： 一个 raymarched 软管场景，用来展示距离场抗锯齿。它把射线近似为随距离扩大的 cone，在 march 中估计像素覆盖，减少细长 SDF 物体边缘和远景重复物的闪烁。 学习要点： - SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。 - cone tracing 对远处细线、管线、重复小物体尤其有价值。 - map 返回材质 id，方便在同一距离场中做多色线段。 - 适合作为 SDF AA 与传统 MSAA/SSAA…

**独特亮点**

SDF 抗锯齿可从“像素覆盖范围”入手，而不是只靠超采样。；cone tracing 对远处细线、管线、重复小物体尤其有价值。；map 返回材质 id，方便在同一距离场中做多色线段。；适合作为 SDF AA 与传统 MSAA/SSAA 对比的教学条目。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#648 Cube lines / 可配置的发光线条立方体 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#487 Filtering procedurals / 程序纹理抗锯齿教学 shader

**边界与注意**

- 抗锯齿是近似覆盖，不等于完整几何过滤。
- 场景本身仍要 128 步 march，性能收益主要体现在减少额外采样。
- 权利标记含训练/再分发限制，知识库中应保留用途过滤信息。

### #808 Bandlimited Synthesis 1 / 余弦调色函数的带限合成示例

- 原站：https://www.shadertoy.com/view/WtScDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/WtScDt-Bandlimited_Synthesis_1.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。fcos 实现 box-filtered cosine：cos(x) * sin(0.5*w)/(0.5*w)，当一个像素内振荡频率过高时衰减该频率。mcos 根据鼠标/模式选择 raw cosine 或 filtered cosine。 getColor 把多个不同频率的 cosine 分量叠加成调色函数。mainImage 用扭曲坐标生成大量高频线网，左/右区域分别展示 naive 与 band-limited 结果。 ### 教学拆解建议 - 标签建议：bandlimiting、analytic filtering、fwidth、cosine palette、反演高频、MIT。 - 手册中应保留公式推导，并解释 sin(w/2)/(w/2) 为什么会衰减高频。 - 可加入与 supersampling 的对比：解析过滤更便宜，但需要知道函数形式。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：教程样本。 学习说明： 一个余弦调色函数的带限合成示例。它把 cos(x) 在像素宽度内做盒过滤，高频项随着像素覆盖宽度增大而衰减，从而减少密集程序图案中的混叠。 学习要点： - 对周期函数，先对函数本身带限，往往比渲染后模糊更干净，因为 alias 在生成阶段就被抑制。 - sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子，w=fwidth(x) 表示当前…

**独特亮点**

对周期函数，先对函数本身带限，往往比渲染后模糊更干净。；sin(w/2)/(w/2) 是 box-filtered cosine 的核心衰减因子。；可以把带限看成频率 LOD：像素下不可分辨的频率逐步关掉。；这类演示图应保留 naive/filtered 对比，便于学习者直观看差异。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#648 Cube lines / 可配置的发光线条立方体 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 示例只覆盖 cosine 合成，对任意程序纹理需要推导对应过滤公式。
- 鼠标模式会影响分屏/对比，截图只记录当前默认状态。
- 高级过滤概念需要配合公式解释，单看画面容易误认为普通模糊。

### #961 Isoline triangle / fwidth 等值线三角图案 shader

- 原站：https://www.shadertoy.com/view/Xt3yDS
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xt3yDS-Isoline_triangle.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Value、Gradient、Perlin 与 Simplex Noise、二维 SDF 基元、布尔组合与轮廓、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。

**做法拆解**

### 当前代码阅读 源码核心是用 fwidth 画抗锯齿 isoline。tetraNoise 是 simplex-ish 三维噪声；为了让噪声重复移动而不出现硬接缝，smoothRepeatStart/End 对同一轴采两组错相位坐标，再用正弦权重混合。多层不同尺度/方向的噪声相乘后，再和线性梯度混合，使等高线有统一流向。 线条生成流程很清楚：spacing=1/50 将连续噪声取模分成等值带，随后把 sawtooth 变成 triangle wave，再除以 fwidth(noise/spacing) 得到屏幕空间宽度稳定的线。sTri 给出一个尖角三角形距离，smoothstep 把三角形周围的线宽从粗到细过渡，形成三角形剪影附近的挤压感。 ### 教学拆解建议 - 标签建议：等值线、标量场、fwidth 抗锯齿、可平滑重复噪声、SDF 控制线宽、黑白图案。 - 教学中应单独解释为什么对连续场求导，而不是对最终线条求导。 - 可扩展练习：把三角形换成文字或任意 SDF，让线条围绕形状发生密度变化。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：教程样本。 学习说明： 一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 fwidth 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。 学习要点： - 这篇的核心是连续标量…

**独特亮点**

画等值线时应对连续标量场使用 fwidth，不要对已经离散的线条再求导。；两个错相位重复采样混合，可以隐藏平铺噪声接缝。；SDF 形状不一定直接上色，也可以控制线宽/密度来影响周围场。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#308 isovalues 3 / 短小的噪声等值线反馈 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#397 Circle pattern / 交错双网格程序图案

**边界与注意**

- 只输出黑白图案，没有材质和空间光照。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #308 isovalues 3 / 短小的噪声等值线反馈 shader

- 原站：https://www.shadertoy.com/view/ldfczS
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfczS-isovalues_3.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_noise_isolines_fwidth_feedback_quality）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、二维 SDF 基元、布尔组合与轮廓、Shaping、阈值、Mask 与图层混合
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。

**做法拆解**

### 当前代码阅读 两 pass。Image pass 只把 Buffer A 贴到屏幕。Buffer A 用短代码生成动画等值线：noise3 是三维伪 Perlin 噪声，输入的 z 轴是时间，n = noise(vec3(U*8/R.y, .1*iTime)) 得到连续标量场。 等值线来自 v = sin(2*pi*10*n)，也就是在噪声值上重复 10 个周期。fwidth(v) 被用来把 abs(v) 附近的零交叉抗锯齿化，得到细线 mask。输出时混合上一帧贴图的轻微衰减/偏移和当前彩色线条，于是线条有残影和流动感。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：核心样本。 学习说明： 一个短小的噪声等值线反馈 shader。它在三维噪声场中取时间切片，用正弦周期把噪声值分成多层等值线，再用 fwidth 抗锯齿并混合历史帧，形成彩色发光 contour 的流动残影。 学习要点： - 这篇讲的是“连续标量场如何变成可视化等值线”，噪声只是标量场来源，不是最终目的。 - sin(k * scalarField) 的零交叉会在值域上重复出现，能把任意连续 field 切成多条 contour。 - fwidth(v) 用屏幕导数估计当前像素覆盖的值域宽度，是防止等值线闪烁、断裂和 alias 的关键。 - 颜色应尽量绑定原始标量值或层编号，而不是绑定屏幕坐标，这样色带才表达等值线层级。 - 轻反馈只负责残影和流动感，主体仍由当前标量…

**独特亮点**

sin(k * scalarField) 的零交叉可以快速生成等值线。；fwidth 是屏幕空间等值线抗锯齿的关键。；给上一帧做轻微偏移和衰减，可以让纯函数线条产生拖尾感。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#961 Isoline triangle / fwidth 等值线三角图案 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#648 Cube lines / 可配置的发光线条立方体 shader、#595 Sphere - antialias / 解析球体抗锯齿 demo

**边界与注意**

- 只输出 2D 等值线纹理，没有对应的地形或几何表面。
- 颜色是噪声值调色，不代表真实高度分类。
- 代码很短，适合作为 contour 技巧样本，不是完整可交互工具。

### #397 Circle pattern / 交错双网格程序图案

- 原站：https://www.shadertoy.com/view/lss3Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/lss3Df-Circle_pattern.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 fwidth 保持柔和、稳定的边缘。

**做法拆解**

### 当前代码阅读 代码只有一个 image pass。noise 从纹理取平滑噪声，map 用噪声和时间控制每个格子的半径。shapes 是核心，它用可变指数 p = pow(32.0, r - 0.5) 构造 superellipse 距离，半径变化时形状会在圆、圆角方、菱形感之间过渡；fwidth 被用来做屏幕空间抗锯齿。 主函数分两层格子：teal 层使用 floor(uv*NUM)，orange 层使用 floor(uv*NUM+0.5) 做半格偏移。两层分别用 map 和 1.0-map 控制半径，因此颜色和形状会互补地呼吸。最后加轻微噪声扰动和 vignette。 ### 教学拆解建议 - 标签建议：受限源码、程序图案、superellipse、双层错位网格、fwidth 抗锯齿、噪声驱动半径。 - 授权处理：只保留文字理解、来源链接和非训练索引；不要把源码片段并入可复用代码库。 - 可在教学书中与 Voronoi、hex tiling、truchet tile 对比，说明“网格组织”和“cell 内 SDF”是两层独立设计。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Hash、随机、噪声与 fBM。难度 2，定位：核心样本。 学习说明： 一个交错双网格程序图案。它用噪声驱动每个格子的 superellipse 半径，让青灰和橙色两层图形互补变形，并用 fwidth 保持柔和、稳定的边缘。 学习要点： - 这篇的重点不是画圆，而是“网格组织 + cell 内 superellipse SDF”的程序纹样结构。 - 半格偏…

**独特亮点**

半格偏移的双网格可以快速做出丰富的铺装/织物/墙面图案。；superellipse 指数随噪声变化时，单一 SDF 能覆盖圆、方、菱形之间的过渡。；fwidth 是这类细密图案抗锯齿的关键。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#648 Cube lines / 可配置的发光线条立方体 shader、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#326 Smooth Noise Contours / 单 pass 的抗锯齿噪声等高线 shader、#961 Isoline triangle / fwidth 等值线三角图案 shader

**边界与注意**

- 源码声明限制托管、展示、分发、商业/非商业项目使用、NFT 和神经网络训练；本条仅作为个人理解资料，不作为训练候选。
- 依赖噪声纹理输入。

### #648 Cube lines / 可配置的发光线条立方体 shader

- 原站：https://www.shadertoy.com/view/NslGRN
- 深读：[doc](../../../01-深读源文档/逐篇分析/NslGRN-Cube_lines.md)
- 学习位置：01 片元语言与二维构造 / 屏幕导数、像素覆盖率与抗锯齿
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cube_lines_transparency_quality）
- 技术标签：球、平面、盒与解析最近命中、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。

**做法拆解**

### 当前代码阅读 单 Image pass，但采样一张背景/纹理输入。源码有大量桌面壁纸参数开关，包括 alpha、阴影、相机位置、旋转速度、形状动画、颜色动画、抗锯齿等。 代码重点不是 SDF raymarch，而是解析几何交互： - box / iBilinearPatch / insides 处理盒体和面。 - calcColor / getColor 生成表面线条颜色。 - boxSoftShadow / segShadow 做阴影。 - 用导数过滤处理边缘抗锯齿。 - 最终根据 alpha 混合背景纹理。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、2D 形状函数、mask 与抗锯齿。难度 3，定位：核心样本。 学习说明： 一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。 学习要点： - 规则透明盒体不一定要 raymarch，box 解析求交能直接得到入射/出射面和局部坐标。 - 空间感来自 ray-box、ray-bilinear-patch 多层交点、自交处理和距离排序，不是单平面的视差 UV。 - iBilinearPatch 解二次方程求内部曲面面片，insides 对多方向/多层结果排序后透明混合。 - getColor 用反演坐标和多频余弦生成红蓝白线条，fcos/fwidth …

**独特亮点**

壁纸 shader 需要把相机、alpha、阴影、颜色和性能选项做成宏开关。；对规则几何体，不一定要 raymarch；解析相交更可控。；表面线条要结合导数过滤，否则旋转时容易闪烁。；透明/半透明对象需要显式考虑层顺序和自交边缘。

**学习动作**

- 在源码中定位“屏幕导数、像素覆盖率与抗锯齿”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#487 Filtering procedurals / 程序纹理抗锯齿教学 shader、#595 Sphere - antialias / 解析球体抗锯齿 demo、#962 Filtered grid (box, 2D) / 解析抗锯齿程序化网格教学 shader、#397 Circle pattern / 交错双网格程序图案

**边界与注意**

- 代码工程化宏很多，阅读成本高。
- 强依赖单个立方体构图，换成复杂模型时这套解析逻辑不能直接复用。
