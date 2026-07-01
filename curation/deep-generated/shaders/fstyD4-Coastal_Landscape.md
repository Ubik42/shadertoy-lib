# Coastal Landscape

```yaml
id: fstyD4
name: Coastal Landscape
author: bitless
source_url: https://www.shadertoy.com/view/fstyD4
local_folder: assets/love-top-1000/000594-fstyD4-Coastal_Landscape
render_sample: artifacts/render-samples/fstyD4-Coastal_Landscape.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是梵高式笔触风格的海岸：旋涡状太阳、白云、蓝色海面、绿色树冠和草地都由短线段/条纹构成，像油画笔触而不是自然照片。

## 代码理解

单 Image pass，无外部输入。它不是后处理滤镜，而是直接用程序笔触绘制整个场景。代码用 IQ 的 cosine palette 宏生成天空和 hue；`hash12/hash22/noise` 为笔触数量、偏移、方向和颜色提供随机变化；`rotate2D` 控制太阳周围的环形笔触。

场景按图层写死：先画天空和云，再画水面反光条，接着画草地、树干、树冠。每个区域都把 uv 映射成局部网格，随机决定一排笔触的横向偏移、长度、颜色和抗锯齿 mask。树冠和草叶还有随时间的风摆动。

## 重写简介

一个完全程序绘制的梵高风海岸景观 shader。它不用图像滤镜，而是用噪声、哈希、局部坐标网格和大量短线段 mask 直接画出旋涡太阳、云、水面、草地和树。适合学习风格化 2D 场景、程序笔触、分层绘制和调色板控制。

## 可复用技巧

- 风格化画面可以直接生成笔触，而不是先渲染再做滤镜。
- 每个图层独立局部坐标，便于控制笔触方向和密度。
- hash 决定笔触偏移/长度/色差，可以避免机械重复。
- palette 宏适合统一整张画的色彩关系。

## 局限

- 场景布局高度手工固定，不是通用风格迁移。
- 只有 2D 图层，没有深度和真实光照。
- 换构图需要重新设计各层笔触规则。
