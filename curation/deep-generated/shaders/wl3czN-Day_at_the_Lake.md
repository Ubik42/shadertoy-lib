# Day at the Lake

```yaml
id: wl3czN
name: Day at the Lake
author: nimitz
source_url: https://www.shadertoy.com/view/wl3czN
local_folder: assets/love-top-1000/000147-wl3czN-Day_at_the_Lake
thumbnail: assets/love-top-1000/000147-wl3czN-Day_at_the_Lake/thumbnail.jpg
render_sample: artifacts/render-samples/wl3czN-Day_at_the_Lake.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_lake
draft_source: curation/generated/shaders/wl3czN-Day_at_the_Lake.md
```

## 视觉判断

本地截图是日落/傍晚湖景：远处有低山和树线，中景是平静湖面反射天空，左侧太阳接近地平线，天空有粉橙色体积云。画面不像单纯 sky shader，而是地形、云层、湖面反射和 tone mapping 的综合自然场景。

原始描述强调：不使用纹理或 hash noise，而是用 cyclic noise 生成 terrain、volumetric clouds 和 lake reflections。

## 代码理解

这是 Common + Buffer A + Buffer B + Image。Common 放相机、cyclic noise、地形、云、水面和天空函数；Buffer A 渲染 sky/terrain，Buffer B 做水面反射用的预模糊；Image 合成湖面反射、曝光、gamma 和暗角。

关键路径：

- `cyclicOctave()`、`cyclic3D()`、`cyclic3DSimp()` 是 nimitz 的 cyclic noise 核心，用周期三角/正弦函数递归变形坐标，代替传统 hash noise。
- `map()` / `mapSimp()` 用 cyclic noise 生成山地高度场，`march()` / `marchSimp()` 分别用于主地形和水面反射的简化求交。
- `cloudMap()` 生成云密度和近似导数，`getClouds()` 用 85 步体积采样合成云，并根据太阳方向、天空颜色和云内差分估计光照。
- `getSky()` 是简化大气散射/天空模型，结合 ozone、Rayleigh、Mie 和 sun coefficient。
- `curvM()` 以 9 次 terrain fetch 估计多尺度曲率/环境遮蔽，用于地形明暗变化。
- `waterDsp()` / `water_normal()` 用 cyclic noise 和动态间距差分生成水面法线。
- Image pass 在湖面命中时用 GGX importance sampling 从模糊后的 Buffer B 读取屏幕空间反射，再和水下/天空色按 Fresnel 混合。

这个样本适合学习“自然景观一体化 shader”：同一种 cyclic noise 同时支撑地形、云和水面，多个 pass 则解决水面反射和后处理。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

## 重写简介

Nimitz 风格 cyclic noise 湖景 shader。它用无 hash 的 cyclic noise 同时生成地形、体积云和水面扰动，通过 Buffer A 渲染天空/山地，Buffer B 预模糊反射，Image pass 用 GGX 屏幕空间采样合成湖面 Fresnel 反射。

## 可复用技巧

- 同一套 noise 思路贯穿地形、云和水面，能让自然场景的纹理语言统一。
- 水面反射可以先把主场景模糊，再用 GGX 采样屏幕空间反射，成本比真实二次场景渲染低。
- 体积云可用密度导数参与光照，避免只靠密度造成的平涂感。
- 多尺度 curvature/ao 能让程序山地在无贴图情况下获得地形层次。

## 局限

- 源码声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用到产品或素材库时要按限制处理。
- 该 shader 编译和运行成本较高，云采样、水面反射和地形 marching 都比较重。
- 屏幕空间反射无法反射屏幕外内容，水面角度变化时会有近似误差。
- 自动截图只验证默认相机和时间点，没有抽检鼠标视角。

## 后续复查重点

- 把 cyclic noise 单独整理成自然景观专题，和传统 fbm/hash noise 对比。
- 和 `Misty Lake`、`Where the River Goes`、`Himalayas` 建立湖景/山地学习路线。
- 评估 viewer 是否要给高成本 multi-pass shader 标记首帧等待时间。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/wl3czN-Day_at_the_Lake.md`
- Local folder: `assets/love-top-1000/000147-wl3czN-Day_at_the_Lake`
- Thumbnail: `assets/love-top-1000/000147-wl3czN-Day_at_the_Lake/thumbnail.jpg`

## 二次复查记录

这篇是“统一噪声语言做自然景观”的高价值案例。作者没有用传统 hash/fbm 到处拼，而是用 cyclic noise 贯穿地形、云和水：地形的 `cyclic3D`/`cyclic3DSimp` 负责山体高度，`cloudMap` 用同类周期变形生成云密度和导数，`waterDsp` 再给水面法线提供动态扰动。教学上应强调这种统一性：同一种噪声纹理语言贯穿多个自然元素，画面会比随意混合几套噪声更协调。

水面反射是第二个重点。Buffer A 先渲染天空/地形/云并写出深度，Buffer B 对 Buffer A 做预模糊，Image pass 在湖面命中时计算水面法线、Schlick Fresnel，再用 23 个 Hammersley/GGX 半向量在屏幕空间采样模糊后的反射。这里不是再次渲染整个世界，而是用屏幕空间近似换取平滑湖面高光和远山反射；`marchSimp` 还用简化地形检查反射方向上的遮挡。

云层也值得单独拆课。`getClouds` 最高 85 步，密度超过阈值时用沿太阳方向的两次偏移采样估计内部受光差分，再叠加天空色、日落色和雾。它不是物理完整的大气模拟，但把天空散射、云密度导数、水面 GGX 反射和地形曲率 AO 放在一个统一风景里，适合作为“自然场景整合”章节的核心案例。

## 质量审计记录

审计结论：这是用 cyclic noise 统一地形、云层和湖面水体的多 pass 自然景观案例，源码标注 CC BY-NC-SA 3.0。它应作为自然场景整合章节的核心样本，而不是单纯湖面或云层分类。

教学拆解应分三条线：Common 中的 cyclic noise 贯穿 terrain、cloudMap 和 waterDsp；Buffer A 负责天空、地形和云体主渲染，Buffer B 预模糊主画面作为水面反射源；Image pass 在湖面命中时用水面法线、Schlick Fresnel 和 Hammersley/GGX 采样模糊反射，再做曝光和暗角。

质量边界：体积云、水面屏幕空间反射和地形 marching 都成本较高；SSR 无法反射屏幕外内容。手册中应把 cyclic noise 单独整理，并与 hash/fBM 自然景观做对比。
