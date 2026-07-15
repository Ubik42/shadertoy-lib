# Light Propagation Volume

```yaml
id: XdtSRn
name: Light Propagation Volume
author: paniq
source_url: https://www.shadertoy.com/view/XdtSRn
local_folder: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume
thumbnail: assets/love-top-1000/000184-XdtSRn-Light_Propagation_Volume/thumbnail.jpg
render_sample: artifacts/render-samples/XdtSRn-Light_Propagation_Volume.png
deep_status: reviewed_visual_and_code_lpv_sh_propagation_deep
```

## 简介

一个 Shadertoy 版 `32^3` Light Propagation Volume。它先把 SDF 场景体素化为 geometry volume 和 albedo volume，再逐帧在邻居 voxel 之间传播球谐表示的 RGB 光通量，最终 raymarch 场景时从 LPV 中采样低频间接光和雾光。它是学习“体素 GI 缓存”非常清楚的案例：可见性来自 geometry volume，颜色来自 albedo volume，光能来自 radiance volume 的邻域传播。

## 视觉理解

原站缩略图是一个小型 Cornell-box 式 SDF 场景：红墙、蓝墙、白色球体、弯曲白色物体和地面被柔和间接光照亮。画面重点是彩色墙面对白色物体和地面的低频漫反射串色，说明它不是普通 SDF 直射光场景，而是在展示 voxel GI 的光传播效果。

本地截图是黑屏，不能代表原作。这个 shader 需要多个 buffer 在 `32^3` 体素 Light Propagation Volume 中逐帧传播球谐光照；自动 renderer 如果没有正确保持 Buffer C 历史、体素打包尺寸或足够的 settle frames，就容易得到空结果。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::辐射缓存的跨帧单步推进与预热

函数 f构建静态体积(输出 GeometryVolume A, AlbedoVolume B, 当前输出纹素 F):
    线性地址 = f二维纹素展平(F, 输出分辨率)
    如果 线性地址 >= 32^3: A = 0, B = 0；返回
    体素坐标 = f线性地址解码为三维坐标(线性地址)
    [1] 世界位置 = f把体素坐标映射到中心(0,1,0)、边长5的LPV盒
    距离 = f场景SDF(世界位置, iTime)
    A = 距离 > sqrt(3)/32 ? 0 : fSH投影(场景法线) * (1 - max(距离,0)/体素半对角)
    B.rgb = f场景材质(世界位置, iTime)

函数 f传播体积(输出当前LPV C, 当前输出纹素 F):
    总体素数 N = 32^3
    线性地址 = f二维纹素展平(F, 输出分辨率)
    颜色通道 = floor(线性地址 / N)
    体素地址 = 线性地址 - 颜色通道*N
    如果 iFrame == 0 或体素地址无效: C = 0；返回
    当前几何 = 当前帧 BufferA；当前反照率 = 当前帧 BufferB
    上一步辐射 = 上一帧 BufferC
    [2] 如果 f场景SDF(当前体素世界位置) >= 1:
        C = fSH投影(-场景法线) * 20 * RGB通道光色
        返回
    读取当前点周围8份几何SH与8份当前颜色通道反照率
    对 六个轴向邻居:
        邻居SH = f读取上一帧LPV(邻居, 当前颜色通道)
        [3] 对 当前体素六个面中除来向面外的5个面:
            入射通量 = fSH点积(邻居SH, 传播方向) * 面立体角
            透射通量 = 入射通量 * (1 - f几何遮挡)
            反射通量 = 透射通量 * f接收面朝向 * 当前反照率
            累加 fSH投影(出射方向) * (透射通量 + 反射通量)
    C = 30个面贡献之和

函数 f图像输出(输出颜色 O, 当前像素 F):
    f建立绕场景旋转的当前相机射线
    [4] 最多90次查询场景SDF:
        如果 上一步距离 < 0.001 或累计距离 > 20: 停止
        累计距离 += f场景SDF(射线点)
    如果 累计距离 < 20:
        命中点、法线、材质 = f重建表面属性
        查询方向SH = fSH投影(-reflect(视线, 法线))
        [5] 对命中点周围3x3x3个体素:
            分别读取当前帧 BufferC 的 R/G/B 三段SH并求查询方向照度
        颜色 = 材质 * f三二次插值(27个RGB照度)
    O = f线性sRGB(fACES(颜色))
