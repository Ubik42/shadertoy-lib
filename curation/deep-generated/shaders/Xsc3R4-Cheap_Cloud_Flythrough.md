# Cheap Cloud Flythrough

```yaml
id: Xsc3R4
name: Cheap Cloud Flythrough
author: Shane
source_url: https://www.shadertoy.com/view/Xsc3R4
local_folder: assets/love-top-1000/000208-Xsc3R4-Cheap_Cloud_Flythrough
render_sample: artifacts/render-samples/Xsc3R4-Cheap_Cloud_Flythrough.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张贴近云层内部的飞行视角：灰白和粉棕色云团从四周向中心拉伸，中央有穿越感和轻微噪点。画面不是写实云海，而是用低成本密度堆叠营造“正在云里飞”的印象。

## 代码理解

作者在注释里明确说这是为了保持合理帧率的 cheap cloud。`pn` 是基于纹理查找的 IQ 风格 noise；`trigNoise3D` 只用一层纹理噪声加两层三角/正弦扰动，`map` 直接返回这个噪声密度，而不是真正距离场。

主函数沿 z 轴推进相机，用简单旋转让视角慢慢滚动。raymarch 循环最多 64 步，`d = map(sp)` 后并不寻找实体表面，而是在距离小于阈值 `h` 时按 `(h-d)` 积累局部密度。它用前向点光、伪 normal、diff/spec 和 atten 给每层云片加光，`td` 超过 1 或距离过远时退出。为隐藏离散 slice，还给 ray 方向和步长加了微小随机扰动。

## 重写简介

一个低成本云层穿飞 shader。它用纹理噪声与三角/正弦扰动生成近似密度场，在 64 步 raymarch 中按局部密度累积光照，并用随机化步长隐藏切片感，从而快速模拟穿过厚云的画面。

## 可复用技巧

- 云不一定要用真实 SDF；密度阈值和加权累积就能产生可用的穿飞效果。
- 给 ray 方向/步长加微小随机扰动，可以减少噪声 slice 的规则条纹。
- 廉价云层的关键是尽量简单的 `map`，把成本留给步进和合成。

## 局限

- 物理正确性很低，作者也明确说 cloud physics 基本不存在。
- 依赖一张噪声纹理；未见明确授权条款，先作为个人理解和技术索引资料保留。
