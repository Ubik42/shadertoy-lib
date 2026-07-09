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

## 二次复查记录

这条应放入“标量场可视化 / fwidth 线条”的基础章节。它的核心不是三角形本身，而是把连续噪声标量场转换成稳定等值线。源码先用 `tetraNoise` 生成 0 到 1 的连续噪声，再通过 `mod(noise, spacing)` 分层，通过 sawtooth 到 triangle wave 的转换得到每条等值线的中心强度。

`fwidth(noise / spacing)` 是必须强调的关键。线宽应当根据连续标量场在一个像素内的变化量计算；如果对已经 `mod` 之后的离散线条求导，会产生 stepping artifact。这里先保留连续 `noise`，再用它的屏幕导数缩放 `lines`，所以缩放和移动时线条仍相对稳定。

三角形 SDF 的用途也不是直接“画三角”，而是控制线宽权重。`sTri` 给出尖角三角形距离，`smoothstep` 在三角形边界附近把等值线从粗线过渡到细线，造成版画式挤压。教学上它适合连接到地形等高线、科学可视化、手绘 hatching 和图案遮罩。

## 后续复查重点

- 标签建议：等值线、标量场、fwidth 抗锯齿、可平滑重复噪声、SDF 控制线宽、黑白图案。
- 教学中应单独解释为什么对连续场求导，而不是对最终线条求导。
- 可扩展练习：把三角形换成文字或任意 SDF，让线条围绕形状发生密度变化。

## 质量审计记录

审计结论：这篇应归入 scalar-field isoline rendering / fwidth line antialiasing / SDF-controlled line density。它不是普通黑白图案，而是把连续噪声场稳定转换成等值线的教学案例。

教学手册中建议按生成管线讲：`tetraNoise` 构建连续标量场，`smoothRepeatStart/End` 用两组错相位采样混合隐藏重复接缝，再与线性梯度混合给等值线统一流向。`spacing=1/50` 后用 `mod(noise, spacing)` 切成等值带，再把 sawtooth 转成 triangle wave；关键是 `lines /= fwidth(noise / spacing)`，对连续 `noise` 求屏幕导数来保持线宽，而不是对离散后的 `lines` 求导。`sTri` 的距离只用来调 `weight`，让三角附近线条变细/挤压。

质量边界：源码未见明确许可证。学习书中应把它归入标量场可视化、hatching/等高线和 fwidth 抗锯齿，不应按三角形 SDF 或普通噪声纹理归类。