```

### 逻辑梳理

1. 当前帧顺序是 Buffer A -> Buffer B -> Buffer C -> Image。A/B 无输入纹理，每帧都按当前 `iTime` 重新体素化；C 的 `iChannel0/1` 是当前帧 A/B，`iChannel2` 是自身上一帧；Image 的 `iChannel0` 是当前帧 C。
2. A、B 只使用各自输出前 `N=32^3=32768` 个二维纹素。A 的 `RGBA` 是表面法线的一阶四系数 SH 乘 opacity，空体素为零；B 的 `RGB` 是反照率、`A=0`。程序场景含随时间移动的 torus，因此这两个体积并非真正静态缓存。
3. C 把同一物理体素拆成连续三段：`[0,N)`、`[N,2N)`、`[2N,3N)` 分别保存红、绿、蓝标量辐射的四系数 SH。每个 C 输出 texel 只处理一个颜色通道；三段之外即使输出分辨率还有像素也没有消费者，`cmix` 为零。
4. `iFrame==0` 时 C 全部清零。之后距离几何至少 1 单位的体素每帧直接重写为环境注入；其余体素从上一帧六邻居传播。更新不保留本体素旧值，也不做残差/阈值收敛测试，每帧就是一次 Jacobi 式推进。
5. 每个邻居把入射分发到除回头面外的 5 个接收面，六邻居共 30 个方向贡献；当前 A 提供遮挡 SH，当前 B 提供反照率反弹。由于 C 读取旧辐射但读取新几何，移动 torus 的光场没有重投影或清空，会以每帧约一个 voxel 的传播速度追赶新场景。
6. Image 最多 90 步 raymarch 原始 SDF，命中后不是用 `-normal` 查询漫反射，而是用 `-reflect(rd,nor)` 查询 LPV，所以最终展示带有视角相关的高光式方向。启用的三二次插值每次着色读取 27 个体素、每体素 3 段，共 81 次 LPV texel fetch。
7. `calcFog`、球面 LPV 调试视图、最近邻 `sample_lpv_nn` 和普通 `sample_lpv` 都未接入活动路径，`LIGHT_Z` 也未使用；没有 Sound 或遗漏的渲染 Pass。当前画面只执行表面 LPV 着色与 ACES/sRGB 后处理。

### 关键算法

**1. 三维体素到二维纹理的地址协议。** `[1]` 接入[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)。本例先以 `z*32*32 + y*32 + x` 展平 `32^3` 体素，再按实际 Buffer 宽度还原二维纹素；C 又以 `channel*N` 分成 RGB 三段。A 用 `sh_project(normal)*opacity` 保存方向遮挡，`opacity=1-max(d,0)/(sqrt(3)/32)`；B 用同一世界映射保存材质 RGB。A 每体素至少 1 次 `doModel`，靠近表面时再以 4 次 `doModel` 求法线，最坏 5 次；B 的 `doMaterial` 再调用 1 次 `doModel`。A 与 C 的位置公式分别使用 `(pos-0.5)/32` 和 `(pos+0.5)/32`，存在一个 voxel 的采样偏移，迁移实现时不能把两者误写成完全相同的中心约定。

**2. 首帧清零、持续环境注入与跨帧推进。** `[2]` 接入[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)和[辐射缓存的跨帧单步推进与预热](../公共逻辑/辐射缓存的跨帧单步推进与预热.md)。首帧 C 显式为零；之后 `d>=1` 的区域不读取历史，而以 `sh_project(-normal)*20*vec3(1,0.9,0.85)[channel]` 持续注入。`LIGHT_Z=9` 没有参与判断，所以这不是单个 z 位置光源。传播区每帧完全由上一帧邻居重建，没有迭代次数上限或稳定检测；关掉 C 自反馈后，注入区仍亮，但靠近几何的传播区每帧都从空邻居开始，间接光无法建立。

**3. 六邻居、三十面 SH 传播。** `[3]` 对每个传播 texel读取 8 个 geometry、8 个 albedo 和 6 个上一帧 radiance，共最多 22 次纹理采样；六次 `sample_neighbors` 各调用 6 次 `accum_face`，其中回头面直接返回，实际累加 30 个面。一个物理 voxel 的 RGB 三段会重复这套工作，最多 66 次纹理采样。关闭 `USE_LPV_OCCLUSION` 会让通量穿过墙体；关闭 `USE_LPV_BOUNCE` 会保留透射传播但失去反照率着色的二次反弹。

**4. SDF 主射线的停止与命中边界。** `[4]` 接入[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。循环在上一距离 `h<0.001` 或累计 `t>20` 时停止，最多 90 次 `doModel`；命中后另有 4 次法线查询和 1 次材质查询，最坏 95 次。源码在耗尽 90 步后只要 `t<20` 仍会把它当命中，并未单独验证最终 `h<0.001`，复杂或非保守距离场可能产生假命中。

**5. 27体素三二次查询。** `[5]` 的活动宏 `USE_TRIQUADRATIC_INTERPOLATION=1` 读取 `3x3x3` 邻域，每个位置分别 fetch R/G/B 三个 SH texel，再通过 `shade_probe` 投影到反射视线方向，总计 81 次读取。切到 `#else` 的三线性分支会降为 8 个体素、24 次读取，但低分辨率 LPV 的块状变化更明显。被禁用的 `calcFog` 若接回，循环写成 `i<=10`，会执行 11 次同样的 81-fetch 查询，成本会大幅增加。

