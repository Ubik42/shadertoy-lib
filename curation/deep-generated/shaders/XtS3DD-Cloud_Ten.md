# Cloud Ten

```yaml
id: XtS3DD
name: Cloud Ten
author: nimitz
source_url: https://www.shadertoy.com/view/XtS3DD
local_folder: assets/love-top-1000/000584-XtS3DD-Cloud_Ten
render_sample: artifacts/render-samples/XtS3DD-Cloud_Ten.png
deep_status: reviewed_visual_and_code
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
