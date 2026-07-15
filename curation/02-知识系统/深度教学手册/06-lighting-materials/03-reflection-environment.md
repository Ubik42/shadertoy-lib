# 6.3 镜面反射、环境贴图与二次射线

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

理解 reflect、环境采样、粗糙反射和有限反弹。

## 学习定位

### 要掌握的概念

- 镜面反射、环境贴图与二次射线
- 理解 reflect、环境采样、粗糙反射和有限反弹。

### 练习目标

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #104 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_ray_tracing_tutorial） | 带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一… | [doc](../../../01-深读源文档/逐篇分析/4ljGRd-Annotated_Ray_Tracing.md) |
| #426 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械... | 已深读，已有二次复查记录（reviewed_visual_and_code） | Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环… | [doc](../../../01-深读源文档/逐篇分析/lt3cz7-Polyhedral_Gears.md) |
| #899 Crystal Drops / 多 pass 透明液滴光学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_texture_input） | Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色… | [doc](../../../01-深读源文档/逐篇分析/XlSBRW-Crystal_Drops.md) |
| #81 Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。 | [doc](../../../01-深读源文档/逐篇分析/4dt3zn-Raymarched_Reflections.md) |
| #293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。 | [doc](../../../01-深读源文档/逐篇分析/ld2GRz-Metaballs_-_Quintic.md) |
| #463 Fake glints / 伪 glints 材质 demo | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa） | 一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。 | [doc](../../../01-深读源文档/逐篇分析/Md2Xzm-Fake_glints.md) |
| #771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。 | [doc](../../../01-深读源文档/逐篇分析/wlVSDK-Danger_Noodle.md) |
| #614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar... | 已深读，已有二次复查记录（reviewed_visual_and_code_commented_tile_dna_raymarch_deep） | GCLH [Commented] 是一个注释友好的 SDF 地砖 + DNA helix raymarch 场景。它用 mod 重复圆角盒生成厚地砖，用高度相关旋转生成双螺旋 DNA，再通过路径相机、鱼眼投影、AO、cubemap 环境反… | [doc](../../../01-深读源文档/逐篇分析/Mt33W2-GCLH_Commented_.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：12 个。先读 #621 DragonBall / 极简透明橙色球 SDF shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#81 Raymarched Reflections / 清晰的 raymarch 反射教学场景，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 解析射线求交：1 个。先读 #104 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader，比较相机射线构造、解析求交公式、命中信息返回方式，以及解析几何何时比 raymarch 更稳定。
- 反射、折射与透明介质：1 个。先读 #632 Playing marble / 玻璃弹珠/大理石球 shader，比较 Fresnel 权重、反射源、折射路径、吸收/厚度、高光和环境贴图在不同复杂度下的取舍。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验 | 已深读，建议二次审计（reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep） | Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、F… | [doc](../../../01-深读源文档/逐篇分析/lstXRl-Ray_Marching_Experiment_43.md) |

本章学习目标：理解 reflect、环境采样、粗糙反射和有限反弹。

## 本章技术分布

- Shader 数量：14
- 难度范围：2-5
- 角色结构：核心 4，案例 3，进阶 3，参考 2，教程 2
- 预览能力：完整可预览 14
- 整理质量：初次深读 14，二次复查 12，二次审计候选 9

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Sphere Tracing、命中条件与法线估计 | 7 |
| 光学界面、折射、Fresnel 与全反射 | 6 |
| SDF 基元与距离函数语义 | 4 |
| 材质载荷、对象装配与复杂 Map 查询 | 3 |
| 扭曲、弯曲、位移与非严格距离场 | 3 |
| Diffuse、Specular、Rim 与经验补光 | 3 |
| Soft Shadow 与方向可见度步进 | 3 |
| 实体玻璃、内部追踪、Beer 吸收与色散 | 2 |
| fBM、Ridged 与多频分形信号 | 2 |
| GGX 微表面、PBR 与环境光照 | 2 |
| 波面、海洋、水滴与水面光学 | 1 |
| 多层透明、Alpha 顺序与薄表面合成 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（12）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 Sphere Tracing、命中条件与法线估计、光学界面、折射、Fresnel 与全反射、SDF 基元与距离函数语义。 本章目标仍然是：理解 reflect、环境采样、粗糙反射和有限反弹。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #621 DragonBall / 极简透明橙色球 SDF shader | 2 | 案例 | 单球材质实验可以先从 cubemap reflection/refraction 开始。；屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。；… |
| #407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验 | 2 | 案例 | 空心球壳可以用 max(-inner, outer) 快速表达。；同一张位移纹理用不同尺度采样，可得到外层大结构和内层小裂片。；对半透明/玻璃感，cubemap 反射 + 折射是… |
| #81 Raymarched Reflections / 清晰的 raymarch 反射教学场景 | 3 | 教程 | 反射射线可以使用更少步数和更松阈值，把成本控制住。；从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。；教学 shader 适合把成本取舍写得直白，后续… |
| #463 Fake glints / 伪 glints 材质 demo | 4 | 核心 | 微闪点不一定要真实求解微表面分布，可用噪声切向方向和高次幂高光近似。；fwidth(pos) 参与噪声坐标偏移，可以让 glints 与像素覆盖和视角变化绑定。；用两层频率和集中… |
| #614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar... | 4 | 进阶 | 教学场景的 map 可以很简单，复杂度放在几个清楚的 primitive 函数里。；DNA/绳索/螺旋结构可用“横截面随高度旋转”的方式构造。；反射不一定要递归多次，一次 rtr… |
| #36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习 | 3 | 案例 | pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景… |

