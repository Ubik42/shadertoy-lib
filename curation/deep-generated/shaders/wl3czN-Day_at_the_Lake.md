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
