# [SH18] BabyToy

```yaml
id: lldyWn
name: "[SH18] BabyToy"
author: BigWIngs
source_url: https://www.shadertoy.com/view/lldyWn
local_folder: assets/love-top-1000/000151-lldyWn-_SH18_BabyToy
thumbnail: assets/love-top-1000/000151-lldyWn-_SH18_BabyToy/thumbnail.jpg
render_sample: artifacts/render-samples/lldyWn-_SH18_BabyToy.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 简介

胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。

## 视觉理解

本地截图显示一个红橙色胎儿包裹在发光球形羊膜中，背景是深蓝噪声雾感。脚、手、头部轮廓、耳朵和脐带都能看清，画面靠半透明红光、边缘 Fresnel 和柔和背景构成“子宫内”视觉。

它不是抽象图案，而是高复杂度 SDF 角色/有机体建模。应归入 raymarching-sdf、patterns-geometry、lighting-materials、procedural-noise、texture-media 和 visual-composition。metadata 声明了 musicstream，但当前 GLSL 实际没有采样 `iChannel2`，本地画面不依赖原曲频谱。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Common + Buffer A + Image。Common 提供 hash、2D/3D 平滑噪声和分层噪声。Buffer A 只在前几帧或分辨率变化时生成背景噪声，并把屏幕宽度写入 alpha 作为重建检测，这张 buffer 后续用于背景纹理衰减。

Image pass 是主体。`Map` 用多个 SDF 组合胎儿：`dHead` 建头、耳、眼缝、嘴和鼻；`dBody` 建躯干；`dCord` 建螺旋脐带；`dHand` 和 `dFoot` 用可变半径 capsule、toe capsule、指甲和脚趾细节构造四肢。大量 `smin` 负责把球、胶囊和细节软连接起来，`USE_BOUNDING_VOLUMES` 用粗包围体提前返回，减少远处复杂部件的计算。

`Render` 先用 `RaySphere` 求羊膜球交点，未进入球体时只画背景。进入球体后会轻微弯曲视线制造折射感，再用 `CastRay` 以最多 200 步 raymarch 胎儿 SDF。命中后用四点差分法线、环境遮蔽、可移动光源、Fresnel 和廉价 SSS 上色。SSS 的做法是在命中点沿视线推进一点再调用 `Map`，用穿透距离给手脚等位置补红色透光。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、多 Pass 管线、反馈 Buffer 与时间累积、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：参考样本。

学习说明：

胎儿羊膜 SDF 有机体 shader。它用软并集胶囊和球体搭出胎儿、四肢、五官和脐带，再用球形边界、折射式射线弯曲、AO、Fresnel 和简化次表面散射塑造子宫中的半透明红光。适合学习复杂 SDF 角色拆件、包围体优化和廉价 SSS。

学习要点：
- 复杂生物体可以拆成头、躯干、四肢、附属物等 SDF 模块，再用 smin 软连接。
- 胶囊半径沿长度插值，比固定半径 capsule 更适合手指、脚趾和肢体。
- 粗包围体提前返回能显著降低角色 SDF 的远距离求值成本。
- 球壳相交后弯曲 ray direction，可以廉价模拟液体/膜内折射感。

练习方向：
- 先把角色拆成头、躯干、四肢、手脚和脐带几个 SDF blockout，只输出 distance、part id 和 `smin` 过渡区域；重点练习复杂有机体如何由小模块软连接，而不是一开始追求完整造型。
- 将固定半径 capsule 改成沿长度插值的 variable-radius capsule，分别用于手指、脚趾、肢体末端和脐带；给半径曲线做可视化滑条，观察端部收束、关节过渡和肉感比例的变化。
- 加入粗包围球/包围盒提前返回，并在调试模式统计每条 ray 的 SDF 求值次数；对比开启/关闭包围体时远距离空射线、角色边缘和羊膜内部的性能差异。
- 用 `RaySphere` 先命中羊膜球，再在球内轻微弯曲 ray direction 做折射感；分别保存无羊膜、透明球壳、折射球壳三种图，理解膜内空间感主要来自 ray direction 被改写。
- 沿视线推进一点重新查距离场做红色近似 SSS，并把 Fresnel、AO、主光和 SSS 拆成独立通道；比较关闭 `USE_SSS` 后轮廓、透肉感和题材氛围如何变化。
- 学习记录里单独写明 metadata 的 musicstream 不是主体视觉输入，且源码为 CC BY-NC-SA 3.0；本例适合做“复杂 SDF 角色 + 膜内折射 + 近似次表面”机制学习，不适合直接工程复用。
- 做部件树与包围体表：头、躯干、手、脚、脐带、羊膜球分别列出粗包围体、精细 SDF 函数、材质/SSS 参与情况。复杂有机体学习要先知道哪些部件何时被计算。
- 输出 Map 求值热力图：每条 ray 的 `Map` 调用次数、是否触发包围体早退、最贵部件和命中部件 id。这个案例性能重，必须把优化路径可视化。
- 建立半透明贡献图：羊膜 Fresnel、内部角色 AO、SSS 红色透光、背景噪声和最终合成分开显示。半透明有机材质不是一个参数，而是多个近似层叠。
- 做题材与授权标签页：说明本地学习用途、CC BY-NC-SA 3.0、musicstream 非核心输入和题材敏感边界。前端展示这类条目时应让用途限制清楚可见。
- 前端学习页建议默认从 blockout/包围体模式打开，再逐步进入完整渲染，避免高复杂成图让学习者看不出建模结构。

### 学习拆解与前端展示补充

- 学习入口应是“复杂有机体 SDF 分件 + 半透明膜内渲染”。这篇不能只看最终图，必须把头、身体、手脚、脐带、羊膜球、背景 buffer 和 SSS/Fresnel 拆开看。
- 前端应提供部件树：每个部件显示粗包围体、精细 SDF、soft-min 连接区域、材质参与和是否触发早退。复杂角色 SDF 的学习重点是组织结构，而不是一口气读完整 `Map`。
- 调试图建议包括 part id、distance、包围体命中、Map 调用热力图、羊膜球交点、折射 ray direction、AO、Fresnel、SSS 红色透光和最终合成。这样能把建模、优化和半透明材质分层解释。
- 可交互参数建议包括部件开关、soft-min 半径、可变 capsule 半径曲线、包围体开关、SSS 强度、Fresnel 强度、羊膜折射强度和背景噪声强度。另需固定展示 CC BY-NC-SA 3.0 与题材提示。
- 前端展示建议：详情页默认打开“blockout/包围体”模式，左侧显示完整渲染，右侧显示部件树和性能热力图；用户确认结构后再切到完整材质模式，避免复杂成图遮住学习路径。

## 其他信息

### 可复用技巧

- 复杂生物体可以拆成头、躯干、四肢、附属物等 SDF 模块，再用 `smin` 软连接。
- 胶囊半径沿长度插值，比固定半径 capsule 更适合手指、脚趾和肢体。
- 粗包围体提前返回能显著降低角色 SDF 的远距离求值成本。
- 球壳相交后弯曲 ray direction，可以廉价模拟液体/膜内折射感。
- 沿视线推进一点再查距离场，可以做近似次表面散射的红色透光。

### 局限

- 源码注释也说明编译和运行都比较重，低端设备帧率会吃紧。
- 角色形态高度手工调参，复用时更适合当建模范例，而不是直接参数化生成任意角色。
- metadata 声明了 SoundCloud musicstream，但当前源码没有实际采样该通道；本地预览使用默认/合成纹理也能呈现主体画面。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/lldyWn-_SH18_BabyToy.png`
- 本地源码：`assets/love-top-1000/000151-lldyWn-_SH18_BabyToy/common.glsl`、`buffer_a.glsl`、`image.glsl`
- 输入资源：`buffer` feedback x2，metadata 声明 `musicstream` x1；当前主体源码未读取 musicstream。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、授权风险复核、复杂 SDF 角色和多 pass 背景 buffer；已有有效截图，但需要把授权、音频和程序建模边界标清。
- Pass / 状态结构：Common 提供 hash 与 2D/3D 噪声；Buffer A 只在前几帧/分辨率变化时生成背景噪声，并用 alpha 存宽度做重建检测；Image 是主体，`Map` 组合 `dHead/dBody/dCord/dHand/dFoot`，开启 `USE_BOUNDING_VOLUMES` 和 `USE_SSS`，先 `RaySphere` 进入羊膜球，再弯曲 ray direction 做折射感，`CastRay` 命中胎儿 SDF，最后用 AO、Fresnel、light 和近似 SSS 上色。
- 资源判断：没有模型资源；胎儿、脐带、四肢和羊膜都由 SDF/胶囊/球体程序建模。SoundCloud musicstream 只在 metadata/注释里，当前 GLSL 没有采样 `iChannel2`，不是视觉核心输入。
- 预览边界：本地截图可信；缺音乐只影响氛围，不影响主体。主要风险是 CC BY-NC-SA 3.0 授权和题材敏感性，知识库应保留用途限制。
- 调试建议：拆“复杂有机体 SDF 分件”“包围体优化”“羊膜折射 + 近似 SSS”三个学习条目；Web 查看器给 rights-risk 样本增加明显授权标签。

### 质量审计记录

审计结论：这是复杂有机体 SDF 建模、包围体优化、羊膜折射和近似 SSS 的综合案例，源码标注 CC BY-NC-SA 3.0。它应作为高级角色/有机体建模样本，metadata 中的 musicstream 不是视觉核心。

教学拆解应先讲 `Map` 的模块化分件：头、躯干、手脚、耳鼻眼嘴、脐带都由球、胶囊、可变半径 capsule 和 soft min 组合；再讲 `USE_BOUNDING_VOLUMES` 如何降低远处复杂部件开销。渲染层则以 `RaySphere` 进入羊膜球、弯曲 ray direction、`CastRay` 命中胎儿、AO/Fresnel/廉价 SSS 上色为主线。

质量边界：形体高度手工调参，性能重，题材和授权都需要明显标记；SoundCloud musicstream 只影响页面氛围。手册中应拆成“复杂 SDF 分件”“包围体优化”“液体膜折射/SSS”三个学习条目。
