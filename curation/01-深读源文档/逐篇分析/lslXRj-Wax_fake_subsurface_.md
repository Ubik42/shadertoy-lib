# Wax (fake subsurface)

```yaml
id: lslXRj
name: Wax (fake subsurface)
author: TekF
source_url: https://www.shadertoy.com/view/lslXRj
local_folder: assets/love-top-1000/000123-lslXRj-Wax_fake_subsurface_
thumbnail: assets/love-top-1000/000123-lslXRj-Wax_fake_subsurface_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_wax_keyboard_cc_by_nc_sa
```

## 简介

Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。

## 视觉理解

这是一个用 distance field 做假次表面散射的蜡质/半透明材质演示。缩略图中物体呈粉紫色，像由球、框架和多面体组成的蜡烛/装饰物，边缘有柔和透光、镜面高光和镜头光晕。视觉重点不在复杂造型，而在“蜡一样的厚度透光”和柔和环境。

它包含键盘开关：D 切暗场景，S 切 subsurface，A/R 切 occlusion，L 切 lens effects，鼠标拖拽移动相机。源码标注 CC BY-NC-SA 3.0。

原始标签：distancefields, subsurfacescattering。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::距离场内部探针的厚度与透光近似
函数 f主图像(像素坐标):
    [1] 开关状态 = f读取当前键盘纹理(通道3, D/S/A/R/L)
    屏幕射线 = f生成屏幕射线(像素坐标, 分辨率)
    如果 镜头开关: 屏幕射线 = f桶形畸变(屏幕射线)
    相机起点, 世界射线 = f按时间鼠标旋转(屏幕射线)
    [2] 主命中 = f距离场步进(相机起点, 世界射线, 起距0.5, 终距40, 最多60步, 阈值0.002)
    如果 主命中失败: 表面颜色 = f天空颜色(世界射线)
    否则:
        命中点 = 相机起点 + 主命中距离 * 世界射线
        灯向1, 灯向2 = f构造方向灯与运动点灯(命中点)
        阴影1 = f距离场步进(命中点, 灯向1, 起距0.05, 终距2, 最多60步, 阈值0.002)
        阴影2 = f距离场步进(命中点, 灯向2, 起距0.05, 终距2, 最多60步, 阈值0.002)
        法线 = f四面体差分法线(命中点, 4次场查询)
        [3] 环境遮蔽 = f单点方向遮蔽(命中点, 法线, 主命中距离 / 20)
        反射方向 = f反射(世界射线, 法线)
        反射遮蔽 = f单点方向遮蔽(命中点, 反射方向, 主命中距离 / 20)
        [4] 透光1 = f平滑阶跃(f场景距离(命中点 + 灯向1 * 主命中距离 / 10) / (主命中距离 / 10))
        透光2 = f平滑阶跃(f场景距离(命中点 + 灯向2 * 主命中距离 / 10) / (主命中距离 / 10))
        暖色散射 = (1, 0.8, 0.5) * (灯色1 * 透光1 + 灯色2 * 透光2)
        [5] 表面颜色 = f合成蜡质(环境光, 双灯漫反射, 暖色散射, 噪声高光, 天空反射, 菲涅尔, 各遮蔽开关)
        表面颜色 = f距离雾(表面颜色, 主命中距离)
    [6] 如果 镜头开关:
        可见度1, 可见度2 = f最小距离扫描双灯(每盏最多60步)
        表面颜色 += f镜头光晕(通道1污渍纹理, 双灯可见度)
        表面颜色 = f应用暗角亮部压缩与通道0胶片噪声(表面颜色)
    输出颜色 = f伽马校正(f最终亮部压缩(表面颜色))