## 案例详解

### #104 Annotated Ray Tracing / 带大量注释的基础 ray tracing 教学 shader

- 原站：https://www.shadertoy.com/view/4ljGRd
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ljGRd-Annotated_Ray_Tracing.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_ray_tracing_tutorial）
- 技术标签：Diffuse、Specular、Rim 与经验补光、球、平面、盒与解析最近命中、GGX 微表面、PBR 与环境光照
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

带大量注释的基础 ray tracing 教学 shader。它用 sphere/plane intersection、shadow ray、镜面反射 bounce、diffuse/specular 材质和 epsilon 偏移构建三球一地面的教学场景，适合作为实时 ray tracer 入门代码。

**做法拆解**

### 当前代码阅读 这是 single image pass 的基础 ray tracer，不是 Monte Carlo path tracer。代码用显式 struct 定义 ray、light、material、intersection、sphere 和 plane，然后手写 sphere/plane intersection 与多次镜面反射。 关键路径： - struct Ray、Light、Material、Intersect、Sphere、Plane 把教学概念拆得很清楚，适合初学者阅读。 - intersect(Ray, Sphere) 使用 ray-sphere 求交，返回距离、法线和材质；intersect(Ray, Plane) 使用 ray-plane 求交。 - trace(ray) 构造 3 个球和 1 个平面，按距离选择最近命中。球体位置会随 iTime 轻微运动。 - radiance(ray) 最多循环 max_bounces 次；每次命中后先计算 shadow ray，如果到光源方向无遮挡就加 diffuse 光照。 - 材质的 specular 决定 mask 保留多少反射能量，之后用 reflect(ray.direction, hit.normal) 生成下一条镜面反射 ray。 - miss 时返回 ambient 和一个硬编码 spotlight 高光，最后在 mainImage() 里做曝光和 gamma。 这个样本适合学习“ray tracing 基础数据结构与控制流”，比复杂 path tracer 更适合解释 intersection、shadow ray、ref…

**独特亮点**

把 Ray、Material、Intersect、primitive 分成结构体，有助于把 ray tracing 教程写清楚。；shadow ray 是最小直接光照遮挡模型：从命中点沿光源方向再 trace 一次即可。；镜面反射可先用固定 bounce 循环实现，再逐步扩展到随机采样 path tracing。；每次生成新 ray 时用 epsilon 沿方向挪开，能避免 self-intersection 黑斑。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习、#621 DragonBall / 极简透明橙色球 SDF shader、#463 Fake glints / 伪 glints 材质 demo、#81 Raymarched Reflections / 清晰的 raymarch 反射教学场景

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面或博文确认授权。
- 这是确定性 ray tracing，不含真实全局光、随机积分、BRDF 采样或降噪。
- 几何只覆盖 sphere 和 plane，材质也只有简单 diffuse/specular 混合。

### #426 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...

