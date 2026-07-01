# Tiny Planet: Earth

```yaml
id: lt3XDM
name: "Tiny Planet: Earth"
author: morgan3d
source_url: https://www.shadertoy.com/view/lt3XDM
local_folder: assets/love-top-1000/000422-lt3XDM-Tiny_Planet_Earth
render_sample: artifacts/render-samples/lt3XDM-Tiny_Planet_Earth.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个夸张的小地球：陆地、海洋、云层、极冠和大气蓝色辉光都很明显，背景有星场。它不是真实比例地球，而是把地形和云夸张成玩具星球。

## 代码理解

这是多 pass 行星。Buffer A 是主行星 implicit surface ray tracer，`scene`/`distanceEstimator` 把球面高度场当作隐式表面，材质区分水、雪、沙、森林等。`intersectScene` 负责 raymarch，`renderPlanet` 做直射光、云影、环境反射和大气混合。

Buffer B 在云壳上低分辨率 raymarch，云密度来自 Common 的 `cloudDensity`。Buffer C 合成主行星、云和 bloom 历史，Image pass 做 bloom 模糊。Common 还定义了类型别名、hash/noise、球相交和 fbm。

## 重写简介

一个小型地球隐式表面渲染器。它用 fbm 球面高度场生成夸张大陆、山脉、水体和极冠，用低分辨率云壳 raymarch 生成云影，再通过大气散射、星场和 bloom 输出一个玩具感但层次完整的 Earth-like tiny planet。

## 可复用技巧

- 球面高度场可以作为行星 SDF 的距离估计基础。
- 云层可以低分辨率单独 pass 渲染，再与主球体合成。
- 小行星/玩具星球适合夸张特征，不必追求真实比例。

## 局限

- 行星特征是程序噪声，不对应真实地理。
- 多 pass 合成需要稳定 buffer；单帧早期可能云层不足。
- 适合归入“程序行星/球面高度场/云壳合成”。

