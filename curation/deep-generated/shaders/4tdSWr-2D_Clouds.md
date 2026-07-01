# 2D Clouds

```yaml
id: 4tdSWr
name: 2D Clouds
author: drift
source_url: https://www.shadertoy.com/view/4tdSWr
local_folder: assets/love-top-1000/000721-4tdSWr-2D_Clouds
render_sample: artifacts/render-samples/4tdSWr-2D_Clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图可信。画面是从地面仰望天空的 2D 云层：蓝天底色上铺着大块白色云团，云边缘有细碎絮状过渡，中间有较暗的灰蓝阴影，整体像一张动态天空贴片而不是可穿行的体积云。

它没有相机、地平线、太阳盘或体积积分；所有层次都压在屏幕平面上，所以更适合作为背景/天空 dome 的云纹理基础。

## 代码理解

单 Image pass，无外部输入。核心由 `hash`、simplex 风格 `noise` 和 7 层 `fbm` 组成。`mainImage` 中先算一个低频 `q` 作为大尺度位移，再分三组噪声：

- ridged noise `r` 用 `abs(noise)` 生成云边卷曲和硬一点的云体轮廓。
- 普通 noise `f` 生成云团覆盖形状，并和 `r` 相乘增强云内部层次。
- `c` / `c1` 是更高频的颜色噪声，用来让云体不是纯白。

最后用 `cloudcover + cloudalpha*f*r` 作为遮罩，在蓝天渐变和带暖色的云色之间混合。时间只是在 uv 上做缓慢平移，因此运动感来自噪声场漂移，而不是真实流体。

## 重写简介

一个轻量 2D 程序云 shader。它用多层 simplex/fbm 噪声叠出云团遮罩，再用 ridged noise 和高频颜色噪声塑造蓬松边缘、灰白体积感和缓慢漂移。适合学习纯屏幕空间云贴图、噪声分层和天空背景，不适合表达穿云、投影、真实体积散射或 3D 相机运动。

## 可复用技巧

- 用低频 fbm 扰动 uv，可以让云的整体形状更自然。
- `abs(noise)` 的 ridged 结果很适合做云边、山脊、烟雾卷曲。
- 云色可以用二次噪声调制，避免白色遮罩直接盖在天空上。
- 少量常量参数就能控制云量、亮度、覆盖率和漂移速度。

## 局限

- 本质是 2D 贴片，没有视差和体积深度。
- 没有光源方向、阴影投射或天气系统。
- 云层样式高度依赖固定调参，换比例时需要重新平衡噪声尺度。
