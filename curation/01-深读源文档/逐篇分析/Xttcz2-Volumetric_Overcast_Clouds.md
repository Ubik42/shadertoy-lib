# Volumetric Overcast Clouds

```yaml
id: Xttcz2
name: Volumetric Overcast Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/Xttcz2
local_folder: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds
thumbnail: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_textureless_overcast_clouds
```

## 简介

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

## 视觉理解

画面是仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区。与单朵云 demo 不同，它表现的是 overcast sky 中大面积云层的透光和遮挡。

原始标签包括：clouds, sky, volumetric, atmosphere。原始描述称这是 Volumetric Clouds Experiment。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass、无外部纹理的体积云 shader。源码保留了跨 GLSL/HLSL/C++ 的宏包装，但 Shadertoy 下核心路径是 `setup_camera()`、`render()`、`render_clouds()`。

相机固定在接近地面的点向上看。`render_sky_color()` 根据视线方向和固定太阳方向生成蓝天与太阳高光。若 ray 方向过低则直接返回天空，否则 `render_clouds()` 从云层下方开始沿 ray marcher 采样 50 步，步长来自 `cld_thick / cld_march_steps`。密度 `density_func()` 使用 textureless simplex/fbm noise，叠加 `cld_wind_dir` 做随时间漂移，并用 `cld_coverage` 阈值控制云覆盖。

体积积分通过 `volume_sampler_t` 保存 transmittance、颜色和 alpha。`integrate_volume()` 使用 Beer-Lambert 衰减更新 `T`，再用 `illuminate_volume()` 给样本提供高度相关亮度。最后 cloud alpha 会乘一个 horizon cutoff，避免贴近地平线的伪影。输出用 `linear_to_srgb()` 转换。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与 `VOLUMETRIC CLOUD` 和 `Real time PBR Volumetric Clouds` 做三者对比：textureless overcast、单朵 atlas 云、云海大气。
- 记录 `cld_coverage`、`cld_thick`、`cld_march_steps` 对画面的影响。
- 如果做实时应用，可评估把噪声换成 atlas 或低分辨率体积 buffer。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

学习要点：
- 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。
- 用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。
- volume_sampler_t 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。
- horizon cutoff 可以减少低角度 raymarch 的边界问题。

练习方向：
- 第一阶段读 `volume_sampler_t`。把 origin、position、height、吸收系数、透过率 `T`、累积颜色和 alpha 逐项画成 debug，先理解体积积分器保存了哪些状态。
- 第二阶段单独实现 `density_func()`。用 textureless simplex/fbm、风向偏移、高度 remap 和 `cld_coverage` 控制厚云密度，输出噪声值、coverage mask 和最终 density。
- 第三阶段做云层 slab 积分。在 `render_clouds()` 中按 `cld_thick / cld_march_steps` 做 50 步采样，逐步调用 `integrate_volume()` 更新 Beer-Lambert 透过率，并记录每步 alpha 增量。
- 第四阶段拆光照近似。比较 `illuminate_volume()` 的高度亮度、太阳方向项、环境色和 horizon cutoff 对阴天云层厚度、明暗层次和边缘伪影的影响。
- 第五阶段整理参数表。系统调 `cld_coverage`、`cld_thick`、`cld_march_steps`、`cld_absorb_coeff`、风速和噪声尺度，整理碎云、厚云、阴天三档参数。
- 第六阶段和其它云案例对照。把它与有 noise texture 的云、单朵英雄云、生产级 sky LUT 云分开比较，明确本例优势是无纹理厚云层骨架，短板是缺少太阳方向 shadow ray 和高阶散射。
- 第七阶段做性能练习。把步数从 16、32、50、80 逐档调整，观察遮挡厚度、噪声、banding 和帧率变化，为前端预览准备质量档位建议。

## 其他信息

### 可复用技巧

- 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。
- 用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。
- `volume_sampler_t` 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。
- horizon cutoff 可以减少低角度 raymarch 的边界问题。

### 局限

- 单 pass 没有预计算 noise atlas，密度噪声每像素重复计算，成本集中在 Image pass。
- 光照是简化高度亮度，不像多 pass 体积云那样沿太阳方向采样 shadow。
- 相机和云层结构较固定，主要适合作为 overcast sky 背景案例。

### 二次复查记录

### 学习定位

这个 shader 应该放在“textureless 厚云层 / Overcast 体积积分”这一类。它比最小体积云案例更偏工程化：没有外部噪声纹理，直接在 shader 内构造 3D simplex/fbm；云也不是几朵漂浮物，而是一整片厚云覆盖天空。

### 源码确认

源码定义了 `volume_sampler_t`，里面保存 `origin`、当前位置、height、吸收系数、transmittance `T`、累积颜色 `C` 和 alpha。`integrate_volume` 使用 `exp(-coeff_absorb * density * dt)` 更新 Beer-Lambert 透过率，再把 `illuminate_volume` 的结果按密度和步长累积到颜色里。

云参数集中在 `cld_march_steps = 50`、`cld_coverage = .3125`、`cld_thick = 90.`、`cld_wind_dir` 和 `cld_sun_dir`。`density_func` 把世界坐标缩小后加风向漂移，用 `fbm_clouds` 生成密度，再用 coverage 的 smoothstep 把云从噪声里筛出来。`render_clouds` 从相机上方偏移的起点开始，按云厚度分 50 步积分，最后用视线朝上程度做 horizon cutoff。

### 和相邻案例的区别

它和 `Sky001` 的区别在于：`Sky001` 是固定 slab 加纹理噪声的最小管线，这里是 textureless 噪声、Beer-Lambert 采样器结构和 overcast 大面积云层。它也不像复杂 PBR 体积云那样沿太阳方向采 shadow ray，光照主要由高度函数 `exp(cloud.height)` 提供，是厚云视觉的简化模型。

### 学习建议

读它时先看 `volume_sampler_t` 和 `integrate_volume`，把体积积分的数据结构理解清楚，再读 `density_func` 和 coverage。改效果时优先调 `cld_coverage`、`cld_thick`、`cld_march_steps` 和 `cld_absorb_coeff`，这四个参数分别控制阴天程度、云层厚度、质量成本和吸收强度。

### 质量审计记录

审计结论：这是 textureless overcast 体积云的工程化样本，应放在 natural.clouds-fog-volume / overcast cloud slab integration 节点。它不是单朵云造型，而是用内置 simplex/fbm 密度和 Beer-Lambert 采样器渲染大面积阴天云层。

教学拆解应先讲数据结构：`volume_sampler_t` 保存起点、当前位置、高度、吸收、透过率 `T`、累积颜色和 alpha；`integrate_volume()` 用 `exp(-absorb*density*dt)` 更新透过率并累积光照。再讲密度：`density_func()` 把世界坐标缩放、随风偏移，用 fbm 得到云密度，并用 `cld_coverage` 把噪声筛成厚云。`render_clouds()` 按 `cld_thick/cld_march_steps` 走 50 步，最后与解析天空色和 horizon cutoff 混合。

质量边界：光照主要是高度函数近似，没有沿太阳方向的 shadow ray，也没有 noise atlas 加速。手册中应把它和单朵体积云、PBR 云海分开，定位为“无纹理厚云层积分骨架”。
