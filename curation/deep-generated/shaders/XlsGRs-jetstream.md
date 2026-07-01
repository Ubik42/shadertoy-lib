# jetstream

```yaml
id: XlsGRs
name: jetstream
author: srtuss
source_url: https://www.shadertoy.com/view/XlsGRs
local_folder: assets/love-top-1000/000292-XlsGRs-jetstream
render_sample: artifacts/render-samples/XlsGRs-jetstream.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像飞进一个紫蓝色的云气旋涡，中心有深色洞口，周围是半透明的高速云带。画面有柔和的体积光、模糊和旋转透视，左下还有像水滴或镜头扰动留下的局部折射痕迹。

## 代码理解

单 Image pass。主体不是普通球体云，而是一个沿 z 方向延伸的圆柱/管状密度场。`densityHQ` 把点转成极坐标，用高质量 fBM 生成云密度，再用到半径的距离限制在特定环带上。`mainImage` 中相机沿 z 方向前进，射线与多层圆柱壳相交，循环采样不同半径上的密度，累积 `dacc` 和一个近似光照项 `lacc`。

`drop` 是屏幕空间水滴/镜头扰动：它在 uv 上用随机小圆计算高度和高光，并把 uv 偏移一点，因此画面不是纯云，还带类似镜头上的液滴。后半段还有 arc 逻辑，在随机平面上生成短暂电弧或亮纹，让 jetstream 内部偶尔有发光裂纹。

## 重写简介

一个圆柱壳体积云隧道 shader。它把射线与多层圆柱截面相交，在每层采样 fBM 云密度并累积体积光，再叠加屏幕空间水滴扰动和随机电弧，形成向旋涡核心飞行的紫蓝色 jetstream。

## 可复用技巧

- 管状/喷流类体积效果可以在圆柱壳上采样密度，而不是在完整 3D 空间均匀步进。
- 多层半径采样能用较少步数给出厚云带的纵深。
- 屏幕空间 `drop` 可作为廉价镜头水滴或折射扰动层。
- 随机平面电弧适合给体积云增加瞬时能量感。

## 局限

- 视觉是风格化 jetstream，不是严格流体模拟。
- 云密度、光照和相机运动都集中在单个 mainImage，参数解耦度较低。
- 本地截图只是一帧，无法体现电弧和镜头水滴的时间变化。

