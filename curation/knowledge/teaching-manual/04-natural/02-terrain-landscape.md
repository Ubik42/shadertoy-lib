# 4.2 地形、山谷、沙漠与自然场景

[返回教学手册目录](../README.md)

所属阶段：自然与能量现象：水、地形、云、火焰、宇宙

学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

## 学习定位

### 要掌握的概念

- terrain height
- erosion look
- fog
- sky
- vegetation impostor
- camera path

### 练习目标

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #773 grass field with blades / SDF 独立草叶草场 | 已深读，可直接学习（reviewed_visual_and_code_sdf_grass_taa） | 一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的… | [doc](../../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md) |
| #966 Paroi Jaune / 黄色岩壁/地貌特写 shader | 已深读，可直接学习（reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa） | Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vig… | [doc](../../../deep-generated/shaders/XdycWG-Paroi_Jaune.md) |
| #82 Himalayas / 雪山与实时体积云综合场景 | 已深读，可直接学习（reviewed_visual_and_code） | 一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。 | [doc](../../../deep-generated/shaders/MdGfzh-Himalayas.md) |
| #253 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。 | [doc](../../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md) |
| #276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。 | [doc](../../../deep-generated/shaders/ttcSD8-Swiss_Alps.md) |
| #687 Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 已深读，可直接学习（reviewed_visual_and_code） | Advanced Terrain Erosion Filter 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field … | [doc](../../../deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md) |
| #688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 已深读，可直接学习（reviewed_visual_and_code_restricted） | Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 … | [doc](../../../deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md) |
| #859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 已深读，可直接学习（reviewed_visual_and_code_eroded_terrain_noise_mit_mixed） | 一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。 | [doc](../../../deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md) |

### 横向比较顺序

- 高度场追踪：海面、地形与单值表面：12 个。先读 #687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#922 Terrian / 程序雪山峡谷与水面场景，比较它们的几何入口、材质项、pass 分工和性能取舍。
- SDF 基元、布尔组合与 Raymarching：7 个。先读 #773 grass field with blades / SDF 独立草叶草场、#688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 云、雾、烟与体积积分：7 个。先读 #82 Himalayas / 雪山与实时体积云综合场景、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#751 [SH16B] valley flight / 山谷飞行 raymarch，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：2 个。先读 #966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#516 Desert Sand / 程序化沙漠地形 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：2 个。先读 #393 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例、#476 Underground Passageway / 路径同步的地下通道 raymarch 场景，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #810 Terrain Tubes / 程序化自然地形或植被场景 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Terrain Tubes 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、heigh… | [doc](../../../deep-generated/shaders/4sjXzG-Terrain_Tubes.md) |
| #956 Haunted Forest / 自然景观场景，包含地形、天空或云层 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Haunted Forest 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal iteration / foldin… | [doc](../../../deep-generated/shaders/4dl3z7-Haunted_Forest.md) |
| #920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Foggy Mountains 2 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise … | [doc](../../../deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md) |
| #727 The Cave / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | The Cave 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、ligh… | [doc](../../../deep-generated/shaders/MsX3RH-The_Cave.md) |
| #913 desert / 程序化自然地形或植被场景 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | desert 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、path tracin… | [doc](../../../deep-generated/shaders/ltcGDl-desert.md) |

本章学习目标：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

## 本章技术分布

- Shader 数量：34
- 难度范围：2-5
- 角色结构：核心 23，封顶 5，参考 4，教程 1，进阶 1
- 预览能力：完整可预览 31，视觉可预览 2，媒体缺失 1
- 整理质量：已深读 29，结构化草稿 5，其他生成/未知 0

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 31 |
| 技术实现/几何生成/SDF_Raymarching | 30 |
| 技术实现/渲染与材质/法线_阴影_AO | 29 |
| 技术实现/音视频与输入/纹理采样 | 29 |
| 技术实现/运行能力/依赖外部媒体 | 27 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 26 |
| 技术实现/渲染与材质/体积渲染 | 21 |
| 技术实现/几何生成/高度场追踪 | 20 |
| 技术实现/状态与模拟/多 Pass 管线 | 17 |
| 技术实现/程序信号/fBM_多层噪声 | 15 |
| 技术实现/程序信号/Hash_随机 | 12 |
| 技术实现/后处理/Blur_Gaussian_Bokeh | 11 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 高度场追踪：海面、地形与单值表面（12）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/高度场追踪、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #687 Advanced Terrain Erosion Filter / 程序化水体或海面效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；… |
| #859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra... | 4 | 教程 | 先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。；每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结… |
| #922 Terrian / 程序雪山峡谷与水面场景 | 4 | 核心 | 高度场地形可用 log-bisection tracing 提高交点稳定性。；地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。；水面单独求交后再与地形/天空合成，结构比把水… |
| #18 Elevated / 程序化山地飞行场景 | 4 | 核心 | 地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。；相机路径是效果的一部分，不是附属功能。；雾和远景云能隐藏高度场远处细节不足。 |
| #55 Volcanic / 外星火山地形 shader | 5 | 封顶 | 2D 纹理可以通过坐标组合模拟 3D 噪声。；terrain 与 clouds 分开 raymarch，能控制遮挡和大气层次。；熔岩可作为 mask 混入高亮材质，而不必真实流动… |
| #146 Canyon / IQ 的程序峡谷地形 shader | 4 | 核心 | terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。；calcDpDxy 这类 footprint … |

### SDF 基元、布尔组合与 Raymarching（7）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/运行能力/可完整预览。 本章目标仍然是：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #773 grass field with blades / SDF 独立草叶草场 | 5 | 参考 | 单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。；先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。；TAA… |
| #688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形” | 5 | 参考 | 用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。；把湖面当作同一 map 的另一个距离对象，并通过命中 id … |
| #779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader | 4 | 核心 | 用同一个 path(z) 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。；峡谷可由“平面；管道截面 + 噪声”构造，不需要复杂高度图或 mesh。… |
| #470 Woods / 程序化森林 SDF 场景 | 5 | 核心 | map 返回距离的同时携带材质和局部参数，可以减少后续重复定位。；树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。；小发光物可以用 analytic glow 加深度判… |
| #457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景 | 4 | 核心 | 通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。；直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 ce… |
| #571 RME4 - Crater / 程序化陨石坑地貌 shader | 3 | 核心 | 平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。；Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。；用距离… |

### 云、雾、烟与体积积分（7）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #82 Himalayas / 雪山与实时体积云综合场景 | 5 | 封顶 | 大型自然场景可以拆成地形 pass、云 pass、合成 pass，并分别重投影降噪。；将 3D 噪声打包进 2D buffer 是 Shadertoy 里模拟 volume te… |
| #276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader | 5 | 封顶 | 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。；Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度… |
| #751 [SH16B] valley flight / 山谷飞行 raymarch | 4 | 核心 | 地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。；高度纹理加程序 valley mask 是低成本峡谷生成方式。；云体可用单独 SDF 逻辑在 mi… |
| #93 Cloudy Terrain / 体积树林和云层的地形飞行场景 | 5 | 封顶 | 远景树林可用体积密度层表示，不必实例化树模型。；地形、树林、云层可以分成不同 raymarch 阶段叠加。；在 alpha/速度通道编码 motion vector，可给昂贵场景… |
| #107 Frozen wasteland / 寒冷荒原 raymarch 场景 | 4 | 核心 | 地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。；高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。；Sound pass 可为环境 shader 添加… |
| #920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层 | 2 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。 |

### Hash、随机、噪声与 fBM（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声。 本章目标仍然是：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #966 Paroi Jaune / 黄色岩壁/地貌特写 shader | 5 | 参考 | 用噪声导数生成 displacement，同时辅助法线和材质粗糙感。；主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。；体… |
| #516 Desert Sand / 程序化沙漠地形 shader | 4 | 核心 | 远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。；沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 er… |

### 多 Pass 管线、反馈 Buffer 与时间累积（2）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO、技术实现/音视频与输入/纹理采样。 本章目标仍然是：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #393 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例 | 4 | 核心 | 把昂贵的地形噪声和侵蚀放到 buffer，主图像 pass 只负责采样和着色。；Heightmap 同时输出高度与导数，可直接服务法线、坡度材质和侵蚀方向。；地形展示用切块侧面能… |
| #476 Underground Passageway / 路径同步的地下通道 raymarch 场景 | 4 | 核心 | 成本高的程序化岩石纹理可以放到 buffer 初始化阶段，主 pass 只采样。；通道类场景同样要让 camera path、light path 和 SDF path 使用同一… |

## 案例详解

### #773 grass field with blades / SDF 独立草叶草场