### 难点效果怎样形成

**低频彩色间接光。** RGB 分段 SH 让每个 voxel 保存带方向的低阶辐射；邻居通量经过当前材质反照率后，红墙、蓝墙等颜色逐帧扩散到附近表面。删掉 Buffer B 或把反照率固定为 1，传播仍运行，但彩色反弹会变成无材质区分的白光。

**几何遮挡与光漏的平衡。** Geometry Volume 只在表面附近以低阶 SH 和 opacity 表示遮挡，传播时再按入射方向衰减。关闭遮挡会明显穿墙；提高 opacity 或扩大表面厚度可减漏光，但会让狭小空间过暗，这是 `32^3` 体素与一阶 SH 的固有限制。

**多帧建立光场。** C 每帧只从六邻居前进一步，frame 0 又从全零开始，因此距离注入区 k 个 voxel 的位置至少要经过约 k 帧才收到贡献。把时间冻结但继续渲染帧，光场仍会推进；每帧清零 C 则只剩直接注入区，能验证画面并非单帧后处理。

**表面观感由查询方向和插值共同决定。** 反射视线 SH 查询让低频体积呈现较亮的视角变化，27 点插值则掩盖 `32^3` 网格。替换为表面法线并切到 8 点三线性后，结果会更接近漫反射 LPV，但块状分层更明显；删除 ACES/sRGB 只改变输出映射，不会改变体积传播状态。

## 其他信息

### 可复用技巧

- 3D 体素数据可以打包到 2D buffer，需要明确 pack/unpack 规则和 channel layout。
- LPV 文档要分清 geometry volume、albedo volume、radiance volume 三类数据。
- 球谐系数适合存低频漫反射光照，比存大量方向采样数组更省。
- 复杂 GI shader 的截图验证必须等待足够帧数，并确认 pass 历史没有被重置。
- 用同一个 SDF 场景同时生成体素缓存和最终 raymarch 画面，可以避免 mesh 资产和 UV 展开。
- LPV 很适合做“GI debug view”：单独显示 geometry、albedo、R/G/B radiance channel 和最终采样结果。

### 局限

