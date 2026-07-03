# Volumetric cloud

```yaml
id: 4ldGRf
name: Volumetric cloud
author: Duke
source_url: https://www.shadertoy.com/view/4ldGRf
local_folder: assets/love-top-1000/000121-4ldGRf-Volumetric_cloud
thumbnail: assets/love-top-1000/000121-4ldGRf-Volumetric_cloud/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_cloud_keyboard
draft_source: curation/generated/shaders/4ldGRf-Volumetric_cloud.md
```

## 视觉判断

画面是蓝天背景中的一团高密度白色体积云，边缘有卷曲和撕裂形态，内部通过散射呈现柔软的明暗层次。它不是云海/天气系统，而是一个孤立球形云团的体积渲染实验。

原始标签包括：clouds, volumetric, scattering, twisted。源码注释说明参考了 Above the clouds、Horizon Zero Dawn cloudscape 和多个 Shadertoy 云/噪声样本，并标明 CC BY-NC-SA 3.0。

## 代码理解

单 Image pass 完成所有工作。`noise()` 采样 iChannel0 的噪声纹理，`fbm()` 叠加多尺度噪声；`SpiralNoiseC()` 通过不断旋转 sin/cos 波形生成卷曲的 ridged noise。`VolumetricCloud()` 以 `Sphere(p, 4.)` 为基础，再叠加 twisted spiral noise 得到云团密度边界。

主函数先读取 keyboard texture：按 1/2/3 会改变 `ro.z`，也就是 zoom；鼠标 x 轴控制绕云旋转。`RaySphereIntersect()` 先求射线与包围球的 near/far，避免在无云区域浪费步进。体积循环最多 64 步，遇到高 alpha、超过远端或走出体积会提前退出。

光照部分使用 `HGPhase()` 计算前向/后向 Henyey-Greenstein 相函数，`BeerLaw()` 做吸收，`PowderEff()` 模拟云边缘粉末感。最终用 front-to-back alpha blending 把云色混到解析天空里，并用 iChannel2 的噪声纹理做 dithering 降低条带。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture dithering/noise texture<br>0:texture iq noise texture<br>1:keyboard `/presets/tex00.jpg` | 0:4dfGRr |

## 重写简介

一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。

## 可复用技巧

- 先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。
- Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。
- HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。
- 键盘 1/2/3 调 zoom、鼠标旋转的交互简单但适合调试体积形态。

## 局限

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 本地预览标记为 `visual-only`，键盘 zoom 和鼠标旋转需要人工抽检。
- 64 步体积积分对低端设备仍偏重，尤其在高分辨率下。

## 后续复查重点

- 抽检 1/2/3 键和鼠标旋转是否在本地 viewer 中生效。
- 与 Horizon-style 云层、overcast clouds、sky atmosphere 类条目做术语统一。
- 可补一张 density、phase、alpha accumulate 的流程图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4ldGRf-Volumetric_cloud.md`
- Local folder: `assets/love-top-1000/000121-4ldGRf-Volumetric_cloud`
- Thumbnail: `assets/love-top-1000/000121-4ldGRf-Volumetric_cloud/thumbnail.jpg`
