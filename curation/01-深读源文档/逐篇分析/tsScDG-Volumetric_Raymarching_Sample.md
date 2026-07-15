# Volumetric Raymarching Sample

```yaml
id: tsScDG
name: Volumetric Raymarching Sample
author: suyoku
source_url: https://www.shadertoy.com/view/tsScDG
local_folder: assets/love-top-1000/000147-tsScDG-Volumetric_Raymarching_Sample
thumbnail: assets/love-top-1000/000147-tsScDG-Volumetric_Raymarching_Sample/thumbnail.jpg
render_sample: artifacts/render-samples/tsScDG-Volumetric_Raymarching_Sample.png
deep_status: reviewed_visual_and_code_volumetric_raymarch
```

## 简介

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

## 视觉理解

本地截图是一个教学式体积烟/雾场景：深色棋盘地面上有一团绿色到紫色的半透明体积雾，右侧品红点光、左侧绿色点光和上方蓝色点光照亮烟团。烟体内部有 fbm 颗粒和层次，底部贴近地面，顶部向上卷起。画面明确用于展示体积 raymarch + 多点光照，而不是完整自然云景。

原始描述说明这是 simple-ish volume raymarcher，鼠标可移动相机，并提供 `PERFORMANCE_MODE` 供慢设备降低质量。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

函数 f查询体积距离(世界点):
    [1] 球场 = f平滑并集(三个随时间移动的球, 地面平面)
    边界扰动 = 7 * f四层多频噪声((世界点 + 时间平移) / 4.8)
    返回 球场 + 边界扰动

函数 f估计灯光可见性(起点, 灯方向, 灯距离, 最大步数, 最小步长):
    距离 = 0; 可见性 = 1; 上次场距离 = 0
    最多循环 最大步数 次:
        距离 += f最大值(最小步长, 上次场距离)
        如果 距离 > 灯距离 或 可见性 < 0.01: 结束循环
        采样点 = 起点 + 距离 * 灯方向
        上次场距离 = f查询体积距离(采样点)
        如果 上次场距离 < 0:
            密度 = f体积密度(采样点, 上次场距离)
            可见性 *= f指数(-0.5 * 密度 * 最小步长)
    返回 可见性

函数 f渲染射线(射线):
    [2] (不透明深度, 材质, 法线) = f求最近地面或三个灯球交点(射线)
    体积入口 = f沿距离场推进至体积或不透明深度(射线, 最多15步, 精度0.5)
    透射率 = 1; 体积颜色 = 0

    如果 体积入口 > 0:
        场距离 = 0
        [3] 最多循环 50 次:
            体积入口 += f最大值(0.6, 场距离)
            如果 体积入口 > 不透明深度 或 透射率 < 0.01: 结束循环
            采样点 = 射线.起点 + 体积入口 * 射线.方向
            场距离 = f查询体积距离(采样点)
            如果 场距离 < 0:
                密度 = f体积密度(采样点, 场距离)
                旧透射率 = 透射率
                透射率 *= f指数(-0.5 * 密度 * 0.6)
                本步吸收 = 旧透射率 - 透射率
                [4] 对三个运动点光逐个处理:
                    如果 灯光亮度显著:
                        灯可见性 = f估计灯光可见性(采样点, 灯方向, 灯距离, 最多25步, 0.65)
                        体积颜色 += 本步吸收 * 灯可见性 * 灯衰减色 * 0.8
                体积颜色 += 本步吸收 * 环境光 * 0.8

    如果 命中不透明物 且 透射率 > 0.01:
        不透明颜色 = f灯球自发光或地面直接光(命中信息)
    [5] 线性颜色 = f最小值(体积颜色, 1) + 透射率 * 不透明颜色
    返回 f伽马校正(f钳制(线性颜色, 0, 1))

函数 f主图像(像素):
    射线 = f由鼠标绕目标旋转的薄透镜式相机构造射线(像素)
    输出 = (f渲染射线(射线), 1)
