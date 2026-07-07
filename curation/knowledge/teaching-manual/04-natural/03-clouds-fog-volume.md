# 4.3 云、雾、烟与体积积分

[返回教学手册目录](../README.md)

所属阶段：自然与能量现象：水、地形、云、火焰、宇宙

掌握沿射线累积密度、透射率、散射、步长和体积光照。

## 学习定位

### 要掌握的概念

- density field
- ray integration
- transmittance
- single scattering
- jitter
- LOD volume

### 练习目标

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

### 读法

先分清主体来自几何、噪声还是体积积分，再看光照和雾如何把效果读成自然现象。自然类 shader 的相机和调色通常也是算法的一部分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星… | [doc](../../../deep-generated/shaders/lcfSRl-Fast_Atmosphere.md) |
| #770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 已深读，可直接学习（reviewed_visual_and_code_volumetric_cloud_runtime） | 一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度… | [doc](../../../deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md) |
| #47 VolumetricIntegration / 参与介质体积积分教学 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmi… | [doc](../../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md) |
| #445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 已深读，可直接学习（reviewed_visual_and_code） | 一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 b… | [doc](../../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md) |
| #468 Cloud raymarching / 教学型体积云 marcher | 已深读，可直接学习（reviewed_visual_and_code） | 一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittanc… | [doc](../../../deep-generated/shaders/WslGWl-Cloud_raymarching.md) |
| #644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 已深读，可直接学习（reviewed_visual_and_code_mit） | MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 li… | [doc](../../../deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md) |
| #689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 已深读，可直接学习（reviewed_visual_and_code_volumetric_raymarch） | Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。 | [doc](../../../deep-generated/shaders/tl33Rn-Overcast_Cloud.md) |
| #807 Equi-Angular Sampling / 参与介质重要性采样教学 shader | 已深读，可直接学习（reviewed_visual_and_code_equiangular_volume_sampling_deep） | Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光… | [doc](../../../deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md) |

### 横向比较顺序

- Hash、随机、噪声与 fBM：14 个。先读 #468 Cloud raymarching / 教学型体积云 marcher、#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#551 Volume raycasting / 基础体积 raycasting 示例，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 星空、星云、行星与宇宙尺度：5 个。先读 #759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#121 Atmospheric Scattering Sample / 大气散射教学样本，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 多 Pass 管线、反馈 Buffer 与时间累积：5 个。先读 #770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader、#662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 水体与海面：4 个。先读 #268 doski canady / 球形大气散射和反射云海 shader、#354 Weather / 快速海上天气 shader、#275 The sun, the sky and the clouds / 天空现象混合实验 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。
- 法线、阴影、AO 与基础光照：3 个。先读 #47 VolumetricIntegration / 参与介质体积积分教学 shader、#633 Single Scattering / 均匀介质单次散射教学 shader、#658 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader，比较它们的几何入口、材质项、pass 分工和性能取舍。

### 下一批补写重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 生成记录，待确认深度（reviewed_code_local_preview_issue_production_sky） | Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Ray… | [doc](../../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md) |
| #532 STARRY NIGHT / 月光星空体积云 shader | 生成记录，待确认深度（reviewed_code_local_preview_issue） | 一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。 | [doc](../../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md) |
| #889 Sky001 / 分形结构或迭代形体效果 | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Sky001 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal ite… | [doc](../../../deep-generated/shaders/XsVGz3-Sky001_.md) |
| #887 Fur Distance Field / 以程序几何为核心的三维 shader | 结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card） | Fur Distance Field 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance … | [doc](../../../deep-generated/shaders/XsfSR8-Fur_Distance_Field.md) |

本章学习目标：掌握沿射线累积密度、透射率、散射、步长和体积光照。

## 本章技术分布

- Shader 数量：49
- 难度范围：2-5
- 角色结构：核心 18，教程 16，参考 6，案例 4，进阶 4，封顶 1
- 预览能力：完整可预览 44，视觉可预览 3，媒体缺失 2
- 整理质量：已深读 45，结构化草稿 2，其他生成/未知 2

高频辅助技术：

| 技术路径 | 数量 |
|---|---:|
| 技术实现/渲染与材质/体积渲染 | 49 |
| 技术实现/运行能力/可完整预览 | 44 |
| 技术实现/程序信号/Value_Perlin_Simplex 噪声 | 40 |
| 技术实现/几何生成/SDF_Raymarching | 38 |
| 技术实现/运行能力/依赖 Volume 资源 | 31 |
| 技术实现/运行能力/依赖外部媒体 | 30 |
| 技术实现/渲染与材质/法线_阴影_AO | 29 |
| 技术实现/音视频与输入/纹理采样 | 29 |
| 技术实现/程序信号/fBM_多层噪声 | 26 |
| 技术实现/运行能力/依赖键盘_鼠标交互 | 26 |
| 技术实现/音视频与输入/鼠标 | 25 |
| 技术实现/程序信号/Hash_随机 | 14 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### Hash、随机、噪声与 fBM（14）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/体积渲染、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #468 Cloud raymarching / 教学型体积云 marcher | 2 | 教程 | 初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。；固定步长 raymarch 更容易解释体积积分，适合作为教学版本。；光照 marchin… |
| #912 Volumetric cloud / 球形包围体内的体积云 raymarch shader | 4 | 教程 | 先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。；Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。… |
| #551 Volume raycasting / 基础体积 raycasting 示例 | 2 | 教程 | 体积教学可以从固定步长积分开始，先实现透射率 T 和二级 light march。；球形衰减加低频 fbm 足以构造可读的云团密度。；T <= threshold 的 early… |
| #3 Clouds / 基于 fbm 密度场的体积云 raymarcher | 3 | 核心 | 云体可先限制在 slab 高度范围内，减少无效 march。；使用不同 octave 数量的 map 函数，近处细节多、远处细节少。；用 blue/noise texture 抖… |
| #812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区 | 4 | 教程 | 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。；用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。；volume_sa… |
| #495 Above the clouds / 经典体积云海 shader | 3 | 核心 | d<阈值 后再积累密度，比全程固定步长积分更便宜。；用 pos+sundir*小距离 的密度差可以得到低成本云自阴影。；步长 dither 能同时降低条带和增加云边颗粒感。；云色… |

### 星空、星云、行星与宇宙尺度（5）

合并读法：这一组沿射线累积颜色和透射率。先看密度场从哪里来，再看步长、抖动、光照近似和色彩压缩。 共享技术主要是 技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader | 5 | 参考 | 把大气散射封装成单个 GetAtmosphere 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。；地形… |
| #644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader | 4 | 教程 | 把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。；同时维护 view optical depth 和 light optical depth，才能解释天光颜色… |
| #121 Atmospheric Scattering Sample / 大气散射教学样本 | 4 | 教程 | 行星大气可以拆成内球遮挡和外球采样范围。；视线积分加太阳方向二次积分，是体积散射的标准简化框架。；Rayleigh/Mie 相函数分开累积，便于调蓝天、霞光和前向散射。 |
| #396 Atmosphere system test / 真实尺度参数的大气散射测试 | 4 | 教程 | 大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。；主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。；Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝… |
| #130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例 | 5 | 进阶 | 有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。；gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。；主光线积分 + 光源方向次级积分… |

### 多 Pass 管线、反馈 Buffer 与时间累积（5）

合并读法：这一组不能只读 Image pass。先画清楚 buffer 写入、上一帧读取、初始化条件和衰减/注入规则，再回到最终画面。 共享技术主要是 技术实现/后处理/色调映射、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现 | 5 | 教程 | 没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。；cloud map、shape noise、detail noise 分层控制，比单一 … |
| #445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader | 5 | 参考 | 把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。；多次散射可以写成随机方向改变，而不是显式 bounce 树。；Shadertoy 中昂贵的随机… |
| #662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader | 5 | 参考 | 生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。；altitude/azimuth 的非线性映射能给地平线更多 … |
| #689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例 | 5 | 封顶 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用 bu… |
| #532 STARRY NIGHT / 月光星空体积云 shader | 5 | 参考 | 复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。；多 buffer shader 可以把交互相机状态写进固定像素，避免每个 p… |

### 水体与海面（4）

合并读法：这一组先把“射线与 y=h(x,z) 表面如何求交”读清楚，再比较波形、法线差分、远近 LOD 和水色/雾的处理。 共享技术主要是 技术实现/渲染与材质/反射_折射_Fresnel、技术实现/渲染与材质/体积渲染、技术实现/音视频与输入/鼠标。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #268 doski canady / 球形大气散射和反射云海 shader | 4 | 核心 | 把云密度并入 Mie 项，可以用同一套散射积分处理天空和云。；低成本水面反射可通过翻转射线 y 分量并加入噪声扰动实现。；鼠标控制太阳方向适合快速调试不同日照角度。；物理尺度常量… |
| #354 Weather / 快速海上天气 shader | 4 | 核心 | 云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。；海面反射天空时直接复用 GetSky，比手写天空反射颜色更统一。；同一个天气参数可以同步控制云密度、雨… |
| #275 The sun, the sky and the clouds / 天空现象混合实验 shader | 4 | 参考 | 天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。；鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。；将星空、极光、雨滴做成可选模块，便于同一框架覆盖… |
| #612 Postcard / 动态云层明信片风景 | 4 | 核心 | 对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。；水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。；高度场 march 记录最小误差，… |

### 法线、阴影、AO 与基础光照（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/几何生成/解析几何求交、技术实现/渲染与材质/体积渲染、技术实现/运行能力/可完整预览。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #47 VolumetricIntegration / 参与介质体积积分教学 shader | 3 | 教程 | 体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。；高散射介质中，用解析步长积分比简单欧拉累加更稳定。；sigmaS 和 sigmaE 分开建… |
| #633 Single Scattering / 均匀介质单次散射教学 shader | 4 | 教程 | 对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。；表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。；用每… |
| #658 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader | 4 | 教程 | 体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。；SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。；点光照体积… |

### 纹理、Cubemap、视频与外部媒体（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/fBM_多层噪声、技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/渲染与材质/体积渲染。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #315 Structured Vol Sampling / 体积云采样算法演示 | 4 | 参考 | 相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。；给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。；云体本身可普通，真正… |
| #735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本 | 3 | 核心 | 2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。；相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。；云隧道不必求精确… |
| #87 Volumetric lighting / 体积数据光照实验 | 5 | 进阶 | Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。；把光照穿透预计算到体素里，能把最终相机 pass 简化。；三线性插值是体素数据可视化的关键，否… |

### 性能、压缩表达、Code Golf 与 Demoscene 技巧（3）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/渲染与材质/法线_阴影_AO、技术实现/渲染与材质/体积渲染、技术实现/程序信号/fBM_多层噪声。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #1000 Nox / 单 pass 短代码月夜云雾 shader | 3 | 教程 | 单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。；噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。；1./s 累积适合做简化体积亮度，但… |
| #284 [SH17A] Tiny Clouds / 极短体积云 shader | 3 | 案例 | 宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增。；体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。；p.xz += iTime 是最便宜的云层平… |
| #62 Ether / 极简体积距离场练习 | 3 | 案例 | 非严格 SDF 也可以用于短步数体积视觉，只要把距离/密度解释为亮度。；用 map(p)；map(p + offset) 可以快速得到边缘高光。；极少循环配合高对比调色，适合实时… |

### SDF 基元、布尔组合与 Raymarching（3）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/法线_阴影_AO。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #243 attic / 阁楼体积光场景 shader | 4 | 核心 | 混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。；对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。；体积光可用“视线步进 + 每步 s… |
| #317 Cloudy Shapes / 程序化体积云形态实验 | 4 | 核心 | 体积云的 map 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。；jitter 起点能减少固定步长的层状纹理。；sum.a 作为剩余透射率，是前向体积累积的清晰写法。 |
| #887 Fur Distance Field / 以程序几何为核心的三维 shader | 3 | 核心 | 用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。 |

### PBR、BRDF、粗糙度与金属度（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #807 Equi-Angular Sampling / 参与介质重要性采样教学 shader | 4 | 教程 | 做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。；点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近… |
| #707 Real time PBR Volumetric Clouds / 实时体积云学习案例 | 4 | 教程 | 2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。；云层用球壳而不是平板，远景地平线更自然。；主视线积分和太阳方向 shadowing… |

### 空间重复、镜像、折叠与分形距离估计（2）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #4 Protean clouds / 完全程序化的三维体积云/星云 shader | 4 | 进阶 | 不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。；可把“用于步长控制的密度”和“用于着色的密度”分开。；自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。 |
| #112 Magnetismic / 扭曲磁场感的体积云 shader | 4 | 进阶 | 对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。；体积 march 中根据密度缩短步长，能把采样预算集中在亮区。；鼠标参数可以直接映射到场频率，适合做可探索的体积视… |

### 大型场景组织、材质 ID、模块化与镜头（2）

合并读法：这一组先找共同的主函数路径，再比较每个 shader 把同一技术用于不同视觉目标的方式。 共享技术主要是 技术实现/程序信号/Value_Perlin_Simplex 噪声、技术实现/几何生成/SDF_Raymarching、技术实现/渲染与材质/体积渲染。 本章目标仍然是：掌握沿射线累积密度、透射率、散射、步长和体积光照。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #42 Cloud Ten / 低空穿越云海的体积云 shader | 4 | 核心 | 先找云层入口再积分，可以减少无效体积步。；云阴影可以用一次光方向偏移采样近似。；相机 path 和密度 field 分开，便于做飞行穿越感。；lens flare 可以用简单多边… |
| #74 Xyptonjtroz / 外星尘雾地表场景 | 4 | 案例 | 体积尘不必高采样，按几何命中距离渐入可减少穿帮。；triangle noise 适合做快速烟尘/雾层。；曲率和菲涅尔可以给 SDF 表面补发光边缘。 |

## 案例详解

### #759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader

- 原站：https://www.shadertoy.com/view/lcfSRl
- 深读：[doc](../../../deep-generated/shaders/lcfSRl-Fast_Atmosphere.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：星空、星云、行星与宇宙尺度、地形、山谷、沙漠与自然场景、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、纹理采样、抗锯齿、色调映射
- Pass/Input：pass buffer 4，common 1，image 1；input buffer 11，texture 6；预览 完整可预览

**为什么读它**

Fast Atmosphere 是一个面向实时用途的半物理大气散射 shader。它把昂贵的大气积分压缩为 GetAtmosphere 近似函数，再用多 buffer 缓存地形、云层和遮挡，最终得到日落地表、空中透视和太空视角都可用的行星大气效果。知识库中它适合作为“快速大气散射参考实现”和“多 pass 缓存式自然场景 renderer”的重点样本。

**做法拆解**

代码结构为 multi-buffer cached renderer，复杂度为 high。它不是普通反馈动画，而是把地形、遮挡、云和最终合成分到多个 buffer 中缓存/复用，再由 Image pass 做 FXAA 和抖动输出。 主要技术归类应收敛为：analytic atmospheric scattering、Rayleigh/Mie approximation、aerial perspective、terrain depth cache、cloud layer raymarching、god rays and occlusion buffer、planet intersection、multi-pass compositing、FXAA/dither postprocess。 - GLSL 行数：1487 - GLSL 字节数：46691 - 主要函数名：Cloud, CloudShape, ExpandPackedNormal, GetCamera, GetCloudShadow, GetFogWeight, GetRayleighMie, GetTemporalStability, GetTerrain, GetUV, Height, Lum, MarchTerrain, Noise, Noised, PhaseM, PhaseR, Random, Render, ResolveClouds, Terrain, TerrainNormal, TonemapACES, fxaa, hash11, hash12, hash14, hash21, hash32, mainImage, pow4, pow8,…

**独特亮点**

把大气散射封装成单个 GetAtmosphere 函数，调用端只传相机、ray、距离、光向、光色、fog 和 occlusion，便于迁移到游戏或 Three.js 场景。；地形深度、阴影/遮挡、云层和最终合成分 pass 缓存，比在一个 shader 中重复求所有信息更容易调试和优化。；用地形 depth buffer 沿光源方向重投影采样，可快速近似 god rays、地形阴影和空气遮挡。；云层可以作为单独体积层输出颜色/alpha/depth，最终再由大气散射统一合成，避免云和地形光照互相纠缠。；Image pass 只负责 FXAA/dither，让核心 renderer 和显示后处理保持分离。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#532 STARRY NIGHT / 月光星空体积云 shader、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

**边界与注意**

- 它是 semi-physical/analytic approximation，不是完整多重散射物理模拟；很多常量是为视觉匹配调过的经验值。
- 云层仍有体积步进成本，关闭 clouds/terrain 等 feature 才能获得更高速度。
- 多 pass 和大量宏开关会增加迁移成本；工程复用时建议先移植 GetAtmosphere，再逐步接入 terrain/cloud/occlusion。

### #770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现

- 原站：https://www.shadertoy.com/view/3sffzj
- 深读：[doc](../../../deep-generated/shaders/3sffzj-VOLUMETRIC_CLOUD.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 教程，优先级 97
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_cloud_runtime）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、SDF_Raymarching、体素_网格遍历、麦克风_摄像头、鼠标、纹理采样
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 7，texture 1；预览 完整可预览

**为什么读它**

一个教学价值很高的体积云实现。它先在 Buffer A 生成可插值的 Perlin-Worley 3D 噪声 atlas，用 Buffer C 做云分布图、Buffer B 管相机状态，再在 Image pass 中对云 AABB 做密度积分、太阳方向遮挡、Beer-Lambert 衰减、HG 相位和 blue-noise 抖动。

**做法拆解**

这是 Common + Buffer A/B/C + Image 的完整体积云管线。 Buffer A 在第一帧生成 Perlin-Worley / Worley 3D 噪声 atlas。atlas 是 6x6 个 34x34 tile，每个 tile 对应 32x32 的 z slice，外围有 halo cell 方便插值；R/G 两个通道存相邻 z 层，后续一次纹理读取即可做层间 mix。Buffer B 只在前几个像素保存相机极角、上一帧鼠标、相机位置、分辨率变化和鼠标按下状态。Buffer C 生成三团重叠圆形组成的 cloud map，控制云在哪里出现。 Image pass 读取三类数据做体积积分。clouds() 先用 cloud map 和高度 shaping 得到基础密度，再用 Buffer A 的 Perlin-Worley 主形状和 detail noise carve 掉空洞。mainRay() 在云 AABB 内做 32 步 primary raymarch，遇到密度后调用 lightRay() 沿太阳方向做 10 步采样，结合 Beer-Lambert、powder effect、双瓣 Henyey-Greenstein 和多重散射近似。为了减少低步数 banding，代码读取 blue noise texture，并把黄金比例偏移叠加到帧序列里。最后用 ACES Filmic tone mapping 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Ima…

**独特亮点**

没有 WebGL 3D texture 时，可以用 2D atlas 存 3D 噪声体。；cloud map、shape noise、detail noise 分层控制，比单一 noise 更可控。；Buffer B 用少量像素存相机/鼠标状态，是 Shadertoy 多 pass 交互常见技巧。；primary ray 和 light ray 分开积分，是体积云光照的核心结构。；blue noise + golden ratio frame offset 能显著降低 banding。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#707 Real time PBR Volumetric Clouds / 实时体积云学习案例

**边界与注意**

- 资源链路复杂：缺任一 buffer 或 blue noise texture，质量都会下降。
- 云体限定在 AABB 内，默认是单朵云，不是大范围天气系统。
- 32 步 primary / 10 步 light ray 是质量和性能折中，边缘仍可能有噪声。

### #47 VolumetricIntegration / 参与介质体积积分教学 shader

- 原站：https://www.shadertoy.com/view/XlBSRz
- 深读：[doc](../../../deep-generated/shaders/XlBSRz-VolumetricIntegration.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、读 ShaderToy 工程、拆函数与调试、解析几何求交、SDF_Raymarching、纹理采样、色调映射、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个参与介质体积积分教学 shader。它用简单 SDF 场景和高度雾展示普通散射积分与改进解析步长积分的差异，尤其针对高 extinction/high scattering 情况。适合学习 volumetric fog、transmittance、single scattering、体积阴影和能量更稳定的步内积分。

**做法拆解**

单 Image pass，输入噪声纹理。文件顶部说明它展示一种 improved scattering integration，来自作者 SIGGRAPH 2015 分享：在高 scattering 参与介质中，每一步不是简单 S * transmittance * dd，而是解析积分当前步长内的散射： Sint = (S - S * exp(-sigmaE * dd)) / sigmaE 并用 transmittance 累积。 getClosestDistance 定义场景 SDF：球体、地面/墙面和可选噪声细节；getParticipatingMedia 根据高度和噪声给出 sigmaS、sigmaE；volumetricShadow 从采样点到光源做 shadow march；traceScene 同时推进表面距离和体积散射。mainImage 通过 fragCoord.x > iResolution.x/2.0 控制是否展示 improved scattering。

**独特亮点**

体积积分可以和 SDF sphere tracing 合并在一个 trace 循环里。；高散射介质中，用解析步长积分比简单欧拉累加更稳定。；sigmaS 和 sigmaE 分开建模，方便控制散射与消光。；体积阴影可通过从采样点到光源的短 march 估计。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#807 Equi-Angular Sampling / 参与介质重要性采样教学 shader、#495 Above the clouds / 经典体积云海 shader、#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 场景故意简单，重点是积分公式而非美术效果。
- 只做单次散射近似，没有多重散射。
- 左右对比模式在静态截图里不如源码说明清晰。

### #445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader

- 原站：https://www.shadertoy.com/view/tlcSzs
- 深读：[doc](../../../deep-generated/shaders/tlcSzs-Photoreal_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 参考，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、Hash、随机、噪声与 fBM、曲线_线段距离、SDF_Raymarching、鼠标、色调映射、Hash_随机
- Pass/Input：pass buffer 1，common 1，image 1；input buffer 2；预览 完整可预览

**为什么读它**

一个用随机路径追踪思路渲染云体多次散射的 shader。它没有为 bounce 单独写嵌套循环，而是在 marching 过程中按局部介质密度随机改变 ray 方向，让云、空气、地面和固体都参与同一套吸收、散射和发射模型，再通过自反馈 buffer 逐帧收敛。

**做法拆解**

三 pass：Common 放随机哈希、连续 3D noise 和 Catmull-Rom 采样；Buffer A 做随机介质 marcher 并自反馈累积；Image 对累积 HDR buffer 做 tone mapping。 核心抽象是 ScatterData，把每个空间点的介质写成 scatter、tint、emission、scatterTint、eccentricity。SampleMedia 用多层 Noise 生成云的 SDF，叠加地面和测试物体/环面，把空气、云、地面和物体都看作不同密度的介质。Buffer A 对每个像素跑多个随机 pass，每条 ray 最多 march 150 步；遇到散射事件时，一部分概率直接采样太阳方向并进入 shadow loop，另一部分用 SphereMap 生成随机散射方向并按 eccentricity 偏置。最后把 emission 写回 buffer，并在鼠标未按下时和上一帧累积。 Image pass 把 fragColour.rgb / fragColour.a 的平均辐射做自定义 HDR-to-LDR 曲线，支持低样本 mosaic preview 和降分辨率时的 Catmull-Rom 重建。

**独特亮点**

把体积、地面和固体统一成 ScatterData，能让材质切换只发生在采样函数里。；多次散射可以写成随机方向改变，而不是显式 bounce 树。；Shadertoy 中昂贵的随机积分适合用 self-feedback buffer 保存样本均值。；低样本预览可以单独做 mosaic/重建，最终色调映射保持在 Image pass。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher

**边界与注意**

- 收敛高度依赖帧数；单张截图天然有噪声。
- 作者注释也提到 directLightProportion 改变亮度的能量守恒问题。
- 100 pass 上限和 150 步 marching 对离线批量渲染很重，预览需要降低分辨率或等待更多帧。

### #468 Cloud raymarching / 教学型体积云 marcher

- 原站：https://www.shadertoy.com/view/WslGWl
- 深读：[doc](../../../deep-generated/shaders/WslGWl-Cloud_raymarching.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：2 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、抗锯齿、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。

**做法拆解**

单 Image pass，源码注释明确是学习 cloud raymarching。noise 是经典 3D value noise，fbm 叠三层并用固定矩阵旋转采样方向。scene(pos) 返回云密度而不是普通 SDF：0.1 - length(pos)*0.05 + fbm(pos*0.3)，大于 0 表示进入云体。 mainImage 设置围绕目标的相机，沿 ray 固定采样 sampleCount=64 次，步长 zMax/sampleCount。每步取 density，如果大于 0，就用 tmp = density/sampleCount 更新 transmittance T *= 1 - tmp*absorption，并把 opacity * tmp * T 作为白色云贡献累积。USE_LIGHT 宏打开时会沿太阳方向再做 sampleLightCount=6 次 light marching，计算光路 transmittance；默认截图中关闭了直接 light scattering，只显示 ambient cloud。

**独特亮点**

初学体积云时，把 scene 明确写成密度函数，不要和 SDF distance 混淆。；固定步长 raymarch 更容易解释体积积分，适合作为教学版本。；光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。；透射率低于阈值时 early out 是体积渲染的重要优化。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#551 Volume raycasting / 基础体积 raycasting 示例、#583 Horizon Clouds / 地平线体积云 raymarch shader、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

**边界与注意**

- 云只有一个球状密度团，没有高度剖面、天气图、风场和多重散射。
- 默认 USE_LIGHT=0，截图没有真实太阳透射阴影。
- 固定步长容易在厚云和近景出现采样带状，需要 jitter 或自适应步长改进。

### #644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader

- 原站：https://www.shadertoy.com/view/wlBXWK
- 深读：[doc](../../../deep-generated/shaders/wlBXWK-Atmospheric_scattering_explained.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_mit）
- 技术标签：星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、鼠标、Bloom_Glow、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

MIT 许可的大气散射教学 shader。它用行星球壳、Rayleigh/Mie 系数、臭氧吸收和双层积分计算视线上的天空颜色，代码注释直接解释 optical depth、phase function、scale height 和 light ray sampling，适合作为天空/大气实现的基础参考。

**做法拆解**

这是 single image pass 的大气散射教程，源码顶部包含 MIT License 和详细更新日志。核心是 calculate_scattering()：沿视线采样大气，再从每个视线采样点沿太阳方向采样光路，计算光学深度、Rayleigh/Mie/absorption 的衰减和入射散射。 关键路径： - 常量区定义行星半径、气层半径、Rayleigh/Mie 系数、臭氧吸收系数、Mie 相函数参数 G、尺度高度和采样步数。 - calculate_scattering() 先求 ray 与大气球的进入/退出距离，再进行 primary ray integration。 - 每个 primary sample 计算海拔高度、Rayleigh/Mie 指数密度、臭氧吸收分布，并累积 view ray 的 optical depth。 - 内层 light ray loop 从采样点往太阳方向积分，得到该点能接收到多少太阳光。 - 相函数由 phase_ray 和 phase_mie 表示，最终与 beta_ray/beta_mie/attn 合成散射光，再用 opacity 混合 scene color。 - ray_sphere_intersect() 只保留给行星本体求交；大气求交已内联在 calculate_scattering() 中。 - skylight() 额外沿表面法线采样大气，用于给行星暗面补一点 sky light。 - mainImage() 选择 camera mode，读取鼠标或时间决定太阳方向，渲染行星和大气。 这个样本适合当作“物理参数可解释的大气散射骨架”，比单纯视觉 sky…

**独特亮点**

把大气层视为外球壳，先求 ray 进入/离开区间，再只在该区间积分。；同时维护 view optical depth 和 light optical depth，才能解释天光颜色和地平线衰减。；Rayleigh、Mie、absorption 分开命名，便于调参和教学。；HW_PERFORMANCE 控制采样步数，可在移动端和桌面端保留同一公式但不同质量。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#1000 Nox / 单 pass 短代码月夜云雾 shader、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 这是教程级实现，不含多重散射、云、地表材质、大气透视缓存或 LUT 优化。
- 当前截图只验证默认 camera mode 和时间驱动太阳方向；没有抽检鼠标改变昼夜。
- 源码为 MIT License，复用时保留版权与许可文本。

### #662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader

- 原站：https://www.shadertoy.com/view/slSXRW
- 深读：[doc](../../../deep-generated/shaders/slSXRW-Production_Sky_Rendering.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 参考，优先级 96
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue_production_sky）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度、SDF_Raymarching、Bloom_Glow、色调映射、体积渲染、可完整预览
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 5；预览 完整可预览

**为什么读它**

Hillaire 2020 风格生产天空 LUT shader。它把大气渲染拆成 transmittance LUT、multiple-scattering LUT、sky-view LUT 和最终 tonemap 输出，适合学习 Rayleigh/Mie/ozone 参数化与 LUT 化天空架构；当前本地 viewer 预览为黑屏，需要单独排查。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

这是 Common + Buffer A + Buffer B + Buffer C + Image 的生产级天空近似结构。 关键路径： - Common 定义地球/大气半径、view position、tLUTRes、msLUTRes、skyLUTRes、Rayleigh/Mie/ozone 系数、太阳高度动画和查表函数。 - getScatteringValues() 根据海拔高度计算 Rayleigh scattering、Mie scattering 和 extinction，臭氧吸收在 25km 附近加权。 - Buffer A 生成 Transmittance LUT：getSunTransmittance() 从任意高度/太阳天顶角向太阳方向积分 extinction。 - Buffer B 生成 multiple-scattering LUT：getMulScattValues() 对半球方向做 8x8 采样，并用论文 Eq. 10 风格的 psi = lum / (1 - f_ms) 得到多重散射近似。 - Buffer C 生成 sky-view LUT：raymarchScattering() 从 viewPos 沿 altitude/azimuth 映射的 ray 积分散射，并查 Buffer A/B。 - Image pass 用 getValFromSkyLUT() 根据当前相机 ray 查询 sky LUT，再叠加 sunWithBloom()、transmittance、Jodie Reinhard tonemap 和 gamma。 - 源码明确说明它不实现 aerial perspective froxels，也只处理大气内部视角。 这个样本适合学习“生产级天空的 LUT 拆分思路”，价值在架构而不是当前本地截图。 Pass 结构如下： | Pass | Type | File…

**独特亮点**

生产级天空不要每个像素都完整积分，可以先预计算 transmittance、多重散射和 sky-view LUT。；altitude/azimuth 的非线性映射能给地平线更多 LUT 分辨率。；Rayleigh、Mie、ozone 分开建模，能让物理参数和视觉调参更清楚。；sky-view LUT 与最终 sun bloom/tonemap 分离，便于替换后处理或接入地表渲染。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#532 STARRY NIGHT / 月光星空体积云 shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

**边界与注意**

- 当前本地预览黑屏，截图不能代表 shader 预期效果；需要排查多 buffer LUT 初始化、尺寸映射和 iChannelResolution。
- 本地源码没有明显许可声明，且实现参考 Hillaire 2020 和 Unreal SkyAtmosphere 代码，复用前需要确认许可链路。
- 不包含 aerial perspective froxels，不适合作为完整引擎大气系统直接搬用。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/后处理/Bloom_Glow、技术实现/后处理/色调映射 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

- 原站：https://www.shadertoy.com/view/tl33Rn
- 深读：[doc](../../../deep-generated/shaders/tl33Rn-Overcast_Cloud.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 封顶，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_raymarch）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、星空、星云、行星与宇宙尺度、SDF_Raymarching、鼠标、Bloom_Glow、色散_RGB Shift、色调映射
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 6；预览 完整可预览

**为什么读它**

Overcast Cloud 可作为“高成本大气云层镜头”的综合案例。复刻时不要直接照搬 1800 行，而是拆成四层：云高度缓存、云层距离/密度函数、大气散射积分、前景窗口和镜头 flare 合成。

**做法拆解**

代码结构是 common 宏入口驱动的 cloud cache + downsampled sky/cloud buffer + final composite，复杂度为 very high。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；height-field: height-field / terrain tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。 - GLSL 行数：1803 - GLSL 字节数：69962 - 主要函数名：ApproximateSGIntegral, CloudPhaseFunction, CornetteSingleScatteringPhaseFunction, D_G…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；用 buffer 缓存云高度贴图，能把昂贵噪声从每次采样中移出去。；用球壳求交先给云层限定 trace range，是大气/云场性能优化的核心。；云 phase function 可以不只用单一 HG；手工加入 fogbow / glory 波纹能显著增强真实摄影感。；先低分辨率算 sky/cloud，再在 final pass clamp 上采样，是复杂云层 shader 的实用折中。；近景舷窗 SDF 能让大尺度云海有“人眼所在位置”的空间叙事。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#532 STARRY NIGHT / 月光星空体积云 shader

**边界与注意**

- 作者在注释里说明云层不是完整球面体积，而是按当前垂直相机位置参数化的 flat band，因此物理泛化能力有限。
- 成本很高，源码也写明总体开销 prohibitive；工程复用时需要降采样、缓存、减少积分步数或拆到 compute。
- 当前没有建模飞机对 glory 的投影阴影，高太阳高度下颜色也可能偏白/米色。

### #807 Equi-Angular Sampling / 参与介质重要性采样教学 shader

- 原站：https://www.shadertoy.com/view/Xdf3zB
- 深读：[doc](../../../deep-generated/shaders/Xdf3zB-Equi-Angular_Sampling.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_equiangular_volume_sampling_deep）
- 技术标签：PBR、BRDF、粗糙度与金属度、读 ShaderToy 工程、拆函数与调试、解析几何求交、曲线_线段距离、SDF_Raymarching、鼠标、Hash_随机、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Equi-Angular Sampling 是一个参与介质重要性采样教学 shader。它在同一个雾状球体场景中用红线分出左右两半，左侧按介质散射距离采样，右侧按点光的等角采样，直观展示 equi-angular sampling 在点光附近能降低噪声。知识库中它应作为 volume/path tracing sampling 的算法样本，而不是视觉参考为主的 shader。 在学习地图里，它适合作为“采样 PDF 改变画面噪声”的入门案例。许多体积渲染教程会直接讲相函数、体密度和多重散射，但这篇更聚焦一个非常具体的问题：当体积光主要来自一个点光源时，沿射线均匀/指数采样并不一定把样本放到高贡献区域，等角采样能更聪明地分配样本。

**做法拆解**

代码结构为 single image pass，复杂度为 medium。它没有外部媒体输入，核心是用同一场景比较两种参与介质采样 PDF 对噪声的影响。这个 shader 的好处是变量很少：均匀介质 SIGMA=0.3、每像素 STEP_COUNT=16、三个解析 sphere、一个点光、一个左右分割线。学习者可以清楚看到采样分布改变后，估计器噪声如何改变。 主要技术归类应收敛为：participating media、homogeneous medium、importance sampling、equi-angular sampling、point light volume scattering、Monte Carlo estimator、sampling comparison UI、surface visibility/shadow test。 - GLSL 行数：221 - GLSL 字节数：5693 - 主要函数名：hash, intersectScene, intersectSphere, mainImage, sampleCamera, sampleEquiAngular, sampleScattering, sampleUniform - bufferReads: 0 - textureSamples: 0 - loops: 1 - noiseMentions: 2 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 1 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | …

**独特亮点**

做算法对比时，保持场景、遮挡和光照一致，只替换采样函数和 PDF，结果最容易解释。；点光参与介质采样可以优先考虑 equi-angular sampling，把样本集中在光源附近的高贡献区域。；采样函数必须同时返回 dist 和 pdf，主估计器用 贡献 / pdf 保持无偏或近似无偏。；鼠标控制分割线是展示采样方法差异的简单交互设计，适合教学 viewer。；即使没有 temporal accumulation，固定 16 spp 的左右对比也能直观看出噪声模式差异。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#87 Volumetric lighting / 体积数据光照实验、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#47 VolumetricIntegration / 参与介质体积积分教学 shader、#707 Real time PBR Volumetric Clouds / 实时体积云学习案例

**边界与注意**

- 只实现 homogenous medium + point light case，不覆盖异质介质、多光源或复杂 phase function。
- 没有跨帧累积，画面噪声是故意保留的教学信号。
- 这类条目更适合 AI 检索“采样方法/体积渲染”问题，不适合作为最终视觉风格参考。

### #912 Volumetric cloud / 球形包围体内的体积云 raymarch shader

- 原站：https://www.shadertoy.com/view/4ldGRf
- 深读：[doc](../../../deep-generated/shaders/4ldGRf-Volumetric_cloud.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 96
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_cloud_keyboard）
- 技术标签：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体、解析几何求交、SDF_Raymarching、键盘、鼠标、纹理采样
- Pass/Input：pass image 1；input texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。

**做法拆解**

单 Image pass 完成所有工作。noise() 采样 iChannel0 的噪声纹理，fbm() 叠加多尺度噪声；SpiralNoiseC() 通过不断旋转 sin/cos 波形生成卷曲的 ridged noise。VolumetricCloud() 以 Sphere(p, 4.) 为基础，再叠加 twisted spiral noise 得到云团密度边界。 主函数先读取 keyboard texture：按 1/2/3 会改变 ro.z，也就是 zoom；鼠标 x 轴控制绕云旋转。RaySphereIntersect() 先求射线与包围球的 near/far，避免在无云区域浪费步进。体积循环最多 64 步，遇到高 alpha、超过远端或走出体积会提前退出。 光照部分使用 HGPhase() 计算前向/后向 Henyey-Greenstein 相函数，BeerLaw() 做吸收，PowderEff() 模拟云边缘粉末感。最终用 front-to-back alpha blending 把云色混到解析天空里，并用 iChannel2 的噪声纹理做 dithering 降低条带。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 2:texture dithering/noise texture<br>0:texture iq noise texture<br>1:keyboard /presets/tex00.jpg | 0:4dfGRr |

**独特亮点**

先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。；Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。；HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。；键盘 1/2/3 调 zoom、鼠标旋转的交互简单但适合调试体积形态。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果

**边界与注意**

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 本地预览标记为 visual-only，键盘 zoom 和鼠标旋转需要人工抽检。

### #532 STARRY NIGHT / 月光星空体积云 shader

- 原站：https://www.shadertoy.com/view/3dlfWs
- 深读：[doc](../../../deep-generated/shaders/3dlfWs-STARRY_NIGHT.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 参考，优先级 95
- 整理质量：生成记录，待确认深度（reviewed_code_local_preview_issue）
- 技术标签：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、星空、星云、行星与宇宙尺度、SDF_Raymarching、鼠标、纹理采样、抗锯齿、Bloom_Glow
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

一个月光星空体积云 shader。它先在 Buffer B 生成 Perlin-Worley 3D 噪声 atlas、云图和月面纹理，再在 Image pass 中用月亮方向做体积云散射、星点和月面合成。 阅读时先按 pass、输入、mainImage、核心函数和最终颜色输出的顺序建立结构图。

**做法拆解**

三 pass：Common 放常量和 saturate/remap，Buffer A 存交互相机状态，Buffer B 生成噪声 atlas，Image 做最终星空和体积云。 Buffer A 把鼠标方向、相机位置、分辨率变化和鼠标按下状态写进前几个像素。没有鼠标输入时使用默认方向 (0.1, 0.07)，让 Image pass 可以从 feedback buffer 恢复视角。 Buffer B 是关键预计算。它在首帧生成一个 6x6 tile 的 3D 纹理 atlas，每个 tile 约 32x32，并带 1 像素 halo。红绿通道保存相邻层级的 Perlin-Worley 噪声，蓝通道保存云图，alpha 通道保存月面纹理。之后帧从 iChannel1 读取旧数据；如果分辨率变化，则只更新云图和月面相关内容。 Image pass 先从 Buffer A 取相机方向，再计算月亮方向。星空由 getStars 构造：它按纬度层分配随机星点，用 getGlow 做闪烁和软光。天空背景在月亮方向附近叠加蓝色 haze；当射线击中月亮球面时，getMoon 从 atlas alpha 采样月面斑驳纹理。 云层是盒体体积。getCloudMap 从 atlas 蓝通道控制大尺度分布，getPerlinWorleyNoise 从红绿通道取 3D 噪声并插值。clouds 先按云层高度和 AABB 过滤，再用云图、形状噪声、细节噪声逐步削减密度。 最终渲染用 mainRay 沿相机射线采样 64 步体积，lightRay 朝月亮方向采样 10 步估计透射。散射项使用 Henyey-Greenstein 相位函数、Beer-Lambert 衰减和能量守恒式 alpha 累积。最后把背景星空按剩余 transmittance 混入，并做 ACES 和 gamma。 补写时先打开本地 GLSL 和预览结果，重点 核对核…

**独特亮点**

复杂 3D 噪声可以预烘到 2D atlas buffer，Image pass 只负责采样和插值。；多 buffer shader 可以把交互相机状态写进固定像素，避免每个 pass 重算状态。；月光云层适合用低分辨率云图控制覆盖，再用 Perlin-Worley 和细节噪声雕刻边界。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

**边界与注意**

- 本地预览黑屏，当前样本不能作为视觉质量证明。
- 依赖 self-feedback 和 atlas 首帧初始化，本地 renderer 若 pass 顺序或通道绑定不完全兼容，会直接影响最终画面。

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对核心函数和 mainImage 数据流；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/鼠标、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #551 Volume raycasting / 基础体积 raycasting 示例

- 原站：https://www.shadertoy.com/view/lss3zr
- 深读：[doc](../../../deep-generated/shaders/lss3zr-Volume_raycasting.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：2 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个基础体积 raycasting 示例。它用球形衰减叠加 fbm 作为密度场，沿视线积分吸收和发光，并用少量光线采样估计太阳方向透射。

**做法拆解**

单 Image pass。前半部分是 IQ 风格的 3D value noise 和 3 octave fbm。 密度函数很短：scene(p) = .1 - length(p)*.05 + fbm(p*.3)。它把一个随距离衰减的球形体积和低频 fbm 相加，密度大于 0 的区域才参与散射。 相机使用 IQ 常见 look-at 构造，默认随时间绕场景转动：mo=vec2(iTime*.1, cos(iTime*.25)*3.)。相机原点在半径 25 的球面上，看向 (0,1,0)。 主循环固定 64 个 primary sample，步长 zMax/nbSample。每步计算 density，如果大于 0，就按 tmp=density/nbSample 更新透射率 T *= 1 - tmp*absorption。当 T <= .01 时提前退出。 光照是单方向太阳的二级采样。对每个密度点，沿 sun_direction 采样 6 步，得到光路透射 Tl。最终颜色叠加两部分：白色环境体积项 50*tmp*T 和暖色太阳散射 80*tmp*T*Tl。

**独特亮点**

体积教学可以从固定步长积分开始，先实现透射率 T 和二级 light march。；球形衰减加低频 fbm 足以构造可读的云团密度。；T <= threshold 的 early exit 能明显减少厚云区域的无效采样。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#468 Cloud raymarching / 教学型体积云 marcher、#583 Horizon Clouds / 地平线体积云 raymarch shader、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 没有边界盒求交，所有 ray 都从相机开始固定步长扫到 zMax。
- 散射模型很简化，没有相位函数、多重散射或真实曝光控制。

### #707 Real time PBR Volumetric Clouds / 实时体积云学习案例

- 原站：https://www.shadertoy.com/view/MstBWs
- 深读：[doc](../../../deep-generated/shaders/MstBWs-Real_time_PBR_Volumetric_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 95
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_clouds）
- 技术标签：PBR、BRDF、粗糙度与金属度、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、解析几何求交、SDF_Raymarching、鼠标、纹理采样、色调映射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个实时体积云学习案例。它把云层建成地球周围的球壳，在球壳内采 packed 3D noise 得到密度，再分别对视线散射、太阳可见性、体积光和大气散射做低步数积分，通过 Bayer dither 和 tone mapping 获得可实时运行的云海效果。

**做法拆解**

这是单 Image pass 的体积云和大气散射 shader。gatherPositions() 从屏幕坐标和鼠标生成视线、太阳方向和世界方向；rsi() 用 ray-sphere intersection 找云层上下边界，把地球半径、云底 cloudHeight 和云厚 cloudThickness 当成球壳处理。 云密度由 getClouds() 生成：Get3DNoise() 把一张 2D 噪声纹理当作 packed 3D noise 分层采样，然后叠加 1x、2x、7x、16x 四个频率，并用高度阈值让云只存在于云层中部。calculateVolumetricClouds() 沿视线做 16 步积分，累积 scattering，并用 transmittance 做 Beer 式衰减；getSunVisibility() 沿太阳方向做 12 步 shadowing，让云体内部有明暗遮挡。 大气部分由 calcAtmosphericScatter() 和 calcAtmosphericScatterTop() 计算 Rayleigh/Mie 近似，calculateVolumetricLight() 还会沿视线对高度雾做 8 步体积光积分，并通过 getCloudShadow() 让云影响光束。最后使用 robobo1221Tonemap() 和 gamma 输出。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/…

**独特亮点**

2D 噪声贴图可以按 z slice 偏移模拟 3D noise，适合 WebGL 体积效果。；云层用球壳而不是平板，远景地平线更自然。；主视线积分和太阳方向 shadowing 分离，成本可控且光照层次明显。；Bayer dither 能减少低步数体积积分的 banding。；Rayleigh/Mie 相位函数和 powder 项是体积云光照的核心检索关键词。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#164 jetstream / 圆柱壳体积云隧道 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#1000 Nox / 单 pass 短代码月夜云雾 shader

**边界与注意**

- 注释也说明物理参数并不严格，属于视觉近似的 PBR/cloudscape。
- 步数较低，静帧可能有颗粒；提高质量会明显增加成本。
- 云形主要由单张噪声纹理和阈值控制，缺少天气图、coverage map 或多层风场。

### #3 Clouds / 基于 fbm 密度场的体积云 raymarcher

- 原站：https://www.shadertoy.com/view/XslGRr
- 深读：[doc](../../../deep-generated/shaders/XslGRr-Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2，volume 1；预览 完整可预览

**为什么读它**

一个基于 fbm 密度场的体积云 raymarcher。它通过纹理噪声构造云密度，在有限高度云层中做 alpha 累积，并用沿太阳方向的一次额外采样近似云体受光。视觉上是柔软、写实但非物理的云海，适合学习低成本体积云、LOD 噪声和方向导数光照。

**做法拆解**

单 Image pass，但依赖纹理和 volume 输入。noise 可以走 3D texture 或 2D texture 方式，map / map2 / map3 / map4 / map5 提供不同 octave 数量的 fbm 密度版本。raymarch 在云层 slab 内累积颜色和 alpha。 关键点是光照：它没有完整散射，也没有真正阴影体积，而是在每个 march step 只额外采样一次太阳方向的密度差，用方向导数近似“哪里受光、哪里变暗”。这个技巧让云层有体积感，但成本比梯度法低。

**独特亮点**

云体可先限制在 slab 高度范围内，减少无效 march。；使用不同 octave 数量的 map 函数，近处细节多、远处细节少。；用 blue/noise texture 抖动起点，减少 banding。；方向导数可替代完整法线梯度，给云层提供廉价光照。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#583 Horizon Clouds / 地平线体积云 raymarch shader、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader

**边界与注意**

- 依赖纹理/volume 输入，本地渲染要确认媒体映射完整。
- 不是物理散射模型，不适合作为真实大气模拟依据。
- 版权注释有严格限制；本地理解可以，后续训练/发布要过滤。

### #121 Atmospheric Scattering Sample / 大气散射教学样本

- 原站：https://www.shadertoy.com/view/lslXDr
- 深读：[doc](../../../deep-generated/shaders/lslXDr-Atmospheric_Scattering_Sample.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、法线、阴影、AO 与基础光照、Bloom_Glow、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个大气散射教学样本。它把行星和大气建成同心球壳，沿视线积分 Rayleigh/Mie 密度，并沿太阳方向估算光学厚度，从而得到行星边缘的蓝色外晕和红橙色地平线辉光。

**做法拆解**

单 Image pass，是 GPU Gems 2 大气散射公式的教学实现。ray_vs_sphere 求视线和内外两个球壳的交点；density 用高度指数衰减表示大气密度；optic 沿一段路径积分光学厚度。 in_scatter 是主积分：沿相机视线采样 80 次，分别累积 Rayleigh 和 Mie 密度，并对每个采样点再沿太阳方向做 8 次 optic 估计外散射遮挡。phase_ray 和 phase_mie 决定不同散射相函数，k_ray、k_mie、k_mie_ex 控制波长依赖和消光。最后相机绕行星旋转，射线只在外层大气球和内层行星球之间积分。

**独特亮点**

行星大气可以拆成内球遮挡和外球采样范围。；视线积分加太阳方向二次积分，是体积散射的标准简化框架。；Rayleigh/Mie 相函数分开累积，便于调蓝天、霞光和前向散射。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#396 Atmosphere system test / 真实尺度参数的大气散射测试、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

**边界与注意**

- 这是公式样本，没有地表、云层、阴影地形或真实单位标定。
- 步数固定，近地平线区域可能有采样带或精度限制。
- 只表现外太空视角的大气环，不是完整天空渲染器。

### #396 Atmosphere system test / 真实尺度参数的大气散射测试

- 原站：https://www.shadertoy.com/view/XtBXDz
- 深读：[doc](../../../deep-generated/shaders/XtBXDz-Atmosphere_system_test.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：星空、星云、行星与宇宙尺度、鼠标、Bloom_Glow、法线_阴影_AO、体积渲染、可完整预览、依赖键盘_鼠标交互、依赖 Volume 资源
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个真实尺度参数的大气散射测试。它把地球和大气都建成球体，先求射线穿过大气的区间，再沿视线和太阳方向双重积分 Rayleigh/Mie 密度，得到行星边缘和天空透射色。

**做法拆解**

单 Image pass，无外部资源。代码定义地球半径 6360e3、大气半径 6420e3，isect_sphere 求射线与球体交点。get_incident_light 沿视线做 16 次主采样，get_sun_light 对每个采样点朝太阳方向再做 8 次积分，用高度指数衰减估算 optical depth。 散射相函数包括 rayleigh_phase_func、henyey_greenstein_phase_func 和 Schlick 近似。mainImage 根据鼠标状态切换视角；无鼠标时用随时间绕 x 轴旋转的太空视角，鼠标交互可切到接近地表的观察模式。

**独特亮点**

大气渲染先解球体求交，再只在大气段内积分，可避免无效采样。；主视线采样乘以太阳光方向采样，是单散射模型的最小骨架。；Rayleigh 与 Mie 相函数分开保留，便于之后调天空蓝、日落红和雾霾感。；鼠标切换地表/太空视角对验证散射模型很有帮助。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#532 STARRY NIGHT / 月光星空体积云 shader

**边界与注意**

- 只有单散射和固定采样数，厚大气、多次散射和地面反照都很简化。
- 默认截图偏暗，若作为图库条目需要补一张地表视角或提高曝光。
- 真实尺度数值对精度敏感，移植到半精度环境要复查。

### #633 Single Scattering / 均匀介质单次散射教学 shader

- 原站：https://www.shadertoy.com/view/ltj3zW
- 深读：[doc](../../../deep-generated/shaders/ltj3zW-Single_Scattering.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：法线、阴影、AO 与基础光照、相机射线与解析几何求交、PBR、BRDF、粗糙度与金属度、解析几何求交、纹理采样、抗锯齿、Blur_Gaussian_Bokeh、色调映射
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

**做法拆解**

单 Image pass，使用两张 texture 作为地面和球体材质。PIXEL_SAMPLES 默认为 8，每个像素循环多次，随机更新 camera、场景和采样点，从而同时模拟抗锯齿、景深和运动模糊。 场景由两个 sphere light、一个普通球体和一个 ground plane 组成。raySceneIntersection 负责求光源、球和地面的最近交点。表面着色通过 calcLightOnSurface 完成：对每个球形光源做 solid angle 采样，再用 evalBRDF 中的 Torrance-Sparrow / GGX 风格项计算直接光。 体积部分在 Radiance 内完成。对每个球形光源，sampleEquiAngular 根据 ray 和 light position 选择一个更适合点光/小球光附近散射的采样距离，随后在该粒子点调用 calcLightOnParticle，乘以 VOLUME_SCAATTERING / particlePdf 加入结果。它没有做多次散射或真实参与介质积分，而是示范单次散射估计。

**独特亮点**

对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。；表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。；用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。；球形光源直接按 solid angle 采样，可减少小光源噪点。；体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#807 Equi-Angular Sampling / 参与介质重要性采样教学 shader、#243 attic / 阁楼体积光场景 shader、#707 Real time PBR Volumetric Clouds / 实时体积云学习案例、#47 VolumetricIntegration / 参与介质体积积分教学 shader

**边界与注意**

- 只有单次散射，没有多次散射、吸收颜色或空间变化密度。
- 采样噪声明显，提高质量需要增加 PIXEL_SAMPLES。
- 代码偏渲染方程教学，不是通用生产体积雾框架。

### #658 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader

- 原站：https://www.shadertoy.com/view/tsScDG
- 深读：[doc](../../../deep-generated/shaders/tsScDG-Volumetric_Raymarching_Sample.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_raymarch）
- 技术标签：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、解析几何求交、SDF_Raymarching、鼠标、fBM_多层噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

**做法拆解**

这是 single image pass，核心分成 opaque scene、volumetric SDF、体积积分和局部光源可见性。 关键路径： - IntersectOpaqueScene() 先处理地面、球形灯等不透明物体，得到普通几何深度、材质和法线。 - QueryVolumetricDistanceField() 用多个随时间运动的 sdSphere() 平滑合并成烟团体积，再叠加 fbm_4() 扰动边界。 - IntersectVolumetric() 在视线方向寻找进入体积的深度，最大深度受 opaque depth 限制，避免烟雾穿过前景几何。 - GetFogDensity(position, sdfDistance) 把 SDF 距离转成密度，内部区域密度高，边界柔和。 - BeerLambert() 做吸收衰减；GetLightVisiblity() 从体积采样点朝灯光方向二次 marching，估计光在雾内被遮挡的程度。 - CalculateLighting() 负责不透明物体直接光照，体积部分则在 Render() 的 raymarch loop 中累积散射和吸收。 - IsColorInsignificant() 这类早退判断帮助减少无贡献采样。 这个样本适合学习“体积雾如何和普通几何共存”：先求 opaque depth，再在其前方积分体积，并为每个体积采样点估计灯光可见性。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl…

**独特亮点**

体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。；SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。；点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。；PERFORMANCE_MODE 这类宏适合给体积 shader 保留低端设备路径。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#243 attic / 阁楼体积光场景 shader、#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader、#583 Horizon Clouds / 地平线体积云 raymarch shader、#468 Cloud raymarching / 教学型体积云 marcher

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 这是教学体积，不含真实相函数、多次散射、阴影缓存或时间稳定性优化。
- 多点光二次 marching 成本较高，移动端需要降低步数和灯光数量。

### #812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区

- 原站：https://www.shadertoy.com/view/Xttcz2
- 深读：[doc](../../../deep-generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 教程，优先级 94
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_textureless_overcast_clouds）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、次表面散射、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

**做法拆解**

这是单 Image pass、无外部纹理的体积云 shader。源码保留了跨 GLSL/HLSL/C++ 的宏包装，但 Shadertoy 下核心路径是 setup_camera()、render()、render_clouds()。 相机固定在接近地面的点向上看。render_sky_color() 根据视线方向和固定太阳方向生成蓝天与太阳高光。若 ray 方向过低则直接返回天空，否则 render_clouds() 从云层下方开始沿 ray marcher 采样 50 步，步长来自 cld_thick / cld_march_steps。密度 density_func() 使用 textureless simplex/fbm noise，叠加 cld_wind_dir 做随时间漂移，并用 cld_coverage 阈值控制云覆盖。 体积积分通过 volume_sampler_t 保存 transmittance、颜色和 alpha。integrate_volume() 使用 Beer-Lambert 衰减更新 T，再用 illuminate_volume() 给样本提供高度相关亮度。最后 cloud alpha 会乘一个 horizon cutoff，避免贴近地平线的伪影。输出用 linear_to_srgb() 转换。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0:4dfGRr |

**独特亮点**

体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。；用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。；volume_sampler_t 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。；horizon cutoff 可以减少低角度 raymarch 的边界问题。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#583 Horizon Clouds / 地平线体积云 raymarch shader、#445 Photoreal Clouds / 用随机路径追踪思路渲染云体多次散射的 shader、#495 Above the clouds / 经典体积云海 shader、#468 Cloud raymarching / 教学型体积云 marcher

**边界与注意**

- 单 pass 没有预计算 noise atlas，密度噪声每像素重复计算，成本集中在 Image pass。
- 光照是简化高度亮度，不像多 pass 体积云那样沿太阳方向采样 shadow。
- 相机和云层结构较固定，主要适合作为 overcast sky 背景案例。

### #315 Structured Vol Sampling / 体积云采样算法演示

- 原站：https://www.shadertoy.com/view/Mt3GWs
- 深读：[doc](../../../deep-generated/shaders/Mt3GWs-Structured_Vol_Sampling.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 参考，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：纹理、Cubemap、视频与外部媒体、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。

**做法拆解**

注释说明这是 camera-in-volume 的结构化体积采样算法，来源关联 huwb/volsample。SetupSampling 是关键：它不是沿 ray 做固定步长采样，而是计算当前 ray 与两组世界空间采样平面的交点，得到两套 start offset、step delta 和 blend weight。这样相机移动时采样点锁在世界平面上，减少体积内部穿行时的条纹和 temporal aliasing。 raymarch 使用 SAMPLE_COUNT 40，先调用 SetupSampling，再在两套采样序列之间加权混合。云密度来自 LUT texture 的 3D value noise/fbm，最后根据 alpha 和 sky(rd) 混合。鼠标点击可切回 naive raymarching，用来对比结构化采样的稳定性。

**独特亮点**

相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。；给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。；云体本身可普通，真正的知识点在采样分布和权重混合。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#532 STARRY NIGHT / 月光星空体积云 shader、#662 Production Sky Rendering / Hillaire 2020 风格生产天空 LUT shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 注释说明场景混合参考了 Clouds 和 Cloud Ten，整理时应保留来源。

### #495 Above the clouds / 经典体积云海 shader

- 原站：https://www.shadertoy.com/view/ll2SWd
- 深读：[doc](../../../deep-generated/shaders/ll2SWd-Above_the_clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 93
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照、高度场追踪、SDF_Raymarching、鼠标、纹理采样、Hash_随机
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个经典体积云海 shader。它用 spiral noise 和纹理噪声构造三维云密度，沿相机射线做短步 raymarch，并用单次太阳方向采样模拟云内透光。

**做法拆解**

单 Image pass，噪声纹理作为 IQ 风格 noise 的查表来源。Clouds 把 p.y+4.5 作为基础高度，再叠加 SpiralNoiseC(p.zxy*0.123+100)*3 和 SpiralNoise3D(p) 形成大尺度云体。map 对坐标做固定旋转和随时间的水平旋转，然后返回云密度场加高频 fpn。 主循环从 ro=(0,0,-11) 向前 raymarch 64 步。若 d<0.4，用 ld=0.1-d 算局部密度；开启 IQLIGHT 时会采样 pos+0.3*sundir 做简化透光/自阴影。颜色用 IQ 云色混合白/灰，随距离用 exp(-0.0004*t*t) 混到背景天色，再按 alpha front-to-back 累积。DITHERING 在步长里加入随机扰动，减少 banding 并让云边更毛。

**独特亮点**

d<阈值 后再积累密度，比全程固定步长积分更便宜。；用 pos+sundir*小距离 的密度差可以得到低成本云自阴影。；步长 dither 能同时降低条带和增加云边颗粒感。；云色先按局部密度上色，再按距离混回天空，能保持远处云层空气感。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher

**边界与注意**

- 体积 lighting 只有一次近邻采样，不是多重散射。
- 若关闭 IQLIGHT 性能更好，但云层立体感会下降。
- map 的相机/鼠标控制很手调，换构图需要重调旋转和高度范围。

### #130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

- 原站：https://www.shadertoy.com/view/DtdSz7
- 深读：[doc](../../../deep-generated/shaders/DtdSz7-STELLAR_CLOUDS.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 进阶，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_volumetric_nebula）
- 技术标签：星空、星云、行星与宇宙尺度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、SDF_Raymarching、鼠标、纹理采样、抗锯齿、fBM_多层噪声
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 5，texture 1；预览 完整可预览

**为什么读它**

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

**做法拆解**

结构由 Common、Buffer A、Buffer B 和 Image 组成。Common 只提供常量和 saturate 等基础工具。Buffer A 不渲染画面，只在前四个 texel 存相机状态：鼠标极角、鼠标位置、相机位置、分辨率变化标记和鼠标按下状态。这个小状态表让 Buffer B 能在交互时更新视角，并在分辨率变化时重置分帧渲染。 Buffer B 是主体。它先定义 CLOUD_EXTENT 形成一个 [-10, 10] 的 AABB 云盒，intersectAABB / getCloudIntersection 用 slab 方法求视线与云盒的进入和离开距离。这样 raymarch 只在体积盒内部发生，避免在空背景里浪费步数。 密度来自 clouds(p)。底层是 gyroid 和 12 层 fbm：每层把点乘、sin/cos 和旋转缩放结合起来，形成卷曲、连续、带洞的三维纹理。clouds 再用点到中心的距离和噪声阈值塑造大结构，得到中心较空、边缘有厚云团的星云形态。代码里还加了很小的基础密度，让背景 haze 不至于完全断掉。 光照分两层。mainRay 沿相机射线步进，每个采样点读取密度；如果有云，就调用 lightRay 沿太阳方向继续采样一小段，估计太阳光到达这个点时被云吸收了多少。散射项使用 Rayleigh/Ozone 风格的系数并做了艺术化放大，phase function 混合前向和后向 Henyey-Greenstein，让顺光和逆光都保留细节。 积分时使用 Beer-Lambert 透射：sampleSigmaE 控制这一小段对光的吸收，totalTransmittance …

**独特亮点**

有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。；gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。；主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。；Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。；blue noise 起点抖动可以把 marching banding 变成可接受的细噪声。；高成本体积效果可做交互低步数、静止分 tile 高质量刷新。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#532 STARRY NIGHT / 月光星空体积云 shader、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现

**边界与注意**

- 当前本地预览白屏，需要 renderer 支持足够 settle 帧、Buffer B 历史和 blue noise 输入检测。
- 密度和散射参数偏艺术化，不是严格天体物理模拟。
- 星点来自 hash glow，不是天文数据或粒子资产。

### #268 doski canady / 球形大气散射和反射云海 shader

- 原站：https://www.shadertoy.com/view/ldS3Wm
- 深读：[doc](../../../deep-generated/shaders/ldS3Wm-doski_canady.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、反射、折射、Fresnel 与玻璃/水/晶体、鼠标、纹理采样、Value_Perlin_Simplex 噪声、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个球形大气散射和反射云海 shader。它把 Rayleigh/Mie 密度、有限高度云层和太阳方向二次积分组合起来，再用水平面反射与噪声扰动生成金色日落云层在水面上的镜像。

**做法拆解**

这是单 pass 大气散射与云层反射。源码用地球半径 R0、大气半径 Ra、Rayleigh 高度 Hr 和 Mie 高度 Hm 建立球形大气。densities 根据采样点高度计算 Rayleigh/Mie 密度，并在 5km 到 10km 的高度带加入 cloud 噪声，让云成为 Mie 密度的一部分。scatter 沿视线积分 128 步，并在每个采样点沿太阳方向再积分 8 步估计透射。 地面/水面反射很简洁：当视线向下时，代码求与水平面的交点，然后把 D.y 反转，并用噪声扰动反射方向。鼠标可以改变太阳方向 Ds，所以同一套散射积分能产生不同太阳位置下的金色云景。

**独特亮点**

把云密度并入 Mie 项，可以用同一套散射积分处理天空和云。；低成本水面反射可通过翻转射线 y 分量并加入噪声扰动实现。；鼠标控制太阳方向适合快速调试不同日照角度。；物理尺度常量能让天空颜色变化更可解释。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#275 The sun, the sky and the clouds / 天空现象混合实验 shader、#354 Weather / 快速海上天气 shader、#612 Postcard / 动态云层明信片风景、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher

**边界与注意**

- 源码标注 License: CC BY 4.0。
- 这是大气/云层近似，不包含真实海浪几何。
- 名称没有语义描述，分类时应按 atmosphere scattering / reflected cloudscape 处理。

### #354 Weather / 快速海上天气 shader

- 原站：https://www.shadertoy.com/view/4dsXWn
- 深读：[doc](../../../deep-generated/shaders/4dsXWn-Weather.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_3）
- 技术标签：水体与海面、火焰、极光、闪电、等离子与能量线、鼠标、音乐 FFT、纹理采样、色调映射、fBM_多层噪声、分形_空间折叠
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

一个快速海上天气 shader。它用固定步数穿过云层体积生成大片云和太阳散射，用多层波函数生成海面法线，再把天空采样作为海面反射；云量参数同时驱动雨、闪电、远雾和镜头光斑，形成从阴雨到透光海面的动态天气。

**做法拆解**

这是单 pass 天气系统，声明了 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。作者没有做严格物理模拟，而是先用 CameraPath 生成移动相机，再根据射线方向决定渲染天空或海面。 天空部分 GetSky 会计算射线与云层底部/顶部的交点，在 CLOUD_LOWER 到 CLOUD_UPPER 之间固定走 55 步。每步通过 3D FBM 得到云密度，再用沿太阳方向的二次采样 GetLighting 估计云的受光。海面部分 SeaFBM 用多层正弦和噪声生成浪高，SeaNormal 按距离调整采样尺度，GetSea 用反射方向再次调用 GetSky，所以海面反射会带出真实的天空和云层颜色。 天气强度由 cloudy 控制，云多时会出现 lightning/flash 和雨线；晴一点时会出现更强的太阳 glare。最后用距离雾、雨线混合、gamma 和 vignette 做整体气氛。

**独特亮点**

云层可用上下高度平面限定，然后固定步数采样，远处步长大也能保持可接受效果。；海面反射天空时直接复用 GetSky，比手写天空反射颜色更统一。；同一个天气参数可以同步控制云密度、雨线、闪电和太阳 flare，让场景状态一致。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#612 Postcard / 动态云层明信片风景、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#42 Cloud Ten / 低空穿越云海的体积云 shader

**边界与注意**

- 许可证是 CC BY-NC-SA 3.0，不能当作自由商用素材。
- 云层采样方式不能真正穿入云内部视角，更适合从云下看大范围天气。

### #583 Horizon Clouds / 地平线体积云 raymarch shader

- 原站：https://www.shadertoy.com/view/XtBXDw
- 深读：[doc](../../../deep-generated/shaders/XtBXDw-Horizon_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、Voronoi_Cellular
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个地平线体积云 raymarch shader。它把云层放在大气球面附近，用 fbm 噪声和 coverage 得到密度，沿视线固定步长累积 Beer-Lambert 透射、alpha 和假光照，再与蓝天太阳背景混合。

**做法拆解**

单 Image pass，但源码写成 GLSL/HLSL/C++ 多平台宏风格。开头参数控制云层：COVERAGE=.50、THICKNESS=15、ABSORPTION=1.030725、WIND=vec3(0,0,-u_time*.2)、STEPS=25。噪声可在 value/Worley/Perlin 间切换，当前启用 value/fbm 组合。 场景用解析几何确定 ray 区间。相机在 (0,1,0) 看向 (0,1.6,-1)，地面是 y=0 平面，云层被看作一个大气球壳：sphere_t atmosphere = (0,-450,0), radius=500。render_clouds 先与 atmosphere sphere 求交，取命中点作为云层起点，再按 THICKNESS/STEPS 进行固定步长 march。 density(pos, offset, t) 将位置缩放到噪声域 pos*.0212242 + WIND，用 get_noise 的 fbm 输出作为密度。coverage 通过 smoothstep(cov,cov+.05,dens) 截断低密度区域。每步用 Beer-Lambert T_i=exp(-ABSORPTION*dens*march_step) 更新透射率 T，并按密度累积颜色和 alpha。 光照有两种模式：SIMULATE_LIGHT 会沿 SUN_DIR 再 march 8 步估算透光；当前启用 FAKE_LIGHT，直接用 (exp(h)/1.75) 根据层内高度增加亮度。天空颜色由 render_sky_color 混合蓝天和太阳高光。若 ray 命中地面则显示…

**独特亮点**

用大球面限定云层入口，适合地平线视角的低空/远景云。；coverage 可通过 smoothstep 截断噪声，快速控制云量。；固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。；假光照按层内高度增强，成本远低于每步二级 shadow march。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher、#495 Above the clouds / 经典体积云海 shader、#468 Cloud raymarching / 教学型体积云 marcher

**边界与注意**

- 当前只启用 fake light，真实太阳穿透被编译开关关闭。
- 只有 25 个主步，云层细节依赖噪声和后续混合掩盖。
- 多平台宏让源码较长，核心云算法反而埋得较深。

### #1000 Nox / 单 pass 短代码月夜云雾 shader

- 原站：https://www.shadertoy.com/view/WfKGRD
- 深读：[doc](../../../deep-generated/shaders/WfKGRD-Nox.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_nox_cloud_tunnel）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM、星空、星云、行星与宇宙尺度、SDF_Raymarching、Bloom_Glow、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

Nox 是一个单 pass 短代码月夜云雾 shader。它用圆柱式距离场作为基础空间，通过多尺度 sine 扰动和 1./s 密度累积形成隧道状云层，再用中心长度制造月亮/中心光晕。适合作为“短代码体积云”“月夜雾场”“压缩表达式教学”的参考。

**做法拆解**

这是单 Image pass，没有外部输入。源码注释比代码本身更长，解释了每个压缩表达式的作用。基础几何是一个圆柱/隧道式距离：s = 5. - length(p.xy)，p = vec3(u*d, d+t*4.) 把屏幕射线、深度和时间组合成前进坐标。 主循环约 100 次。每次先用 cos(p.z+t+p.yzx*.5)*.5 给坐标加入湍动，再通过内部噪声循环叠加多尺度细节。内部循环从 n=.06 翻倍到 2 左右，旋转 p.xy，并用 abs(dot(sin(...), vec3(.05)))/n 从距离值里扣出条纹和云洞。march 步长写成 d += s = .02 + abs(s)*.1，小距离时慢慢走，大距离时快速推进。 颜色累积 o += 1./s，最后用 tanh(o/d/9e2/length(u)) 压缩动态范围。这里的 length(u) 会让画面中心更亮，因此形成月亮或中心光源效果。整体是“短表达式距离扰动 + 密度累积 + 中心高光”的组合。 Pass 结构： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | 0: 4dfGRr |

**独特亮点**

单 pass 里用圆柱距离作为基础空间，可以快速得到隧道/云洞构图。；噪声循环不一定要完整 fbm，旋转坐标加 sine 点积也能形成云纹。；1./s 累积适合做简化体积亮度，但需要 tanh() 之类压缩。；通过屏幕中心长度参与归一化，可以很便宜地得到月亮或中心光晕。；注释版短代码适合作为教学材料，能逐行解释压缩 shader 的意图。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#284 [SH17A] Tiny Clouds / 极短体积云 shader、#495 Above the clouds / 经典体积云海 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#386 Chill Smoke Orb / 短小的单 pass 体积烟雾球

**边界与注意**

- 几何和光照都是近似，没有真实云层散射、阴影或地形结构。
- 单色灰白风格强，改成彩色场景需要重新设计色彩和密度映射。
- 代码为短写法，表达式紧凑，二次维护时建议先展开变量。

### #4 Protean clouds / 完全程序化的三维体积云/星云 shader

- 原站：https://www.shadertoy.com/view/3l23Rh
- 深读：[doc](../../../deep-generated/shaders/3l23Rh-Protean_clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 进阶，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、鼠标、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、依赖键盘_鼠标交互
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。

**做法拆解**

单 Image pass，无外部输入。源码注释说明主密度来自“deformed periodic grid”，即变形周期网格生成的廉价体积噪声。map 返回密度和辅助值，render 在体积中 march。它为了速度做了两件事： - 某些密度信息只用于决定步长，不一定用于最终着色。 - step size 根据总体密度变化，跳过不重要区域。 雾的处理不是固定每步叠加，而是比较积分差值，以适应不均匀步长。

**独特亮点**

不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。；可把“用于步长控制的密度”和“用于着色的密度”分开。；自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#1000 Nox / 单 pass 短代码月夜云雾 shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例

**边界与注意**

- 视觉偏抽象，不适合写实天气云。
- 光照不是严格物理模型，更多是风格化体积着色。
- CC BY-NC-SA，后续复用要注意许可。

### #219 Storm / 基于体积 raymarch 的风暴云 shader

- 原站：https://www.shadertoy.com/view/Xd23zh
- 深读：[doc](../../../deep-generated/shaders/Xd23zh-Storm.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、高度场追踪、SDF_Raymarching、纹理采样、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、次表面散射
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于体积 raymarch 的风暴云 shader。它用多层噪声构造厚云密度场，通过前向透明度累积、距离增长步长和颜色随高度/密度变化，得到压迫感很强的暴风云墙与局部透光。

**做法拆解**

这个 shader 用单个 Image pass 做体积 raymarch。map(p, ani) 根据 3D 位置生成云密度：先用纹理噪声改变高度，再叠加多层 fbm，并把 z 方向拉伸，让云体有横向卷动的层状结构。密度越高、越靠近风暴内部，颜色越偏暗灰绿；边缘和某些动画项会带来闪电/透光感。 raymarch 采用前向 alpha 累积，步长会随距离增长，并加入少量抖动减轻层纹。每步从 map 得到密度和颜色后做 front-to-back 合成，因此远处云层会被近处云层遮挡，形成厚重的体积感。

**独特亮点**

云体可以从“高度场 + 多层噪声密度”开始，而不是直接画 2D 云纹理。；体积步进中让步长随距离增大，能在远景节省采样。；对采样起点加随机抖动，可减少固定步长造成的条带。；密度和颜色一起返回，便于把云的明暗、厚薄、透光揉在同一套场函数里。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果

**边界与注意**

- 源码作者有严格的非 AI/非再分发说明；本记录只用于本地理解和技法分析。
- 150 步体积采样成本较高，不适合直接塞进复杂实时场景。
- 风暴形态依赖作者调好的噪声参数，迁移到其他构图需要重新调色和密度范围。

### #243 attic / 阁楼体积光场景 shader

- 原站：https://www.shadertoy.com/view/Mdl3Rr
- 深读：[doc](../../../deep-generated/shaders/Mdl3Rr-attic.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交、法线、阴影、AO 与基础光照、解析几何求交、SDF_Raymarching、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个阁楼体积光场景 shader。它把房间几何用 raycast 处理，把触手用局部 SDF raymarch 处理，再沿视线采样体积散射并为每步投射阴影，得到天窗强光穿过房间的电影感画面。

**做法拆解**

作者说明很准确：触手是 raymarched distance field，其余房间物体是 raycast。sdTentacle 用 cone、sphere、plane 裁切和动画弯曲做出细长触手；tentacle 先与包围盒相交，再在局部盒内做 24 步距离场追踪。roof、monsterBox、ship 等函数则用解析几何/box intersection 处理房间和物件。 inscatter 是体积光核心：它沿视线在可见体积中分步采样，每步再向光源方向调用 intersect 做阴影判断，并乘 transmittance 与粒子项。surface 先求场景命中和直接光，再叠加 inscatter，所以截图中天窗光柱和遮挡阴影都成立。

**独特亮点**

混合渲染很实用：简单建筑用解析 raycast，复杂有机体才用 SDF。；对 SDF 子物体先做包围盒相交，可大幅减少无效 raymarch。；体积光可用“视线步进 + 每步 shadow ray”获得可信遮挡。；给体积采样起点加噪声可以减轻条带。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#658 Volumetric Raymarching Sample / 多点光体积 raymarch 教学 shader、#633 Single Scattering / 均匀介质单次散射教学 shader、#887 Fur Distance Field / 以程序几何为核心的三维 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

**边界与注意**

- 源码标注 CC BY-SA 3.0，并说明包含 IQ、Simon Green 等片段。
- 画面为此镜头构图调参，换相机后很多硬编码位置需要重调。
- 触手部分在当前截图不显眼，后续可用交互相机单独复查。

### #275 The sun, the sky and the clouds / 天空现象混合实验 shader

- 原站：https://www.shadertoy.com/view/tdSXzD
- 深读：[doc](../../../deep-generated/shaders/tdSXzD-The_sun_the_sky_and_the_clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 参考，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：水体与海面、星空、星云、行星与宇宙尺度、反射、折射、Fresnel 与玻璃/水/晶体、鼠标、纹理采样、反射_折射_Fresnel、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个天空现象混合实验 shader。它把大气散射、云层、太阳吸收、海面反射、星空、极光和雨滴效果放进同一套可鼠标调太阳位置的画面，用来探索一天中不同天空/云/水面光照状态。

**做法拆解**

源码开头明确说是许多 shader 的 mash up，并列出 day/night sky、weather 等感谢来源。它把多套天空技术揉在一个 Image pass 里：scatter/densities 做球形大气和云密度积分，getAtmosphericScattering 是另一套基于屏幕空间的太阳/天空吸收模型，aurora、stars 和 GetDrops 分别处理夜间极光、星空和可选雨滴。 鼠标位置控制太阳。主函数根据视线是否看向地面决定是否反射/扰动方向，从而生成水面倒影。不同功能由宏和条件组合，白天时主要看到大气散射、云层和海面反射；夜晚或鼠标位置变化时会混入星空、极光等组件。

**独特亮点**

天空 shader 可以同时保留物理积分和屏幕空间近似，根据时段混合使用。；鼠标太阳位置能让天空颜色、云亮度和水面反射快速联动。；将星空、极光、雨滴做成可选模块，便于同一框架覆盖昼夜天气。；大量来源混合时，文档化出处比代码优雅更重要。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#268 doski canady / 球形大气散射和反射云海 shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#644 Atmospheric scattering explained / MIT 许可的大气散射教学 shader

**边界与注意**

- 源码中未看到统一明确许可声明，且作者说明它是多 shader mash up。
- 代码较杂，适合做效果集合参考，不适合作为单一干净架构模板。
- 分类时应标为 sky system / atmospheric scattering mashup / weather and reflection。

### #612 Postcard / 动态云层明信片风景

- 原站：https://www.shadertoy.com/view/XdBSWd
- 深读：[doc](../../../deep-generated/shaders/XdBSWd-Postcard.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa）
- 技术标签：水体与海面、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体、高度场追踪、SDF_Raymarching、麦克风_摄像头、鼠标、纹理采样
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个动态云层明信片风景。它把 2D 云平面、噪声水面反射和 raymarched 山脉组合起来，用太阳散射与雾化调色生成日落湖景。

**做法拆解**

单 Image pass，依赖一张噪声纹理。代码实现了 IQ dynamic clouds 的 2D 云层思路，并加上 raymarched mountains 与 normal mapped water。terrain 用多层噪声和 sin 生成山脉高度，tmarch 从远处开始 march 高度场，同时记录最小高度误差用于 cheap AA。 clouds(ro, rd, wtr) 是天空主体。它先根据太阳方向做基础天空色和 sun glare，再与云层平面 y=90 相交。云密度来自 fbm(bpos.xz*cls, dist)，而 fbm 会根据距离改变采样尺度，让云不显得完全平面。函数还沿光方向采几次云密度，用 tot 近似云的遮挡/散射，再根据到太阳的距离给云边上暖色。 主函数先算水平水面交点，如果击中水面，就用 bump 通过噪声扰动法线并反射视线，再调用 clouds 得到水面反射色。之后用原始视线 march 山脉，若山体在水面前方则用高度场法线着色，并通过 rz.y/(px*rz.z) 做抗锯齿混合。最后做水边平滑、gamma、绿色衰减和暗角。

**独特亮点**

对云层平面根据距离调整 fbm 频率，可以减少“贴在平面上”的感觉。；水面只需平面交点和 normal bump，再反射天空即可得到有效湖面。；高度场 march 记录最小误差，可用于边缘 cheap AA。；山体雾化和云层暖边共同服务日落氛围。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#354 Weather / 快速海上天气 shader、#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

**边界与注意**

- 云是 2D 平面密度，不是真实体积云。
- 水面反射没有遮挡/折射，只反射扰动后的天空。
- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需遵守授权限制。

### #796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader

- 原站：https://www.shadertoy.com/view/MlB3Wt
- 深读：[doc](../../../deep-generated/shaders/MlB3Wt-hypertexture_-_trabeculum_2.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 91
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cc_by_nc_sa_component）
- 技术标签：Hash、随机、噪声与 fBM、半透明、次表面散射与有机材质、SDF_Raymarching、鼠标、fBM_多层噪声、Value_Perlin_Simplex 噪声、Voronoi_Cellular、法线_阴影_AO
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个纯程序 hypertexture 体积 shader。它用 Worley 近邻距离差构造 trabeculum 密度场，再沿视线做固定步长体积采样和 alpha 累积，得到类似骨小梁、纤维网或多孔材料的彩色体积视觉。

**做法拆解**

这是 single image pass，无外部输入。核心是密度场和前向 alpha 累积。 关键路径： - 顶部宏 NOISE = 3、VARIANT = 2 决定使用 trabeculum 体积，而不是 Perlin 或普通 Worley 版本。 - noise() / fbm() 提供基础 3D Perlin-fbm；worley() 在 3x3x3 邻域内找最近点距离。 - tweaknoise(p, step) 是密度场主函数。它先用球壳和 slab 限制采样范围，再用 Worley 距离差组合生成骨小梁状空隙结构，并随 iTime 推动纹理流动。 - shadedNormal() 可用沿光方向的密度差近似 Lambert，但当前 SHADED = 0，实际颜色按采样步序和时间做彩虹相位变化。 - mainImage() 用鼠标控制绕原点的相机，默认鼠标为空时居中；从 l = .5 起沿 ray 走 200 次，每次取 Aloc = tweaknoise(p, true)，以 transp *= 1. - Aloc 做前向透明度累积。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | - | - |

**独特亮点**

Worley 的 w.z；w.x、w.a；w.x 等距离差可以生成比普通最近点噪声更像“孔隙结构”的体积。；体积 shader 可以先用简单几何 mask 限制密度区域，避免全空间采样。；不做真实光照时，用采样步序驱动色相能快速展示体积层次。；transp 前向累积是最小可读的体积渲染骨架，适合改造成雾、细胞、云丝或医学风格材质。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例

**边界与注意**

- 固定 200 步采样成本不低，也没有自适应步长或空域跳跃。
- 当前关闭了 SHADED 和 FOG，更偏艺术可视化，不是物理体积散射。
- 授权来源混合，作为知识库可学习算法结构；直接复制到商业项目需要重新确认各片段许可。

### #42 Cloud Ten / 低空穿越云海的体积云 shader

- 原站：https://www.shadertoy.com/view/XtS3DD
- 深读：[doc](../../../deep-generated/shaders/XtS3DD-Cloud_Ten.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、Bloom、景深、运动模糊、色调映射与风格化后期、高度场追踪、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。

**做法拆解**

单 Image pass，输入噪声纹理。map 定义云层密度边界：高度项、fbm、x/z 方向正弦共同决定云海起伏。march 先找与云层的粗略交点，mapV 把负的 map 转成体积密度，marchV 在命中附近做体积积分：累积颜色和 alpha，并在沿光方向偏移处再次采样来做廉价阴影。 相机沿 path(ro.z) 前进，并可通过鼠标控制“planet/time of day”。lensFlare 用 pentagonal mask 和噪声生成镜头光斑；主函数还根据光源投影把 flare 加到最终图像。

**独特亮点**

先找云层入口再积分，可以减少无效体积步。；云阴影可以用一次光方向偏移采样近似。；相机 path 和密度 field 分开，便于做飞行穿越感。；lens flare 可以用简单多边形距离场叠加，不必后处理。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#759 Fast Atmosphere / 面向实时用途的半物理大气散射 shader、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#354 Weather / 快速海上天气 shader

**边界与注意**

- 云层是一个连续密度场，不含真实天气/水汽模拟。
- 鼠标交互在自动截图中没有覆盖。
- 强依赖噪声纹理和固定低角度构图。

### #245 textured ellipsoids / 当前截图是渐变天空中的一团柔软灰白椭球云状物

- 原站：https://www.shadertoy.com/view/XsfXW8
- 深读：[doc](../../../deep-generated/shaders/XsfXW8-textured_ellipsoids.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 教程，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：半透明、次表面散射与有机材质、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、键盘、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input keyboard 1；预览 视觉可预览

**为什么读它**

一个 Gardner textured ellipsoid/hypertexture 演示 shader。它用解析椭球相交得到交点、法线和厚度，再用视角相关轮廓透明度、内部厚度和 fbm 噪声伪造体积云团，展示如何用简单椭球假装复杂半透明体。

**做法拆解**

代码明确引用 Gardner 1985 的 textured ellipsoids 思路：先用 intersect_ellipsoid 求射线与椭球的交点、法线和穿透厚度 l。draw_obj 再取表面点 P、中点 Pm、法线 N 和视线方向，分别计算 silhouette 项 As 和 interior 项 Ai。 关键是透明度不是固定体密度，而由两个因素控制：一是 nd = -dot(N,D)，即轮廓处视线与表面法线夹角造成的 silhouette fade；二是穿透厚度和内部噪声 ni 造成的 interior opacity。二者组合后用 alpha 混合到天空背景。空格键可切换把 interior 和 silhouette 分开展示。

**独特亮点**

椭球交点的厚度 l 可直接近似体积吸收深度。；透明度在 silhouette 处按 dot(N,Eye) 衰减，能避免椭球边缘硬轮廓。；表面点和内部中点分别采噪声，可把外轮廓和内部云纹分开控制。；把 interior/silhouette 分屏展示是理解算法的好教学方式。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader、#243 attic / 阁楼体积光场景 shader、#889 Sky001 / 分形结构或迭代形体效果、#4 Protean clouds / 完全程序化的三维体积云/星云 shader

**边界与注意**

- 源码包含 IQ 噪声片段，标注 CC BY-NC-SA 3.0。
- 这是假体积，不会产生真实多重散射或复杂遮挡。
- 当前截图只展示默认合成模式，未验证键盘切换模式。

### #317 Cloudy Shapes / 程序化体积云形态实验

- 原站：https://www.shadertoy.com/view/WdXGRj
- 深读：[doc](../../../deep-generated/shaders/WdXGRj-Cloudy_Shapes.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、SDF_Raymarching、fBM_多层噪声、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个程序化体积云形态实验。它用 fbm 密度塑造球、竖向体、环和多 blob 混合体，并在体积 raymarch 中加入简化光照/阴影，让云团在蓝天中呈现可动画变形的厚度。

**做法拆解**

这是单 pass 体积 raymarch。开头实现 hash/noise/fbm，并注明 volume raycasting 参考 XT95、体积 march 参考 Shaderbits。map 把 fbm 密度和几个形状场混合：椭球、竖向体、torus，以及多个移动球体用 smin 平滑合并。stepUp 按时间在这些形状之间切换，所以云会从一种体积形态 morph 到另一种。 cloudMarch 固定走 MAX_STEPS 48，每步采样 density；命中密度后沿 light 方向再走 SHADOW_STEPS 8 估算遮光。颜色累积用 sum.a 作为剩余透射率，太阳光偏暖，来自上方的二次采样偏蓝。主函数设置绕场相机、jitter 起点、天空渐变和 sun dot。

**独特亮点**

体积云的 map 可以不是自然云场，也可以由 SDF 形状控制宏观轮廓。；jitter 起点能减少固定步长的层状纹理。；sum.a 作为剩余透射率，是前向体积累积的清晰写法。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#409 Cloudy spikeball / 云状 spikeball 体积 shader、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 画面依赖动画切换形态，静帧只展示其中一种云形。

### #651 smoke columns / 体积烟柱 raymarch shader

- 原站：https://www.shadertoy.com/view/MdjGWc
- 深读：[doc](../../../deep-generated/shaders/MdjGWc-smoke_columns.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_texture_input）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、纹理采样、Domain Warping、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

体积烟柱 raymarch shader。它用纹理噪声和 turbulence 扭曲烟柱密度场，沿视线积分半透明白灰烟雾，再用 alpha under 合成到干裂地面纹理上，是学习 domain distortion 烟雾的简洁样本。

**做法拆解**

这是 single image pass，依赖两张纹理：iChannel0 用作地面颜色纹理，iChannel1 用作噪声/查表纹理。核心流程是地面平面求交 + 烟雾密度体 raymarch + alpha under 合成。 关键路径： - MakeViewRay() 固定相机与视线，让画面俯看地面并穿过多个烟柱体积。 - Noise() / Noise2() 从 iChannel1 采样 3D 噪声近似，Turbulence2() 做多 octave 累积。 - PhaseShift2() 用低频 turbulence 扭曲 p.xz，让烟柱横向摆动、卷曲，而不是笔直上升。 - Density(p) 是烟柱核心：先用噪声控制形变，再根据高度、半径和扰动计算密度，输出可以被 raymarch 积分的 scalar field。 - March() 沿视线从上边界到地面采样烟雾，命中密度后构造白灰色 vec4(c,dens)，通过 BlendUnder() 做 front-to-back alpha 合成。 - mainImage() 先求地面交点并采样 iChannel0，再将 March() 得到的烟雾叠到地面上。 这个样本适合学习“简化体积烟”的最小工程组合：纹理噪声、domain distortion、密度函数、少量 raymarch 步进和 alpha compositing。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture…

**独特亮点**

先写清楚 Density(p)，再决定 raymarch 和合成方式；烟雾观感主要由密度场决定。；低频 turbulence 负责整体摆动，高频 noise 负责边缘破碎，两者分层更容易调。；烟雾这类半透明体积适合用 front-to-back alpha 合成，累积 alpha 接近 1 时可提前停止。；地面纹理和烟雾体积解耦，移植时可以替换地面，不影响核心烟柱算法。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#495 Above the clouds / 经典体积云海 shader、#889 Sky001 / 分形结构或迭代形体效果

**边界与注意**

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 依赖两张外部纹理，尤其噪声纹理会影响烟雾颗粒和地面观感。
- 没有真实流体速度场、阴影投射、光散射或与地形交互，属于视觉近似。

### #735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

- 原站：https://www.shadertoy.com/view/XlSSzV
- 深读：[doc](../../../deep-generated/shaders/XlSSzV-Another_Cloudy_Tunnel_2.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 90
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cloudy_tunnel_cc_by_nc_sa）
- 技术标签：纹理、Cubemap、视频与外部媒体、Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、鼠标、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个基于噪声纹理的体积云隧道样本。它适合学习“沿路径飞行的 tunnel camera”和“无明确表面的密度累积”两类技巧，尤其适合作为云雾、洞穴和高速通道的参考。

**做法拆解**

这是单 Image pass，iChannel0 是噪声纹理：_media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png。pn() 通过 2D texture lookup 模拟 3D 噪声，fpn() 做多层噪声叠加。 场景路径由 cosPath() 和 sinPath() 给出，cam() 用时间推进相机沿弯曲通道前进。getCylinder() 和 map() 把多个沿 z 方向变化的圆柱/管道距离与噪声密度混在一起，生成非稳定边界。mainImage() 中 t = iTime * 2.5 控制高速前进，默认 var = .03，鼠标按下时 y 坐标会影响步进/精度。 渲染不是命中单一表面后着色，而是在最多 200 步中检测 s < h 的密度条件，逐步累积颜色和透明度。颜色由距离、步数、时间和 fog/vignette 共同控制，因此缩略图呈现为柔散的蓝白云洞。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture _media/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | - |

**独特亮点**

2D 噪声纹理可以通过切片式采样模拟 3D noise，降低纯程序噪声成本。；相机路径和场景路径使用同一组 sin/cos 函数，可保持飞行方向与隧道弯曲一致。；云隧道不必求精确表面命中，可以用密度阈值在 march 中累积颜色。；鼠标 y 轴绑定到 precision 参数，适合交互调试云层厚度和步进成本。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#889 Sky001 / 分形结构或迭代形体效果、#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#317 Cloudy Shapes / 程序化体积云形态实验

**边界与注意**

- 视觉依赖外部噪声纹理，纹理缺失时云层细节会明显变化。
- 体积累积是经验写法，透明度和光照不遵循真实散射。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### #889 Sky001 / 分形结构或迭代形体效果

- 原站：https://www.shadertoy.com/view/XsVGz3
- 深读：[doc](../../../deep-generated/shaders/XsVGz3-Sky001_.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 90
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、相机射线与解析几何求交、解析几何求交、SDF_Raymarching、音乐 FFT、纹理采样、视频输入
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Sky001 是一个分形结构或迭代形体效果。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、procedural noise / fbm、fractal iteration / folding、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 density、fractal_noise、mainImage、noise、planeIntersect 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；procedural-noise-fbm: procedural noise / fbm；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：134 - GLSL 字节数：3489 - 主要函数名：density, fractal_noise, mainImage, noise, planeIntersect, raymarching, setCamera - bufferReads: 0 - textureSamples: 1 - loops: 1 - noiseMentions: 6 - raymarchMentions: 0 - sdfMentions: 0 - lightingMentions: 0 - derivativeMentions: 0 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr | 补写时先打开本地 GLSL 和预览结果，重点 核对…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用 hash/noise/fbm 叠加出自然纹理、形变和细节。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-XsVGz3-Sky001_/thumbnail.jpg

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 density、fractal_noise、mainImage、noise、planeIntersect、raymarching 的职责；确认 技术实现/几何生成/解析几何求交、技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #112 Magnetismic / 扭曲磁场感的体积云 shader

- 原站：https://www.shadertoy.com/view/XlB3zV
- 深读：[doc](../../../deep-generated/shaders/XlB3zV-Magnetismic.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 进阶，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：空间重复、镜像、折叠与分形距离估计、Hash、随机、噪声与 fBM、SDF_Raymarching、麦克风_摄像头、鼠标、纹理采样、色调映射、fBM_多层噪声
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个扭曲磁场感的体积云 shader。它把 3D 空间经过反演和旋转变形，再用噪声密度场采样并前向 alpha 累积，生成蓝色外层、红粉色核心和喷流状发光带。

**做法拆解**

单 Image pass 的体积渲染。map 先对空间点做反演、旋转和再次缩放，得到一个强烈变形的场坐标；再用纹理噪声构成的 fbm 计算密度 r，并用到原点的距离调节颜色和 alpha。鼠标 y 会影响场的缩放/频率，符合原描述里的“上下擦动控制 frequency”。 vmarch 从相机射线起点开始做固定步进体积累积。每步采样 map(pos)，把 alpha 乘以权重后前向合成，并在密度高处缩短步长，让细节区域采样更密。相机围绕原点旋转，最终只做轻微 gamma。它不是 SDF 表面，而是完全靠体积密度累积形成发光结构。

**独特亮点**

对空间先做反演再采样噪声，可以制造磁场/等离子体般的弯曲结构。；体积 march 中根据密度缩短步长，能把采样预算集中在亮区。；鼠标参数可以直接映射到场频率，适合做可探索的体积视觉。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#386 Chill Smoke Orb / 短小的单 pass 体积烟雾球、#770 VOLUMETRIC CLOUD / 教学价值很高的体积云实现、#707 Real time PBR Volumetric Clouds / 实时体积云学习案例

**边界与注意**

- 不是真实磁流体或天体物理模拟，结构来自空间变形和噪声。
- 依赖噪声纹理输入；脱离 Shadertoy 环境要替换 noise source。
- 单 pass 体积采样对步数敏感，低性能环境下可能丢细节。

### #164 jetstream / 圆柱壳体积云隧道 shader

- 原站：https://www.shadertoy.com/view/XlsGRs
- 深读：[doc](../../../deep-generated/shaders/XlsGRs-jetstream.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：火焰、极光、闪电、等离子与能量线、Hash、随机、噪声与 fBM、Bloom、景深、运动模糊、色调映射与风格化后期、纹理采样、Blur_Gaussian_Bokeh、fBM_多层噪声、Hash_随机、反射_折射_Fresnel
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个圆柱壳体积云隧道 shader。它把射线与多层圆柱截面相交，在每层采样 fBM 云密度并累积体积光，再叠加屏幕空间水滴扰动和随机电弧，形成向旋涡核心飞行的紫蓝色 jetstream。

**做法拆解**

单 Image pass。主体不是普通球体云，而是一个沿 z 方向延伸的圆柱/管状密度场。densityHQ 把点转成极坐标，用高质量 fBM 生成云密度，再用到半径的距离限制在特定环带上。mainImage 中相机沿 z 方向前进，射线与多层圆柱壳相交，循环采样不同半径上的密度，累积 dacc 和一个近似光照项 lacc。 drop 是屏幕空间水滴/镜头扰动：它在 uv 上用随机小圆计算高度和高光，并把 uv 偏移一点，因此画面不是纯云，还带类似镜头上的液滴。后半段还有 arc 逻辑，在随机平面上生成短暂电弧或亮纹，让 jetstream 内部偶尔有发光裂纹。

**独特亮点**

管状/喷流类体积效果可以在圆柱壳上采样密度，而不是在完整 3D 空间均匀步进。；多层半径采样能用较少步数给出厚云带的纵深。；屏幕空间 drop 可作为廉价镜头水滴或折射扰动层。；随机平面电弧适合给体积云增加瞬时能量感。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#707 Real time PBR Volumetric Clouds / 实时体积云学习案例、#689 Overcast Cloud / Overcast Cloud 可作为“高成本大气云层镜头”的综合案例、#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本

**边界与注意**

- 视觉是风格化 jetstream，不是严格流体模拟。
- 云密度、光照和相机运动都集中在单个 mainImage，参数解耦度较低。
- 本地截图只是一帧，无法体现电弧和镜头水滴的时间变化。

### #338 Cheap Cloud Flythrough / 低成本云层穿飞 shader

- 原站：https://www.shadertoy.com/view/Xsc3R4
- 深读：[doc](../../../deep-generated/shaders/Xsc3R4-Cheap_Cloud_Flythrough.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 89
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、SDF_Raymarching、纹理采样、Hash_随机、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个低成本云层穿飞 shader。它用纹理噪声与三角/正弦扰动生成近似密度场，在 64 步 raymarch 中按局部密度累积光照，并用随机化步长隐藏切片感，从而快速模拟穿过厚云的画面。

**做法拆解**

作者在注释里明确说这是为了保持合理帧率的 cheap cloud。pn 是基于纹理查找的 IQ 风格 noise；trigNoise3D 只用一层纹理噪声加两层三角/正弦扰动，map 直接返回这个噪声密度，而不是真正距离场。 主函数沿 z 轴推进相机，用简单旋转让视角慢慢滚动。raymarch 循环最多 64 步，d = map(sp) 后并不寻找实体表面，而是在距离小于阈值 h 时按 (h-d) 积累局部密度。它用前向点光、伪 normal、diff/spec 和 atten 给每层云片加光，td 超过 1 或距离过远时退出。为隐藏离散 slice，还给 ray 方向和步长加了微小随机扰动。

**独特亮点**

云不一定要用真实 SDF；密度阈值和加权累积就能产生可用的穿飞效果。；给 ray 方向/步长加微小随机扰动，可以减少噪声 slice 的规则条纹。；廉价云层的关键是尽量简单的 map，把成本留给步进和合成。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#1000 Nox / 单 pass 短代码月夜云雾 shader、#3 Clouds / 基于 fbm 密度场的体积云 raymarcher、#796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader

**边界与注意**

- 物理正确性很低，作者也明确说 cloud physics 基本不存在。
- 依赖一张噪声纹理；未见明确授权条款，先作为个人理解和技术索引资料保留。

### #887 Fur Distance Field / 以程序几何为核心的三维 shader

- 原站：https://www.shadertoy.com/view/XsfSR8
- 深读：[doc](../../../deep-generated/shaders/XsfSR8-Fur_Distance_Field.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 89
- 整理质量：结构化草稿，待补截图和源码关键路径（structured_draft_from_generated_card）
- 技术标签：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、SDF_Raymarching、音乐 FFT、纹理采样、视频输入、分形_空间折叠
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

Fur Distance Field 是一个以程序几何为核心的三维 shader。代码结构属于 single image pass，主要技术线索包括 raymarching / sphere tracing、SDF / distance field、fractal iteration / folding、volumetric rendering。它还会采样 texture 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。 阅读时先定位 cartesianToSpherical、furDensity、furNormal、furShade、gradient 这些函数，再回到画面判断它们分别负责几何、材质、状态还是后处理。

**做法拆解**

代码结构初判为 single image pass，复杂度为 medium。 主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；fractal-iteration: fractal iteration / folding；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；texture-sampling: texture / media sampling。 - GLSL 行数：195 - GLSL 字节数：4799 - 主要函数名：cartesianToSpherical, furDensity, furNormal, furShade, gradient, mainImage, map, ray_dir, ray_marching, rotX, rotY, shading - bufferReads: 0 - textureSamples: 1 - loops: 2 - noiseMentions: 0 - raymarchMentions: 0 - sdfMentions: 2 - lightingMentions: 4 - derivativeMentions: 2 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png…

**独特亮点**

用距离场或 raymarching 把几何体直接写在片元着色器里。；用密度场积分塑造云、雾、烟或体积光。；把外部纹理/音频/视频等输入当作可替换资源层。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果、#243 attic / 阁楼体积光场景 shader

**边界与注意**

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000122-XsfSR8-Fur_Distance_Field/thumbnail.png

**补写重点**

补写时先打开本地 GLSL 和预览结果，重点 核对 cartesianToSpherical、furDensity、furNormal、furShade、gradient、mainImage 的职责；确认 技术实现/几何生成/SDF_Raymarching、技术实现/音视频与输入/音乐 FFT、技术实现/音视频与输入/纹理采样 是否真的构成画面主体；结合本地预览能力“完整可预览”补截图判断。

### #284 [SH17A] Tiny Clouds / 极短体积云 shader

- 原站：https://www.shadertoy.com/view/lsBfDz
- 深读：[doc](../../../deep-generated/shaders/lsBfDz-_SH17A_Tiny_Clouds.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 案例，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM、音乐 FFT、纹理采样、fBM_多层噪声、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染
- Pass/Input：pass image 1；input musicstream 1，texture 1；预览 媒体缺失

**为什么读它**

一个极短体积云 shader。它用宏反复采样同一噪声纹理的不同尺度，在约 200 次步进中估计云密度，并把负密度区域累积成柔和白色云海。

**做法拆解**

这是对 IQ 经典 clouds shader 的 280 字符级再解释。代码只有一个宏 T 和一个极短 mainImage。T 从 noise texture 中采样，并在每次调用时把尺度 s 翻倍；主循环最多约 200 步，用 p=.05*t*d 得到当前采样点，p.xz+=iTime 推动云层漂移，f=p.w+1.-T-T-T-T 相当于用多层噪声估计密度。 当 f<0 时，代码把颜色按 f 累加到输出，形成白云体积；否则跳过。短代码里把 sky color、ray direction、噪声 fBm、march 和颜色累积压在几行中完成。

**独特亮点**

宏副作用如 s+=s 可以在短代码里隐藏 fBm octave 递增。；体积云不一定需要复杂光照，正确的密度阈值和天空底色已能成立。；p.xz += iTime 是最便宜的云层平移动画。；这类短代码适合学习思路，不适合直接做可维护工程模板。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#1000 Nox / 单 pass 短代码月夜云雾 shader、#386 Chill Smoke Orb / 短小的单 pass 体积烟雾球、#912 Volumetric cloud / 球形包围体内的体积云 raymarch shader、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 源码中未看到明确许可声明。
- 它是 IQ clouds 的短代码再解释，需保留来源语境。
- 视觉很依赖 noise texture，且缺少完整光照/阴影模型。

### #409 Cloudy spikeball / 云状 spikeball 体积 shader

- 原站：https://www.shadertoy.com/view/MljXDw
- 深读：[doc](../../../deep-generated/shaders/MljXDw-Cloudy_spikeball.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、SDF 基元、布尔组合与 Raymarching、SDF_Raymarching、纹理采样、Value_Perlin_Simplex 噪声、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个云状 spikeball 体积 shader。它用球形 spike 密度作为主体，再叠加多尺度噪声形成絮状边缘，沿视线积分密度后得到白色半透明云球。

**做法拆解**

单 Image pass，输入一张纹理。pn 实现噪声，fpn 把多个尺度的噪声叠加；spikeball 给出带尖刺/扰动的球形基底，f 把 spikeball 与高频噪声合成最终密度函数。 mainImage 沿射线做 64 步左右的体积积分。每步计算局部密度 ld 和权重，累积颜色与总密度 td，再根据最小步长前进。它更接近 “volume marching of density field” 而不是 sphere tracing。

**独特亮点**

体积物体可从简单球形密度出发，再加噪声扰动边界。；ld/td 分离便于控制局部密度和累计透明度。；对云团类效果，黑底灰白调色能先验证密度场，再替换复杂光照。；固定 64 步体积积分是质量和性能之间的直观折中。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#317 Cloudy Shapes / 程序化体积云形态实验、#495 Above the clouds / 经典体积云海 shader、#796 hypertexture - trabeculum 2 / 纯程序 hypertexture 体积 shader

**边界与注意**

- 光照很简化，缺少真实多重散射和自阴影层次。
- 依赖纹理/噪声参数，边缘形状可控性有限。
- 当前截图更像 cloudy ball，spike 特征不算强，需要动态或参数复查。

### #943 smoke rings / 2D 程序烟环

- 原站：https://www.shadertoy.com/view/4dVXDt
- 深读：[doc](../../../deep-generated/shaders/4dVXDt-smoke_rings.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：2 / 核心，优先级 88
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_smoke_ring_texture_noise）
- 技术标签：2D 形状函数、mask 与抗锯齿、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体、纹理采样、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、依赖外部媒体
- Pass/Input：pass image 1；input texture 1；预览 完整可预览

**为什么读它**

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

**做法拆解**

这是单 Image pass，但依赖一张噪声纹理。waves() 用两组 dot/sin/cos 生成周期扰动。ringMultiplier() 从 iChannel0 取两处噪声样本，把噪声通道映射到波形频率、相位和扭曲方向，再把当前坐标沿归一化扰动方向偏移，最后用 smoothstep() 和 pow(abs(length(...) - radius), falloffPower) 得到一个软环。 mainImage() 从屏幕中心构造等比 uv，白色作为初始背景。循环 RING_COUNT=30 次，每一层用不同 ringsFraction 调整扭曲强度、噪声相位和 tint，在乘法累积中把白底逐渐压出绿色、深色的烟环纹理。baseXOffset 随时间轻微摆动，使烟环缓慢呼吸。 Pass 结构如下： | Pass | Type | File | Inputs | Outputs | |---|---|---|---|---| | Image | image | image.glsl | 0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png | 0:4dfGRr |

**独特亮点**

多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。；噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。；乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。；falloffPower < 1 可以让环边缘更宽、更像扩散介质。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#495 Above the clouds / 经典体积云海 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#889 Sky001 / 分形结构或迭代形体效果、#651 smoke columns / 体积烟柱 raymarch shader

**边界与注意**

- 没有 feedback 或速度场，烟圈不会真实扩散。
- 依赖外部噪声纹理；换纹理会明显改变边缘形态。
- 颜色和构图固定，默认只能生成单个居中的烟环。

### #74 Xyptonjtroz / 外星尘雾地表场景

- 原站：https://www.shadertoy.com/view/4ts3z2
- 深读：[doc](../../../deep-generated/shaders/4ts3z2-Xyptonjtroz.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：4 / 案例，优先级 87
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：大型场景组织、材质 ID、模块化与镜头、Hash、随机、噪声与 fBM、SDF_Raymarching、Sound Pass 合成声音、Bloom_Glow、Hash_随机、Value_Perlin_Simplex 噪声、反射_折射_Fresnel
- Pass/Input：pass image 1，sound 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个外星尘雾地表场景。它用 SDF 组合地面、随机球体和弯曲藤蔓，用短步数 raymarch 命中几何，再用 7 层三角噪声体积尘雾按几何深度融合，做出低成本但可信的晨雾/风暴气氛。

**做法拆解**

Image pass 是 raymarch 几何 + 7 层体积雾。map 把基础地面高度、随机球体和两组 vine 管状结构用 smooth min 组合起来。march 做普通距离场推进。 更有特色的是 fog：它只采样 7 次 fogmap，使用 triangle noise 生成贴地尘雾，并根据当前射线距离和几何命中距离 mt 平滑混合，避免雾层穿过实体时出现硬接缝。表面还用 bnoise 做程序 bump，用 curv * fresnel 生成边缘 glow。Sound pass 由 Dave Hoskins 的噪声合成音组成。

**独特亮点**

体积尘不必高采样，按几何命中距离渐入可减少穿帮。；triangle noise 适合做快速烟尘/雾层。；曲率和菲涅尔可以给 SDF 表面补发光边缘。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#284 [SH17A] Tiny Clouds / 极短体积云 shader、#812 Volumetric Overcast Clouds / 仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 颜色和构图很依赖固定相机路径。
- 物体语义抽象，不适合当“明确生物/植物”样本。
- 源码为 CC BY-NC-SA，本地分析可以，后续公开复用要过滤。

### #87 Volumetric lighting / 体积数据光照实验

- 原站：https://www.shadertoy.com/view/tdjBR1
- 深读：[doc](../../../deep-generated/shaders/tdjBR1-Volumetric_lighting.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：5 / 进阶，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_cubemap_volume_lighting）
- 技术标签：纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试、曲线_线段距离、体素_网格遍历、Cubemap、键盘、鼠标、纹理采样
- Pass/Input：pass common 1，cubemap 1，image 1；input cubemap 2，texture 2，keyboard 1；预览 视觉可预览

**为什么读它**

一个体积数据光照实验。它把 cubemap 当作 3D 体素存储：Page 1 写入程序化烟雾密度，Page 2 为每个 voxel 预计算沿光源方向的透射光，最终 Image 从相机方向穿过体积盒，读取 density 和 light amount 做前向 alpha 合成。它适合学习 Shadertoy 中如何模拟 volume texture、如何把体积光照拆成预计算 pass，以及为什么体积渲染需要 debug 通道。

**做法拆解**

这个 shader 的重点是把体积数据和光照预计算到 cubemap。Common 定义体素坐标转换、体积盒、噪声、前向 alpha 合成和 fDensity。体积空间是 [-1,1]^3，离散为 BOX_N=128 的 voxel 坐标 lmn。vcubeFromLMN(page,lmn) 和 lmnFromVCube 把三维 voxel 地址映射到 1024x1024 cubemap face：一个 page 占两个 cube face，每个 face 排列 8x8 个 128x128 slice，因此 cubemap 被当成了结构化 3D volume storage，而不是环境贴图。 fDensity 用随机纹理驱动 3D fbm。它先计算一个较低频的 d2 作为主密度噪声的扭曲场，再用 d1 生成主密度，并根据离体积中心的水平距离提高幂次，让边缘密度更空、中心团块更突出。最后通过几段 smoothstep 调曲线，把连续噪声变成可见烟雾密度。 Cube A 分两页写入。Page 1 存当前帧 density；Page 2 对每个 voxel 从该点朝 LIGHT_POS 方向 march，沿途读取 Page 1 的密度并累计透射率 lightAmount。这等价于为每个 voxel 预计算“从光源到这里还剩多少光”。Image pass 不再每个相机采样点都重新向光源二次 march，而是直接读取 Page 2 的 (density, lightAmount)，再沿相机 ray 做前向体积合成。 Image pass 还有两个细节。第一，getDataInterp 对八个相邻 voxel 做三线性插值，避…

**独特亮点**

Shadertoy 中可以用 cubemap 分页模拟 3D volume 数据。；把光照穿透预计算到体素里，能把最终相机 pass 简化。；三线性插值是体素数据可视化的关键，否则 128^3 volume 很容易显块。；boxClip 先求 ray 与体积盒的进入/离开距离，可以避免在空空间浪费步数。；键盘切换 debug 通道对理解体积管线很有用，适合前端做教学按钮。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#807 Equi-Angular Sampling / 参与介质重要性采样教学 shader、#735 Another Cloudy Tunnel 2 / 基于噪声纹理的体积云隧道样本、#532 STARRY NIGHT / 月光星空体积云 shader、#612 Postcard / 动态云层明信片风景

**边界与注意**

- 本地默认截图过暗，需要后续针对初始化帧数和调试键位复核。
- 这更像技术实验，不是完整美术场景；它展示体积光照管线，而不是最终云景美术。
- 依赖 cubemap 状态，批量渲染时容易受 settle time 影响。

### #386 Chill Smoke Orb / 短小的单 pass 体积烟雾球

- 原站：https://www.shadertoy.com/view/tflBDM
- 深读：[doc](../../../deep-generated/shaders/tflBDM-Chill_Smoke_Orb.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：2 / 案例，优先级 86
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：Hash、随机、噪声与 fBM、性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、Domain Warping、Value_Perlin_Simplex 噪声、体积渲染、可完整预览、反馈 Buffer
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个短小的单 pass 体积烟雾球。它用球状密度场约束主体，再在 raymarch 步内叠加多倍频旋转噪声，最终靠灰度累积和距离衰减形成柔软发光的烟雾 orb。

**做法拆解**

单 Image pass，代码只有 56 行。核心函数 orb(vec3 p) 给出一个球状基底，mainImage 中用 128 步前向 march 积累亮度。每一步把 p = vec3(u*d, d+t) 视作沿视线推进的位置，然后在内部噪声循环里反复旋转 p.xy 并按倍频累加扰动。 代码没有外部纹理，也没有真正的 buffer feedback。自动报告把它归到 temporal feedback，实际更像“时间作为 z 偏移和旋转相位”的单帧动画：iTime 推动采样坐标和旋转角，烟的连续性来自程序噪声场随时间平移。

**独特亮点**

用球形距离/密度作为体积效果的主体边界。；在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。；对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 orb + march + noise warp 三段结构。；灰度烟雾适合作为调色模板：先把密度结构做稳，再单独替换色阶和背景。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#1000 Nox / 单 pass 短代码月夜云雾 shader、#284 [SH17A] Tiny Clouds / 极短体积云 shader、#130 STELLAR CLOUDS / 这是一个高质量体积星云 raymarch 案例、#495 Above the clouds / 经典体积云海 shader

**边界与注意**

- 没有物理流体状态，无法表达守恒、涡量或碰撞。
- 128 步 march 对移动端偏贵，短代码牺牲了可调参数和提前退出控制。
- 视觉主要靠屏幕中心构图，换镜头时需要重新平衡密度和曝光。

### #62 Ether / 极简体积距离场练习

- 原站：https://www.shadertoy.com/view/MsjSW3
- 深读：[doc](../../../deep-generated/shaders/MsjSW3-Ether.md)
- 学习位置：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分
- 难度与角色：3 / 案例，优先级 84
- 整理质量：已深读，可直接学习（reviewed_visual_and_code）
- 技术标签：性能、压缩表达、Code Golf 与 Demoscene 技巧、SDF_Raymarching、法线_阴影_AO、体积渲染、可完整预览
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简体积距离场练习。它用旋转的三维正弦场生成软质隐式形体，再用少量 raymarch 步数沿视线累积梯度亮度，做出像以太、等离子或透明能量块一样的蓝紫发光效果。

**做法拆解**

单 Image pass，27 行。map(vec3 p) 先对空间做两个平面旋转，再把点位、时间和嵌套 sin 组合成一个距离近似。它不是严格 SDF，更像可被步进采样的密度函数。 mainImage 只走 6 次循环。每一步沿视线推进 d，调用 map 得到 rz，再用 rz - map(p + .1) 估算局部变化，把变化值转成青紫色光。颜色用 cl = cl*l + smoothstep(...) 累积，所以越靠近隐式体边缘越亮。

**独特亮点**

非严格 SDF 也可以用于短步数体积视觉，只要把距离/密度解释为亮度。；用 map(p)；map(p + offset) 可以快速得到边缘高光。；极少循环配合高对比调色，适合实时背景或小型特效。

**学习动作**

- 实现 slab 云层
- 给云加一次光照采样
- 对比固定步长和自适应步长

**对照阅读**

#1000 Nox / 单 pass 短代码月夜云雾 shader、#4 Protean clouds / 完全程序化的三维体积云/星云 shader、#284 [SH17A] Tiny Clouds / 极短体积云 shader、#386 Chill Smoke Orb / 短小的单 pass 体积烟雾球

**边界与注意**

- 几何不可控，形状主要由公式偶然生成。
- 步数很少，局部细节会闪烁或过糊。
- 源码许可证为 CC BY-NC-SA，本地理解没有问题，后续公开复用要单独过滤。