- 原站：https://www.shadertoy.com/view/dd2cWh
- 深读：[doc](../../../deep-generated/shaders/dd2cWh-grass_field_with_blades.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_sdf_grass_taa）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、纹理采样、抗锯齿、fBM_多层噪声
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

一个 SDF 独立草叶草场。Buffer A raymarch 重复 cell 中的随机草叶和 FBM 地形，并写出深度与相机状态；Buffer B/C 做带重投影、Catmull-Rom 采样和 neighborhood clamp 的 TAA；Image pass 轻微锐化，得到密集草叶在远景中的稳定画面。

**做法拆解**

这是 Common + Buffer A/B/C + Image 的多 pass 草地 renderer。Buffer A 做主 raymarch：sdGrassBlade2d() 用圆形相减构造一片 2D 草叶轮廓，sdGrassBlade() 把它扩成带厚度的 3D blade。map() 先用低迭代 approxTerrainHeight() 作为 terrain guard 加速，再在接近地表时计算精确 terrain FBM，并把 xz 平面按 0.25 周期 repeat。每个 cell 通过 hash42() 随机旋转、偏移和缩放草叶，同时检查邻近 cell，避免边界漏检。 主循环最多 512 步 raymarch，命中后按 terrain normal、草色 FBM、AO、fresnel 和 fog 着色。Buffer A 的 alpha 存深度，前几个 texel 存当前/上一帧相机位置和目标点，供 TAA 重投影。 Buffer B 是 TAA pass：根据当前深度和相机矩阵把当前像素重建到世界位置，再投影到上一帧 UV，从 Buffer C 历史图中 Catmull-Rom 采样；随后把历史颜色转换到 YCoCg，并用当前 3x3 邻域 min/max 做 neighborhood clipping，最后按 0.9 history weight 混合。Buffer C 复制 Buffer B 作为下一帧历史。Image pass 对 TAA 结果做轻微 sharpen。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---…

**独特亮点**

单片草叶可由 2D SDF 轮廓扩成 3D thin blade，再通过网格 repeat 生成草场。；先用近似地形高度做 guard，可以显著减少不必要的草叶距离计算。；TAA 需要保存深度和上一帧相机矩阵/位置，不能只混合颜色。；YCoCg 空间 neighborhood clipping 能降低 TAA ghosting。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果

**边界与注意**

- 512 步 raymarch 加 TAA 多 pass 成本较高。
- 草叶随机但没有真实风场摆动，动态主要来自相机前进。
- 依赖历史 buffer；首帧或分辨率变化时会有收敛过程。

### #966 Paroi Jaune / 黄色岩壁/地貌特写 shader

- 原站：https://www.shadertoy.com/view/XdycWG
- 深读：[doc](../../../deep-generated/shaders/XdycWG-Paroi_Jaune.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa）
- 技术标签：Hash、随机、噪声与 fBM、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、麦克风_摄像头、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。

**做法拆解**

工程由 Common、Buffer A、Buffer B、Buffer C、Image 组成。源码头部标注作者 anatole duprat / XT95 2018，许可为 CC BY-NC-SA 3.0，并提示该 shader 很慢，必要时可以关闭 Buffer A 里的 clouds。 Common 提供 noise()/noised()、hash、半球随机方向、tex3D()、bumpMapping() 和 ACES/filmic tone mapping 等基础工具。这里的重点是 noised() 返回噪声及导数，让后续 displacement 可以更自然地影响岩面法线。 Buffer A 是主渲染层。displacement(p) 使用导数 FBM 生成大尺度岩壁起伏，map(p) 近似为 p.y*.5 + displacement(p*.1)*10.3 的地形/墙面距离。ENABLE_CLOUDS 和 ENABLE_CLOUDS_SHADOWING 控制体积云和云影。主相机固定在 ro=vec3(-1,4.5,182) 附近，raymarch 约 128 步，在命中后计算 AO、soft shadow、bump mapping、sky color 和云层混合，并把颜色和 circle-of-confusion alpha 写出。 Buffer B 和 Buffer C 分别做横向/纵向 bloom blur。Image pass 根据 Buffer A 的 alpha 做 farBlur() 景深，再叠加 Buffer C 的 bloom、vignette 和 ACES tone mapping。它的…

**独特亮点**

用噪声导数生成 displacement，同时辅助法线和材质粗糙感。；主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。；体积云可以在主渲染阶段混合，也可以用开关控制性能成本。；bloom 分成横向和纵向两层，结构简单且便于调整半径。；ACES/filmic tone mapping 能让暖黄色岩壁和高光更稳定。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#751 [SH16B] valley flight / 山谷飞行 raymarch、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#773 grass field with blades / SDF 独立草叶草场

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束。
- 性能成本偏高，云层、云影、128 步 raymarch 和后处理叠加后不适合低端设备。
- 镜头固定，适合作为岩壁风格样本，不是完整开放地形系统。

### #82 Himalayas / 雪山与实时体积云综合场景

- 原站：https://www.shadertoy.com/view/MdGfzh
- 深读：[doc](../../../deep-generated/shaders/MdGfzh-Himalayas.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头、高度场追踪、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO、体积渲染
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 12；预览 完整可预览

**为什么读它**

一个雪山与实时体积云综合场景。它用程序高度场生成喜马拉雅式山脉，用预计算噪声 buffer 生成云基础和细节，再通过体积积分、自阴影、天空散射、地形光照和时间重投影做出电影感雪山云海。

**做法拆解**

这是大型多 pass 场景。Buffer A/B 预生成云形状 lookup：A 是云基础形状纹理，B 把 32x32x32 Worley noise 打包进 2D buffer 作为云细节。Buffer C 渲染地形，Buffer D 渲染云，Image pass 合成地形、云和人形。 地形 terrainMap 基于 value noise 和解析导数，接近 IQ 的 Elevated，高度按 MOUNTAIN_HEIGHT 缩放。Buffer C 对地形做时间重投影降噪。云层在 Buffer D：cloudMapBase 取基础纹理，cloudMapDetail 采样打包的 3D 细节噪声，renderClouds 用 Hillaire/Frostbite 风格体积积分和自阴影，最后同样做 temporal reprojection。

**独特亮点**

大型自然场景可以拆成地形 pass、云 pass、合成 pass，并分别重投影降噪。；将 3D 噪声打包进 2D buffer 是 Shadertoy 里模拟 volume texture 的常见策略。；给大尺度景观加入微小人形能显著增强尺度感。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#272 Frozen Barrens / 多 pass 科幻冰原 shader、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader

**边界与注意**

- 渲染依赖多 buffer 稳定积累，截图前需要足够 settle time。
- 云模型参考 HZD/Frostbite 论文，但作者说明最终仍有大量 trial and error。
- 许可证为 CC BY-NC-SA 4.0，后续公开复用要谨慎。

### #253 Mouse-Paint Eroded Mountains / 可鼠标绘制的实时侵蚀山地 shader

- 原站：https://www.shadertoy.com/view/sf23W1
- 深读：[doc](../../../deep-generated/shaders/sf23W1-Mouse-Paint_Eroded_Mountains.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 进阶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、高度场追踪、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 4，keyboard 2；预览 视觉可预览

**为什么读它**

一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。

**做法拆解**

这是一个交互式高度场系统，而不是单纯的 raymarch 风景。Buffer A 存原始鼠标绘制高度：GetBrushDelta 根据鼠标射线和地形交点计算笔刷，拖拽抬高，按 Shift 反向降低，并支持 Backspace 复位。Buffer B 在原始高度上叠加 ErosionFilter，把山体转换成带沟壑、脊线和植被权重的侵蚀地形。Buffer C 生成细节纹理，Common 放相机、天空、PBR 着色、pack/unpack 等共用函数。 Image pass 渲染时先用较便宜的 mapHeight 做地形求交，命中后才调用完整的 map 取材质、法线和植被/雪线信息。这样既保留了侵蚀地形的细节，又避免每一步 raymarch 都执行完整材质逻辑。画面中的海水、反射、天空和大气也在 Image/Common 中完成，所以最终看起来像一个微型地理沙盘。

**独特亮点**

把“可编辑原始高度”和“侵蚀后高度”分成两个 buffer，方便交互和后处理解耦。；raymarch 阶段先用简化高度函数求交，命中后再计算完整材质。；侵蚀滤镜可以只作为视觉滤镜存在，不一定要做昂贵的真实水流模拟。；在高度场里同时输出雪、树、岩石等权重，后续材质会更稳定。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#751 [SH16B] valley flight / 山谷飞行 raymarch、#272 Frozen Barrens / 多 pass 科幻冰原 shader、#859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...

**边界与注意**

- 依赖鼠标和键盘交互，本地批量截图只能捕获默认山体。
- 源码里没有看到明确许可声明。
- 这类数据更适合归入“可交互地形生成/侵蚀滤镜”，不能只按截图归为普通山景。

### #276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

- 原站：https://www.shadertoy.com/view/ttcSD8
- 深读：[doc](../../../deep-generated/shaders/ttcSD8-Swiss_Alps.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、鼠标、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 10，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

**做法拆解**

这是一个完整多 pass 山景/云层系统。Common 里有相机、太阳、Bayer/blue-noise 相关 helper、atmospheric scattering、value/Worley/Perlin 噪声。Buffer A 保存交互/分辨率相关状态。Buffer B 用 terrainFbm 生成山体高度，raymarchTerrain 追地形，命中后用法线、阴影和天空环境给山体着色，同时处理星空和远雾。 Buffer C 是体积云核心。cloudBase 和 getCloudDensity 把 Perlin/Worley 噪声映射到云层高度分布，marchToLight 沿太阳方向估计云内透光，主循环沿相机射线积累散射和透射，并使用蓝噪声 offset 减少条纹。Buffer D 实现 Marco Salvi/Chris Wyman 风格的邻域裁剪抗闪烁/时间稳定处理。Image pass 再做高斯 blur、lens flare、light scattering 和 tone mapping。

**独特亮点**

山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。；Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。；云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。；时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#751 [SH16B] valley flight / 山谷飞行 raymarch、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#272 Frozen Barrens / 多 pass 科幻冰原 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 截图处于较暗夜景状态，白天/黄昏效果需另取样本补充。
- 分类时应标为 volumetric clouds、terrain rendering、day-night sky、multi-pass postprocess。

### #687 Advanced Terrain Erosion Filter / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/wXcfWn
- 深读：[doc](../../../deep-generated/shaders/wXcfWn-Advanced_Terrain_Erosion_Filter.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、云、雾、烟与体积积分、键盘、音乐 FFT、Bloom_Glow、色调映射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

Advanced Terrain Erosion Filter 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、Voronoi / cellular。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：1411 - GLSL 字节数：52544 - 主要函数名：AnimateLoHi, AnimateTo, AnimateWaveTo, CameraRay, CameraRotation, D_GGX, ErosionFilter, F_Schlick, Fd_Burley,…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#751 [SH16B] valley flight / 山谷飞行 raymarch、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#55 Volcanic / 外星火山地形 shader、#150 Mountains / 程序山脉/森林海岸地形 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg

### #688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”

- 原站：https://www.shadertoy.com/view/3dGSWR
- 深读：[doc](../../../deep-generated/shaders/3dGSWR-Sphere_FBM_Terrain.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、抗锯齿、fBM_多层噪声、Hash_随机
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Sphere FBM Terrain 的核心不是“噪声高度地形”，而是“由随机球体构成的多尺度 SDF 地形”。它展示了 SDF fBm 可以避免传统高度场在悬垂、凹洞、遮挡处的 marching artifact；同时也展示了在高成本 raymarching 中用 ray differentials 和 temporal reprojection 稳定画面的工程做法。

**做法拆解**

代码结构为 Buffer A 渲染/积累 + Image 调色后处理，复杂度为 high。Buffer A 是核心渲染 pass，Image 只做读取、调色、暗角和轻微 dithering。 主要技术归类为：restricted educational reference、sphere SDF terrain、volumetric SDF fBm、raymarching、ray differentials filtering、temporal reprojection、terrain/lake material split、soft shadow/AO、fog、texture-assisted material detail。 - GLSL 行数：614 - GLSL 字节数：17665 - 主要函数名：calcDpDxy, calcNormal, calcOcclusion, calcSoftShadow, calcSoftShadow2, fbm, fog, mainImage, map, raycast, refVector, sceneSetup, sdBase, sdFbm, setCamera, smax, smin, sph, sphIntersect - bufferReads: 1 - textureSamples: 10 - loops: 6 - noiseMentions: 7 - raymarchMentions: 1 - sdfMentions: 8 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type…

**独特亮点**

用球体 SDF 的多尺度 smooth min/max 叠加，可以生成比 heightmap 更具体积感的岩石地形。；把湖面当作同一 map 的另一个距离对象，并通过命中 id 切换材质，能避免另写一套求交。；对 raymarched 命中点使用 ray differentials，再用 textureGrad 采样地表纹理，是减少远景闪烁的高价值技巧。；temporal reprojection 不一定要完整 motion vector；把上一帧相机矩阵存进 buffer 顶部像素，也能做低成本颜色积累。；先由核心 SDF 产出形体，再用少量纹理做材质细节，是“程序几何 + 素材纹理”的实用组合。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#773 grass field with blades / SDF 独立草叶草场、#476 Underground Passageway / 路径同步的地下通道 raymarch 场景、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#626 Bridge / 单 pass raymarch 雪地桥梁场景

**边界与注意**

- 源码头部明确声明禁止托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制学习、链接和截图级引用。
- 512 步 raymarch + 阴影/AO + reprojection 对性能要求高，不适合作为实时网页默认效果直接复刻。
- 相机、光照和湖面高度由 sceneSetup 写死，适合电影镜头，不是可交互地形编辑器。

### #859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...

- 原站：https://www.shadertoy.com/view/MtGcWh
- 深读：[doc](../../../deep-generated/shaders/MtGcWh-Eroded_Terrain_Noise.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_eroded_terrain_noise_mit_mixed）
- 技术标签：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、高度场追踪、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个用解析导数噪声模拟侵蚀沟壑的 procedural terrain noise 样本。Buffer A 负责生成高度和导数，Image 默认展示灰度 heightmap，也可切换为简单 3D terrain 或着色高度图。

**做法拆解**

这是 Buffer A + Image 两段结构。Buffer A 生成高度和法线数据：noised() 来自 iq 的 2D gradient noise with analytic derivatives，返回 value 和导数；erosion() 改写自 guil 的 Gavoronoise，加入方向输入并返回解析导数。mountain() 先用 fbm 生成基础高度和斜率，再取导数 curl 得到“沿坡下流”的方向，把这个方向传给多层 erosion noise，并让后一层方向受前一层 erosion 导数影响，形成分叉沟壑。 Buffer A 输出 vec4(h.xyz,1)，其中 x 是高度，y/z 近似法线或导数编码。Image pass 默认 #define HEIGHTMAP，所以直接显示 texture(iChannel0, uv).xxxw。如果关闭 HEIGHTMAP，march() 会从一个固定相机沿高度图步进，做极简 3D heightfield visualization；如果打开 SHADED，则按高度分层调色并用法线做简单光照。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 |

**独特亮点**

先生成带解析导数的基础 terrain，再用导数方向驱动 erosion noise，可得到顺坡流动的沟壑。；每一层 erosion 的导数继续影响下一层方向，可以自然产生分叉结构。；高度、导数/法线一起写入 buffer，便于后续渲染 pass 做 shading 或 terrain march。；用宏在 heightmap、3D visualization、shaded map 间切换，适合算法实验文档化。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#922 Terrian / 程序雪山峡谷与水面场景、#751 [SH16B] valley flight / 山谷飞行 raymarch

**边界与注意**

- Buffer A 主体为 MIT，但 erosion() 改写自 CC BY-NC-SA 3.0 的 Gavoronoise，复用时要区分组件授权。
- 默认输出只是 heightmap，不是完整地形场景；3D 模式也只是简单步进展示。
- march() 固定 0.001 步长、最多 1400 步，主要用于调试而非高性能 terrain renderer。

### #922 Terrian / 程序雪山峡谷与水面场景

- 原站：https://www.shadertoy.com/view/Xd3fR7
- 深读：[doc](../../../deep-generated/shaders/Xd3fR7-Terrian.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_terrian_feedback_cc_by_nc_sa）
- 技术标签：高度场追踪：海面、地形与单值表面、水体与海面、反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、高度场追踪、纹理采样、抗锯齿
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

**做法拆解**

核心渲染在 Buffer A，Image pass 只采样 Buffer A 并做轻量 vignette。源码注释标注为 CC BY-NC-SA 3.0，并提到受 iq 的 Rainforest 和 Shane 的 Dry Rocky Gorge 启发。 地形部分由 noise()、cloud()、terrian() 和 terrian_normal() 组成，march_terrian() 使用 Nimitz 风格的 log-bisection tracing 来找高度场交点，比简单固定步长更稳定。材质上通过高度、坡度和纹理采样混合植被、岩石和雪，bump_mapping()/texcube() 提供局部细节。 水面由 water()、water_normal() 和 intersect_water() 处理。命中水面后，代码会计算反射、折射、泡沫或水体颜色，并和地形、天空混合。terrian_shadow() 提供地形遮挡，天空和雾化部分继承了 iq Rainforest 一类的远景处理思路。 Buffer A 里还保留了可选 AA/上一帧摄像机缓存逻辑，但当前宏配置下主要表现为单帧渲染。Image pass 不改变空间结构，只负责最终屏幕调色。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0: buffer 4dXGR8 | 0: 4dfGRr | | Buffer A | buffer | buffer_a.glsl | 1: texture 3…

**独特亮点**

高度场地形可用 log-bisection tracing 提高交点稳定性。；地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。；水面单独求交后再与地形/天空合成，结构比把水写进同一个高度场清楚。；远景雾、天空光和 vignette 能显著提高程序地形的空间感。；自反馈 buffer 可以为 AA 或摄像机历史状态预留位置，即使当前版本未完全启用。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#751 [SH16B] valley flight / 山谷飞行 raymarch、#859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#272 Frozen Barrens / 多 pass 科幻冰原 shader

**边界与注意**

- 复用受 CC BY-NC-SA 3.0 约束，商业或闭源场景需要谨慎。
- Terrian 标题拼写保留原作，不代表通用术语。
- 场景是固定自然镜头，不是可自由编辑的大型地形系统。

### #18 Elevated / 程序化山地飞行场景

- 原站：https://www.shadertoy.com/view/MdX3Rr
- 深读：[doc](../../../deep-generated/shaders/MdX3Rr-Elevated.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1，texture 1；预览 完整可预览

**为什么读它**

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

**做法拆解**

Buffer A + Image。Buffer A 做主要地形渲染，Image pass 读取 buffer 并做模糊/重投影类后处理。地形是高度场： - terrainH / terrainM / terrainL 是不同精度高度函数。 - noised 提供带解析导数的噪声。 - raycast / render 负责地形求交、软阴影、雾和户外光照。 - camPath / moveCamera 控制飞行路径。 它是 2009 demo Elevated 的 raymarched 版本，重点是地形 marching、户外光照和相机路径。

**独特亮点**

地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。；相机路径是效果的一部分，不是附属功能。；雾和远景云能隐藏高度场远处细节不足。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#146 Canyon / IQ 的程序峡谷地形 shader、#163 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#922 Terrian / 程序雪山峡谷与水面场景

**边界与注意**

- 用途限制严格；本地理解可以，后续训练/公开使用要过滤。
- 固定飞行路径调校充分，自由相机下不一定稳定。

### #55 Volcanic / 外星火山地形 shader

- 原站：https://www.shadertoy.com/view/XsX3RB
- 深读：[doc](../../../deep-generated/shaders/XsX3RB-Volcanic.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 封顶，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、火焰、极光、闪电、等离子与能量线、云、雾、烟与体积积分、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。

**做法拆解**

Buffer A 渲染主画面，Image 输出。noise/fbm4 由 2D texture 派生 3D 噪声；displacement 生成岩石地形，mapTerrain 是高度场距离；raymarchTerrain 找地表，calcNormal 和 softshadow 做法线与阴影。lava 在 xz 平面生成熔岩图案，混入地表颜色和高亮。 mapClouds/raymarchClouds 在地形前后叠加烟云/尘雾；path/moveCamera/setCamera 定义飞行相机。后面还计算旧相机并重投影，做运动模糊/temporal 处理。

**独特亮点**

2D 纹理可以通过坐标组合模拟 3D 噪声。；terrain 与 clouds 分开 raymarch，能控制遮挡和大气层次。；熔岩可作为 mask 混入高亮材质，而不必真实流动。；相机重投影是给 flythrough 增加速度感的好办法。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#751 [SH16B] valley flight / 山谷飞行 raymarch、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#150 Mountains / 程序山脉/森林海岸地形 shader

**边界与注意**

- 地形仍是高度场，不支持洞穴或悬空复杂拓扑。
- 火山/熔岩是视觉材质，不是物理热流模拟。
- IQ 版权注释通常较严格，文档用途应限于本地理解。

### #146 Canyon / IQ 的程序峡谷地形 shader

- 原站：https://www.shadertoy.com/view/MdBGzG
- 深读：[doc](../../../deep-generated/shaders/MdBGzG-Canyon.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、可完整预览
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个 IQ 的程序峡谷地形 shader。它用多张噪声纹理塑造 canyon 高度和岩层 displacement，通过 heightfield raymarch 找到地表，再用法线、软阴影、过滤过的纹理采样、夕阳色和雾化生成雪覆盖的岩石峡谷景观。

**做法拆解**

单 Image pass。terrain 用纹理噪声控制大尺度高度：th 影响主山体，rr 提供岩石/脊线变化，返回负高度。map 把地形高度、三维 displacement 和当前 p.y 组合成 distance-like 值，同时把 p.x 和高度塞进返回值供材质使用。raycast 沿相机射线步进 256/512 次，根据 map 的距离推进，到地形表面后停止。 法线由高度附近的 map 采样估计；cpath 生成沿峡谷移动的相机路径；calcDpDxy 是 IQ 的 raymarch filtering 技巧，用相邻 ray 的差分估计表面 footprint，从而让纹理采样/地形细节更稳定。着色里有软阴影、Oren-Nayar 风格 diffuse、天空雾和雪/岩石材质混合。

**独特亮点**

terrain heightfield 可以用 distance-like map 做 raymarch，不必是真正闭合 SDF。；calcDpDxy 这类 footprint 估计对地形纹理抗闪烁很关键。；低频地形高度和高频 displacement 分离，可以兼顾大形和岩壁细节。；相机路径函数 cpath 让 terrain shader 具备 demo flythrough 能力。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#18 Elevated / 程序化山地飞行场景、#163 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader、#922 Terrian / 程序雪山峡谷与水面场景、#150 Mountains / 程序山脉/森林海岸地形 shader

**边界与注意**

- 源码头部有 IQ 的严格限制，包括不能训练 AI 模型；本报告只作为本地理解笔记。
- 依赖外部噪声/纹理通道，不能视为完全自包含地形。
- LOWDETAIL 默认开启，截图不是最高质量路径。

### #150 Mountains / 程序山脉/森林海岸地形 shader

- 原站：https://www.shadertoy.com/view/4slGD4
- 深读：[doc](../../../deep-generated/shaders/4slGD4-Mountains.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、高度场追踪、SDF_Raymarching、鼠标、音乐 FFT、纹理采样
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。

**做法拆解**

单 Image pass，带 texture/musicstream 输入但视觉主体是程序地形。Terrain 用多层 noise 和旋转矩阵迭代生成山脉高度，Map 把高度场转成 p.y - h 并叠加 Trees 形成林线/树冠高度。Terrain2 是更高精度版本，主要用于法线/颜色细节。 Scene 沿射线用高度差步进，靠近地面后用 BinarySubdivision 在上一次和当前步之间二分 5 次精确定位表面。GetClouds 用固定高度平面上的 FractalNoise 做地平线淡云，GetSky 生成太阳和天空色。主函数通过 CameraPath 自动飞行，计算前方多个高度来稳定相机 y 值，再进行地形命中、光照、雾和后期。

**独特亮点**

高度场 raymarch 适合“步进 + 二分回退”，比纯小步长更稳。；低精度 Terrain 用于行进，高精度 Terrain2 用于法线/材质，是实用性能分层。；tree line 可由高度、噪声和坡面条件混合生成，不必逐棵树建模。；相机高度取前方多个 terrain sample 的加权值，可避免穿地和剧烈抖动。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#107 Frozen wasteland / 寒冷荒原 raymarch 场景、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#751 [SH16B] valley flight / 山谷飞行 raymarch

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地理解材料。
- 树林是高度/颜色近似，不是独立树模型。
- 早期 terrain renderer 风格明显，近景细节和现代 PBR 地形仍有差距。

### #272 Frozen Barrens / 多 pass 科幻冰原 shader

- 原站：https://www.shadertoy.com/view/XltGRX
- 深读：[doc](../../../deep-generated/shaders/XltGRX-Frozen_Barrens.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 封顶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪、SDF_Raymarching、鼠标、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 4，image 1；input buffer 5，texture 4；预览 完整可预览

**为什么读它**

一个多 pass 科幻冰原 shader。它用高度场生成雪地，用重复 SDF 冰板构成外星荒原结构，再结合 PBR 反射折射、体积雾、星空天体和 bloom 后期渲染出寒冷的异星地表。

**做法拆解**

Buffer A 是主场景。Terrain 生成起伏雪地高度，Scene 把地形距离与重复布置的冰柱/冰板几何合并。CastRay 做地形和冰结构的距离场求交，命中后根据位置、法线、反射方向和 PBR helper 计算雪、冰、环境反射与折射。Sky 绘制大天体、星空、太阳和远景颜色，VolumetricFog 沿视线叠加低空雾，让冰原远处融入天光。 后期由 Bloom downsample、水平/垂直 blur 和 Image pass 的 ACES/vignette 完成。源码还提供 FREE_CAMERA，默认镜头是作者预设路径，取消注释后可用鼠标自由看场景。

**独特亮点**

冰雪场景可以把地形高度场和重复 SDF 晶体组合起来，快速建立尺度感。；冰材质需要同时考虑反射、折射和法线扰动，单纯蓝色 diffuse 不够。；低空体积雾能隐藏地形远端的简化，并增强寒冷氛围。；Bloom 与 ACES tone mapping 让高亮冰缘和太阳更自然。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#751 [SH16B] valley flight / 山谷飞行 raymarch

**边界与注意**

- 源码中未看到明确许可声明。
- 本地截图只验证默认相机，未测试 FREE_CAMERA。
- 分类时应同时标注 icy terrain、alien planet、SDF crystals、multi-pass bloom。

### #393 Terrain Erosion Noise / 多 pass 地形侵蚀噪声示例

- 原站：https://www.shadertoy.com/view/7ljcRW
- 深读：[doc](../../../deep-generated/shaders/7ljcRW-Terrain_Erosion_Noise.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、PBR、BRDF、粗糙度与金属度、高度场追踪、SDF_Raymarching、纹理采样、色调映射、fBM_多层噪声
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 2；预览 完整可预览

**为什么读它**

一个多 pass 地形侵蚀噪声示例。它先在 buffer 中预计算基础噪声和方向性侵蚀高度图，再在 Image pass 里对高度场 raymarch，并用坡度、反射、天空散射和 ACES 色调映射生成完整地貌截块。

**做法拆解**

这是 Buffer A、Buffer B、Common、Image 四段结构。Common 定义 noised、相机、天空、BRDF、Rayleigh/Mie 相函数和 ACES tonemap。Buffer B 生成基础多 octave 噪声；Buffer A 的 Erosion 在邻域采样中沿方向累积分支侵蚀，Heightmap 同时返回高度和梯度/派生量。 Image pass 用 GetChannel0/1 读取预计算纹理，march 对高度场做 32 步求交，命中后根据高度、坡度和 breakup texture 区分水、岩石、草地、雪/沉积层。最终通过 Shade、GetReflection、大气散射和 Tonemap_ACES 完成自然光照。

**独特亮点**

把昂贵的地形噪声和侵蚀放到 buffer，主图像 pass 只负责采样和着色。；Heightmap 同时输出高度与导数，可直接服务法线、坡度材质和侵蚀方向。；地形展示用切块侧面能解释高度场层理，比单纯飞行视角更适合知识库。；程序地形要把 sky/tonemap 纳入整理，否则颜色判断会误导高度算法理解。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader

**边界与注意**

- 多 buffer 依赖 previz 输入和纹理通道，本地自动截图只能覆盖默认状态。
- 侵蚀是噪声式近似，不是水力/热力侵蚀模拟。
- 代码量大且参数耦合强，重用时应先抽出 heightmap pipeline。

### #516 Desert Sand / 程序化沙漠地形 shader

- 原站：https://www.shadertoy.com/view/ld3BzM
- 深读：[doc](../../../deep-generated/shaders/ld3BzM-Desert_Sand.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、色调映射、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化沙漠地形 shader。它用噪声高度场生成大沙丘，用重复渐变线生成近景沙纹，再通过函数式 bump、尘雾和天空混合补足尺度感。

**做法拆解**

单 Image pass。地形不是物理沙丘模拟，而是 heightmap。surfFunc 把采样点缩放后叠加三层 2D noise：低频层给大起伏，中频层用三角函数制造 dune edge，小高频层补细节。map 返回 p.y + (.5-sf)*2.，相当于把 XZ 平面按高度场上下扰动。trace 是 96 步高度场 raymarch，远处命中阈值随 t 放宽。 沙纹由 sand 和 sandL 负责。sandL 先生成两组轻微旋转的重复 gradient lines，用 gradient noise 扰动线条，再用三角/平滑波形形成圆润条纹。两层条纹通过近似 screen blend 和底层函数混合。sand 再旋转 45 度、叠第二层更高频沙纹，并用全局 gT 按距离降低 bump 强度，减少远处 Moire。 bumpSurf3D 用 surfFunc 的局部梯度扰动沙纹 uv，让细纹跟随大地形；doBumpMap 对函数式 bump 做四 tap 梯度，修正到切平面后叠到法线上。光照包括 soft shadow、AO、diffuse、低指数 specular、Fresnel/Schlick、砂岩色 fBm、颗粒 hash 和天空反射。getSky 生成渐变天空、太阳和高空云层，getMist 沿视线采样 3D noise 生成尘雾，最终按距离混合天空并做 vignette 和 gamma。 相机沿 z 轴前进，path(z) 让路线左右摆动；camSurfFunc 估算地形高度和坡度，让相机随沙丘上下起伏并轻微 pitch。

**独特亮点**

远处 bump 强度按射线距离衰减，可以显著减轻细密周期纹理的 Moire。；沙纹可以由两组轻微交叉的 repeat gradient lines 混合得到，不一定需要昂贵 erosion。；相机高度用简化版地形函数跟随地面，能让飞行镜头更贴近地形运动。；函数式 bump 可先投影到切平面再叠加法线，避免直接扰动破坏整体地形法线方向。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#626 Bridge / 单 pass raymarch 雪地桥梁场景、#571 RME4 - Crater / 程序化陨石坑地貌 shader、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 沙丘形态是视觉近似，没有风向、颗粒搬运或真实 dune physics。
- 近处沙纹成本不低，作者也在注释中提到可继续优化但会牺牲可读性。

### #751 [SH16B] valley flight / 山谷飞行 raymarch

- 原站：https://www.shadertoy.com/view/XldGR7
- 深读：[doc](../../../deep-generated/shaders/XldGR7-_SH16B_valley_flight.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_valley_flight_motionblur）
- 技术标签：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、高度场追踪、SDF_Raymarching、鼠标、纹理采样
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 1；预览 完整可预览

**为什么读它**

一个山谷飞行 raymarch。Buffer A 用纹理高度场和 Voronoi 云生成峡谷/天空，并把距离写入 alpha；Image pass 根据相机运动方向和深度做方向性 motion blur，形成贴地高速飞行的冲击感。

**做法拆解**

这是 Buffer A + Image 的两 pass。Buffer A 负责真实场景渲染：heightmap() 和 bump() 从两张纹理采样出地形大形与细节，scene(point) 把山谷写成高度场距离，并混合 bump、heightmap 和沿 z 方向蜿蜒的 valley mask。天空的 sky(point) 使用 3D Voronoi 噪声构造云体 SDF。 主循环分两段：先用 256 步 raymarch 地形；如果没有命中，就用 96 步 raymarch 云层。地形命中后计算差分法线、soft shadow、漫反射、高光、雾和天空色。Buffer A 的 alpha 写入 totalDistance，供后处理判断运动模糊强度。 Image pass 读取 Buffer A，并重新构造当前相机方向。它按视线方向估算屏幕空间 blur direction，用 alpha 距离推出 dist，再做 8 次采样的方向性 motion blur，最后 Reinhard tonemapping 和 gamma。iChannel1 的噪声纹理用于 dither 模糊采样位置。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>0:buffer Buffer A | 0…

**独特亮点**

地形主渲染和运动模糊后处理拆 pass，可以保留深度信息用于 blur 强度。；高度纹理加程序 valley mask 是低成本峡谷生成方式。；云体可用单独 SDF 逻辑在 miss terrain 时才采样，节省主路径成本。；blur 方向由相机 ray 估算，比固定屏幕径向模糊更贴近飞行方向。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#55 Volcanic / 外星火山地形 shader

**边界与注意**

- 依赖两张纹理资源，缺失时地形和噪声都会变味。
- 地形和云的 raymarch 步数较高，移动端压力大。
- 后处理 motion blur 是屏幕空间近似，不能处理真实遮挡重投影。

### #779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

- 原站：https://www.shadertoy.com/view/lslfRN
- 深读：[doc](../../../deep-generated/shaders/lslfRN-Dry_Rocky_Gorge.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、云、雾、烟与体积积分、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Dry Rocky Gorge 是一个单 pass 的峡谷飞行 terrain shader。它用一条二维路径控制相机和峡谷中心线，把平面切成沿路径弯曲的峡谷，再叠加噪声、岩石纹理、bump、AO、软阴影、天空云层和雾。知识库中它适合作为“路径驱动地形飞行”“峡谷 SDF 构造”“三平面纹理地形材质”的学习样本。

**做法拆解**

代码结构为 single image pass，复杂度为 medium。核心是一个沿 path(z) 扭曲的峡谷 SDF/height-like map，配合 triplanar texture、bump、软阴影、AO、远景云层和雾。 主要技术归类应收敛为：terrain raymarching、canyon tunnel carving、procedural noise terrain、camera path fly-through、triplanar texture mapping、texture bump mapping、soft shadow/AO、fake cloud layers、distance fog。 - GLSL 行数：662 - GLSL 字节数：25381 - 主要函数名：calcAO, cloudLayers, doColor, fmap, getNormal, getObjectColor, getSky, hash21, hash31, hash33, mainImage, map, n2D, n3D, path, r2, smax, smin, softShadow, terrain, tex3D, texBump, trace, tri - bufferReads: 0 - textureSamples: 0 - loops: 5 - noiseMentions: 21 - raymarchMentions: 0 - sdfMentions: 14 - lightingMentions: 16 - derivativeMentions: 3 Pass 结构如下： | Pass | …

**独特亮点**

用同一个 path(z) 同时驱动地形弯曲和相机前进，可以快速得到稳定的 fly-through 体验。；峡谷可由“平面；管道截面 + 噪声”构造，不需要复杂高度图或 mesh。；三平面贴图适合陡峭岩壁，能避免普通 UV 在垂直面上拉伸。；坡度/法线 n.y 可作为植被、雪、岩石材质混合权重，成本低且直观。；远景云层和雾可以很简化；对峡谷题材来说，空间深度通常比物理准确性更重要。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#626 Bridge / 单 pass raymarch 雪地桥梁场景、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景、#476 Underground Passageway / 路径同步的地下通道 raymarch 场景

**边界与注意**

- 作者注释明确说光照和云层有不少 fudged/hacky 部分，不应当作物理地形渲染参考。
- 单张岩石纹理对最终观感影响很大，本地资源缺失或替换会明显改变画面。
- 几何主要是沿路径的峡谷管道，适合飞行镜头，不适合直接扩展成可自由探索的大地形。

### #93 Cloudy Terrain / 体积树林和云层的地形飞行场景

- 原站：https://www.shadertoy.com/view/MdlGW7
- 深读：[doc](../../../deep-generated/shaders/MdlGW7-Cloudy_Terrain.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 封顶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input texture 3，buffer 2；预览 完整可预览

**为什么读它**

一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。

**做法拆解**

Buffer A 是主渲染，Image pass 做运动模糊和暗角。envelope 用纹理决定地形/植被高度和湖区，mapTerrain 是高度场距离，raymarchTerrain 命中地形。mapTrees 把 0 到 1 高度范围内的密度解释成树林，并根据高度比例、纹理、法线和湖区 mask 生成颜色/密度。 raymarchTrees 从地形命中附近开始向前体积合成树林，mapClouds/raymarchClouds 再对上方云层做线性体积 marching。Image pass 读取 Buffer A 里的速度编码，对当前帧沿速度方向采 32 次形成 motion blur。

**独特亮点**

远景树林可用体积密度层表示，不必实例化树模型。；地形、树林、云层可以分成不同 raymarch 阶段叠加。；在 alpha/速度通道编码 motion vector，可给昂贵场景加速度感。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#276 Swiss Alps / 多 pass 阿尔卑斯山体与体积云 shader、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#272 Frozen Barrens / 多 pass 科幻冰原 shader

**边界与注意**

- 源码有明确严格限制；本地学习可以，公开/训练/复用必须过滤。
- 树木是体积错觉，近距离不会成立。
- 本地截图偏糊，这是 motion blur 和体积采样共同结果。

### #163 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader

- 原站：https://www.shadertoy.com/view/Xs33Df
- 深读：[doc](../../../deep-generated/shaders/Xs33Df-Desert_Canyon.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、纹理采样、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个沿正弦路径挖出的程序沙岩峡谷 shader。它用高度场作为地面，用局部路径坐标生成弯曲隧道，再用 smooth max 把两者融合；追踪采用 log-bisection 来处理复杂表面，并用三平面 bump、AO、软阴影和雾塑造干燥峡谷质感。

**做法拆解**

单 Image pass。场景由 path(z) 控制，它用两组不同频率和振幅的正弦函数决定峡谷/隧道中心线。map 先做一个带正弦起伏的地表高度，再把点的 xy 减去 path(p.z)，得到沿 z 方向弯曲的局部隧道坐标。隧道项 tnl 和地形项 d 用 smooth max 合并，因此峡谷会自然切入丘陵。 追踪使用 logBisectTrace，先按距离推进，一旦符号跨越但没直接命中，就在前后区间里做二分。这适合这种带洞穴、岩面凹凸、细节贴图的“顽固表面”。命中后通过三平面纹理 bump 给岩石增加颗粒，用 soft shadow、曲率、AO 和 sky/fog 做日间峡谷光照。

**独特亮点**

对“沿路径延伸”的洞穴/峡谷，可以先用 path(z) 把空间变成局部隧道坐标。；地面高度场和隧道距离场用 smooth max 融合，能得到自然切入感。；符号跨越后的二分修正很适合有凹凸细节的 SDF/高度混合场。；沙岩质感主要来自三平面 bump、曲率暗化和低频地形起伏的叠加。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#18 Elevated / 程序化山地飞行场景、#146 Canyon / IQ 的程序峡谷地形 shader、#571 RME4 - Crater / 程序化陨石坑地貌 shader、#516 Desert Sand / 程序化沙漠地形 shader

**边界与注意**

- 源码含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 许可声明；复用要遵守非商业和相同方式共享要求。
- 场景是假想峡谷，作者也说明并不遵守真实物理地质。
- 路径和相机绑定较紧，想做自由漫游需要重构 path 与 camera。

### #470 Woods / 程序化森林 SDF 场景

- 原站：https://www.shadertoy.com/view/XsfGD4
- 深读：[doc](../../../deep-generated/shaders/XsfGD4-Woods.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：5 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、火焰、极光、闪电、等离子与能量线、解析几何求交、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 4；预览 完整可预览

**为什么读它**

一个程序化森林 SDF 场景。它用同一套地形和网格函数统一摆放树、草、蘑菇和萤火虫，再通过多纹理材质、雾、软阴影和移动点光做出低机位林地氛围。

**做法拆解**

单 Image pass，使用四张纹理做噪声、树皮、地面石子和颜色变化。terrain 用 3D/2D fbm 生成地形高度，并通过 treeBase 在规则网格上抬高树根区域。map 返回距离，同时把材质和辅助量打进 suvw：地面、树干、蘑菇分别用不同 matID，树和蘑菇都在 cell 中基于 hash/fbm 做尺寸和遮挡变化。 raycast 最多 128 步，命中后 shade 按材质分支：地面混合 dirt/grass/flowers，树干用三向纹理和 green moss，蘑菇用程序化白点。光照由 sun、sky、indirect、soft shadow、specular 和 7 个移动点光组成。moveLights 让点光沿地形附近运动并避开树，doFirefly 用到相机深度 t，只在不被前景挡住时增加 glow。

**独特亮点**

map 返回距离的同时携带材质和局部参数，可以减少后续重复定位。；树木这类自然重复物适合用低频网格定位，再用噪声破坏规则感。；小发光物可以用 analytic glow 加深度判断，不必真的 raymarch 几何。；森林远景靠雾和逆光遮挡重复纹理，比堆更多几何更划算。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#626 Bridge / 单 pass raymarch 雪地桥梁场景、#688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 依赖多张纹理和固定构图，资产缺失时观感会明显下降。
- 地形、树、蘑菇、萤火虫都挤在单 pass，性能和调参耦合较强。
- 原作者版权说明较严格，知识库中适合作学习拆解，不适合直接复用发布。

### #312 Neptune Racing / 带声音的外星地形竞速飞行 shader

- 原站：https://www.shadertoy.com/view/XtX3Rr
- 深读：[doc](../../../deep-generated/shaders/XtX3Rr-Neptune_Racing.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度、解析几何求交、曲线_线段距离、高度场追踪、SDF_Raymarching、音乐 FFT
- Pass/Input：pass image 1，sound 1；input texture 5；预览 完整可预览

**为什么读它**

一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。

**做法拆解**

Image pass 的核心是带 stack 的 sphere tracing。Terrain 从多张纹理取高度，Map 把地形高度和 turbulence 组合成距离。Scene 沿 ray 前进时不只记录第一个命中，而是用 ScoopRadius(t) 计算采样半径，把足够贡献的 8 个地形片段 alpha 和距离压入 aStack/dStack。后面再遍历两个 stack，按距离恢复位置、估算法线、采样 Albedo，并用 DoLighting 合成雾化后的地表。 天空由 GetSky、星点纹理、SphereIntersect 月球和 GetClouds 组成。CameraPath 生成高速飞行曲线，相机高度贴着地形上方，roll 由前后路径夹角控制。Sound pass 复用 CameraPath，用路径速度和纹理噪声合成 rocket/引擎式音频，因此这不是单纯静帧 shader，而是带声音的飞行短片。

**独特亮点**

远景地形可以用“sphere scoop stack”近似多层命中，兼顾抗锯齿、DOF 和透明过渡。；相机路径、画面和声音共享同一速度变量，会让视听同步更自然。；地形飞行要把 camera height 绑定到 Terrain(cameraPos.xz)，否则容易穿地或失去速度感。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#150 Mountains / 程序山脉/森林海岸地形 shader、#751 [SH16B] valley flight / 山谷飞行 raymarch、#107 Frozen wasteland / 寒冷荒原 raymarch 场景、#37 Sirenian Dawn / 程序化外星黎明地形 shader

**边界与注意**

- 依赖多张纹理；Sound pass 可由 Web 查看器生成，但这份深读没有做完整听感验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #362 Rolling hills / 低机位草坡 raymarch 场景

- 原站：https://www.shadertoy.com/view/Xsf3zX
- 深读：[doc](../../../deep-generated/shaders/Xsf3zX-Rolling_hills.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、高度场追踪、SDF_Raymarching、纹理采样、Bloom_Glow、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低机位草坡 raymarch 场景。它先用噪声高度场追踪起伏丘陵，再在命中点附近沿视线二次步进草状距离场，用 Voronoi 草尖、风动噪声和基于距离的 Circle of Confusion 做出大片柔软草地和远处雾化山丘。

**做法拆解**

代码声明为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。它先用 Terrain 的多层 2D noise 构造大尺度丘陵高度，Scene 对高度场做 ray march，命中后用二分细分提高地面交点精度。 草的关键在 GrassBlades。地形命中后并不直接上色，而是沿当前视线进入一个更细的草状距离场 DE，循环 15 步积累 grass alpha。DE 结合 Voronoi、噪声和风动 sin 偏移，产生白色草尖和绿色叶片密度；CircleOfConfusion 根据距离给出采样半径，让远处草自然变成模糊块。最后有天空雾、阳光 glare、gamma、饱和度和暗角。

**独特亮点**

大地形和细草可以分两阶段：先找高度场交点，再局部进入细密草场。；对草这种高频结构，按距离增加模糊半径比硬采样更稳定。；电影黑边和强镜头光晕会显著增强简单地形的成片感。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#751 [SH16B] valley flight / 山谷飞行 raymarch、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#55 Volcanic / 外星火山地形 shader

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 草场依赖很多经验参数，换比例或镜头后需要重调。

### #457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

- 原站：https://www.shadertoy.com/view/XtyGzc
- 深读：[doc](../../../deep-generated/shaders/XtyGzc-Desert_Passage.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、纹理采样、Hash_随机、Voronoi_Cellular
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个沿正弦路径前进的沙漠洞穴 raymarch 场景。它用 gyroid 生成洞体，用快速 cellular tile 破坏洞壁规则性，再通过路径同步相机、岩石纹理 bump、雾和暖色光照做出沙岩通道的深度感。

**做法拆解**

单 Image pass，输入一张岩石纹理。path(z) 用正弦曲线定义通道中心，camera 和 lookAt 都沿同一条路径前进，所以镜头始终顺着通道走。map 先用 gyroid-like dot(cos(p), sin(p.yzx)) 做洞穴基底，再把 p.xy 减去路径偏移，叠加椭圆隧道、地面、屋顶截断和 surfFunc 的 cellular 纹理扰动。 cellTile 是一个低成本 3D cellular pattern：在同一 tile 中放四个球形对象并做旋转/最小值，不使用循环和 hash。这个 cellular 层直接扰动 SDF，另外还有 texture bump 和函数 bump。渲染上用 128 步 sphere tracing、四面体法线、soft shadow、AO、三向纹理采样、mist 积分和暖色天空反射。

**独特亮点**

通道类场景要让 camera path 和 SDF path 使用同一函数，转弯才自然。；直接 raymarch 高成本 Voronoi 前，可用固定多对象 tile 近似 cellular 岩壁。；地形/洞穴适合把 SDF 大形、函数 bump、纹理 bump 分成三层处理。；雾和天光反射能掩盖远处 marching 误差，并增强尺度感。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#516 Desert Sand / 程序化沙漠地形 shader、#476 Underground Passageway / 路径同步的地下通道 raymarch 场景

**边界与注意**

- 场景强依赖固定 forward camera，换视角后构图不一定成立。
- cellular tile 是视觉近似，不是真实 Voronoi，局部重复可能可见。
- 单 pass 中包含 SDF、纹理、bump、雾和光照，调参耦合较重。

### #476 Underground Passageway / 路径同步的地下通道 raymarch 场景

- 原站：https://www.shadertoy.com/view/XdcfDf
- 深读：[doc](../../../deep-generated/shaders/XdcfDf-Underground_Passageway.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、曲线_线段距离、SDF_Raymarching、纹理采样、法线_阴影_AO、可完整预览
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个路径同步的地下通道 raymarch 场景。它先在 buffer 中生成可重复岩石高度图，再把该纹理包到弯曲隧道 SDF 上，结合通风井、地面、bump、曲率和雾做出潮湿岩洞通道。

**做法拆解**

两 pass：Buffer A 在初始若干帧生成一张可重复岩石高度图，Image pass 用它做通道几何和材质。Buffer A 的 splatter 是核心纹理算法：在 7x7 邻域 cell 中放带旋转、缩放、偏移的 rock 楔形/方形对象，取最近距离并混合多层频率，最后把结果存在 alpha 通道。 Image pass 中 path(z) 定义隧道中心线，相机、灯光和 SDF 都沿同一条路径前进。map 先把 p.xy 减去路径偏移，再组合圆/八边形截面的岩洞、地面、重复通风管、shaft holes 和 vent grid，并把四类距离保存到 vObjID 供材质识别。渲染用 128 步 trace、函数 bump、三向纹理 bump、soft shadow、AO、曲率 curve 和砂岩/沙地混合。

**独特亮点**

成本高的程序化岩石纹理可以放到 buffer 初始化阶段，主 pass 只采样。；通道类场景同样要让 camera path、light path 和 SDF path 使用同一函数。；vObjID 保存多个候选距离，命中后再决定材质，比只返回最小距离更利于交界混合。；岩壁可信度主要来自多层 bump、AO、曲率暗化和沙地/岩石交界过渡。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#773 grass field with blades / SDF 独立草叶草场、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- Buffer A 初始生成逻辑和主 pass 强耦合，换分辨率或输入时需要验证缓存刷新。
- 纹理和 bump 采样较多，实时性能压力不小。
- 视觉围绕固定前进镜头设计，自由视角下重复通风结构会更明显。

### #571 RME4 - Crater / 程序化陨石坑地貌 shader

- 原站：https://www.shadertoy.com/view/MlSBDt
- 深读：[doc](../../../deep-generated/shaders/MlSBDt-RME4_-_Crater.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、音乐 FFT、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化陨石坑地貌 shader。它用噪声平面与大圆形坑壁 SDF 平滑融合，再通过 over-relaxed raymarch、软阴影、AO、暖色天空和距离雾渲染出橙褐色 crater landscape。

**做法拆解**

单 Image pass，地貌由一个被噪声扰动的平面和环形坑体 SDF 构成。noise_3 与 fbm 生成 3D 噪声；scene(p) 先用 localNoise 扰动高度，把平面设为 p.y，再用指数型 smin 把平面和 length(p)-25 的大圆形坑壁平滑融合，并用 max(..., -length(p)+29+localNoise) 限制成环形坑结构。 渲染器默认使用 enchancedRayMarcher。它不是简单 t += d，而是带 over-relaxation 的 sphere tracing：维护 omega=1.3、上一半径、步长和 candidate error，若检测到 SOR 失败就回退步长并降到 omega=1。它记录像素半径阈值下误差最小的 candidate t，最后用 candidate 作为命中距离，减少远距离地形闪烁。 softShadow 对光线方向最多 125 步采样地形距离，getNormalHex 用单边差分求法线，getAO 沿法线向外采样估算环境遮蔽。Sky 用太阳方向和地平线颜色混出暖色天空。doColor 则用橙色材质、diffuse/specular 和光照近似给坑壁着色。 主函数让相机绕原点旋转：ro=(cos(-t*.1)*48,18,sin(-t*.1)*48)，看向 crater 中心。最后按距离混合天空雾，并做轻微 vignette/gamma。

**独特亮点**

平面高度场与径向 SDF 的平滑并集可以快速形成坑口/火山口结构。；Over-relaxed sphere tracing 适合远距离地形，提高步进效率同时保留候选误差。；用距离雾混天空能让单一地貌更有尺度感。；大尺度地形的 normal/AO 可以用较粗采样，视觉上仍然稳定。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#516 Desert Sand / 程序化沙漠地形 shader、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景、#913 desert / 程序化自然地形或植被场景、#163 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader

**边界与注意**

- 场景主要是一个中心 crater，缺少多层地貌变化。
- 材质较简单，岩石纹理主要来自几何噪声和光照。
- vol 从音频/纹理通道读取但实际视觉贡献很弱。

### #626 Bridge / 单 pass raymarch 雪地桥梁场景

- 原站：https://www.shadertoy.com/view/Mds3z2
- 深读：[doc](../../../deep-generated/shaders/Mds3z2-Bridge.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_restricted）
- 技术标签：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Bridge 是一个单 pass raymarch 雪地桥梁场景。它用 SDF 组合桥梁结构，用噪声纹理生成雪地高度和树林分布，再通过软阴影、AO、云影、雾化和后处理塑造完整冬季环境。适合学习 SDF 场景组织、程序地形与三平面纹理采样，但受源码版权限制，只应作为本地分析案例。

**做法拆解**

单 Image pass，使用 3 个 texture 输入：石材/噪声/法线或扰动纹理。bridge 用 SDF 组合出桥体、拱、栏杆、柱子和球形装饰，桥面拱形由 cos(pi*z/20) 控制。terrain 从纹理噪声生成雪地高度，并为桥下河道/低洼区做形状修正。trees 在远处网格中按纹理随机种树，用 cone-like SDF 形成林线。 map 按 terrain、bridge、水面、trees 组合距离和材质 id。raycast 是标准 sphere tracing；calcNormal 用四面体采样估算法线；softshadow 和 calcOcc 提供软阴影与 AO。shade 根据材质 id 分配雪地、石桥、水面等材质，并用 texturize 做 biplanar / triplanar 风格采样，减少 UV 展开需求。 天空与云影也来自 texture noise：背景先生成蓝天和太阳光，再用 iChannel1 做云层混合；地表光照会乘以 cloudShadow，让云影影响桥和雪面。

**独特亮点**

用材质 id 随距离一起返回，能让 map 同时服务 raymarch 和 shading。；桥梁这类硬表面可用 box、sphere、cone 与重复 mod 组合出栏杆细节。；Terrain、主体模型、水面和树木分层进入 map，便于逐项加 bounding volume 优化。；三平面纹理采样适合给 SDF 模型贴石材/雪地，不需要显式 UV。；云影可以通过把世界点投射到高空纹理坐标来近似，成本比真实云体阴影低。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#516 Desert Sand / 程序化沙漠地形 shader、#688 Sphere FBM Terrain / Sphere FBM Terrain 的核心不是“噪声高度地形”、#470 Woods / 程序化森林 SDF 场景

**边界与注意**

- 源码明确禁止复制、分发、商用、NFT 和 AI 训练；知识库只保留分析摘要和本地复核路径。
- 纹理输入强绑定，换资源会显著改变桥面和雪面质感。
- 场景是手调构图，桥模型和地形比例耦合紧密，复用时需要重建尺度。

### #810 Terrain Tubes / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/4sjXzG
- 深读：[doc](../../../deep-generated/shaders/4sjXzG-Terrain_Tubes.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Bloom_Glow
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Terrain Tubes 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、height-field / terrain tracing、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcNormalHigh、calcNormalMed、calcShadow、camPath、dome 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：363 - GLSL 字节数：10198 - 主要函数名：calcNormalHigh, calcNormalMed, calcShadow, camPath, dome, interesct, mainImage, map, mapH, noi, setCamera, terrainHigh, terrainLow, terrainMed, tubes, tubesH - bufferReads: 0 - textureSamples: 14 - loops: 4 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#18 Elevated / 程序化山地飞行场景、#516 Desert Sand / 程序化沙漠地形 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000130-4sjXzG-Terrain_Tubes/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcNormalHigh、calcNormalMed、calcShadow、camPath、dome、interesct 的职责；确认 技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #107 Frozen wasteland / 寒冷荒原 raymarch 场景

- 原站：https://www.shadertoy.com/view/Xls3D2
- 深读：[doc](../../../deep-generated/shaders/Xls3D2-Frozen_wasteland.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、解析几何求交、高度场追踪、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个寒冷荒原 raymarch 场景。它用程序高度场、冰脊状距离结构和三维噪声生成雪地峡谷，并在主 raymarch 中同步累积体积雾，再用冷色天空、阴影、bump 和合成音效表现风雪荒地的行进感。

**做法拆解**

这是 Image pass 加 Sound pass 的场景。Image pass 中 height/camHeight 生成大尺度地形起伏，vine 实际上给场景添加长条状起伏/冰脊结构；map 把地形高度、两组 vine 和三维噪声组合成距离场。这里的地表不是 mesh，而是高度场/SDF 混合。 march 在前进时不仅找地表，还在每个步进位置调用 fogmap 累积漂移雾量，所以雾会在靠近物体、步长较小的区域更厚。命中后用 normal、bump、shadow、Occ、Sky 和远雾合成冷色光照。Sound pass 生成噪声、风声/脚步感的合成音频，使这个 shader 不是纯视觉条目。

**独特亮点**

地形 march 时顺带采样雾密度，可以让雾自然集中在细节区域。；高度场和 SDF 条带结构混合，能快速产生峡谷/冰脊类地貌。；Sound pass 可为环境 shader 添加可学习的“氛围声音”维度。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#150 Mountains / 程序山脉/森林海岸地形 shader、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#751 [SH16B] valley flight / 山谷飞行 raymarch、#966 Paroi Jaune / 黄色岩壁/地貌特写 shader

**边界与注意**

- 雾与雪不是物理散射模拟，主要是视觉经验公式。
- 地形材质较统一，缺少岩石、冰面、积雪层的明确分层。
- 代码基于其他模型改造，后续整理时需要把来源和改写部分分开标注。

### #920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层

- 原站：https://www.shadertoy.com/view/Msf3zX
- 深读：[doc](../../../deep-generated/shaders/Msf3zX-Foggy_Mountains_2.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：2 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、鼠标、音乐 FFT、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Foggy Mountains 2 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 base、clouds、ground、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：84 - GLSL 字节数：2335 - 主要函数名：base, clouds, ground, mainImage, noise, noises, rotate - bufferReads: 0 - textureSamples: 2 - loops: 2 - noiseMentions: 5 - raymarchMentions: 1 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 base、clouds、ground、mainImage、noise、noises 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#956 Haunted Forest / 自然景观场景，包含地形、天空或云层、#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#150 Mountains / 程序山脉/森林海岸地形 shader、#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000120-Msf3zX-Foggy_Mountains_2/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 base、clouds、ground、mainImage、noise、noises 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #956 Haunted Forest / 自然景观场景，包含地形、天空或云层

- 原站：https://www.shadertoy.com/view/4dl3z7
- 深读：[doc](../../../deep-generated/shaders/4dl3z7-Haunted_Forest.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Blur_Gaussian_Bokeh
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Haunted Forest 是一个自然景观场景，包含地形、天空或云层。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、fractal iteration / folding、volumetric rendering、lighting / material shading。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 branch、fbm、fir、hash、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：332 - GLSL 字节数：11126 - 主要函数名：branch, fbm, fir, hash, mainImage, noise, tree1, tree2, trunk - bufferReads: 0 - textureSamples: 13 - loops: 4 - noiseMentions: 32 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | 0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 branch、fbm、fir、hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技…

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#516 Desert Sand / 程序化沙漠地形 shader、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000116-4dl3z7-Haunted_Forest/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 branch、fbm、fir、hash、mainImage、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #37 Sirenian Dawn / 程序化外星黎明地形 shader

- 原站：https://www.shadertoy.com/view/XsyGWV
- 深读：[doc](../../../deep-generated/shaders/XsyGWV-Sirenian_Dawn.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：4 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、星空、星云、行星与宇宙尺度、高度场追踪、SDF_Raymarching、纹理采样、抗锯齿、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 1；预览 完整可预览

**为什么读它**

一个程序化外星黎明地形 shader。它用噪声高度场和 relaxation marching 渲染红色荒原，再通过曲率、bump、非均匀雾、星空和低角度大气散射塑造行星日出。适合学习远距离地形 raymarch、地平线雾化和低太阳氛围构图。

**做法拆解**

Buffer A 是主渲染，Image 只是把 Buffer A 输出到屏幕。terrain 用带导数的噪声叠加出高度；map 把高度场转成距离；march 使用作者注释里的 relaxation marching，在远距离地形上放宽精度、减少步数。命中后用 normal、bump、curv 给岩石添加法线扰动和曲率暗部，再叠加 scatter 大气散射、IQ 风格非均匀 fog 和 stars。 这份代码的特色是把“宏大地形 + 低太阳 + 大气层”压进一个 terrain pass，视觉可信度主要来自雾、散射和远景压缩，而不是复杂模型。

**独特亮点**

远距离 terrain 可以放宽 march 精度换取速度。；曲率项能快速强化山脊、坑洼和岩石暗部。；天空散射和地表雾要一起调，才会形成晨昏的行星尺度感。；Image pass 只做输出时，Buffer A 可以承担抗锯齿/反馈扩展空间。

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#687 Advanced Terrain Erosion Filter / 程序化水体或海面效果、#55 Volcanic / 外星火山地形 shader、#922 Terrian / 程序雪山峡谷与水面场景、#18 Elevated / 程序化山地飞行场景

**边界与注意**

- 地形是单高度场，没有洞穴、悬崖下穿或独立物体。
- 氛围强依赖固定红色调和低机位。
- 物理大气只是近似散射，不是真实行星模拟。

### #727 The Cave / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/MsX3RH
- 深读：[doc](../../../deep-generated/shaders/MsX3RH-The_Cave.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：3 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、抗锯齿
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

The Cave 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 Dist2D、Distance、Position、Position3D、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：177 - GLSL 字节数：5722 - 主要函数名：Dist2D, Distance, Position, Position3D, mainImage, nmap - bufferReads: 0 - textureSamples: 6 - loops: 3 - noiseMentions: 0 - raymarchMentions: 1 - sdfMentions: 2 - lightingMentions: 3 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | 1:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>0:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>2:texture /media/a/92d7758c402f0927011ca8d0a7e40251439fba3a1dac26f5b8b62…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；地形、山谷、沙漠与自然场景：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#516 Desert Sand / 程序化沙漠地形 shader、#779 Dry Rocky Gorge / 单 pass 的峡谷飞行 terrain shader、#163 Desert Canyon / 沿正弦路径挖出的程序沙岩峡谷 shader、#457 Desert Passage / 沿正弦路径前进的沙漠洞穴 raymarch 场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000140-MsX3RH-The_Cave/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 Dist2D、Distance、Position、Position3D、mainImage、nmap 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #913 desert / 程序化自然地形或植被场景

- 原站：https://www.shadertoy.com/view/ltcGDl
- 深读：[doc](../../../deep-generated/shaders/ltcGDl-desert.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景
- 难度与角色：2 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、解析几何求交、曲线_线段距离、SDF_Raymarching、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

desert 是一个程序化自然地形或植被场景。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、lighting / material shading、path tracing / ray tracing、texture / media sampling。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 calcNormal、hash、interesct、mainImage、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；texture-sampling: texture / media sampling。 - GLSL 行数：166 - GLSL 字节数：4471 - 主要函数名：calcNormal, hash, interesct, mainImage, noise, render, softShadow, terrainH - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 10 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 9 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 calcNormal、hash、interesct、mainImage、noise、render 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；地形、山谷、沙漠与自然场景：学习大尺度地貌、地平线雾、植被假象、相机路径和构图。；技术实现/几何生成/解析几何求交；技术实现/几何生成/曲线_线段距离

**学习动作**

- 写一个山地 fly-through
- 加远景雾和云影
- 用简单形状伪装远景森林

**对照阅读**

#571 RME4 - Crater / 程序化陨石坑地貌 shader、#920 Foggy Mountains 2 / 自然景观场景，包含地形、天空或云层、#859 Eroded Terrain Noise / 用解析导数噪声模拟侵蚀沟壑的 procedural terra...、#18 Elevated / 程序化山地飞行场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-ltcGDl-desert/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 calcNormal、hash、interesct、mainImage、noise、render 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/曲线_线段距离、技术实现/几何生成/SDF_Raymarching 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