```

### 逻辑梳理

1. 单一 Image Pass 在当前帧读取 `iChannel0` 噪声、`iChannel1` 镜头污渍和 `iChannel3` 键盘；没有 Buffer，也没有上一帧反馈。
2. 屏幕射线可先经过桶形畸变，再由时间和鼠标转到世界空间；主射线最多 60 次查询球、八面体、立方框和底球的并集距离场。
3. 命中后，两条灯向各做一次最多 60 步的硬阴影查询，四次差分重建法线；AO 和反射遮蔽则各只在一个偏移点读取距离场。
4. 每盏灯再沿正向灯光方向偏移一次，使用该点的距离值暗示表面是否接近另一侧，并把结果染成暖色后加入直接光。
5. 漫反射、暖色经验透光、噪声控制的窄高光、天空反射和 Fresnel 共同塑造蜡面；这条路径不改变视线方向，也不显示物体后方背景，所以不是透明折射。
6. 镜头开关开启时，额外扫描两盏灯附近的最小距离，再采污渍纹理生成 flare，并叠加暗角、胶片噪声和亮部压缩。
7. 最终颜色做第二次亮部压缩和 `1/2.2` 伽马后直接输出。

### 关键算法

**1. 三张当前帧资源与反向 Toggle。** `ReadKey` 从键盘纹理的 toggle 行采样，`Toggle` 再取反，因此无按键状态通常意味着效果开启。完整命中且镜头效果开启的路径读取 6 次键盘纹理：暗场、第一次镜头、AO、反射遮蔽、SSS、第二次镜头；D/S/A/R/L 都是显示层开关，不改变几何。`iChannel0` 是 256 纹理噪声，`iChannel1` 只服务 flare；它们均不是厚度图。

**2. 距离场追踪及耗尽边界。** 主追踪接入[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)：每轮以 `t += h` 推进，`h<0.002` 或 `t>traceEnd` 结束。默认 `FAST` 未定义，所以预算是 60 步。源码只在 `t>traceEnd` 时判失败，注释掉了“耗尽时检查末次 `h`”的条件；若 60 步用完但仍在范围内且未收敛，会把当前 `t` 误当命中。两条阴影射线沿用同一函数和同一边界。当前 `DistanceField` 只调用球、八面体、立方框和底球，`Tet`、`Cube` 以及注释中的螺旋蜡烛路径不进入画面。

**3. 三类方向可见度并非同一种积分。** 阴影是两次完整 60 步硬命中；AO 在 `pos+n*(t/20)` 只查一次；反射遮蔽在 `pos+r*(t/20)` 也只查一次，并乘 AO 防止凹处闪光。它们与[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)共享方向查询目的，但后两者没有循环。命中且镜头开启时，主追踪 60、阴影 120、法线 4、AO/透光/反射遮蔽 4、双灯 `TraceMin` 120，最坏共 308 次 `DistanceField` 调用。

**4. 每盏灯一次采样的假厚度。** 这是[距离场内部探针的厚度与透光近似](../公共逻辑/距离场内部探针的厚度与透光近似.md)的单点边界变体。`transmissionRange=t/10` 来自相机到表面的命中距离，不是模型尺度或真实厚度；每盏灯仅计算 `DistanceField(pos+lightDir*range)/range`，再经 `smoothstep(0,1,...)` 映射。光从表面朝灯的正方向探测一个点，没有寻找背面交点，也没有沿光线累计介质。负距离会被压到零，偏移点越接近或越越过表面，经验透光越强。这里没有 Beer 衰减、固定步长体积积分或 BSSRDF。

**5. 蜡感由表面层共同成立。** `Noise(pos/vec3(.05,.2,.05))` 用通道0的 4 次手工双线性读取得到高光指数；直接光乘硬阴影，环境光可乘 AO，天空反射可乘反射遮蔽，最后由 `pow(1+N·ray,5)` 的 Fresnel 混合。完整命中路径因此另有 4 次噪声纹理采样；这些表面层让暖色探针看起来像蜡，而不是单独构成散射。

**6. 镜头层有独立预算。** `TraceMin` 不寻找表面命中，只以 `max(h,0.1)` 推进并记录最小距离，每盏灯最多 60 次；两次 `LensFlare` 各读一次通道1，胶片颗粒再读一次通道0。加上噪声和键盘，最坏命中路径共 13 次纹理读取。镜头光晕是屏幕后期，不是材质发光或体积散射。

### 难点效果怎样形成

观感可以拆成“简单 SDF 雕塑 + 双灯硬遮挡 + 单点法线/反射开阔度 + 暖色光向探针 + 噪声高光/Fresnel 天空反射 + 镜头后期”。其中真正被命名为 subsurface 的只有两个单点距离查询；形体仍是不透明表面。关闭 S 开关后，几何、AO、直接光、高光、反射和 flare 都保留，但背光边缘的暖黄补色消失，物体更像紫色塑料。再关闭 L 只会移除桶形畸变、光晕、暗角和颗粒，不会改变任何 SSS 数值，能把镜头柔化与材质透光明确分开。若把 `transmissionRange` 从 `t/10` 换成固定世界尺度，同一物体随相机远近变化的透光漂移会显著减弱。

## 其他信息

### 可复用技巧

- 沿光方向采样距离场可以便宜近似物体厚度透光。
- SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。
- 蜡质材质需要弱反射、暖色透光、柔和高光和轻雾化共同配合。
- 四点法线估计比六点差分更省采样，可用于中等精度 SDF。

### 局限

- 复用受 CC BY-NC-SA 3.0 约束。
- 次表面散射是启发式 thickness，不是物理准确的 BSSRDF。
- 造型简单，主要服务材质演示，不适合作为复杂建模参考。
- 本地 preview 如果缺 keyboard 状态，只能看到默认开关组合。

### 教学拆解建议

- 作为“蜡质/假 SSS”高价值样本保留。
- 本地应抽检 D/S/A/R/L 按键是否被 preview 正确传入。
- 二次深读可以把 `Shade()` 中 direct、subsurface、reflection、lens 分层拆成图。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 半透明、次表面散射与有机材质。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体、Shader 内应用、小游戏、GUI 与文字系统。难度 4，定位：进阶样本。

学习说明：

Wax (fake subsurface) 是一个 SDF 蜡质材质演示。它用简单 distance field 组合物体，通过距离场 AO、反射遮蔽、Fresnel、镜头光晕和沿光方向的 thickness 近似制造假次表面散射。适合作为“fake SSS”“蜡/半透明材质”“键盘切换调试层”的学习样本。

学习要点：
- 沿光方向采样距离场可以便宜近似物体厚度透光。
- SSS、AO、reflection occlusion、lens effects 做成键盘开关，适合教学演示。
- 蜡质材质需要弱反射、暖色透光、柔和高光和轻雾化共同配合。
- 四点法线估计比六点差分更省采样，可用于中等精度 SDF。

练习方向：
- 第一阶段只做厚度调试。从一个 SDF 球、盒框或简单雕塑开始，沿光方向多次采样距离场，用累计距离、命中次数或 `smoothstep` 估计透光厚度，先输出 thickness heatmap。
- 第二阶段拆 `Shade()` 层级。按环境光、direct light、specular、Fresnel、AO、reflection occlusion、fake SSS 和 lens effect 分层开关，复刻它作为材质实验台的结构。
- 第三阶段调蜡质参数。分别调整暖色透光、弱反射、柔和高光、粗糙度、轻雾化和背光强度，记录“像蜡”不是单一 SSS 项，而是多个小项共同成立。
- 第四阶段比较法线策略。用四点法线估计和六点差分各做一版，比较采样成本、法线噪声、细节稳定性以及 fake SSS 在表面附近是否闪烁。
- 第五阶段观察尺度敏感性。改变模型大小、`transmissionRange`、march 精度和相机距离，记录厚度近似在哪些尺度下变亮、变脏或失去透光层次。
- 第六阶段做材质迁移。准备蜡、半透明塑料、黏液、软糖四组参数，只改 shading 不改几何，整理厚度、粗糙度、反射、色温和边缘光的可迁移边界。
- 第七阶段做真实散射边界说明。把它明确归为 SDF 查询便利带来的启发式 thickness/BSSRDF 近似，适合风格化材质教学，不适合直接验证真实皮肤、玉石或物理散射数据。
- 第八阶段做前端对照素材。为 D/S/A/R/L 开关导出分层截图，让读者能看到暗场景、subsurface、AO、反射遮蔽和 lens effects 对最终蜡感各自贡献了什么。

### 学习拆解与前端展示补充

- 学习入口应是“SDF 厚度查询驱动的 fake SSS”。这篇不是真实 BSSRDF，而是利用 `DistanceField(pos + lightDir * range)` 估计光向厚度，再混入暖色透光。
- 前端应提供 D/S/A/R/L 开关矩阵：暗场景、subsurface、AO、reflection occlusion、lens effects 分别开关的截图与差分图。它本身就是教学实验台。
- 调试图建议包括几何 distance、normal、AO、reflection occlusion、light thickness heatmap、subsurface term、Fresnel、specular、lens flare 和最终合成。thickness heatmap 是核心视图。
- 可交互参数建议包括 transmissionRange、SSS 色温、SSS 强度、AO range、reflection occlusion、roughness、光源方向、模型尺度、键盘模拟和 CC BY-NC-SA 授权提示。
- 前端展示建议：详情页做“蜡质材质分层 lab”，左侧最终材质，右侧显示 thickness 采样路径和开关矩阵；没有 keyboard texture 时用前端控件模拟 D/S/A/R/L 状态。

### 二次复查记录

这篇应放在“半透明材质的廉价近似”章节，和玻璃/透明折射区分开。它不追踪光在物体内部的多次散射，也没有真正的 BSSRDF；它的目标是用 distance field 已经提供的信息，便宜地暗示蜡、软塑料或半透明装饰物的厚度透光。对实时 shader 学习来说，这种 fake subsurface 很实用，因为它把材质效果压进一次表面 shading。

几何本身很简单：`DistanceField()` 组合小球、八面体、cube frame 和底部球体，复杂度主要留给 `Shade()`。`Shade()` 先根据法线方向给环境光，再用 `DistanceField(pos + normal*aoRange)` 得到 AO；两个主光源分别计算 `ndotl`、shadow mask 和 specular。和普通 SDF 光照不同的是，它额外沿光照方向采样距离场：`DistanceField(pos + lightDir * transmissionRange) / transmissionRange`。如果这个采样点显示物体较薄或接近出射，就增加暖色 `subsurface`。

反射部分同样是启发式。代码用 `reflect(ray, normal)` 查天空，再用沿反射方向的距离场采样估计 specular occlusion，避免凹陷处反射过亮；Fresnel 则控制蜡面在边缘处混入更多环境反射。最终材质不是单靠 SSS 成立，而是由暖色透光、弱 Fresnel 反射、噪声控制的高光粗糙度、AO 让阴影不死黑、镜头 flare/暗角共同组成“柔软半透明”的观感。

键盘开关是教学上的亮点：`S` 切 subsurface，`A/R` 切 AO 和 reflection occlusion，`L` 切镜头效果，`D` 切暗场景。手册中可以建议用这些开关做分层截图，展示“没有 SSS 时只是紫色塑料，加上光向厚度后才像蜡”。局限也要明确：`transmissionRange = distance/10.0` 与相机距离相关，不是严格物理厚度；物体尺度、光方向和 SDF 精度变化后，透光强度需要重新调参。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 fake subsurface / 蜡质材质教学案例，应放在 material.transparency-sss / distance-field thickness approximation 节点。它不做物理 BSSRDF，而是利用 SDF 可查询距离的特性，在表面 shading 中近似厚度透光。

教学拆解应围绕 `Shade()`：基础几何由球、八面体、cube frame 等距离场组成；表面先算环境光、AO、direct light、specular、Fresnel 和反射遮蔽；fake SSS 的关键是沿光照方向采样 `DistanceField(pos + lightDir * transmissionRange)`，用这个近似厚度和 `smoothstep` 混入暖色透光。D/S/A/R/L 键盘开关分别切暗场景、subsurface、AO、reflection occlusion 和 lens effects，非常适合做分层对照截图。

质量边界：`transmissionRange` 与相机距离和物体尺度相关，不是稳定物理参数；本地预览需要 keyboard texture 才能完整测试。手册中应把它和玻璃折射、真实体积散射分开。