```

### 逻辑梳理

1. `Image` 是唯一 Pass，`shader.json` 声明无输入通道，输出 attachment 0；像素坐标先进入可由鼠标控制高度和绕目标旋转的相机。源码把 `focalPoint` 当射线起点、把透镜平面点指向它的反向作为射线方向，坐标始终处于世界空间。
2. `IntersectOpaqueScene()` 解析求交三个球形点光与 `y=0` 地面，先得到最近不透明深度；后续体积积分以它为远端上限，因此雾不会覆盖更近的不透明表面。
3. `QueryVolumetricDistanceField()` 在世界空间平滑合并三个运动球和地面，再叠四层 3D 噪声；`IntersectVolumetric()` 最多推进 15 次，只把 `result<0.5` 当作粗入口，不求严格的体积出点。
4. 主循环最多 50 次，以 `max(0.6, signedDistance)` 前进；只有负距离区域才把 SDF 深度和另一份四层 fBM 转为密度，并用 Beer-Lambert 更新剩余透射率。走到不透明深度或透射率低于 `0.01` 都会提前停止。
5. 每个有效体积样本对三个运动点光各做一次灯向 march；每条灯向路径最多 25 步，同样在负距离内指数衰减，随后把“本步损失的透射率”作为散射权重累积彩色光和环境光。
6. 地面本身也会为三个灯执行最多 25 步的体积阴影查询；灯球直接显示其颜色。最终以体积颜色加 `透射率 * 不透明颜色` 合成，再钳制和伽马校正。
7. `distanceInVolume` 和体积灯循环里的 `lightVolumeDepth` 被写入但从未参与输出，是死状态；全部计算只写局部变量和最终 `fragColor`，没有跨帧反馈或未声明的全局载荷副作用。

### 关键算法

**1. SDF 骨架与四层噪声共同定义密度边界。** `QueryVolumetricDistanceField()` 输入世界点，输出带符号场值；三个 `sdSphere()`、`sdPlane()` 经 `sdSmoothUnion()` 形成低频骨架，`fbm_4()` 每次固定调用 4 次 `noise()`。这对应[多频信号叠加](../公共逻辑/多频信号叠加.md)，本例频率倍率为 `2`、振幅衰减为 `0.5`，层间乘固定矩阵 `m3`。边界查询和 `GetFogDensity()` 会各算一份 fBM，因此一个负距离主样本至少有两次四层噪声成本。

**2. 不透明深度先限定体积积分区间。** `IntersectOpaqueScene()` 输出最近 `t`、材质和法线，`IntersectVolumetric()` 输入同一世界空间射线与该 `t`，最多 15 次 sphere-tracing 式推进。它在 `result<0.5` 时返回近似入口、超过不透明深度时返回 `-1`；这不是解析包围体，也不会给出出口，主循环必须继续用深度和预算控制范围。

**3. 透射率递推承担前到后体积合成。** 负距离样本令 `T_new=T_old*exp(-0.5*rho*0.6)`，再用 `T_old-T_new` 作为当前段可散射的能量。它与[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)共享“剩余透射率限制后层贡献”的输入输出骨架，但本例位置推进是 `max(0.6,SDF)`，密度消光仍固定使用 `0.6`，所以稀疏区跳步不等于严格按实际段长积分。循环最多 50 步，并在 `t>opaqueDepth` 或 `T<0.01` 时停止。

**4. 每个有效样本再积分三条灯向透射。** `GetLightVisiblity()` 输入采样点、点光方向和距离，最多做 25 次场查询；三盏灯使单个主样本的最坏灯向预算达到 75 次，另有不透明地面着色的最多 75 次。灯光亮度低于阈值会跳过该灯，灯向路径也会因到达光源或可见性低于 `0.01` 早停。该算法只估计单次散射入射光，没有相函数和多次散射。

**5. 合成把体积与表面保持在同一可见性链上。** `Render()` 输出 `min(volumetricColor,1)+T*opaqueColor`：体积吸收既决定散射增量，也衰减后方表面。体积颜色单独逐通道截到 1，之后总和还会在 `mainImage()` 再钳制。删去 `T*opaqueColor` 中的 `T`，棋盘和灯球会无视前方雾层直接透出；删去灯向可见性后，烟团轮廓仍在，但内部遮挡层次会退化为距离衰减后的均匀染色。

### 难点效果怎样形成

- **连续烟团轮廓**来自运动球的平滑并集、地面雾连接和四层旋转 fBM。关闭 fBM 后仍保留几个相连的软球体，但边界卷曲和内部颗粒会消失。
- **彩色体积层次**来自三盏品红、绿、蓝点光在每个负距离样本处的灯向透射；移除 `GetLightVisiblity()`、令可见性恒为 1 后，颜色仍会随点光距离变化，却不再出现前层烟雾遮住后方入射光的暗部。
- **烟雾与棋盘的正确遮挡**来自先求不透明深度、再限制主 march，并在末尾乘剩余透射率。把远端限制改成无限距离后，地面后方的体积也会被错误积分到地面前。
- **性能伸缩**由 `PERFORMANCE_MODE` 同时改变主步数、灯向步数、阴影步数、步长和截止阈值；默认最坏成本近似“50 个主样本 × 3 灯 × 25 灯步”，低质量档则改成 20、4 和更早的 `0.25` 截止。

## 其他信息

### 可复用技巧

- 体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。
- SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。
- 点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。
- `PERFORMANCE_MODE` 这类宏适合给体积 shader 保留低端设备路径。

### 局限

- 本地源码没有明显许可声明，复用前需要回到原始页面确认授权。
- 这是教学体积，不含真实相函数、多次散射、阴影缓存或时间稳定性优化。
- 多点光二次 marching 成本较高，移动端需要降低步数和灯光数量。
- 鼠标相机未在自动截图中抽检。

### 教学拆解建议

- 和 `Volume raycasting`、`VolumetricIntegration`、`Chill Smoke Orb` 建立体积渲染学习路线。
- 抽出 opaque-depth-clamped volume marching 模板。
- 给 viewer 加一个体积类 shader 的步数/性能标记。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：法线、阴影、AO 与基础光照、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

多点光体积 raymarch 教学 shader。它用 SDF 球体和平滑并集定义烟雾体积，用 fbm 扰动密度边界，在 opaque scene 深度前方做 Beer-Lambert 积分，并为每个采样点朝彩色点光二次 marching 估计体积遮挡。

学习要点：
- 体积和不透明物体混合时，先求不透明深度，再把体积积分截断在该深度之前。
- SDF 不只用于表面，也可以作为体积密度场的骨架，负值/近零区域转成 fog density。
- 点光照体积要估计 light visibility；否则彩色灯只会染色，不会有烟雾遮挡层次。
- PERFORMANCE_MODE 这类宏适合给体积 shader 保留低端设备路径。

练习方向：
- 第一阶段先实现不透明场景。写 `IntersectOpaqueScene()`，只渲染棋盘地面、灯球和普通几何，并输出 opaque depth、surface id 和 normal；这是后续体积截断的参照。
- 第二阶段构造 SDF 体积骨架。用 `QueryVolumetricDistanceField()` 叠多个平滑 SDF 球，再加入 `fbm_4()` 扰动；单独显示原始 SDF、扰动后边界、密度阈值和体积包围范围。
- 第三阶段实现体积进入/退出。写 `IntersectVolumetric()`，找到视线进入体积的位置，并把最大 marching 距离截断在 opaque depth 前方；用 debug 图证明烟雾不会覆盖前景不透明物体。
- 第四阶段把距离场转成密度。实现 `GetFogDensity()`，调试负距离、近零边界、噪声扰动、密度 falloff 和 alpha；明确 SDF 在这里不是表面命中，而是体积密度骨架。
- 第五阶段做主视线 Beer-Lambert 积分。在 raymarch loop 中累积 transmittance、in-scattered color 和 alpha，分屏显示密度、透射率、累积颜色和最终合成。
- 第六阶段加入彩色点光 visibility。每个采样点朝点光做短 raymarch，估计 `GetLightVisibility()`，比较无 visibility、固定 visibility、二次 marching 三种版本；理解点光照体积时“遮挡层次”来自额外积分。
- 第七阶段做性能矩阵。切换 `PERFORMANCE_MODE`、灯光数量、主步数、light visibility 步数和体积分辨率，记录成本如何接近“主 march x 光照 march”；这是生产级体积优化前必须建立的预算直觉。
- 最后把它归为体积入门进阶：opaque depth 截断、SDF 密度场、Beer-Lambert、点光 visibility 四件事构成核心，暂不涉及真实相函数、多重散射或阴影缓存。

### 二次复查记录

这篇应作为“体积 raymarch 与普通几何共存”的教学样本。它比 `smoke columns` 更系统：先用 `IntersectOpaqueScene` 得到地面和灯球等不透明深度，再用 `IntersectVolumetric` 找视线进入体积的起点，最终在 opaque depth 之前积分雾体，避免体积错误覆盖前景几何。

体积本体由 `QueryVolumetricDistanceField` 定义，多个 SDF 球平滑合并再叠加 fbm 扰动；`GetFogDensity` 把 SDF 距离转成密度；`BeerLambert` 负责吸收。更进一步，每个体积采样点都会向彩色点光再走一条短 ray，通过 `GetLightVisiblity` 估计光在雾中被遮挡的程度。这就是它比普通屏幕雾更有层次的原因。

教学时应强调它的成本结构：主视线 marching 乘以灯光 visibility marching，点光越多、步数越高越贵。它适合当体积渲染基础骨架，不是生产级多重散射方案。

### 质量审计记录

审计结论：这是体积 raymarch 与不透明几何共存的教学样本，源码没有明确统一许可证。它应作为 `smoke columns` 之后的体积入门进阶，强调 opaque depth 截断、SDF 密度场和点光 visibility marching。

教学拆解应按渲染顺序讲：`IntersectOpaqueScene` 先得到地面/灯球等不透明深度，`IntersectVolumetric` 再找视线进入体积的位置并限制在 opaque depth 前方；`QueryVolumetricDistanceField` 用平滑 SDF 球和 fbm 定义烟团骨架，`GetFogDensity` 转密度，主视线用 Beer-Lambert 积分，每个采样点再向彩色点光走短 ray 估计遮挡。

质量边界：没有真实相函数、多重散射、阴影缓存和时间稳定性；主 marching 乘以 light visibility marching 成本较高。手册中应把它标为体积骨架教程，而不是生产级云雾方案。
