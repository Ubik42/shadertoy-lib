# [SH17C] Physically Based Shading

```yaml
id: 4sSfzK
name: "[SH17C] Physically Based Shading"
author: knarkowicz
source_url: https://www.shadertoy.com/view/4sSfzK
local_folder: assets/love-top-1000/000618-4sSfzK-_SH17C_Physically_Based_Shading
render_sample: artifacts/render-samples/4sSfzK-_SH17C_Physically_Based_Shading.png
deep_status: reviewed_visual_and_code_pbr_courseware
```

## 简介

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

## 视觉理解

本地截图可信。画面像一个可交互 PBR 课件：左侧菜单列出 Surface/Lighting 参数，中间是可旋转的金属/介质材质物体，右上是解释反射/折射的示意图。它不是单纯展示一个漂亮材质球，而是把教学 UI、示意图和实时渲染场景整合到 shader 里。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
函数 f缓冲区A(像素坐标):
    如果 像素坐标 位于 8x8 状态区之外: 丢弃
    上一帧状态 = f读取上一帧缓冲区A的像素(0,0)与(1,0)
    [1] 当前状态 = f按鼠标按下位置更新(菜单, 金属标记, 粗糙度, 基色编号, 焦点, 物体旋转)
    如果 当前帧编号 < 1: 当前状态 = f清零状态()
    返回 f把当前状态写入像素(0,0)与(1,0)
函数 f图像输出(像素坐标):
    状态 = f读取当前缓冲区A的像素(0,0)与(1,0)
    屏幕坐标 = f转为等比例中心坐标(像素坐标)
    相机射线 = f从固定相机生成射线(屏幕坐标, 状态.物体旋转)
    [2] 命中 = f光线步进命中(相机射线, f场景距离, 50, 0.001, 5)
    如果 命中:
        几何法线 = f六次中心差分法线(命中点)
        环境遮蔽 = f沿法线六点采样(命中点)
        [3] 材质 = f由金属标记粗糙度基色构造材质(状态)
        [4] 直接漫反射, 直接镜面 = f计算方向光与微表面分项(材质, 几何法线)
        [5] 环境漫反射 = f球谐辐照度(几何法线) * 材质.漫反射色
        环境方向 = f反射方向(相机射线.方向, 几何法线)
        环境镜面 = f混合两张立方体贴图与球谐结果(环境方向, 材质.粗糙度)
        环境镜面 *= f环境反射近似(材质.镜面基色, 材质.粗糙度, 法线视线夹角)
        漫反射, 镜面 = f环境遮蔽调制(直接漫反射 + 环境漫反射, 直接镜面 + 环境镜面, 环境遮蔽)
        [6] 场景颜色 = f按当前菜单选择(漫反射, 镜面, 分布项, 菲涅耳项, 几何项, 漫反射 + 镜面)
        场景颜色 = f转为显示空间(场景颜色)
    否则: 场景颜色 = f绘制背景与解析地面暗影(相机射线)
    课件图层 = f绘制示意图文字菜单滑块(屏幕坐标, 状态, 字体纹理)
    返回 f覆盖合成(场景颜色, 课件图层)
