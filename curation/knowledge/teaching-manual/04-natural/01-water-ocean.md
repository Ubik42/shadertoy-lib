# 4.1 水体与海面

[返回教学手册目录](../README.md)

所属阶段：自然与能量现象：水、地形、云、火焰、宇宙

学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

## 学习定位

### 要掌握的概念

- wave octave
- sea height
- water normal
- Fresnel
- specular highlight
- droplet field

### 练习目标

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #1 Seascape / 完全程序生成的海面 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、… | [doc](../../../deep-generated/shaders/Ms2SD1-Seascape.md) |
| #911 Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 已深读，可直接学习（reviewed_visual_and_code） | Where the River Goes (+ PostFX) 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field … | [doc](../../../deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md) |
| #623 Moana Water Shader / 可交互的体积水体 shader | 已深读，可直接学习（reviewed_visual_and_code） | Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。 | [doc](../../../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md) |
| #624 Castaway / 海滩与浅海完整场景 shader | 已深读，可直接学习（reviewed_visual_and_code_audio_input） | Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状… | [doc](../../../deep-generated/shaders/wt3XDj-Castaway.md) |
| #895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 已深读，可直接学习（reviewed_visual_and_code_rough_seas_sound） | 一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。 | [doc](../../../deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md) |
| #898 Even faster procedural ocean / 追求速度的单 pass 程序海面 | 已深读，可直接学习（reviewed_visual_and_code_fast_procedural_ocean） | 一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。 | [doc](../../../deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md) |
| #589 Malmousque / 多 pass 海岸 raymarch shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。 | [doc](../../../deep-generated/shaders/fldSRB-Malmousque.md) |
| #660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_lake） | Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass … | [doc](../../../deep-generated/shaders/wl3czN-Day_at_the_Lake.md) |

### 横向比较顺序

- 高度场追踪：海面、地形与单值表面：7 个。先读 #1 Seascape / 完全程序生成的海面 shader、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#898 Even faster procedural ocean / 追求速度的单 pass 程序海面，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 地形、山谷、沙漠与自然场景：7 个。先读 #624 Castaway / 海滩与浅海完整场景 shader、#589 Malmousque / 多 pass 海岸 raymarch shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 反射、折射、Fresnel 与玻璃/水/晶体：6 个。先读 #623 Moana Water Shader / 可交互的体积水体 shader、#277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader、#167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 云、雾、烟与体积积分：5 个。先读 #177 Misty Lake / 湖面晨雾风景 shader、#337 Lonely Waters / 轻量程序海洋 shader、#775 Underwater Sun Rays / 程序化水体或海面效果，比较它们的几何入口、材质项、pass 分工和性能取舍。
- Hash、随机、噪声与 fBM：4 个。先读 #56 Tileable Water Caustic / 极简可平铺水下焦散 shader、#594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...、#715 Foamy water / 低成本 2D 水面泡沫纹理，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 生成记录，待确认深度（reviewed_code_preview_limited） | 一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。 | [doc](../../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md) |
| #907 Wind Waker Ocean / 程序化水体或海面效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Wind Waker Ocean 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 b… | [doc](../../../deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md) |
| #775 Underwater Sun Rays / 程序化水体或海面效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Underwater Sun Rays 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm… | [doc](../../../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md) |
| #858 Beneath the Sea / 程序化水体或海面效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Beneath the Sea 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lig… | [doc](../../../deep-generated/shaders/4ljXWh-Beneath_the_Sea.md) |
| #981 Storm in a teacup / 程序化水体或海面效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Storm in a teacup 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、pro… | [doc](../../../deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md) |
| #849 A river / 程序化水体或海面效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | A river 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、textur… | [doc](../../../deep-generated/shaders/MsSGWK-A_river.md) |

本章学习目标：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

## 本章技术分布

- Shader 数量：39
- 难度范围：1-5
- 角色结构：核心 23，参考 10，案例 3，教程 2，封顶 1
- 预览能力：完整可预览 34，媒体缺失 3，视觉可预览 2
- 整理质量：已深读 30，结构化草稿 8，其他生成/未知 1

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/运行能力/可完整预览 | 34 |
| 技术实现/几何生成/SDF_Raymarching | 32 |
| 技术实现/渲染与材质/反射_折射_Fresnel | 29 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 27 |
| 技术实现/渲染与材质/法线_阴影_AO | 26 |
| 技术实现/运行能力/依赖外部媒体 | 21 |
| 技术实现/程序信号/fBM_多层噪声 | 20 |
| 技术实现/音视频与输入/纹理采样 | 19 |
| 技术实现/渲染与材质/体积渲染 | 17 |
| 技术实现/几何生成/高度场追踪 | 15 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 14 |
| 技术实现/程序信号/Hash_随机 | 12 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 高度场追踪：海面、地形与单值表面（7）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/渲染与材质/反射_折射_Fresnel、技术实现/几何生成/高度场追踪、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #1 Seascape / 完全程序生成的海面 shader | 3 | 核心 | 用高度场追踪替代完整 SDF，适合海面、沙丘、地形这类单值表面。；大浪和小浪分开叠加：低频负责轮廓，高频负责表面细节。；水色不是单一蓝色，而是由反射、折射、视角和光照共同混合。；… |
| #911 Where the River Goes (+ PostFX) / 程序水体与波浪效果 | 5 | 参考 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；… |
| #898 Even faster procedural ocean / 追求速度的单 pass 程序海面 | 3 | 教程 | 海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。；交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。；exp(sin(x)-1) 类型波形比普通 sin … |
| #139 Oceanic / 早期 Shadertoy 程序海洋场景 | 4 | 核心 | 海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。；高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。；寻水… |
| #701 Sea the Night / 夜色海面摄影感 shader | 4 | 核心 | 水面高度可以先用多方向波函数生成，再用高度场 raymarch 求交。；渲染 pass 把线性距离写进 alpha，后处理 pass 就能做景深。；黄金角采样适合 bokeh/D… |
| #27 Very fast procedural ocean / 追求速度的程序海面 shader | 3 | 核心 | 正弦波也能产生复杂海面，关键在方向、频率、权重的逐层变化。；求交迭代数和法线迭代数可以分开，视觉质量集中花在法线上。；距离越远越平滑法线，可以抑制 aliasing。；简化大气加… |

### 地形、山谷、沙漠与自然场景（7）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/渲染与材质/反射_折射_Fresnel、技术实现/运行能力/可完整预览。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #624 Castaway / 海滩与浅海完整场景 shader | 5 | 参考 | 状态 buffer 只写少量像素即可保存相机、自动漫游和交互控制。；岸线泡沫可以由水面高度和地形高度差驱动，比单纯噪声更稳定。；水下颜色可以拆成海床漫反射、caustics、ex… |
| #589 Malmousque / 多 pass 海岸 raymarch shader | 5 | 参考 | 天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。；近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。；水面可用同一命中点拆成反射、折射、Beer… |
| #660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader | 5 | 参考 | 同一套 noise 思路贯穿地形、云和水面，能让自然场景的纹理语言统一。；水面反射可以先把主场景模糊，再用 GGX 采样屏幕空间反射，成本比真实二次场景渲染低。；体积云可用密度导… |
| #509 Waterworld / 完整的程序化海岸地形 shader | 5 | 参考 | 水下地形可以用水面法线扰动采样坐标，再按深度混合浅水和深水色。；海岸泡沫适合由水位和地形高度差驱动，而不是只贴在固定 uv。；鼠标参数映射到水位和清澈度，是调试水体 shader… |
| #731 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的... | 3 | 核心 | map() 返回 min 距离时额外保留两个场的差值，可在 shading 阶段判断过渡边界。；带导数的噪声能在 fbm 累积时抑制过密坡面，减少地形破碎感。；海面不一定要单独求… |
| #96 Where the River Goes / 河流地形与水流渲染器 | 4 | 核心 | 河道可以通过“地形高度；河床 offset”得到，而不是单独建 mesh。；流速应来自河道方向、深度和梯度，泡沫可随障碍/浅滩增强。；两组错相流动 normal 混合，是隐藏水纹… |

### 反射、折射、Fresnel 与玻璃/水/晶体（6）

合并读法：这一组要把视角相关项放在首位：先看 Fresnel 权重，再看反射源、折射路径、吸收色和高光如何共同决定材质。 共享技术主要是 技术实现/运行能力/依赖外部媒体、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/反射_折射_Fresnel。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #623 Moana Water Shader / 可交互的体积水体 shader | 5 | 参考 | 把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互。；水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动。；水体颜色主要来自路… |
| #277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader | 5 | 封顶 | 角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度。；水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射。；AABB 测… |
| #167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader | 3 | 核心 | 用网格哈希分布涟漪中心，可以避免全局粒子状态。；中心差分估计波形坡度，可以绕开屏幕导数导致的 2x2 alias。；多个涟漪坡度累加后再归一化，比直接叠加亮度更像水面法线。；鼠标… |
| #489 Frozen Lake / 平面冰湖 shader | 4 | 核心 | 冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。；多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。；远山和云可以直接写在 sky fun… |
| #754 Xor - Cool Lake / 短小的水面折射/反射参考 | 3 | 核心 | doBackground() 同时服务天空、地面和水材质，可减少环境逻辑重复。；对水面高度场做 raymarch，再用差分 normal 控制反射/折射，是低成本水体方案。；反射… |
| #849 A river / 程序化水体或海面效果 | 2 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水… |

### 云、雾、烟与体积积分（5）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #177 Misty Lake / 湖面晨雾风景 shader | 4 | 核心 | 湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重。；远山高度场不必精确 raymarch，粗步进加少量二分已经足够。；云雾体积可用 alpha 累积后混合背… |
| #337 Lonely Waters / 轻量程序海洋 shader | 3 | 核心 | 快速海面可从高度场开始，不必一上来做复杂体积或 FFT。；exp(sin(x)-1) 叠加方向波能产生比普通 sine 更尖锐的波峰。；反射天空和折射太阳高光一起用，能让低成本水… |
| #775 Underwater Sun Rays / 程序化水体或海面效果 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放… |
| #858 Beneath the Sea / 程序化水体或海面效果 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放… |
| #981 Storm in a teacup / 程序化水体或海面效果 | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放… |

### Hash、随机、噪声与 fBM（4）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/运行能力/可完整预览、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #56 Tileable Water Caustic / 极简可平铺水下焦散 shader | 2 | 核心 | 周期域 mod(uv*TAU, TAU) 是做无缝动画纹理的关键。；少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。；高次幂压暗底色、突出亮线，非常适合焦散。；加 ti… |
| #594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh... | 4 | 核心 | 最近点和次近点的距离差可以直接当 Voronoi 边缘强度。；从相机到 z=0 的预投影能减少低视角高度场 march 的空跑。；非物理海面可以用反射天空和扫描线提升“发光网格”… |
| #715 Foamy water / 低成本 2D 水面泡沫纹理 | 2 | 教程 | 三角坐标反馈可以快速生成泡沫、烟雾、能量丝等有机纹理。；用径向或 SDF mask 控制 foaminess，能把同一纹理约束到岸线、物体边缘或水池边。；MAX_ITER 是质量… |
| #850 Noise animation - Watery / 程序化水体或海面效果 | 1 | 案例 | 用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。… |