- 当前本地样本黑屏，后续需单独调试多 buffer 历史、`32^3` 打包尺寸和 Buffer C 传播帧数。
- LPV 是低频 diffuse GI，不能表达锐利阴影、镜面反射或高频间接光。
- 光泄漏、体素分辨率不足和边界稳定性是 LPV 的天然问题，不能把它当 path tracing 结果。
- 源码把 SDF 场景、体素化、传播和渲染耦合在一个 Shadertoy 工程中，复用时需要拆模块。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，原因包括预览受限、`32^3` LPV、球谐光照、multi-pass propagation 和体素打包复杂度；需要把当前黑屏定位到体积数据链路，而不是视觉内容缺失。
- Pass / 状态结构：Common 定义 `lpvsizei=ivec3(32)`、2D/3D pack/unpack、SDF `doModel`、`doMaterial`、SH 投影/点积/irradiance。Buffer A 把场景采进 geometry volume，存 `sh_project(normal)*opacity`；Buffer B 存 albedo volume；Buffer C 读取 geometry/albedo/上一帧 LPV，按 RGB channel 分三段写 `32^3` radiance volume，`sample_neighbors` 从六方向邻居取 SH，`accum_face` 结合 solid angle、occlusion、反照率和 bounce 传播光。Image raymarch SDF 后用 `sample_lpv_trilin` 或 debug sampling 读取 LPV 给材质着色。
- 资源判断：没有模型、贴图或音频资源；场景和体素光照全程序生成。关键运行要求是 `32^3` 体素到 2D buffer 的尺寸/坐标一致，以及 Buffer C 历史反馈保留。
- 预览边界：黑屏最可能来自 LPV buffer 未初始化/未传播、channel 分段错位或自动 renderer 没有等待传播帧。
- 教学定位：放入“体素 GI / Light Propagation Volume / SH 低频光照 / 多帧传播缓存”章节；后续导出 geometry volume、albedo volume、LPV RGB SH 三段和 Image。

### 质量审计记录

审计结论：这篇应归入 multi-pass voxel GI / Light Propagation Volume / spherical-harmonics radiance propagation。它是低频 diffuse GI 缓存系统，不是 path tracing、screen-space GI 或普通 SDF 直射光 demo。

教学手册中建议按数据链路讲：Common 先定义 `lpvsizei=32^3`、SDF 场景和 `packfragcoord3/unpackfragcoord2`；Buffer A 写 geometry volume，把靠近表面的体素法线投影成 SH 遮蔽；Buffer B 写 albedo volume；Buffer C 把 RGB 三个 radiance channel 分三段存入同一张 2D buffer，并通过 `sample_neighbors/accum_face` 从六方向邻居取 SH 光通量，叠加 occlusion 与 bounce；Image pass raymarch 原 SDF 后用 `sample_lpv_trilin` 采样 LPV 给材质着色。

质量边界：源码未见明确许可证，并引用 CryEngine 3 LPV 论文与注释资料。当前本地黑屏应标为运行链路限制，不应把视觉样本当作算法失败；它需要多帧 Buffer C 历史、正确 3D-to-2D 打包尺寸和 channel 分段一致。学习重点是体素缓存与低阶 SH 传播，LPV 天然会有低频、光漏和分辨率边界。

### 教学拆解与改写

这个 shader 适合放在“多 Pass 状态系统”和“全局光照近似”交叉处学习：

1. 先单独理解 3D 体素如何打包进 2D buffer。黑屏、错色、闪烁都可能来自 pack/unpack 或 channel 分段错位。
2. 再把 LPV 数据分三层：geometry volume 负责遮蔽方向，albedo volume 负责反弹颜色，radiance volume 负责逐帧传播的 SH 光照。
3. 最后读 Image pass，确认最终 SDF 着色不是重新计算 GI，而是把命中点映射回 LPV 采样间接光。

和 path tracing 相比，它牺牲高频准确性，换来固定体素网格上的实时低频传播；和 Voxel Cone Tracing 相比，本例通过邻域更新 probe radiance，而不是读取体素 mip cone。

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习要点：

- 3D 体素数据可以打包到 2D buffer，但必须明确 pack/unpack 和 RGB channel layout。
- geometry、albedo、radiance 三类 volume 的通道语义应分别调试。
- 低阶球谐适合保存低频方向光，比方向数组更省，但会模糊和漏光。
- Buffer C 需要连续历史和足够传播帧；Image 中的雾积分当前未接入活动路径。

练习方向：

- 先实现 `packfragcoord3/unpackfragcoord2`，显示 xyz 渐变、slice ID、边界和反解误差。
- 分别显示 geometry opacity/SH、albedo/material ID、RGB radiance SH 三段。
- 先传播一个颜色通道，检查六邻居、30 个面贡献、occlusion 和 bounce，再扩展到 RGB。
- 在 Image 对比 27 点三二次、8 点三线性以及无 LPV 的结果，记录块状感和读取预算。
- 冻结 `iTime` 但继续增加帧号，观察辐射逐 voxel 推进；再清空历史验证传播依赖。
- 最后记录 `32^3` 分辨率、光漏、动态几何历史滞后和低频边界；若接入 `calcFog`，单独核算其 11 次 LPV 查询成本。
