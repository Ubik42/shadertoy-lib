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

## 二次复查记录

这条应作为“廉价体积云穿飞 / density accumulation hack”的案例。源码反复强调它不是正确云物理，`map` 返回的是噪声密度近似，不是 SDF 距离。raymarch 里仍然把 `d` 当作离“粒子表面”的近似距离使用，但真正渲染逻辑是：当 `d < h` 时按 `(h-d)` 产生局部密度，再乘以剩余透射 `1-td` 累积。

性能策略很清楚。`trigNoise3D` 只用一层纹理噪声 `pn` 加两层三角/正弦扰动，避免在 64 步循环中做昂贵 fBm。步进也有下限 `max(d*.5, .02)`，防止在密度场里过度细分。为隐藏固定切片，源码故意给 ray 方向和长度加入 hash jitter，这会带来噪声，但能削弱规则层纹。

光照同样是近似：粒子 normal `sn` 基本取 `-rd` 加一点随机，点光在相机前方，diff/spec 只是为了给云片增加角度变化。教学中这条特别适合说明“便宜体积效果可以先成立视觉，再承认它不是物理模型”。

## 后续复查重点

- 标签建议：廉价体积云、density accumulation、纹理噪声、ray jitter、伪法线、穿飞镜头。
- 教学中应明确 `map` 不是 SDF，不能按标准 sphere tracing 理解。
- 可与结构化体积采样、Cloudy Shapes、真实 single scattering 云渲染做对照。

## 质量审计记录

审计结论：这篇应归入 cheap cloud flythrough / density accumulation hack / non-SDF volume impression。它的价值不在物理正确云渲染，而在用极少密度函数和采样扰动快速制造穿云速度感。

教学手册中建议明确 `map` 不是距离场：它只返回 `trigNoise3D(p*0.5)` 的噪声密度近似。`trigNoise3D` 为了性能只用一层纹理噪声 `pn` 加两层三角/正弦扰动；raymarch 每步在 `d<h` 时按 `(h-d)` 得到局部密度 `lDe`，再用 `w=(1-td)*lDe` 和 `td += w*w*8 + 1/64` 积累总密度。方向和步长的 hash jitter 用来隐藏 slice 条纹，`sn` 伪法线与 diff/spec 只是增加角度变化。

质量边界：源码未见明确许可证，依赖噪声纹理。学习书中应把它作为“便宜体积印象”案例，和结构化体积采样、真实 single scattering、SDF raymarch 严格分开。