- 原站：https://www.shadertoy.com/view/lt3cz7
- 深读：[doc](../../../01-深读源文档/逐篇分析/lt3cz7-Polyhedral_Gears.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：平铺、极坐标、对称与重复图案、Soft Shadow 与方向可见度步进、fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Polyhedral Gears 可作为“在球面拓扑上铺设机械细节”的参考。复刻不必一开始照搬 884 行完整源码，可以先做：icosahedron 折叠坐标、一个可旋转齿轮 SDF、球面裁剪、对象 ID 材质；再逐步补小齿轮、软阴影、环境反射和边缘线。

**做法拆解**

### 当前代码阅读 代码结构是单 image pass 的大型 SDF raymarch，复杂度为 high，源码 884 行且编译压力较高。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter。 - GLSL 行数：887 - GLSL 字节数：32071 - 主要函数名：basis, calcAO, calcNormal, calculateAO, dist, dist2, dist3, envMap, fbm, hash, initBases, mainImage, map, noise3D, opIcosahedron, opIcosahedronWithPolarity, rot2, rotObj, softShadow, trace, trac…

**独特亮点**

先用空间折叠把球面区域归一到少数局部单元，再在局部坐标里画复杂零件。；用对偶多面体关系复用坐标系，避免为 pentagon 和 hexagon 分别写完整定位系统。；对复杂 SDF 物体保留 objID，渲染阶段可按部件切材质、边缘和高光。；极坐标重复适合做齿轮齿牙；旋转速度按半径比例倒数设定，能让不同大小齿轮更像咬合。；edge 来自 normal 采样时的二阶距离变化，可做机械件轮廓线和接缝压暗。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#899 Crystal Drops / 多 pass 透明液滴光学 shader

**边界与注意**

- 单 pass 内容很重，作者注释也提到编译时间和低帧率问题；工程复用时应拆分、降齿轮数量或烘焙部分结构。
- 这个 shader 没有外部素材依赖，但不代表简单：复杂度主要在坐标折叠、齿轮 SDF 和大量 map 调用。
- 齿轮咬合更偏视觉近似，局部边界靠手调参数对齐；如果要做精确机械仿真，需要独立约束系统。

### #899 Crystal Drops / 多 pass 透明液滴光学 shader

- 原站：https://www.shadertoy.com/view/XlSBRW
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlSBRW-Crystal_Drops.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_texture_input）
- 技术标签：景深、CoC、Bokeh 与镜头采样、实体玻璃、内部追踪、Beer 吸收与色散、Sphere Tracing、命中条件与法线估计、波面、海洋、水滴与水面光学、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass buffer 2，image 1；input buffer 2，cubemap 1；预览 完整可预览

**为什么读它**

Crystal Drops 是一个多 pass 透明液滴光学 shader。它用 metaball SDF raymarch 出晶体水滴，通过 cubemap 做环境折射/反射，再把深度交给后处理 pass 生成锐化、景深、bokeh、色差、畸变和胶片颗粒。知识库中适合作为“液态玻璃/透明液滴”“DOF bokeh 后处理”“cinematic optical shader”的参考。

**做法拆解**

### 当前代码阅读 代码结构为 Buffer A + Buffer B + Image，复杂度为 medium。A 负责 raymarch 透明液滴并输出颜色+深度，B 根据深度做锐化和 bokeh DOF，Image 做桶形畸变、色差、胶片颗粒、gamma 和暗角。 主要技术归类应收敛为：metaball droplets、refractive raymarching、cubemap environment refraction、depth output for DOF、bokeh blur、sharpen filter、barrel distortion、chromatic aberration、film grain、cinematic letterbox。 - GLSL 行数：412 - GLSL 字节数：11718 - 主要函数名：Hash22, PrintInt, SampleDigit, barrelDistortion, bokeh, calcNormal, calcTime, depthToMask, env, filmGrainColor, hash41, mainImage, map, nrand, setCamera, sharpen, smin, spline, tonemapping - bufferReads: 0 - textureSamples: 13 - loops: 5 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 7 - lightingMentions: 0 - derivativeMentions: 0 P…

**独特亮点**

主形体和多个小球用 smooth min 组合，可以快速生成液滴聚合/晶体泡泡质感。；透明材质不一定要完整路径追踪；用环境 cubemap + 反射/折射混合 + 内部吸收 mask 就能得到强烈光学感。；第一 pass 输出 depth，第二 pass 用 depth mask 做 DOF，是 Shadertoy 多 pass 后处理的清晰模板。；Golden angle spiral bokeh 适合有限采样下做柔和散景。；色差、桶形畸变、胶片颗粒和 letterbox 对“电影镜头”观感贡献很大，应作为整体设计的一部分。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#621 DragonBall / 极简透明橙色球 SDF shader、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

**边界与注意**

- 环境折射依赖 cubemap 输入，换环境会显著改变液滴视觉。
- DOF pass 有 80 次 bokeh 采样，分辨率高时成本不低。
- 光学是近似方案，没有真实多次折射、焦散或厚玻璃能量守恒。

### #81 Raymarched Reflections / 清晰的 raymarch 反射教学场景

- 原站：https://www.shadertoy.com/view/4dt3zn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4dt3zn-Raymarched_Reflections.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反射的基本流程。

**做法拆解**

### 当前代码阅读 这是一个专门教学 raymarched reflection 的单 pass。map 把空间重复到单位 cell，每个 cell 里放一个圆角球形 box，并用 cell ID 生成微小随机偏移，避免排列太死。主 trace 用 96 步较高精度 marching；反射用 traceRef，步数降到 48 且阈值放宽，因为反射细节可以稍微粗糙。 渲染流程很清楚：第一束 ray 命中后计算 normal、对象颜色、点光照和软阴影；随后把 ray 按 normal reflect，从命中点稍微偏移后继续第二次 marching，得到反射命中的颜色，再按 35% 加回主颜色。阴影只算第一跳，作者有意保留这种成本权衡。对象颜色由 3D cell 的 checker/随机调色得到。 ### 教学拆解建议 - 标签建议：SDF 反射、二次 raymarch、圆角盒重复、反射成本控制、soft shadow、教学示例。 - 教学中应明确 normal 偏移防止自相交，这是反射 ray 的关键细节。 - 可与 PBR 反射、屏幕空间反射、path tracing 反射章节互相连接。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching。难度 3，定位：教程样本。 学习说明： 一个清晰的 raymarch 反射教学场景。它在重复空间中生成随机偏移的圆角盒子，先追踪主射线并计算阴影，再从命中点发出一次反射射线，用较低精度得到二次命中颜色并混入主材质，展示 SDF 场景中镜面反…

**独特亮点**

反射射线可以使用更少步数和更松阈值，把成本控制住。；从命中点发反射 ray 时必须沿 normal 轻微偏移，避免再次命中自身。；教学 shader 适合把成本取舍写得直白，后续归档时很有解释价值。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#621 DragonBall / 极简透明橙色球 SDF shader、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader

**边界与注意**

- 只做一次反射，而且反射点不再计算阴影，物理准确性有限。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...

- 原站：https://www.shadertoy.com/view/ld2GRz
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld2GRz-Metaballs_-_Quintic.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：4 / 进阶，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

**做法拆解**

### 当前代码阅读 单 Image pass，输入 cubemap 环境。代码重点是 bounded metaballs 的距离估计。sdMetaBalls 对 8 个 blob 遍历：如果采样点在某个 blob 影响半径内，用 quintic polynomial 6x^5 - 15x^4 + 10x^3 的补函数累积 field；如果在影响半径外，则更新到 bounding sphere 的距离。由于 quintic 的一阶/二阶导在端点为零，法线比 cubic smoothstep 更平滑。 当至少一个 blob 有贡献时，距离近似为 h*(threshold - field)，其中 h 跟踪 Lipschitz 下界；否则用最近 bounding sphere 距离快速推进。norMetaBalls 解析计算 field 梯度，避免差分噪声。主函数每帧用 hash 和 sin 移动 8 个 blob，raymarch 75 步，命中后按各 blob 对当前点的贡献混合材质颜色，并用 cubemap 反射和 Fresnel 加光。 ### 教学拆解建议 - 标签建议：metaballs、quintic falloff、bounded field、Lipschitz distance、解析法线、field-based material。 - 手册中应画出半径内 field 与半径外 bounding distance 的双路径。 - 可与 smooth union 球体区分：本条是 thresholded implicit field。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素…

**独特亮点**

metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。；对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。；材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。；解析 normals 对 implicit field 很有价值，能减少高光抖动。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

### #463 Fake glints / 伪 glints 材质 demo

- 原站：https://www.shadertoy.com/view/Md2Xzm
- 深读：[doc](../../../01-深读源文档/逐篇分析/Md2Xzm-Fake_glints.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：屏幕导数、像素覆盖率与抗锯齿、GGX 微表面、PBR 与环境光照、SDF 基元与距离函数语义、固定反弹路径追踪与材质散射、MIS、显式光源采样与光谱传输
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

一个伪 glints 材质 demo。它在解析圆角形体上用噪声构造切向各向异性方向，并按 half vector 与屏幕导数偏移噪声采样，合成两层细碎闪点。

**做法拆解**

### 当前代码阅读 单 Image pass，注释说明 glints 是伪造的：真实 glints 通常需要每像素多次求解，这里用两层 noisy anisotropic highlights 近似。各向异性代码基于 TekF 的 Anisotropic Highlights。 几何很简单。map(p) 先用 length16(p)-.5 生成 superquadric/圆角盒形状，再与拉伸后的球体距离混合，得到截图中的圆角蓝块。Raymarch 最多 60 步，法线用四点 tetrahedral 差分，并按 TekF 的方式减掉朝向 ray 的错误分量。 shade 是核心。先得到半角向量 h=normalize(ligt-rd) 和反射向量 rf。表面坐标 coord 做几次 45 度混合旋转，形成各向异性采样空间。随后用 fwidth(pos) 按屏幕导数和 half vector 偏移噪声坐标，让 glint 随视角和像素覆盖变化而闪动。 第一层 glint 使用高频噪声生成切向向量 aniso，投影到切平面后计算 ah=abs(dot(h,aniso)) 和 nh=abs(dot(normal,h))，通过高次幂得到内层集中闪点。第二层用另一套坐标和更强的 pow(1.-ah2*anisotropy,150.) 生成外层更细的亮点。 如果未定义 NO_REFLECTIONS，材质会从 iChannel1 立方/环境贴图采样反射。最终结果是环境反射、Fresnel、基础光和两层 glints 的叠加。 ### 教学拆解建议 - 标签建议：fake glints、anisotropic highlight、…

**独特亮点**

微闪点不一定要真实求解微表面分布，可用噪声切向方向和高次幂高光近似。；fwidth(pos) 参与噪声坐标偏移，可以让 glints 与像素覆盖和视角变化绑定。；用两层频率和集中度不同的 glints，可同时得到大闪点和细碎外层火花。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 作者明确称为 fake glints，不是物理正确的 glint 渲染。
- 授权为 CC BY-NC-SA，商业复用需另行处理。

### #771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader

- 原站：https://www.shadertoy.com/view/wlVSDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/wlVSDK-Danger_Noodle.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、扭曲、弯曲、位移与非严格距离场、Sphere Tracing、命中条件与法线估计、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input cubemap 2，musicstream 2；预览 完整可预览

**为什么读它**

一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。

**做法拆解**

### 当前代码阅读 这是 SDF 生物建模。sdBody 负责弯曲身体和颈部过渡，sdHead 通过拉伸球体、平滑并集/差集塑造头部体块，sdTongue 也作为距离场参与但截图里不突出。GetDist 把舌头、头、身体合并，RayMarch 做标准距离场步进，GetNormalAndCurvature 通过四点采样同时估算法线和曲率。 鳞片是重要部分。Scales/ScaleTex 在 UV 空间生成重叠鳞片图案，身体和头部根据不同区域把鳞片高度加入距离/材质。GetMat/Material 再根据最近部位区分舌头、头、身体、眼睛等材质，并用曲率、环境 cubemap 和颜色渐变完成湿润表皮。鼠标控制视角，音频通道主要用于增强全屏观看时的氛围。 ### 教学拆解建议 - 可补“鳞片 UV -> 距离扰动 -> 材质 id”的图解。 - 前端源码重点跳转 ScaleTex()、sdBody()、sdHead()、Material()。 - 交互预览应提示鼠标视角和舌头动画，单帧截图不能覆盖完整行为。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。 学习说明： 一个纯 SDF 建模的近景蛇头 shader。它用平滑距离场组合身体、头部、眼睛和舌头，用程序化鳞片纹理改变表面细节，再通过曲率法线、环境反射和绿色材质渐变渲染出湿润的爬行动物皮肤。 学习要点： - 蛇身由沿 z 弯曲的管状 SDF 建立，接近表面时把身体鳞片高度反…

**独特亮点**

生物头部可由拉伸球体和平滑布尔组合建立基础体块。；鳞片可以在局部 UV 中生成，再反馈到距离/材质，而不是依赖贴图模型。；曲率估计能帮助鳞片和头部边缘获得更自然的高光。；鼠标视角适合近景 SDF 生物展示，能突出建模连续性。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader、#293 Metaballs - Quintic / 演示 quintic falloff 的 metaballs...

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 该 shader 使用了明确的生物题材，后续分类应标记 reptile / creature close-up / SDF scales。
- 本地截图没有覆盖舌头和动态视角，完整效果仍需交互复看。

### #614 GCLH [Commented] / 注释友好的 SDF 地砖 + DNA helix raymar...

- 原站：https://www.shadertoy.com/view/Mt33W2
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mt33W2-GCLH_Commented_.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_commented_tile_dna_raymarch_deep）
- 技术标签：距离场重复、格元实例化与局部坐标
- Pass/Input：pass common 1，image 1；input cubemap 1；预览 完整可预览

**为什么读它**

GCLH [Commented] 是一个注释友好的 SDF 地砖 + DNA helix raymarch 场景。它用 mod 重复圆角盒生成厚地砖，用高度相关旋转生成双螺旋 DNA，再通过路径相机、鱼眼投影、AO、cubemap 环境反射和一次反射追踪组织成红黑地面与橙色太阳环空间。它的学习价值在于代码把每个步骤写得很直白，适合作为从 primitive 到完整场景的桥梁案例。

**做法拆解**

### 当前代码阅读 这是 image + common 结构。common.glsl 中主要是旧版本长注释，真正运行逻辑在 image.glsl。它采样一个 cubemap 作为天空和反射环境。 - GLSL 行数：602 - GLSL 字节数：16469 - 主要函数名：calculateAO, helix, lighting, mainImage, map, normal, path, rnd, rot, rot2, roundBox, rtrace, tile, trace - 关键技术：SDF repeated tiles、DNA helix SDF、raymarching、path camera、fisheye projection、AO、cubemap reflection、single-bounce reflected march、procedural sky halo ### 地砖 SDF tile(p) 先把 xz 空间重复到 1 单位 cell： - p.xz = mod(p.xz, 1.) - 0.5 然后用 roundBox(p, vec3(0.47), 0.019) 生成一个接近占满 cell 的圆角盒。由于 y 方向也参与 box，结果不是无限平面，而是一层有厚度的重复块状地砖。 这种写法比普通 plane 更有教学意义：地面本身就是可 raymarch 的几何块，能产生法线、AO、反射和格缝。 ### DNA helix SDF helix(p) 先对 xz 做 20 单位大重复： - p.xz = mod(p.xz, 20.) - 10. 再按高度旋转横截面： - p.xz *= …

**独特亮点**

教学场景的 map 可以很简单，复杂度放在几个清楚的 primitive 函数里。；DNA/绳索/螺旋结构可用“横截面随高度旋转”的方式构造。；反射不一定要递归多次，一次 rtrace 已能增强地面质感。；Cubemap 同时作为天空和反射源，可以让材质更统一。；注释版 shader 很适合做知识库教材，因为每个公式意图较明确。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#463 Fake glints / 伪 glints 材质 demo、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 地砖和 DNA 都是硬 SDF，缺少真实粗糙度、阴影层级和材质参数化。
- 随机 tile 色会随坐标长期变化，作者也提到长时间运行会“run out of color”。
- 天空太阳环来自艺术公式，不是物理大气或光源模型。

### #976 Sculpture III / 单 pass 的抽象程序雕塑 shader

- 原站：https://www.shadertoy.com/view/XtjSDK
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtjSDK-Sculpture_III.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Sphere Tracing、命中条件与法线估计、光学界面、折射、Fresnel 与全反射、fBM、Ridged 与多频分形信号、Hash、伪随机与采样序列、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。

**做法拆解**

### 当前代码阅读 这是 iq 的单 pass 程序雕塑。map/mapP 定义变形后的几何距离场，intersect 做 raymarch，calcNormal、calcAO、calcAO2 估算法线和环境遮蔽。原始描述说是对球体做 sine/cosine deformation，截图中的薄片和卷曲结构就是球面被三角函数场反复扰动后的结果。 纹理输入通过 texCube 参与环境或材质采样，不是主体形体来源。复用价值在于：一个简单基元加周期形变、AO、反射就能变成有雕塑感的复杂体块。 ### 教学拆解建议 - 标签建议：受限源码、程序雕塑、周期坐标形变、球体变形、AO、环境反射、不可训练。 - 授权处理：只保留文字分析和来源链接，不复制代码进可复用库。 - 可与 Shaderdough、Monster、folding fractal 案例对比不同的抽象形体生成方式。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。 学习说明： 一个单 pass 的抽象程序雕塑 shader。它从球体或近似球形距离场出发，用 sine/cosine 形变塑造卷曲薄片，再通过 raymarch、法线、AO 和环境反射渲染成高光陶瓷/金属质感。 学习要点： - 复杂雕塑的根源仍是球体：mapP 对坐标叠加多频 sin(p.yzx) 形变，map 再对变形后的点求球距离。 - 周期形变同时影响几何和材质信号，卷曲薄片、凹陷和颜色变化会共享同一套…

**独特亮点**

简单 SDF 基元加周期形变可以快速产生有机雕塑。；AO 对这种凹陷和薄片结构很关键，能把层次从纯反射中分离出来。；中性背景能突出高光轮廓，适合展示几何本身。；环境采样可作为材质层，而不是形体建模层。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#621 DragonBall / 极简透明橙色球 SDF shader、#463 Fake glints / 伪 glints 材质 demo

**边界与注意**

- 形体高度抽象，可控语义不强。
- 依赖硬编码三角形变参数，局部编辑比较困难。
- 权利标记包含再分发/商业限制，后续公开数据集或训练用途需要过滤。

### #990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader

- 原站：https://www.shadertoy.com/view/XtX3R2
- 深读：[doc](../../../01-深读源文档/逐篇分析/XtX3R2-Page_Curl_Effect_on_Ball.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_page_curl_on_displaced_sphere_deep）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、Soft Shadow 与方向可见度步进、扭曲、弯曲、位移与非严格距离场
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

Page Curl Effect on Ball 是一个把 2D 卷页算法嵌入 3D SDF 球体的 shader。它先用圆柱模型计算页面正面、背面、透视、边缘阴影和抗锯齿，再把这个 2D 结果作为球面位移和材质输入，最后通过 raymarch、cubemap 反射折射、AO 和软阴影渲染成卷页球。它的独特之处在于把“图像变形”提升成了“几何表面变形”。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一个 cubemap 和两张 2D texture。源码注释声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，学习分析时需要保留归因和非商业限制意识。 - GLSL 行数：331 - GLSL 字节数：10123 - 主要函数名：effect, hitPoint, antiAlias, distanceToEdge, seeThrough, seeThroughWithShadow, backside, displacement, map, march, calcNormal, calcAO, softshadow, mainImage - 关键技术：2D page curl、圆柱卷页模型、纹理采样、SDF sphere displacement、raymarch、cubemap reflection/refraction、AO 和 soft shadow ### 2D 卷页模型 effect(uv) 是从 2D page curl 逻辑开始的。它先把输入 uv 缩小并移到 0 到 1 附近，再根据时间或鼠标计算 curlExtent。卷页本质上被建模为一个圆柱： - amount 控制卷起程度。 - cylinderCenter 控制卷页圆柱中心。 - cylinderAngle 控制页面绕圆柱转过的角度。 - cylinderRadius 是固定半径。 代码通过旋转矩阵把页面坐标转到卷页局部空间，判断当前点位于平面区域、卷曲区域、背面、透视区域还是背景区域。 ### 正面…

**独特亮点**

2D 变形算法可以作为 3D SDF 的材质和位移输入。；Page curl 的核心是圆柱局部坐标，而不是简单旋转 UV。；纸张背面、透视区域和边缘抗锯齿要分开处理。；对 SDF 位移表面，法线必须从最终 map 差分得到。；cubemap 反射折射能快速给抽象 SDF 物体增加环境质感。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#426 Polyhedral Gears / Polyhedral Gears 可作为“在球面拓扑上铺设机械...、#463 Fake glints / 伪 glints 材质 demo

**边界与注意**

- 依赖 cubemap 和两张纹理，资源替换会明显改变效果。
- 球体位移来自颜色亮度，不是物理纸张厚度模拟。
- march 精度和 normal epsilon 较粗，细纸边在近景下可能不够稳定。

### #36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习

- 原站：https://www.shadertoy.com/view/43jXWt
- 深读：[doc](../../../01-深读源文档/逐篇分析/43jXWt-Saturday_weirdness.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Buffer 管线、反馈初始化与状态生命周期、Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、Sphere Tracing、命中条件与法线估计、曝光、Tone Mapping、Gamma 与调色
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个极简的旋转 superquadric raymarch 练习。Buffer A 渲染一个圆角立方体及其反射光，Image pass 再套 FXAA，让几何很简单的场景看起来像发光玻璃块。

**做法拆解**

### 当前代码阅读 三 pass：Common 提供时间、分辨率和旋转宏；Buffer A 渲染主体；Image 对 Buffer A 做 FXAA。主体 SDF 是 sphere4，先 p *= p 再 pow(dot(p,p), 0.25) - r，本质上是 superquadric / rounded cube。g_rot 每帧由两组正弦向量构造，给物体一个不断变化的 3D 旋转。 rayMarch 最多 80 步，并带 BACKSTEP：如果没正式命中，会回退到距离最小的位置，保证轮廓仍有可用法线。render0 负责背景平面、顶部盒光和两个点光，render1 命中物体后计算法线、反射方向、Fresnel、两盏彩色灯和纹理驱动的内部色带。最终 Image pass 使用 XorDev FXAA，按 luma 梯度沿边缘方向混合，减少 superquadric 边缘锯齿。 ### 教学拆解建议 - 标签建议：superquadric、SDF 单体、BACKSTEP、环境反射、ACES tone mapping、FXAA。 - 手册中应把 sphere4 和普通 sphere/box SDF 放在同页对比。 - 可作为后处理章节的 FXAA 示例，同时链接到材质章节的 Fresnel/反射案例。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：案例样本。 学习说明： 一个极简的旋转 superqua…

**独特亮点**

pow(dot(p*p,p*p), 0.25) 是快速得到圆角方块感的超二次体写法。；raymarch 没命中时保留最小距离位置，可作为抽象物体的轮廓 fallback。；把背景光场拆成 render0，物体反射直接复用背景函数，结构很干净。；对高反差 SDF 边缘，单独 Image pass 做 FXAA 比在主体 pass 里堆采样更清楚。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#621 DragonBall / 极简透明橙色球 SDF shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验

**边界与注意**

- 几何只有一个超二次体，知识点集中但场景扩展性有限。
- 视觉依赖黑底和高饱和灯光，换环境后材质可信度需要重调。
- FXAA 是后处理近似，不能替代真实多采样对细线结构的稳定性。

### #407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验

- 原站：https://www.shadertoy.com/view/lstXRl
- 深读：[doc](../../../01-深读源文档/逐篇分析/lstXRl-Ray_Marching_Experiment_43.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_displaced_refractive_shell_raymarch_deep）
- 技术标签：扭曲、弯曲、位移与非严格距离场、光学界面、折射、Fresnel 与全反射、Soft Shadow 与方向可见度步进、材质载荷、对象装配与复杂 Map 查询、实体玻璃、内部追踪、Beer 吸收与色散
- Pass/Input：pass image 1；input cubemap 1，texture 1；预览 完整可预览

**为什么读它**

Ray Marching Experiment 43 是一个纹理位移的反射/折射球壳 raymarch 实验。它用 2D texture 在球面距离场上制造厚壳和绿色裂片，再用 cubemap 同时做反射与折射；命中后补 AO、软阴影、Fresnel、雾和材质色混合。它的独特之处是把常规 SDF 壳体、外部纹理位移和环境光学放在一起，形成类似腐蚀玻璃星球的材质观感。

**做法拆解**

### 当前代码阅读 这是 single image pass，输入包括一张 cubemap 和一张 2D texture。核心函数 map 返回 vec4(distance, color)，同时通过全局变量 dstepf 记录 map 调用量，用于最后增强画面亮度/边缘实验效果。 - GLSL 行数：183 - GLSL 字节数：5511 - 主要函数名：calcAO, calcNormal, displ, mainImage, map, march, softshadow - 关键技术：sphere tracing、纹理位移球壳、hollow shell SDF、cubemap reflection/refraction、AO、soft shadow、Fresnel、mouse camera ### 纹理位移 displ(p) 取 p.xz 作为纹理坐标，并加上 iTime*0.1 让纹理缓慢滑动。它返回： - dist：纹理亮度压缩成一个位移量。 - col：纹理灰度重复到 RGB，用于后续材质颜色。 map(p) 会用两种尺度采样： - disp1 = displ(p*.1) - disp2 = displ(p*.2) 低频位移用于紫色壳体，较高频位移用于绿色裂片/内层结构。 ### 空心球壳距离场 m = length(p) 是到球心距离。代码构造多个球面： - me = m - 4.78 + disp1.x：外侧边界。 - mi = m - 4.5 - disp1.x：内侧边界。 - mk = m - 4.5 + disp2.x：另一组 displaced surface。 mei = max(-mi,…

**独特亮点**

空心球壳可以用 max(-inner, outer) 快速表达。；同一张位移纹理用不同尺度采样，可得到外层大结构和内层小裂片。；对半透明/玻璃感，cubemap 反射 + 折射是低成本近似。；vec4(distance, materialColor) 是 SDF 场景里很实用的返回格式。；交互相机非常适合材质实验 shader，能快速检查高光和边缘。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#990 Page Curl Effect on Ball / 把 2D 卷页算法嵌入 3D SDF 球体的 shader、#771 Danger Noodle / 纯 SDF 建模的近景蛇头 shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#621 DragonBall / 极简透明橙色球 SDF shader

**边界与注意**

- 折射没有真正进入球体内部追踪，也没有厚度吸收或色散。
- 表面细节依赖外部纹理，换贴图会改变核心视觉。
- dstepf 是实验性全局副作用，读代码和复用时要特别小心。

### #621 DragonBall / 极简透明橙色球 SDF shader

- 原站：https://www.shadertoy.com/view/Mtd3DB
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mtd3DB-DragonBall_.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cubemap_refractive_dragonball_deep）
- 技术标签：Sphere Tracing、命中条件与法线估计、Shaping、阈值、Mask 与图层混合、光学界面、折射、Fresnel 与全反射、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

DragonBall 是一个极简透明橙色球 SDF shader。它用 32 步 sphere tracing 命中半径 0.3 的球，采样 cubemap 做折射与反射，再用屏幕空间五角星 mask、中心 glow 和 rim lighting 伪装成 Dragon Ball 风格物体。它的学习价值在于展示一个很小的 SDF 场景如何靠环境贴图和屏幕空间图案快速获得可识别主题。

**做法拆解**

### 当前代码阅读 这是 single image pass，依赖一个 cubemap。场景 SDF 只有一个半径 0.3 的球；画面复杂度主要来自 cubemap 反射/折射、径向 glow、rim 和星形 mask。 - GLSL 行数：75 - GLSL 字节数：2434 - 主要函数名：calcLookAtMatrix, getNormal, mainImage, raymarch, scene - 关键技术：sphere SDF、raymarching、orbit camera、cubemap background、reflection/refraction、screen-space star mask、rim lighting ### 最小球体 SDF scene(position) 只有一行： - return length(position) - 0.3 raymarch 最多 32 步，如果距离小于 0.005 就认为命中，否则返回 -1。这个 shader 的几何部分非常适合入门：它展示了 sphere tracing 的最小闭环，包括 SDF、normal 差分和 hit/miss 分支。 ### 环绕相机 相机原点沿圆周缓慢绕球： - origin = vec3(sin(iTime*0.1)*2.5, 0, cos(iTime*0.1)*2.5) calcLookAtMatrix(origin, vec3(0), 0) 让相机始终看向球心。背景 miss 时直接采样 cubemap texture(iChannel1, direction)。 ### 玻璃感近似 命中球体后，代码计算： -…

**独特亮点**

单球材质实验可以先从 cubemap reflection/refraction 开始。；屏幕空间 decal 对固定居中物体很省事，适合 shaderaday 快速表达主题。；Orbit camera 是检查透明材质和环境反射的低成本镜头。；Rim/Fresnel 类项能让透明物体边界更清楚。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#899 Crystal Drops / 多 pass 透明液滴光学 shader、#36 Saturday weirdness / 极简的旋转 superquadric raymarch 练习、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader、#632 Playing marble / 玻璃弹珠/大理石球 shader

**边界与注意**

- 星形没有绑定球面 UV，球体大幅移动或旋转时会露馅。
- 折射只是一次 cubemap 采样，没有厚度、吸收、焦散或内部多次反射。
- 场景只有一个球，缺少遮挡、投影和真实光源。

### #632 Playing marble / 玻璃弹珠/大理石球 shader

- 原站：https://www.shadertoy.com/view/MtX3Ws
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtX3Ws-Playing_marble.md)
- 学习位置：06 光照、材质与透明介质 / 镜面反射、环境贴图与二次射线
- 难度与角色：3 / 核心，优先级 86
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_internal_volume_marble_quality）
- 技术标签：光学界面、折射、Fresnel 与全反射、多层透明、Alpha 顺序与薄表面合成
- Pass/Input：pass image 1；input cubemap 1；预览 完整可预览

**为什么读它**

一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。

**做法拆解**

### 当前代码阅读 单 Image pass，输入是 cubemap。iSphere 做球体求交，map 生成球体内部的三维 marble/fractal 纹理，raymarch 在球体内部前进采样。未命中球体时采样 cubemap 做背景；命中时用法线/反射方向采样 cubemap，并叠加 Fresnel 反射。 ### 学习拆解与改写 主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。 学习说明： 一个玻璃弹珠/大理石球 shader。它先做球体相交，再在球体内部 raymarch 三维纹理场，形成绿色半透明的云状矿物纹；外层用 cubemap 做环境反射和背景，配合 Fresnel 让球体像真实玻璃。适合学习体内纹理、球体折射/反射和 cubemap 环境材质。 学习要点： - 这篇的结构是透明外壳加内部体积纹理：球体负责边界和 Fresnel，内部 raymarch 负责弹珠的白绿纤维。 - 球体求交给出进入/退出区间，体内 march 只在这个区间采样，不需要构建完整场景。 - 内部纹理通过反演、复数平方和轴置换生成高频亮丝，视觉上像矿物纹或玻璃内部气泡。 - Cubemap 同时提供背景和外壳反射，是透明球体可信度的重要捷径。 - 它没有完整入射/出射折射和 Beer-Lambert 吸收，所以应理解为玻璃弹珠视觉近似，而不是物理光学解。 练习方向： - 第一阶段写球体求交。输出进入距离、退出距离、命中法线和 Fresnel 权重，并用普通 Fre…

**独特亮点**

把“几何外壳”和“内部体积纹理”分开处理，能做出玻璃/宝石/弹珠。；cubemap 对透明球体很重要，能快速提供环境反射可信度。；体内 march 不需要完整场景，只要纹理层次足够丰富。

**学习动作**

- 在源码中定位“镜面反射、环境贴图与二次射线”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#621 DragonBall / 极简透明橙色球 SDF shader、#899 Crystal Drops / 多 pass 透明液滴光学 shader、#407 Ray Marching Experiment 43 / 纹理位移的反射/折射球壳 raymarch 实验、#976 Sculpture III / 单 pass 的抽象程序雕塑 shader

**边界与注意**

- 依赖 cubemap 环境，换环境后观感会大变。
- 只适用于球体，复杂透明形体需要更完整折射路径。
