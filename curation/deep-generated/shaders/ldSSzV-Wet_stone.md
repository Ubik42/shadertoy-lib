# Wet stone

```yaml
id: ldSSzV
name: Wet stone
author: TDM
source_url: https://www.shadertoy.com/view/ldSSzV
local_folder: assets/love-top-1000/000450-ldSSzV-Wet_stone
render_sample: artifacts/render-samples/ldSSzV-Wet_stone.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_wet_stone_material_quality
```

## 视觉判断

截图是一块湿润石头，放在浅色背景和地面上。石头轮廓不规则，表面有棕灰色噪声纹理、凹凸和强烈湿润高光，底部有软阴影。它是单物体材质研究，不是复杂场景。

## 代码理解

单 Image pass。`rock` 从球体开始，用多个随机方向的大球做 smooth subtraction，把规则球削成不规则石块。`map` 再叠加 fbm 位移，并与地面平面 union。

`map_detailed` 用高频 fbm 计算更细法线，`getOcclusion` 同时估计 AO 和角落遮蔽。材质 `getStoneColor` 用噪声生成沙/深色基底混合，再叠加 diffuse、两层 specular 和接近白色的菲涅尔，让石头表面像覆盖薄水膜。

## 重写简介

一个程序化湿石材质/形体 shader。它通过对球体连续 smooth subtract 生成破碎石块轮廓，用 fbm 位移提供粗糙表面，再用 AO、角落遮蔽、噪声调色和多层高光表现潮湿石头的反光质感。

## 可复用技巧

- 随机大球减法是生成自然石块轮廓的有效办法。
- 粗 `map` 和细 `map_detailed` 分开，可兼顾速度和法线细节。
- 湿润材质主要靠高光、菲涅尔和暗部 AO，不只是颜色变深。

## 局限

- 场景固定，只有一块石头和地面。
- 材质是经验式近似，不是严格 PBR。
- 适合归类到“程序岩石/湿材质/SDF 单物体”。

## 二次复查记录

这篇适合放在“程序材质 / 湿润粗糙表面”的章节。它的目标不是复杂场景，而是把一个单独石块从形体、微表面、遮蔽到高光完整做出来。对学习者来说，它比大型场景更容易拆：先看石头怎么生成，再看湿润感怎么通过光照和材质层叠出来。

形体从 `rock()` 开始。基础是半径 1 的 sphere，然后循环 9 次用随机方向的大 sphere 做 smooth subtraction，把规则球体切出不规则轮廓。这个方法很适合生成鹅卵石、碎石和有机块体：不是从噪声直接挤压轮廓，而是用一组大尺度切削面塑造整体 silhouette。

粗几何和细法线分开是工程重点。`map()` 用较便宜的 `fbm3()` 加位移，供 sphere tracing 使用；`map_detailed()` 用 `fbm3_high()` 生成更细的表面变化，主要用于 `getNormal()`。这样 raymarch 不必为每一步承担高频噪声成本，但命中后的法线仍有粗糙细节。

湿润材质集中在 `getStoneColor()`。颜色先由噪声在深棕基底和砂色之间混合，再用 `occ.y` 作为局部角落/凹陷参数影响 `c`。视觉上的“湿”主要来自两层 specular、Fresnel 近白反光和较强 AO 对比：水膜让高光更集中，凹陷处更暗，边缘更亮，而不是简单把石头整体涂成深色。

手册中可把它和 PBR/BRDF 条目区分：这里没有完整 roughness/metalness 或能量守恒模型，但它清楚展示了经验式材质怎么把形体、噪声、AO、Fresnel 和高光组织起来。对写 Shadertoy 单物体材质很实用。

## 后续复查重点

- 与岩石、泥土、湿表面、PBR 材质章节建立交叉引用。
- 源码跳转重点为 `rock()`、`map_detailed()`、`getOcclusion()`、`getStoneColor()`。
- 可补一段“湿润感来自高光/Fresnel/AO，而不只是 base color”的教学说明。

## 质量审计记录

这篇应归到“单物体程序材质 / 湿润石头 / 经验式高光”。它不是地形场景，也不是严格 PBR 研究；它把一个石块从 SDF 轮廓、粗糙表面、遮蔽到湿润高光完整做出来，适合作为材质拆解案例。

源码的形体由 `rock()` 建立：先从 sphere 出发，再用 9 个随机方向的大 sphere 做 smooth subtraction，生成自然切削轮廓。`map()` 使用便宜 `fbm3()` 参与 sphere tracing，`map_detailed()` 使用 `fbm3_high()` 只服务法线细节，这是性能和材质质量之间的关键分层。`getOcclusion()` 同时估计 AO 和角落遮蔽，`getStoneColor()` 用噪声控制棕灰/砂色混合，再叠加 diffuse、两层 `specular()` 和 Fresnel 白反光。

湿润感主要由高光宽窄、Fresnel、AO 对比和凹陷变暗共同产生，不是简单把 base color 调深。源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，知识库中可抽象方法论；整段复用要遵守非商用与相同方式共享要求。
