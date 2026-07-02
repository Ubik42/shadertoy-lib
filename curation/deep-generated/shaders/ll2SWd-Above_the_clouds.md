# Above the clouds

```yaml
id: ll2SWd
name: Above the clouds
author: Duke
source_url: https://www.shadertoy.com/view/ll2SWd
local_folder: assets/love-top-1000/000170-ll2SWd-Above_the_clouds
render_sample: artifacts/render-samples/ll2SWd-Above_the_clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高空云海，近处是柔软的浅色体积云，背景天空带一点暖色日光。它不是地形高度场，而是沿视线进入云密度场后的 front-to-back 积分结果。

## 代码理解

单 Image pass，噪声纹理作为 IQ 风格 noise 的查表来源。`Clouds` 把 `p.y+4.5` 作为基础高度，再叠加 `SpiralNoiseC(p.zxy*0.123+100)*3` 和 `SpiralNoise3D(p)` 形成大尺度云体。`map` 对坐标做固定旋转和随时间的水平旋转，然后返回云密度场加高频 `fpn`。

主循环从 `ro=(0,0,-11)` 向前 raymarch 64 步。若 `d<0.4`，用 `ld=0.1-d` 算局部密度；开启 `IQLIGHT` 时会采样 `pos+0.3*sundir` 做简化透光/自阴影。颜色用 IQ 云色混合白/灰，随距离用 `exp(-0.0004*t*t)` 混到背景天色，再按 alpha front-to-back 累积。`DITHERING` 在步长里加入随机扰动，减少 banding 并让云边更毛。

## 重写简介

一个经典体积云海 shader。它用 spiral noise 和纹理噪声构造三维云密度，沿相机射线做短步 raymarch，并用单次太阳方向采样模拟云内透光。

## 可复用技巧

- `d<阈值` 后再积累密度，比全程固定步长积分更便宜。
- 用 `pos+sundir*小距离` 的密度差可以得到低成本云自阴影。
- 步长 dither 能同时降低条带和增加云边颗粒感。
- 云色先按局部密度上色，再按距离混回天空，能保持远处云层空气感。

## 局限

- 体积 lighting 只有一次近邻采样，不是多重散射。
- 若关闭 `IQLIGHT` 性能更好，但云层立体感会下降。
- `map` 的相机/鼠标控制很手调，换构图需要重调旋转和高度范围。
