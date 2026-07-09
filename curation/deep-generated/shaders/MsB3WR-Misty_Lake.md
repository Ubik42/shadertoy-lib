# Misty Lake

```yaml
id: MsB3WR
name: Misty Lake
author: reinder
source_url: https://www.shadertoy.com/view/MsB3WR
local_folder: assets/love-top-1000/000281-MsB3WR-Misty_Lake
render_sample: artifacts/render-samples/MsB3WR-Misty_Lake.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是晨雾中的湖面，远处有多层山脉和森林剪影，水面反射山体和天空，中间一条低雾带把湖和山分开。色调温暖偏黄，画面安静、真实感强。

## 代码理解

单 Image pass。场景由三层组成：远山高度场、水面反射、体积云/雾。`terrainMap` 用纹理高度和噪声生成远处山形，`raymarchTerrain` 以较大步长向前推进，检测 `pos.y < terrainMap(pos)` 后做几步二分修正，得到山体命中点和法线。

水面先与水平面求交，再用 `waterMap` 的 fBM 计算法线扰动；如果射线打到水面，就反射 ray direction，先渲染反射方向的地形和云，再按 Fresnel 混合，同时加入折射下的浅水纹理。`raymarchClouds` 用 64 步体积累积云/雾，密度来自 `cloudMap`，并用沿光方向偏移的密度差做简单云光照。

## 重写简介

一个湖面晨雾风景 shader。它用纹理高度场生成远山，用水平面 Fresnel 反射渲染湖面，再用体积云 march 在山和湖之间叠加雾层，最终形成带反射、远景衰减和暖色晨光的静态风景。

## 可复用技巧

- 湖面风景可以先反射相机射线渲染远景，再用 Fresnel 控制反射权重。
- 远山高度场不必精确 raymarch，粗步进加少量二分已经足够。
- 云雾体积可用 alpha 累积后混合背景，密度差可模拟受光。
- 水面法线扰动要随距离衰减，否则远处反射会过度破碎。

## 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License。
- 湖、山、雾的参数为固定构图服务，不是通用地形系统。
- 本地截图表现很好，但鼠标视角和时间变化还需要动态观察。

## 二次复查记录

这篇适合放在“湖面反射 + 远山体积雾”的章节。它的安静真实感不是来自复杂几何，而是三层关系稳定：远山作为反射对象，湖面作为带 Fresnel 的镜面/折射平面，雾层作为山水之间的空气深度。学习时应关注渲染顺序，而不是单独看某个噪声函数。

`terrainMap()` 用纹理和 fBM 生成远山高度，`raymarchTerrain()` 用较粗步长前进，检测 `pos.y < terrainMap(pos)` 后再做少量二分修正，足够得到山脉轮廓和法线。`raymarchClouds()` 沿视线 64 步累积云雾 alpha，`cloudMap()` 给密度，`cloudMap(pos+lig*...)` 的差值用来估计受光边缘。

水面先和水平面求交，命中后用 `waterMap()` 对 xz 做 fBM 扰动，差分得到法线。随后把原始 ray 按法线反射，先渲染反射方向的山和云；再用 Fresnel、折射方向、浅水纹理和反射结果混合，最后把反射距离带入雾层范围，避免湖面远景过清晰。

手册中可把它和 `Oceanic` 对照：`Oceanic` 是开阔海面与高度云/god rays，`Misty Lake` 是静水反射与低雾气氛。复用时应先搭出“背景可反射对象”，否则水面即使法线漂亮，也缺少可读的环境。

## 质量审计记录

审计结论：这篇应作为湖面风景的“层次组织”案例。截图中的远山、湖面倒影、低雾带和暖色天空，都能在源码的 `terrainMap`、`raymarchTerrain`、水平面反射、`waterMap` 法线扰动和 `raymarchClouds` 体积累积中找到对应；它不是一个通用地形系统，而是稳定服务于晨雾湖面构图。

教学重点应放在渲染顺序：先得到天空背景，再决定是否打到水面；若命中水面，则把射线按扰动法线反射去重新渲染山和雾；最后用 Fresnel、浅水折射和距离雾把反射压回湖面。远山 march 采用粗步进加二分修正，说明远景不必用昂贵的精确 SDF。

复用边界：许可为 CC BY-NC-SA 4.0；技术上适合改写成湖泊、沼泽、晨雾河谷等静水风景。若要迁移到实时游戏管线，应该把“可反射远景、低频水面法线、低雾体积层”拆成独立模块，而不是直接照搬单 pass 流程。
