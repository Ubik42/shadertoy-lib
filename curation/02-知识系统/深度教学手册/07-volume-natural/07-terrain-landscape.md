# 7.7 程序地形、LOD 与大尺度景观

[返回教学手册目录](../说明.md)

所属阶段：07 体积场与自然现象

组合高度场、分形噪声、远近层级、雾和植被代理。

## 学习定位

### 要掌握的概念

- 程序地形、LOD 与大尺度景观
- 组合高度场、分形噪声、远近层级、雾和植被代理。

### 练习目标

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先分清主体来自表面、噪声还是体积积分，再看光照、消光和步长如何形成自然现象；相机、曝光和调色通常也是算法的一部分。

### 地形自然场景分层读法

地形类 shader 要分清高度函数、侵蚀细节、植被/水体、天空大气和镜头组织五件事：

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 基础山地 | #18 Elevated、#922 Terrian | fBM 高度、法线差分、雾、天空和相机飞行的基本组合。 |
| 基础高度场案例家族 | #540 sin_wave -> #830 Terrian -> #512 Elevated -> #7 Sphere FBM Terrain | 先用 `heightAtPos/world/march` 建最小高度场，再读 log-bisection 水面排序、三档高度预算和 true SDF terrain 边界。 |
| 侵蚀与可编辑地貌 | #623 Eroded Terrain Noise -> #815 Advanced Terrain Erosion Filter -> #653 Mouse-Paint Eroded Mountains | 先学导数驱动沟壑，再学 packed erosion filter，最后学鼠标 raw heightmap 如何进入侵蚀解释层和最终渲染。 |
| 大型自然场景管线 | #612 Postcard -> #486 Himalayas -> #712 Swiss Alps | 先用单 pass 云/山/水组合学风景层次，再读资源缓存、地形/云重投影和人形尺度参照，最后学 4x4 Bayer 分帧与 TXAA clamp。 |
| SDF 地貌与近景植被 | #389 Dry Rocky Gorge -> #239 grass field with blades -> #7 Sphere FBM Terrain | 先学 `path(z)` 路径空间峡谷，再学草叶 SDF、terrain guard、repeat 邻域和 TAA 稳定，最后用球体 SDF fBm 划清 true SDF terrain 边界。 |
| SDF 场景扩展与路径通道 | #923 Woods -> #993 Desert Passage -> #692 Desert Passage II | 从材质参数打包的森林 SDF，到 `path(z)` 同步的 gyroid/cellular 洞穴，再到 cubemap 函数缓存的昂贵表面预计算。 |
| 交互地貌 | #653 Mouse-Paint Eroded Mountains | 用户输入如何改变 raw heightmap，侵蚀解释层和 Image 渲染层如何解耦。 |

自然场景的难点常常不是单个 noise，而是尺度管理：近景要有法线/细节，远景要有剪影/雾，天空和地形颜色要互相统一。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #195 Rainforest / 程序化山地雨林渲染器 | 已深读，已有二次复查记录（reviewed_visual_and_code_restricted_rainforest_reprojection_quality） | 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buff… | [doc](../../../01-深读源文档/逐篇分析/4ttSWf-Rainforest.md) |
| #623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 已深读，已有二次复查记录（reviewed_visual_and_code_eroded_terrain_noise_mit_mixed） | 一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。 | [doc](../../../01-深读源文档/逐篇分析/MtGcWh-Eroded_Terrain_Noise.md) |
| #653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。 | [doc](../../../01-深读源文档/逐篇分析/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| #147 Mountains / 程序山脉/森林海岸地形 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_heightfield_mountains_musicstream_unused_quality） | 一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。 | [doc](../../../01-深读源文档/逐篇分析/4slGD4-Mountains.md) |
| #681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。 | [doc](../../../01-深读源文档/逐篇分析/tl3GW2-Portal_1.md) |
| #294 Desert Sand / 程序化沙漠地形 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。 | [doc](../../../01-深读源文档/逐篇分析/ld3BzM-Desert_Sand.md) |
| #389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为… | [doc](../../../01-深读源文档/逐篇分析/lslfRN-Dry_Rocky_Gorge.md) |
| #557 Misty Lake / 湖面晨雾风景 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。 | [doc](../../../01-深读源文档/逐篇分析/MsB3WR-Misty_Lake.md) |

### 横向比较顺序

- Hash、噪声与多频程序信号：6 个。先读 #536 RME4 - Crater / 程序化陨石坑地貌 shader、#294 Desert Sand / 程序化沙漠地形 shader、#623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...，比较随机源、插值方式、octave 累积、域扭曲、阈值/量化，以及噪声最后被转成什么视觉语义。
- 高度场求根与单值表面：3 个。先读 #431 desert / 轻量沙丘高度场 shader、#705 another synthwave sunset thing / 程序化 synthwave 日落 shader、#557 Misty Lake / 湖面晨雾风景 shader，比较高度来源、求交方式、法线差分、远近 LOD、雾和水色/地表材质如何共同成立。
- 混合场景查询与代理加速：1 个。先读 #195 Rainforest / 程序化山地雨林渲染器，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。
- 反馈纹理与状态生命周期：1 个。先读 #653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader，比较 pass 图、状态纹理布局、初始化条件、上一帧读取、衰减/注入规则和最终合成。
- 完整场景与异构模块组织：1 个。先读 #719 Abstract Terrain Objects / 抽象科幻地形装置 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 已深读，建议二次审计（reviewed_visual_and_code_texture_input） | Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为… | [doc](../../../01-深读源文档/逐篇分析/lslfRN-Dry_Rocky_Gorge.md) |
| #431 desert / 轻量沙丘高度场 shader | 已深读，建议二次审计（reviewed_visual_and_code_lightweight_dune_heightfield_deep） | desert 是一个轻量沙丘高度场 shader。它的亮点不是复杂材质，而是把沙漠拆成清晰的层级：大尺度噪声形成沙丘，中尺度噪声形成坡面，小尺度扰动形成风纹，软阴影和颗粒高光负责把沙面读成真实材质。它是学习自然地形 shader 的很好起… | [doc](../../../01-深读源文档/逐篇分析/ltcGDl-desert.md) |

