# Biomine

```yaml
id: 4lyGzR
name: Biomine
author: Shane
source_url: https://www.shadertoy.com/view/4lyGzR
local_folder: assets/love-top-1000/000202-4lyGzR-Biomine
render_sample: artifacts/render-samples/4lyGzR-Biomine.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是红色半透明的有机矿洞或生物管道隧道。画面中既有像矿物晶洞的硬表面，也有像血管/肌腱一样的湿润管状结构，红色透光和蓝白高光让它像带流体的异星矿脉。

## 代码理解

作者注释里明确说它的基础是 gyroid surface。`path` 让相机和空间沿 z 轴弯曲前进，`map` 先把场景坐标减去这条路径，再构造一个由 `dot(cos(p*pi/2), sin(p.yzx*pi/2))` 得到的 gyroid 值。这个值同时参与两类对象：一类是生物管 `bio`，另一类是隧道墙 `tun`。`objID` 区分射线命中的是墙面还是 biotube。

材质完全是函数式的，没有外部纹理。墙面使用高频 noise 和 `cellTile` 做粗糙矿洞 bump；生物管用 cellular tile 叠加正弦扰动，形成血管/筋膜感。`thickness` 沿反法线方向采样，给生物管增加便宜的透光/次表面散射；又用 `eMap` 做假反射和折射，增强湿润流体感。整体光照包括 AO、衰减、Fresnel、specular 和红色 translucency。

## 重写简介

一个 gyroid 驱动的有机矿洞 raymarch。它用同一个周期曲面同时生成隧道墙和内部生物管，再用函数式细胞纹理、bump、假反射/折射和厚度采样表现红色湿润、半透明、矿物与生物混合的异星地下空间。

## 可复用技巧

- Gyroid 值既能当隐式表面，也能通过 smooth min/max 分裂成墙体和管道两种对象。
- `thickness` 这种沿法线反方向采样的便宜 SSS 很适合红色生物组织。
- 函数式 cellular bump 加环境映射，可以在无贴图条件下做出湿润复杂表面。

## 局限

- 视觉方向强烈偏异星有机矿洞，泛化为别的洞穴题材需要重调色彩和材质。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
