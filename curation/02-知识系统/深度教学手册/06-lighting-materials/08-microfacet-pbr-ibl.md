# 6.8 GGX 微表面、PBR 与环境光照

[返回教学手册目录](../说明.md)

所属阶段：06 光照、材质与透明介质

理解 D/G/F、roughness、metallic、能量守恒和 IBL。

## 学习定位

### 要掌握的概念

- GGX 微表面、PBR 与环境光照
- 理解 D/G/F、roughness、metallic、能量守恒和 IBL。

### 练习目标

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先固定几何，只观察材质或屏幕处理函数，分别比较 normal、visibility、Fresnel、BRDF、采样核和颜色变换的贡献。

### BRDF 与面积光分层读法

PBR 章节里要区分三类问题：材质响应、光源采样和完整路径积分。

| 层级 | 代表案例 | 学习重点 |
|---|---|---|
| 公式课件 | #36 Physically Based Shading | D/G/F、roughness、metallic、diffuse/specular 能量分配和交互式参数解释。 |
| IBL 管线 | #745 PBR + IBL、#313 Image Based PBR Material | irradiance、prefiltered env、BRDF LUT 和 cubemap 预积分；重点是环境光如何变成材质输入。 |
| 直接光与 MIS | #794 Direct Light using MIS、#714 Veach 1997 Fig 9.4、Path tracing cornellbox with MIS、#608 Path Tracer MIS (progressive) | BRDF sampling、light sampling、PDF 和 MIS 权重；Direct Light/Veach 负责三栏估计器对照，Cornell MIS 负责把 NEE 与 BRDF hit-light 权重放进 path tracer bounce，Progressive MIS 负责状态像素、纹理 GGX 和运行平均。 |
| 面积光近似 | #972 Area lights | 不完整路径追踪也能演示面积光高光：球灯/管灯在光源形体上找接近反射方向的点，并把光源角半径折算进有效 roughness。 |
| Disney/path tracing | #997 Path Tracing (Disney BRDF)、#656 Path Tracing (Disney BSDF) | BRDF 先讲 diffuse/specular lobe、GGX VNDF、`brdf.rgb/brdf.a` throughput、Buffer A raw frame 和 Buffer B running average；BSDF 再加入 `specTrans/ior/absorption`、State、specular refraction、Beer absorption、cubemap 和 first-depth reprojection 接口。 |

