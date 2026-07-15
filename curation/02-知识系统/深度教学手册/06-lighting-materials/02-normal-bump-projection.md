# 6.2 差分凹凸、Triplanar 与无 UV 纹理投影

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

从标量场或纹理恢复法线，并在程序表面稳定映射细节。

## 学习定位

### 要掌握的概念

- 差分凹凸、Triplanar 与无 UV 纹理投影
- 从标量场或纹理恢复法线，并在程序表面稳定映射细节。

### 练习目标

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #866 Paroi Jaune / 黄色岩壁/地貌特写 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa） | Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vig… | [doc](../../../01-深读源文档/逐篇分析/XdycWG-Paroi_Jaune.md) |
| #142 Sphere mappings / 球面 UV/投影方案对比 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_sphere_uv_projection_study_deep） | 一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球… | [doc](../../../01-深读源文档/逐篇分析/4sjXW1-Sphere_mappings.md) |
| #58 Raymarched Surface Displacement / raymarched 纹理位移表面示例 | 已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_texture_displacement_deep） | 一个 raymarched 纹理位移表面示例。它把 box/sphere 等基础距离函数和 triplanar 纹理采样结合起来，用纹理红色通道给距离值增加小幅高度偏移；raymarch 命中、有限差分法线、环境遮蔽和软阴影都会受到这个扰… | [doc](../../../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md) |
| #318 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted） | Piano 是一个用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景。它的价值在于展示如何把重复琴键、简单家具、程序纸张纹理、木地板 bump 和窗光阴影组合成完整室内画面。受源码限制，它只应作为本地教育分析和技术索引，不进入可… | [doc](../../../01-深读源文档/逐篇分析/ldl3zN-Piano.md) |
| #886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。 | [doc](../../../01-深读源文档/逐篇分析/XldSDs-Mobius_Object.md) |
| #911 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_path_canyon_log_bisection_quality） | 一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡… | [doc](../../../01-深读源文档/逐篇分析/Xs33Df-Desert_Canyon.md) |
| #334 Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 已深读，已有二次复查记录（reviewed_visual_and_code_fractal_reflection） | Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间… | [doc](../../../01-深读源文档/逐篇分析/ldyGWm-Menger_Sponge_Variation.md) |
| #472 Bacterium / 显微镜风格 SDF 细菌场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 … | [doc](../../../01-深读源文档/逐篇分析/MdBSDt-Bacterium.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：9 个。先读 #472 Bacterium / 显微镜风格 SDF 细菌场景、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#334 Menger Sponge Variation / 木纹化的 Menger 分形走廊，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- Hash、噪声与多频程序信号：2 个。先读 #92 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader、#866 Paroi Jaune / 黄色岩壁/地貌特写 shader，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 坐标、时间与直接着色：1 个。先读 #142 Sphere mappings / 球面 UV/投影方案对比 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 纹理投影、映射与过滤：1 个。先读 #58 Raymarched Surface Displacement / raymarched 纹理位移表面示例，比较采样坐标、导数/mipmap、去重复、数据打包、纹理进入几何和缺资源时的可学习部分。
- 法线、可见性与经验光照：1 个。先读 #606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader，比较法线来源、shadow ray、AO 采样、环境光/直射光平衡，以及哪些近似最影响体积感。

本章学习目标：从标量场或纹理恢复法线，并在程序表面稳定映射细节。

## 本章技术分布

- Shader 数量：15
- 难度范围：2-5
- 角色结构：核心 10，参考 2，教程 2，案例 1
- 预览能力：完整可预览 15
- 整理质量：初次深读 15，二次复查 15，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 扭曲、弯曲、位移与非严格距离场 | 4 |
| 镜面反射、环境贴图与二次射线 | 3 |
| Soft Shadow 与方向可见度步进 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 程序地形、LOD 与大尺度景观 | 2 |
| 距离场重复、格元实例化与局部坐标 | 2 |
| Diffuse、Specular、Rim 与经验补光 | 2 |
| Shaping、阈值、Mask 与图层混合 | 2 |
| 高度场步进、割线与单值表面求根 | 1 |
| 火焰、等离子与燃烧密度场 | 1 |
| 景深、CoC、Bokeh 与镜头采样 | 1 |
| 卷积、模糊、Bloom 与邻域核 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（9）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 扭曲、弯曲、位移与非严格距离场、材质载荷、对象装配与复杂 Map 查询、程序地形、LOD 与大尺度景观。 本章目标仍然是：从标量场或纹理恢复法线，并在程序表面稳定映射细节。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #472 Bacterium / 显微镜风格 SDF 细菌场景 | 4 | 核心 | 胶囊体是细菌、虫体、管状生物的基础 SDF。；对角度做 mod 可以快速生成放射状刺结构。；三平面 texture 采样适合给程序几何增加表面细节。；用 texture 梯度扰动… |
| #886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景 | 4 | 核心 | 莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。；连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quant… |
| #334 Menger Sponge Variation / 木纹化的 Menger 分形走廊 | 4 | 核心 | Menger 类距离场可逐层 max 叠加挖洞，每层尺度不必都严格除以 3。；对程序分形加贴图时，tri-planar 比手写 UV 更稳。；反射可以只短步数 raymarch，… |
| #140 Abstract Plane / 随机 3D tile 抽象地表 shader | 4 | 核心 | 二阶距离差可以快速得到 beveled tile/晶体边界，比单纯最近点 Voronoi 更有厚度。；同一 tile 函数既可返回高度，也可返回 cell id 做局部配色。；伪… |
| #189 Steel Lattice / raymarched 钢铁晶格通道 | 4 | 核心 | length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度… |
| #993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 4 | 核心 | 通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。；直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 ce… |