本章学习目标：组合高度场、分形噪声、远近层级、雾和植被代理。

## 本章技术分布

- Shader 数量：13
- 难度范围：2-5
- 角色结构：核心 9，进阶 3，封顶 1
- 预览能力：完整可预览 12，视觉可预览 1
- 整理质量：初次深读 13，二次复查 11，二次审计候选 12

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| fBM、Ridged 与多频分形信号 | 5 |
| 波面、海洋、水滴与水面光学 | 3 |
| 差分凹凸、Triplanar 与无 UV 纹理投影 | 3 |
| 高度场步进、割线与单值表面求根 | 3 |
| 材质载荷、对象装配与复杂 Map 查询 | 2 |
| 扭曲、弯曲、位移与非严格距离场 | 2 |
| 运动模糊、重投影与时域屏幕效果 | 2 |
| Buffer 管线、反馈初始化与状态生命周期 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 球、平面、盒与解析最近命中 | 1 |
| 闪电、极光、霓虹与发光能量线 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、噪声与多频程序信号（6）

合并读法：这一组不要停在“用了噪声”。先看随机源和连续性，再看 octave、域扭曲、阈值和量化怎样把信号变成云、水、岩石、纸层或粒子。 共享技术主要是 fBM、Ridged 与多频分形信号、扭曲、弯曲、位移与非严格距离场、波面、海洋、水滴与水面光学。 本章目标仍然是：组合高度场、分形噪声、远近层级、雾和植被代理。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #536 RME4 - Crater / 程序化陨石坑地貌 shader | 3 | 核心 | 平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。；Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。；用距离… |
| #294 Desert Sand / 程序化沙漠地形 shader | 4 | 核心 | 远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。；沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 er… |
| #623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 4 | 进阶 | 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。；每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结… |
| #147 Mountains / 程序山脉/森林海岸地形 shader | 4 | 核心 | 高度场 raymarch 适合“步进 + 二分回退”，比纯小步长更稳。；低精度 Terrain 用于行进，高精度 Terrain2 用于法线/材质，是实用性能分层。；tree l… |
| #389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 4 | 核心 | 用同一个 path(z) 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。；峡谷可由“平面；管道截面 + 噪声”构造，不需要复杂高度图或 mesh。… |
| #681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起... | 5 | 进阶 | Droste 效果核心是对屏幕坐标做 log -> fract scale -> exp，与场景渲染可分离。；门框这种薄边界物体适合用 quad boundary distanc… |

### 高度场求根与单值表面（3）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 高度场步进、割线与单值表面求根、波面、海洋、水滴与水面光学、差分凹凸、Triplanar 与无 UV 纹理投影。 本章目标仍然是：组合高度场、分形噪声、远近层级、雾和植被代理。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #431 desert / 轻量沙丘高度场 shader | 2 | 核心 | 沙丘不需要复杂侵蚀模拟，几层处理过的噪声就能建立可信轮廓。；小尺度风纹可以放在法线里，而不是增加真实几何高度。；高度场 marching 适合地面、沙漠、雪地、浅丘等连续表面。；… |
| #705 another synthwave sunset thing / 程序化 synthwave 日落 shader | 3 | 核心 | 三角噪声边缘可以替代真实网格模型，快速得到低多边形山体。；地面透视网格与中心太阳是复古未来风格的高识别组合。；条纹太阳可用圆形 SDF 加周期遮罩实现。；音频幅度只需少量参数，就… |
| #557 Misty Lake / 湖面晨雾风景 shader | 4 | 核心 | 湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重。；远山高度场不必精确 raymarch，粗步进加少量二分已经足够。；云雾体积可用 alpha 累积后混合背… |

## 案例详解

### #195 Rainforest / 程序化山地雨林渲染器