#972 Area lights 应放在点光源与完整 path tracing 之间。它的价值是解释“光源有尺寸后，高光形状为什么变宽、为什么不再只指向光源中心”，而不是宣称它已经解决完整面积光积分。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 已深读，已有二次复查记录（reviewed_visual_and_code_pbr_courseware） | 一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、di… | [doc](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md) |
| #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | 已深读，已有二次复查记录（reviewed_visual_and_code_mit） | PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计… | [doc](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md) |
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar t… | [doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |
| #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel… | [doc](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md) |
| #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis… | [doc](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md) |
| #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap … | [doc](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md) |
| #442 Single Scattering / 均匀介质单次散射教学 shader | 已深读，已有二次复查记录（reviewed_visual_and_code） | Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本… | [doc](../../../01-深读源文档/逐篇分析/ltj3zW-Single_Scattering.md) |
| #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 已深读，已有二次复查记录（reviewed_visual_and_code_blobby_sdf_reflections） | 一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反… | [doc](../../../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md) |

### 横向比较顺序

- SDF 表面查询与光线步进：6 个。先读 #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 微表面 PBR 与环境光照：5 个。先读 #310 Area lights / raymarched 场景中的面积光和 glossy refl...、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。
- 密度场采样与体积积分：1 个。先读 #442 Single Scattering / 均匀介质单次散射教学 shader，比较 BRDF lobe、PDF、直接光/环境光、roughness 映射、累积采样和噪声控制。

### 下一批二次审计重点

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf） | Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar t… | [doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md) |

本章学习目标：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

## 本章技术分布

- Shader 数量：12
- 难度范围：3-5
- 角色结构：参考 5，核心 2，教程 2，进阶 2，封顶 1
- 预览能力：完整可预览 11，视觉可预览 1
- 整理质量：初次深读 12，二次复查 9，二次审计候选 10

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| 光学界面、折射、Fresnel 与全反射 | 6 |
| 镜面反射、环境贴图与二次射线 | 4 |
| Diffuse、Specular、Rim 与经验补光 | 4 |
| 材质载荷、对象装配与复杂 Map 查询 | 3 |
| 距离场重复、格元实例化与局部坐标 | 3 |
| 厚度、背光与次表面散射近似 | 2 |
| 景深、CoC、Bokeh 与镜头采样 | 2 |
| 预计算缓存、昂贵查询复用与加速层 | 2 |
| Shader GUI、编辑器与可视化工具 | 2 |
| 包围代理、分层查询与混合加速 | 1 |
| 曝光、Tone Mapping、Gamma 与调色 | 1 |
| 鼠标、键盘与交互状态 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### SDF 表面查询与光线步进（6）

合并读法：这一组要把 `map`、march loop、法线估计和材质 ID 放在一起读，重点比较几何复杂度如何被距离函数组织起来。 共享技术主要是 镜面反射、环境贴图与二次射线、材质载荷、对象装配与复杂 Map 查询、光学界面、折射、Fresnel 与全反射。 本章目标仍然是：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验 | 4 | 核心 | Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长… |
| #391 Bubble Buckey Balls / 重复 buckyball SDF 场景 | 4 | 核心 | 对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组… |
| #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader | 5 | 参考 | 对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 c… |
| #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本 | 5 | 参考 | 先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell b… |
| #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验 | 5 | 参考 | 没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；rough… |
| #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader | 5 | 封顶 | 复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无… |

### 微表面 PBR 与环境光照（5）

合并读法：这一组先分清材质公式和采样策略。读 D/G/F、roughness、PDF、直接光/环境光，再看多帧累积如何降低噪声。 共享技术主要是 Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、曝光、Tone Mapping、Gamma 与调色。 本章目标仍然是：理解 D/G/F、roughness、metallic、能量守恒和 IBL。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #310 Area lights / raymarched 场景中的面积光和 glossy refl... | 3 | 教程 | 面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，… |
| #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例 | 4 | 参考 | 复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map… |
| #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer | 4 | 进阶 | 材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、n… |
| #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件 | 3 | 教程 | 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V… |
| #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas... | 5 | 参考 | 把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics … |

## 案例详解

### #156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

- 原站：https://www.shadertoy.com/view/4sSfzK
- 深读：[doc](../../../01-深读源文档/逐篇分析/4sSfzK-_SH17C_Physically_Based_Shading.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：3 / 教程，优先级 100
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_pbr_courseware）
- 技术标签：鼠标、键盘与交互状态、Diffuse、Specular、Rim 与经验补光、光学界面、折射、Fresnel 与全反射、Shader GUI、编辑器与可视化工具
- Pass/Input：pass buffer 1，image 1；input buffer 2，cubemap 2，keyboard 1，texture 1；预览 视觉可预览

**为什么读它**

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间；Buffer A 与 Image 各自执行
    屏幕尺寸：二维尺寸，单位=像素
    当前帧编号：标量，首帧为0
    鼠标：二维位置与按键状态，屏幕输入
    Buffer A上一帧：二维采样器；仅(0,0)、(1,0)保存七个交互状态量
    Buffer A当前帧：状态纹理，由Buffer A写出并被同帧Image读取
    通道1键盘纹理：Buffer A输入，源码未读取
    通道1/2：Image只读立方体采样器，分别为模糊与清晰环境
    通道3：Image只读二维字体纹理
输出
    Buffer A输出：当前帧状态纹理，仅左下8x8区域有效
    Image输出：RGBA教学页面，近似显示空间，Alpha=1
核心数据
    交互状态：跨帧状态，含菜单、金属标记、粗糙度、基色编号、焦点与物体旋转
    相机射线：记录，含世界空间固定起点与单位方向
    命中记录：记录，含近似沿射线距离；预算耗尽没有独立失败状态
    教学材质：记录，含线性RGB漫反射色/镜面基色与粗糙度
    BRDF分项：记录，含漫反射、镜面、D、F、G及环境近似，线性RGB或标量
    课件图层：RGBA瞬时Pass产物，由二维图元和字体纹理生成

Pass/模块依赖
    Common代码 -> Buffer A与Image共享状态结构和辅助函数，不产生纹理
    Buffer A上一帧 -> Buffer A当前帧：读取两个状态texel，更新后写回
    Buffer A当前帧 + 两张cubemap + 字体纹理 -> Image：同帧读取状态，渲染场景并覆盖UI

引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流

函数 f更新并写回交互状态(像素坐标: 二维位置<像素空间>, Buffer A上一帧, 鼠标, 当前帧编号) -> Buffer A当前帧像素: RGBA状态
    如果 像素坐标 位于 8x8 状态区之外: 丢弃
    上一帧状态 = f读取上一帧缓冲区A的像素(0,0)与(1,0)
    [1] 当前状态 = f按鼠标按下位置更新(菜单, 金属标记, 粗糙度, 基色编号, 焦点, 物体旋转)
    如果 当前帧编号 < 1: 当前状态 = f清零状态()
    返回只在像素(0,0)与(1,0)编码当前状态的RGBA，其余8x8内像素为0

函数 f追踪教学物体(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 物体旋转: 矩阵) -> 命中记录
    [2] 最多查询组合距离场50次，以距离<0.001或行程>5停止
    返回 min(行程,5)；若预算耗尽且行程<=5，仍可能被Image当作命中

函数 f构造二值金属教学材质(交互状态) -> 教学材质
    [3] 基色 = 调色板颜色^2.2；感知粗糙度 = 状态滑块值
    金属时漫反射色=0且镜面基色=基色；介质时漫反射色=基色且镜面基色=0.02
    返回教学材质

函数 f计算直接光分项(教学材质, 法线: 单位方向<世界空间>, 视向: 单位方向<世界空间>) -> BRDF分项
    [4] 计算Lambert形漫反射、GGX分布D、joint Smith可见性V与Schlick Fresnel F
    返回直接漫反射、直接镜面及D/F/V调试量；不生成采样方向、PDF或路径通量

函数 f计算手工环境光(教学材质, 法线: 单位方向<世界空间>, 反射方向: 单位方向<世界空间>, 通道1, 通道2) -> (环境漫反射: 线性RGB, 环境镜面: 线性RGB)
    [5] 环境漫反射 = 二阶球谐辐照度(法线) * 漫反射色
    环境镜面源 = 在同一反射方向混合清晰cubemap、模糊cubemap与球谐结果
    环境镜面 = 环境镜面源 * f解析近似环境BRDF(镜面基色, 粗糙度, 法线视线夹角)
    返回环境漫反射与环境镜面

顶层流程
    Buffer A：f更新并写回交互状态(当前像素, Buffer A上一帧, 鼠标, 当前帧编号)
    Image：
        交互状态 = 从Buffer A当前帧的(0,0)、(1,0)读取七个状态量
        屏幕坐标 = 把当前像素转换为保持宽高比的中心坐标
        相机射线 = f从固定相机生成世界空间射线(屏幕坐标)
        命中记录 = f追踪教学物体(相机射线.起点, 相机射线.方向, 交互状态.物体旋转)
        如果命中记录.沿射线距离 < 5:
            命中点 = 相机射线.起点 + 命中记录.沿射线距离 * 相机射线.方向
            法线 = f用六次场查询估计中心差分法线(命中点)
            环境遮蔽 = f沿法线采样六点环境遮蔽(命中点, 法线)
            教学材质 = f构造二值金属教学材质(交互状态)
            直接分项 = f计算直接光分项(教学材质, 法线, -相机射线.方向)
            环境漫反射, 环境镜面 = f计算手工环境光(教学材质, 法线, reflect(相机射线.方向, 法线), 通道1, 通道2)
            漫反射, 镜面 = 用环境遮蔽调制直接项与环境项之和
            [6] 场景颜色 = 按当前菜单选择漫反射、镜面、D、环境BRDF近似F、还原G或漫反射+镜面
            场景颜色 = (场景颜色 * 0.4)^(1/2.2)
        否则: 场景颜色 = f绘制背景与解析地面暗影(相机射线)
        课件图层 = f用二维图元与通道3字体纹理绘制示意图文字菜单和滑块(屏幕坐标, 交互状态)
        Image输出 = f以显示侧颜色覆盖合成场景与课件图层(场景颜色, 课件图层)
```

#### 逻辑梳理

一句话心智模型：Buffer A 用两个 texel 记住教学控件，Image 再用这些状态驱动一个 SDF 物体的 BRDF 分项，并把所选分项与课件 UI 同屏展示。

1. 用两个 texel 延续交互状态。 Buffer A 先从自身上一帧的 (0,0)、(1,0) 读出七个状态量，鼠标命中区再更新菜单、金属开关、粗糙度、颜色、焦点和旋转。当前状态只写回这两个 texel，8x8 区外 discard；首帧末尾强制清零，默认值依赖后续交互分支，绑定的键盘纹理没有被读取。
2. 把当前帧状态送入场景。 Image 在同一帧读取 Buffer A 当前输出，像素变成保持纵横比的中心坐标并由固定相机发出世界空间射线。状态中的物体旋转只变换 SDF 查询坐标，产出的射线与旋转矩阵交给追踪器，保证 UI 操作立即反馈到物体朝向。
3. 追踪教学物体并恢复几何。 追踪器对圆盘、圆柱、盒和球的组合距离场最多查询 50 次，以 0.001 或 5 单位停止。有效命中再用六次场查询求法线、六点求 AO；预算耗尽但行程未超 5 时仍可能误报命中，未命中则转去背景与解析地面暗影。
4. 按二值金属开关分流材质。 命中点已有法线和状态，本步将调色板基色近似转到线性空间，并把滑块粗糙度平方后用于微表面项。金属分支没有漫反射且以基色作镜面F0，介质保留基色漫反射并固定F0为0.02，产出教学材质供直接光和环境光共享；它不是连续 metallic 工作流。
5. 计算确定性的直接与环境分项。 教学材质进入 Lambert 形漫反射、GGX分布、joint Smith可见性和Schlick Fresnel，输出直接光及D/F/V调试值。环境漫反射来自二阶球谐，镜面则在同一反射方向混合两张cubemap和球谐结果后乘解析BRDF近似；这里没有随机方向、PDF、bounce、运行时预过滤或统一线性色彩管理。
6. 用菜单选择解释视图并覆盖UI。 所有分项齐备后，菜单可显示漫反射、镜面、D、环境BRDF近似结果或还原的G，也可显示完整合成；其中F菜单并非上方直接光Fresnel。场景先做幂律显示转换，字体纹理和二维图元随后在显示侧覆盖文字、箭头与控件，形成可操作课件；源码还计算了未使用的旋转矩阵 rot。

#### 关键算法

1. 两个 texel 构成帧间交互状态。 LoadState() 从 Buffer A 的上一帧读取 (menuId, metal, roughness, baseColor) 与 (focus, focusObjRot, objRot)；SaveState() 只在 (0,0) 和 (1,0) 写回，其余状态区像素为零，区外直接 discard。鼠标坐标先归一化，再映射到约 [-100,100] 的界面坐标，不同矩形命中区决定焦点。首帧末尾强制清零，因此默认值实际依赖随后帧的交互分支，而不是显式初始化结构体。Image 每像素固定做 2 次状态 texelFetch；Buffer A 每个有效状态像素也做 2 次历史读取。

2. 50 步 SDF 展示物体。 本例接入《SDF 光线步进与几何缓冲》，但没有输出独立几何缓冲，而是在 Image 内立即着色。Scene() 把圆盘、圆柱、盒和球做并、差组合；CastRay() 在 h<0.001 或 t>5 时停止，预算为 50 次场查询。若 50 步耗尽但 t<=5，函数仍返回正距离并被当作命中，这是实现边界。真实命中路径的完整上界是 50 + 6 次法线场查询 + 6 次 AO 查询，即每像素最多 62 次 Scene()；法线函数名虽可理解为中心差分，但源码确实是正负三轴共 6 次。

3. 金属度和粗糙度只控制一套教学材质。 baseColor=pow(BASE_COLORS[id],2.2) 先把调色板近似转入线性空间。金属时 diffuseColor=0、specularColor=baseColor；介质时两者分别为 baseColor 与 0.02。这不是连续 metallic 工作流，而是 metal 的二值切换。感知粗糙度 s.roughness 先平方成 roughnessE，再以 max(0.01, roughnessE) 避免直接光分布项在零粗糙度处奇异。

4. 源码实际实现的是直接光微表面分项，不是采样型 BSDF。 本例接入实时微表面直接光的 D/F/V 分项与金属度分流。DistributionTerm() 是 GGX/Trowbridge-Reitz 形状，VisibilityTerm() 把 Smith 双向遮蔽与分母合进 joint visibility，FresnelTerm() 使用 Schlick 五次幂。镜面项最终写成 lightColor * F * D * V * PI * NdotL；漫反射则是 diffuseColor * lightColor * NdotL，没有显式 1/PI。代码不生成随机方向，没有 PDF、throughput、bounce 或 MIS，因而这里的 D/F/V 只是确定性局部着色分项，不能按路径追踪 BSDF 理解。

5. 环境光是手工打包的 IBL 近似。 漫反射用固定 St. Peter 球谐九系数在法线方向求二阶辐照度。镜面在同一反射方向各采样 iChannel2、iChannel1 一次，再按粗糙度从清晰 cubemap 混到模糊 cubemap，继续混向 SHIrradiance(refl)；EnvBRDFApprox() 用解析拟合替代 BRDF LUT。它没有按 roughness 选择 cubemap mip，也没有运行时预过滤。命中像素因此固定读取 2 次 cubemap；字体层的 InfoText()、MenuText() 各调用一次 TextSDF()，最多再读 2 次 iChannel3 字体纹理。

6. 菜单既是解释层也是 BRDF 调试开关。 MENU_DIFFUSE、MENU_SPECULAR 直接选择两项总贡献；MENU_DISTR 输出 D；MENU_FRESNEL 实际输出的是 EnvBRDFApprox 结果而不是上方直接光 lightF；MENU_GEOMETRY 用 lightV * 4NoVNoL 近似还原几何项。源码还构造了随时间旋转的矩阵 rot，却从未使用，是死代码。最后 pow(color*0.4,1/2.2) 才进入显示空间，UI 颜色则在显示侧直接覆盖，所以这不是统一线性色彩管理的完整渲染管线。

#### 难点效果怎样形成

- 材质可信度来自“二值金属分流 + 粗糙度平方 + 直接光 D/F/V + 球谐漫反射 + 粗糙环境镜面 + AO”共同作用。只保留直接光时，物体轮廓和主高光仍在，但背光面失去环境颜色；只保留 IBL 时，材质仍可读，却失去明确的主光方向。
- 粗糙镜面不是动态卷积结果，而是两张预制 cubemap 和低频球谐之间的分段混合。删除第二张 cubemap 采样并固定使用 env1，粗糙度滑块仍会改变直接光高光宽度，但环境倒影不会随粗糙度明显变糊，这能直接验证两条粗糙度路径是分开的。
- 课件观感依赖 3D 材质与 2D 解释层联动。关闭 Diagram()、InfoText()、MenuText() 和 DrawMenuControls() 后，PBR 展示物仍完整渲染，只会退化成普通材质 demo；这证明“课件”不是场景着色的副产物。
- SceneAO() 只是 6 点法线方向距离采样。删除 AO 后，主体几何和高光不变，凹槽、底座接合处及掠射角的压暗会消失；它不是屏幕空间 AO，也不参与阴影射线。

**独特亮点**

用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。；SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。；PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。；同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- UI 和渲染逻辑耦合在一个大文件中，复用前需要拆分。
- PBR 是实时近似和教学实现，不是离线路径追踪基准。
- 本地自动截图只捕捉默认状态，未覆盖所有菜单交互分支。

### #28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...

- 原站：https://www.shadertoy.com/view/3tlBW7
- 深读：[doc](../../../01-深读源文档/逐篇分析/3tlBW7-PBR_IBL.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 98
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mit）
- 技术标签：预计算缓存、昂贵查询复用与加速层、Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass buffer 3，common 1，image 1；input buffer 9，cubemap 1，texture 1；预览 完整可预览

**为什么读它**

PBR + IBL 是一个在 Shadertoy 中实现完整 PBR/image-based lighting 管线的材质实验。它用 BufferB 预计算 diffuse spherical harmonics，用 BufferC 预计算 specular prefiltered environment maps 和 BRDF integration LUT，再在 Image pass 中渲染一组不同材质球。知识库里应把它作为“如何在 shader toy 环境里拆分 PBR 预计算 pass”的高价值工程案例。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧号：标量，当前帧索引
    鼠标：二维位置与按键状态，像素空间
    环境立方体贴图：采样器，Buffer B iChannel2；提供所有环境光，本地媒体未落盘
    细节纹理：二维采样器，Image iChannel3；提供三向材质与凹凸数据，本地媒体未落盘
    Buffer A/B/C 上一帧：状态采样器，分别用于相机、环境缓存与镜面预计算缓存

输出
    最终颜色：RGBA，经色调映射与幂律伽马编码的显示空间颜色

核心数据
    相机状态：帧间状态，Buffer A 读上一帧前四个协议像素并写当前帧
    环境缓存：帧间状态，Buffer B 主区域=线性等距柱状环境，左上协议像素=RGB 球谐矩阵/环境标记/尺寸
    镜面预计算缓存：帧间状态，Buffer C 下半区=五级粗糙环境图集，左上半区=RG BRDF LUT
    相机射线：三维位置 + 单位方向，世界空间
    材质记录：含线性 RGB 基色、0/1 金属标识、0..1 粗糙度、细节法线与各向异性参数

顶层流程
    Pass/Module 依赖 = Common -> Buffer A(相机状态) -> Buffer B(环境投影 + SH) -> Buffer C(预过滤图集 + LUT) -> Image(PBR/IBL)
    [1] 相机状态 = f由鼠标和历史更新四像素相机协议(Buffer A 上一帧, 鼠标, 屏幕尺寸, 帧号)
    环境已变化 = f比较固定方向环境样本(环境立方体贴图, Buffer B 上一帧.环境标记)
    如果 帧号 == 0 或 环境已变化:
        Buffer B 当前帧.主区域 = f将环境转为线性等距柱状投影(环境立方体贴图)
        [2] Buffer B 当前帧.球谐矩阵 = f用Fibonacci方向积分九系数环境漫反射(环境立方体贴图, 样本数=1024或128)
        f写入环境标记和尺寸(Buffer B 当前帧)
    否则: Buffer B 当前帧 = Buffer B 上一帧
    需要重算C = 帧号 == 0 或 帧号 == 10 或 f检测环境缓存标记变化(Buffer B 当前帧, Buffer C 上一帧)
    如果 需要重算C:
        [3] Buffer C 当前帧.下半区 = f预过滤五级GGX环境图集(Buffer B 当前帧, 粗糙度={0,0.25,0.5,0.75,1}, 样本数=1024或128)
        [4] 如果 帧号 == 0 或 帧号 == 10: Buffer C 当前帧.左上半区 = f积分SplitSum反射查找表(样本数=1024或128)
        否则: Buffer C 当前帧.左上半区 = 源码初始零值，运行中换环境时会覆盖旧 LUT
    否则: Buffer C 当前帧 = Buffer C 上一帧
    相机射线 = f由当前相机建立世界射线(当前像素, 屏幕尺寸, 相机状态)
    [5] 灯光行进距离, 场景行进距离 = f先跟踪灯球再限距跟踪材质球(相机射线, 每段最多128步, 阈值=0.001)
    如果 场景行进距离到达远界: 最终线性颜色 = f按射线方向读取环境投影(Buffer B 当前帧, 相机射线.方向)
    否则如果 场景行进距离 == 灯光行进距离: 最终线性颜色 = 灯光颜色
    否则:
        命中点, 几何法线 = f在材质球上重建命中表面(相机射线, 场景行进距离)
        [6] 材质记录 = f用三向纹理构造细节法线与材质参数(命中点, 几何法线, 细节纹理)
        [7] 直接光 = f对两盏点光评估软阴影与微表面BRDF(命中点, 材质记录, 每盏阴影最多128步)
        漫反射环境 = f以球谐矩阵查询低频环境(Buffer B 当前帧, 材质记录.细节法线) * 材质记录.漫反射色
        预过滤环境 = f在相邻粗糙图块间插值反射(Buffer C 当前帧, 反射方向, 材质记录.粗糙度)
        BRDF查找值 = f按视角和粗糙度读取反射查找表(Buffer C 当前帧, 法线视线夹角, 材质记录.粗糙度)
        [8] 镜面环境 = f合成SplitSum镜面并补偿单次散射(预过滤环境, BRDF查找值, 材质记录.镜面基色)
        最终线性颜色 = 直接光 + 漫反射环境 + 镜面环境
    最终颜色 = f对线性光照做色调映射与伽马编码(最终线性颜色)

关键子过程
    函数 f用Fibonacci方向积分九系数环境漫反射(环境: 采样器<立方体方向>, 样本数: 标量<128或1024>) -> 球谐矩阵<RGB三组4x4>
    函数 f预过滤五级GGX环境图集(环境缓存: 采样器<线性等距柱状>, 粗糙度: 配置<0..1>, 样本数: 标量) -> 颜色图集<线性RGB>
    函数 f先跟踪灯球再限距跟踪材质球(射线: 三维位置+单位方向<世界空间>, 每段最多步数: 标量, 阈值: 距离<世界单位>) -> (灯光行进距离: 距离, 场景行进距离: 距离)
        源码没有独立命中标记；迭代预算耗尽时返回当前深度，可能被后续解读为命中
```

#### 逻辑梳理

一句话心智模型：先把环境光压成可缓存的球谐、粗糙反射图集和 BRDF 查找表，再让每个材质球用少量查询合成直接光与环境光。

1. 先维护相机协议。 Buffer A 拿到鼠标、分辨率和自身上一帧的前四个像素，更新极角、世界空间相机位置、分辨率变化与按键状态。产出的当帧相机位置供 Image 建立射线；协议外像素未赋值，但后续不读取它们。
2. 将 cubemap 变成漫反射环境缓存。 Buffer B 先用一个固定方向样本判断环境是否变化，需要重算时生成线性等距柱状环境，并把 9 个低频球谐系数编入左上协议像素。这些数据供 Buffer C 预计算和 Image 漫反射查询；单点变化检测可能漏掉该方向颜色相同的环境替换。
3. 预计算粗糙镜面反射。 Buffer C 拿到当前 Buffer B，把粗糙度 0/0.25/0.5/0.75/1 的环境反射打包到下半区，并在左上半区生成二通道 split-sum LUT。产出的图集与 LUT 让 Image 不必每像素重做上千次积分；运行中 cubemap 变化只会重算图集，源码会用零值覆盖旧 LUT，导致真实的刷新缺陷。
4. 先分流环境、灯球和材质球。 Image 用 Buffer A 相机建立世界射线，先对两个发光小球步进，再用灯光距离裁剪九个重复材质球的步进。产出的距离决定直接显示灯光、读环境还是进入材质流程；跟踪器没有独立命中标记，预算耗尽时存在误判风险。
5. 从几何表面构造可着色材质。 上一步的材质球命中点先用四面体差分得到几何法线，再用二维纹理三向投影构造细节法线、基色、金属度、粗糙度和各向异性。产出的世界空间材质记录供三类光照共用；纹理只改变着色法线与参数，不改变 SDF 球轮廓。
6. 计算两盏灯的直接光。 上一步的材质数据对每盏灯先做最多 128 步软阴影，再评估 Lambert 漫反射和 GGX 微表面镜面项。输出的线性直接光等待与 IBL 相加；金属标识同时让 F0 染色并压制漫反射。
7. 查缓存完成环境光。 材质法线从 Buffer B 球谐矩阵取低频漫反射，反射方向从 Buffer C 相邻粗糙图块取镜面环境，NdotV 与粗糙度再取 LUT 系数。这些产物与直接光在线性空间合成，最后经 ACES 形式的色调映射和幂律 gamma 形成材质球矩阵；这是预计算的 split-sum 近似，不是运行时无偏环境积分。

#### 关键算法

1. Buffer A 是当前帧管线的相机协议。 只有 x==0.5 且 y<4 的四个像素有定义：第 0 行存极角和鼠标，第 1 行存世界空间相机位置，第 2 行存分辨率变化标记，第 3 行存鼠标是否按下。它从 iChannel0 读取自身上一帧，前 10 帧把极角固定为 (PI/4,1.33)。其他像素没有给 fragColor 赋值，是未初始化输出，但后续只读取约定像素。Image 读取的是当前 Buffer A 的相机位置；Buffer B/C 的相机通道只用于潜在状态判断，实际预计算不依赖视角。

2. 九系数球谐把 cubemap 压成低频漫反射。 Buffer B 的 getRadiance() 对 cubemap 做 pow(c,2.2) 解 gamma，并额外加 0.5*c^2 人工增强。左上 4x4 区的每个像素沿球面 Fibonacci 序列积分 9 个二阶 SH 基函数，再乘 4PI/N，最后覆盖写入 R/G/B 三个 4x4 矩阵。分辨率小于 2000 时 N=1024，否则反而降为 128；系数像素每次重算有 1 次环境变化探针采样、1 次该像素环境投影采样和 1024/128 次积分采样，上界 1026 次 cubemap 读取。源码注释承认条件本应是 fragCoord.x<3 却使用 <4；第 4 列计算后没有矩阵写入，保留投影色，是已知布局异常。

3. GGX 图集与 split-sum LUT 是两种不同预计算。 本例是Split-sum 镜面 IBL 的预过滤环境与 DFG 查找完整锚点。Buffer C 的 getPreFilteredColour() 令 N=V=R，用 Hammersley 序列和 GGX 半程向量生成 L=reflect(-V,H)，按 NdotL 加权环境色；粗糙度 0 直接复制环境，其他图块各做 1024/128 次 Buffer B 采样。integrateBRDF() 不读取环境，只对同样数量的方向累计 F_c*S 与 S 两项，供运行时恢复任意 F0。这里没有 MIS；PDF 只在关闭的 ENV_FILTERING==1 分支用于选择环境 mip，默认预过滤依靠重要性采样和归一化权重。

4. 缓存刷新协议存在一个真实边界。 Buffer B 在首帧或 cubemap 探针颜色变化时重算，否则从自身上一帧复制。Buffer C 在第 0、10 帧或检测到 Buffer B 标记变化时进入 run；但 BRDF LUT 只在 iFrame==0 || iFrame==10 时计算。若运行中更换 cubemap，预过滤图会重算，而左上 LUT 区会被初始零值覆盖，不会复用旧 LUT。环境变化只比较一个固定方向的 RGB，也可能漏掉该方向颜色相同的不同 cubemap。

5. 两次主步进以灯光距离裁剪场景。 本例接入《SDF 光线步进与几何缓冲》。Image 先对两盏小球组成的灯光距离场步进最多 128 次，再以所得距离为 end 对重复球阵列步进最多 128 次；距离小于 0.001、达到 end 或预算耗尽即返回。函数没有独立命中标记，预算耗尽返回当前 depth，可能被当作场景命中。普通材质像素随后用 4 次 getSDF() 求法线，并为两盏灯各做最多 128 次软阴影，因此完整上界是 388 次场景距离查询，加 128 次灯光场查询；每次灯光场查询内部固定评估两个球。

6. 三向纹理同时承担微法线和离散材质。 本例复用《无 UV 表面的三向纹理投影与差分凹凸》，但它不是公共文档的三轴世界差分：getDetailNormal() 在切线与副切线正负方向调用 4 次 extrusion，每次三向投影 3 次纹理，共 12 次 iChannel3 采样。混合球的 metalness 与 roughness 最多再各查一次三向纹理，总计 18 次；铜球的额外纹理与混合球分支互斥。纹理只改变着色法线和参数，不改变 SDF 球轮廓。

7. 直接光是有各向异性分支的确定性 Cook-Torrance。 对照实时微表面直接光的 D/F/V 分项与金属度分流，漫反射为 albedo/PI；镜面为 D*F*V，其中各向同性分支的 V=G/(4NoVNoL)，各向异性铜球改用 Filament 的 anisotropic GGX D 与 correlated visibility。F0=((IOR-1)/(IOR+1))^2=0.04，再按二值 metalness 混到金属色。每盏灯的最终贡献乘 radiance、NdotL 与软阴影。没有随机采样方向、PDF、throughput 或 direct-light MIS；roughness 是 BRDF 参数，不是路径分布状态。

8. split-sum 合成还加入经验能量补偿。 Image 每个材质像素读取 12 个 Buffer B texel 重建 SH 矩阵，读取 Buffer C 一次 LUT、两次相邻粗糙度图块。envBRDF=(A,B) 后，镜面写为 prefiltered * mix(A,B,F0)，并以 1 + F0*(1/B-1) 补偿单次微表面散射损失；直接光 BRDF也乘同一补偿。该实现没有独立 irradiance cubemap、运行时 IBL PDF 或可见法线采样，图集接缝仅靠方向坐标 clamp 缓解。最终 ACESFilm 后才 pow(col,1/2.2)，预计算和光照主体均按线性值工作。

#### 难点效果怎样形成

- 材质差异不是单个 roughness 滑块造成的，而是“纹理细节法线 + 二值金属度 + 粗糙度 + GGX 直接光 + SH 漫反射 + 预过滤镜面 + BRDF LUT”共同形成。关闭 getDetailNormal() 后球轮廓、金属/介质分类和 IBL 仍在，但细碎高光与表面起伏消失。
- 粗糙环境反射依赖 Buffer C 的图集。把 getEnvironment(R,roughness,scaleSize) 替换成 Buffer B 原始环境查询后，直接光高光仍会随 roughness 展宽，环境倒影却始终锐利，可以验证预过滤图与运行时 BRDF 是两条独立链路。
- 删除 getBRDFIntegrationMap() 并固定 (1,0) 后，预过滤倒影仍可见，但掠射角 Fresnel响应和不同 F0 的亮度关系失真；LUT不是模糊图本身，而是剩余 BRDF 角度积分。
- 关闭两次 softShadow() 会保留所有 BRDF 与 IBL 材质特征，只让直接光穿过其他球体，说明阴影是可见度层，不是 GGX 几何项。
- SH 只保留低频环境。删除 SH 漫反射后，金属球影响较小，介质球阴影面会明显变黑；这也划清了 diffuse irradiance 与 specular prefilter 的职责边界。

**独特亮点**

把 diffuse IBL 和 specular IBL 预计算拆进独立 buffer，可避免 Image pass 每帧重复昂贵积分。；spherical harmonics 适合缓存低频漫反射环境光；prefilter atlas + BRDF LUT 适合缓存不同 roughness 下的高频镜面反射。；BufferB 同时保存 equirectangular environment map 和 SH 数据，BufferC 再基于它生成 specular 数据，是一个清晰的多 pass 数据依赖示例。；在 Shadertoy 里可以用少量像素存全局矩阵/状态，用整张 buffer 的其他区域存 atlas 或 LUT。；三平面贴图和细节法线能让简单球体具备材质层次，适合做材质教学和 debug。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

**边界与注意**

- 作者注释提到 Shadertoy cubemap 不是 HDR，漫反射 irradiance 可能偏暗，因此代码中有人工强度补偿。
- BufferC 使用 texture atlas 存不同 roughness 的预滤波图，分辨率变化或 atlas 边界可能产生 seam artifacts。
- 这是教学/实验型 PBR 管线，不等同于完整引擎 renderer；迁移时应优先复用算法结构，而不是逐行照搬 Shadertoy buffer 布局。

### #241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本

- 原站：https://www.shadertoy.com/view/dl2fzz
- 深读：[doc](../../../01-深读源文档/逐篇分析/dl2fzz-Extruded_Bauhaus_Truchet_Pattern.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，建议二次审计（reviewed_visual_and_code_truchet_brdf）
- 技术标签：景深、CoC、Bokeh 与镜头采样、Truchet、六边形与结构化格网、厚度、背光与次表面散射近似、材质载荷、对象装配与复杂 Map 查询
- Pass/Input：pass buffer 1，image 1；input buffer 2，texture 2；预览 完整可预览

**为什么读它**

Extruded Bauhaus Truchet Pattern 是一个完整的程序材质/几何构图样本：先在 2D cell 中生成 Bauhaus/Truchet 距离场，再挤出成有厚度的 3D tile，最后用 tri-planar texture 和简化 BRDF 打出陶瓷、金属、划痕、边缘和景深。它适合作为“2D 图案变 3D 材质墙”的高质量参考。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::SDF光线步进与几何缓冲

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，像素空间
    表面纹理：二维采样器，iChannel1，用于三向投影；本地媒体缺失
    划痕纹理：二维采样器，iChannel2，用于粗糙变化；本地媒体缺失

输出
    最终颜色：RGBA，经幂律伽马编码的显示空间颜色

核心数据
    相机射线：三维位置 + 单位方向，世界空间
    格内图案：记录，含格编号、局部二维位置、三个近似有符号距离与子形状标识
    场景距离估计：标量，世界单位；含倒角与组合误差，不是严格 SDF
    下一格距离：沿当前射线到方格边界的非负距离，世界单位
    Buffer A 当前帧：瞬时 Pass 产物，RGB=线性颜色，A=射线行进距离；自身通道未被 GLSL 采样

顶层流程
    Pass/Module 依赖 = Buffer A(图案几何, 材质, 光照) -> Image(Buffer A 景深, 伽马)
    相机射线 = f建立运动相机射线(当前像素, 屏幕尺寸, 时间, 鼠标)
    行进距离 = f为射线生成时间抖动起步值(当前像素, 时间)
    最多迭代 96 次:
        [1] 格内图案 = f在滑动方格内构造三类图案(当前世界位置.xy, 时间)
        [2] 场景距离估计, 对象标识 = f挤出图案并与背板合并(当前世界位置, 格内图案)
        [3] 下一格距离 = f求射线离开当前方格的距离(格内图案.局部位置, 相机射线.方向)
        如果 abs(场景距离估计) < 0.001: 结束迭代
        [4] 行进距离 += min(0.9 * 场景距离估计, 下一格距离)
    命中点 = 相机射线.起点 + 行进距离 * 相机射线.方向
    表面法线 = f用六次场景查询估计法线(命中点)
    阴影权重 = f沿格边界限步跟踪软阴影(命中点, 表面法线, 最多32步)
    遮蔽权重 = f沿法线五层采样环境遮蔽(命中点, 表面法线)
    [5] 材质记录 = f由子形状标识和三向纹理生成材质(命中点, 表面法线, 表面纹理, 划痕纹理)
    [6] 线性颜色 = f以简化微表面模型合成光照(材质记录, 表面法线, 阴影权重, 遮蔽权重)
    Buffer A 当前帧 = RGBA(线性颜色, 行进距离)
    中心深度 = f读取当前帧几何缓冲(Buffer A 当前帧, 当前像素).a
    [7] 景深颜色 = f以深度选择固定五乘五采样间距(Buffer A 当前帧, 中心深度, 固定尺度=800x450)
    最终颜色 = pow(max(景深颜色, 0), 1 / 2.2)

关键子过程
    函数 f在滑动方格内构造三类图案(平面点: 二维位置<世界XY>, 时间: 标量<秒>) -> 格内图案<记录>
        列按时间滑动，格子按哈希旋转并选择双三角、中央圆或三段圆弧，再用差集打孔
        源码 tr 的 oID 是按值传入且调用者未初始化；依赖 oID 的孔位和第三子形状分支保留未定义行为
    函数 f挤出图案并与背板合并(世界点: 三维位置<世界空间>, 图案: 格内图案) -> (距离估计: 距离<近似有符号>, 对象标识: 标识<0=背板,1=瓷砖>)
    函数 f以深度选择固定五乘五采样间距(几何缓冲: 采样器<RGB线性颜色,A行进距离>, 深度: 距离<世界单位>, 固定尺度: 二维尺寸) -> 颜色<线性RGB>
```

#### 逻辑梳理

一句话心智模型：先把滑动方格中的二维图案挤出成近似距离几何，再用限步射线找到表面并生成材质，最后把深度交给 Image 做景深。

1. 确立两个 Pass 的数据接力。 Buffer A 拿到像素、时间和相机交互，输出 RGB 线性颜色与 A 行进距离；Image 只消费这个当帧缓冲。shader.json 虽把 Buffer A 的通道 0 绑定到自身，GLSL 没有采样它，所以画面没有帧间反馈成本。
2. 把世界 XY 位置变成可挤出的格内图案。 上一步已建立相机射线，每次场景查询都将当前点分配到滑动方格，再按哈希选择双三角、中央圆或三段圆弧。产出的格编号、局部位置、子形状距离与标识供下一步构造几何；但 tr 的 oID 未按 out 传递，相关分支的可见结果保留源码未定义性。
3. 将平面距离扩成有厚度的场景。 上一步的三个子形状各自获得哈希高度，沿 Z 轴挤出、加经验倒角，再与背板取近。产出的是用于步进的距离估计和对象标识；它不是严格 SDF，0.9 的保守系数也是为了降低跨过细节的风险。
4. 用格边界限制射线步长。 上一步给出当前距离估计，本步同时计算射线离开当前方格的距离，每轮取二者较小值，最多进行 96 轮。产出命中点，供后续法线、阴影和 AO 查询；格边界约束能减少密集拼贴中的无效步进，但与方格拓扑绑定。
5. 在命中处重建表面和材质。 上一步的命中点先用 6 次场景查询估计法线，再进行最多 32 步软阴影和 5 层 AO；同一格的子形状标识驱动颜色、金属分类和粗糙度。产出的表面法线、遮蔽权重和材质记录交给光照；两张本地缺失纹理会直接影响三向表面细节与划痕。
6. 合成经验性微表面光照。 上一步的材质与几何数据进入 GGX、Smith 和 Schlick 组件，再与经验环境光、阴影、AO 和距离衰减相乘。输出的是 Buffer A 线性 RGB，同时把行进距离写入 A；模型只是视觉近似，不应解读为完整能量守恒 Cook-Torrance。
7. 由深度决定最终失焦。 Image 拿到 Buffer A 的当帧颜色和距离，先读中心深度，再按它选择 25 个样本的间距，最后做幂律伽马编码。深度约 [2.5,3.5] 的区间保持清晰，而偏移除数硬编码为 800x450，分辨率变化会改变画面中的实际模糊半径。

#### 关键算法

1. 方格语义与三类二维图案。 tr() 先让列按整数时间片交替上下滑动，再以格子哈希选择 90 度倍数旋转。rnd2<0.3 生成对角双三角，rnd2<0.5 生成中央圆与剩余方块，否则生成内四分之一圆、中间半圆带和外四分之一圆。距离数组 d.xyz 与 id[0..2] 让同格子里的子区域拥有独立高度和材质。铆钉孔使用 max(d,-hole)，对应二维 SDF 组合与覆盖率的差集符号逻辑。

2. 二维距离挤出与经验倒角。 opExtrusion() 计算 w=(d2D,abs(z)-height)+rounding，再组合内外距离，把二维零等值线扩展成有厚度的三维体。每个子形状高度来自 hm3(gIP) 的三通道整数哈希；bev=min(-d*6,0.2)*0.03 又从挤出距离中减去一个靠近二维边界的偏移，增强顶面边缘反光。由于 tr() 内部已有非严格的 max 拼接、孔洞和倒角偏移，最终 m() 应视为距离估计而非严格 SDF。

3. 到下一方格边界的方向距离。 m() 用局部格内点 gP、射线方向 gRd 和方向符号 gDir=sign(ray)*0.5 计算 (gDir.xy*scale-gP)/gRd.xy，取较小正值作为 gCD。它表示当前射线离开本方格还需前进多少，专门利用方格拓扑；对其他网格不能直接照搬。射线分量为零时会产生无穷候选，当前 min 逻辑依赖另一轴提供有限边界。

4. 距离与格边界共同限制步长。 主循环属于SDF 光线步进与几何缓冲的变体，最多 96 轮，使用 min(0.9*d,gCD)；0.9 给近似距离留余量，gCD 防止一次跨过多个格子。阴影最多 32 轮，使用 clamp(min(0.7*d,gCD),0.01,0.25)，遇到负距离或到达光源即停。场景含无限背板，没有单独远平面分支。

5. 命中后查询成本与三平面纹理。 主追踪最多调用 96 次 m()，中心差分法线固定 6 次，阴影最多 32 次，AO 固定 5 次，共最多 139 次 m()；每次 m() 都调用一次 tr()，材质阶段还额外调用一次 tr()，所以最多 140 次格内图案评估。tex3D() 每次读取 YZ、ZX、XY 三个投影：通道 1 固定 3 次采样，瓷砖分支的通道 2 再增加 3 次。通道 2 只在当前材质路径用于划痕，注释掉的高度纹理路径不执行。两个媒体哈希只存在于 shader.json，本地目录和 assets 中没有对应文件，因此可核实采样协议与次数，不能从本地证据断言具体 texel 内容。

6. ID 驱动的简化微表面材质。 格子和子形状哈希先确定调色板，再以 METAL_AMOUNT=0.35 划分金属与介质。金属把底色作为 Fresnel F0、抑制漫反射并取较高粗糙度；介质使用标量反射率并保留漫反射。D_GGX、G_Smith 和 Schlick Fresnel 形成视觉近似 BRDF，但源码的镜面分母与最终组合并非完整标准 Cook-Torrance 能量模型，作者也明确把它定位为入门式实现。

7. 深度驱动的固定核景深。 Buffer A 的 alpha 是射线行进距离。DpthFld() 实际计算 abs(depth-2.5-0.5)-0.5，所以零模糊区间约为深度 [2.5,3.5]，而非单一焦平面；区间外把模糊量钳制到 2。Image 每像素先读 1 次深度，再做 25 次颜色采样，共 26 次缓冲读取。偏移除数硬编码为 800x450，分辨率变化会改变实际模糊半径。

#### 难点效果怎样形成

- 几何层次来自“二维子形状距离 + 独立哈希高度 + Z 向挤出 + 边缘倒角 + 随机孔洞”。删除 opExtrusion() 后，格子图案和 ID 仍可计算，但不再形成可受法线和光照影响的实体厚度。
- 陶瓷与金属差异由 ID 配色、三平面纹理、金属度/粗糙度和简化微表面光照共同形成。去掉通道 2 划痕纹理后，几何、配色和金属分类保留，粗糙度变化与细碎划痕感明显减弱。
- 景深完全是 Image Pass 对 Buffer A 深度的 25 点后处理，不改变 raymarch 几何。把 Image 改为单次读取 Buffer A 后，瓷砖、BRDF、阴影和 AO 都保留，前后景虚化消失。
- 源码接口有一个必须记录的边界：tr(..., int oID) 没有 out/inout，函数内赋值不会按标准 GLSL 回写调用者，而两个调用点又声明未初始化的 oID 后读取它。图案类型相关的第三子形状分支因此存在未定义行为；若移植，应先把参数改为 out int oID，再讨论三类图案的稳定结果。

**独特亮点**

先设计 2D SDF pattern，再用 opExtrusion 变成 3D 几何，是从平面图案扩展到可打光材质的通用方法。；对 grid/cell 场景用到下一 cell boundary 的距离限制步长，可以减少无效 raymarch。；每个子形状保留独立 ID，可同时驱动高度、颜色、roughness、metalness 和孔洞。；tri-planar texture 适合程序 extruded 几何，不需要为每个 tile 设计 UV。；Buffer A 把深度写到 alpha，Image pass 再做 DOF，是清晰的渲染/后处理分层。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

**边界与注意**

- Buffer A 非常大，教学时应按 tr -> m -> raymarch -> material -> DOF 分段读，不适合从头顺读。
- Cook-Torrance 实现是作者自称的简化版本，适合视觉参考，不应当当成严格 PBR 标准库。
- 依赖两张纹理；没有材质纹理时金属/陶瓷表面会失去细节。

### #298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

- 原站：https://www.shadertoy.com/view/ld3SRr
- 深读：[doc](../../../01-深读源文档/逐篇分析/ld3SRr-Image_Based_PBR_Material.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线、Shader GUI、编辑器与可视化工具
- Pass/Input：pass buffer 2，image 1；input buffer 4，cubemap 2，texture 2；预览 完整可预览

**为什么读它**

一个 Shadertoy 版 image based PBR 材质实验。它用滑杆控制材质参数，用 buffer 生成 roughness/scratch 贴图，再通过 cubemap HDR 重映射、GGX/Schlick Fresnel 和 importance sampling 在一个金属球上模拟粗糙环境反射。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，像素空间
    Buffer A 上一帧：状态采样器，(0,0) RGBA=四个滑杆参数
    划痕纹理：二维采样器，Buffer B iChannel1；本地媒体未落盘
    噪声纹理：二维采样器，Buffer B iChannel2；本地媒体未落盘
    清晰/模糊环境：两个立方体采样器，Image iChannel2/iChannel3；本地媒体均未落盘

输出
    最终颜色：RGBA，显示空间材质球或天空，叠加滑杆 UI

核心数据
    滑杆状态：帧间状态，Buffer A 读上一帧 (0,0) 并写当前帧 (0,0)
    滑杆图层：当前帧 RGBA 遮罩，Buffer A 其他像素输出并由 Image 叠加
    粗糙数据图：当前帧瞬时 Pass 产物，Buffer B RGB=体噪声导数，A=划痕强度
    相机射线：三维位置 + 单位方向，世界空间
    命中记录：含行进距离、表面距离、世界空间法线与材质标识<球/天空>
    表面粗糙度：标量，由噪声导数、划痕和滑杆合成；源码未限定到0..1

顶层流程
    Pass/Module 依赖 = Buffer A(上一帧滑杆 -> 当前帧状态/UI) -> Buffer B(当前帧参数 -> 粗糙数据图) -> Image(当前帧 A/B + 双 cubemap)
    [1] 滑杆状态, 滑杆图层 = f更新单像素滑杆状态并绘制UI(Buffer A 上一帧, 鼠标, 当前像素, 默认值=(0.30,0.75,0,0.10))
    Buffer A 当前帧 = 若当前像素接近(0,0)则写滑杆状态，否则写滑杆图层
    [2] 粗糙数据图 = f生成噪声导数与多层划痕(Buffer A 当前帧.(0,0), 划痕纹理, 噪声纹理, 当前像素)
    相机射线 = f建立环绕原点球的相机射线(当前像素, 屏幕尺寸, 时间, 鼠标)
    [3] 粗糙环境积分规则 = f定义五个伪随机与十五个固定重要性方向(清晰环境, 模糊环境)
    [4] 命中记录 = f最多五十步跟踪原点球(相机射线, 命中阈值=0.001, 最远距离=50)
    粗糙数据 = f两次三向采样表面数据(粗糙数据图, 1.5 * 命中位置, 命中记录.法线)
    表面粗糙度 = 粗糙数据.a + 0.25 * clamp(粗糙数据.r + 粗糙数据.g + 粗糙数据.b - 1 + 滑杆状态.y, 0, 1)
    [5] 球面线性颜色 = f以二十个经验方向合成金属环境镜面(相机射线, 命中记录.法线, 表面粗糙度, 粗糙环境积分规则)
    球面线性颜色 += 滑杆状态.w * f评估附加方向镜面光(相机射线, 命中记录.法线, 表面粗糙度 + 0.01)
    如果 命中记录.材质标识 == 天空: 线性颜色 = f按射线方向读取清晰环境(清晰环境, 相机射线.方向)
    否则: 线性颜色 = 球面线性颜色
    [6] 显示颜色 = f应用暗角与幂律显示编码(线性颜色, 当前像素, 指数=0.4545)
    最终颜色 = RGBA(mix(显示颜色, 滑杆图层.rgb, 滑杆图层.a), 1)

关键子过程
    函数 f生成噪声导数与多层划痕(参数: 状态<RGBA>, 划痕源: 采样器<二维>, 噪声源: 采样器<二维>, 像素: 二维位置<像素空间>) -> 采样值<RGB噪声导数,A划痕强度>
    函数 f最多五十步跟踪原点球(射线: 三维位置+单位方向<世界空间>, 命中阈值: 距离, 最远距离: 距离) -> 命中记录<球或天空>
        仅当最后距离 > 0.01 或行进距离 > 50 才判天空；若 50 步耗尽且最后距离不大于 0.01，源码仍可误判为球面
    函数 f以二十个经验方向合成金属环境镜面(射线: 三维位置+单位方向, 法线: 单位方向<世界空间>, 粗糙度: 标量, 规则: 配置) -> 颜色<线性RGB>
        5 个方向占 25%，15 个方向占 75%；无显式 PDF、BRDF*cos/PDF 或 MIS，只是时间稳定的经验近似
```

#### 逻辑梳理

一句话心智模型：先用反馈像素保存材质滑杆，再生成可三向投影的粗糙/划痕数据，最后以二十个经验环境方向着色一个金属球。

1. 持久化参数并生成 UI。 Buffer A 先从自身上一帧 (0,0) 读四个滑杆值，无有效历史时改用默认值，鼠标在右上滑杆区内就会更新对应参数。产出的当帧 (0,0) 状态供 Buffer B 和 Image 读取，其他像素则成为最后叠加的 RGBA UI；鼠标更新不检查按键是源码交互语义。
2. 把纹理样本编译为粗糙数据图。 Buffer B 拿到当帧滑杆、划痕纹理和噪声纹理，把四层三线性噪声导数写入 RGB，把多组线段划痕写入 A。产出的当帧 Buffer B 供 Image 做球面三向投影；它是多通道材质数据，不是可直接使用的标量 roughness。
3. 建立球面与天空分流。 Image 建立围绕原点球的世界射线，最多做 50 次球 SDF 步进，输出行进距离、法线和球/天空标识给材质阶段。法线直接取命中位置归一化，只因几何是原点球才成立；且预算耗尽时的判定不完整，可能把失败当成球面命中。
4. 在表面上组合局部粗糙度。 上一步的位置和法线对 Buffer B 做两次三向投影，将 RGB 导数、A 划痕与滑杆值合成每点粗糙度。这个产物控制下一步的反射瓣宽度；天空像素也会先执行这些采样，而且最终粗糙度未钳制到 [0,1]。
5. 用经验方向扩展环境反射。 上一步的粗糙度把理想反射方向扩成采样瓣，程序取 5 个随像素变化但时间稳定的伪随机方向和 15 个固定方向，每个方向混合清晰/模糊 cubemap 并评估金属镜面项。产出的是铝复折射率染色的纯镜面球；无 PDF、throughput 或 MIS，不能将它解释为无偏路径积分。
6. 覆盖天空并完成显示。 上一步的球面颜色可再叠加第四滑杆控制的方向镜面光；若标识为天空，则最后才用清晰 cubemap 覆盖前面已计算的材质结果。颜色乘暗角、做 0.4545 幂律编码，再在显示空间叠加 Buffer A UI；这是不一致线性化与经验 HDR 重映射的工具效果，不是严格颜色管线。

#### 关键算法

1. 单像素反馈同时承担参数状态和 UI 图层。 Buffer A 的 iChannel0 是自身上一帧，SLIDER_init 每个像素都采样一次 (0,0)；长度大于 0.001 时继承历史，否则保留 (0.30,0.75,0,0.10)。鼠标只要处在滑杆矩形内就更新参数，并不检查按键状态。靠近 (0,0) 的一个像素写四参数，其余区域写透明或滑杆图层；Buffer B 与 Image 读取的是本帧已生成的 Buffer A。删除这次自反馈后，参数每帧都会退回默认值，鼠标离开滑杆区域便无法保持调整结果。

2. Buffer B 输出的是“噪声导数 + 划痕”，不是现成的标量 roughness。 NOISE_volumetricRoughnessMap 连续调用 4 次 NOISE_trilinearWithDerivative，每次从通道 2 的二维噪声纹理取 4 个 RG 样本重建三维体素角，共 16 次通道 2 采样；最终只返回导数 yzw。划痕路径调用 15 次 MAT_scratchTexture，每次取通道 1 两次，共 30 次采样，再加一次 Buffer A 参数读取，所以 Buffer B 每像素总计 47 次纹理采样。processSliders 和噪声函数内部还各缩放一次全局尺度；内部硬编码的 sliderVal、rayLen、f=iTime、矩阵 R/R2 对最终结果无有效控制，MAT_triplanarScratches 也从未调用。这些是遗留/死代码边界。

3. 20 个方向是经验重要性采样，不是带 PDF 的无偏积分。 PBR_importanceSampling 用
\[
\theta=\arctan\!\left(\frac{r\sqrt{\xi_1}}{\sqrt{1-\xi_1}}\right),\qquad \phi=2\pi\xi_2
\]
把方向绕理想反射向量旋转，其中 \(r\) 是粗糙度，\(\xi\) 是固定或哈希序列。5 样本组只覆盖分布前 75%，15 样本组限制第一维到 0.5；两组内部先各自平均，最终权重化简为 25% 与 75%。哈希不含帧号，所以所谓“随机组”是随像素/反射方向变化但时间稳定的伪随机图案。源码没有显式 PDF、BRDF*cos/PDF、路径 throughput、bounce 或 MIS 权重，不能把这 20 个样本解释成标准路径追踪估计器。

4. 球体追踪的失败协议不完整。 TRACE_geometry 复用 SDF 光线步进与几何缓冲，球 SDF 最多查询 50 次，以 abs(dist)<0.001 或 t>50 停止；只有 dist>0.01 || t>50 才判天空。若恰好耗尽 50 次而最后距离不大于 0.01，它仍可能被当成球面命中。法线没有再差分，而直接用 normalize(hitPosition)，这只因几何是原点球才成立。Image 对天空也调用 MAT_apply，所以最坏仍执行后续全部粗糙度和环境采样，最后才用背景覆盖。

5. 名为 PBR 的核心实际是金属镜面 BRDF/IBL 近似。 非 IBL 分支计算 GGX NDF \(D=\alpha^2/[\pi((N\cdot H)^2(\alpha^2-1)+1)^2]\)、Schlick 形式几何项 \(G\) 和 Fresnel；IBL 分支却明确令 D=1，再用 sinT 与软化分母经验修正。MAT_apply 始终传 metallic=true 和铝的复折射率 \(n,k\)，没有 diffuse、kD 或金属度纹理。导体 Fresnel 代码还以 NdotV 构造角度，而不是常见的 VdotH 精确复数 Fresnel。Buffer B 的 alpha 与 RGB 两次三向投影后直接相加，最终 roughness 没有再钳制到 [0,1]，高划痕区域可能进入公式标称范围之外。每个环境方向调用一次该经验镜面方程，另有 1 次可选方向光方程，总上界 21 次 PBR_Equation。

清晰/模糊环境采样也不是引擎式预过滤 cubemap：20 个方向每个都分别采通道 2、3，共 40 次 cubemap 采样，再按方向偏角混合；清晰图先 pow(2.2)，模糊图保持原值，两者再做任意 HDR 高亮重映射。Image 还执行 6 次 Buffer B 三向采样、1 次背景清晰 cubemap 采样以及通常 2 次 Buffer A 采样，所以普通非原点像素最坏为 49 次纹理采样；原点状态像素少一次 UI 采样，为 48 次。

6. 后处理与 UI 在不同意义的颜色空间中拼接。 环境先经过各自不一致的幂次“线性化”和 HDR 重映射，球面结果乘暗角后统一做 pow(0.4545)；这里没有标准分段 sRGB、ACES 或曝光控制。Buffer A 的 UI RGB 随后才按 alpha 混入，因此 UI 保持显示颜色，而不是参与 HDR 光照。这个顺序适合工具界面，但不能视为严格线性工作流。

#### 难点效果怎样形成

球面的粗糙金属感由三层共同形成：Buffer B 的低频噪声导数让反射模糊度成片变化，alpha 划痕制造细而亮/暗的局部粗糙变化，20 个方向的双 cubemap 采样把理想镜面扩成稳定但带图案的反射瓣。复折射率给反射染上铝色，清晰/模糊图之间的角度混合则掩盖了没有标准 mip 预过滤的资源限制。

把 roughnessBuffer.w 替换为 0，并删除 Buffer B 中五组 scratchTex 累加后，球体轮廓、环境内容和大尺度粗糙变化仍在，但细长划痕造成的反射破碎会消失；再把 15 个固定样本循环关闭，只剩 5 个伪随机样本，反射仍大致跟随环境，却会出现更明显的空间颗粒和方向欠采样。两项验证分别定位“材质纹理细节”和“积分稳定性”的来源。

**独特亮点**

没有预滤波 cubemap 时，可用 importance sampling 近似粗糙反射。；材质控制 UI 可以单独放在 buffer，并用第一个像素持久化滑杆值。；roughness 不只是标量，和 triplanar scratch/noise 结合后材质可信度会明显提升。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

**边界与注意**

- 源码标注 Creative Commons Non-commercial license。
- 依赖两张 cubemap、噪声纹理和 roughness buffer；不是纯程序材质。

### #893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例

- 原站：https://www.shadertoy.com/view/XlKSDR
- 深读：[doc](../../../01-深读源文档/逐篇分析/XlKSDR-Physically-based_SDF.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 参考，优先级 95
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Diffuse、Specular、Rim 与经验补光、曝光、Tone Mapping、Gamma 与调色、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA，近似显示空间，Alpha=1
核心数据
    相机位置：三维位置，世界空间
    主观察射线：单位方向，世界空间
    场景样本：记录，含平面/球体并集的带符号距离与材质编号
    主命中：记录，含沿射线距离与材质编号；预算耗尽没有独立失败状态
    表面几何：记录，含世界空间命中点与单位法线
    材质参数：记录，含线性 RGB 基色、感知粗糙度与金属度
    线性颜色：线性 RGB，由直接光与近似间接光相加

引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f查询平面球体并集（源码 scene）(世界点: 三维位置<世界空间>) -> 场景样本
    返回地面平面(材质1)与半径0.4球体(材质12)中距离较小的样本

函数 f沿射线追踪场景（源码 traceRay）(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>) -> 主命中
    行进距离 = 0.02；材质编号 = -1
    [1] 最多循环 1000 次:
        场景样本 = f查询平面球体并集(射线起点 + 行进距离 * 射线方向)
        如果场景样本.距离 < 0.002 或行进距离 > 20: 结束循环
        行进距离 += 场景样本.距离；材质编号 = 场景样本.材质编号
    如果行进距离 > 20: 材质编号 = -1
    返回 (行进距离, 材质编号)

函数 f恢复法线并追踪软阴影(命中点: 三维位置<世界空间>, 灯光方向: 单位方向<世界空间>) -> (法线: 单位方向<世界空间>, 阴影可见度: 权重<0..1>)
    [2] 法线 = 用三个轴正负偏移的六次场查询估计梯度
    阴影可见度 = 沿灯光方向最多推进1000次、最远2.5世界单位，并累计 min(可见度, 10*距离/行程)
    返回 (法线, clamp(阴影可见度, 0, 1))

函数 f计算直接微表面光(法线: 单位方向<世界空间>, 视向: 单位方向<世界空间>, 灯光方向: 单位方向<世界空间>, 材质参数, 阴影可见度: 权重<0..1>) -> 直接光: 线性RGB
    线性粗糙度 = 感知粗糙度^2；漫反射色 = (1 - 金属度) * 基色
    基础反射率 = mix(0.04, 基色, 金属度)
    [3] 分布项 = GGX；可见性项 = 高度相关 Smith；菲涅耳项 = Schlick
    漫反射项 = Burley(线性粗糙度) * 漫反射色
    返回 (漫反射项 + 分布项 * 可见性项 * 菲涅耳项) * 2 * 阴影可见度 * max(dot(法线, 灯光方向), 0)

函数 f拼接近似间接光(命中点: 三维位置<世界空间>, 法线: 单位方向<世界空间>, 主观察射线: 单位方向<世界空间>, 材质参数) -> 间接光: 线性RGB
    反射方向 = normalize(reflect(主观察射线, 法线))
    [4] 反射命中 = f沿射线追踪场景(命中点, 反射方向)
    间接漫反射 = 漫反射色 * f计算一阶球谐辐照度(法线) / 圆周率
    间接镜面色 = 反射命中时只取目标材质基色，否则取反射方向的天空渐变
    分裂和系数 = f近似Karis分裂和DFG系数(感知粗糙度, abs(dot(法线, -主观察射线)))
    返回 间接漫反射 + 间接镜面色 * (基础反射率 * 分裂和系数.x + 分裂和系数.y)

函数 f映射雾化并编码显示(线性颜色: 线性RGB, 主命中距离: 距离<世界单位>) -> RGB颜色<近似显示空间>
    [5] 映射颜色 = f应用ACES有理式近似(线性颜色)
    雾权重 = 1 - exp2(-0.011 * 主命中距离^2)
    返回 mix(映射颜色, 固定雾色, 雾权重)^(1/2.2)

顶层流程
    屏幕坐标 = 把当前像素转换为保持宽高比的中心坐标
    相机位置, 主观察射线 = f构造环绕球体的世界空间相机(屏幕坐标, 时间)
    天空颜色 = (0.65, 0.85, 1) + 主观察射线.y * 0.72
    主命中 = f沿射线追踪场景(相机位置, 主观察射线)
    如果主命中.材质编号 <= 0: 线性颜色 = 天空颜色
    否则:
        命中点 = 相机位置 + 主命中.沿射线距离 * 主观察射线
        法线, 阴影可见度 = f恢复法线并追踪软阴影(命中点, 固定灯光方向)
        材质参数 = f按编号读取棋盘地面或暗红球材质(命中点, 主命中.材质编号)
        直接光 = f计算直接微表面光(法线, -主观察射线, 固定灯光方向, 材质参数, 阴影可见度)
        间接光 = f拼接近似间接光(命中点, 法线, 主观察射线, 材质参数)
        线性颜色 = 直接光 + 0.64 * 间接光
    最终颜色 = (f映射雾化并编码显示(线性颜色, 主命中.沿射线距离), 1)
```

#### 逻辑梳理

一句话心智模型：先用极简球体与平面得到稳定命中，再把直接微表面光、低频环境光和一条锐利反射射线拼成 PBR 教学骨架，最后统一映射与雾化。

1. 建立相机射线与极简距离场。 唯一 Image Pass 接收像素、屏幕尺寸和时间，没有纹理或上一帧状态。像素经环绕相机变成世界空间主射线，场景查询返回平面或球体的带符号距离与材质编号；这两项是后续几何、材质和显示步骤的共同起点。
2. 追踪主命中并保留失败语义。 追踪器从 0.02 世界单位开始最多推进 1000 次，产出行程与材质编号。超出 20 才明确标为未命中并使用天空；预算耗尽没有独立失败状态，且材质在推进后才更新，可能误报未收敛或携带前一次查询编号。
3. 恢复表面几何与阴影。 主命中有效时，行程被转换为世界空间命中点。六次场查询估计法线，再沿固定灯光执行最多 1000 次、最远 2.5 单位的软阴影追踪，输出法线与可见度供直接光使用；这一阶段占据主要场查询成本。
4. 给地面和球接入直接 BRDF。 材质编号产生棋盘或暗红基色及 0.1/0.2 粗糙度，GGX、相关 Smith、Schlick 和 Burley 合成直接光。当前两个分支的金属度始终为 0，漫反射也没有严格按 Fresnel 分走能量，所以产出是方程骨架而非完整材质验证。
5. 拼接低频间接漫反射。 已有法线和非金属漫反射色后，一阶球谐按法线输出低频环境辐照度。它为背光面补充环境亮度，并把结果交给统一间接光合成；这种低阶近似不包含环境中的高频方向细节。
6. 用锐利二次射线近似间接镜面。 同一命中点沿理想反射方向再次追踪，命中时只取材质基色，逃逸时取天空；Karis DFG 拟合再按粗糙度、视角和基础反射率缩放该颜色。它能形成棋盘或天空反射，但没有环境 mip 预过滤、粗糙方向积分或反射起点法线偏移，粗糙度不会真正展宽反射。
7. 映射、雾化并写出画面。 直接光与 0.64 倍近似间接光形成线性颜色，源码先应用 ACES 近似，再按主射线距离在已映射颜色中混入雾色，最后执行幂律显示编码。画面获得柔和高光和蓝雾，但雾不在线性 HDR 辐亮度中合成，未命中的远距离天空也会被强雾化。

#### 关键算法

1. 两次共享同一 SDF 追踪器。 主命中与理想反射命中都复用 SDF 光线步进与几何缓冲 的骨架，源码 traceRay 从 t=0.02 开始，最多查询 scene 1000 次，以 hit.x<0.002 或 t>20 停止。超出 20 才明确写成未命中；若第 1000 次预算耗尽但仍未超过 20，函数会保留最后一次推进前的材质编号，可能把未收敛误报为命中。material 又是在推进后才更新，因此命中时携带的是前一次查询的材质；本场只有相隔很远的球和平面，通常不会显露该滞后一拍问题。

2. 几何法线和软阴影仍是距离场查询。 normal 对三个轴各做正负偏移，共调用 scene 6 次；shadow 最多再调用 1000 次，以 h<0.001 返回全遮挡、t>=2.5 离开，并用 min(hit, 10h/t) 保留半影。一个实际命中的像素最坏调用链是主追踪 1000 次、法线 6 次、阴影 1000 次、反射追踪 1000 次，共 3006 次 scene；任一追踪提前命中或越界都会降低实际成本。阴影循环若耗尽预算则直接返回当前 hit，没有独立的“预算失败”状态。

3. 直接光确实有 D、V、F，但不是完整材质覆盖。 对照实时微表面直接光的 D/F/V 分项与金属度分流，源码令感知粗糙度为 \(r\)，传给微表面函数的是 \(\alpha=r^2\)。D_GGX 给法线分布 \(D\)，V_SmithGGXCorrelated 直接给已经包含分母的相关 Smith 可见性 \(V\)，F_Schlick 用 \(F=F_0+(1-F_0)(1-V\cdot H)^5\) 给 Fresnel，镜面项为 \(D V F\)。漫反射是 baseColor * Fd_Burley，最后整体乘灯强、阴影和 \(N\cdot L\)；本实现也把 \(r^2\) 而非常见的感知粗糙度 \(r\) 传入 Burley 的 f90。源码虽然声明 metallic 并按 mix(0.04, baseColor, metallic) 组织 \(F_0\)，但两个材质分支都没有把它改成 1，所以当前画面全部是金属度 0；同时漫反射没有乘 (1-F) 做严格能量分配。这里没有 BSDF 采样方向、PDF、路径 throughput 或 MIS，只是在一个确定灯光方向上直接求值 BRDF。

4. 间接光是“球谐 + 锐利二次射线 + DFG 系数”的拼接。 这是Split-sum 镜面 IBL 的预过滤环境与 DFG 查找的边界变体。Irradiance_SphericalHarmonics 只保留常数项和法线 xyz 的一阶线性项，提供低频漫反射辐照度。镜面方向只追一条理想反射射线，命中后取棋盘或暗红纯色，未命中取天空；PrefilteredDFG_Karis(roughness, NoV) 返回 (A,B)，再计算 indirectSpecular * (F0*A+B)。名称中的 Prefiltered 只指 DFG 的拟合系数：场景颜色没有 cubemap、mip 预过滤或粗糙反射方向积分，因此粗糙度不会把二次反射本身展宽。二次射线也没有按法线另加偏移，只依赖追踪器内部固定的 t=0.02 起步，在更小尺度场景中存在自相交边界。

5. 显示链的执行顺序会改变雾的物理含义。 Tonemap_ACES 是 Narkowicz 的有理式近似，随后才在已映射颜色与雾色间插值，最后执行 pow(1/2.2)。因此雾不是在线性 HDR 辐亮度里合成，OECF_sRGBFast 也只是幂律近似，不是分段 sRGB OETF。未命中时 traceRay 通常带回大于 20 的距离，所以天空同样会被强雾化；这正是画面统一偏柔和的来源之一。

#### 难点效果怎样形成

球体的“PBR 感”来自四层同时成立：简单而稳定的球面法线提供连续 \(N\cdot H\)，GGX/Smith/Schlick 形成集中且有掠射变化的高光，软阴影把球压在地面上，低频球谐与二次反射又填回暗部。棋盘反射并非环境贴图或多反弹结果，而是理想反射方向第二次命中地面后直接读取棋盘基色；它清楚，但不随粗糙度模糊。

可验证地关闭 Fr = (D*V)*F：球和平面几何、Burley 漫反射、阴影、雾和棋盘格仍在，但紧致高光与掠射亮边消失；再关闭 indirectSpecular，直接高光仍保留，球上的棋盘/天空反射色才会消失。这个分层能证明画面的“亮斑”和“反射图案”来自两条不同代码路径。

**独特亮点**

复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。；BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。；对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 只有单 image pass，缺少真实环境贴图，间接光主要来自解析近似。

### #375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

- 原站：https://www.shadertoy.com/view/lscBW4
- 深读：[doc](../../../01-深读源文档/逐篇分析/lscBW4-Old_watch_IBL_.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 封顶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：预计算缓存、昂贵查询复用与加速层、光学界面、折射、Fresnel 与全反射、镜面反射、环境贴图与二次射线、包围代理、分层查询与混合加速
- Pass/Input：pass buffer 2，common 1，image 1；input buffer 4，texture 3，cubemap 1；预览 完整可预览

**为什么读它**

一个多 pass 的 PBR 怀表静物 shader。几何由 Common 中的 SDF 怀表、表链、铅笔和桌面组成，材质由 albedo、roughness、metallic 和 AO 控制；Image pass 使用 cubemap IBL、Fresnel、BRDF LUT 和玻璃反射渲染出近似真实的金属怀表。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间与鼠标：标量<秒> + 二维位置/按键状态<像素空间>
    Buffer A/B 上一帧：状态采样器，分别缓存表面图与 BRDF LUT
    字体图集、噪声纹理、木纹纹理：二维采样器，用于表盘/粗糙度/材质；本地媒体均缺失
    环境立方体贴图：采样器，提供漫反射与镜面 IBL；本地媒体缺失

输出
    最终颜色：RGBA，每个子样本先色调映射、再空间平均的显示颜色

核心数据
    Buffer A 表面缓存：帧间状态，R=表盘明度，G=玻璃粗糙度，(0,0)=分辨率元数据
    Buffer B BRDF LUT：帧间状态，RG=split-sum A/B 系数，横轴=N·V，纵轴=粗糙度
    相机射线：三维位置 + 单位方向，世界空间
    实体命中：记录，含世界空间距离、位置与材质标识；预算耗尽时没有独立失败标记
    材质记录：含线性 RGB 基色、世界法线、0..1 AO/粗糙度与0/1金属标识
    玻璃命中：记录，独立椭球反射覆盖层，不含折射、介质传输或吸收

顶层流程
    Pass/Module 依赖 = Common(共享SDF/材质函数) -> Buffer A(表盘/玻璃缓存) + Buffer B(BRDF LUT) -> Image(2x2子样本IBL静物)
    [1] 如果 Buffer A 元数据的分辨率失效且字体/噪声资源尺寸有效: Buffer A 当前帧 = f生成表盘明度与玻璃粗糙缓存(当前像素, 字体图集, 噪声纹理, 屏幕尺寸)
    否则: Buffer A 当前帧 = Buffer A 上一帧同像素
    [2] 如果 Buffer B 元数据的分辨率失效: Buffer B 当前帧.rg = f积分百二十八样本SplitSum查找系数(当前像素, 屏幕尺寸)
    否则: Buffer B 当前帧 = Buffer B 上一帧同像素
    相机 = f由鼠标或时间建立环绕静物相机(鼠标, 时间)
    对 2x2 个子像素:
        相机射线 = f由子像素建立世界射线(当前像素, 子像素偏移, 屏幕尺寸, 相机)
        [3] 实体命中 = f用包围盒启用怀表与铅笔细节跟踪(相机射线, 主跟踪最多48步)
        子样本线性颜色 = RGB(0,0,0)
        如果 实体命中有效:
            [4] 材质记录 = f由几何标识重建表面与材质(实体命中, 木纹纹理, Buffer A 当前帧, 法线查询4次, AO查询6次)
            [5] 子样本线性颜色 = f用环境LOD与LUT合成SplitSum光照(材质记录, 相机射线, 环境立方体贴图, Buffer B 当前帧) * f计算静物经验距离权重(实体命中.位置)
        [6] 玻璃命中 = f用解析球区间跟踪椭球玻璃(相机射线, 最多24步)
        如果 玻璃命中有效且比实体更近: 子样本线性颜色 = f以菲涅耳环境反射覆盖玻璃层(子样本线性颜色, 玻璃命中, Buffer A 当前帧, Buffer B 当前帧, 环境立方体贴图)
        [7] 子样本显示颜色 = f应用非负截断与有理式色调映射(子样本线性颜色 - 0.004)
        累计子样本显示颜色
    最终颜色 = RGBA(累计子样本显示颜色 / 4, 1)

关键子过程
    函数 f积分百二十八样本SplitSum查找系数(像素: 二维位置<像素空间>, 尺寸: 二维尺寸) -> 查找值<RG=A/B系数>
    函数 f用包围盒启用怀表与铅笔细节跟踪(射线: 三维位置+单位方向<世界空间>, 主跟踪最多步数: 标量) -> 命中记录<实体或未命中>
        包围盒只决定是否评估昂贵部件；48 步耗尽但未越过远端时，源码可返回最后距离与旧材质标识
    函数 f用解析球区间跟踪椭球玻璃(射线: 三维位置+单位方向<世界空间>, 最多步数: 标量) -> 命中记录<反射罩层或未命中>
        24 步耗尽但仍在区间内时缺少失败标记；且交点用怀表局部空间，法线查询却直接使用世界点，空间不严格一致
```

#### 逻辑梳理

一句话心智模型：先把表盘纹理和 split-sum 查找表缓存起来，再用包围盒限定的距离跟踪找到静物材质，最后用环境反射覆上一层简化玻璃罩。

1. 让 Common 统一几何与材质语义。 Common 不输出纹理，它将 SDF、坐标变换、材质标识、跟踪和材质函数交给 Buffer 与 Image 共用。这建立了后续两张缓存与主渲染的共同协议，实际像素产物仍只来自 Buffer A、Buffer B 和 Image。
2. 按分辨率缓存表盘和玻璃数据。 Buffer A 比较上一帧元数据与当前尺寸，失效时才用字体与噪声重建 R 表盘明度和 G 玻璃粗糙度，否则逐像素复制历史。产出的表面缓存供材质与玻璃阶段查询；它不感知代码常量或资源内容变化，且本地字体/噪声媒体缺失。
3. 预积分环境镜面查找表。 Buffer B 也只在分辨率失效时重算，对每个 (N·V, roughness) 用 128 个 Hammersley/GGX 方向累积 split-sum A/B 系数。产出的 RG LUT 供实体和玻璃共用，将运行时镜面积分变成一次查表；这是专用推导后的估计式，不是通用路径积分。
4. 用粗代理决定是否展开复杂几何。 Image 的每条子像素射线先变到怀表和铅笔局部空间，与各自包围盒求交，然后在桌面远近区间内最多做 48 步场景查询。产出的实体距离与材质标识供表面重建；包围盒只是昂贵查询的开关，而 48 步耗尽没有独立未命中语义。
5. 把材质标识转为线性表面参数。 上一步的命中点先用 4 次完整场查询估计法线、用 6 次查询估计 AO，再按桌面、铅笔、表盘、指针或表壳读木纹与 Buffer A。产出的基色、法线、AO、粗糙度与金属标识供 IBL 使用；本地木纹缺失会让桌面与木质铅笔无法按原资源还原。
6. 用 cubemap LOD 近似 split-sum IBL。 上一步的法线以固定高 LOD 读取漫反射环境，反射方向以 roughness*8 LOD 读镜面环境，再用 Buffer B A/B 系数合成。输出的线性颜色还乘经验距离权重；没有直接灯光，cubemap 的高实感重映射与 LOD 也只是视觉近似，且本地 cubemap 缺失。
7. 将玻璃作为更近的反射罩层。 实体颜色已完成后，同一射线再在代理球区间内最多跟踪 24 步椭球；若比实体更近，就用 Buffer A 粗糙度、LUT 和环境反射覆盖底色。这产生玻璃亮边却不生成折射、第二界面或吸收；法线查询与交点的坐标变换也不严格一致。
8. 在每个子样本内先完成显示变换。 四条 2x2 子像素射线各自完成实体、玻璃与有理式色调映射，然后才平均为最终像素。画面因而获得几何边缘抗锯齿，但非线性色调映射发生在空间滤波之前，这是最终亮度与成本语义的一部分。

#### 关键算法

1. 两张辅助纹理是“按分辨率失效”的跨帧缓存。 Buffer A 的通道 0 是上一帧自身，通道 1 是字体图集，通道 2 是噪声纹理。resolutionChanged 比较上一帧 (0,0).r 与当前宽度；资源有效时满足 fragCoord.x/y<1.5 的左下元数据像素写 floor(iResolution.xyxy)，其他像素生成表盘和玻璃粗糙度。按像素中心坐标 0.5、1.5……解释，严格小于 1.5 实际只覆盖第一个像素。表盘最多调用 printChar 14 次，即 14 次字体采样，另有表盘脏污和玻璃粗糙度各 1 次噪声采样，加上一次历史检查，重算像素最多 17 次纹理读取；缓存帧则是一次检查加一次历史复制。缓存只感知分辨率，代码常量或资源内容变化不会主动失效。

2. Buffer B 预积分的是 split-sum 的几何/Fresnel 部分。 本例接入Split-sum 镜面 IBL 的预过滤环境与 DFG 查找。对每个 \((N\cdot V,r)\)，IntegrateBRDF 固定 \(N=(0,0,1)\)，由 128 个 Hammersley 点按 GGX NDF 采样半向量 \(H\)，反射得到 \(L\)，再累计
\[
G_{vis}=\frac{G\,(V\cdot H)}{(N\cdot H)(N\cdot V)},\quad
A\mathrel{+}=(1-F_c)G_{vis},\quad B\mathrel{+}=F_cG_{vis},
\]
其中 \(F_c=(1-V\cdot H)^5\)，\(G\) 是 Schlick-Smith 几何项。NDF 只出现在 GGX 重要性采样中；导出的 LUT 不保存 \(D\)。代码没有显式 PDF，因为这是 split-sum 推导后的专用估计式，不是通用 BRDF*cos/PDF 路径积分，也没有 throughput 或 MIS。接近 \(N\cdot V=0\) 时分母数值敏感，实际纹素中心避免了严格的零。

3. 包围盒只决定整条射线是否启用细节。 castRay 接入 粗代理筛选后的局部高精度距离查询：相机射线先变到怀表局部空间，对怀表盒和铅笔盒各求交一次，未相交时后续所有 map 查询都跳过对应部件。主循环再复用 SDF 光线步进与几何缓冲，最多 48 次，以 distance < 0.00025*t 或离开 [tmin,tmax] 停止。若 48 次预算耗尽但没有超过远端，源码没有单独失败标记，仍可能返回最后的 t 和前一次推进记录的材质编号。

实体命中后 calcNormal 再调用完整 map 4 次，calcAO 再调用 6 次，因此每条子像素射线最多 58 次实体场查询；2×2 AA 最多 232 次。代理只用于主追踪，法线和 AO 强制把 watchIntersect/pencilIntersect 设为真，避免把包围盒当真实表面。表链没有盒筛选，只在查询点 z>1.1 时展开。实体和玻璃都未命中时 render 保持初始黑色，cubemap 不作为背景输出。

4. 材质系统把几何编号转换成线性着色参数。 getMaterialProperties 先以四点差分重建世界法线、六次沿法线采样算 AO，再对通道 1 木纹做 3 次三向采样。桌面、木质铅笔或表盘分支最多再取 1 次纹理；Buffer A 的 R 只在表盘分支使用。金、银和金属笔箍令 metallic=1，并以噪声同时压暗 albedo、提高 roughness；其他材质保持电介质。最终 AO 和 roughness 都钳制到 [0,1]。这套参数没有法线贴图，微表面粗糙只改变 IBL，不改变 SDF 几何法线。

5. Image 使用 split-sum IBL，而不是逐灯 Cook-Torrance。 先令 \(F_0=m\,albedo+(1-m)0.04\)，粗糙度修正 Schlick 得 \(F\)，于是 \(k_S=F\)、\(k_D=(1-F)(1-m)\)。镜面为
\[
L_s=L_{prefilter}(R,r)\,[F\,A(N\cdot V,r)+B(N\cdot V,r)],
\]
漫反射为 albedo * irradiance(N)，最后 (kD*diffuse + specular)*ao，随后还乘 max(0,min(1.1,10/dot(pos,pos))-0.15) 这一经验距离衰减。每次实体着色采 cubemap 两次、BRDF LUT 一次；没有直接光、路径 bounce、PDF、throughput 或 MIS。源码所谓预过滤并非真实 HDR 卷积：漫反射固定取 LOD 6.75，镜面取 roughness*8，并分别做 pow(3)、pow(4.5)*6.5 的经验 HDR 重映射，所以结构正确而输入近似。

6. “玻璃”只是独立反射覆盖层。 castRayGlass 先与半径 1 的代理球解析求近远区间，再对扁椭球最多查询 mapGlass 24 次；命中后四点差分又查询 4 次，所以每条射线最多 28 次玻璃场查询，四个 AA 子样本最多 112 次。代理球未相交或步进越过远端时返回 -1；若 24 次预算耗尽但仍在区间内，则没有失败标志，会把当前 t 当成玻璃命中。玻璃从 Buffer A 的 G 取 roughness，再采一次 cubemap 和一次 LUT，按 col*(1-(F*A+B))+prefiltered*(F*A+B) 覆盖实体色。实体材质最多读取 4 次纹理、环境光 3 次、玻璃 3 次，因此实体与玻璃同时命中的一个子样本最多 10 次纹理读取，四个 AA 子样本最多 40 次。castRayGlass 在怀表局部空间求交，但 calcNormalGlass 对传入的世界点直接调用 mapGlass，没有重做 CLOCK_ROT_X/Y，所以玻璃法线与交点空间并不严格一致。它也没有折射向量、第二界面、介质 IOR、Beer 吸收或透射阴影，视觉上是带粗糙反射的透明罩，而非完整玻璃 BSDF。

7. 抗锯齿和显示变换的顺序同样是实现边界。 每个子样本在 render 内先执行 max(col-0.004,0) 和有理式曲线 (c*(6.2c+0.5))/(c*(6.2c+1.7)+0.06)，主函数再平均四个结果；这意味着非线性色调映射发生在空间滤波之前。源码没有曝光、ACES 或标准分段 sRGB OETF，cubemap/木纹则用各自经验幂次进入近似线性域。默认关闭的 P_MALIN_AO 分支是死路径；只有定义宏时才会沿反射方向额外调用 6 次 AO 场查询。

#### 难点效果怎样形成

怀表的产品级质感不是单个 BRDF 公式造成的。低层是细分材质编号和局部 SDF 轮廓，中层是木纹、表盘缓存、金属噪声粗糙度和 AO，高层才是 F0/metallic 的颜色分工、cubemap LOD 的模糊反射与 BRDF LUT 的掠射响应；最外面再叠一层独立玻璃 Fresnel，表盘才既可读又有罩面反光。

把 Image 中 envBRDF 固定替换为 vec2(1,0)：怀表几何、材质基色、cubemap 模糊层级和金属/非金属区别仍在，但粗糙度与视角共同决定的镜面幅度、尤其掠射边缘会失真；关闭 castRayGlass 后，实体 PBR 与表盘内容完全保留，表盘上方移动的环境亮边和罩面分离感消失。两项删层分别验证 LUT 和玻璃覆盖不是同一效果。

**独特亮点**

复杂静物适合把 geometry/material 放 Common，把 BRDF LUT 和贴图生成放 buffer。；SDF map 中用 bounding/条件开关可减少无关细节评估。；PBR IBL 的基本结构是 diffuse irradiance + prefiltered specular + BRDF integration。；玻璃可以单独 raycast 一层，再用 Fresnel 与环境反射混合。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件

**边界与注意**

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 环境贴图预过滤是近似做法，作者明确说明不是严格符合 UE4 IBL 流程。
- 几何和材质都为怀表静物定制，泛化到其他产品需要大量重建。

### #442 Single Scattering / 均匀介质单次散射教学 shader

- 原站：https://www.shadertoy.com/view/ltj3zW
- 深读：[doc](../../../01-深读源文档/逐篇分析/ltj3zW-Single_Scattering.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 进阶，优先级 94
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：景深、CoC、Bokeh 与镜头采样、运动模糊、重投影与时域屏幕效果、Monte Carlo 方向采样与重要性分布
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

Single Scattering 是一个均匀介质单次散射教学 shader。它在一个含球体、地面和两个球形光源的场景中，用 equiangular sampling 估计沿视线的体积散射，同时对表面做直接光 BRDF 采样，并通过多样本累积实现景深和运动模糊。适合学习体积采样和小光源附近的散射降噪思路。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒；每个像素覆盖[iTime, iTime+0.05]的抖动窗口
    地面纹理：采样器，通道0，mipmap与重复寻址；只为地面表面提供RGB
    球体纹理：采样器，通道1，mipmap与重复寻址；提供普通球RGB并推导镜面比例

输出
    最终颜色：RGBA，显示空间；RGB为8个当前帧子样本的算术平均后伽马校正，A固定为1

核心数据
    子样本场景：当前像素内的瞬时配置；含相机、两个球光、普通球和地面，不跨帧保存
    相机射线：射线记录，世界空间；包含镜头抖动后的起点与单位方向
    最近命中记录：记录，世界空间；含点、法线、UV、材质编号和距离，无命中时距离被写为10000
    表面辐射：线性RGB估计；发光球自发光或两个球光直接光的平均值
    等角粒子样本：记录，含相机射线上的距离与距离PDF；每个光源每个子样本只有一个
    近似体积项：线性RGB估计；常量0.01乘可见球光并除PDF，不含完整介质传输
    累计颜色：线性RGB，当前像素内跨8个子样本累加，无历史帧状态

顶层流程
    f初始化两个球光普通球地面材质与45度相机(地面纹理, 球体纹理)
    累计颜色 = (0, 0, 0)
    对子样本编号0..7：
        子样本场景 = f在时间分层内更新相机光源与球体(子样本编号, 时间)
        相机射线, 分层随机数 = f生成像素与镜头抖动射线(当前像素, 屏幕尺寸, 子样本编号, 子样本场景)
        最近命中记录 = f测试解析场景最近交点(相机射线, 最小距离0)

        如果最近命中记录有效：表面辐射 = f估计命中表面的球光直接辐射(最近命中记录, 子样本场景)
        否则：表面辐射 = (0, 0, 0)

        近似体积项 = (0, 0, 0)
        对两个球光中的每一个：
            粒子距离, 距离PDF = f按光心做等角距离采样(相机射线, 最近命中记录.距离, 分层随机数, 当前球光.中心)
            粒子点 = 相机射线.起点 + 粒子距离 * 相机射线.方向
            可见球光项 = f在粒子点按球光立体角采样并测试可见性(粒子点, 当前球光, 子样本场景)
            近似体积项 += 0.01 * 可见球光项 / 距离PDF
        近似体积项 /= 2
        累计颜色 += 表面辐射 + 近似体积项

    输出(pow(累计颜色 / 8, 1 / 2.2), 1)

关键子过程
    [1] 函数 f在时间分层内更新相机光源与球体(
        子样本编号: 整数<0..7>,
        时间: 标量<秒>
    ) -> 子样本场景: 瞬时配置<当前像素子样本>
        在[iTime, iTime+0.05]的第n个时间分层中抖动相机位置与目标、光源0和普通球高度
        光源1与地面保持固定；该瞬时配置只供本次子样本使用

    [2] 函数 f测试解析场景最近交点(
        射线: 射线记录<世界空间>,
        最小距离: 距离<世界单位>
    ) -> 最近命中记录: 记录<点、法线、UV、材质编号、距离>
        固定测试两个半径0.1的发光球、一个半径1的普通球和y=-1地面，保留最近有效交点
        无命中时仍返回无效材质记录，并把距离写成10000而不是调用方初值100

    [3] 函数 f估计命中表面的球光直接辐射(
        命中记录: 记录<世界空间表面数据>,
        子样本场景: 瞬时配置
    ) -> 表面辐射: 线性RGB估计
        若命中发光球：直接返回其发光颜色
        否则对两个球光各按其对着色点的立体角均匀采样一个方向并发射阴影射线
        只有最近阴影命中距离近似等于目标球光交点距离时，才计算GGX/Torrance-Sparrow与Lambert项
        两个光源贡献最后除以2，是平均而非能量求和

    [4] 函数 f按光心做等角距离采样(
        相机射线: 射线记录<世界空间>,
        最大距离: 距离<最近表面或无命中时10000>,
        随机数: 权重<0..1>,
        光心: 三维位置<世界空间>
    ) -> (粒子距离: 距离<世界单位>, 距离PDF: 概率密度<每世界单位>)
        求无限射线上离光心最近的参数delta与垂距D
        在起点角atan((0-delta)/D)和终点角atan((最大距离-delta)/D)之间均匀采样，再用tan还原射线距离
        返回D / ((终点角 - 起点角) * (D^2 + (粒子距离-delta)^2))
        射线穿过光心使D=0时源码没有除零保护；球光半径不参与该距离分布

    [5] 函数 f在粒子点按球光立体角采样并测试可见性(
        粒子点: 三维位置<世界空间>,
        球光: 球形光源记录,
        子样本场景: 瞬时配置
    ) -> 可见球光项: 线性RGB估计
        在球光面向粒子点的立体角内取一个方向样本，并用最近交点验证目标球光可见
        返回光源强度除方向PDF；外层只再乘0.01并除距离PDF
        没有相函数、相机段/光源段Beer透射、空间密度或多次散射，因此不是完整单次散射方程

    [6] 函数 f生成并平均八个多效子样本(
        当前像素: 二维位置<像素空间>,
        屏幕尺寸: 二维尺寸<像素>,
        时间: 标量<秒>
    ) -> 平均辐射: 线性RGB估计
        固定8次循环共同承担屏幕抗锯齿、镜头景深、场景运动模糊与随机光照估计
        屏幕x与时间分层，屏幕y普通随机；两个球光共用同一个等角随机数
        镜头圆盘角只覆盖[0,1)弧度且镜头半径被乘两次，实际最大位移约0.01
```

#### 逻辑梳理

一句话心智模型：每个像素用8个抖动子样本同时估计解析表面的球光直接照明和沿视线靠近光心的等角粒子贡献，再把两条结果平均成带雾、景深与运动模糊的画面。

1. 准备子样本场景与材质。 单一Image Pass接收像素、时间和两张重复纹理，地面从通道0取色，普通球从通道1取色并推导镜面比例；每个子样本又在0.05秒窗口的一个时间分层内更新相机、光源0和普通球。产出的瞬时场景交给射线生成，体积路径本身不读取纹理，也没有跨帧历史。
2. 生成八条多效相机射线。 上一步的相机配置为每像素固定产生8个镜头射线，屏幕x和时间分层而屏幕y普通随机；这些射线共同承担抗锯齿、景深、运动模糊与随机积分。圆盘角只覆盖0到1弧度且镜头半径重复相乘，产出的实际孔径约0.01，这一源码缺陷会缩小并偏置景深形状。
3. 求解析场景的最近表面。 每条射线固定测试两个半径0.1的发光球、一个半径1的普通球和y=-1地面，产出最近点、法线、UV、材质编号与距离。该距离既限制表面可见性，也成为等角采样终点；无命中时源码把它改写为10000，因而体积采样区间远大于调用方原先的100。
4. 估计表面直接辐射。 已有命中若属于发光球便直接返回发光色，否则对两个球光各取一个立体角方向样本，以阴影射线确认目标光可见，再计算GGX/Torrance-Sparrow和Lambert项。产出的两个贡献除以2后成为表面辐射；这是光源平均而非求和，新增光源会改变归一化和画面能量。
5. 估计靠近球光的视线贡献。 同一相机射线对每个球光用光心构建等角距离分布，只取一个粒子点，再为该点取一个球光立体角样本并做可见性测试；常量0.01除以两个PDF后形成近似体积项。等角分布把样本集中到小光源附近以降低方差，但两个光源共用同一随机数，且射线穿过光心时垂距为0没有保护。
6. 平均并明确模型边界。 每个子样本把表面辐射与近似体积项相加，8次累积做算术平均和伽马后输出；典型非发光表面最多约40次完整场景查询/像素。雾光没有相函数、相机段或光源段Beer透射、空间密度和多次散射，所以它是展示equiangular sampling的近似估计器，不是物理完整的均匀介质单次散射模型。

#### 关键算法

1. 一套子样本同时承担时间和相机抖动。 updateCamera(si) 在 8 个时间 strata 中选位置与目标，updateScene 独立随机移动光源和球体，屏幕 x 也按 si 分层。genRay 的 Xi1/Xi2 参数未使用，内部重新调用全局 RNG；uniformPointWithinCircle 已传入 lensSize 后，位移时又乘一次 lensSize，实际最大孔径约为 0.1²=0.01。

2. 解析最近命中与材质协议。 raySceneIntersection 每次固定测试 2 个球光、普通球和地面，输出命中位置、法线、UV、材质编号与距离。无命中时它把调用者的距离改写为 10000，所以体积 equiangular 区间不是 Radiance 初始化的 100，而会延伸到 10000。

3. 球光立体角采样的表面直接光。 calcDirectLight 根据 omega=2pi(1-cosMax) 在朝光心圆锥内均匀采样方向，PDF 为 1/omega；阴影射线最近命中距离必须与该球光交点近似相等。evalBRDF 组合 GGX D、Smith G、Schlick F 与漫反射，并乘 N·L。两个球光贡献最后取平均而非求和，因而新增光源会改变归一化语义。

4. Equiangular 距离分布。 sampleEquiAngular 输入相机射线、终点距离、随机数和点光中心近似，输出射线上一个距离及其 PDF。它先求最近点参数 delta 和垂距 D，在 atan((0-delta)/D) 到 atan((tmax-delta)/D) 之间均匀采角，再用正切变回距离。射线恰过光心时 D=0 没有保护，可能产生除零；球形光源也只以光心建立此分布。

5. 粒子点只估计可见球光。 calcLightOnParticle 复用球光立体角采样与阴影测试，外层乘 0.01/particlePdf。代码没有乘各向同性 1/(4pi) 相函数，也没有从相机到粒子、粒子到光源的介质透射，因此不是完整单次散射渲染方程；它主要展示 equiangular 距离采样如何把样本集中到小光源附近。

6. 固定成本的 8×2 估计。 每像素产生 8 条相机射线和 16 个体积粒子；若命中普通表面，还产生 16 个表面球光样本。典型非发光表面每个子样本含 1 次主场景查询、2 次表面阴影查询和 2 次体积阴影查询，最多约 40 次完整场景查询/像素，最后只做算术平均与 gamma，没有跨帧历史。

#### 难点效果怎样形成

- 小球光周围可见雾光来自 equiangular PDF 把视线样本偏向光心最近处。替换成均匀距离采样后估计公式仍可运行，但单样本更常错过高贡献区域，颗粒方差会增大。
- 球体与地面的受光层次来自独立的球光立体角采样、阴影射线和 GGX/Lambert BRDF。删除表面项后只剩悬浮雾光与直接可见发光球，场景几何失去材质明暗。
- 景深与运动拖尾来自 8 个子样本共享孔径、时间和场景随机。固定 frameSta=frameEnd 会去掉运动模糊；把镜头位移归零会让焦外模糊消失，但都不影响 equiangular 体积采样本身。
- 当前雾感不是吸收形成的。加入相机段和光源段 Beer 透射后，远粒子与被厚介质隔开的光会变暗；现有实现删除常量 VOLUME_SCAATTERING 则体积项完全消失，表面直接光保持不变。
- 双光颜色对比来自暖色闪烁光与蓝白光分别采样后平均。删除任一光源会移除对应色雾和表面高光，但由于源码除以固定光源数，亮度对比不能直接解释为物理能量总和。

**独特亮点**

对点光/小球光附近的体积散射，equiangular sampling 往往比均匀距离采样更有效。；表面光照和体积散射可以在同一个 Radiance 函数里分开估计后相加。；用每像素多 sample 同时承担 AA、DoF、motion blur 和随机采样。；球形光源直接按 solid angle 采样，可减少小光源噪点。；体积 demo 可以先从 homogeneous media 开始，再扩展到密度场。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer、#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

**边界与注意**

- 只有单次散射估计，没有多次散射、吸收颜色或空间变化密度。
- 没有 Beer 透射与相函数，严格说并非完整均匀介质积分。
- 采样噪声明显，提高质量需要增加 PIXEL_SAMPLES。

### #541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验

- 原站：https://www.shadertoy.com/view/MlSXzG
- 深读：[doc](../../../01-深读源文档/逐篇分析/MlSXzG-Are_Gee_Be.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 核心，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_blobby_sdf_reflections）
- 技术标签：镜面反射、环境贴图与二次射线、距离场重复、格元实例化与局部坐标、SDF 基元与距离函数语义
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个软融合 RGB SDF 球体的 raymarch 光照实验。它在重复 cell 中放置三颗随时间振荡的彩色球，用 soft-min 融合成 blobby 形体，并叠加 GGX/Fresnel、cone trace AO、雾和多次镜面反射。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    运行配置：RAY_COUNT=1，反射上限=3；景深、运动模糊、GGX重要性采样默认关闭
输出
    最终颜色：RGBA，近似显示空间，Alpha=1
核心数据
    相机位置：三维位置，世界空间，默认=(-500,0,200)
    当前射线：记录，含世界空间起点、单位方向与反射轮次
    格内场景样本：记录，含定制距离估计、线性RGB漫反射色与GGX参数；不是全局严格SDF
    命中记录：记录，含命中类型、沿射线距离、世界空间位置/法线与融合材质
    反射通量：RGB权重，随每次镜面反射按Fresnel衰减
    累计光：线性RGB，汇总最多4轮命中、雾与逃逸天空

引用 公共逻辑::SDF光线步进与几何缓冲

函数 f构造振荡三色软体球群(格内点: 三维位置<重复格局部空间>, 格编号散列: 向量, 时间: 标量<秒>) -> 格内场景样本
    [1] 三颗球 = f按时间双层正弦移动(基础球, 格编号散列)
    绿色样本, 蓝色样本, 红色样本 = f三球距离与材质(三颗球, 格内点)
    [2] 融合01 = f软最小并同步混合材质(绿色样本, 蓝色样本, 动态半径01)
    返回 f软最小并同步混合材质(融合01, 红色样本, 动态半径12)

函数 f查询重复格软体场景（源码 SdfScene）(世界点: 三维位置<世界空间>, 时间: 标量<秒>) -> 格内场景样本
    格编号 = 取得世界点.xy所在的800单位重复格
    [3] 格内点 = 折回中心格；非中心格再按格编号散列偏移
    样本 = f构造振荡三色软体球群(格内点, 格编号散列, 时间)
    样本.距离 += 地面安全带与400高度上限的正距离惩罚
    返回 样本

函数 f求交地面与重复软体球(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 时间: 标量<秒>) -> 命中记录
    地面命中距离 = 解析求射线与z=0平面交点；行进距离 = 0
    最多循环 100 次:
        采样点 = 射线起点 + 行进距离 * 射线方向
        样本 = f查询重复格软体场景(采样点, 时间)
        [4] 行进距离 += min(样本.距离, 到当前重复格边的距离 + 100)
        如果行进距离越过地面命中距离或采样点离开0..400高度: 返回解析地面命中或未命中
        如果 样本.距离 < 1:
            [5] 在已经推进后的点重查中心与+x/+y/+z偏移，输出前向差分法线和中心融合材质
            返回软体球命中
    返回 地面命中或未命中

函数 f计算命中局部光照(命中记录, 当前射线, 时间: 标量<秒>) -> 局部光: 线性RGB
    [6] 太阳可见度 = 沿太阳方向锥追踪最多50步并允许跨格
    环境遮蔽 = 沿法线方向宽锥追踪最多50步且固定在命中格
    返回融合材质的漫反射、GGX高光与两条遮蔽结果

函数 f累积四轮镜面反射(初始射线, 时间: 标量<秒>, 反射上限: 标量<默认3>) -> 累计光: 线性RGB
    当前射线 = 初始射线；累计光 = 0；反射通量 = 1
    对 反射编号 从 0 到 3:
        命中记录 = f求交地面与重复软体球(当前射线.起点, 当前射线.方向, 时间)
        如果命中记录有效:
            局部光 = f计算命中局部光照(命中记录, 当前射线, 时间)
            累计光 += f按高度指数雾衰减本段贡献(局部光, 命中记录.沿射线距离, 反射通量)
            反射通量 *= f计算Schlick反射权重(当前射线.方向, 命中记录.法线)
            当前射线 = 从命中点沿理想反射方向偏移10世界单位的新射线
        否则:
            [7] 累计光 += f计算太阳盘天空与地平薄雾(当前射线.方向) * 反射通量
            反射通量 = 0
    返回 累计光

顶层流程
    屏幕坐标 = 把当前像素转换为保持宽高比的中心坐标
    [8] 初始射线 = f从负X方向相机生成轻微畸变的世界空间射线(相机位置, 屏幕坐标)
    累计光 = f累积四轮镜面反射(初始射线, 时间, 反射上限=3)
    映射颜色 = f执行高亮去饱和与Hejl_Burgess_Dawson色调映射(累计光)
    最终颜色 = (映射颜色 * f计算暗角权重(屏幕坐标) + 1/255量级随机噪声, 1)
```

#### 逻辑梳理

一句话心智模型：先在重复格中把三颗振荡彩球连成带材质的软体，再让一条射线经历最多四轮求交、局部照明与理想镜面反射，最后用雾和后期收束空间感。

1. 固定默认渲染条件并生成主射线。 唯一 Image Pass 接收像素、屏幕尺寸和时间，没有纹理或历史反馈。默认每像素只生成一条从 (-500,0,200) 朝正 X 的轻微畸变射线，景深、运动模糊和 GGX 重要性采样关闭；这条射线是最多四轮求交的初始状态。
2. 把世界折入带随机偏移的重复格。 射线采样点先按 X/Y 平面每 800 单位取格编号，再折回格内，非中心格还施加编号散列偏移。产出的格内点和格标识交给球群构造，使结构重复但不完全整齐；跨格不连续也要求追踪器额外限制步长。
3. 同步融合几何和材质。 格内点进入三颗不同频率的双层正弦振荡球，每颗产生距离、RGB 漫反射色和 GGX 参数。两次动态 soft-min 用同一权重融合距离与材质，输出连续软桥及颜色过渡；再叠加地面安全带与高度惩罚后，它只是定制距离估计，不能视作全局严格 SDF。
4. 在格边与地面约束下求交。 求交器同时解析计算 z=0 地面距离，最多推进 100 步，每步取场距离与“到格边距离+100”的较小值。越过地面、离开 0..400 高度或达到球面阈值时产出地面、软体球或未命中记录；格边限制降低漏掉相邻随机球的风险，但增加查询成本。
5. 在推进后的点恢复命中属性。 软体球达到阈值时，源码先完成本轮推进，再查询中心和三个正轴偏移。产出的前向差分法线与融合材质交给局部光照；它比中心差分便宜，但“先推进再重建”会带来轻微表面偏移，地面则使用解析法线和独立灰材质。
6. 为每次命中计算局部光。 当前命中记录已有位置、法线和材质，源码沿太阳方向做最多 50 步跨格窄锥追踪，并沿法线做最多 50 步格内宽锥追踪。两条可见度与漫反射、GGX 高光合成局部光，再按路径高度和距离加入经验指数雾；这不是物理体积积分，每个命中的最坏额外成本为 100 次场查询。
7. 更新反射通量并继续路径。 局部光加入累计值后，反射通量按 Schlick Fresnel 衰减，下一条射线从命中点沿理想镜面方向偏移 10 单位。默认轮次 0..3 共允许四次求交，逃逸时补太阳盘、天空和地平薄雾；这是确定性的镜面递归，不含 PDF、MIS 或随机粗糙反射积分。
8. 用后期形成最终可见画面。 四轮累计光已经包含表面、反射、天空和经验雾，最后对高亮去饱和并做 Hejl/Burgess-Dawson 色调映射，再乘暗角和加入约 1/255 的噪声。产出是带 RGB 软体、镜面层次和远景雾的当前帧颜色，噪声用于减轻色带。

#### 关键算法

1. 三颗双层正弦振荡球。 Sphere0/1/2() 都以 (0,0,200,50) 为基础球，每颗调用两层 VecOsc()：内层以格散列产生相位差并扰动外层振幅，外层再改变球心 xyz；w 振幅为 0，所以半径保持 50。三个函数使用不同非整数频率，避免运动完全同步。一次 SdfScene() 固定产生 3 次球距离、6 次 VecOsc() 和 2 次软融合。

2. 距离与材质共用软最小权重。 默认 MM_SOFT_MIN=0，距离使用对数和形式：s = sMin - k*log2(exp2((sMin-sMax)/k)+1)，其中 k = 0.25 * blendRadius。dS0 = sdf0.s-s、dS1 = sdf1.s-s，材质权重 u = dS0/(dS0+dS1)，同一个 u 同时插值 RGB 漫反射和 GGX alpha。融合半径约在 50 到 150 间振荡，数值越大，三球之间的软桥和颜色过渡越宽。

3. 重复格、随机偏移与距离边界。 PosIndex() 取得 800 单位格编号，PosWrap() 把 xy 折回中心格；非原点格再加 [-200,200] 范围散列偏移。SdfScene() 还对低于地面安全带或接近 z=400 的位置增加正距离惩罚。软最小、位置折返和高度惩罚使结果不再是全局严格 SDF，只能视为为本场景定制的距离估计。

4. 格边约束与停止协议。 这一路径借用了SDF 光线步进与几何缓冲的距离推进思想，但源码使用 sRay += min(sdf.s, dSEdge + 100)，没有额外安全系数。dSEdge 是到当前 x/y 格边或高度上边界的距离，+100 允许跨边后有限探入相邻格，避免一步跨过随机偏移的新球。循环在越过解析地面、采样点低于 0、向上离开 400 高度或耗尽 100 步时结束。

5. 阈值命中后的前向差分。 当旧采样点满足 sdf.s < 1 时，源码已经先把 sRay 增加了一次，再以更新后的距离构造 posHit。它重算中心、+0.1x、+0.1y、+0.1z 共 4 次 SdfScene()，用三个差值归一化为法线，并取中心样本材质。这是前向差分而非中心差分；阈值 1 相对 50 半径很小，但“先推进再重建”会带来轻微表面偏移。

6. 两条 50 步锥追踪。 RgbLightHit() 对太阳方向调用 UConeTraceScene(..., cone=0.06, dS=20, dU=0.15, crossCells=true) 形成软阴影，对法线方向调用 (..., cone=1, dS=20, dU=0.05, crossCells=false) 形成 AO。每条最多 50 步，并在遮蔽低于 0.01、低于地面或向上越过 400 时提前返回。一次表面着色最坏额外调用 100 次 SdfScene()；阴影跨格重算格散列，AO 固定在命中格内。

7. 四次求交、雾与反射通量。 for (iBounce=0; iBounce<=g_cBounce; ++iBounce) 在 g_cBounce=3 时执行 4 轮。每次命中先用 RFog() 把路径按高度指数衰减，再加入局部光；默认关闭重要性采样，下一方向是理想 reflect()，通量乘 mix(0.04,1,Fresnel)，起点沿反射方向偏移 10。一次求交最坏 100 次 SdfScene()，命中法线再 4 次，着色再 100 次；四轮全命中的理论上限为 816 次场景场求值。

8. 默认相机与关闭的实验分支。 相机位于 (-500,0,200) 并朝正 x，屏幕轴映射到 y/z；下倾角为 0.06，normalCm.yz *= 5/(5+dot(yz,yz)) 加轻微镜头畸变。源码仍生成 AA、景深、运动模糊和重要性采样随机数，但默认 RAY_COUNT=1 且三个功能开关为 0，所以它们不改变当前画面；不能把这些可选能力写成默认数据流。

#### 难点效果怎样形成

- RGB 软体不是“球相交后再染色”，而是距离和材质使用同一软最小权重。若只对距离做软融合、材质改为最近球硬选择，轮廓仍是连续软体，但绿蓝红交界会出现突变。
- 空间规模感来自 800 单位重复、格级随机偏移、z=0 地面和 400 高度上限。删掉 DSCellEdge() 步长限制后，近处中心格仍可能正确，但射线跨格时更容易越过相邻格随机偏移的球，出现缺块或闪烁。
- 材质层由两条锥追踪、GGX、Fresnel、多次镜面和高度雾叠加。关闭 AO 后暗色漫反射表面的贴合感减弱，但阴影、镜面和几何保持；关闭阴影则太阳方向的接触层次消失，AO 仍保留局部凹陷。
- 三次反射是高成本空间层。把 g_cBounce 改为 0 后主球、地面、直接光和雾都保留，但球间与地面的镜面递归消失，最坏场求值从 816 次降到约 204 次。

**独特亮点**

Soft-min 不只融合距离，也可以同步插值材质，适合做多色 metaball。；重复 cell 场景 raymarch 时，用 cell edge distance 限制步长可以降低穿过边界的风险。；即使不开完整路径追踪，少量镜面 bounce + fog 也能显著提高空间感。；开关式配置区适合作为实验 shader 模板，便于比较 DOF、motion blur、IS、debug display。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 默认每像素只有 1 条 primary ray，复杂反射和高光会有噪声/闪点风险。
- 很多高级开关默认关闭，缩略图只能代表当前配置，不代表所有源码能力。
- 源码中未看到明确授权，复用前需要回查页面和作者信息。

### #955 Cook-Torrance / Cook-Torrance 材质教学 ray tracer

- 原站：https://www.shadertoy.com/view/XsXXDB
- 深读：[doc](../../../01-深读源文档/逐篇分析/XsXXDB-Cook-Torrance.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Cook-Torrance 材质教学 ray tracer。它在棋盘房间中摆放多组球体，用 Beckmann 分布、几何衰减、Fresnel、硬阴影、4 层反射和折射展示粗糙度、密度、反射与透明材质的差异。

**做法拆解**

#### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，屏幕空间

输出
    最终颜色：RGBA，线性值直接写入显示目标

核心数据
    世界射线：世界空间射线，含起点与单位方向
    命中记录：记录，含世界位置、法线、观察方向、距离、内外侧与材质
    材质：配置，含颜色、反射/折射开关、折射率、粗糙度、F0 与漫反射占比 density
    累计颜色：线性RGB，汇合主射线、反射链与折射链

顶层流程
    [1] 命中规则 = 每段射线测试 3 个平面与 76 个球，并保留最近正距离命中
    [2] 阴影规则 = 每个外表面命中只用地面与 25 个基础球测试两个点光源的可见性
    [3] 分布规则 = 用 Beckmann 法线分布把粗糙度转换为高光宽度
    [4] 遮蔽规则 = 用法线、观察与灯光夹角计算微表面几何衰减
    [5] 界面规则 = 用 Schlick Fresnel 计算掠射角反射增强
    屏幕坐标 = 2*当前像素/屏幕尺寸 - 1
    屏幕坐标.x *= 屏幕尺寸.x/屏幕尺寸.y
    相机位置 = f按时间绕场景布置相机(时间)
    如果 鼠标按下：相机位置 = f按鼠标球面坐标布置相机(鼠标, 屏幕尺寸)
    世界射线 = f由相机基生成世界射线(相机位置, 观察点=(0,2.5,0), 屏幕坐标, 焦距=2.5)

    主颜色, 主命中 = f追踪并着色一段射线(世界射线)
    累计颜色 = 主颜色

    [6] 如果 主命中.材质开启反射：
        反射权重 = 1
        反射射线 = f从命中记录生成镜面反射射线(主命中)
        最多追踪 3 段：
            反射权重 *= 1 - 主命中.材质.density
            反射颜色, 当前命中 = f追踪并着色一段射线(反射射线)
            累计颜色 += 反射权重*反射颜色
            如果 当前命中失败 或 当前材质未开启反射：结束反射链
            反射射线 = f从命中记录生成镜面反射射线(当前命中)

    [7] 如果 主命中.材质开启折射：
        折射权重 = 1
        折射判别式, 折射射线 = f从命中记录生成斯涅尔折射射线(主命中, 相对折射率=1/主材质折射率)
        如果 折射判别式 > 0，最多追踪 3 段：
            折射权重 *= 1 - 当前界面命中.材质.density
            折射颜色, 当前命中 = f追踪并着色一段射线(折射射线)
            累计颜色 += 折射权重*折射颜色
            如果 当前命中失败 或 当前材质未开启折射：结束折射链
            相对折射率 = 当前命中在物体内部 ? 当前材质折射率 : 1/当前材质折射率
            折射判别式, 折射射线 = f从命中记录生成斯涅尔折射射线(当前命中, 相对折射率)
            如果 折射判别式 <= 0：结束折射链，不转入反射链

    最终颜色 = (clamp(累计颜色, 0, 1), 1)

关键子过程
    函数 f追踪并着色一段射线(
        射线：世界空间射线
    ) -> (线性RGB颜色, 命中记录)：
        命中 = f测试三平面与七十六球并保留最近命中(射线)
        如果 命中失败：返回 (暗背景, 未命中记录)

        颜色 = 0.1*命中.材质.颜色
        如果 命中位于物体外部：
            对两个点光源分别处理：
                遮挡距离 = f测试地面与二十五个基础球的硬阴影(命中, 灯位置)
                如果 灯前没有遮挡：颜色 += 0.5*f计算CookTorrance直接光(命中, 灯)
        返回 (clamp(颜色, 0, 1), 命中)

    函数 f计算CookTorrance直接光(
        命中：命中记录,
        灯：点光源记录
    ) -> 线性RGB颜色：
        灯方向 = normalize(灯.位置-命中.位置)
        半程方向 = normalize(命中.观察方向+灯方向)
        NdotL, NdotH, NdotV, VdotH = f计算四个微表面夹角(命中, 灯方向, 半程方向)
        法线分布D = f计算Beckmann法线分布(命中.材质.粗糙度, NdotH)
        几何项G = min(1, 2*NdotH*NdotV/VdotH, 2*NdotH*NdotL/VdotH)
        菲涅尔F = 命中.材质.F0 + (1-命中.材质.F0)*(1-VdotH)^5
        镜面项 = NdotV*NdotL为0 ? 0 : F*G*D/(NdotV*NdotL)
        返回 NdotL*((1-density)*镜面项 + density*命中.材质.颜色)*灯.颜色
```

#### 逻辑梳理

一句话心智模型：先解析求出房间或球体的最近命中，再用 Cook-Torrance 分项计算直接光，最后从主命中独立追加有限深度的反射链和折射链。

1. 建立主射线。 当前像素先变成保持宽高比的屏幕坐标，时间或按下的鼠标决定相机位置，产出指向房间的世界空间主射线。
2. 选择最近表面。 主射线解析测试 3 个房间平面、三组各 25 个参数球和 1 个中心球，产出最近的正距离命中记录；记录同时携带法线、内外侧和材质，供着色与次级射线使用。
3. 确定灯光可见性。 外表面命中先得到固定环境项，再对两个点光源各做一次硬阴影查询，产出灯是否可见；遮挡集合只含地面与第一组 25 个基础球，因此其他物体不会投下这条阴影。
4. 计算微表面直接光。 可见灯光把命中法线、观察方向和材质参数送入 Cook-Torrance，Beckmann 分布、几何项和 Schlick Fresnel 合成镜面项，产出该灯的直接光颜色。这里的 density 是漫反射颜色占比，不是物理密度或 metallic。
5. 展示材质参数。 第一组 5×5 球改变粗糙度和 density，第二组在类似参数上开启反射，第三组开启折射，中心球同时开启两者；最近命中携带的材质开关决定接下来启动哪条次级链。
6. 追加反射链。 若主材质开启反射，就沿理想镜面方向最多追踪 3 段并逐段累加颜色，产出反射贡献；权重始终使用主命中的 density，遇到未命中或不再反射的材质便停止。
7. 追加折射链。 若主材质开启折射且斯涅尔判别式为正，就从同一主命中独立追踪最多 3 段，依据内外侧切换相对折射率，产出折射贡献；未命中、材质关闭折射或判别式非正都会停止，源码不把全反射转成反射。
8. 合成最终画面。 主颜色、反射贡献和折射贡献直接相加并钳制到 [0,1]，产出最终 RGB；单 Image Pass 没有 HDR 色调映射、gamma 变换、环境 IBL 或跨帧累积。

#### 关键算法

1. 最近命中和真实调用预算。 本例使用解析射线基元求交与最近命中：每次 raytraceRay 固定调用 3 次 intPlane、75 次阵列 intSphere 和 1 次中心球 intSphere，共 79 个完整候选。主射线加最多 3 条反射段和 3 条折射段，最多调用 7 次 raytraceRay，即 553 次主场景基元测试。它不是递归分叉树，反射链和折射链都只从主命中各自线性展开。

2. 硬阴影只覆盖局部场景。 每个外表面命中对两个灯调用 hidden；单次最多测试地面平面和 25 个基础球，遇到灯前遮挡就提前停止。最坏 7 段全部外部命中时有 14 次阴影查询、364 次阴影基元测试，加主场景总上限为 917 次解析测试。注释所说“只为 ground balls 开启”更准确地理解为遮挡集合只含地面与基础球，而不是只有基础球接收阴影。

3. Beckmann 法线分布项。 本例是实时微表面直接光的 D/F/V 分项与金属度分流的历史公式边界。源码以 roughness² 和 N·H 计算 D = exp(((N·H)²-1)/(m²(N·H)²)) / (4m²(N·H)^4)。m 越小，分布越集中，高光越尖；参数球使用约 0.1..0.9。源码把 1/4 写进这个 rough 项且没有现代定义常见的 π，所以它不能直接拿数值与 GGX 或标准 Beckmann NDF 对比；N·H=0 缺少单独保护，理论上可能产生无穷或非数。

4. 几何遮蔽项。 G=min(1, 2(N·H)(N·V)/(V·H), 2(N·H)(N·L)/(V·H)) 近似微表面自遮挡。它只用于当前两个点光源的直接镜面，不控制后面的解析反射链；V·H=0 同样没有保护。源码也没有 Smith-GGX、相关遮蔽或 roughness 重映射。

5. Schlick Fresnel 与混合边界。 F=F0+(1-F0)(1-V·H)^5，所有材质大多把 F0 固定为 0.8。最终是 N·L*((1-K)*spec + K*color)，其中 K=density 只是“漫反射颜色占比”，不是 metallic，也不是体积密度；漫反射没有 1/π，镜面与漫反射没有按 Fresnel 做能量守恒分配。场景不存在纹理 roughness/metallic、IBL、预过滤环境、BRDF LUT、方向采样、PDF、throughput 或 MIS，因此它是 Cook-Torrance 分项教学着色器，不是完整金属度 PBR 工作流。

6. 反射链是独立的经验叠加。 若主材质开启反射，源码最多追加 3 次 raytraceRay，遇到 miss 或下一材质未开启反射即停止。每层权重错误地始终连乘主命中 i.mat.density 的 1-K，而不是当前 li 材质；反射方向为完美镜面，不使用上面 Cook-Torrance 的 D/G/F 采样。反射和折射贡献也没有由界面 Fresnel 互补分配，最后依靠钳制抑制过亮。

7. 折射链和失败状态。 首界面先用 n=1/IOR 计算 cost2=1-n²(1-cos²I)；正值才生成折射方向，之后依据 inside 在 IOR 与 1/IOR 间切换，最多追加 3 段。cost2<=0 时源码直接结束，不把全反射转入反射链，也没有 Beer 吸收。更隐蔽的边界是：主射线若完全 miss，Inter.mat 从未初始化，随后仍读取 i.mat.reflection/refraction；正常构图大多命中房间，但开放方向下行为未定义。shadeBlinnPhong 和 shadePhong 是未调用死代码。

#### 难点效果怎样形成

球阵的教学效果来自“参数排布 + D/G/F 直接高光 + 两灯硬阴影 + 独立完美反射/折射链”。粗糙度改变 Beckmann 高光宽度，density 改变材质色与镜面项的比例；反射组把房间颜色带到球面，折射组靠内外法线和折射率穿过球体，中心球同时叠加两条链。棋盘墙面提供清晰的反射、折射参照，因此即使没有 IBL，也能直接看出参数差异。

把 shadeCookTorrance 中的镜面项替换为零，解析球阵、棋盘环境、环境项以及显式反射/折射链仍保留，但所有球受点光产生的粗糙度高光消失；反过来关闭 reflection/refraction 两个分支，D/G/F 高光和参数矩阵仍然可见，房间的递归镜像与透明穿透消失。这一对删层能证明直接光 BRDF 与次级射线不是同一套能量模型。

**独特亮点**

材质教学场景适合用参数网格：横纵轴分别变化 roughness 和 density。；Cook-Torrance 的 specular 项由 Fresnel、geometry、normal distribution 三部分构成。；即使没有 BVH，少量 sphere/plane 的传统 ray tracing 也足够做 BRDF 对比。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader

**边界与注意**

- 场景复杂度固定，没有加速结构，扩展到大量物体会很慢。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### #310 Area lights / raymarched 场景中的面积光和 glossy refl...

- 原站：https://www.shadertoy.com/view/ldfGWs
- 深读：[doc](../../../01-深读源文档/逐篇分析/ldfGWs-Area_lights.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_karis_area_lights_gloss_deep）
- 技术标签：Diffuse、Specular、Rim 与经验补光
- Pass/Input：pass image 1；input texture 2；预览 完整可预览

**为什么读它**

一个 raymarched 场景中的面积光和 glossy reflection 近似示例。它把球灯和管灯作为 SDF 几何渲染出来，同时在地面材质上用 Karis 风格微表面近似计算宽高光：球光/管光先找光源形体上接近反射方向的点，再把光源尺寸折算进有效粗糙度，形成比点光更宽、更柔的反射。 在学习地图里，它是“点光源之后怎么理解面积光”的案例。它不完整模拟全局照明，但很好地展示了面积光大小、粗糙度、Fresnel、normal、albedo 如何共同影响地面高光。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    通道0：二维采样器，重复寻址并启用 mipmap；RGB=地面反照率，R 还用于微小凹凸
    通道1：二维采样器，重复寻址并启用 mipmap；RGBA=四个噪声频带
输出
    最终颜色：RGBA，近似显示空间，Alpha=1
核心数据
    相机位置：三维位置，世界空间
    观察射线：单位方向，世界空间
    面积灯配置：当前帧配置，含球灯中心/半径与管灯端点/半径，世界空间
    场景样本：记录，含近似带符号距离与材质编号；凹凸地面使它不再是纯解析 SDF
    命中记录：记录，含沿射线距离、材质编号、命中点与法线，世界空间
    地面材质：记录，含线性 RGB 反照率与经验粗糙度

引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流

函数 f查询凹凸地面与可见灯体（源码 map）(世界点: 三维位置<世界空间>, 面积灯配置, 通道0) -> 场景样本
    [1] 凹凸 = 0.002 * texture(通道0, 世界点.xz * 6).r
    地面样本 = (世界点.y + 凹凸, 地面材质编号)
    球灯样本 = (length(世界点 - 球灯中心) - 球灯半径, 灯体材质编号)
    管灯样本 = (点到管灯线段的距离 - 管灯半径, 灯体材质编号)
    返回距离最小的样本

函数 f计算球灯代表方向与高光(表面点: 三维位置<世界空间>, 法线: 单位方向<世界空间>, 视向: 单位方向<世界空间>, 反射向: 单位方向<世界空间>, 球灯配置, 粗糙度: 标量<0..1>) -> (漫反射余弦: 标量, 高光: 标量)
    球心向量 = 球灯中心 - 表面点
    [2] 代表灯向量 = 把球心向量朝反射射线推移，推移量最多为球灯半径
    有效参数 = clamp(粗糙度^2 + 球灯半径 / (2 * length(球心向量)), 0, 1)
    返回 f计算面积灯微表面近似(法线, 视向, normalize(代表灯向量), 粗糙度, 有效参数)

函数 f计算管灯代表方向与高光(表面点: 三维位置<世界空间>, 法线: 单位方向<世界空间>, 视向: 单位方向<世界空间>, 反射向: 单位方向<世界空间>, 管灯配置, 粗糙度: 标量<0..1>) -> (经验漫反射量: 标量, 高光: 标量)
    [3] 线段参数 = f求反射射线与管轴最近参数(两个端点 - 表面点)
    代表灯向量 = 把钳位后的管轴点按管灯半径推向反射射线
    有效参数 = clamp(粗糙度^2 + 管灯半径 / (2 * length(代表灯向量)), 0, 1)
    返回 f计算面积灯微表面近似(法线, 视向, normalize(代表灯向量), 粗糙度, 有效参数)

函数 f计算面积灯微表面近似(法线: 单位方向<世界空间>, 视向: 单位方向<世界空间>, 灯向: 单位方向<世界空间>, 粗糙度: 标量<0..1>, 有效参数: 标量<0..1>) -> (入射余弦: 标量, 高光: 标量)
    半角向量 = normalize(视向 + 灯向)
    [4] 分布项, 菲涅尔项, 可见项 = f近似分布菲涅尔可见项(法线, 半角向量, 视向, 灯向, 粗糙度, 有效参数)
    入射余弦 = max(dot(法线, 灯向), 0)
    返回 (入射余弦, 分布项 * 菲涅尔项 * 可见项 * 入射余弦)

函数 f读取地面经验材质(表面点: 三维位置<世界空间>, 通道0, 通道1) -> 地面材质
    [5] 反照率 = texture(通道0, 表面点.xz).rgb ^ 2.2
    噪声 = 按 1、0.5、0.25、0.125 倍坐标分别读取通道1的 RGBA
    返回噪声调制后的反照率与由反照率能量经验估计的粗糙度

函数 f合成地面面积灯颜色(表面点: 三维位置<世界空间>, 法线: 单位方向<世界空间>, 观察射线: 单位方向<世界空间>, 地面材质, 面积灯配置) -> RGB颜色<近似显示空间>
    视向 = -观察射线；反射向 = reflect(-视向, 法线)
    球漫反射, 球高光 = f计算球灯代表方向与高光(...)
    管漫反射, 管高光 = f计算管灯代表方向与高光(...)
    [6] 线性颜色 = 反照率 / 圆周率 * (球漫反射 + 管漫反射) + 球高光 + 管高光
    返回 线性颜色^(1 / 2.2)

函数 f追踪凹凸地面与灯体（源码 castRay）(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 最大距离: 距离<世界单位>) -> 命中记录
    [7] 最多执行 60 轮距离推进；距离绝对值小于 0.001 或超过最大距离后用 continue 空转剩余轮次
    超过最大距离时明确返回未命中
    若预算耗尽但尚未收敛且未超距，保留最后材质编号并可能误报命中

顶层流程
    屏幕坐标 = 把当前像素转换为保持宽高比的中心坐标
    面积灯配置 = f更新时间驱动的球灯与管灯(时间)
    相机位置, 观察射线 = f构造环绕原点的世界空间相机(屏幕坐标, 时间)
    命中记录 = f追踪凹凸地面与灯体(相机位置, 观察射线, 最大距离=20)
    如果命中记录明确未命中: 最终颜色 = (黑色, 1)
    否则如果命中记录.材质编号 == 灯体材质编号: 最终颜色 = (白色, 1)
    否则:
        命中点 = 相机位置 + 命中记录.沿射线距离 * 观察射线
        法线 = f用六次场景查询估计中心差分法线(命中点)
        地面材质 = f读取地面经验材质(命中点, 通道0, 通道1)
        最终颜色 = (f合成地面面积灯颜色(命中点, 法线, 观察射线, 地面材质, 面积灯配置), 1)
```

#### 逻辑梳理

一句话心智模型：先把球灯和管灯同时当作可见几何与方向范围，再从这个范围选最贴近镜面反射的代表方向，为凹凸地面合成更宽的经验高光。

1. 准备纹理、灯与相机。 Image Pass 接收当前像素、时间、屏幕尺寸和两张外部纹理，没有历史帧反馈。iChannel0 提供地面反照率并复用 R 通道制造凹凸，iChannel1 提供四个噪声频带；时间更新球灯与管灯配置，像素变成世界空间观察射线，产出会共同进入场景查询。
2. 查询凹凸地面与可见灯体。 上一步已有灯配置和世界空间采样位置。场景函数比较凹凸地面、球体和胶囊线段距离，输出近似带符号距离及材质编号供追踪器推进；纹理凹凸直接移动地面交点，并使该场不再等同于纯解析平面 SDF。
3. 沿观察射线决定命中分支。 追踪器拿到射线和场景样本后最多推进 60 轮，输出沿射线距离与材质编号。明确超距进入黑色背景，灯体直接输出白色，地面才进入着色；源码以 continue 代替停止，并可能把预算耗尽的未收敛状态误报为命中。
4. 恢复地面的方向与材质。 地面分支已有命中距离，可得到世界空间命中点。六次场查询重建中心差分法线，两张纹理给出线性化反照率、四频噪声和经验粗糙度，产出完整地面材质供两盏灯共享；重复纹理查询是细节和资源成本的共同来源。
5. 为球灯选择镜面代表方向。 当前已有表面点、法线、视向和粗糙度。球灯把球心方向朝理想反射射线推移，输出入射余弦和 D/F/V 高光；半径越大，可选方向越宽，高光覆盖通常越广，但球心恰落在反射射线上时仍依赖浮点除零处理。
6. 把同一思路扩展到管灯。 管灯接收相同表面数据，先求反射射线与有限管轴的最近参数，再按半径把轴上点推向反射射线。产出的经验漫反射量和高光让地面出现条状光对应的宽反射；端点距离公式不是严格线光积分，也没有完整退化保护。
7. 合成并写出当前帧颜色。 两盏灯结果已经齐备，源码把入射项送入 Lambert 漫反射，并把两个白色高光标量直接加到 RGB，最后做 pow(1/2.2) 编码。画面获得柔软高光和白色灯体，但没有阴影、严格衰减、可见面积积分、能量闭合、PDF、MIS 或 IBL，所以它是面积灯直接光近似。

#### 关键算法

1. 三类距离与纹理凹凸共同决定命中。 map 在世界空间求 pos.y + bump、球距离和点到线段的胶囊距离。凹凸 bump=texture(iChannel0,pos.xz*6).x*0.002 在每次场查询中执行，因而不仅改变法线，还直接轻微位移地面交点。最坏路径中主追踪调用 map 60 次，地面法线再调用 6 次，所以凹凸纹理先采样 66 次；灯体命中仍会在此前每次 map 中无条件采样它。

2. 球灯使用“反射射线附近的代表点”。 centerToRay = dot(L,r)r-L 是球心向量 L 到反射射线方向 r 的垂直偏移；按 min(radius/|centerToRay|,1) 把 L 推向射线，得到球内/球面上最能产生镜面响应的代表方向。球越大，可选择的方向范围越宽，高光也比固定球心方向更容易覆盖表面；当 centerToRay 恰为零时源码出现 radius/0，通常由 clamp 压到 1，但仍依赖浮点平台处理无穷值。

3. 管灯把代表点搜索推广到有限线段。 tubeLight 先解反射射线与管轴线段的最近参数 t，再钳到 [0,1]，之后按管半径把轴上点推向反射射线。它的漫反射量另用两个端点的法线投影和距离构成经验式；分母 distL0*distL1 + dot(L0,L1) + 2 不是标准线光积分，近平行退化或极近距离也没有显式保护。

4. 源码是 D/F/V 直接光近似，不是完整 BRDF 管线。 对照实时微表面直接光的 D/F/V 分项与金属度分流，specTrowbridgeReitz 是 NDF 形状项：分母使用 a=roughness^2，而 aPrime=radius/(2*distance)+a 只以 aPrime^2 乘在分子中；因此不能简单解释成“把 GGX 粗糙度整体替换为有效粗糙度”。F 是 F0+(1-F0)(1-HdotV)^5，固定 F0=0.3；V 是 Schlick-Smith 形式。公式缺少标准 GGX 的 1/pi 归一化，漫反射也没有乘 (1-F)，不存在可采样 BSDF 及其 PDF，所以“approximate energy conservation”只是命名目标，不是严格能量守恒。

5. 材质纹理与粗糙度都是经验接线。 反照率采样后做 pow(2.2)，四次 iChannel1 采样以 1、0.5、0.25、0.125 频率读取不同分量，再调制反照率。粗糙度由 0.7-clamp(0.5-dot(albedo,albedo),0.05,0.95) 推导，没有 metallic 输入。地面完整最坏预算为 67 次 iChannel0、4 次 iChannel1，合计 71 次资源采样。

6. 合成没有物理光通量闭合。 漫反射是 albedo/pi*(NdotLSphere+NdotLTube)，两个白色高光标量直接加到 RGB；球灯没有逆平方衰减，管灯仅在其经验 NoL 中带距离。没有阴影射线、发光体遮挡、多重散射、IBL、预过滤环境图或 BRDF LUT。

7. 追踪的停止状态有一个容易忽略的实现细节。 本例沿用SDF 光线步进与几何缓冲的距离推进骨架，但 castRay 在距离小于 0.001 或累计距离超过 20 后执行的是 continue 而不是 break，所以 60 轮预算中的后续轮次只会空转；超过最大距离才把材质设为 -1。若 60 次耗尽但距离仍未收敛且未超距，最后一次材质编号仍会被当成命中，缺少独立的“预算耗尽失败”标记。h、t、m 都在读取前初始化，默认输出路径没有未初始化变量；三个 DISABLE_* 只是未启用的编译分支。

#### 难点效果怎样形成

宽而有形状的高光来自“球/管代表方向 + 光源半径修正 + D/F/V 尖峰 + 地面凹凸”四层。代表点让镜面方向能落到扩展光源内部，球和管的不同几何决定圆形或条形响应；粗糙度控制微表面尖锐度，凹凸又把连续高光打散成地面纹理。灯体的白色 SDF 只负责让读者看见光源位置，并不参与严格的面光积分。

可验证地关闭 specSph 和 specTube 后，球灯、管灯白色几何及 Lambert 明暗仍然存在，但地面的宽亮反射完全消失；只把 sphereRad、tubeRad 设为接近零，则高光收缩为更接近点光的形状。若保留高光而将 closestPoint 替换为固定光源中心方向，粗糙表面仍会亮，但球/管尺寸对高光轮廓的控制明显退化。

**独特亮点**

面积光高光可以通过“光源形体上最接近反射方向的点”来近似。；光源半径可折算到有效 roughness，形成更宽的 specular lobe。；球灯和管灯作为 SDF 几何渲染，有助于教学和调参。；地面 albedo、noise、bump 与面积光结合后，比纯白材质更容易观察 glossy 变化。；微表面函数分开写，便于替换 D/F/V 各项。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#156 [SH17C] Physically Based Shading / 完整的 PBR 教学 shader/课件、#893 Physically-based SDF / 极简 SDF 场景上的 PBR 管线示例、#28 PBR + IBL / 在 Shadertoy 中实现完整 PBR/image-bas...、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景

**边界与注意**

- 这是面积光近似，不包含完整多重散射、遮挡和严格能量守恒。
- 源码注释也提到 attenuation 还需要完善，场景中的光照衰减比较简化。
- 主要演示地面 glossy，不是复杂多物体 PBR 渲染器。

### #391 Bubble Buckey Balls / 重复 buckyball SDF 场景

- 原站：https://www.shadertoy.com/view/lslSRf
- 深读：[doc](../../../01-深读源文档/逐篇分析/lslSRf-Bubble_Buckey_Balls.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：4 / 核心，优先级 92
- 整理质量：已深读，可直接学习（reviewed_visual_and_code_buckyball_sdf_plausible_shading_deep）
- 技术标签：材质载荷、对象装配与复杂 Map 查询、镜面反射、环境贴图与二次射线、Soft Shadow 与方向可见度步进、光学界面、折射、Fresnel 与全反射、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input cubemap 2；预览 完整可预览

**为什么读它**

Bubble Buckey Balls 是一个重复 buckyball SDF 场景，亮点在“几何对称构造 + 相对完整的材质光照”。它用黄金比例坐标、球 SDF 和线段 SDF 生成球/杆笼状结构，再通过空间重复制造大量泡泡团；材质层使用 roughness、metallic、Fresnel、GGX-like specular、cubemap 环境采样、AO 和软阴影，让粉紫泡泡具有反射和软糖感。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，屏幕输入
    通道0：立方体采样器，较清晰环境；远端绑定存在，但本地目录缺少资源文件
    通道1：立方体采样器，较模糊环境；远端绑定存在，但本地目录缺少资源文件
输出
    最终颜色：RGBA，近似显示空间，Alpha=1
核心数据
    相机射线：记录，含世界空间起点与单位方向
    场景样本：记录，含距离估计与材质编号；重复、折叠和动画使跨帧场不可缓存
    命中记录：记录，含沿射线距离、材质编号、世界空间命中点与单位法线
    表面材质：记录，含线性RGB底色、粗糙度、金属度与基础反射率
    三路可见度：权重，分别对应两盏直接光和环境反射方向，范围=0..1

引用 公共逻辑::SDF光线步进与几何缓冲

函数 f查询重复球杆与球形腔室(世界点: 三维位置<世界空间>, 时间: 标量<秒>) -> 场景样本
    单元编号 = floor((世界点 + 3) / 6)
    局部点 = mod(世界点 + 3, 6) - 3
    动画半径 = 0.4 * (0.7 + 0.5 * sin(2 * 时间 - 世界点.y + 6281 * f分量和(单元编号)))
    [1] 节点距离 = 九个黄金比例球距离的最小值(abs(局部点), 动画半径)
    杆件距离 = 十八条有限胶囊线段距离的最小值(abs(局部点), 0.2 * 动画半径)
    笼体结果 = f按较近距离选择材质(节点距离, 杆件距离)
    返回 f按较近距离选择材质(笼体结果, 20 - length(世界点))

函数 f沿射线追踪重复球杆场(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 时间: 标量<秒>) -> 命中记录
    [2] 从距离0开始最多推进60次；abs(距离估计)<0.001或行程>50时停止
    行程>50时材质编号=-1；预算耗尽则保留最后查询结果
    返回沿射线距离与材质编号

函数 f计算表面可见度(命中点: 三维位置<世界空间>, 法线: 单位方向<世界空间>) -> (环境遮蔽: 权重<0..1>, 三路可见度)
    [3] 环境遮蔽 = 沿法线固定采样6点
    对两盏直接光方向与环境反射方向分别做最多40步软阴影查询
    返回环境遮蔽与三路可见度

函数 f计算粗糙环境反射(反射方向: 单位方向<世界空间>, 粗糙度: 标量<0..1>, 通道0, 通道1) -> 环境色: RGB
    [4] 环境色 = mix(texture(通道0, 反射方向), texture(通道1, 反射方向), 粗糙度)
    返回环境色；若本地未补齐两张 cubemap，无法复现原环境反射

顶层流程
    相机与灯光配置 = f按时间和鼠标更新世界空间相机与两盏旋转灯(时间, 鼠标)
    相机射线 = f从中心屏幕坐标生成世界空间射线(当前像素, 屏幕尺寸, 相机配置)
    命中记录 = f沿射线追踪重复球杆场(相机射线.起点, 相机射线.方向, 时间)
    如果命中记录.材质编号 > 0:
        命中点 = 相机射线.起点 + 命中记录.沿射线距离 * 相机射线.方向
        法线 = f用六次场查询估计中心差分法线(命中点)
        表面材质 = f按材质编号读取节点腔室或杆件参数(命中记录.材质编号)
        如果表面材质不是黑色腔室:
            环境遮蔽, 三路可见度 = f计算表面可见度(命中点, 法线)
            反射方向 = reflect(相机射线.方向, 法线)
            环境色 = f计算粗糙环境反射(反射方向, 表面材质.粗糙度, 通道0, 通道1)
            场景色 = f合成两路微表面直接光与环境反射(表面材质, 法线, 三路可见度, 环境遮蔽, 环境色)
        否则: 场景色 = 黑色
    否则: 场景色 = 黑色
    显示颜色 = f应用距离衰减粉紫雾亮度伽马对比与色调(场景色, 命中记录.沿射线距离)
    最终颜色 = (显示颜色, 1)
```

#### 逻辑梳理

一句话心智模型：先在重复单元中用球节点和胶囊杆搭出会呼吸的分子笼，再以微表面高光和两张环境 cubemap 制造“泡泡”错觉，整个过程没有透射光线。

1. 准备相机、灯和外部环境。 唯一 Image Pass 接收像素、分辨率、时间、鼠标和两张只读 cubemap，没有历史反馈。时间与鼠标产出世界空间相机和旋转灯，像素产出观察射线；两张 cubemap 的远端绑定记录仍在，但本地目录没有资源文件，因此本地复现环境反射需要另行补齐资源。
2. 把采样点折入重复对称单元。 射线上的世界点被映射到边长 6 的单元，单元编号参与动画半径，格内点再用 abs 折到同一对称区域。产出的局部点与半径交给球杆构造，使同一套黄金比例几何能覆盖多个对称象限并随时间呼吸。
3. 构造带材质编号的球杆场。 上一步已有局部点和动画半径，本步比较 9 个球节点、18 条有限胶囊杆和半径 20 的球形腔室，输出距离估计与材质编号。节点和杆同步变粗，下一步可只用距离推进、命中后再读材质；重复、最小组合和动画意味着它不应被当作跨帧静态缓存。
4. 追踪并解释未命中。 主射线最多查询场景 60 次，以 0.001 阈值或 50 单位最大行程停止，输出行程和材质编号。超过 50 明确记为未命中并进入黑色场景底色，预算耗尽则没有独立失败标记；命中轮廓的稳定性依赖距离估计足够保守。
5. 恢复表面与材质。 有效材质编号把行程转换成世界空间命中点，六次场查询估计中心差分法线，再读取节点、杆或腔室的底色、粗糙度和金属度。黑色腔室会直接跳过昂贵光照，其他材质把几何与材质数据交给可见度阶段。
6. 计算三路遮蔽并读取环境。 非黑材质已有命中点、法线和反射方向，本步固定采样 6 点 AO，并为两盏直接光及环境反射各做最多 40 步软阴影。粗糙度在同一反射方向混合清晰与模糊 cubemap，输出环境色；最坏路径达 192 次场查询，且资源缺失时环境部分无法按原作显示。
7. 合成泡泡材质并完成后期。 微表面直接光、Fresnel 环境反射和遮蔽结果先形成场景色，再经过距离衰减、粉紫雾、亮度、伽马、对比度和轻微色调处理。最终“透明泡泡感”实际来自粉色金属度、高光和环境反射，不包含 refract、透射率或物体内部路径。

#### 关键算法

1. 对称 buckyball 的球杆距离场。 buckeyballsobj 先令 ap=abs(p)，因此一套黄金比例点和边可镜像到八个象限。节点取 9 个 length(ap-point)-mr 的最小值；杆件取 18 个 segmentdf(ap,a,b,0.2*mr) 的最小值，segmentdf 又把投影参数夹在 [0,1]，所以得到有端点的胶囊杆。一次 scenedf 共评估 9 个球、18 条线段和 1 个 chamber 距离；mr 越大，节点和杆同步变粗，但杆半径始终只有节点的 20%。

2. 有材质载荷的距离步进。 这里接入公共逻辑：SDF 光线步进与几何缓冲，本例的载荷是材质 ID，预算为 60 步、阈值 0.001、最大距离 50。源码先用上次查询的距离推进，再查询新位置；最多仍是 60 次 scenedf。重复和布尔最小值使它适合作为 sphere tracing 近似，但动画半径让场随时间变化，不能把跨帧距离当作静态几何缓存。

3. 命中后的场景查询成本。 calcNormal 是三轴中心差分，共 6 次 scenedf；calcAO 固定 6 次；shadeSurface 对两盏直接光和一次环境反射各可能调用 40 步 calcSoftShadow。因此非黑材质像素的完整调用链最坏为 60+6+6+3*40=192 次 scenedf，再乘每次 28 个基元距离，最坏约 5376 个基元距离评估。若某一路 NdotL<=0，对应 40 次阴影会跳过；黑色 chamber 还会跳过全部光照积分。

4. 粗糙度驱动的微表面与环境反射。 integrateDirLight 用粗糙度平方构造 GGX-like D，用 Schlick 形式 F=F0+(1-F0)(1-costd)^5，再乘 Smith-like G、漫反射和软阴影。integrateEnvLight 沿世界空间反射方向各采一次 iChannel0/1，以 roughness 插值：粗糙度增大时环境轮廓转向第二套预模糊资源。这里没有 refract、透射率或内部路径，“透明泡泡感”实际是粉色金属度、Fresnel 高光和环境反射的材质幻觉。

#### 难点效果怎样形成

第一层是可辨认的骨架：黄金比例节点给出 buckyball 对称性，胶囊线段把离散节点连成笼体；第二层是空间规模，边长 6 的重复和按 cell 变化的半径让单个模型变成呼吸的群体；第三层是表面可信度，节点、杆、chamber 用不同材质 ID 分开粗糙度和金属度；第四层才是观感包装，三路软阴影、AO、双 cubemap 反射和粉紫距离雾共同产生柔软而有深度的环境。

视觉稳定性来自两个约束：abs 对称折叠让镜像节点严格一致，材质 ID 随最近距离一起返回，避免命中后重新猜表面类型。重复边界处的动画半径使用未取模的世界点和 cell 编号，能够让相邻单元不同步，但也意味着模型跨边界时不是连续形变。

可验证删层：删除 integrateEnvLight(surf) 及两次 cubemap 采样后，重复 buckyball、节点/杆区分、两盏直接光、AO、软阴影和粉紫雾都会保留；随视角变化的宽阔环境反射和主要“泡泡糖/镜面”质感会消失，画面更像有色塑料骨架。进一步删掉 buckeyballsobj 中 18 次 segmentdf 后，节点球与所有光照仍在，但分子笼拓扑会解体为离散球簇。

实现边界也很明确：cartesianToPolar 没有调用；材质虽使用 PBR-like 名称，却没有能量守恒、透射或真实透明。软阴影固定步长 0.1 而非距离步进，三路最多 120 次场查询是主要性能压力，也对应作者所说仍需优化。

**独特亮点**

对称结构优先用 abs(p) 折到一个象限，减少代码量。；复杂 SDF 场景应尽早引入 material ID。；分子、网格、骨架类形体可由 sphere + segment 组合。；fantasy 材质也可以借用 PBR 的 roughness/metallic/Fresnel 组织方式。；重复空间加每格轻微半径变化，能快速制造群体动画。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#375 Old watch (IBL) / 多 pass 的 PBR 怀表静物 shader、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验、#725 Random Subdivision Traversal / 随机细分透光方块 traversal shader

**边界与注意**

- 作者也指出需要优化；几何和光照都偏重，移动端压力较大。
- buckyball 点和杆是手写坐标，换拓扑不方便。
- 透明泡泡感主要来自颜色和环境反射，不是真正多层折射。

### #725 Random Subdivision Traversal / 随机细分透光方块 traversal shader

- 原站：https://www.shadertoy.com/view/W3VXWc
- 深读：[doc](../../../01-深读源文档/逐篇分析/W3VXWc-Random_Subdivision_Traversal.md)
- 学习位置：06 光照、材质与透明介质 / GGX 微表面、PBR 与环境光照
- 难度与角色：5 / 参考，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：厚度、背光与次表面散射近似、材质载荷、对象装配与复杂 Map 查询、Quadtree、Octree 与层次格网查询、距离场重复、格元实例化与局部坐标
- Pass/Input：pass common 1，image 1；input 无外部输入；预览 完整可预览

**为什么读它**

随机细分透光方块 traversal shader。它把 offset grid 中的随机 subdivision cell 挤出成圆角方块，并在 raymarch 时记录 cell 边界、局部尺寸和 id，再叠加 GGX 风格 BRDF、软阴影、AO、假次表面散射和软反射，形成糖果色程序街区。

**做法拆解**

#### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    当前帧编号：标量，仅用于循环编译规避写法，不形成帧间状态
    编译配置：默认开启随机孔洞和软反射可见度，SUB=0
输出
    最终颜色：RGBA，近似显示空间，Alpha=1
核心数据
    相机射线：记录，含世界空间起点与单位方向
    叶格描述：记录，含交错大格编号、三层子格编号、XZ局部中心与尺寸
    场景样本：记录，含定制距离估计、地面/方块对象距离和到叶格边界的射线参数
    命中载荷：瞬时记录，含距离、子格编号、高度、局部点与局部尺寸；由全局变量暂存
    命中记录：记录，含沿射线距离与已复制的命中载荷，世界空间
    光照数据：记录，含两路软阴影、六点AO和十点经验厚度权重

Pass/模块依赖
    Common代码 -> Image：提供微表面BRDF函数，不产生纹理或帧间状态
    Image -> 最终颜色：无输入通道、无反馈，单Pass完成查询、着色与后期

引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场几何与材质载荷同步合并
引用 公共逻辑::查询式递归格元与边界感知推进

函数 f查询当前随机细分叶格(世界点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 时间: 标量<秒>) -> (场景样本, 命中载荷)
    交错大格编号, 格内点 = f映射到三单位宽交错格(世界点.xz)
    左边界, 右边界 = -格尺寸 / 2, 格尺寸 / 2
    [1] 重复 3 次:
        分割比例 = f正弦随机分割(大格编号, 子格编号, 层号, 时间)
        分割线 = mix(左边界, 右边界, 分割比例)
        子格编号, 左边界, 右边界 = f保留格内点所在的二维象限(...)
    局部尺寸, 局部中心 = 右边界 - 左边界, (左边界 + 右边界) / 2
    高度 = 1.4 * f程序高度(大格编号 + 局部中心) + 0.1
    [2] 方块距离 = f构造圆角二维盒挤出体(局部点, 局部尺寸, 高度)
    方块距离 = f加入圆顶并按随机位删除三个方向的孔洞(方块距离)
    地面距离 = 世界点.y + 1
    命中载荷 = (方块距离, 子格编号, 高度, 局部点, 局部尺寸)
    [3] 格边界距离 = f沿射线求当前细分格的最近出界参数(局部点, 局部尺寸, 射线方向)
    返回 (min(方块距离, 地面距离), 格边界距离, 命中载荷)

函数 f沿叶格边界约束追踪(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>, 时间: 标量<秒>) -> 命中记录
    行进距离 = 0
    最多循环 96 次:
        场距离, 格边界距离, 当前载荷 = f查询当前随机细分叶格(射线起点 + 行进距离 * 射线方向, 射线方向, 时间)
        如果 abs(场距离) < 0.001 或行进距离 > 15: 结束循环
        行进距离 += min(场距离, 格边界距离)
    立即复制最后一次查询写入全局变量的命中载荷，避免后续查询覆盖
    返回 (min(行进距离, 15), 命中载荷)

函数 f计算命中几何与经验光照(命中点: 三维位置<世界空间>, 法线: 单位方向<世界空间>, 时间: 标量<秒>) -> 光照数据
    [4] 直射方向与反射方向各做最多48步软阴影，沿法线采样6点AO
    沿灯方向取10个递增随机距离样本并平均，得到经验次表面权重
    返回光照数据；十点结果不是随机游走或物理体积积分

函数 f合成叶格材质(命中载荷, 法线: 单位方向<世界空间>, 观察射线: 单位方向<世界空间>, 光照数据) -> 表面颜色: 线性RGB
    [5] Common中的Schlick Fresnel、GGX分布与Smith几何项合成介电镜面
    子格编号产生橙粉色板；地面改为深灰；再加入直射漫反射、背光、经验SSS、天空环境与软反射可见度
    返回表面颜色；软反射可见度不发射第二条反射求交射线

顶层流程
    屏幕坐标 = 对中心像素坐标应用源码鱼眼校正
    相机位置, 观察点 = f沿程序路径移动相机(时间)
    相机射线 = f构造世界空间观察射线(屏幕坐标, 相机位置, 观察点)
    命中记录 = f沿叶格边界约束追踪(相机位置, 相机射线.方向, 时间)
    如果命中记录.沿射线距离 < 15:
        命中点 = 相机位置 + 命中记录.沿射线距离 * 相机射线.方向
        法线 = f用六次场查询估计中心差分法线(命中点)
        光照数据 = f计算命中几何与经验光照(命中点, 法线, 时间)
        表面颜色 = f合成叶格材质(命中记录.命中载荷, 法线, 相机射线.方向, 光照数据)
    否则: 表面颜色 = f计算天空颜色(相机射线.方向)
    [6] 显示颜色 = 依次应用远景天空雾、太阳方向八次幂散射、atan亮部压缩与1/2.2幂编码
    最终颜色 = (显示颜色, 1)
```

#### 逻辑梳理

一句话心智模型：每次场查询只沿当前点所在的三层随机细分分支找到一个叶格，再用叶格边界限制射线步长，避免跨格时漏掉下一格完全不同的挤出块。

1. 确认单Pass与共享代码边界。 Common 只向 Image 提供微表面BRDF函数，不产生纹理；Image 接收像素、分辨率、时间和帧号，没有输入通道或历史反馈。时间驱动相机路径与动态分割，当前帧编号只参与规避编译器展开的循环写法，不代表跨帧状态。
2. 只遍历当前点所在的细分分支。 射线采样点先进入宽度3的交错XZ大格，每层分别沿X、Z随机切分并只保留包含当前点的象限。三层后输出叶格编号、中心和尺寸；理论上有64个叶格，但单次查询只访问一条三层路径，因此细分成本固定。
3. 从叶格构造距离估计与载荷。 叶格中心和编号产生局部坐标及程序高度，圆角二维盒被沿Y挤出，再修圆顶部并按随机位挖三个方向孔洞，地面作为第二对象取较小距离。产出的距离、编号、高度和局部几何供追踪与着色共享；平滑最大值和差集使它只是距离估计，不是严格SDF。
4. 用叶格边界约束推进。 每次场查询还根据射线方向求离开当前叶格的参数，追踪器最多96轮并使用 min(场距离, 格边界距离)。这个值限制步长而非加速跳跃，确保越界后重建下一格的随机细分；接近轴平行时某轴除法会变得很大，通常由另一轴决定边界。
5. 复制命中载荷后再补几何查询。 追踪结束时，全局变量保存最后查询的子格编号、高度、局部点和尺寸，源码立即复制它们，因为后续 map() 会覆盖全局载荷。有效命中再以六次查询估计法线，并把固定载荷与法线交给照明阶段，维持颜色和实际叶格一致。
6. 计算高成本的经验可见度。 命中点沿直射和反射方向各做最多48步软阴影，沿法线做6点AO，并沿灯方向取10个递增随机样本估计厚度。产出的可见度和经验SSS进入材质合成；默认成功像素最坏为214次场查询，十点SSS不是随机游走或物理体积积分，反射软阴影也不是二次反射求交。
7. 合成糖果材质并收束远景。 子格编号生成橙粉色板，Common中的Schlick、GGX和Smith项塑造介电高光，再叠加漫反射、背光、经验SSS和天空环境。最后按距离混回天空，加入太阳方向亮斑，经 atan 压缩和幂律编码输出，形成半透明糖果感与连续远景。

#### 关键算法

1. 只遍历当前分支的随机细分。 map() 不生成完整四叉树。它从 left=-dim/2、right=dim/2 开始，每轮用时间变化的二维正弦值确定 X、Z 分割线，再由 step(0,q-split) 选择当前点所在侧并更新边界。三轮后理论上形成 2^(2*3)=64 个叶格，但单次查询只访问一条三层路径，因此细分成本固定。idd 按层累加二进制式权重，后续既参与孔洞随机，也成为颜色载荷。

2. 从叶格构造带孔挤出体。 叶格中心把 XZ 坐标归零，hf() 用编号生成高度；sBox() 给出二维圆角盒，opExtrusion() 把它沿 Y 挤出。随后 smax 与球面项修圆顶部，并按 hash33(idd) 在 XY/XZ/YZ 三个方向做差集。平滑最大值和多重差集意味着结果应视为距离估计。命中载荷通过全局 gVal/gP/gDim 暂存，属于距离场几何与材质载荷同步合并所述的全局副作用做法；主追踪结束后立即复制这些值，避免后续法线和阴影查询覆盖它们。

3. 格边界约束不是更大的加速步。 本例采用查询式递归格元与边界感知推进中的限制型协议。gCD=min(abs((gDir.xz*dim-q)/gRd.xz))+.0001 求当前射线离开叶格所需的射线参数，trace() 使用 t += min(d,gCD)。它的作用是把步长限制在当前格有效范围内：若直接使用当前格的 d 穿过边界，下一格可能有更近的不同几何。这个变体接续SDF 光线步进与几何缓冲，最多 96 轮，以 abs(d)<.001 或 t>15 停止；接近轴平行时除法会产生很大值，另一轴通常决定出界距离。

4. 命中后的完整查询预算。 默认开启 SOFT_RELECTIONS 且 SUB==0。成功像素最坏包含主追踪 96 次、中心差分法线 6 次、直射与反射方向软阴影各 48 次、AO 6 次、SSS 10 次，共 214 次 map()。每个 map() 都执行 3 层细分；软阴影也使用 min(d,gCD) 并钳制到 [.005,.25]。SSS 只沿光方向取 10 个递增随机样本并平均 clamp(map/d,0,1)，不是随机游走或体积积分。

5. 共享代码中的微表面 BRDF。 Common 的 getSpec() 使用 D*G*F/(4*NdotV)：F 是 Schlick Fresnel，D=alpha/(pi*b^2) 且 alpha=rough^4，G 是观察与光照两侧 Schlick 几何项乘积。rough=.35 让高光集中但不尖锐；type=0 保留介电漫反射，f0=.16*fresRef^2 在 fresRef=.7 时约为 0.0784。反射方向软阴影 shR 只是环境反射可见性的近似，并没有发射第二条反射求交射线。

6. 颜色与远景收束。 子格随机数驱动橙粉色余弦色板，地面单独压成深灰；直射漫反射、背光、SSS、天空环境项和 BRDF 高光先在线性空间相加。smoothstep(.4,1,t/FAR) 只在远距离混入天空，随后太阳方向八次幂形成亮斑，atan(col*2) 压缩亮部，再做 1/2.2 幂输出。

#### 难点效果怎样形成

- 不规则街区 = 交错大格 + 三层二维随机切分 + 编号高度。 删除三层切分、直接使用初始 3×3 格后，相机和材质仍工作，但所有方块会变成同尺寸规则街区，随机密度层次消失。
- 可靠穿格 = 当前叶格距离 + 射线到叶格边界距离。 把 t += min(d,gCD) 替换为 t += d 后，格内方块公式仍存在，但射线可能用旧格的距离跨过边界并漏掉新格的小块或孔洞，边界闪烁和穿透风险上升。
- 糖果质感 = 暖色编号 + GGX 高光 + 假 SSS + 反射方向遮蔽。 删除十点 subsurface() 后几何、颜色和镜面仍保留，但逆光边缘的暖透感消失；删除 shR 后仍有高光，却失去反射在遮挡区的软变化。
- 洞口细节 = 三方向随机差集 + 圆顶修整。 关闭 DISPLAY_HOLES 后细分尺度和高度完全保留，方块会退化为完整圆角实体，画面复杂度明显下降但追踪更稳定。

**独特亮点**

对随机细分结构，raymarch 时可保存 cell wall distance 和 cell-local 信息，避免每步都当作完全未知 SDF 场。；把 BRDF 函数放在 common.glsl，能让主图像 pass 更集中在几何 traversal。；顶部挖槽不需要布尔网格，直接在当前 cell 局部坐标里叠加另一个 sBox() 差集即可。；假 SSS 可以通过沿光线/法线/视线方向采样少量距离场获得“半透明”错觉。；与 Cubic Dispersal 一起看，能学习同一类 subdivision idea 在形态生成和材质表现上的两种侧重点。

**学习动作**

- 在源码中定位“GGX 微表面、PBR 与环境光照”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#241 Extruded Bauhaus Truchet Pattern / 完整的程序材质/几何构图样本、#541 Are Gee Be / 软融合 RGB SDF 球体的 raymarch 光照实验、#391 Bubble Buckey Balls / 重复 buckyball SDF 场景、#298 Image Based PBR Material / Shadertoy 版 image based PBR 材质实验

**边界与注意**

- 代码体量大，含多套 hash、SSS 和反射开关，直接复用前需要先固定宏配置。
- 假 SSS 只是视觉近似，不能代表真实体积散射。
- 当前预览完整，但没有对宏 DISPLAY_HOLES、SOFT_RELECTIONS、SUB 的不同组合做截图对比。
