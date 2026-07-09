# Tiny Planet Clouds

```yaml
id: ldyXRw
name: Tiny Planet Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/ldyXRw
local_folder: assets/love-top-1000/000296-ldyXRw-Tiny_Planet_Clouds
render_sample: artifacts/render-samples/ldyXRw-Tiny_Planet_Clouds.png
deep_status: reviewed_visual_and_code_spherical_terrain_volume_cloud_shell_quality
```

## 视觉判断

截图是一颗悬浮在浅蓝背景中的微型星球：球面上有海洋、山地、绿色地貌和雪线，外层包着一圈半透明白云。云层不是贴在表面的纹理，而是有厚度的体积层，边缘和遮挡关系能看出云在星球外壳上方漂浮。

## 代码理解

单 Image pass，代码是一个完整的微型星球渲染器。场景先定义 planet sphere 和 atmosphere sphere，射线先与大气球相交，再在球壳内部做 terrain raymarch。地形距离 `sdf_terrain_map` 是球面半径加上噪声高度，水面、海岸线和地形光照都围绕球心法线计算。

云层使用 `volume_sampler_t` 保存吸收、透射率、颜色和 alpha。`integrate_volume` 按 Beer-Lambert law 更新透射率：密度越高、步长越长，透射越低；同时累积云的 radiance 与 alpha。`clouds_map` 用 fBM 噪声决定云密度，再用高度带 `band(.2,.35,.65, cloud.height)` 把云限制在大气壳的一段高度内。

`render` 先找到大气进入点，然后 terrain march，同时记录云层最多可以走到哪里；如果射线打到地表，就把地表颜色和云颜色按 cloud alpha 混合，并额外从地表沿局部 up 方向做少量 cloud shadow march，给地面落云影。没有命中地表时，则把背景和云层混合。

## 重写简介

一个球面地形与体积云结合的 tiny planet shader。它把星球看成带高度噪声的球体，把云看成包裹星球的体积壳层，用 Beer-Lambert 体积积分累积云的遮挡与亮度，再把地形、水面、云影和背景合成为可旋转的小行星画面。

## 可复用技巧

- 微型星球可以用“球体半径 + 高度噪声”替代平面高度场。
- 云层适合限定在球体外部的高度带里，而不是直接贴图到地表。
- `clouds_march` 和 `clouds_shadow_march` 可以分别处理视线云和地表云影。
- 体积积分里同时维护 `T`、`C`、`alpha`，后续混合会清晰很多。

## 局限

- 单文件宏和自定义 `_in/_out` 风格较重，阅读成本比现代模块化 shader 高。
- 云和地形参数耦合在同一个 Image pass，想单独复用云层需要先拆出数据结构。
- 本地截图只是一帧，无法体现鼠标旋转和云层动画。

## 二次复查记录

这篇适合放在“球面地形 + 体积云壳”的章节。它不是把云纹贴在星球表面，而是在 planet sphere 外部再套一个 atmosphere/cloud shell，并在壳层中做 Beer-Lambert 体积积分。这个结构比普通小行星贴图更接近可扩展的 planet renderer。

地形部分以球心为基准。`sdf_terrain_map(pos)` 返回 `length(pos)-planet.radius-noiseHeight`，也就是球体半径加高度噪声形成的地形距离；水面、海岸线、雪线和地形法线都围绕局部 up 方向计算。`render()` 先与 atmosphere sphere 求交，再在大气内部做 terrain march，直到命中地表或走出最大距离。

云层使用 `volume_sampler_t` 显式维护 `T`、`C`、`alpha` 和当前 `pos/height`。`clouds_map()` 用 fBM 噪声得到密度，并用高度 band 把云限制在大气壳的某个范围；`integrate_volume()` 按 `T_i=exp(-absorb*density*dt)` 更新透射率，再累积 cloud radiance 和 alpha。这个数据结构比散乱地加颜色更清晰，也方便做云影。

视线云和地表云影是分开的：`clouds_march()` 沿相机 ray 积累可见云，命中地表后还会从地表沿 local up 或光向做 `clouds_shadow_march()`，根据云 alpha 给地表压暗。手册中可把它作为从平面云层走向行星云层的桥梁：关键是球面高度、壳层限制、体积采样器和地表混合顺序。

## 质量审计记录

这篇应归入“球面地形 + 体积云壳”。它不是把云贴在星球表面的贴图 shader，而是把 tiny planet 分成地形球、海面/雪线和外层 atmosphere/cloud shell，再在云壳中做体积积分。

地形以球心为局部坐标核心。`sdf_terrain_map(pos)` 用 `length(pos)-planet.radius-noiseHeight` 表示球面高度场，水体、海岸、雪线和地表法线都围绕 local up 组织。`render()` 先与 atmosphere sphere 求交，再在壳内对 terrain 进行 march，决定是否命中地表。

云层结构比普通噪声云更清楚：`volume_sampler_t` 同时维护透射率 `T`、累积颜色 `C`、alpha、采样点和高度；`clouds_map()` 用 fBM 与高度 band 限定云层范围；`integrate_volume()` 按 Beer-Lambert 衰减更新透射率并累积亮度。命中地表后，`clouds_shadow_march()` 再给地表投云影。

源码未发现标准许可声明。教材可把它作为“从平面高度场转向球面行星渲染”的桥梁案例，重点讲球壳求交、云壳采样、地表/云混合顺序，而不是把截图简单归为星球图案。
