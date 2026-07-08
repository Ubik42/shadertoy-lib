# Shaderdough fairy

```yaml
id: 4lGyW1
name: Shaderdough fairy
author: tdhooper
source_url: https://www.shadertoy.com/view/4lGyW1
local_folder: assets/love-top-1000/000196-4lGyW1-Shaderdough_fairy
render_sample: artifacts/render-samples/4lGyW1-Shaderdough_fairy.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫色背景上的霓虹半透明“橡皮泥精灵”形体。它由多个彩色泡状面片和卷曲结构组成，像透明糖果、玻璃虫茧或抽象小精灵，边缘有强烈青、黄、粉色 glow。

## 代码理解

这是单 pass raymarch/glow 作品，变体来自作者自己的 Shaderdough 系列。它使用 HG_SDF 的空间折叠工具、IQ palette、knighty 的 icosahedron folding 思路。核心几何是一个 inflated icosahedron：`initIcosahedron` 设置折叠平面，`icosahedronIndex`/`icosahedronVertex` 用二十面体区域决定最近顶点和 face index，`pTwistIcosahedron` 围绕最近顶点对空间做扭曲。

`model` 先旋转坐标、设定 twist center，再对二十面体做 twist 和无缝循环的 polar repetition。`fInflatedIcosahedron` 返回距离和由 face index 映射出的 spectrum 颜色。主循环不做传统表面命中材质，而是 raymarch 时每步根据 `h` 与阈值的接近程度累积 `m.colour * pow(max(0, .02-h), 10)`，因此产生彩色半透明壳层和霓虹 glow。

## 重写简介

一个二十面体折叠和扭曲生成的霓虹抽象体。它把空间折叠到 inflated icosahedron 的对称域，按最近 face/vertex 分配光谱颜色，再围绕顶点扭曲并做循环重复，raymarch 时累积接近表面的发光颜色，形成像透明彩色橡皮泥的精灵形态。

## 可复用技巧

- 多面体 folding 可以同时提供形体对称性和稳定的 face ID 调色。
- 在 raymarch 过程中累积接近表面的 glow，可把硬表面变成半透明霓虹壳。
- `pTwistIcosahedron` 这类“按最近顶点轴扭曲”很适合做有机化的几何对称体。

## 局限

- 它是抽象形体，语义分类要落在“折叠对称、neon/glow、透明橡皮泥”而非具体物体。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

## 二次复查记录

这条应放进“多面体折叠 / glow accumulation”的抽象几何章节。它的几何不是手工捏出的泡状体，而是先 `initIcosahedron` 建立二十面体折叠平面，再通过 `icosahedronIndex` 把点折到对称域，同时得到 face index。这个 index 又进入 `spectrum` 调色，所以形体的对称结构和颜色分区来自同一套多面体坐标。

`pTwistIcosahedron` 是它从硬几何变成“橡皮泥精灵”的关键。代码找出最近二十面体顶点，用该顶点相关的 axis/distance 对空间做扭曲；再叠加 polar repetition，让 inflated icosahedron 的面片像被拧动和拉伸。`fInflatedIcosahedron` 仍然返回表面距离，但主循环并不只在命中点着色。

真正的视觉风格来自 marching 中的接近表面累积：每步取 `m.colour * pow(max(0,.02-h),10)`，只要 ray 靠近彩色壳层就加 glow。它更接近透明壳/体积发光，而不是普通 opaque SDF。教学中可用来解释“距离场不仅能找表面，也能作为发光密度权重”。

## 后续复查重点

- 标签建议：二十面体折叠、face ID 调色、顶点扭曲、透明壳层、glow accumulation、Shaderdough。
- 教学中应把 `face index -> color` 和 `distance -> glow density` 两条线分开讲。
- 可与 orbit trap 材质、folding fractal、near-surface accumulation 互相索引。