### Hash、噪声与多频程序信号（2）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 景深、CoC、Bokeh 与镜头采样、镜面反射、环境贴图与二次射线、卷积、模糊、Bloom 与邻域核。 本章目标仍然是：从标量场或纹理恢复法线，并在程序表面稳定映射细节。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #92 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader | 2 | 核心 | 多轮 p += sin/cos(p.yx) 能快速生成流动褶皱。；高度场不一定要存纹理，可以从 warp 函数实时计算。；bump mapping 加强高光后，可以让平面看起来像… |
| #866 Paroi Jaune / 黄色岩壁/地貌特写 shader | 5 | 参考 | 用噪声导数生成 displacement，同时辅助法线和材质粗糙感。；主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。；体… |

## 案例详解

### #866 Paroi Jaune / 黄色岩壁/地貌特写 shader

- 原站：https://www.shadertoy.com/view/XdycWG
- 深读：[doc](../../../01-深读源文档/逐篇分析/XdycWG-Paroi_Jaune.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa）
- 技术标签：景深、CoC、Bokeh 与镜头采样、扭曲、弯曲、位移与非严格距离场、曝光、Tone Mapping、Gamma 与调色、卷积、模糊、Bloom 与邻域核
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。

**做法拆解**

### 当前代码阅读 工程由 Common、Buffer A、Buffer B、Buffer C、Image 组成。源码头部标注作者 anatole duprat / XT95 2018，许可为 CC BY-NC-SA 3.0，并提示该 shader 很慢，必要时可以关闭 Buffer A 里的 clouds。 Common 提供 noise()/noised()、hash、半球随机方向、tex3D()、bumpMapping() 和 ACES/filmic tone mapping 等基础工具。这里的重点是 noised() 返回噪声及导数，让后续 displacement 可以更自然地影响岩面法线。 Buffer A 是主渲染层。displacement(p) 使用导数 FBM 生成大尺度岩壁起伏，map(p) 近似为 p.y*.5 + displacement(p*.1)*10.3 的地形/墙面距离。ENABLE_CLOUDS 和 ENABLE_CLOUDS_SHADOWING 控制体积云和云影。主相机固定在 ro=vec3(-1,4.5,182) 附近，raymarch 约 128 步，在命中后计算 AO、soft shadow、bump mapping、sky color 和云层混合，并把颜色和 circle-of-confusion alpha 写出。 Buffer B 和 Buffer C 分别做横向/纵向 bloom blur。Image pass 根据 Buffer A 的 alpha 做 farBlur() 景深，再叠加 Buffer C 的 bloom、vignette 和 ACES tone…

**独特亮点**

用噪声导数生成 displacement，同时辅助法线和材质粗糙感。；主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。；体积云可以在主渲染阶段混合，也可以用开关控制性能成本。；bloom 分成横向和纵向两层，结构简单且便于调整半径。；ACES/filmic tone mapping 能让暖黄色岩壁和高光更稳定。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#911 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader、#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#501 Bridge / 单 pass raymarch 雪地桥梁场景

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束。
- 性能成本偏高，云层、云影、128 步 raymarch 和后处理叠加后不适合低端设备。
- 镜头固定，适合作为岩壁风格样本，不是完整开放地形系统。

### #142 Sphere mappings / 球面 UV/投影方案对比 shader

- 原站：https://www.shadertoy.com/view/4sjXW1
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sjXW1-Sphere_mappings.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：2 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_sphere_uv_projection_study_deep）
- 技术标签：本章核心技术
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个球面 UV/投影方案对比 shader。它用同一个程序网格函数分别测试 cube projection、triplanar、HEALPix 和 spherical coordinates，并把结果绘制在 ray-sphere 命中的球面与背景方向上。不同颜色和网格变形直接展示了各投影的 seam、极区压缩和面切换问题。 在学习地图里，它是“坐标映射本身就是技术点”的案例。它不靠材质和光照取胜，而是帮助学习者比较不同投影坐标如何改变同一张二维纹理。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 所有投影共享同一个高频程序网格，网格变形、断裂或混合模糊因而直接反映坐标映射差异。 2. 像素生成一条从相机出发的射线，时间和鼠标同时旋转相机起点与方向，使观察对象绕单位球转动。 3. 解析球求交判断像素是否命中单位球；命中时投影输入是球面位置，未命中时输入是归一化视线方向。 4. 立方体投影计算三个候选面坐标，再选择绝对值最大的方向轴，局部变形较小但面切换处有接缝。 5. 三平面投影按方向权重混合三张平面网格，接缝变软但对角方向会叠加和模糊。 6. HEALPix 根据纬度把球分成赤道区和极区；经纬投影则直接使用极角和方位角。 7. 模式每约 3.33 秒切换一次，同一球面与背景方向依次展示四种映射。 ### 关键算法 **1. 用同一程序网格做投影标尺。** [1] 计算 max(sin(50.3u),sin(50.3v))，任一轴接近波峰就形成亮线。它不是采样纹理，因此没有 mip、各向异性过滤和纹理边界条件，画面只比较映射形变。 **2. Dominant-axis 立方体投影。** [2] 为三个候选面构造二维比值： \[ u_x=(p_z/p_x,p_y/p_x),\quad u_y=(p_x/p_y,p_z/p_y),\quad u_z=(p_x/p_z,p_y/p_z) \] 随后选择 |p| 最大的轴。最大分量作分母能把被选面的比值限制在约 [-1,1]，但主轴相等处会突然切面。源码先算全部三组除法再选面，未选轴分量接近 0 时也可能产生无穷值，稳健实现应先选面再计算坐标。 **3. 三平面混合权重。** [3] 使用 normalize(max(0…

**独特亮点**

用程序网格可视化 UV，是检查投影变形和 seam 的最快方法。；Cubemap 投影便宜且局部变形可控，适合环境方向查找。；Triplanar 混合适合无 UV 表面，但不是严格球面贴图。；经纬映射最简单，但极点和 seam 需要单独处理。；同一 shader 内循环切换多种映射，非常适合做技术教学和视觉调试。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#58 Raymarched Surface Displacement / raymarched 纹理位移表面示例、#92 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader、#606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 这是投影学习 demo，不是完整贴图系统；没有过滤、mip seam 修正或边界 padding。
- HEALPix 实现用于展示思路，实际工程要根据数据格式和采样需求重写。
- Triplanar 权重存在零向量和非单位权重和问题，生产材质需要更稳健的 blend power 与归一化。

### #58 Raymarched Surface Displacement / raymarched 纹理位移表面示例

- 原站：https://www.shadertoy.com/view/4dj3Dw
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dj3Dw-Raymarched_Surface_Displacement.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：3 / 教程，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_raymarch_texture_displacement_deep）
- 技术标签：Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 raymarched 纹理位移表面示例。它把 box/sphere 等基础距离函数和 triplanar 纹理采样结合起来，用纹理红色通道给距离值增加小幅高度偏移；raymarch 命中、有限差分法线、环境遮蔽和软阴影都会受到这个扰动影响。最终简单几何呈现出粗糙、刻蚀、带细节的材质表面。 在学习地图里，它是“从光滑 SDF 到材质化 SDF”的基础案例。重点不是复杂模型，而是看懂纹理高度如何进入距离函数，并影响几何、法线和阴影。

**做法拆解**

### 当前代码阅读 相机使用 TEKF 风格的 camPolar，鼠标控制绕场景旋转。场景距离函数 getDist 只组合两个 box：一个中心方块和一个下方大盒体/地面。 真正的关键在 tex3D： 这是一个 triplanar 采样思路：没有传统 UV 时，根据法线朝向在 yz、xz、xy 三个投影平面之间混合纹理。法线越接近 x 轴，就越多使用 yz 平面；越接近 y 轴，就越多使用 xz 平面。这能让盒子、球体、SDF 表面都采到相对连续的纹理。 distSphere 和 distBox 都会在接近表面时计算 bump： 这一步把纹理红色通道当作高度，直接加到距离值上。对于 raymarch 来说，距离变大意味着射线会在稍远处命中，表面就像沿法线凸出来。BUMP_FACTOR 只有 .03，幅度不大，避免破坏 sphere tracing 的稳定性。 需要注意，box 的 normal = normalize(samplePos-boxPos) 只是近似，不是真正盒面法线。作者描述里也写了 sort of surface normal。这个近似让代码简单，但在立方体边角、侧面和凹凸方向上都不够准确。 raymarch 本身是标准 sphere tracing： 因为距离函数已经被纹理扰动，它不再是严格 SDF，所以步进仍然可能漏过细节；这个 shader 通过小 displacement 和较多步数降低风险。 法线 getNormal 对被扰动后的 getDist 做有限差分，因此最终光照会同时反映大几何和纹理 displacement。calcOcclusion 使用沿法线多次采样距离的环境遮蔽近似；c…

**独特亮点**

Triplanar 纹理采样适合无 UV 的 raymarch/SDF 表面。；小幅纹理位移可以直接加入距离函数，让粗糙度影响几何轮廓。；有限差分法线会自然包含距离函数里的纹理扰动。；位移进入 SDF 后，阴影和 AO 也会响应表面细节，比纯 normal map 更整体。；位移幅度要小于主要几何尺度，否则 sphere tracing 的安全步长会被破坏。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#334 Menger Sponge Variation / 木纹化的 Menger 分形走廊、#189 Steel Lattice / raymarched 钢铁晶格通道、#472 Bacterium / 显微镜风格 SDF 细菌场景、#794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader

**边界与注意**

- 距离函数被纹理扰动后不再严格保守，位移过大可能导致穿透和漏采样。
- box 法线只是从中心指向采样点的粗略方向，不是真正面法线。
- 视觉强依赖外部纹理，本地渲染必须正确绑定 iChannel0。

### #318 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景

- 原站：https://www.shadertoy.com/view/ldl3zN
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldl3zN-Piano.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：5 / 参考，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Piano 是一个用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景。它的价值在于展示如何把重复琴键、简单家具、程序纸张纹理、木地板 bump 和窗光阴影组合成完整室内画面。受源码限制，它只应作为本地教育分析和技术索引，不进入可复用代码或训练素材池。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，依赖一张噪声/纹理输入，复杂度 medium。源码头部有严格使用限制，包括不能托管、分发、改作、用于商业/非商业项目、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。 主要技术归类为：restricted educational reference、SDF hard-surface modeling、procedural interior scene、repeated piano keys、wood/floor material synthesis、sheet music procedural texture、soft shadow/AO、single reflection bounce。 - GLSL 行数：494 - GLSL 字节数：14070 - 主要函数名：obj1 到 obj8, map, raycast, calcNormal, softshadow, calcAO, calcEdges, calcColor, pianoColor, floorColor, paperColor, benchColor, boxmap - bufferReads: 0 - textureSamples: 8 - loops: 7 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 11 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---…

**独特亮点**

大量重复小物件可用 opRepLim 限制重复范围，例如琴键。；SDF 场景中返回材质 id，后续统一进入 calcColor 分发表面逻辑。；纸面细节可以用高频正弦和噪声纹理生成，不一定需要真实乐谱贴图。；窗框阴影可以在光源投影平面上用几何 mask 近似，成本低但氛围强。；一次反射 bounce 已足够表现抛光木面，不必做完整 path tracing。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#501 Bridge / 单 pass raymarch 雪地桥梁场景、#472 Bacterium / 显微镜风格 SDF 细菌场景、#866 Paroi Jaune / 黄色岩壁/地貌特写 shader、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

**边界与注意**

- 源码头部明确限制托管、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析。
- 依赖纹理输入，缺失时木纹、墙面和地板细节会明显变弱。
- 建模是手工 SDF 拼装，增加更多真实钢琴细节会迅速增加编译和运行成本。

### #886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景

- 原站：https://www.shadertoy.com/view/XldSDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/XldSDs-Mobius_Object.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

**做法拆解**

### 当前代码阅读 单 Image pass，主体由 Mobius(q) 构造。函数先把点投到 xz 平面求角度 a=atan(p.z,p.x)，再把点沿 toroidal radius 扫到局部坐标：p.xz *= r2(a)，p.x -= toroidRadius，接着 p.xy *= r2(a*polRot) 做 poloidal 方向扭转。这样相当于一个截面沿圆环路径扫掠，同时绕自身翻转。 Mobius 物体分两部分。rail section 对连续局部坐标做 p=abs(abs(p)-.25)，生成四条平行轨道，并用 makeshift octagon SDF 控制截面。repeat ring section 则把圆周角量化为 ringNum=32 个 cell，用 cell 中心角 ia 重新构造局部坐标，生成不连续的方形环横梁。mObjID=step(ring,rail) 保留 rail 与 ring 的材质区别，两者用 smin 轻微融合。 环境地形由 terrain(p) 生成。它用 Nimitz 风格 triangle function tri(fract(x)-.5) 多层折叠/旋转，得到锯齿岩石高度。map 将 Mobius 物体放到 p.y - terrain(p) 的地面上，并用 smax 做出一个平坦基座区域。 渲染部分是完整 SDF raymarch：trace 96 步，getNormal 同时计算几何 edge，terrain 额外使用 Voronoi doBumpMap 做凹凸，物体/地面都用 triplanar texture 和 texBump。光照包括 soft sha…

**独特亮点**

莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。；连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quantize 上区分。；objID 和 mObjID 分层记录命中部件，方便同一 SDF 场景做不同材质。；地形与主体可以用 smooth max/min 做基座融合，而不需要额外模型。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#472 Bacterium / 显微镜风格 SDF 细菌场景、#501 Bridge / 单 pass raymarch 雪地桥梁场景、#993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 作者说明拓扑命名不严格，文档应按“Mobius-based object”理解。
- 大量纹理 bump、Voronoi bump、soft shadow 和 AO 让单 pass 成本偏高。
- 场景风格受输入纹理影响明显。

### #911 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader

- 原站：https://www.shadertoy.com/view/Xs33Df
- 深读：[doc](../../../01-深读源文档/逐篇分析/Xs33Df-Desert_Canyon.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_path_canyon_log_bisection_quality）
- 技术标签：扭曲、弯曲、位移与非严格距离场、运动模糊、重投影与时域屏幕效果、完整 Demo 的模块、镜头与叙事组织
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡谷质感。

**做法拆解**

### 当前代码阅读 单 Image pass。场景由 path(z) 控制，它用两组不同频率和振幅的正弦函数决定峡谷/隧道中心线。map 先做一个带正弦起伏的地表高度，再把点的 xy 减去 path(p.z)，得到沿 z 方向弯曲的局部隧道坐标。隧道项 tnl 和地形项 d 用 smooth max 合并，因此峡谷会自然切入丘陵。 追踪使用 logBisectTrace，先按距离推进，一旦符号跨越但没直接命中，就在前后区间里做二分。这适合这种带洞穴、岩面凹凸、细节贴图的“顽固表面”。命中后通过三平面纹理 bump 给岩石增加颗粒，用 soft shadow、曲率、AO 和 sky/fog 做日间峡谷光照。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡谷质感。 学习要点： - 对“沿路径延伸”的洞穴/峡谷，可以先用 path(z) 把空间变成局部隧道坐标。 - 地面高度场和隧道距离场用 smooth max 融合，能得到自然切入感。 - 符号跨越后的二分修正很适合有凹凸细节的 SDF/高度混合场。 - 沙岩质感主要来自三平面 bump、曲率暗化和低频地形起…

**独特亮点**

对“沿路径延伸”的洞穴/峡谷，可以先用 path(z) 把空间变成局部隧道坐标。；地面高度场和隧道距离场用 smooth max 融合，能得到自然切入感。；符号跨越后的二分修正很适合有凹凸细节的 SDF/高度混合场。；沙岩质感主要来自三平面 bump、曲率暗化和低频地形起伏的叠加。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#866 Paroi Jaune / 黄色岩壁/地貌特写 shader、#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#501 Bridge / 单 pass raymarch 雪地桥梁场景、#993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 源码含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 许可声明；复用要遵守非商业和相同方式共享要求。
- 场景是假想峡谷，作者也说明并不遵守真实物理地质。
- 路径和相机绑定较紧，想做自由漫游需要重构 path 与 camera。

### #334 Menger Sponge Variation / 木纹化的 Menger 分形走廊

- 原站：https://www.shadertoy.com/view/ldyGWm
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldyGWm-Menger_Sponge_Variation.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_fractal_reflection）
- 技术标签：扭曲、弯曲、位移与非严格距离场、Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Menger Sponge Variation 是一个木纹化的 Menger 分形走廊。它用四层改造过的 void-cube 公式生成重复孔洞结构，再通过 tri-planar 木纹、AO、软阴影和一次廉价反射把抽象分形变成可读的木质空间。适合学习“分形 SDF 如何材质化”和“反射不完整但视觉足够”的取舍。

**做法拆解**

### 当前代码阅读 代码结构为单 Image pass，依赖一张木纹/噪声纹理，复杂度 medium。map 是四层 Menger 变体：前两层接近普通 void cube 重复，第三层用二分空间制造变化，第四层增加细小孔洞。raymarch 命中后使用 tri-planar 纹理采样和一次短反射追踪。 主要技术归类为：Menger sponge variation、fractal SDF、sphere tracing、tri-planar wood texturing、cheap reflection raymarch、AO、soft shadow、barrel-distorted camera。 - GLSL 行数：379 - GLSL 字节数：14086 - 主要函数名：map, trace, refTrace, normal, calculateAO, softShadow, tex3D, sminP, mainImage - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 3 - raymarchMentions: 3 - sdfMentions: 23 - lightingMentions: 19 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/1f7dca9c22f324751…

**独特亮点**

Menger 类距离场可逐层 max 叠加挖洞，每层尺度不必都严格除以 3。；对程序分形加贴图时，tri-planar 比手写 UV 更稳。；反射可以只短步数 raymarch，并降低权重，用视觉近似换性能。；远处命中阈值随距离增大能减少深处结构的过采样。；内部重复结构可用 mod 后的局部坐标做材质分区。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#58 Raymarched Surface Displacement / raymarched 纹理位移表面示例、#189 Steel Lattice / raymarched 钢铁晶格通道、#911 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader

**边界与注意**

- 依赖本地纹理输入；没有这张 texture 时木质感会明显下降。
- 分形结构容易 alias，尤其在远处中心孔洞区域。
- 反射不是物理正确，只是二次短 raymarch 的视觉补光。

### #472 Bacterium / 显微镜风格 SDF 细菌场景

- 原站：https://www.shadertoy.com/view/MdBSDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/MdBSDt-Bacterium.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：距离场重复、格元实例化与局部坐标、屏幕导数、像素覆盖率与抗锯齿
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Bacterium 是一个显微镜风格 SDF 细菌场景。它用重复胶囊体和带刺球体构造生物阵列，用三平面纹理与 bump map 塑造绿色半透明质感，并在 raymarch 中记录候选交点改善抗锯齿。适合学习 SDF 生物体、空间重复、无 UV 纹理贴附和 raymarch AA。

**做法拆解**

### 当前代码阅读 单 Image pass，使用一张 texture 做三平面/立方体式表面纹理和 bump。spikedBall 用空间重复和角度重复 rep 生成带刺球体；capsules 在 4 单位网格中重复胶囊体，并按 cell id 和时间旋转，制造漂浮细菌阵列。map 取 spiked ball 和 capsule 的最小距离。 normal 对距离场做差分；cubeMap 根据法线权重采样 p.yz/p.xz/p.xy 三个平面，得到没有 UV 的表面纹理；bumpMap 再从纹理梯度扰动法线。shade 在绿色和黄色之间按纹理值混色，并用视角项强调边缘亮度，远距离用 exp(-.008*t*t) 衰减。 mainImage 的 raymarch 部分实现了 eiffie 风格的抗锯齿辅助：在 march 过程中记录几个可能越过细薄结构的位置到 stack，命中后用这些候选点重新混合 shading，减轻小物体边缘闪烁和锯齿。 ### 教学拆解建议 - 抽一页“胶囊 SDF -> 重复细菌群 -> 三平面 bump”的步骤图。 - 记录 eiffie AA 方法与普通 supersampling 的差别。 - 与 Larval 区分：Bacterium 是具体生物形体阵列，Larval 是 KIFS 抽象有机分形。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：空间重复、镜像、折叠与分形距离估计、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习…

**独特亮点**

胶囊体是细菌、虫体、管状生物的基础 SDF。；对角度做 mod 可以快速生成放射状刺结构。；三平面 texture 采样适合给程序几何增加表面细节。；用 texture 梯度扰动法线，可以在低几何复杂度下增加有机质感。；raymarch 过程中保存边缘候选点，有助于给细小重复结构做抗锯齿。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#189 Steel Lattice / raymarched 钢铁晶格通道、#318 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景

**边界与注意**

- 物体之间没有碰撞避让，源码注释也说明 collision avoidance 仍需改进。
- 生物运动主要是 cell 内旋转，不是真实流体或粒子模拟。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。

### #501 Bridge / 单 pass raymarch 雪地桥梁场景

- 原站：https://www.shadertoy.com/view/Mds3z2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mds3z2-Bridge.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、模块化 SDF 场景、材质 ID 与镜头组织、程序地形、LOD 与大尺度景观
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Bridge 是一个单 pass raymarch 雪地桥梁场景。它用 SDF 组合桥梁结构，用噪声纹理生成雪地高度和树林分布，再通过软阴影、AO、云影、雾化和后处理塑造完整冬季环境。适合学习 SDF 场景组织、程序地形与三平面纹理采样，但受源码版权限制，只应作为本地分析案例。

**做法拆解**

### 当前代码阅读 单 Image pass，使用 3 个 texture 输入：石材/噪声/法线或扰动纹理。bridge 用 SDF 组合出桥体、拱、栏杆、柱子和球形装饰，桥面拱形由 cos(pi*z/20) 控制。terrain 从纹理噪声生成雪地高度，并为桥下河道/低洼区做形状修正。trees 在远处网格中按纹理随机种树，用 cone-like SDF 形成林线。 map 按 terrain、bridge、水面、trees 组合距离和材质 id。raycast 是标准 sphere tracing；calcNormal 用四面体采样估算法线；softshadow 和 calcOcc 提供软阴影与 AO。shade 根据材质 id 分配雪地、石桥、水面等材质，并用 texturize 做 biplanar / triplanar 风格采样，减少 UV 展开需求。 天空与云影也来自 texture noise：背景先生成蓝天和太阳光，再用 iChannel1 做云层混合；地表光照会乘以 cloudShadow，让云影影响桥和雪面。 ### 教学拆解建议 - 在手册中只保留结构分析和本地复核路径，明确授权限制。 - 拆出 map -> raycast -> shade -> cloudShadow/post 的流程图。 - 和可自由复用的桥/建筑 SDF 案例分开放置，避免误导后续改写。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心…

**独特亮点**

用材质 id 随距离一起返回，能让 map 同时服务 raymarch 和 shading。；桥梁这类硬表面可用 box、sphere、cone 与重复 mod 组合出栏杆细节。；Terrain、主体模型、水面和树木分层进入 map，便于逐项加 bounding volume 优化。；三平面纹理采样适合给 SDF 模型贴石材/雪地，不需要显式 UV。；云影可以通过把世界点投射到高空纹理坐标来近似，成本比真实云体阴影低。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader、#318 Piano / 用 SDF 建出室内钢琴、凳子、地板、墙面和乐谱的硬表面场景

**边界与注意**

- 源码明确禁止复制、分发、商用、NFT 和 AI 训练；知识库只保留分析摘要和本地复核路径。
- 纹理输入强绑定，换资源会显著改变桥面和雪面质感。
- 场景是手调构图，桥模型和地形比例耦合紧密，复用时需要重建尺度。

### #993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

- 原站：https://www.shadertoy.com/view/XtyGzc
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtyGzc-Desert_Passage.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：程序地形、LOD 与大尺度景观
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿正弦路径前进的沙漠洞穴 raymarch 场景。它用 gyroid 生成洞体，用快速 cellular tile 破坏洞壁规则性，再通过路径同步相机、岩石纹理 bump、雾和暖色光照做出沙岩通道的深度感。

**做法拆解**

### Pass 与数据流 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: 岩石/砂岩纹理 | 最终沙漠洞穴通道画面 | 这是单 Image pass 的 path-synchronized cave。path(z) 是数据流中心：相机 ro、观察点 lookAt 和 map() 内部的局部坐标都使用同一条正弦路径，所以通道转弯时几何和镜头不会脱节。map() 先生成 gyroid-like 洞体基底，再把当前点拉回路径局部坐标，组合椭圆通道、地面、屋顶截断和 surfFunc() 岩壁扰动。 命中后，渲染层继续按“大形、函数细节、贴图细节、空气”分层：trace() 最多 128 步推进；normal() 做四面体法线；softShadow() 与 calcAO() 给洞壁接触阴影；tex3D() / bump 使用输入岩石纹理增加近景粗糙度；mist 和暖色天空负责远处深度。它继承了 Dry Rocky Gorge 的路径空间思想，但更偏封闭洞穴和岩壁细节，而不是开阔峡谷截面。 ### 核心函数与带注释代码 path(z) 是这条 shader 的学习入口。它返回 z 截面上的通道中心偏移，x 方向大幅摆动，y 方向小幅起伏；如果只让相机走这条线，而 map() 不用它，画面会变成镜头穿过静态洞穴。 cellTile() 是低成本 cellular 近似。它在一个 tile 中放四个固定对象，通过旋转和取最小距离制造蜂窝状岩壁；没有完整 Voronoi 的邻域搜索，…

**独特亮点**

通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。；直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 cellular 岩壁。；地形/洞穴适合把 SDF 大形、函数 bump、纹理 bump 分成三层处理。；雾和天光反射能掩盖远处 marching 误差，并增强尺度感。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#501 Bridge / 单 pass raymarch 雪地桥梁场景、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader、#866 Paroi Jaune / 黄色岩壁/地貌特写 shader

**边界与注意**

- 场景强依赖固定 forward camera，换视角后构图不一定成立。
- cellular tile 是视觉近似，不是真实 Voronoi，局部重复可能可见。
- 单 pass 中包含 SDF、纹理、bump、雾和光照，调参耦合较重。

### #140 Abstract Plane / 随机 3D tile 抽象地表 shader

- 原站：https://www.shadertoy.com/view/4sGSRV
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sGSRV-Abstract_Plane.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：实体玻璃、内部追踪、Beer 吸收与色散、镜面反射、环境贴图与二次射线、扭曲、弯曲、位移与非严格距离场、Voronoi、Worley 与最近特征点搜索、高度场步进、割线与单值表面求根
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到弯曲平面上，叠加 triplanar 纹理、bump、AO、曲率阴影和假环境反射。

**做法拆解**

### 当前代码阅读 这是单 pass raymarch。drawObject 对重复域内的局部坐标做距离度量，cellTile 在同一 tile 里放四个变换后的 object，然后取最大/次大与最小/次小差值，得到类似二阶 Voronoi 的 beveled 区域边界。cellTileColor 复用同样逻辑，根据最近 object id 给局部区域染红或保持灰色。 map 把这个 tile 值作为扰动叠到一个沿 z 前进的 warped plane 上。命中后用中心差分 normal、tri-planar texture、texture bump、AO、曲率阴影、两个跟随相机的点光和伪 environment map 合成。相机沿 path(z) 正弦曲线前进，所以平面像不断向前铺开。 ### 教学拆解建议 - 标签建议：二阶距离差、beveled Voronoi、抽象平面、triplanar bump、伪环境映射、路径相机。 - 教学中应强调它不是自然地形，而是 tile-based abstract surfacing。 - 可与普通 Voronoi、cellular bump、crystal surface 案例建立索引。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。 学习说明： 一个随机 3D tile 抽象地表 shader。它在重复空间里用四个局部形状做二阶距离差，生成带倒角的 Voronoi/晶体块，再把它作为高度扰动铺到…

**独特亮点**

二阶距离差可以快速得到 beveled tile/晶体边界，比单纯最近点 Voronoi 更有厚度。；同一 tile 函数既可返回高度，也可返回 cell id 做局部配色。；伪环境映射不一定采 cubemap；把反射方向送入同类 3D 函数也能给抽象材质补光。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#334 Menger Sponge Variation / 木纹化的 Menger 分形走廊、#866 Paroi Jaune / 黄色岩壁/地貌特写 shader、#911 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader

**边界与注意**

- 依赖一张纹理做 triplanar bump/color。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #189 Steel Lattice / raymarched 钢铁晶格通道

- 原站：https://www.shadertoy.com/view/4tlSWl
- 深读：[doc](../../../01-深读源文档/逐篇分析/4tlSWl-Steel_Lattice.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Soft Shadow 与方向可见度步进、火焰、等离子与燃烧密度场、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构。

**做法拆解**

### 当前代码阅读 单 Image pass，输入两张纹理。map 用 sminP(length(p.xy), length(p.yz), length(p.xz)) 一类公式构造三轴互穿的管线晶格，再通过旋转/重复形成通道。raymarch 负责求交，getNormal、calculateAO、softShadow 做基础几何光照。 表面细节由 tex3D 三向纹理投影、bumpSurf3D 和 doBumpMap 生成；curve 估计局部曲率，blackbodyPalette 把反射纹理转换成暖红热光。整体是 Shane 常见的“距离场结构 + triplanar bump + AO/soft shadow + 后期调色”管线。 ### 教学拆解建议 - 标签建议：SDF lattice、三轴管线、smooth min、triplanar texture、函数 bump、曲率、blackbody afterglow。 - 可在手册中拆出 map 的三段组合，展示大结构和细孔洞如何混合。 - 输入纹理应在前端索引里保留，因为材质观感严重依赖 iChannel0/iChannel1。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、PBR、BRDF、粗糙度与金属度。难度 4，定位：核心样本。 学习说明： 一个 raymarched 钢铁晶格通道。它用三轴距离组合生成互穿管线，再加三向纹理投影、bump、AO、软阴影和黑体调色，得到暗红工业金属结构…

**独特亮点**

length(p.xy/yz/xz) 的组合能快速构造三轴管线晶格。；三向投影纹理适合无 UV 的 SDF 金属表面。；曲率可用于控制磨损、热光或边缘反射强度。；黑体色板能把灰度反射值自然映射到钢铁加热的橙红色。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#334 Menger Sponge Variation / 木纹化的 Menger 分形走廊、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#472 Bacterium / 显微镜风格 SDF 细菌场景、#58 Raymarched Surface Displacement / raymarched 纹理位移表面示例

**边界与注意**

- 单 pass 包含 tracing、bump、AO、shadow 和调色，成本中等偏高。
- 外部纹理强烈影响金属表面，资源替换需要重新校正 bump/反射。
- 场景重复结构密集，低分辨率下容易出现细节噪声。

### #92 Bumped Sinusoidal Warp / 正弦反馈 warp 的 bump mapped 平面 shader

- 原站：https://www.shadertoy.com/view/4l2XWK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4l2XWK-Bumped_Sinusoidal_Warp.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Domain Warp、湍流与嵌套噪声、Diffuse、Specular、Rim 与经验补光、镜面反射、环境贴图与二次射线
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个正弦反馈 warp 的 bump mapped 平面 shader。它用多层 sin/cos 坐标反馈生成高度场，再用差分法线和点光源把二维纹理渲染成金属浮雕般的褶皱表面。

**做法拆解**

### 整体流程伪代码 ### 逻辑梳理 1. 屏幕坐标直接被当作 z=0 平面上的表面位置；代码保留了射线追平面的注释版本，但实际没有执行几何求交。 2. W 把坐标放大后做三轮正弦/余弦自反馈，每一轮都读取上一轮已经改变的 p.yx，再放大 1.3。 3. 高频抖动轻微打破规则条纹，mod(p,2)-1 把坐标折回 [-1,1] 单元；该向量长度乘 1/sqrt(2) 后成为 0 到 1 的程序高度。 4. 当前点、左邻点和下邻点各采一次高度，有限差分得到二维坡度，再把坡度加到朝向观察者的平面法线上。 5. 同一个扭曲向量还以 1/8 强度偏移外部纹理坐标，让颜色纹理跟随凹凸略微弯曲，但不会完全碎裂。 6. 移动点光的漫反射和镜面高光读取扰动法线，高度本身再压暗沟槽；最后叠加蓝色伪环境反射和平方根亮度校正，形成湿润金属浮雕。 ### 关键算法 **1. 三轮正弦坐标自反馈。** 伪代码中的 [1] 复用多级域扭曲中的迭代反馈形式。源码每轮都交叉读取 p.yx： 交换 x/y 让横向位置影响纵向位移、纵向位置影响横向位移，1.57 约等于半个 π，使两分量错相；第二条正弦又读取第一条已经修改过的坐标。循环固定为 3 次，不存在收敛判断；迭代数和 1.3 共同决定频率增长与成本，继续增加会迅速把褶皱压到像素以下。 **2. 抖动与周期折回。** 伪代码中的 [2] 先用 fract(sin(p+常量)*5e5) 添加幅度约 ±0.015 的细小抖动，再执行： 折回后每个分量位于 [-1,1)，图案以局部单元重复。坐标跨单元边界时分量会从接近 1 跳到 -1，但后续取向量长度会消除单分量翻转的符号突变，同时保留导数方…

**独特亮点**

多轮 p += sin/cos(p.yx) 能快速生成流动褶皱。；高度场不一定要存纹理，可以从 warp 函数实时计算。；bump mapping 加强高光后，可以让平面看起来像真实雕刻表面。；少量 jitter 可减轻高频区域的规则锯齿。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#140 Abstract Plane / 随机 3D tile 抽象地表 shader、#189 Steel Lattice / raymarched 钢铁晶格通道、#606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader

**边界与注意**

- 轮廓仍是平面，近边缘或大视差下不会有真实几何遮挡。
- 材质观感高度依赖光照方向和高光参数。
- 结构是抽象 warp，不对应可控物体形状。

### #606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader

- 原站：https://www.shadertoy.com/view/MsX3RH
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsX3RH-The_Cave.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_triplanar_cave_raymarch_texture_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个程序洞穴 raymarch 与三平面纹理材质结合的 shader。它用多条随 z 摆动的 2D tunnel field 叠加出洞穴网络，沿相机路径 raymarch 找到阈值边界，再用有限差分估计几何法线；表面材质通过三平面纹理和 normal map 混合获得粗糙岩壁细节，并用简单阴影和中心 wisp 增强穿行感。 在学习地图里，它是“如何让程序 raymarch 场景有真实材质”的案例。洞穴几何本身并不复杂，关键是纹理投影、normal map、三平面混合和阴影如何让抽象场变成岩石空间。

**做法拆解**

### 当前代码阅读 源码是单 Image pass，输入有三张纹理，分别用于不同投影方向的纹理和 normal map。核心不是传统 map(p) 返回 signed distance，而是 Dist2D(pos) 通过多个随 z 变化的 2D tunnel field 叠加出洞穴截面。 Position(z,a,b,c,d) 用 sin(z*a)*b + cos(z*c)*d 生成某条隧道中心线在某个 z 切片上的 xy 位置。Position3D(time, ...) 把它扩展为三维路径。相机和光源都沿类似的路径前进，因此画面像在弯曲洞穴中穿梭。 Distance(p, ..., r) 对单条 tunnel 做横截面贡献： 它不是常见的“距离越近值越小”的 SDF，而是中心附近值更高、远离中心值更低的场。Dist2D 把十条不同参数的 tunnel 贡献加起来，形成复杂洞穴网络。raymarch 时通过 Dist2D(Pos) < threshold 判断进入目标壁面/边界区域，之后用 6 次二分回退提升命中精度。 法线通过三维有限差分估计： 这给出的是洞穴大形的几何法线。随后代码计算 tpn 作为 triplanar blend vector：根据法线的 x/y/z 分量决定更多采样哪一个投影平面，减少普通 UV 展开在洞穴这种复杂表面上的拉伸问题。 nmap(t, sampler2D tx, float str) 从纹理亮度差估算法线。主函数分别对 tuv.yz、tuv.xz、tuv.xy 采样三组 normal map，并且用正负坐标双采样减少接缝： 最终 nn = normalize(nmx*tpn.…

**独特亮点**

洞穴/隧道可以按 z 切片定义 2D 中心线场，再沿 z 方向推进相机。；固定步进 + 二分回退适合非标准距离场，尤其当函数不是严格 SDF 时。；Triplanar mapping 可以给无 UV 的 raymarch 表面贴上纹理。；正负坐标双采样能缓解某些重复纹理在投影边界的接缝。；几何法线和 normal map 法线分层处理，比只靠几何差分更容易表现岩壁细节。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#501 Bridge / 单 pass raymarch 雪地桥梁场景、#993 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景、#866 Paroi Jaune / 黄色岩壁/地貌特写 shader

**边界与注意**

- 依赖三张外部纹理，本地数据库要把它归为 texture-dependent 案例。
- Dist2D 不是严格 SDF，所以 march 参数和 threshold 比较经验化。
- 纹理和 normal map 决定了大量视觉质量，替换素材会显著改变效果。

### #794 DVD Bounce / 把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader

- 原站：https://www.shadertoy.com/view/wtcSzN
- 深读：[doc](../../../01-深读源文档/逐篇分析/wtcSzN-DVD_Bounce.md)
- 学习位置：06 光照、材质与透明介质 / 差分凹凸、Triplanar 与无 UV 纹理投影
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：音频纹理、频谱分析与音画映射、Shaping、阈值、Mask 与图层混合、纹理坐标、过滤、LOD 与重采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。

**做法拆解**

### 当前代码阅读 dvd_d、dvd_v、dvd_c 和 dvd 用 2D SDF 拼出 DVD 字样和下方椭圆盘。calcHitPos 根据移动向量、方向和画面尺寸计算上一次/下一次撞墙位置，drawHit 和 drawReflectedHit 把这些碰撞点画成扩散波纹。flip 与 ref 把坐标按屏幕边界折叠，形成多次反射后的路径感。 最终画面分两层：前景是当前弹跳位置处清晰的 DVD logo，背景是由历史碰撞位置、镜像空间和调色函数 spectrum/pal 生成的柔化光带。这让一个很简单的屏保规则变成了带有波传播和反射错觉的视觉系统。 ### 教学拆解建议 - 教学书中和 2D SDF UI、event ripple、analytic motion 放在交互/小系统章节。 - 可补“无限直线运动通过 mirror cell 折叠成屏幕反弹”的图解。 - 前端标签建议补 analytic-bounce-motion、event-ripple-heightfield、sdf-logo-reference。 ### 学习拆解与改写 主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：坐标系统、时间驱动与调色。难度 2，定位：案例样本。 学习说明： 一个把 DVD 屏保弹跳扩展成彩色碰撞波纹的 2D shader。它用 SDF 绘制 logo，用解析公式计算边界撞击点，并通过镜像坐标和扩散波形生成模糊反射轨迹。 学习要点： - DVD 标志由 2D SDF 字形和椭圆盘组合出来，适合学习如何不用贴图也能拼出简单 logo 或 UI 标记。 - flip 把无限直…

**独特亮点**

2D logo 可以直接由 SDF 字形组合出来，不必依赖贴图。；对边界碰撞做解析求解，比逐帧积分更稳定。；镜像坐标能自然表现屏幕边界反射。；把“事件点”画成波纹，可以让简单运动留下丰富历史感。

**学习动作**

- 在源码中定位“差分凹凸、Triplanar 与无 UV 纹理投影”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#58 Raymarched Surface Displacement / raymarched 纹理位移表面示例、#606 The Cave / 程序洞穴 raymarch 与三平面纹理材质结合的 shader、#886 Mobius Object / 莫比乌斯拓扑装置的 SDF 场景、#334 Menger Sponge Variation / 木纹化的 Menger 分形走廊

**边界与注意**

- 源码中未看到明确许可声明。
- DVD 标志本身涉及真实品牌/格式标识，后续用于素材库时应作为复刻/致敬类处理。
- 视觉重点是屏保运动和碰撞痕迹，不适合归为一般 logo shader。
