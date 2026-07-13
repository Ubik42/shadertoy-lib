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

### 当前代码阅读

这是单 Image pass，输入包括噪声纹理、镜头污渍/flare 纹理和 keyboard。`ReadKey()` 从 `iChannel3` 读取按键纹理，`Toggle()` 用 toggle 行控制功能开关。默认效果由这些开关决定，因此本地查看器支持 keyboard 贴图时才能完整验证交互。

几何由 `DistanceField()` 定义，组合了球体、八面体、cube frame 和底部球体。`Trace()` 做 sphere tracing，`Normal()` 用四点近似梯度。`Shade()` 是核心：先算 ambient 和基于距离场的 AO，再对两个光源计算 direct light、shadow mask、specular、reflection 和 Fresnel。

假次表面散射来自 thickness 近似：沿光照方向采样 `DistanceField(pos + lightDir * transmissionRange)`，再用 `smoothstep()` 得到 `transmission`，把暖色 `vec3(1,.8,.5)` 叠进光照。这不是真正体积随机游走，但对蜡、塑料和半透明小物体很有效。

相机部分支持鼠标旋转。`BarrelDistortion()`、`LensFlare()`、vignette、film noise 和高光压缩共同形成柔和镜头感。`kDarkScene`、`kLensFX` 等开关适合做教学对照。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 1: texture `92d7...1aa.jpg`<br>0: texture `f735...cfb.png`<br>3: keyboard | 0: `4dfGRr` |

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

### 二次复查记录

这篇应放在“半透明材质的廉价近似”章节，和玻璃/透明折射区分开。它不追踪光在物体内部的多次散射，也没有真正的 BSSRDF；它的目标是用 distance field 已经提供的信息，便宜地暗示蜡、软塑料或半透明装饰物的厚度透光。对实时 shader 学习来说，这种 fake subsurface 很实用，因为它把材质效果压进一次表面 shading。

几何本身很简单：`DistanceField()` 组合小球、八面体、cube frame 和底部球体，复杂度主要留给 `Shade()`。`Shade()` 先根据法线方向给环境光，再用 `DistanceField(pos + normal*aoRange)` 得到 AO；两个主光源分别计算 `ndotl`、shadow mask 和 specular。和普通 SDF 光照不同的是，它额外沿光照方向采样距离场：`DistanceField(pos + lightDir * transmissionRange) / transmissionRange`。如果这个采样点显示物体较薄或接近出射，就增加暖色 `subsurface`。

反射部分同样是启发式。代码用 `reflect(ray, normal)` 查天空，再用沿反射方向的距离场采样估计 specular occlusion，避免凹陷处反射过亮；Fresnel 则控制蜡面在边缘处混入更多环境反射。最终材质不是单靠 SSS 成立，而是由暖色透光、弱 Fresnel 反射、噪声控制的高光粗糙度、AO 让阴影不死黑、镜头 flare/暗角共同组成“柔软半透明”的观感。

键盘开关是教学上的亮点：`S` 切 subsurface，`A/R` 切 AO 和 reflection occlusion，`L` 切镜头效果，`D` 切暗场景。手册中可以建议用这些开关做分层截图，展示“没有 SSS 时只是紫色塑料，加上光向厚度后才像蜡”。局限也要明确：`transmissionRange = distance/10.0` 与相机距离相关，不是严格物理厚度；物体尺度、光方向和 SDF 精度变化后，透光强度需要重新调参。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 fake subsurface / 蜡质材质教学案例，应放在 material.transparency-sss / distance-field thickness approximation 节点。它不做物理 BSSRDF，而是利用 SDF 可查询距离的特性，在表面 shading 中近似厚度透光。

教学拆解应围绕 `Shade()`：基础几何由球、八面体、cube frame 等距离场组成；表面先算环境光、AO、direct light、specular、Fresnel 和反射遮蔽；fake SSS 的关键是沿光照方向采样 `DistanceField(pos + lightDir * transmissionRange)`，用这个近似厚度和 `smoothstep` 混入暖色透光。D/S/A/R/L 键盘开关分别切暗场景、subsurface、AO、reflection occlusion 和 lens effects，非常适合做分层对照截图。

质量边界：`transmissionRange` 与相机距离和物体尺度相关，不是稳定物理参数；本地预览需要 keyboard texture 才能完整测试。手册中应把它和玻璃折射、真实体积散射分开。
