# Cloud Ten

```yaml
id: XtS3DD
name: Cloud Ten
author: nimitz
source_url: https://www.shadertoy.com/view/XtS3DD
local_folder: assets/love-top-1000/000584-XtS3DD-Cloud_Ten
render_sample: artifacts/render-samples/XtS3DD-Cloud_Ten.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_cloud_sea_volume_flight_quality
```

## 视觉判断

本地截图可信。画面是贴近云海表面的低角度飞行镜头：前景蓝紫色云层有明显体积感和起伏，天空是柔和紫灰色。当前自动截图没有强烈太阳眩光，但源码包含 lens flare。

## 代码理解

单 Image pass，输入噪声纹理。`map` 定义云层密度边界：高度项、fbm、x/z 方向正弦共同决定云海起伏。`march` 先找与云层的粗略交点，`mapV` 把负的 `map` 转成体积密度，`marchV` 在命中附近做体积积分：累积颜色和 alpha，并在沿光方向偏移处再次采样来做廉价阴影。

相机沿 `path(ro.z)` 前进，并可通过鼠标控制“planet/time of day”。`lensFlare` 用 pentagonal mask 和噪声生成镜头光斑；主函数还根据光源投影把 flare 加到最终图像。

## 重写简介

一个低空穿越云海的体积云 shader。它用 fbm 和正弦扰动定义云层密度，通过先粗略 march 再体积积分的方式渲染云体，并加入沿光方向的廉价阴影、路径相机和镜头眩光。适合学习单 pass 体积云、云层高度场和风格化飞行镜头。

## 可复用技巧

- 先找云层入口再积分，可以减少无效体积步。
- 云阴影可以用一次光方向偏移采样近似。
- 相机 path 和密度 field 分开，便于做飞行穿越感。
- lens flare 可以用简单多边形距离场叠加，不必后处理。

## 局限

- 云层是一个连续密度场，不含真实天气/水汽模拟。
- 鼠标交互在自动截图中没有覆盖。
- 强依赖噪声纹理和固定低角度构图。

## 二次复查记录

这篇适合放在“云海飞行镜头”的章节，和 `Protean clouds` 形成对照。它的密度场不是充满整个空间的抽象雾，而是围绕一个高度边界组织成可穿越的云层。`map(p)` 把 `p.y` 的高度项、3D fBm、x/z 正弦波和远处路径扰动混在一起，返回一个云层边界函数；`mapV(p)=clamp(-map(p),0,1)` 再把边界内部转换成可积累密度。

渲染分两段。`march(ro, rd)` 先用较大的步子寻找 ray 进入云层的位置，这一步只关心 `map(pos)` 何时接近或小于零，避免从相机到远处全程做昂贵体积积分。找到入口后，`marchV(ro, rd, t, bgc)` 在附近进行体积累积：每步读取 `mapV(pos)` 得到密度，颜色随高度、背景和密度混合，alpha 逐步增加，达到足够不透明后可提前结束。

廉价阴影来自沿光方向的一次偏移采样：`mapV(pos + 1.*lgt)` 用来估计当前云点朝太阳方向是否仍在密度里，再通过 smoothstep 压暗。它不是多重散射，但能让云体有明暗层次。相机沿 `path(ro.z)` 做横向摆动，云海相对于相机产生低空飞行感；`lensFlare()` 用角度 mask、噪声和五边形形状做镜头光斑，让画面更像航拍镜头。

手册中应强调它的结构优势：先入口查找，再局部体积积分，再用一次光向采样做阴影。这比全程固定步进更适合实时云海。局限是密度和镜头高度强绑定，换成俯视或近距离穿云需要重新调 `map`、步长和阴影采样，否则云层容易变成平板雾或噪声墙。

## 质量审计记录

本轮复核把它稳定归入“云海体积渲染 / 飞行镜头”。本地样张是贴近云层表面的低空视角；源码用噪声纹理驱动 `noise(vec3)`，再由 `map()` 组织云层边界，`march()` 找入口，`marchV()` 做体积累积。

它和纯天空云、全屏雾、抽象体积噪声需要分开讲。它的重点不是云朵轮廓图案，而是“高度边界云层 + 路径相机 + 局部体积积分”的组合；`mapV(pos + lgt)` 的一次光向采样提供廉价阴影，`lensFlare()` 和相机 path 强化航拍/穿云镜头感。

源码包含 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License 注释。知识库中按 CC BY-NC-SA 案例标记，适合学习结构和技术拆解。
