# Neptune Racing

```yaml
id: XtX3Rr
name: Neptune Racing
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/XtX3Rr
local_folder: assets/love-top-1000/000218-XtX3Rr-Neptune_Racing
render_sample: artifacts/render-samples/XtX3Rr-Neptune_Racing.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是低空高速掠过的冰蓝外星山地，远处有巨大行星和星空，天空带紫蓝渐变和云雾。画面有电影式 DOF 和运动感，属于“程序地形飞行”而不是静态风景。

## 代码理解

Image pass 的核心是带 stack 的 sphere tracing。`Terrain` 从多张纹理取高度，`Map` 把地形高度和 turbulence 组合成距离。`Scene` 沿 ray 前进时不只记录第一个命中，而是用 `ScoopRadius(t)` 计算采样半径，把足够贡献的 8 个地形片段 alpha 和距离压入 `aStack/dStack`。后面再遍历两个 stack，按距离恢复位置、估算法线、采样 `Albedo`，并用 `DoLighting` 合成雾化后的地表。

天空由 `GetSky`、星点纹理、`SphereIntersect` 月球和 `GetClouds` 组成。`CameraPath` 生成高速飞行曲线，相机高度贴着地形上方，roll 由前后路径夹角控制。Sound pass 复用 `CameraPath`，用路径速度和纹理噪声合成 rocket/引擎式音频，因此这不是单纯静帧 shader，而是带声音的飞行短片。

## 重写简介

一个带声音的外星地形竞速飞行 shader。它用纹理高度场和 turbulence 生成地表，通过 sphere tracing 的 8 层 alpha/distance stack 做抗锯齿和景深，再叠加行星、星空、云层、飞行相机和程序引擎音。

## 可复用技巧

- 远景地形可以用“sphere scoop stack”近似多层命中，兼顾抗锯齿、DOF 和透明过渡。
- 相机路径、画面和声音共享同一速度变量，会让视听同步更自然。
- 地形飞行要把 camera height 绑定到 `Terrain(cameraPos.xz)`，否则容易穿地或失去速度感。

## 局限

- 依赖多张纹理；Sound pass 可由 Web 查看器生成，但这份深读没有做完整听感验证。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
