# Curling Smoke

```yaml
id: cl23Wt
name: Curling Smoke
author: leon
source_url: https://www.shadertoy.com/view/cl23Wt
local_folder: assets/love-top-1000/000162-cl23Wt-Curling_Smoke
render_sample: artifacts/render-samples/cl23Wt-Curling_Smoke.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是横向铺开的彩色烟雾流场，蓝色、赭色和浅色烟团互相卷曲。整体像油墨或云雾被持续拉伸，细节集中在流线交界和旋涡边缘。

## 代码理解

两 pass。Buffer A 是反馈流场，Image pass 负责把反馈结果做简单法线式 shading。

Buffer A 用 `gyroid(p)=dot(sin(p),cos(p.yzx))` 构造三维噪声，`noise` 以 6 到 8 个 octave 叠加绝对值 gyroid。随后对噪声做有限差分：`x = noise(pos+e.yxy)-noise(pos-e.yxy)`，`y = noise(pos+e.xyy)-noise(pos-e.xyy)`，组合成 `curl = vec2(x,-y)`，得到无散度感的卷曲速度场。

除了 curl，代码还叠加一个从中心向外/向内振荡的径向力 `-normalize(p)*sin(iTime*2.-length(p)*6.)`。当前像素从上一帧 `iChannel0` 的偏移位置采样，形成持续 advection。边缘像素和首帧负责注入新颜色，颜色来自 IQ palette 风格的余弦调色。

Image pass 从 Buffer A 采样颜色，再用蓝噪声纹理扰动采样半径，比较邻近红通道生成近似 normal。`dot(normal, normalize(vec3(0,1,1)))` 给烟雾加了一层方向性明暗，所以输出不是单纯显示 buffer，而是带有浅浮雕感的流体纹理。

## 重写简介

一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。

## 可复用技巧

- curl noise 可以由标量噪声的二维偏导组合得到，适合做不会快速塌缩的烟雾流线。
- 反馈 buffer 的边界持续注入颜色，可以让画面长期保持活性。
- 对流体标量场做邻域差分可快速得到假 normal，用很低成本增加体积感。

## 局限

- 这是视觉流场，不解 Navier-Stokes，也没有真实压力投影。
- 图案长期依赖 feedback，单帧截图只能代表当前累计状态。
