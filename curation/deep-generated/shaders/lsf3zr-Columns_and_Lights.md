# Columns and Lights

```yaml
id: lsf3zr
name: Columns and Lights
author: iq
source_url: https://www.shadertoy.com/view/lsf3zr
local_folder: assets/love-top-1000/000209-lsf3zr-Columns_and_Lights
render_sample: artifacts/render-samples/lsf3zr-Columns_and_Lights.png
deep_status: reviewed_visual_and_code_restricted
```

## 视觉判断

截图是地下石柱走廊：重复柱阵、低矮拱顶、地砖、墙面凹凸和暖色移动灯点构成类似矿坑/墓穴的空间。画面没有大面积天空，重点是近距离柱体、石材纹理和多点光在窄空间里的反射。

## 代码理解

这是单 Image pass 的 SDF raymarch。`column` 用多个 box SDF、smooth min/max 和坐标折叠构造柱身、柱脚、柱顶与装饰边。`map` 把整个世界缩放到 `SC`，重复地砖、天花、柱阵和底部 dirt/坑洞，并把材质 id 与 displacement 一起返回。`roundcube` 是 biplanar 风格纹理采样，用噪声/石材纹理给表面 bump 和颜色变化。

`render` 先 raycast 得到命中，再计算 normal、AO、bump map、材质颜色。场景里有 9 个移动点光源，`getLightPos` 会把光源从柱子中心推开，避免灯进入柱体；每盏灯都有衰减、softshadow、Fresnel/高光和雾化贡献。主函数还做了鱼眼式透视扭曲、绕柱阵运动的相机和 vignette。

## 重写简介

一个程序化地下柱廊 raymarch。它用重复 SDF 柱体、地砖和低矮拱顶构建 Moria/墓穴式空间，再用纹理 bump、AO、九个暖色移动点光和软阴影制造石材走廊的深度与光斑。

## 可复用技巧

- 室内柱阵可用世界坐标 `fract` 重复，但光源位置要避开柱心，否则会产生穿模/爆光。
- 返回距离时顺带返回材质 id 和 displacement，后续 shading 会清楚很多。
- 窄空间的可信度主要来自 AO、bump map、点光衰减和软阴影共同作用。

## 局限

- 源码明确标注 Inigo Quilez 保留版权，禁止托管/分发/商用/非商用项目使用，并明确不能用于训练 AI 模型。
- 本文档仅作为本地个人理解和技术索引，不把该作品归入可训练语料。