- 原站：https://www.shadertoy.com/view/4ttSWf
- 深读：[doc](../../../01-深读源文档/逐篇分析/4ttSWf-Rainforest.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_restricted_rainforest_reprojection_quality）
- 技术标签：运动模糊、重投影与时域屏幕效果、包围代理、分层查询与混合加速、Buffer 管线、反馈初始化与状态生命周期、高度场步进、割线与单值表面求根、球、平面、盒与解析最近命中
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。

**做法拆解**

### 当前代码阅读 它是 Buffer A 自反馈 + Image 后处理。Image pass 只采样 Buffer A 并加暗角；核心全部在 Buffer A。 Buffer A 分为几个明确模块： - hash/noise/fbm，并且有 analytic derivative 版本。 - terrainMap / terrainMapD 生成高度场和解析法线。 - treesMap 用网格 hash 放置椭球树冠，再用噪声扭曲。 - cloudsMap / renderClouds 生成云体和云影。 - 主函数先 raymarch 地形和树 envelope，再根据命中对象分开着色。 - 末尾读取上一帧 camera matrix 和颜色，做 reprojection 平滑。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。 学习说明： 一个程序化山地雨林渲染器。它用 fbm 高度场塑造山谷和崖壁，用椭球 SDF 加噪声伪装远景树冠，用解析导数计算地形和云的法线，再通过云影、雾、调色和上一帧重投影形成稳定的摄影感画面。它不是多 pass 分层画山和树，而是一个大 Buffer pass 中完成场景求交、着色和时间平滑。 学习要点： - 这篇的价值在完整自然场景组织：高度场山谷、远景植被代理、云层、云影、雾、调色和重投影共同建立摄影感。 - terrainMapD 用带解析导数的 fBM 直接得到地形法线，避免对高频山体做不…

**独特亮点**

复杂自然场景可以靠“高度场 + 远景假植被 + 云层 + 调色”组合出来。；解析噪声导数能让地形和云法线更稳。；远处树木不必建模，用椭球体群和噪声就能读成森林。；自反馈 buffer 可以用来稳定昂贵场景。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader、#719 Abstract Terrain Objects / 抽象科幻地形装置 shader、#431 desert / 轻量沙丘高度场 shader、#705 another synthwave sunset thing / 程序化 synthwave 日落 shader

**边界与注意**

- 构图强绑定固定相机，移近后树会暴露为假椭球。
- 代码注释有严格用途限制；本地理解可以，后续训练/公开/商用要过滤。
- 本地截图需要等待几秒，单帧早期结果不够代表最终质量。

### #623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...

- 原站：https://www.shadertoy.com/view/MtGcWh
- 深读：[doc](../../../01-深读源文档/逐篇分析/MtGcWh-Eroded_Terrain_Noise.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_eroded_terrain_noise_mit_mixed）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

**做法拆解**

### Pass 与数据流 这是 Buffer A + Image 两段结构。Buffer A 不是最终渲染器，而是一个 procedural heightmap 生成器：它用带解析导数的 noised() 做基础山体，再把导数转成顺坡方向，交给 erosion() 生成沿坡分叉的沟壑。输出的 vec4(h.xyz, 1.0) 中，x 是高度，y/z 是后续可用于法线或方向调试的导数编码。 Image pass 只负责查看这张数据图。源码默认打开 #define HEIGHTMAP，因此直接把 Buffer A 的高度显示成灰度图；注释掉这个宏后，march() 会从固定相机沿高度场做简单步进，把同一张 buffer 当 3D terrain visualization 来看；再打开 SHADED 时，Image 会按高度分层调色并用 buffer 中的导数做简易光照。它的教学重点是“如何生成侵蚀地形数据”，不是完整景观包装。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 | ### 核心函数与带注释代码 noised() 是本例的地形基础。它返回三元组：噪声高度、x 方向导数、y 方向导数。普通 fBM 只能告诉你“哪里高”，解析导数额外告诉你“坡面朝哪里变化”，后面的侵蚀方向就从这里来。 erosion() …

**独特亮点**

先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。；每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。；高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。；用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...、#294 Desert Sand / 程序化沙漠地形 shader、#536 RME4 - Crater / 程序化陨石坑地貌 shader、#147 Mountains / 程序山脉/森林海岸地形 shader

**边界与注意**

- Buffer A 主体为 MIT，但 erosion() 改写自 CC BY-NC-SA 3.0 的 Gavoronoise，复用时要区分组件授权。
- 默认输出只是 heightmap，不是完整地形场景；3D 模式也只是简单步进展示。
- march() 固定 0.001 步长、最多 1400 步，主要用于调试而非高性能 terrain renderer。

### #653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader

- 原站：https://www.shadertoy.com/view/sf23W1
- 深读：[doc](../../../01-深读源文档/逐篇分析/sf23W1-Mouse-Paint_Eroded_Mountains.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：差分凹凸、Triplanar 与无 UV 纹理投影、Buffer 管线、反馈初始化与状态生命周期、波面、海洋、水滴与水面光学
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 4，keyboard 2；预览 视觉可预览

**为什么读它**

一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。

**做法拆解**

### Pass 与数据流 这是一个交互式高度场系统，而不是单纯的 raymarch 风景。Buffer A 存原始鼠标绘制高度：GetBrushDelta 根据鼠标射线和地形交点计算笔刷，拖拽抬高，按 Shift 反向降低，并支持 Backspace 复位。Buffer B 在原始高度上叠加 ErosionFilter，把山体转换成带沟壑、脊线和植被权重的侵蚀地形。Buffer C 生成细节纹理，Common 放相机、天空、PBR 着色、pack/unpack 等共用函数。 Image pass 渲染时先用较便宜的 mapHeight 做地形求交，命中后才调用完整的 map 取材质、法线和植被/雪线信息。这样既保留了侵蚀地形的细节，又避免每一步 raymarch 都执行完整材质逻辑。画面中的海水、反射、天空和大气也在 Image/Common 中完成，所以最终看起来像一个微型地理沙盘。 | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Buffer A | buffer | buffer_a.glsl | mouse / keyboard | raw painted heightmap | | Buffer B | buffer | buffer_b.glsl | 0:Buffer A | eroded height + packed erosion/ridge/tree/debug | | Buffer C | buffer | buffer_c.glsl | - | detail noise | | Image | image …

**独特亮点**

把“可编辑原始高度”和“侵蚀后高度”分成两个 buffer，方便交互和后处理解耦。；raymarch 阶段先用简化高度函数求交，命中后再计算完整材质。；侵蚀滤镜可以只作为视觉滤镜存在，不一定要做昂贵的真实水流模拟。；在高度场里同时输出雪、树、岩石等权重，后续材质会更稳定。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#557 Misty Lake / 湖面晨雾风景 shader、#147 Mountains / 程序山脉/森林海岸地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#195 Rainforest / 程序化山地雨林渲染器

**边界与注意**

- 依赖鼠标和键盘交互，本地批量截图只能捕获默认山体。
- 源码包含 MPL 2.0、Fewes 地形渲染派生说明和多个外部技术来源提示，复用要保留声明。
- 这类数据更适合归入“可交互地形生成/侵蚀滤镜”，不能只按截图归为普通山景。

### #147 Mountains / 程序山脉/森林海岸地形 shader

- 原站：https://www.shadertoy.com/view/4slGD4
- 深读：[doc](../../../01-深读源文档/逐篇分析/4slGD4-Mountains.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_heightfield_mountains_musicstream_unused_quality）
- 技术标签：fBM、Ridged 与多频分形信号、波面、海洋、水滴与水面光学
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 完整可预览

**为什么读它**

一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。

**做法拆解**

### 当前代码阅读 单 Image pass，带 texture/musicstream 输入但视觉主体是程序地形。Terrain 用多层 noise 和旋转矩阵迭代生成山脉高度，Map 把高度场转成 p.y - h 并叠加 Trees 形成林线/树冠高度。Terrain2 是更高精度版本，主要用于法线/颜色细节。 Scene 沿射线用高度差步进，靠近地面后用 BinarySubdivision 在上一次和当前步之间二分 5 次精确定位表面。GetClouds 用固定高度平面上的 FractalNoise 做地平线淡云，GetSky 生成太阳和天空色。主函数通过 CameraPath 自动飞行，计算前方多个高度来稳定相机 y 值，再进行地形命中、光照、雾和后期。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。 学习说明： 一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。 学习要点： - 这是高度场山地/森林/海岸综合场景，musicstream 资源声明不参与视觉源码采样，学习时应把它当 terrain renderer 读。 - Scene() 先按高度差粗步进，接近地表后用 BinarySubdivision() 在前后 t 值之间细化命中，比固定小步长稳定…

**独特亮点**

高度场 raymarch 适合“步进 + 二分回退”，比纯小步长更稳。；低精度 Terrain 用于行进，高精度 Terrain2 用于法线/材质，是实用性能分层。；tree line 可由高度、噪声和坡面条件混合生成，不必逐棵树建模。；相机高度取前方多个 terrain sample 的加权值，可避免穿地和剧烈抖动。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#557 Misty Lake / 湖面晨雾风景 shader、#653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader、#681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...、#294 Desert Sand / 程序化沙漠地形 shader

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地理解材料。
- 树林是高度/颜色近似，不是独立树模型。
- 早期 terrain renderer 风格明显，近景细节和现代 PBR 地形仍有差距。

### #681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...

- 原站：https://www.shadertoy.com/view/tl3GW2
- 深读：[doc](../../../01-深读源文档/逐篇分析/tl3GW2-Portal_1.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：扭曲、弯曲、位移与非严格距离场、fBM、Ridged 与多频分形信号、Mandelbox、Mandelbulb 与分形距离估计、Sphere Tracing、命中条件与法线估计
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起来的 portal shader。它先渲染荒漠地形与天空，再用门框反射和屏幕空间递归映射制造 Escher 式无限嵌套。

**做法拆解**

### 当前代码阅读 两 pass。Buffer A 生成程序纹理：R 通道供 terrain bump/height，G/B 通道供 sky cloud/star。Image pass 负责所有几何、地形和 Droste 映射。 Image 中 hitObject 对门框边界四边形做 SDF sphere tracing，sdQuadBoundary 和 closest-point 系列函数描述圆角门框。terrainAndSky 先与地面平面相交，再通过 parallax occlusion mapping 采样 Buffer A 的高度纹理，计算 bump normal、灯光、阴影、雾和 skybox。门框命中时用反射方向再次调用 terrainAndSky 得到门内图像。最后 twist 和 droste 对屏幕坐标做复数 log/exp 变换，实现递归画面。 ### 教学拆解建议 - 标签建议：multi-pass、Droste、portal、POM terrain、procedural buffer、quad boundary SDF、screen-space recursion。 - 手册中应画 pass 和坐标流：Buffer A 纹理 -> terrain/sky -> portal reflection -> twist/droste。 - 可与真正 render-to-texture portal 对比，说明本条是视觉递归，不是物理相机递归。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：大型场景组织、材质…

**独特亮点**

Droste 效果核心是对屏幕坐标做 log -> fract scale -> exp，与场景渲染可分离。；门框这种薄边界物体适合用 quad boundary distance，而不是完整盒体。；Buffer A 生成的噪声纹理可同时服务 terrain bump、cloud 和 stars。；递归画面不一定要真正递归渲染，可以靠坐标域重复制造视觉递归。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#147 Mountains / 程序山脉/森林海岸地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#294 Desert Sand / 程序化沙漠地形 shader

**边界与注意**

- POM 和门框 SDF 都在 Image pass 内完成，代码耦合较强。
- 门内内容是坐标变换后的同一帧，不是多层真实场景递归。
- 鼠标会改变子矩形尺寸和 Droste 参数，静态截图只记录默认状态。

### #294 Desert Sand / 程序化沙漠地形 shader

- 原站：https://www.shadertoy.com/view/ld3BzM
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3BzM-Desert_Sand.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。

**做法拆解**

### 当前代码阅读 单 Image pass。地形不是物理沙丘模拟，而是 heightmap。surfFunc 把采样点缩放后叠加三层 2D noise：低频层给大起伏，中频层用三角函数制造 dune edge，小高频层补细节。map 返回 p.y + (.5-sf)*2.，相当于把 XZ 平面按高度场上下扰动。trace 是 96 步高度场 raymarch，远处命中阈值随 t 放宽。 沙纹由 sand 和 sandL 负责。sandL 先生成两组轻微旋转的重复 gradient lines，用 gradient noise 扰动线条，再用三角/平滑波形形成圆润条纹。两层条纹通过近似 screen blend 和底层函数混合。sand 再旋转 45 度、叠第二层更高频沙纹，并用全局 gT 按距离降低 bump 强度，减少远处 Moire。 bumpSurf3D 用 surfFunc 的局部梯度扰动沙纹 uv，让细纹跟随大地形；doBumpMap 对函数式 bump 做四 tap 梯度，修正到切平面后叠到法线上。光照包括 soft shadow、AO、diffuse、低指数 specular、Fresnel/Schlick、砂岩色 fBm、颗粒 hash 和天空反射。getSky 生成渐变天空、太阳和高空云层，getMist 沿视线采样 3D noise 生成尘雾，最终按距离混合天空并做 vignette 和 gamma。 相机沿 z 轴前进，path(z) 让路线左右摆动；camSurfFunc 估算地形高度和坡度，让相机随沙丘上下起伏并轻微 pitch。 ### 教学拆解建议 - 标签建议：height-fi…

**独特亮点**

远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。；沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 erosion。；相机高度用简化版地形函数跟随地面，能让飞行镜头更贴近地形运动。；函数式 bump 可先投影到切平面再叠加法线，避免直接扰动破坏整体地形法线方向。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#147 Mountains / 程序山脉/森林海岸地形 shader、#536 RME4 - Crater / 程序化陨石坑地貌 shader、#143 Terrain Tubes / “高度场地形 + SDF 管道”的完整场景 shader、#623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...

**边界与注意**

- 沙丘形态是视觉近似，没有风向、颗粒搬运或真实 dune physics。
- 近处沙纹成本不低，作者也在注释中提到可继续优化但会牺牲可读性。

### #389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

- 原站：https://www.shadertoy.com/view/lslfRN
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslfRN-Dry_Rocky_Gorge.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_texture_input）
- 技术标签：扭曲、弯曲、位移与非严格距离场、差分凹凸、Triplanar 与无 UV 纹理投影
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。

**做法拆解**

### Pass 与数据流 代码结构为 single image pass，复杂度为 medium。核心是一个沿 path(z) 扭曲的峡谷 SDF/height-like map，配合 triplanar texture、bump、软阴影、AO、远景云层和雾。 主要技术归类应收敛为：terrain raymarching、canyon tunnel carving、procedural noise terrain、camera path fly-through、triplanar texture mapping、texture bump mapping、soft shadow/AO、fake cloud layers、distance fog。 - GLSL 行数：662 - GLSL 字节数：25381 - 主要函数名：calcAO, cloudLayers, doColor, fmap, getNormal, getObjectColor, getSky, hash21, hash31, hash33, mainImage, map, n2D, n3D, path, r2, smax, smin, softShadow, terrain, tex3D, texBump, trace, tri - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 21 - raymarchMentions: 0 - sdfMentions: 14 - lightingMentions: 16 - derivativeMentions: 3 Pass 结…

**独特亮点**

用同一个 path(z) 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。；峡谷可由“平面；管道截面 + 噪声”构造，不需要复杂高度图或 mesh。；三平面贴图适合陡峭岩壁，能避免普通 UV 在垂直面上拉伸。；坡度/法线 n.y 可作为植被、雪、岩石材质混合权重，成本低且直观。；远景云层和雾可以很简化；对峡谷题材来说，空间深度通常比物理准确性更重要。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#557 Misty Lake / 湖面晨雾风景 shader、#653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader、#681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...、#147 Mountains / 程序山脉/森林海岸地形 shader

**边界与注意**

- 作者注释明确说光照和云层有不少 fudged/hacky 部分，不应当作物理地形渲染参考。
- 单张岩石纹理对最终观感影响很大，本地资源缺失或替换会明显改变画面。
- 几何主要是沿路径的峡谷管道，适合飞行镜头，不适合直接扩展成可自由探索的大地形。

### #557 Misty Lake / 湖面晨雾风景 shader

- 原站：https://www.shadertoy.com/view/MsB3WR
- 深读：[doc](../../../01-深读源文档/逐篇分析/MsB3WR-Misty_Lake.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、波面、海洋、水滴与水面光学、差分凹凸、Triplanar 与无 UV 纹理投影、云、烟、雾的多尺度密度场
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。

**做法拆解**

### 当前代码阅读 单 Image pass。场景由三层组成：远山高度场、水面反射、体积云/雾。terrainMap 用纹理高度和噪声生成远处山形，raymarchTerrain 以较大步长向前推进，检测 pos.y < terrainMap(pos) 后做几步二分修正，得到山体命中点和法线。 水面先与水平面求交，再用 waterMap 的 fBM 计算法线扰动；如果射线打到水面，就反射 ray direction，先渲染反射方向的地形和云，再按 Fresnel 混合，同时加入折射下的浅水纹理。raymarchClouds 用 64 步体积累积云/雾，密度来自 cloudMap，并用沿光方向偏移的密度差做简单云光照。 ### 学习拆解与改写 主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：云、雾、烟与体积积分、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。 学习要点： - 湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重；可反射对象比水面公式本身更重要。 - 远山高度场不必精确 raymarch，粗步进加少量二分已经足够支撑静水风景的轮廓和倒影。 - 体积低雾是山水之间的空气层，alpha 累积后混合背景，沿光方向的密度差可模拟受光边缘。 - 水面法线扰动要随距离衰减，否则远处反射会过度破碎，安静湖面会变成嘈…

**独特亮点**

湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重。；远山高度场不必精确 raymarch，粗步进加少量二分已经足够。；云雾体积可用 alpha 累积后混合背景，密度差可模拟受光。；水面法线扰动要随距离衰减，否则远处反射会过度破碎。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader、#147 Mountains / 程序山脉/森林海岸地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#294 Desert Sand / 程序化沙漠地形 shader

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 湖、山、雾的参数为固定构图服务，不是通用地形系统。
- 本地截图表现很好，但鼠标视角和时间变化还需要动态观察。

### #143 Terrain Tubes / “高度场地形 + SDF 管道”的完整场景 shader

- 原站：https://www.shadertoy.com/view/4sjXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sjXzG-Terrain_Tubes.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_heightfield_tubes_terrain_deep）
- 技术标签：Shaping、阈值、Mask 与图层混合、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Terrain Tubes 是一个“高度场地形 + SDF 管道”的完整场景 shader。它的核心不是某个孤立公式，而是一套自然场景工程方法：用便宜噪声生成大地形，用 SDF 插入可识别的大结构，用多级精度控制性能，再用材质 mask、雾和飞行相机把画面组织成可观看的镜头。

**做法拆解**

### 当前代码阅读 这是 single image pass。它依赖 3 张本地纹理输入，用于地表细节、植被扰动和管道表面纹理。源码注释里有明确权利声明，适合作为学习分析和链接引用，不适合作为直接复用或训练素材。 - GLSL 行数：363 - GLSL 字节数：10198 - 主要函数名：noi, terrainLow, terrainMed, terrainHigh, tubes, tubesH, map, mapH, interesct, calcNormalHigh, calcNormalMed, calcShadow, camPath, dome, setCamera, mainImage - 关键技术：高度场求交、SDF 管道、smooth min 融合、多级地形细节、地表材质分层、飞行相机、雾和后处理 ### 廉价 cosine 地形 noi(p) 没有使用 hash，也没有采样噪声纹理，而是用两个 cos 波合成一个非常便宜的周期噪声。terrainLow、terrainMed、terrainHigh 用同一套噪声函数做不同精度： - terrainLow 只迭代 2 次，用于远距离和粗略高度判断。 - terrainMed 迭代 6 次，用于主求交和阴影。 - terrainHigh 迭代 7 次，并叠加纹理采样，用于近处法线和细节。 这是一个很实用的性能分层：求交阶段用中等精度快速判断，最终着色时再补高频纹理。 ### 管道结构如何嵌进地形 tubes(pos, time) 先用噪声轻微扭曲坐标，再用 mod 把空间分成周期单元。每个单元里计算一个近似圆截面的管道距离，并用 cos 对 x/y…

**独特亮点**

地形求交不一定要用昂贵噪声，cos-based noise 也能撑起远景轮廓。；同一个地形函数可以做多级版本，分别服务于阴影、求交、法线和材质。；smooth min + material weight 是混合高度场与 SDF 的关键。；管道、桥梁、巨型根系等“横跨地形的大结构”可以用局部 SDF 插入。；自然场景的真实感很大一部分来自材质 mask，而不是几何本身。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#719 Abstract Terrain Objects / 抽象科幻地形装置 shader、#294 Desert Sand / 程序化沙漠地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#653 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader

**边界与注意**

- 管道和地形的融合是艺术近似，不是严格 CSG 或物理地质模拟。
- 画面依赖纹理输入；换纹理后管道粗糙度、植被和雪线都会变。
- 由于混合距离不完全保守，求交使用半步前进，性能成本比简单高度场更高。

### #536 RME4 - Crater / 程序化陨石坑地貌 shader

- 原站：https://www.shadertoy.com/view/MlSBDt
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlSBDt-RME4_-_Crater.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：fBM、Ridged 与多频分形信号、Soft Shadow 与方向可见度步进
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化陨石坑地貌 shader。它用噪声平面与大圆形坑壁 SDF 平滑融合，再通过 over-relaxed raymarch、软阴影、AO、暖色天空和距离雾渲染出橙褐色 crater landscape。

**做法拆解**

### 当前代码阅读 单 Image pass，地貌由一个被噪声扰动的平面和环形坑体 SDF 构成。noise_3 与 fbm 生成 3D 噪声；scene(p) 先用 localNoise 扰动高度，把平面设为 p.y，再用指数型 smin 把平面和 length(p)-25 的大圆形坑壁平滑融合，并用 max(..., -length(p)+29+localNoise) 限制成环形坑结构。 渲染器默认使用 enchancedRayMarcher。它不是简单 t += d，而是带 over-relaxation 的 sphere tracing：维护 omega=1.3、上一半径、步长和 candidate error，若检测到 SOR 失败就回退步长并降到 omega=1。它记录像素半径阈值下误差最小的 candidate t，最后用 candidate 作为命中距离，减少远距离地形闪烁。 softShadow 对光线方向最多 125 步采样地形距离，getNormalHex 用单边差分求法线，getAO 沿法线向外采样估算环境遮蔽。Sky 用太阳方向和地平线颜色混出暖色天空。doColor 则用橙色材质、diffuse/specular 和光照近似给坑壁着色。 主函数让相机绕原点旋转：ro=(cos(-t*.1)*48,18,sin(-t*.1)*48)，看向 crater 中心。最后按距离混合天空雾，并做轻微 vignette/gamma。 ### 教学拆解建议 - 标签建议：crater landscape、terrain SDF、smooth min、over-relaxed sphere tracin…

**独特亮点**

平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。；Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。；用距离雾混天空能让单一地貌更有尺度感。；大尺度地形的 normal/AO 可以用较粗采样，视觉上仍然稳定。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#294 Desert Sand / 程序化沙漠地形 shader、#623 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#147 Mountains / 程序山脉/森林海岸地形 shader、#681 Portal 1 / 把程序地形、圆角门框 SDF 和 Droste 坐标变换组合起...

**边界与注意**

- 场景主要是一个中心 crater，缺少多层地貌变化。
- 材质较简单，岩石纹理主要来自几何噪声和光照。
- vol 从音频/纹理通道读取但实际视觉贡献很弱。

### #719 Abstract Terrain Objects / 抽象科幻地形装置 shader

- 原站：https://www.shadertoy.com/view/ttXGWH
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttXGWH-Abstract_Terrain_Objects.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、完整 Demo 的模块、镜头与叙事组织、运动模糊、重投影与时域屏幕效果
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个抽象科幻地形装置 shader。它在程序化山地上重复摆放倒角方环/torus 类金属对象，通过 raymarch、对象 ID、软阴影、AO、bump 和反射 pass 做出荒漠地景与镜面几何融合的 Beeple 风格画面。

**做法拆解**

### 当前代码阅读 地形由 surfaceFunc/h/fbm 一组噪声函数生成，相机沿 path(z) 前进，并用平滑地形高度让镜头跟随起伏。objects(p) 把空间按网格重复，将对象放到地形高度附近，再用 distT 和 distP 构造大半径和小半径距离，形成类似方形 torus/倒角环的 chrome 对象。 map 同时返回地形和对象的最小距离，并把二者距离存进全局 objID，后续用来判断命中材质。主渲染做了第一次 raymarch、法线、bump、软阴影、AO 和着色；当命中 chrome 对象或边界附近时，还会追加反射 pass，让装置反射地形和天空。 ### 教学拆解建议 - 教学书中和 Seascape/Terrain heightfield、chrome object、selective reflection pass 交叉引用。 - 可补“保存 objID 后如何驱动材质与反射分支”的流程图。 - 前端标签建议补 terrain-scene-composition、repeated-chrome-objects、selective-reflection-pass。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：地形、山谷、沙漠与自然场景、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。 学习说明： 一个抽象科幻地形装置 shader。它在程序化山地上重复摆放倒角方环/torus 类金属对象，通过 raymarch、对象 ID、软阴影…

**独特亮点**

场景 SDF 可同时保留“地形距离”和“对象距离”，后面据此做材质和反射分支。；把对象位置绑定到地形采样高度，能让几何装置自然落在起伏地面上。；二次反射 pass 不必覆盖全场，只对高反射对象或边界附近启用。；路径函数同步驱动相机、灯光和场景 wrap，可保持运动镜头稳定。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#143 Terrain Tubes / “高度场地形 + SDF 管道”的完整场景 shader、#195 Rainforest / 程序化山地雨林渲染器、#294 Desert Sand / 程序化沙漠地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

**边界与注意**

- 注释说明灵感来自 Beeple/Mike Winkelmann 图像，公开使用时注意风格来源和素材边界。
- 代码较长且全局状态较多，直接改造需要先拆分场景、材质、后期。
- 反射 pass 是效果优先的近似，不是物理精确光线追踪。

### #431 desert / 轻量沙丘高度场 shader

- 原站：https://www.shadertoy.com/view/ltcGDl
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltcGDl-desert.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_lightweight_dune_heightfield_deep）
- 技术标签：高度场步进、割线与单值表面求根
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

desert 是一个轻量沙丘高度场 shader。它的亮点不是复杂材质，而是把沙漠拆成清晰的层级：大尺度噪声形成沙丘，中尺度噪声形成坡面，小尺度扰动形成风纹，软阴影和颗粒高光负责把沙面读成真实材质。它是学习自然地形 shader 的很好起点。

**做法拆解**

### 当前代码阅读 这是 single image pass，没有外部媒体依赖。标题和标签里有 raytrace，但实际更准确地说是 height-field marching：沿射线迭代寻找 pos.y - terrainH(pos.xz) 接近 0 的位置。 - GLSL 行数：166 - GLSL 字节数：4471 - 主要函数名：hash, noise, terrainH, interesct, calcNormal, softShadow, render, mainImage - 关键技术：2D gradient noise、沙丘高度场、ray height-field intersection、软阴影、程序法线扰动、沙粒高光 ### 沙丘高度函数 terrainH(p) 用三层噪声构造高度： - 小尺度 valS：采样频率较高，权重很小，用来产生细碎起伏。 - 中尺度 valM：决定中景坡面变化。 - 大尺度 valB：决定主要沙丘轮廓。 前两层都使用“折回到中心再平方”的处理，把普通噪声变成更像脊线/沙丘脊背的分布。最后三层按 0.01、0.19、0.8 混合，大尺度主导形体，小尺度只负责触感。 ### 高度场求交 interesct(ro, rd, tmin, tmax) 不是传统三角网格 ray tracing，而是沿射线推进： - 在当前位置计算 h = pos.y - terrainH(pos.xz)。 - 如果高度差小到与距离成比例，就认为命中地面。 - 否则沿射线前进 0.5 * h。 - 最多 128 步，超出 tmax 就认为看到天空。 这个方法简单、便宜，适合低频高度场。步长乘 0…

**独特亮点**

沙丘不需要复杂侵蚀模拟，几层处理过的噪声就能建立可信轮廓。；小尺度风纹可以放在法线里，而不是增加真实几何高度。；高度场 marching 适合地面、沙漠、雪地、浅丘等连续表面。；软阴影采样同一个高度函数即可，不必额外维护阴影几何。；对学习者来说，这类 shader 很适合先手动改权重，观察大/中/小尺度对画面的影响。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#705 another synthwave sunset thing / 程序化 synthwave 日落 shader、#195 Rainforest / 程序化山地雨林渲染器、#294 Desert Sand / 程序化沙漠地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

**边界与注意**

- 没有雾、云、后期调色和复杂地表材质，画面空间感主要靠坡面和阴影。
- 高度函数只适合平滑沙丘，不适合峭壁、洞穴、悬挑结构。
- 法线扰动是视觉假象，不会影响实际轮廓和阴影。

### #705 another synthwave sunset thing / 程序化 synthwave 日落 shader

- 原站：https://www.shadertoy.com/view/tsScRK
- 深读：[doc](../../../01-深读源文档/逐篇分析/tsScRK-another_synthwave_sunset_thing.md)
- 学习位置：07 体积场与自然现象 / 程序地形、LOD 与大尺度景观
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：线段、Bezier、曲线距离与描边、闪电、极光、霓虹与发光能量线、高度场步进、割线与单值表面求根、星空、星云、行星与弯曲射线路径、Hash、伪随机与采样序列
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化 synthwave 日落 shader。它用三角剖分感噪声生成线框山脉，用 raymarch/高度查询绘制远景地形，再叠加透视霓虹网格、星空和条纹太阳，并可接入音频幅度做音乐可视化。

**做法拆解**

### 当前代码阅读 作者的核心实验是 pseudo tessellation noise。trinoise 和 edgeMin 生成三角形/剖分感噪声，map 用它构造山地高度和边缘距离，intersect 则沿视线 march 到地形。天空由 gsky、starnoise 和 addsun 生成，太阳的横向条纹来自对圆盘区域的周期性遮挡。 地面网格和山地线框并不是模型数据，而是坐标空间中的周期线和三角噪声边缘。源码还保留了音频输入逻辑：amp/audio_vibration_amplitude 可从声道读取幅度，让地形或视觉强度随音乐变化。因此它属于“程序化 synthwave 地形 + 可选音乐可视化”。 ### 教学拆解建议 - 教学书中和其他 synthwave/网格地面条目合并，讲风格化构图的固定组件。 - 可补“真实 mesh wireframe 与噪声边缘 wireframe”的区别。 - 前端标签建议补 pseudo-tessellation-noise、synthwave-terrain、optional-audio-visualizer。 ### 学习拆解与改写 主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：地形、山谷、沙漠与自然场景、音频、鼠标、键盘与交互控制、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。 学习说明： 一个程序化 synthwave 日落 shader。它用三角剖分感噪声生成线框山脉，用 raymarch/高度查询绘制远景地形，再叠加透视霓虹网格、星空和条纹太阳，并可接入音频幅度做音乐可视化。 学习要点： …

**独特亮点**

三角噪声边缘可以替代真实网格模型，快速得到低多边形山体。；地面透视网格与中心太阳是复古未来风格的高识别组合。；条纹太阳可用圆形 SDF 加周期遮罩实现。；音频幅度只需少量参数，就能让静态场景变成 visualizer。

**学习动作**

- 在源码中定位“程序地形、LOD 与大尺度景观”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#431 desert / 轻量沙丘高度场 shader、#195 Rainforest / 程序化山地雨林渲染器、#294 Desert Sand / 程序化沙漠地形 shader、#389 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

**边界与注意**

- 源码中未看到明确许可声明。
- 这是风格化视觉，不追求真实地形或真实光照。
- 自动标签不能只写 sunset，还应包括 synthwave、wireframe terrain、music visualizer。