### 多 Pass 管线、反馈 Buffer 与时间累积（3）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/状态与模拟/多 Pass 管线、技术实现/程序信号/Hash_随机、技术实现/后处理/Blur_Gaussian_Bokeh。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #661 International Shipping / CC0 折纸船水面 heightmap shader | 5 | 参考 | 昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。；水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船… |
| #303 Outrun The Rain / 雨中 synthwave 驾驶场景 | 4 | 核心 | 粒子状态可以塞进 buffer 第一行，屏幕其他区域保存 trail 场。；“经过旧水痕时寿命更长”能让雨滴自然并流，不需要复杂流体。；折射雨滴不必真正模拟水体，只要把屏幕法线反… |
| #983 anime water splash FX / 程序化水体或海面效果 | 4 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定… |

### 音频、鼠标、键盘与交互控制（2）

合并读法：这一组要按“输入/状态/绘制”三块读：输入如何编码，状态如何保存，最终图形或文字如何从函数生成。 共享技术主要是 技术实现/程序信号/Hash_随机、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下... | 4 | 参考 | 只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。；用过去一秒的 cameraLocation() 判断是否刚入水，再控制… |
| #977 Submerge / 水下氛围 shader | 4 | 参考 | 简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感。；多级 fibonacci_blur() 适合做柔和水体 bloom 和光晕。；视觉 pass 与 Sound… |

## 案例详解

### #1 Seascape / 完全程序生成的海面 shader

