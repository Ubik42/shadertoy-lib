# Cloudy crystal

```yaml
id: fdlSDl
name: Cloudy crystal
author: mrange
source_url: https://www.shadertoy.com/view/fdlSDl
local_folder: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal
thumbnail: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg
render_sample: artifacts/render-samples/fdlSDl-Cloudy_crystal.png
deep_status: reviewed_visual_and_code_cc0_crystal
draft_source: curation/generated/shaders/fdlSDl-Cloudy_crystal.md
```

## 视觉判断

本地截图是一个圆角立方晶体，内部充满青蓝和洋红色的云状分形结构。晶体外壳像黑色玻璃/高折射材质，边缘有高光和反射，内部彩色云团像被封在透明固体中的星云或烟雾。地面是浅灰网格平面，整体是“透明晶体 + 内部体积云/分形”的视觉。

原始描述明确写 License CC0，并说明它受到 `Playing marble` 启发。

## 代码理解

这是 single image pass。核心是一个四次超球体/rounded crystal 的解析求交，加上内部 marble fractal 的体积 marching。

关键路径：

- `raySphere4()` 解析求四次球体外表面交点；`iraySphere4()` 通过反向外交点求内部离开点。
- `sphere4Normal(pos)` 用 `pos^3` 得到四次球体法线，使外形呈圆角立方而非普通球。
- `skyColor()` 提供天空、太阳高光、地面网格和假软阴影，是反射/折射的环境来源。
- `marble_df(p)` 来自 marble fractal 思路：反复做 `scale*abs(p)/dot(p,p)-scale`、复数平方和轴轮换，积累内部密度。
- `marble_march(ro,rd,tminmax)` 在晶体内部区间积分 `marble_df`，把密度转成青蓝/洋红/亮点颜色。
- `render()` 先求外壳交点，计算法线、折射 ray 和反射 ray；内部颜色来自 `render1(pos,refr)`，外壳高光来自 Fresnel、sky reflection 和 specular。
- `postProcess()` 做 gamma、对比度、轻微去饱和反向混合和暗角。

这个样本适合学习“解析壳体 + 内部体积/分形”的组合：外表面负责玻璃形状和 Fresnel，内部 marching 负责云状内容。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。

## 可复用技巧

- 四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。
- 外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。
- 透明晶体的观感来自 Fresnel reflection、内部发光密度、地面/天空环境三者叠加。
- CC0 样本适合提炼成内部知识库的基础代码参考。

## 局限

- 虽然源码声明 CC0，内部 marble fractal 灵感来自另一个 shader，复用时仍建议保留来源说明。
- 这是风格化折射，`refrIndex` 小于 1 的设定服务视觉，不是物理玻璃参数。
- 内部体积没有真实光传输或阴影，只是沿折射 ray 累积彩色密度。
- 解析四次球体求交公式较特殊，修改外形时要重新验证交点稳定性。

## 后续复查重点

- 和 `Playing marble`、`Desire Crystal`、`a study of glass` 做玻璃/晶体专题。
- 抽出“解析外壳 + 内部 marching”模板，用于液态玻璃、宝石、能量核心。
- 给 CC0/宽松授权样本建立可优先复用清单。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fdlSDl-Cloudy_crystal.md`
- Local folder: `assets/love-top-1000/000146-fdlSDl-Cloudy_crystal`
- Thumbnail: `assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg`
