# Isoline triangle

```yaml
id: Xt3yDS
name: Isoline triangle
author: tdhooper
source_url: https://www.shadertoy.com/view/Xt3yDS
local_folder: assets/love-top-1000/000207-Xt3yDS-Isoline_triangle
render_sample: artifacts/render-samples/Xt3yDS-Isoline_triangle.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白等高线图案：白底黑线像地形等高线一样流过画面，中间有一个黑色三角形，三角形周围的线条被压缩、变密，形成像纹身/版画的视觉效果。

## 代码理解

源码核心是用 `fwidth` 画抗锯齿 isoline。`tetraNoise` 是 simplex-ish 三维噪声；为了让噪声重复移动而不出现硬接缝，`smoothRepeatStart/End` 对同一轴采两组错相位坐标，再用正弦权重混合。多层不同尺度/方向的噪声相乘后，再和线性梯度混合，使等高线有统一流向。

线条生成流程很清楚：`spacing=1/50` 将连续噪声取模分成等值带，随后把 sawtooth 变成 triangle wave，再除以 `fwidth(noise/spacing)` 得到屏幕空间宽度稳定的线。`sTri` 给出一个尖角三角形距离，`smoothstep` 把三角形周围的线宽从粗到细过渡，形成三角形剪影附近的挤压感。

## 重写简介

一个 fwidth 等值线三角图案 shader。它用可平滑重复的 simplex-ish 噪声生成连续标量场，再用取模、triangle wave 和 `fwidth` 转成均匀黑色等高线，最后用三角形距离场调节线宽，制造线条绕过黑色三角的版画效果。

## 可复用技巧

- 画等值线时应对连续标量场使用 `fwidth`，不要对已经离散的线条再求导。
- 两个错相位重复采样混合，可以隐藏平铺噪声接缝。
- SDF 形状不一定直接上色，也可以控制线宽/密度来影响周围场。

## 局限

- 只输出黑白图案，没有材质和空间光照。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。