```

### 逻辑梳理

1. Buffer A 只在左下角 `8x8` 状态区运行；它从自身上一帧的 `(0,0)`、`(1,0)` 两个 texel 读出七个状态量，再由鼠标位置更新菜单、滑块、颜色选择和物体旋转。`iChannel1` 虽绑定键盘纹理，源码没有读取它。
2. Image 在同一帧读取 Buffer A 当前输出，把像素变成保持纵横比的中心屏幕坐标，并以固定相机发出世界空间射线；状态中的 `objRot` 只旋转 SDF 物体坐标。
3. `CastRay` 最多查询 50 次 `Scene`。命中后再以 6 次场函数求世界空间法线、沿法线 6 次求 AO；未命中则只画背景和一个解析平面暗影。
4. 金属开关把基色分流：金属没有漫反射且以基色作为镜面 `F0`，介质保留基色漫反射并固定 `F0=0.02`；滑块值平方后进入粗糙度计算。
5. 直接光把 Lambert 形状的漫反射与 GGX 风格的分布项、可见性项、Schlick Fresnel 相加；环境光则由固定球谐系数提供漫反射、两张 cubemap 与球谐结果提供粗糙镜面近似。
6. 当前菜单可把最终材质切成 diffuse、specular、D、F、G 单项视图；最后 UI 函数再用字体纹理、二维 SDF 图元和状态值覆盖课件文字、箭头、菜单与控件，形成可操作的教学页面。

### 关键算法

**1. 两个 texel 构成帧间交互状态。** `LoadState()` 从 Buffer A 的上一帧读取 `(menuId, metal, roughness, baseColor)` 与 `(focus, focusObjRot, objRot)`；`SaveState()` 只在 `(0,0)` 和 `(1,0)` 写回，其余状态区像素为零，区外直接 `discard`。鼠标坐标先归一化，再映射到约 `[-100,100]` 的界面坐标，不同矩形命中区决定焦点。首帧末尾强制清零，因此默认值实际依赖随后帧的交互分支，而不是显式初始化结构体。Image 每像素固定做 2 次状态 `texelFetch`；Buffer A 每个有效状态像素也做 2 次历史读取。

**2. 50 步 SDF 展示物体。** 本例接入[《SDF 光线步进与几何缓冲》](../公共逻辑/SDF光线步进与几何缓冲.md)，但没有输出独立几何缓冲，而是在 Image 内立即着色。`Scene()` 把圆盘、圆柱、盒和球做并、差组合；`CastRay()` 在 `h<0.001` 或 `t>5` 时停止，预算为 50 次场查询。若 50 步耗尽但 `t<=5`，函数仍返回正距离并被当作命中，这是实现边界。真实命中路径的完整上界是 `50 + 6` 次法线场查询 `+ 6` 次 AO 查询，即每像素最多 62 次 `Scene()`；法线函数名虽可理解为中心差分，但源码确实是正负三轴共 6 次。

**3. 金属度和粗糙度只控制一套教学材质。** `baseColor=pow(BASE_COLORS[id],2.2)` 先把调色板近似转入线性空间。金属时 `diffuseColor=0`、`specularColor=baseColor`；介质时两者分别为 `baseColor` 与 `0.02`。这不是连续 metallic 工作流，而是 `metal` 的二值切换。感知粗糙度 `s.roughness` 先平方成 `roughnessE`，再以 `max(0.01, roughnessE)` 避免直接光分布项在零粗糙度处奇异。

**4. 源码实际实现的是直接光微表面分项，不是采样型 BSDF。** 本例接入[实时微表面直接光的 D/F/V 分项与金属度分流](../公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)。`DistributionTerm()` 是 GGX/Trowbridge-Reitz 形状，`VisibilityTerm()` 把 Smith 双向遮蔽与分母合进 joint visibility，`FresnelTerm()` 使用 Schlick 五次幂。镜面项最终写成 `lightColor * F * D * V * PI * NdotL`；漫反射则是 `diffuseColor * lightColor * NdotL`，没有显式 `1/PI`。代码不生成随机方向，没有 PDF、throughput、bounce 或 MIS，因而这里的 D/F/V 只是确定性局部着色分项，不能按路径追踪 BSDF 理解。

**5. 环境光是手工打包的 IBL 近似。** 漫反射用固定 St. Peter 球谐九系数在法线方向求二阶辐照度。镜面在同一反射方向各采样 `iChannel2`、`iChannel1` 一次，再按粗糙度从清晰 cubemap 混到模糊 cubemap，继续混向 `SHIrradiance(refl)`；`EnvBRDFApprox()` 用解析拟合替代 BRDF LUT。它没有按 roughness 选择 cubemap mip，也没有运行时预过滤。命中像素因此固定读取 2 次 cubemap；字体层的 `InfoText()`、`MenuText()` 各调用一次 `TextSDF()`，最多再读 2 次 `iChannel3` 字体纹理。

**6. 菜单既是解释层也是 BRDF 调试开关。** `MENU_DIFFUSE`、`MENU_SPECULAR` 直接选择两项总贡献；`MENU_DISTR` 输出 `D`；`MENU_FRESNEL` 实际输出的是 `EnvBRDFApprox` 结果而不是上方直接光 `lightF`；`MENU_GEOMETRY` 用 `lightV * 4NoVNoL` 近似还原几何项。源码还构造了随时间旋转的矩阵 `rot`，却从未使用，是死代码。最后 `pow(color*0.4,1/2.2)` 才进入显示空间，UI 颜色则在显示侧直接覆盖，所以这不是统一线性色彩管理的完整渲染管线。

### 难点效果怎样形成

- 材质可信度来自“二值金属分流 + 粗糙度平方 + 直接光 D/F/V + 球谐漫反射 + 粗糙环境镜面 + AO”共同作用。只保留直接光时，物体轮廓和主高光仍在，但背光面失去环境颜色；只保留 IBL 时，材质仍可读，却失去明确的主光方向。
- 粗糙镜面不是动态卷积结果，而是两张预制 cubemap 和低频球谐之间的分段混合。删除第二张 cubemap 采样并固定使用 `env1`，粗糙度滑块仍会改变直接光高光宽度，但环境倒影不会随粗糙度明显变糊，这能直接验证两条粗糙度路径是分开的。
- 课件观感依赖 3D 材质与 2D 解释层联动。关闭 `Diagram()`、`InfoText()`、`MenuText()` 和 `DrawMenuControls()` 后，PBR 展示物仍完整渲染，只会退化成普通材质 demo；这证明“课件”不是场景着色的副产物。
- `SceneAO()` 只是 6 点法线方向距离采样。删除 AO 后，主体几何和高光不变，凹槽、底座接合处及掠射角的压暗会消失；它不是屏幕空间 AO，也不参与阴影射线。

## 其他信息

### 可复用技巧

- 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。
- SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。
- PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。
- 同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

### 局限

- UI 和渲染逻辑耦合在一个大文件中，复用前需要拆分。
- PBR 是实时近似和教学实现，不是离线路径追踪基准。
- 本地自动截图只捕捉默认状态，未覆盖所有菜单交互分支。

### 当前代码阅读

两 pass：Buffer A 保存交互状态，Image 负责画 UI、课件图和 3D 物体。Buffer A 用前几个像素存 `menuId`、metal、roughness、baseColor、focus、旋转等状态，并读取 keyboard/mouse 输入更新它们。

Image 代码分三层：

- UI/课件层：`TextSDF`、`Diagram`、`MenuText`、`DrawMenuControls` 用 SDF 字体、圆、矩形、箭头画文字菜单和右侧示意图。
- 几何层：`Scene` 用 sphere、torus、box、disc、cylinder 等 SDF 组合出一个带切片/底座的展示物体；`CastRay`、`SceneNormal`、`SceneAO` 做 raymarch、法线和环境遮蔽。
- PBR 层：`VisibilityTerm`、`DistributionTerm`、`FresnelTerm` 分别对应 microfacet 的 V/D/F；`SHIrradiance` 和 `EnvBRDFApprox` 做环境漫反射和镜面近似，cubemap 输入提供环境反射。

截图当前选中 Surface，因此右侧文字解释 Snell's law，左侧有 metal、dielectric、roughness 和 base color 控件。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、多 Pass 管线、反馈 Buffer 与时间累积。难度 3，定位：教程样本。

学习说明：

一个完整的 PBR 教学 shader/课件。它用 Buffer A 存交互状态，Image 中同时实现 SDF UI、文本、示意图、raymarched 展示物体和基于 microfacet 的 PBR 着色。用户可切换表面、光照、diffuse、specular、distribution、Fresnel、geometry 等章节，观察 metal/roughness/base color 等参数如何改变材质。适合学习 shader 内 GUI、状态保存和实时 PBR 教学可视化。

学习要点：
- 用极少 buffer 像素保存 UI 状态，可以在 Shadertoy 中做交互应用。
- SDF 字体/按钮/滑块让 shader 自己成为完整课件界面。
- PBR 公式拆成 D/V/F/IBL 函数，便于教学和调参。
- 同一 shader 同时画 2D 图解和 3D 物体，适合技术演示。

练习方向：
- 第一阶段只实现状态页。用 Buffer A 的少量 texel 保存 `menuId`、metal、roughness、baseColor、focus 和旋转，输出状态纹理调试图确认交互写入稳定。
- 第二阶段搭 shader 内 UI。分别调试 `TextSDF`、`MenuText`、`DrawMenuControls` 和 `Diagram`，让菜单、滑块、焦点和说明文字都能独立显示。
- 第三阶段建立展示物体。用 `Scene`、`CastRay`、`SceneNormal`、`SceneAO` 渲染同一个 raymarched 展示物体，再接入基础 diffuse/specular 作为 PBR 前的对照。
- 第四阶段拆 PBR 公式页。将 `DistributionTerm`、`VisibilityTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox` 分成页面，逐项切换并输出单项贡献图。
- 第五阶段做参数响应矩阵。固定光照，扫描 metal、roughness、baseColor，导出 3x3 或 4x4 材质矩阵，观察参数如何影响高光、漫反射和环境反射。
- 第六阶段建立教学截图集。按 Surface、Lighting、Distribution、Fresnel、Geometry 等菜单采样截图，形成“2D 图解 + 3D 材质响应”的图集。
- 第七阶段写课件边界。它是交互 PBR 课件，不只是材质球 shader；前端应支持菜单状态切换，否则单张默认页无法覆盖学习价值。
- 增加 interactive-state buffer viewer。显示 Buffer A 中的 `menuId`、metal、roughness、baseColor、focus、旋转和鼠标/键盘更新路径。
- 做 shader-course UI 分层。分别展示 `TextSDF`、菜单文字、滑块控件、焦点状态、右侧 `Diagram` 和 2D 图解层。
- 建 PBR formula contribution 面板。输出 `DistributionTerm`、`VisibilityTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox`、直接光和环境反射贡献。
- 做菜单页截图矩阵。Surface、Lighting、Diffuse、Specular、Distribution、Fresnel、Geometry 等页面分别采样，配合 metal/roughness/baseColor 参数响应。
- 前端展示建议：提供 state-texel inspector、menu/page switcher、D/V/F/IBL contribution views、material-parameter matrix、2D diagram + 3D object linked preview 和“交互 PBR 课件非单张材质球截图”提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、交互课件、多 pass 反馈和预览能力缺口；需要把它按“教学应用”而不是单个 PBR 球分类。
- Pass / 状态结构：Buffer A 读取 keyboard/mouse preset 与自身历史 buffer，用少量 texel 保存 `menuId`、metal、roughness、baseColor、focus 和旋转。Image 读取 Buffer A、环境 cubemap/纹理和字体/噪声资源，同时绘制 UI、示意图和 3D 展示物体。
- 核心算法：Image 中 `TextSDF`、`MenuText`、`DrawMenuControls` 和 `Diagram` 负责课件 UI；`Scene`、`CastRay`、`SceneNormal`、`SceneAO` 负责 SDF 展示模型；`VisibilityTerm`、`DistributionTerm`、`FresnelTerm` 分别对应 microfacet 的 V/D/F，`SHIrradiance` 与 `EnvBRDFApprox` 负责环境光漫反射和镜面近似。
- 资源判断：没有模型、视频、musicstream、sound 或 volume；依赖 cubemap/纹理、keyboard/mouse 状态和反馈 buffer。外部资源用于环境和字体/UI 辅助，PBR 逻辑在源码中。
- 预览边界：默认截图只能证明 Surface 页和初始参数；完整价值在菜单切换、参数调整、示意图变化和材质响应，需要前端支持交互录制或状态采样。
- 知识库用途：适合作为“shader 内 GUI 课件”“实时 PBR D/V/F 拆解”“状态 buffer 保存控件值”“2D 图解 + 3D raymarch 联动”的重点教学案例。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：默认帧显示 Surface 页面，左侧是自绘菜单/滑块，右侧是折射/反射示意图，中间是 raymarched 材质展示物体。
- 分类结论：视觉主分类应是“UI/游戏/教学 / 教程_技法图鉴”，学习主章节应是“PBR、BRDF、粗糙度与金属度”。它的学习价值不只在材质球，而在把 PBR 公式拆成可交互课程页。
- 源码证据：`TextSDF`、`MenuText`、`DrawMenuControls`、`Diagram` 构成课件界面；`Scene`、`CastRay`、`SceneNormal`、`SceneAO` 构成展示物体；`VisibilityTerm`、`DistributionTerm`、`FresnelTerm`、`SHIrradiance`、`EnvBRDFApprox` 对应 microfacet/IBL 教学模块。
- 运行能力：依赖 cubemap/texture、keyboard/mouse 和反馈 buffer；当前本地静帧只能代表默认课件页，后续若做教学截图集，应按菜单项采样 Surface、Lighting、Distribution、Fresnel、Geometry 等页面。
