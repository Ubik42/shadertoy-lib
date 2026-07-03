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
draft_source: curation/generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md
```

## 视觉判断

画面是仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区。与单朵云 demo 不同，它表现的是 overcast sky 中大面积云层的透光和遮挡。

原始标签包括：clouds, sky, volumetric, atmosphere。原始描述称这是 Volumetric Clouds Experiment。

## 代码理解

这是单 Image pass、无外部纹理的体积云 shader。源码保留了跨 GLSL/HLSL/C++ 的宏包装，但 Shadertoy 下核心路径是 `setup_camera()`、`render()`、`render_clouds()`。

相机固定在接近地面的点向上看。`render_sky_color()` 根据视线方向和固定太阳方向生成蓝天与太阳高光。若 ray 方向过低则直接返回天空，否则 `render_clouds()` 从云层下方开始沿 ray marcher 采样 50 步，步长来自 `cld_thick / cld_march_steps`。密度 `density_func()` 使用 textureless simplex/fbm noise，叠加 `cld_wind_dir` 做随时间漂移，并用 `cld_coverage` 阈值控制云覆盖。

体积积分通过 `volume_sampler_t` 保存 transmittance、颜色和 alpha。`integrate_volume()` 使用 Beer-Lambert 衰减更新 `T`，再用 `illuminate_volume()` 给样本提供高度相关亮度。最后 cloud alpha 会乘一个 horizon cutoff，避免贴近地平线的伪影。输出用 `linear_to_srgb()` 转换。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

## 可复用技巧

- 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。
- 用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。
- `volume_sampler_t` 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。
- horizon cutoff 可以减少低角度 raymarch 的边界问题。

## 局限

- 单 pass 没有预计算 noise atlas，密度噪声每像素重复计算，成本集中在 Image pass。
- 光照是简化高度亮度，不像多 pass 体积云那样沿太阳方向采样 shadow。
- 相机和云层结构较固定，主要适合作为 overcast sky 背景案例。

## 后续复查重点

- 与 `VOLUMETRIC CLOUD` 和 `Real time PBR Volumetric Clouds` 做三者对比：textureless overcast、单朵 atlas 云、云海大气。
- 记录 `cld_coverage`、`cld_thick`、`cld_march_steps` 对画面的影响。
- 如果做实时应用，可评估把噪声换成 atlas 或低分辨率体积 buffer。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xttcz2-Volumetric_Overcast_Clouds.md`
- Local folder: `assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds`
- Thumbnail: `assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg`
