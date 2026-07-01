# Wet stone

```yaml
id: ldSSzV
name: Wet stone
author: TDM
source_url: https://www.shadertoy.com/view/ldSSzV
local_folder: assets/love-top-1000/000450-ldSSzV-Wet_stone
render_sample: artifacts/render-samples/ldSSzV-Wet_stone.png
deep_status: reviewed_visual_and_code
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

