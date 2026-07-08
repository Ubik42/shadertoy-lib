# Cloud raymarching

```yaml
id: WslGWl
name: Cloud raymarching
author: edo_m18
source_url: https://www.shadertoy.com/view/WslGWl
local_folder: assets/love-top-1000/000176-WslGWl-Cloud_raymarching
render_sample: artifacts/render-samples/WslGWl-Cloud_raymarching.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是紫蓝天空中的一团白色体积云，云体边缘柔软，内部有一些噪声层次。画面简洁，像教学用的 cloud raymarching sample，而不是完整天气系统。

## 代码理解

单 Image pass，源码注释明确是学习 cloud raymarching。`noise` 是经典 3D value noise，`fbm` 叠三层并用固定矩阵旋转采样方向。`scene(pos)` 返回云密度而不是普通 SDF：`0.1 - length(pos)*0.05 + fbm(pos*0.3)`，大于 0 表示进入云体。

`mainImage` 设置围绕目标的相机，沿 ray 固定采样 `sampleCount=64` 次，步长 `zMax/sampleCount`。每步取 density，如果大于 0，就用 `tmp = density/sampleCount` 更新 transmittance `T *= 1 - tmp*absorption`，并把 `opacity * tmp * T` 作为白色云贡献累积。`USE_LIGHT` 宏打开时会沿太阳方向再做 `sampleLightCount=6` 次 light marching，计算光路 transmittance；默认截图中关闭了直接 light scattering，只显示 ambient cloud。

## 重写简介

一个教学型体积云 marcher。它用 FBM 密度函数定义球状云团，沿视线固定步长积分密度和透射率，必要时再沿太阳方向做短距离 light marching，展示云体渲染中 density、absorption、transmittance 和 opacity 的基本关系。

## 可复用技巧

- 初学体积云时，把 `scene` 明确写成密度函数，不要和 SDF distance 混淆。
- 固定步长 raymarch 更容易解释体积积分，适合作为教学版本。
- 光照 marching 可用宏开关独立打开，先验证 density/alpha 再加光。
- 透射率低于阈值时 early out 是体积渲染的重要优化。

## 局限

- 云只有一个球状密度团，没有高度剖面、天气图、风场和多重散射。
- 默认 `USE_LIGHT=0`，截图没有真实太阳透射阴影。
- 固定步长容易在厚云和近景出现采样带状，需要 jitter 或自适应步长改进。

## 二次复查记录

这条应放进“体积渲染入门：密度、吸收和透射率”章节。它最适合作为体积云第一课，因为 `scene(pos)` 明确返回 density：`0.1 - length(pos)*0.05 + fbm(pos*0.3)`，大于 0 才参与积分。这里没有 SDF surface，也没有 sphere tracing，学习时必须把“距离场推进”和“体积固定步长积分”分开。

主循环结构可以直接作为教材伪代码。64 个视线 sample 按固定 `zstep` 前进，命中密度后计算 `tmp = density/sampleCount`，用 `T *= 1.0 - tmp*absorption` 更新透射率，再把 `opacity * tmp * T` 作为白色云贡献累积。`T` 小到阈值后 early out，是体积渲染最直观的性能优化。

`USE_LIGHT` 宏打开后会沿太阳方向再采 6 次 `scene(lp)`，得到光路透射率 `Tl`，再把 `T*Tl` 乘进光色。默认关掉光照反而更利于教学：先只看密度和 alpha 积分是否正确，再单独开启 light marching 观察云内阴影。

## 后续复查重点

- 标签建议：体积云入门、density field、固定步长积分、transmittance、absorption、light marching。
- 手册中应把它和 Perlin-Worley shape texture 放在相邻小节：一个讲密度资产，一个讲体积积分。
- 需要补图说明 `ray sample` 与 `light sample` 是两条不同积分路径。