- 原站：https://www.shadertoy.com/view/Ms2SD1
- 深读：[doc](../../../deep-generated/shaders/Ms2SD1-Seascape.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序生成的海面 shader。它用多层噪声波构造动态高度场，通过高度场追踪找到视线与海面的交点，再用法线估计、Fresnel、天空反射和窄太阳高光塑造低机位海浪画面。适合学习无限海面、水体着色和无贴图波浪生成，不适合直接表达岸线、泡沫、船体交互或水下效果。

**做法拆解**

单 Image pass，无外部输入。核心函数很清楚： - sea_octave 生成单层波形。 - map / map_detailed 把多层波叠成海面高度。 - heightMapTracing 沿视线找高度场交点。 - getNormal 从高度场差分估算法线。 - getSeaColor 混合 Fresnel、天空反射、水体折射色、漫反射和太阳高光。 它的求交不是通用 SDF sphere tracing，而是对高度场做区间逼近：从远近两个采样端逐步插值到海面交点。这就是它能在单 pass 中快速得到连贯海面的原因。

**独特亮点**

用高度场追踪替代完整 SDF，适合海面、沙丘、地形这类单值表面。；大浪和小浪分开叠加：低频负责轮廓，高频负责表面细节。；水色不是单一蓝色，而是由反射、折射、视角和光照共同混合。；远处波纹可以靠透视压缩自然形成，不必显式画“远景纹理”。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#754 Xor - Cool Lake / 短小的水面折射/反射参考、#898 Even faster procedural ocean / 追求速度的单 pass 程序海面、#139 Oceanic / 早期 Shadertoy 程序海洋场景、#731 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...

**边界与注意**

- 没有外部物体、泡沫、岸线或水体体积。
- 摄像机和构图强绑定，换视角后需要重新调海浪尺度和高光。
- 法线来自高度场差分，不是物理水模拟。

### #911 Where the River Goes (+ PostFX) / 程序水体与波浪效果

- 原站：https://www.shadertoy.com/view/XdG3zd
- 深读：[doc](../../../deep-generated/shaders/XdG3zd-Where_the_River_Goes_PostFX_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、纹理采样、Bloom_Glow
- Pass/Input：pass buffer 2，image 1；input buffer 2，texture 2，musicstream 1；预览 媒体缺失

**为什么读它**

Where the River Goes (+ PostFX) 是一个程序化水体或海面效果。代码结构属于 buffer + image，主要技术线索包括 raymarching / sphere tracing、height-field / terrain tracing、procedural noise / fbm、lighting / material shading。它还会采样 musicstream、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 buffer + image，复杂度为 high。 主要技术归类为：raymarching: raymarching / sphere tracing；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1084 - GLSL 字节数：29965 - 主要函数名：AddSkyLight, AddSunLight, ApplyPostFX, ApplyVignetting, FBM, FBM_DXY, FBM_Simple, GIV, GetBaseFlow, GetCameraRayDir, GetCoC, GetEnvColour, GetFlowDistance, GetFlowRate, GetFresnel, GetGradient, GetRayColour, GetRiverBedOffset, GetRiverMeander, GetRiverMeanderDx, GetSceneColour, GetSceneDistance, GetSceneNormal, GetSkyColour, GetS…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用高度场求交和法线估计构造地形、水面或海面。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#977 Submerge / 水下氛围 shader、#623 Moana Water Shader / 可交互的体积水体 shader、#624 Castaway / 海滩与浅海完整场景 shader、#983 anime water splash FX / 程序化水体或海面效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-XdG3zd-Where_the_River_Goes_PostFX_/thumbnail.jpg

### #623 Moana Water Shader / 可交互的体积水体 shader

- 原站：https://www.shadertoy.com/view/wlsyzH
- 深读：[doc](../../../deep-generated/shaders/wlsyzH-Moana_Water_Shader.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、解析几何求交、SDF_Raymarching、键盘、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

Moana Water Shader 是一个可交互的体积水体 shader。它用 SDF 水面入口、折射路径、Beer-Lambert 吸收、白浪泡沫、湿沙反射和云层天空组合出浅海泻湖效果，适合学习透明水体的完整渲染链路。

**做法拆解**

结构是 Buffer A 渲染整幅画面，Image pass 只把 Buffer A 拷贝到屏幕。Buffer A 里同时保存可交互水体参数：折射率 WaterIor、湍流 WaterTurbulence、吸收 WaterAbsorption 和 WaterColor。第 0 行前几个像素用来持久化这些参数，键盘可实时调节并编码/解码水色。 水面不是单纯高度图，而是 SDF 体积。QueryOceanDistanceField 把正弦大波、fbm 湍流和平面水位相加；QueryVolumetricDistanceField 再用球形体积和地面平面做平滑差集/并集，形成大片透明水体。IntersectVolumetric 先 sphere trace 找入口，再用二分细化边界。 Render 先求不透明场景的沙地、岩石和水面近似上界，再处理进入水体后的路径。第一次进入时计算水面法线、Fresnel、反射和折射；靠近地面时用 Voronoi/noise 生成 white water。水中 march 时使用 Beer-Lambert 吸收，根据步长累积水色、太阳光和近似阴影；离开水体时再处理内部反射或再次折射。

**独特亮点**

把水体参数写进 buffer 像素，可以在纯 shader 环境里做持久化交互。；水面入口用 sphere trace，命中后用二分细化，能减少水面边缘跳动。；水体颜色主要来自路径长度上的吸收和散射，不只是表面贴色。；靠近岸边的 white water 可以由高度差、Voronoi 和噪声共同驱动。；湿沙可用低 roughness + Fresnel 天空反射增强真实感。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#624 Castaway / 海滩与浅海完整场景 shader、#983 anime water splash FX / 程序化水体或海面效果、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#649 La calanque / 峡湾浅海 raymarch shader

**边界与注意**

- 主要逻辑集中在一个很长的 Buffer A，阅读和改写成本较高。
- keyboard 输入在本地 viewer 中属于 visual-only 支持，默认截图没有覆盖参数调节流程。
- SDF 水体是视觉近似，不是真实流体模拟。

### #624 Castaway / 海滩与浅海完整场景 shader

- 原站：https://www.shadertoy.com/view/wt3XDj
- 深读：[doc](../../../deep-generated/shaders/wt3XDj-Castaway.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_audio_input）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、键盘、鼠标、音乐 FFT、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 2，keyboard 1，musicstream 1；预览 媒体缺失

**为什么读它**

Castaway 是一个海滩与浅海完整场景 shader。它把相机状态、程序地形、岸线波、透明海水、泡沫、湿沙、云层天空和景深后处理拆到多个 pass 中，形成可游走的海岸线演示。适合学习自然场景组织、海水折射和互动相机 buffer 状态。

**做法拆解**

Common 提供相机、hash/noise、天空、地形高度和岩石/沙地采样。Buffer A 是状态 pass，只写 buffer 第一行：保存 CameraState、FlyCamState 和 WanderCamState。默认 WanderCam 会沿岸边游走、坐下/起身、轻微抖动镜头；按空格可切换 FlyCam，并用 WASD、鼠标和 Shift 控制移动。 Buffer C 是主渲染 pass。水面高度由 Water_GetWaves 多 octave 波形、GetShorelineWaves 岸线波和 terrain 高度共同决定。Map_Trace 在高度场中找地面或水面命中，Map_GetNormal 用高度差分求法线。天空来自 TraceSky 的天空渐变和云层采样，地形来自岩石纹理和程序细节。 命中水面时，代码计算水深相关的 extinction、折射到海床的位置、caustics、inscatter、foam map 和 Fresnel 反射。靠岸处泡沫会提高 roughness、降低透明度并扰动法线；命中沙地时根据水位历史和高度生成湿沙区域。Image pass 读取 Buffer C 的颜色和深度，按相机焦平面做圆形景深采样、暗角、曝光和 gamma。

**独特亮点**

状态 buffer 只写少量像素即可保存相机、自动漫游和交互控制。；岸线泡沫可以由水面高度和地形高度差驱动，比单纯噪声更稳定。；水下颜色可以拆成海床漫反射、caustics、extinction 和 inscatter。；湿沙反射可由上一时刻水位高度估算，做出浪退后的高光。；主渲染 pass 输出深度，最终 pass 就能做景深和镜头后处理。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#623 Moana Water Shader / 可交互的体积水体 shader、#983 anime water splash FX / 程序化水体或海面效果、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#649 La calanque / 峡湾浅海 raymarch shader

**边界与注意**

- SoundCloud 海浪声输入没有本地可解码镜像，当前预览使用 musicstream fallback，不能还原原始环境声。
- 默认截图只覆盖 WanderCam，不覆盖 FlyCam 的键盘/鼠标交互。
- 水面是高度场加折射近似，不处理真正浪花粒子或飞溅。

### #895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...

- 原站：https://www.shadertoy.com/view/DtBGWW
- 深读：[doc](../../../deep-generated/shaders/DtBGWW-Rough_Seas_Porthole.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 参考，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_rough_seas_sound）
- 技术标签：音频、鼠标、键盘与交互控制、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样
- Pass/Input：pass image 1，sound 1；input texture 1；预览 完整可预览

**为什么读它**

一个把 procedural ocean、舷窗 SDF、泡沫/水下特效和 GPU sound 合成在一起的完整场景 shader。视觉上是“船舱里看风暴海面”，工程上则是单 Image 重逻辑 + 独立 sound pass。

**做法拆解**

Image pass 是主体，包含海面、舷窗和船舱三部分。oceanFundamental() 用多层 hash/noise 和旋转矩阵构造波高；rayMarchSea() 沿视线寻找海面命中；waveDepth()、waterPattern()、surfFoam()、bubbles() 负责浪尖、泡沫、水下气泡和玻璃上的水痕。cameraLocation() 和 underWaterAtTime() 模拟船体随波浪上下起伏。 舷窗外部用 SDF 建模：roundedBox()、nut()、sdTorusFlat()、mapCab()、marchCabin() 负责金属舱壁、螺帽和圆形窗框。getMaterial() 使用唯一一张外部纹理给后墙做条纹/污渍，并叠加 bumpmap 和镜面项。 Sound pass 是独立 GPU audio。它用多组 noise2D() 叠加 320、600、1300、2200、4400、7500、10000 Hz 附近的噪声层，再通过 fader() 做开头淡入和时长淡出，生成类似海浪/风暴的立体噪声。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture cabin/backwall texture | 0:4dfGRr | | Sound | sound | sound.glsl | - | - |

**独特亮点**

只在圆形舷窗区域 raymarch 海面，舷窗外单独 march cabin SDF，可以节省不必要计算。；用过去一秒的 cameraLocation() 判断是否刚入水，再控制玻璃水痕扭曲，能增强镜头叙事感。；海面材质通过 wave depth、泡沫和 fog 混合，适合粗糙海浪而非平静水面。；GPU sound 可用多频段噪声合成风暴/海浪氛围，不依赖外部音频文件。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#981 Storm in a teacup / 程序化水体或海面效果、#467 Kelp Forest / 程序化水下生态 raymarch 场景、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

**边界与注意**

- 源码注释含 CC BY-NC-SA 3.0，复用时要保留署名和非商业/相同方式共享限制。
- 单 Image 742 行且循环较多，移动端或高分辨率预览可能吃性能。
- 作者描述提到 sound 有时需要 rewind 才播放，本地 WebAudio 也可能受浏览器用户手势限制。

### #898 Even faster procedural ocean / 追求速度的单 pass 程序海面

- 原站：https://www.shadertoy.com/view/3scfD7
- 深读：[doc](../../../deep-generated/shaders/3scfD7-Even_faster_procedural_ocean.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_fast_procedural_ocean）
- 技术标签：高度场追踪：海面、地形与单值表面、反射、折射、Fresnel 与玻璃/水/晶体、性能、压缩表达、Code Golf 与 Demoscene 技巧、高度场追踪、SDF_Raymarching、鼠标、色调映射、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。

**做法拆解**

这是单 Image pass，没有外部输入。源码没有明显 license 声明。 海面高度由 getwaves(position, iterations) 生成。它循环若干次调用 wavedx()，每次用不同方向、frequency、speed 和 weight 叠加 exp(sin(x)-1.0) 形式的波；同时用波导数 dx 推动 position，形成类似 choppy wave 的拖拽效果。ITERATIONS_RAYMARCH=13 用于交点查找，ITERATIONS_NORMAL=48 用于法线质量。 raymarchwater(camera, start, end, depth) 在水面上界和水底平面之间沿射线推进。每步在当前位置计算海浪高度 h = getwaves(pos.xz*0.1)*depth - depth，如果高度加随距离增大的 epsilon 超过当前 y，就返回交点距离；否则沿射线按 pos.y - h 继续推进。这个方法不是普通 SDF，而是水面高度场的快速交点搜索。 normal() 用相邻高度差生成法线。天空由 extra_cheap_atmosphere() 和 sun() 给出，海面颜色只计算 Fresnel 后的天空/太阳反射，并使用 ACES tonemap。getRay() 支持鼠标旋转相机，小分辨率下会跳过旋转。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。；交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。；exp(sin(x)-1) 类型波形比普通 sin 更尖锐，适合做 choppy wave。；Fresnel 反射天空加 ACES tonemap，是低成本海面观感的核心。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#27 Very fast procedural ocean / 追求速度的程序海面 shader、#754 Xor - Cool Lake / 短小的水面折射/反射参考、#1 Seascape / 完全程序生成的海面 shader、#139 Oceanic / 早期 Shadertoy 程序海洋场景

**边界与注意**

- 只渲染反射，没有水下散射、泡沫、岸线、折射或物体交互。
- 远距离精度会主动下降，适合背景海面，不适合近景浪花。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### #277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader

- 原站：https://www.shadertoy.com/view/NdS3zK
- 深读：[doc](../../../deep-generated/shaders/NdS3zK-OCEAN_ELEMENTAL.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：生成记录，待确认深度（reviewed_code_preview_limited）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、半透明、次表面散射与有机材质、PBR、BRDF、粗糙度与金属度、SDF_Raymarching、Cubemap、鼠标、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，cubemap 1；预览 完整可预览

**为什么读它**

一个 MIT 许可的水元素实体 shader。它用 SDF 圆锥和球体拼出人形水体轮廓，再叠加波浪位移、三平面细节法线、PBR 反射、折射吸收和 Henyey-Greenstein 体散射，表现半透明水构成的角色。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

源码实际是一个高复杂度水体角色/实体 shader。getSDF 用 sphere、round cone、smooth min/subtraction 拼出上背、头、胸肩、下身、底部、手臂和拳头，再根据高度加入波浪位移，形成由水构成的“elemental”轮廓。Buffer A 负责追踪鼠标、分辨率变化和相机位置；Buffer B 生成 Perlin fBM 高度与 Worley 控制纹理，供水面细节和三平面纹理使用。 Image pass 的渲染不只是透明水壳。它有 getDetailNormal、Pixar ONB、GGX/Smith/Fresnel 组成的 PBR 反射模型，还用折射、参与介质密度、水色吸收和 HenyeyGreenstein 相函数估计水内部散射。HQ_LIGHT 可开启额外的光路深度 march 来改善光照贡献。也就是说，它的核心价值是 SDF 水体角色、折射/吸收、表面波纹和体散射的组合。 补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

角色轮廓可以由少量 round cone 与 sphere 平滑并集构成，再靠材质补充复杂度。；水体材质需要同时处理表面 PBR、折射路径、吸收颜色和参与介质散射。；AABB 测试可提前跳过身体各部位的 SDF 计算，降低复杂角色成本。；细节噪声通过三平面采样附着到 SDF 表面，能避免明显 UV 接缝。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#623 Moana Water Shader / 可交互的体积水体 shader、#177 Misty Lake / 湖面晨雾风景 shader、#649 La calanque / 峡湾浅海 raymarch shader、#102 Buoy / 浮标与程序海面的交互渲染器

**边界与注意**

- 本地历史预览白屏，需在当前 cubemap/buffer 支持下重新导出有效截图。
- 源码是 MIT 类许可，使用时需要保留版权和许可声明。
- 这份记录的视觉结论主要来自代码结构，不来自可靠本地截图。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap、技术实现/音视频与输入/鼠标 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #589 Malmousque / 多 pass 海岸 raymarch shader

- 原站：https://www.shadertoy.com/view/fldSRB
- 深读：[doc](../../../deep-generated/shaders/fldSRB-Malmousque.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、色散_RGB Shift
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 1；预览 完整可预览

**为什么读它**

一个多 pass 海岸 raymarch shader：预计算物理感天空，在主 pass 中渲染岩石、水面、泡沫、反射折射和景深累积，最后用简单后处理把它调成暖色电影感海岸画面。

**做法拆解**

这是四 pass 结构。Common 放 hash、fbm、三平面纹理、bump mapping、等距贴图和基础 SDF 工具。Buffer A 只计算天空：对大气球做 Rayleigh/Mie 光学深度积分，然后把天空以 equirect/cube 映射关系缓存成可采样贴图。 Buffer B 是主 raytracing pass。terrain 用球体、capsule 和平面 smooth union 建出岩岸，再叠加多层 triangle/noise 细节；water 是 y=0 附近的噪声波面。calcPixel 先 march 命中地形或水面，地形走三平面纹理、bump、AO、软阴影和湿润区域调色；水面走反射、折射、Beer 吸收和 Fresnel 混合，并额外用双 fbm 生成泡沫。 Buffer B 还做随机 aperture 的景深采样和 temporal accumulation。它把上一帧 iChannel0 与当前帧按 taaFactor 混合，且失焦区域累积更多，减少景深噪点。最终 Image pass 从 Buffer B 读取颜色，做轻微 chromatic aberration、vignette、色彩分级和 gamma。

**独特亮点**

天空可单独放入低频 Buffer，主 pass 只按方向采样，节省重复积分。；近表面才增加岩石和水波细节，可以避免远处 SDF 过慢。；水面可用同一命中点拆成反射、折射、Beer 吸收、Fresnel 和泡沫层。；景深噪声可以按失焦程度提高 temporal accumulation 权重。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#649 La calanque / 峡湾浅海 raymarch shader、#624 Castaway / 海滩与浅海完整场景 shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#623 Moana Water Shader / 可交互的体积水体 shader

**边界与注意**

- 水面和岩石距离函数都不是严格 SDF，步进参数与场景尺度绑定。
- Buffer B 依赖前帧累积，单帧截图不会完全体现收敛质量。
- 材质纹理、天空缓存和后处理 pass 绑定较紧，拆成通用模块需要重新梳理通道约定。

### #660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

- 原站：https://www.shadertoy.com/view/wl3czN
- 深读：[doc](../../../deep-generated/shaders/wl3czN-Day_at_the_Lake.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_lake）
- 技术标签：地形、山谷、沙漠与自然场景、云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、fBM_多层噪声、Hash_随机
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 3；预览 完整可预览

**为什么读它**

Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass 用 GGX 屏幕空间采样合成湖面 Fresnel 反射。

**做法拆解**

这是 Common + Buffer A + Buffer B + Image。Common 放相机、cyclic noise、地形、云、水面和天空函数；Buffer A 渲染 sky/terrain，Buffer B 做水面反射用的预模糊；Image 合成湖面反射、曝光、gamma 和暗角。 关键路径： - cyclicOctave()、cyclic3D()、cyclic3DSimp() 是 nimitz 的 cyclic noise 核心，用周期三角/正弦函数递归变形坐标，代替传统 hash noise。 - map() / mapSimp() 用 cyclic noise 生成山地高度场，march() / marchSimp() 分别用于主地形和水面反射的简化求交。 - cloudMap() 生成云密度和近似导数，getClouds() 用 85 步体积采样合成云，并根据太阳方向、天空颜色和云内差分估计光照。 - getSky() 是简化大气散射/天空模型，结合 ozone、Rayleigh、Mie 和 sun coefficient。 - curvM() 以 9 次 terrain fetch 估计多尺度曲率/环境遮蔽，用于地形明暗变化。 - waterDsp() / water_normal() 用 cyclic noise 和动态间距差分生成水面法线。 - Image pass 在湖面命中时用 GGX importance sampling 从模糊后的 Buffer B 读取屏幕空间反射，再和水下/天空色按 Fresnel 混合。 这个样本适合学习“自然景观一体化 shader”：同一种 cyclic…

**独特亮点**

同一套 noise 思路贯穿地形、云和水面，能让自然场景的纹理语言统一。；水面反射可以先把主场景模糊，再用 GGX 采样屏幕空间反射，成本比真实二次场景渲染低。；体积云可用密度导数参与光照，避免只靠密度造成的平涂感。；多尺度 curvature/ao 能让程序山地在无贴图情况下获得地形层次。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#624 Castaway / 海滩与浅海完整场景 shader、#589 Malmousque / 多 pass 海岸 raymarch shader、#649 La calanque / 峡湾浅海 raymarch shader、#977 Submerge / 水下氛围 shader

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 该 shader 编译和运行成本较高，云采样、水面反射和地形 marching 都比较重。
- 屏幕空间反射无法反射屏幕外内容，水面角度变化时会有近似误差。

### #661 International Shipping / CC0 折纸船水面 heightmap shader

- 原站：https://www.shadertoy.com/view/tlXyzr
- 深读：[doc](../../../deep-generated/shaders/tlXyzr-International_Shipping.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc0_water_heightmap）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪：海面、地形与单值表面、SDF 基元、布尔组合与 Raymarching、解析几何求交、高度场追踪、SDF_Raymarching、音乐 FFT、Blur_Gaussian_Bokeh
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4；预览 完整可预览

**为什么读它**

CC0 折纸船水面 heightmap shader。它用 Buffer A 在 128 帧内渐进生成 Phillips spectrum 波浪高度图，Buffer B 在该 heightmap 上 raycast 水面和折纸船 SDF，并用固定队列做有限反射，Image pass 做加载条、grading 和暗角。

**做法拆解**

这是 Common + Buffer A + Buffer B + Image。Buffer A 逐帧生成波浪 heightmap，Buffer B 做 ray casting / recursive reflections / multisampling，Image pass 做 grading 和 loading bar。 关键路径： - Common 只定义 WAVE_DEPTH 128，表示 wave heightmap 会分 128 帧完成。 - Buffer A 用 phillips_spectrum() 和随机高斯数生成水面频谱贡献。为了让 GPU 分摊计算，每帧只处理一个 i = iFrame 切片，写入累积 heightmap。 - heightmap(uv) 从 Buffer A 采样水高，再加多个 wake() 扰动，模拟船尾/船体周围波纹。 - heightmapNormal() 对 heightmap 做差分得到水面法线。 - scene(p) 用多个 udTriangle() 定义折纸船面片距离场，sceneGrad() 估计船法线。 - castRay() 同时检查水面 heightmap 和纸船 scene，命中后标记 m_intersected 为水或船。 - recursivelyRender() 维护一个固定长度 ray queue，遇到水面加入反射 ray，遇到船体走 shadeBoat()，形成有限深度反射。 - Buffer B 在 iFrame < WAVE_DEPTH 时跳过 multisampling，等待 heightmap 完成。 - Image pass 从 …

**独特亮点**

昂贵预计算可以拆到多帧 buffer 里完成，前几帧显示 loading bar，后续再启用高质量渲染。；水面 heightmap 和局部 wake 可叠加：全局波浪来自频谱，船体附近波纹来自解析函数。；用小型 ray queue 管理反射，比递归函数更适合 GLSL/WebGL。；折纸类物体可以用若干三角面距离场拼出，适合低多边形纸艺视觉。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#983 anime water splash FX / 程序化水体或海面效果、#624 Castaway / 海滩与浅海完整场景 shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

**边界与注意**

- 源码声明 CC0，可宽松复用，但仍建议保留来源说明方便追溯。
- 前 128 帧是预计算期，自动截图需要等待足够时间，否则只能看到 loading 或未收敛水面。
- 水面反射和船体 shading 是风格化近似，不是物理严格海洋渲染。

### #977 Submerge / 水下氛围 shader

- 原站：https://www.shadertoy.com/view/NdBBzm
- 深读：[doc](../../../deep-generated/shaders/NdBBzm-Submerge.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 参考，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_submerge_sound_feedback）
- 技术标签：音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、云、雾、烟与体积积分、SDF_Raymarching、音乐 FFT、Sound Pass 合成声音、纹理采样
- Pass/Input：pass buffer 3，common 1，image 1，sound 1；input buffer 6，texture 1；预览 完整可预览

**为什么读它**

Submerge 是一个水下氛围 shader，包含视觉多 buffer 和 Sound pass。Buffer A 用噪声距离场、折射率、雾化和高光建立水体画面，后续用多级 fibonacci_blur() 做柔和 bloom；Sound pass 生成低频 rumble 式合成音。适合作为“水下后处理”“shader 合成声音”的样本。

**做法拆解**

结构是 Buffer A、Buffer B、Buffer C、Common、Image、Sound。Buffer A 负责主水体渲染，Common 提供跨 pass 的 fibonacci_blur() 和 TINT，Buffer B/C/Image 逐级做模糊和 bloom，Sound 生成音频。 Buffer A 用 value() 和 hash 系列函数生成噪声，dist(p) 给出近似水体/水面距离，normal() 对距离场采样求法线。主 ray 从屏幕空间生成，经过 y/z 旋转后让相机随 iTime*.2 前进。循环约 50 步找到水面附近后，用折射率 1.333 近似水介质，叠加 spec、fog 和灰度水体颜色，输出给后处理链。 Common 的 fibonacci_blur() 是这个作品视觉气氛的关键。Buffer B 对 Buffer A 做半径约 6 的 blur，Buffer C 再对 Buffer B 做更大尺度 blur，Image pass 继续使用约 216 的 blur 半径，把原图、小半径模糊和大半径辉光合成。最终效果不是靠复杂几何，而是靠折射水面 + 大尺度屏幕空间扩散。 Sound pass 标注为 Rumble。mainSound() 使用 280Hz 正弦和从蓝噪声纹理采样出的噪声值混合，产生较低沉的持续音。它不是外部音乐流，也不是跟画面 FFT 联动，而是 shader 自己合成的简单声音层。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | imag…

**独特亮点**

简单水面距离场可以配合折射率、fog 和 spec 做出水下空间感。；多级 fibonacci_blur() 适合做柔和水体 bloom 和光晕。；视觉 pass 与 Sound pass 解耦，声音可以作为氛围层单独生成。；大半径 blur 放到后处理链，比在主 raymarch 中模拟体积散射更便宜。；TINT 统一控制水体色调，方便快速试不同水下颜色。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#467 Kelp Forest / 程序化水下生态 raymarch 场景、#623 Moana Water Shader / 可交互的体积水体 shader

**边界与注意**

- 声音只是低频合成 rumble，不代表完整配乐或复杂音频分析。
- 画面主要靠后处理扩散，几何水面细节不多。
- 如果查看器没有启用 sound pass 或浏览器音频未授权，只能看到视觉部分。

### #509 Waterworld / 完整的程序化海岸地形 shader

- 原站：https://www.shadertoy.com/view/lsBSWm
- 深读：[doc](../../../deep-generated/shaders/lsBSWm-Waterworld.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、高度场追踪、鼠标、纹理采样、fBM_多层噪声、分形_空间折叠
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个完整的程序化海岸地形 shader。它把 heightmap 地形、水面多尺度波、浅深水混合、泡沫粒子和地形阴影组合成可交互水世界。

**做法拆解**

单 Image pass，使用多张噪声/纹理输入。height_map 先用自写噪声和纹理 octave 生成地形高度，再用 FLAT_LEVEL=0.525 控制海岸附近的平整和抬升。terrain_map 给岩石/砂岩提供颜色纹理。 水面由 water_map 生成：大尺度交叉波形负责主要起伏，9 octave 小波叠加细碎波纹，并带有时间平移。nautic 生成泡沫和水面噪声，particles 增加闪光点。test_shadow 沿光线方向多次查询 height_map，用于地形软阴影；CalcTerrain 估算法线并输出阴影、坡度等地形数据。 主渲染里鼠标 x 控制 WATER_LEVEL，鼠标 y 控制水体清澈度和深水衰减。若地形高于水位就渲染陆地；否则用水面法线扰动 uv，采样水下地形，再混合浅水色、深水色、specular、泡沫、粒子和海岸 fade。

**独特亮点**

水下地形可以用水面法线扰动采样坐标，再按深度混合浅水和深水色。；海岸泡沫适合由水位和地形高度差驱动，而不是只贴在固定 uv。；鼠标参数映射到水位和清澈度，是调试水体 shader 的实用入口。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#96 Where the River Goes / 河流地形与水流渲染器、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#983 anime water splash FX / 程序化水体或海面效果、#624 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 水面不是严格反射/折射物理模型，重点是视觉近似。
- 地形和水体逻辑都在单 pass 中，继续扩展到天气、浪花或船只交互时会比较拥挤。

### #139 Oceanic / 早期 Shadertoy 程序海洋场景

- 原站：https://www.shadertoy.com/view/4sXGRM
- 深读：[doc](../../../deep-generated/shaders/4sXGRM-Oceanic.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、Cubemap、纹理采样、fBM_多层噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个早期 Shadertoy 程序海洋场景。它用多组正弦波和 fbm 生成可反射的海面高度场，用多层高度云切片估计云密度和 god rays，再把天空、太阳、云遮挡、水面反射和远雾合成成广阔海景。

**做法拆解**

单 Image pass。water 是海面高度函数：从 waterlevel 开始，叠加几组方向不同的正弦大浪，再用 fbm/noise 和多层扰动生成小波。trace_fog 做高度云的多层切片采样，沿光线在多个高度层用 fbm 估计云密度，并返回云遮挡/透过率。 trace 同时处理两件事：一边沿视线寻找与海面高度场的交点，一边在远距离、朝太阳方向的射线段里累计 god rays。主函数用移动相机穿越海面，若没有打到水就渲染天空、太阳和云；打到水后估算法线，反射天空/太阳/云层颜色，并把水体颜色、雾、云阴影和太阳高光混合起来。

**独特亮点**

海面可用“大尺度正弦交叉波 + 小尺度 fbm 扰动”快速建立层次。；高度云不一定要完整体积 raymarch，多层 slice 就能给天空和 sun rays 足够信息。；寻水面交点时顺手累积 god rays，可以让单 pass 海景更丰富。；水面反射不必采样真实环境贴图，程序天空和云函数就能闭环。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#177 Misty Lake / 湖面晨雾风景 shader、#754 Xor - Cool Lake / 短小的水面折射/反射参考、#1 Seascape / 完全程序生成的海面 shader、#731 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...

**边界与注意**

- 代码声明 CC BY-NC-SA 3.0，不适合直接进入可训练/商用语料；可作为本地学习笔记。
- 海面高度场不是物理波谱，近景波形和真实海浪仍有差距。
- 所有效果压在单 pass 里，后续复用时应拆成 water、cloud、trace、lighting 模块。

### #177 Misty Lake / 湖面晨雾风景 shader

- 原站：https://www.shadertoy.com/view/MsB3WR
- 深读：[doc](../../../deep-generated/shaders/MsB3WR-Misty_Lake.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、地形、山谷、沙漠与自然场景、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。

**做法拆解**

单 Image pass。场景由三层组成：远山高度场、水面反射、体积云/雾。terrainMap 用纹理高度和噪声生成远处山形，raymarchTerrain 以较大步长向前推进，检测 pos.y < terrainMap(pos) 后做几步二分修正，得到山体命中点和法线。 水面先与水平面求交，再用 waterMap 的 fBM 计算法线扰动；如果射线打到水面，就反射 ray direction，先渲染反射方向的地形和云，再按 Fresnel 混合，同时加入折射下的浅水纹理。raymarchClouds 用 64 步体积累积云/雾，密度来自 cloudMap，并用沿光方向偏移的密度差做简单云光照。

**独特亮点**

湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重。；远山高度场不必精确 raymarch，粗步进加少量二分已经足够。；云雾体积可用 alpha 累积后混合背景，密度差可模拟受光。；水面法线扰动要随距离衰减，否则远处反射会过度破碎。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#649 La calanque / 峡湾浅海 raymarch shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader、#139 Oceanic / 早期 Shadertoy 程序海洋场景、#96 Where the River Goes / 河流地形与水流渲染器

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 湖、山、雾的参数为固定构图服务，不是通用地形系统。
- 本地截图表现很好，但鼠标视角和时间变化还需要动态观察。

### #467 Kelp Forest / 程序化水下生态 raymarch 场景

- 原站：https://www.shadertoy.com/view/llcSz8
- 深读：[doc](../../../deep-generated/shaders/llcSz8-Kelp_Forest.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制、SDF_Raymarching、鼠标、音乐 FFT、Hash_随机、反射_折射_Fresnel
- Pass/Input：pass image 1；input musicstream 1；预览 媒体缺失

**为什么读它**

一个程序化水下生态 raymarch 场景。它用重复 cell 随机放置鱼、海带和气泡，并通过 SkipCell 跳过空 cell 降低成本，再用水下背景、caustics、SSS/fresnel 和 fog 塑造海带森林的蓝色体积感。

**做法拆解**

单 Image pass，带 musicstream 输入但本地截图仍能渲染画面。代码可开关 FISH_ONLY、KELP、BUBBLES。场景对象用 SDF/距离估计组合：Fish 用 scale sphere、round box、fin/tail/eye 等局部距离塑形；Kelp 用重复 cell 和 twist/sway 做海带；SmallBubbles 用重复格和带噪球体生成气泡。 map(p, rd) 是重点：对鱼、海带、气泡分别用 Repeat 空间分块，并根据 hash 决定当前 cell 是否真正有对象；如果没有对象，用 SkipCell 直接跳到下一个 cell，避免在空格中细 march。castRay 最多 MAX_STEPS，render 根据 material id 选择 FishMaterial、BubbleMaterial、KelpMaterial。背景由 background 给出水下渐变和 god rays，WaterSurface 做水面扰动，Caustics 给鱼和海带补光，最后加 fog 混向蓝色水体。

**独特亮点**

大量重复对象不要逐步 march 空区域，cell 为空时直接 SkipCell。；水下场景的可信度很大程度来自背景梯度、god rays、caustics 和 fog。；鱼类材质可以把 body/fin/eye 的距离辅助量保存在自定义 de 结构里。；用宏开关拆鱼、海带、气泡，方便性能调试和素材学习。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#977 Submerge / 水下氛围 shader、#981 Storm in a teacup / 程序化水体或海面效果、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果

**边界与注意**

- 作者说明完整效果很重，全屏会压垮高端老显卡。
- musicstream 输入没有成为当前截图重点，本地预览可能缺少原始音频响应。
- 角色和海带建模参数多，改造成通用海洋生态系统需要模块化重写。

### #701 Sea the Night / 夜色海面摄影感 shader

- 原站：https://www.shadertoy.com/view/ssG3Wt
- 深读：[doc](../../../deep-generated/shaders/ssG3Wt-Sea_the_Night.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_night_sea_dof）
- 技术标签：高度场追踪：海面、地形与单值表面、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、高度场追踪、SDF_Raymarching、Blur_Gaussian_Bokeh、色调映射、Value_Perlin_Simplex 噪声
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。

**做法拆解**

这是 Common + Buffer A + Image 的两阶段渲染。Common 中 wavedx() 和 getwaves() 用多方向指数正弦波叠加水面高度，带有 DRAG_MULT 的坐标拖拽，让波形有尖峰和互相牵引的感觉。 Buffer A 执行海面 raymarch。map() 把水面写成 p.y - finalWaveHeight 的高度场距离，rayMarch() 最多 200 步沿视线推进，命中后 calcNormal() 做四点法线。render() 负责背景光斑、少量噪声、月光和填充光；输出的 alpha 写入 ray distance，供后处理当深度使用。 Image pass 读取 Buffer A，depthOfField() 使用黄金角圆盘采样，根据 alpha 深度估算 circle of confusion，对远近处做景深虚化。最后进行简化 tone mapping 和 gamma。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:buffer Buffer A | 0:4dfGRr | | Common | common | common.glsl | - | - | | Buffer A | buffer | buffer_a.glsl | - | 0:4dXGR8 |

**独特亮点**

水面高度可以先用多方向波函数生成，再用高度场 raymarch 求交。；渲染 pass 把线性距离写进 alpha，后处理 pass 就能做景深。；黄金角采样适合 bokeh/DOF，采样分布均匀且状态少。；深色场景里背景光斑和少量噪声能显著增加夜景层次。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#661 International Shipping / CC0 折纸船水面 heightmap shader、#977 Submerge / 水下氛围 shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

**边界与注意**

- 水面是视觉高度场，不处理真实反射环境和折射。
- DOF 依赖固定采样上限，成本随 MAX_BLUR_SIZE 增大。
- 静态缩略图能表现景深，但很难展示水波细节的时间演化。

### #731 Elevated coast / 适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的...

- 原站：https://www.shadertoy.com/view/4l23Rh
- 深读：[doc](../../../deep-generated/shaders/4l23Rh-Elevated_coast.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_elevated_coast_cc_by_nc_sa）
- 技术标签：地形、山谷、沙漠与自然场景、高度场追踪：海面、地形与单值表面、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、Cubemap、纹理采样、fBM_多层噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个适合学习“海岸线 = 地形 SDF 与海面高度场取 min”的 compact 样本。它的重点不是复杂材质，而是用噪声导数控制地形粗糙度，并通过 dh 在同一 raymarch 结果里拆出岩石和海水的着色分支。

**做法拆解**

这是单 Image pass，无外部纹理输入。核心噪声是 noise(p) 和 noised(p)：前者用三层 sine 噪声叠加，后者同步返回噪声值和近似导数。terrainIq(x) 借鉴 iq Elevated 的写法，累计导数 d 后用 1.0 + dot(d,d) 抑制过陡细节。 map(p) 同时定义岩石和海面。d1 = p.y - .1*p.z + .2 - rocks(p.xz) 是倾斜地形距离，d2 = p.y - .4*sea(p.xz) 是海面距离，返回二者最小值。全局 dh = d2 - d1 记录射线命中点附近海面与地形的关系，后续用来区分岩石、浪边和水面反射。 march() 最多 128 步，命中精度随距离扩大为 h < precis * t。着色时先用 normalRocks() 做岩石法线和漫反射，若 dh < 0.02 则切入 normalSea()，用反射方向采样 sky() 并叠加高光。天空自身来自 fbmabs() 的正弦颜色调制。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

map() 返回 min 距离时额外保留两个场的差值，可在 shading 阶段判断过渡边界。；带导数的噪声能在 fbm 累积时抑制过密坡面，减少地形破碎感。；海面不一定要单独求交，可以作为另一个高度场直接并入场景距离。；简单天空函数也可作为水面反射源，不必先做完整环境贴图。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#1 Seascape / 完全程序生成的海面 shader、#139 Oceanic / 早期 Shadertoy 程序海洋场景、#177 Misty Lake / 湖面晨雾风景 shader、#96 Where the River Goes / 河流地形与水流渲染器

**边界与注意**

- 光照和水体都是经验模型，没有折射、泡沫厚度或真实海浪动力。
- 地形和海面共用一次 sphere trace，边界处依赖 dh 经验阈值，近距离可能不稳定。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #27 Very fast procedural ocean / 追求速度的程序海面 shader

- 原站：https://www.shadertoy.com/view/MdXyzX
- 深读：[doc](../../../deep-generated/shaders/MdXyzX-Very_fast_procedural_ocean.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、性能、压缩表达、Code Golf 与 Demoscene 技巧、高度场追踪、SDF_Raymarching、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO、反射_折射_Fresnel
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个追求速度的程序海面 shader。它不用噪声纹理，而是叠加多组方向变化的正弦波构造高度场，通过短步数 raymarch 找到水面，再用高迭代法线、天空反射、太阳高光和 ACES 色调映射形成明亮真实的海洋视图。适合学习低成本无限海面和无噪声波浪合成。

**做法拆解**

单 Image pass，无外部输入。作者说明它快是因为不用噪声，而是用很多方向不同的正弦波。主要链路如下： - wavedx 给定方向、频率和时间，返回波高贡献和水平方向导数。 - getwaves 迭代叠加多组波，逐步改变方向、频率、权重和相位，形成非均匀海浪。 - raymarchwater 在高低两个平面之间沿视线找水面交点，本质是高度场求交。 - normal 用更多迭代数采样高度差，计算水面法线。 - extra_cheap_atmosphere、getSun 和 aces_tonemap 负责廉价天空、太阳盘与色调映射。 水体颜色来自反射方向的天空色、太阳高光、法线扰动和视距衰减，而不是流体模拟。代码还会随距离平滑法线，避免远处高频波纹闪烁。

**独特亮点**

正弦波也能产生复杂海面，关键在方向、频率、权重的逐层变化。；求交迭代数和法线迭代数可以分开，视觉质量集中花在法线上。；距离越远越平滑法线，可以抑制 aliasing。；简化大气加窄太阳高光，足以支撑水面反射。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#898 Even faster procedural ocean / 追求速度的单 pass 程序海面、#754 Xor - Cool Lake / 短小的水面折射/反射参考、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#624 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 没有泡沫、岸线、船只交互或破碎浪。
- 波形是解析叠加，不具备物理流体状态。
- 构图强依赖固定低机位和太阳方向。

### #56 Tileable Water Caustic / 极简可平铺水下焦散 shader

- 原站：https://www.shadertoy.com/view/MdlXz8
- 深读：[doc](../../../deep-generated/shaders/MdlXz8-Tileable_Water_Caustic.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：2 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧、纹理采样、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简可平铺水下焦散 shader。它在周期三角函数域中迭代扭曲坐标，用距离倒数累积亮线，再通过高次幂增强形成蓝色焦散纹理。适合学习 tileable procedural texture、焦散近似和无贴图水光效果。

**做法拆解**

单 Image pass，无输入。代码来自 GLSL sandbox 水波扰动思路，作者改成 tileable。关键是把 uv 映射到 mod(uv*TAU, TAU)-250.0，在周期域内进行 5 次迭代。每次用当前 i 的 sin/cos 更新扰动坐标，再把距离倒数累加到 c。最后 1.17 - pow(c,1.4) 反转并增强对比，pow(abs(c),8.0) 产生细亮焦散线。 SHOW_TILING 宏可以把 uv 放大到 2x2 并闪烁 tile 边界，用来验证无缝性。

**独特亮点**

周期域 mod(uv*TAU, TAU) 是做无缝动画纹理的关键。；少量 sin/cos 迭代就能产生类似水面折射聚焦的线条。；高次幂压暗底色、突出亮线，非常适合焦散。；加 tile 边界调试宏可以快速验证是否真正无缝。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#983 anime water splash FX / 程序化水体或海面效果、#775 Underwater Sun Rays / 程序化水体或海面效果、#858 Beneath the Sea / 程序化水体或海面效果、#981 Storm in a teacup / 程序化水体或海面效果

**边界与注意**

- 不是物理光线焦散模拟，没有真实水面法线/折射。
- 只有 2D 纹理效果，不包含水体深度。
- 参数少但风格固定，变化范围有限。

### #96 Where the River Goes / 河流地形与水流渲染器

- 原站：https://www.shadertoy.com/view/Xl2XRW
- 深读：[doc](../../../deep-generated/shaders/Xl2XRW-Where_the_River_Goes.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：地形、山谷、沙漠与自然场景、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个河流地形与水流渲染器。它用 fbm 高度场生成河谷，用 meander 函数挖出弯曲河床，再根据河道梯度和深度计算水流速度、泡沫和 advected normal，最终把水面反射、透射、地形和远雾合成为一条延伸到远方的程序河流。

**做法拆解**

单 Image pass 但接近完整水景渲染器。GetRiverMeander 定义河道中心随 x 方向摆动，GetRiverBedOffset 按河道宽度/深度从地形高度中挖出河床。GetTerrainHeight 使用 fbm 地形减去河床，RaymarchScene 用高度场距离 march 地表。 水体是平面相交 TraceWater，但水面法线和泡沫来自 flow/advection。GetFlowRate 根据河道基础流、河床距离、梯度、深度计算局部流速和泡沫量。SampleFlowingNormal 用两套时间错开的流动 normal 交叉淡入，避免纹理循环跳变。最终 GetSceneColour 合成地形、水面反射/折射、阴影、天空和雾。

**独特亮点**

河道可以通过“地形高度；河床 offset”得到，而不是单独建 mesh。；流速应来自河道方向、深度和梯度，泡沫可随障碍/浅滩增强。；两组错相流动 normal 混合，是隐藏水纹循环的实用方法。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#649 La calanque / 峡湾浅海 raymarch shader、#589 Malmousque / 多 pass 海岸 raymarch shader、#177 Misty Lake / 湖面晨雾风景 shader、#624 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 水面仍是平面，真实起伏主要来自 normal，而非几何波浪。
- 单 pass 代码很长，后续应拆成河床、flow field、水面 shading 三类。
- 高质量模式被注释，当前截图是性能与质量折中。

### #167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader

- 原站：https://www.shadertoy.com/view/ldfyzl
- 深读：[doc](../../../deep-generated/shaders/ldfyzl-Rainier_mood.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制、鼠标、纹理采样、Blur_Gaussian_Bokeh、CRT_Glitch_扫描线、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个用哈希网格生成雨滴涟漪的折射 shader。每个网格单元随机产生扩散圆波，代码用中心差分而不是屏幕导数估计涟漪坡度，把累积坡度转成法线后偏移底图采样，从而得到雨滴玻璃般的折射和高光。

**做法拆解**

单 Image pass。核心是一个无导数的涟漪法线估计。像素先按鼠标控制的 resolution 转到网格空间，取当前格周围 MAX_RADIUS 范围内的所有格子。每个格子用 hash 得到一个随机涟漪中心和相位 t，半径随时间扩张。 对每个涟漪，代码计算距离 d，再在 d-h 与 d+h 上分别采样一维波形，使用中心差分 (p2-p1)/(2h) 得到局部坡度。所有邻域涟漪的坡度累加成 circles，再组成法线 n = vec3(circles, sqrt(...))。最终用这个法线偏移纹理采样，并叠加沿光向的高光。

**独特亮点**

用网格哈希分布涟漪中心，可以避免全局粒子状态。；中心差分估计波形坡度，可以绕开屏幕导数导致的 2x2 alias。；多个涟漪坡度累加后再归一化，比直接叠加亮度更像水面法线。；鼠标控制 resolution 可以快速测试不同尺度的雨滴密度。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#489 Frozen Lake / 平面冰湖 shader、#96 Where the River Goes / 河流地形与水流渲染器、#594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...、#983 anime water splash FX / 程序化水体或海面效果

**边界与注意**

- 涟漪没有真实流体交互，只是程序波形叠加。
- 依赖底图纹理，换图后情绪和可读性会明显变化。
- 作者描述里提到 tile 间仍有 glitch 待修。

### #303 Outrun The Rain / 雨中 synthwave 驾驶场景

- 原站：https://www.shadertoy.com/view/ltccRl
- 深读：[doc](../../../deep-generated/shaders/ltccRl-Outrun_The_Rain.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、风格化插画、海报、笔触与非真实感渲染、反射、折射、Fresnel 与玻璃/水/晶体、鼠标、Blur_Gaussian_Bokeh、法线_阴影_AO、反射_折射_Fresnel、可完整预览
- Pass/Input：pass buffer 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个雨中 synthwave 驾驶场景。Buffer A 用少量 texel 维护 64 个风吹雨滴和屏幕水痕反馈，Image pass 渲染霓虹网格地面与条纹太阳，再用水痕法线折射画面，得到挡风玻璃上雨线拖曳的效果。

**做法拆解**

Buffer A 是低成本粒子和水痕模拟。前 64 个 texel 保存雨滴状态，额外 texel 保存鼠标交互惯性。雨滴位置受风向、视线方向和 iTimeDelta 推动，寿命在经过已有 trail 时衰减得更慢，于是水滴会沿旧水路滑动。buffer 的其他像素保存 trail 法线和高度，旧值逐帧模糊、衰减，并把粒子写入成可折射的水膜。 Image pass 渲染 outrun 场景：floorHeight 做起伏地面，相机以 iTime*80.0 向前飞行，render 画太阳、网格、云带和远景颜色。最后从 Buffer A 读取水痕的 mask、高度和法线，用它偏折 ray direction，形成挡风玻璃上的雨滴折射。

**独特亮点**

粒子状态可以塞进 buffer 第一行，屏幕其他区域保存 trail 场。；“经过旧水痕时寿命更长”能让雨滴自然并流，不需要复杂流体。；折射雨滴不必真正模拟水体，只要把屏幕法线反推到视线方向。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#623 Moana Water Shader / 可交互的体积水体 shader、#649 La calanque / 峡湾浅海 raymarch shader、#983 anime water splash FX / 程序化水体或海面效果、#624 Castaway / 海滩与浅海完整场景 shader

**边界与注意**

- 源码标注 MIT License。
- 完整效果依赖动画和鼠标拖拽；静态截图只能看到其中一帧的风格。

### #413 Stockholms Ström / 水流高度场 shader

- 原站：https://www.shadertoy.com/view/4dd3Rl
- 深读：[doc](../../../deep-generated/shaders/4dd3Rl-Stockholms_Str_m.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、高度场追踪、视频输入、分形_空间折叠、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

**做法拆解**

单 Image pass，无外部资源。代码包含 simplex noise 相关函数，getHeight 通过多组旋转坐标和噪声叠加构造水面高度；trace_heightfield 做高度场求交，最多 20 步；intersect_box 限制水体块的边界。 shade 和 shadeBox 分别处理水面与截面。水面法线来自高度场差分，着色中使用 Fresnel、太阳方向、高光和天空色，使橙色反射只出现在合适的波峰/视角上。

**独特亮点**

水面高度场可以先用 intersect_box 限定体积，方便做截块展示。；多组旋转噪声能减少水波方向单一的问题。；Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。；截面块体有助于把“高度场”作为算法对象展示，而不只是海面风景。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#139 Oceanic / 早期 Shadertoy 程序海洋场景、#96 Where the River Goes / 河流地形与水流渲染器、#167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader、#1 Seascape / 完全程序生成的海面 shader

**边界与注意**

- 不是真实流体模拟，水流混乱感来自噪声叠加。
- 权利标记含多种限制，公开再利用需要过滤。
- 单张截图展示的是块体视角，完整水面运动还需视频或多帧复查。

### #489 Frozen Lake / 平面冰湖 shader

- 原站：https://www.shadertoy.com/view/MsXyzN
- 深读：[doc](../../../deep-generated/shaders/MsXyzN-Frozen_Lake.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、纹理采样、色调映射、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass common 1，image 1；input texture 1；预览 完整可预览

**为什么读它**

一个平面冰湖 shader。它不建模真实冰体，而是在湖面交点处沿折射方向采样多层 Voronoi 裂缝、气泡、雪和天空反射，得到透明冰面与深层裂纹的效果。

**做法拆解**

Image pass 加 Common，输入一张噪声纹理作为抖动采样。Common 提供 hash、noise、fbm、Voronoi 和 gamma 工具。场景几何本身很简单：主函数构造相机和方向后，只求视线与 y=0 平面的交点，所有冰面细节都在 getObjectColor 中通过程序化采样模拟。 裂缝由多套 Voronoi border tracing 组成：mapCracks1/2 先对 p.xz 加 triangle/sin 扭曲，再取 Voronoi 边界距离；traceCracks1/2/3 沿折射后的方向在冰内步进，得到不同尺度裂缝的深度。getObjectColor 用噪声调全局厚度 gth，叠加四层 crack depth、气泡噪声、雪面 mask、Fresnel 反射和 getSkyColor。天空函数用 fbm 生成远山轮廓和云，反射版本会加宽山体边缘。

**独特亮点**

冰面可从单一平面开始，把复杂度放到折射方向上的程序化体内采样。；多层 Voronoi border tracing 能模拟不同尺度的冰裂纹。；远山和云可以直接写在 sky function 中，再用 Fresnel 混入冰面。；采样噪声纹理做 subpixel jitter，能减轻细裂纹闪烁和锯齿。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader、#858 Beneath the Sea / 程序化水体或海面效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#754 Xor - Cool Lake / 短小的水面折射/反射参考

**边界与注意**

- 没有真实 3D 冰体几何，裂纹深度是 shader 内部的视觉模型。
- 参数较多，裂纹、雪、气泡和反射之间需要一起调。
- 版权为 CC BY-NC-SA，整理知识库时要保留许可信息。

### #649 La calanque / 峡湾浅海 raymarch shader

- 原站：https://www.shadertoy.com/view/Mst3Wr
- 深读：[doc](../../../deep-generated/shaders/Mst3Wr-La_calanque.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_seascape）
- 技术标签：地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、反射、折射、Fresnel 与玻璃/水/晶体、SDF_Raymarching、色散_RGB Shift、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass buffer 1，image 1；input buffer 1；预览 完整可预览

**为什么读它**

峡湾浅海 raymarch shader。Buffer A 用程序噪声岩壁 SDF、沙地平面、水平水面求交、扰动法线反射和浅水雾色构成海湾场景，Image pass 再加入色差、暗角和淡入，形成地中海 calanque 风格的海岸画面。

**做法拆解**

这是 buffer + image 两 pass。Buffer A 负责真正的场景 raymarching 和水面反射，Image pass 只做色散式镜头偏移、暗角和淡入。 关键路径： - rock(p) 用两个大圆柱/半空间组合出峡湾两侧岩壁，再叠加 noise(p*.04) 和 displacement(p*.25) 做岩石粗糙度。 - ground(p) 做随 z 变化的沙地平面，map() 取岩壁和地面的最小距离。 - raymarch() 最多 128 步寻找陆地/岩石命中点，normal() 通过三轴差分估法线。 - shade() 根据 rock(p.xyz) < p.y 区分岩石和沙子，叠加 AO、方向光、天光、间接光、浅水蓝色和远雾。 - seaHit() 用水平平面求水面交点；水面法线不是完整波浪几何，而是用噪声扰动 vec3(0,1,0)。 - 如果水面在陆地命中前出现，代码用 reflect(rd,n) 再跑 raymarchSmall()，然后用 Fresnel 和水深把陆地色、天空色、水面反射混合。 - skyColor() 用指数高度项、太阳项和 displacement() 云影做天空背景。 - Image pass 对 Buffer A 做红/蓝通道不同方向偏移，形成轻微 chromatic aberration，再乘暗角和 min(iTime*.25,1.) 淡入。 这个样本适合学习“低成本海湾场景”的结构：地形 SDF 只保留大形，水体用平面求交 + 法线扰动 + 反射二次 marching，而不是完整流体模拟。 Pass 结构如下： | Pass | Type | File…

**独特亮点**

海面不一定要建复杂波浪几何；先用平面求交，再用噪声扰动法线做反射，能快速得到浅水观感。；峡湾/峡谷大形可以由少量圆柱/平面距离场搭出，再用 fBM 位移只负责表面粗糙度。；陆地和水面分两次求交，水面命中后再沿反射方向做短 raymarch，可以用较低成本得到岸壁反射。；镜头色差和暗角放在独立 Image pass，能让主渲染 buffer 保持清晰，也便于开关后处理。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#589 Malmousque / 多 pass 海岸 raymarch shader、#624 Castaway / 海滩与浅海完整场景 shader、#623 Moana Water Shader / 可交互的体积水体 shader、#660 Day at the Lake / Nimitz 风格 cyclic noise 湖景 shader

**边界与注意**

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 水面是平面反射近似，没有真实折射、浪峰遮挡、焦散或泡沫。
- 岩壁靠程序噪声塑形，近看会暴露重复/缺乏地质分层的问题。

### #754 Xor - Cool Lake / 短小的水面折射/反射参考

- 原站：https://www.shadertoy.com/view/MlXGWf
- 深读：[doc](../../../deep-generated/shaders/MlXGWf-Xor_-_Cool_Lake.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cool_lake_refraction）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪：海面、地形与单值表面、纹理、Cubemap、视频与外部媒体、解析几何求交、高度场追踪、SDF_Raymarching、鼠标、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个短小的水面折射/反射参考。它把水面建成单一高度场 SDF，背景函数同时提供天空、云和底部纹理，再通过反射/折射方向复用同一背景采样。

**做法拆解**

这是单 Image pass，iChannel0 是重复采样的地面/岩石纹理：_media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg。doCamera() 把相机固定在 vec3(0, .5, 0)，用 iMouse 控制朝向。 doModel(pos) 是水面高度场距离：它对 pos.xz 做时间平移和噪声扰动，再叠加多频 noise 得到 height，返回 p.y - height。calcIntersection() 对这个高度场做最多 90 步 raymarch，calcNormal() 用四面体差分求水面法线。 doBackground(dir) 同时负责天空和水下/地面采样。天空由方向、sun dot 和多层 noise 云生成；当视线接近地面方向时，用 texture(iChannel0, dir.xz / dir.y) 采样纹理作为底部环境。doMaterial(rd, nor) 用 reflect() 和 refract() 分别采样背景，再按反射亮度混合，形成水面反射和折射。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg | - |

**独特亮点**

doBackground() 同时服务天空、地面和水材质，可减少环境逻辑重复。；对水面高度场做 raymarch，再用差分 normal 控制反射/折射，是低成本水体方案。；反射强度可先用反射采样亮度控制，快速获得高光主导的水面感。；鼠标只控制相机方向，适合作为可环顾但场景固定的水面 demo。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#1 Seascape / 完全程序生成的海面 shader、#898 Even faster procedural ocean / 追求速度的单 pass 程序海面、#139 Oceanic / 早期 Shadertoy 程序海洋场景、#177 Misty Lake / 湖面晨雾风景 shader

**边界与注意**

- 场景没有真实岸线几何，底部主要来自纹理投影。
- 折射率、菲涅尔和吸收都很简化，不是物理水体。
- 水面高度完全由 2D noise 生成，没有方向性浪谱或风场。

### #907 Wind Waker Ocean / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/ltfGD7
- 深读：[doc](../../../deep-generated/shaders/ltfGD7-Wind_Waker_Ocean.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：2 / 核心，优先级 91
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：风格化插画、海报、笔触与非真实感渲染、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Wind Waker Ocean 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 circ、mainImage、pixtoray、quatmul、water 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading。 - GLSL 行数：239 - GLSL 字节数：8978 - 主要函数名：circ, mainImage, pixtoray, quatmul, water, waterlayer - bufferReads: 0 - textureSamples: 0 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | - | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 circ、mainImage、pixtoray、quatmul、water、waterlayer 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#715 Foamy water / 低成本 2D 水面泡沫纹理、#1 Seascape / 完全程序生成的海面 shader、#27 Very fast procedural ocean / 追求速度的程序海面 shader、#303 Outrun The Rain / 雨中 synthwave 驾驶场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-ltfGD7-Wind_Waker_Ocean/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 circ、mainImage、pixtoray、quatmul、water、waterlayer 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #983 anime water splash FX / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/wldcW2
- 深读：[doc](../../../deep-generated/shaders/wldcW2-anime_water_splash_FX.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、Hash、随机、噪声与 fBM、相机射线与解析几何求交、SDF_Raymarching、键盘、鼠标、音乐 FFT
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2，keyboard 1；预览 视觉可预览

**为什么读它**

anime water splash FX 是一个程序化水体或海面效果。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、procedural noise / fbm、Voronoi / cellular、lighting / material shading。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

**做法拆解**

代码结构初判为 self-feedback buffer + image，复杂度为 medium。 主要技术归类为：sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；voronoi-cellular: Voronoi / cellular；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。 - GLSL 行数：719 - GLSL 字节数：20139 - 主要函数名：CameraDirInput, Collision_floor, CylinderIntersect, CylinderIntersectMin, GroundIntersectMin, KeyboardInput, PlaneIntersect, SetCamera, SphereIntersect, SphereIntersectMin, ToPolar, fbm, get_colorCylinder, get_colorSphere, get_color_floor, get_rings, get_voronoi_texture, hash13, hash22, key, load, mainImage, materi…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用上一帧 buffer 做时间积累、反馈或稳定采样。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#623 Moana Water Shader / 可交互的体积水体 shader、#624 Castaway / 海滩与浅海完整场景 shader、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#303 Outrun The Rain / 雨中 synthwave 驾驶场景

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-wldcW2-anime_water_splash_FX/thumbnail.jpg

### #337 Lonely Waters / 轻量程序海洋 shader

- 原站：https://www.shadertoy.com/view/NlKGWK
- 深读：[doc](../../../deep-generated/shaders/NlKGWK-Lonely_Waters.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：云、雾、烟与体积积分、反射、折射、Fresnel 与玻璃/水/晶体、高度场追踪、SDF_Raymarching、音乐 FFT、Bloom_Glow、fBM_多层噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个轻量程序海洋 shader。它用多方向 choppy 波高度场做水面，用导数近似法线，再把天空反射、Fresnel、夸张的太阳透射高光和距离雾混合，形成粉紫落日下的快速海面场景。

**做法拆解**

这是单 pass 海面 raymarch。wave 用一组旋转方向波叠加，核心形状是 exp(sin(x)-1)，每个 octave 更新方向、频率、时间和权重，并用 wavPos -= wavDir*wave*DRAG*cos(x) 做类似 choppy wave 的水平拖拽。wavedx 计算同一波函数的导数近似，用于法线 norm。map 只是 p.y - wave(p.xz)，所以几何本质是高度场。 天空函数直接画太阳盘、辉光和程序云；云不是体积，而是多层 sin/cos 扰动提供“有云的暗示”。命中水面后，shader 计算 Fresnel、反射天空、折射方向对太阳的次表面/透射高光，并把远处水面按距离混回天空形成雾化。

**独特亮点**

快速海面可从高度场开始，不必一上来做复杂体积或 FFT。；exp(sin(x)-1) 叠加方向波能产生比普通 sine 更尖锐的波峰。；反射天空和折射太阳高光一起用，能让低成本水面显得更湿、更亮。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#139 Oceanic / 早期 Shadertoy 程序海洋场景、#177 Misty Lake / 湖面晨雾风景 shader、#898 Even faster procedural ocean / 追求速度的单 pass 程序海面、#977 Submerge / 水下氛围 shader

**边界与注意**

- 云是公式暗示，不是可遮挡/可穿透的体积云。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

- 原站：https://www.shadertoy.com/view/4l2XWh
- 深读：[doc](../../../deep-generated/shaders/4l2XWh-Cross-Galactic_Ocean.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、音频、鼠标、键盘与交互控制、星空、星云、行星与宇宙尺度、高度场追踪、SDF_Raymarching、鼠标、Sound Pass 合成声音、CRT_Glitch_扫描线
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Voronoi cell 边界当成海面网格的复古海洋 shader。它用漂移网格构造高度场，用最近/次近距离差着色边缘，再用星空、太阳和低通白噪声补出完整音画氛围。

**做法拆解**

Image pass 的海面来自“畸变网格的 Voronoi 图”。grid 对当前平面坐标周围 3x3 cell 找最近和次近中心，每个中心会随时间用 sin/noise 轻微漂移。de 把最近 cell 的距离变成波面高度，返回当前点到这个高度场的距离。 相机先构造一个低视角射线，并支持鼠标旋转。朝上射线直接走 getBackgroundColor，它由星空、扫描线、太阳盘和地平线混合构成。朝下射线先投影到 z=0 平面附近，减少 march 次数，再迭代 de 命中海面。 命中后 getWaveColor 用最近和次近 Voronoi 距离差表示“离 cell 边界多近”。边界附近更偏蓝白，远处逐步混入反射天空，并叠加屏幕空间扫描线，所以海面既像波浪也像发光网格。 Sound pass 分两层：getWaveSound 对白噪声做 41 点低通卷积，得到海浪噪声；getSynth 用简易音阶、分段包络和左右声道 panning 生成合成器底色。

**独特亮点**

最近点和次近点的距离差可以直接当 Voronoi 边缘强度。；从相机到 z=0 的预投影能减少低视角高度场 march 的空跑。；非物理海面可以用反射天空和扫描线提升“发光网格”风格。；海浪声可用白噪声加低通窗口快速近似。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#983 anime water splash FX / 程序化水体或海面效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#167 Rainier mood / 用哈希网格生成雨滴涟漪的折射 shader、#981 Storm in a teacup / 程序化水体或海面效果

**边界与注意**

- 海浪是 Voronoi/网格造型，不是连续物理波谱。
- 法线由 cell 中心到当前点的关系近似，边界处风格化强于真实反射。
- Sound pass 与画面共享风格但没有严格按视觉波形同步。

### #775 Underwater Sun Rays / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/tdlXDM
- 深读：[doc](../../../deep-generated/shaders/tdlXDM-Underwater_Sun_Rays.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、Bloom_Glow、色调映射、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Underwater Sun Rays 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、postprocess / screen filter。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 bubble、fbm、getNormal、hash、lightShafts 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：170 - GLSL 字节数：4764 - 主要函数名：bubble, fbm, getNormal, hash, lightShafts, mainImage, map, map_octave, noise, raymarch - bufferReads: 0 - textureSamples: 0 - loops: 4 - noiseMentions: 13 - raymarchMentions: 3 - sdfMentions: 4 - lightingMentions: 3 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 bubble、fbm、getNormal、hash、lightShafts、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#981 Storm in a teacup / 程序化水体或海面效果、#858 Beneath the Sea / 程序化水体或海面效果、#977 Submerge / 水下氛围 shader、#983 anime water splash FX / 程序化水体或海面效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000134-tdlXDM-Underwater_Sun_Rays/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 bubble、fbm、getNormal、hash、lightShafts、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #858 Beneath the Sea / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/4ljXWh
- 深读：[doc](../../../deep-generated/shaders/4ljXWh-Beneath_the_Sea.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Bloom_Glow
- Pass/Input：pass image 1；input texture 3；预览 完整可预览

**为什么读它**

Beneath the Sea 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、lighting / material shading、postprocess / screen filter。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 GodRays、caustic、causticX、fBm、getTerrainNormal 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：250 - GLSL 字节数：7004 - 主要函数名：GodRays, caustic, causticX, fBm, getTerrainNormal, mainImage, noise, raymarchTerrain, speck - bufferReads: 0 - textureSamples: 6 - loops: 5 - noiseMentions: 8 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | | image | image.glsl | 1:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46c.jpg<br>2:texture /media/a/e6e5631ce1237ae4c05b3563eda686400a401df4548d0f9fad40ecac1659c46…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#775 Underwater Sun Rays / 程序化水体或海面效果、#981 Storm in a teacup / 程序化水体或海面效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#489 Frozen Lake / 平面冰湖 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000125-4ljXWh-Beneath_the_Sea/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 GodRays、caustic、causticX、fBm、getTerrainNormal、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #102 Buoy / 浮标与程序海面的交互渲染器

- 原站：https://www.shadertoy.com/view/XdsGDB
- 深读：[doc](../../../deep-generated/shaders/XdsGDB-Buoy.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：相机射线与解析几何求交、反射、折射、Fresnel 与玻璃/水/晶体、解析几何求交、高度场追踪、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个浮标与程序海面的交互渲染器。它用噪声海浪 raymarch 水面，用球体 raytrace 浮标，并通过局部水面采样估算浮标姿态，再把海水反射、折射、泡沫和浮标材质合成为漂浮在波浪中的物体场景。

**做法拆解**

单 Image pass，但同时做了 ocean raymarch 和 sphere raytrace。Waves 用多层旋转噪声构造海面高度，WavesDetail 给近处法线增加细节。ComputeBoatTransform 在浮标附近采样五个水面点，估算浮标的位置、right/forward/up，从而让浮标跟随浪面倾斜。 浮标本体用 TraceBoat 做球相交，ShadeBoat 根据局部坐标画红黄分区、黑色带和高光，并加入类似塑料/半透明材质的光照。海面由 OceanDistanceField 和 TraceOcean 追踪，ShadeOcean 合成反射、折射、菲涅尔、泡沫和浮标在水面的倒影/折射。最终主逻辑比较海面和浮标命中的距离，选择最近表面并混合天空。

**独特亮点**

漂浮物不必做刚体模拟，采样周围水面高度就能估算姿态。；水面渲染要同时处理反射、折射和被水遮挡的物体颜色。；球体/简单物体用解析相交，海面用 raymarch，可以混合不同求交方式。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#983 anime water splash FX / 程序化水体或海面效果、#277 OCEAN ELEMENTAL / MIT 许可的水元素实体 shader、#1 Seascape / 完全程序生成的海面 shader、#177 Misty Lake / 湖面晨雾风景 shader

**边界与注意**

- 浮标是球形近似，绳索、锚点和真实浮力没有模拟。
- 海浪是视觉噪声高度场，不是 Navier-Stokes 或谱浪。
- 单 pass 中水、物体、反射逻辑耦合较紧，后续拆分会更适合复用。

### #715 Foamy water / 低成本 2D 水面泡沫纹理

- 原站：https://www.shadertoy.com/view/llcXW7
- 深读：[doc](../../../deep-generated/shaders/llcXW7-Foamy_water.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：2 / 教程，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_2d_foam）
- 技术标签：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、鼠标、法线_阴影_AO、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个低成本 2D 水面泡沫纹理。它用多次三角函数坐标反馈生成亮色泡沫丝，再用径向 mask 让边缘更浑浊、中心更清澈，完全不依赖外部纹理或 buffer。

**做法拆解**

这是单 Image pass 的 2D 程序纹理。核心函数 waterHighlight(p, time, foaminess) 做 8 次迭代：每轮用 sin/cos 根据上一次坐标扰动 i，再累加一个和 length(...) 反比的亮度项。这个迭代会产生卷曲、细丝状的高亮纹路。 mainImage() 先把屏幕坐标转成保持宽高比的 uv_square，再按 TAU 做周期化。dist_center 控制泡沫强度：越靠边 foaminess 越高，中心通过 clearness 保持更接近纯水色。最终颜色是 water_color 与白色高亮的混合。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

三角坐标反馈可以快速生成泡沫、烟雾、能量丝等有机纹理。；用径向或 SDF mask 控制 foaminess，能把同一纹理约束到岸线、物体边缘或水池边。；MAX_ITER 是质量和性能旋钮；提高迭代会更细、更像烟。；水色与泡沫高亮分层混合，比直接输出灰度纹理更容易重配色。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#983 anime water splash FX / 程序化水体或海面效果、#981 Storm in a teacup / 程序化水体或海面效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#594 Cross-Galactic Ocean / 把 Voronoi cell 边界当成海面网格的复古海洋 sh...

**边界与注意**

- 没有真实流速、法线、反射或折射，只是表面颜色纹理。
- 泡沫分布由屏幕中心距离控制，默认不适合任意形状岸线。
- 周期化坐标可能在大面积铺展时暴露重复感。

### #981 Storm in a teacup / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/tsVcWt
- 深读：[doc](../../../deep-generated/shaders/tsVcWt-Storm_in_a_teacup.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、2D SDF 图形、体素_网格遍历、Bloom_Glow
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Storm in a teacup 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、procedural noise / fbm、lighting / material shading。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 ao、applyLighting、calcNormal、calcShadow、cloudAo 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；postprocess: postprocess / screen filter。 - GLSL 行数：278 - GLSL 字节数：7559 - 主要函数名：ao, applyLighting, calcNormal, calcShadow, cloudAo, cloudLighting, cloudNormal, getRayDir, getSceneColor, mainImage, noise, rot, sdBox, sdCappedCylinder, sdCloud, sdSaucer, smin, vignette - bufferReads: 0 - textureSamples: 0 - loops: 4 - noiseMentions: 7 - raymarchMentions: 1 - sdfMentions: 34 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 ao、applyLighting、calcNormal、cal…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把最终调色、暗角、bloom、gamma 等放在末端 pass。

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#775 Underwater Sun Rays / 程序化水体或海面效果、#858 Beneath the Sea / 程序化水体或海面效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#977 Submerge / 水下氛围 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000115-tsVcWt-Storm_in_a_teacup/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 ao、applyLighting、calcNormal、calcShadow、cloudAo、cloudLighting 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/几何生成/2D SDF 图形、技术实现/几何生成/体素_网格遍历 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #849 A river / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/MsSGWK
- 深读：[doc](../../../deep-generated/shaders/MsSGWK-A_river.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：2 / 核心，优先级 88
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体、SDF 基元、布尔组合与 Raymarching、解析几何求交、SDF_Raymarching、Cubemap、音乐 FFT、纹理采样
- Pass/Input：pass image 1；input texture 2，cubemap 1；预览 完整可预览

**为什么读它**

A river 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、lighting / material shading、texture / media sampling。它还会采样 cubemap、texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 intersect、mainImage、map、norm、rand 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：raymarching: raymarching / sphere tracing；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：66 - GLSL 字节数：1805 - 主要函数名：intersect, mainImage, map, norm, rand, water - bufferReads: 0 - textureSamples: 5 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 8 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 1:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>0:cubemap /media/a/550a8cce1bf403869fde66dddf6028dd171f1852f4a704a465e1b80d23955663.png<br>2:texture /media/a/8979352a182bde7c3c651ba2b2f4e0615de819585cc37b7175bcefbca15a6683.jpg | - | 补写时先打开本地 GLSL 和预览结果，重点 核对…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；把外部纹理/音频/视频等输入当作可替换资源层。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。；技术实现/几何生成/解析几何求交

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#754 Xor - Cool Lake / 短小的水面折射/反射参考、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#489 Frozen Lake / 平面冰湖 shader、#1 Seascape / 完全程序生成的海面 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-MsSGWK-A_river/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 intersect、mainImage、map、norm、rand、water 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/Cubemap 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #850 Noise animation - Watery / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/MssSRS
- 深读：[doc](../../../deep-generated/shaders/MssSRS-Noise_animation_-_Watery.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：1 / 案例，优先级 84
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、fBM_多层噪声、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Noise animation - Watery 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 procedural noise / fbm、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 fbm、mainImage、makem2、noise 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：procedural-noise-fbm: procedural noise / fbm；texture-sampling: texture / media sampling。 - GLSL 行数：59 - GLSL 字节数：1527 - 主要函数名：fbm, mainImage, makem2, noise - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 10 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png | - | 补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、makem2、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

用 hash/noise/fbm 叠加出自然纹理、形变和细节。；把外部纹理/音频/视频等输入当作可替换资源层。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。；技术实现/几何生成/SDF_Raymarching

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...、#858 Beneath the Sea / 程序化水体或海面效果、#489 Frozen Lake / 平面冰湖 shader、#983 anime water splash FX / 程序化水体或海面效果

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000126-MssSRS-Noise_animation_-_Watery/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 fbm、mainImage、makem2、noise 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #905 Water / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/4slGRM
- 深读：[doc](../../../deep-generated/shaders/4slGRM-Water.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：1 / 案例，优先级 83
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Water 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 lighting / material shading、texture / media sampling。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 col、mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：80 - GLSL 字节数：1877 - 主要函数名：col, mainImage - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 2 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/10eb4fe0ac8a7dc348a2cc282ca5df1759ab8bf680117e4047728100969e7b43.jpg | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 col、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

把外部纹理/音频/视频等输入当作可替换资源层。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。；技术实现/几何生成/SDF_Raymarching；技术实现/音视频与输入/音乐 FFT

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#850 Noise animation - Watery / 程序化水体或海面效果、#849 A river / 程序化水体或海面效果、#911 Where the River Goes (+ PostFX) / 程序水体与波浪效果、#895 Rough Seas Porthole / 把 procedural ocean、舷窗 SDF、泡沫/水下...

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000121-4slGRM-Water/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 col、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #747 crumpledWave / 程序化水体或海面效果

- 原站：https://www.shadertoy.com/view/3ttSzr
- 深读：[doc](../../../deep-generated/shaders/3ttSzr-crumpledWave.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面
- 难度与角色：1 / 案例，优先级 82
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、2D 形状函数、mask 与抗锯齿、SDF_Raymarching、Value_Perlin_Simplex 噪声、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

crumpledWave 是一个程序化水体或海面效果。代码结构属于 single image pass，主要技术线索包括 基础片元着色。它基本依靠 GLSL 程序生成画面，没有检测到非 buffer 的外部媒体依赖。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 mainImage 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 low。 主要技术归类为：basic-fragment-shader: 基础片元着色。 - GLSL 行数：18 - GLSL 字节数：500 - 主要函数名：mainImage - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

**独特亮点**

保留源码中的主要函数结构，后续人工复查时再提炼可复用模式。；水体与海面：学习波形、高度场、水色、反射、折射、高光和雨窗类水膜。；技术实现/几何生成/SDF_Raymarching；技术实现/程序信号/Value_Perlin_Simplex 噪声

**学习动作**

- 复刻无限海面
- 做一个雨窗折射层
- 比较正弦波和噪声波

**对照阅读**

#715 Foamy water / 低成本 2D 水面泡沫纹理、#56 Tileable Water Caustic / 极简可平铺水下焦散 shader、#907 Wind Waker Ocean / 程序化水体或海面效果、#27 Very fast procedural ocean / 追求速度的程序海面 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000138-3ttSzr-crumpledWave/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/运行能力/可完整预览 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。
