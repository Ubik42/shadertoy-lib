# Chill Smoke Orb

```yaml
id: tflBDM
name: Chill Smoke Orb
author: diatribes
source_url: https://www.shadertoy.com/view/tflBDM
local_folder: assets/love-top-1000/000193-tflBDM-Chill_Smoke_Orb
render_sample: artifacts/render-samples/tflBDM-Chill_Smoke_Orb.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

本地截图是一团白灰色烟雾球，左侧亮度更高，向右扩散出细碎卷曲的烟丝。背景接近深灰，没有明确实体轮廓，主体靠体积密度和亮度衰减形成“orb”的中心感。

画面不是常规流体模拟，而是短代码体积 march 的烟雾视觉：层层噪声让边缘呈现云状破碎，旋转扰动让烟雾带有螺旋流向。

## 代码理解

单 Image pass，代码只有 56 行。核心函数 `orb(vec3 p)` 给出一个球状基底，`mainImage` 中用 128 步前向 march 积累亮度。每一步把 `p = vec3(u*d, d+t)` 视作沿视线推进的位置，然后在内部噪声循环里反复旋转 `p.xy` 并按倍频累加扰动。

代码没有外部纹理，也没有真正的 buffer feedback。自动报告把它归到 temporal feedback，实际更像“时间作为 z 偏移和旋转相位”的单帧动画：`iTime` 推动采样坐标和旋转角，烟的连续性来自程序噪声场随时间平移。

## 重写简介

一个短小的单 pass 体积烟雾球。它用球状密度场约束主体，再在 raymarch 步内叠加多倍频旋转噪声，最终靠灰度累积和距离衰减形成柔软发光的烟雾 orb。

## 可复用技巧

- 用球形距离/密度作为体积效果的主体边界。
- 在 march 内部做倍频旋转噪声，可以用很少代码制造烟雾卷曲。
- 对短 shader，注释里的变量意图比函数拆分更重要，后续重写应保留 `orb + march + noise warp` 三段结构。
- 灰度烟雾适合作为调色模板：先把密度结构做稳，再单独替换色阶和背景。

## 局限

- 没有物理流体状态，无法表达守恒、涡量或碰撞。
- 128 步 march 对移动端偏贵，短代码牺牲了可调参数和提前退出控制。
- 视觉主要靠屏幕中心构图，换镜头时需要重新平衡密度和曝光。

## 二次复查记录

这篇适合放在“短代码体积烟 / 程序密度场”的章节。它没有 buffer feedback，也没有真正流体网格，但用 56 行左右把运动光源、体积步进、镜像平面、旋转扰动和多倍频噪声压在一起，很适合说明短 shader 如何用表达式密度取代工程化结构。

`orb(p)` 给出一个随时间移动的球形距离，位置由多层 `sin/cos` 控制，z 方向还跟随 `T` 推进。主循环里 `p = vec3(u*d,d+t)` 相当于把屏幕坐标和当前 march 距离组合成采样点；`e = orb(p)-.1` 给出发光球中心附近的距离约束。

烟雾密度来自 `s`。代码先把 `p.xy` 按时间和 `p.z` 旋转，再用 `s = 4. - abs(p.y)` 形成上下镜像的空间约束；内部倍频循环从 `a=.8` 到 32，不断对 `p` 加余弦扰动，并用 `sin(.1*t+p*a)` 的 dot 值削减 `s`。这不是物理噪声函数，但能生成卷曲、破碎、层层漂移的烟丝。

累积方式是 `o += 1./(s+e*3.)`。也就是说距离烟雾密度高处和 orb 光源近处都会增加亮度；最终用 `tanh(o/1e1)` 做压缩，避免过曝。这里没有法线、阴影或真实散射，画面成立靠的是密度积分和 tonemap。

手册中可把它与 `Submerge` 或真实体积云区分：它是单 pass 程序密度场，适合快速生成氛围和 VJ 式视觉；如果需要可控流体运动、碰撞或保存状态，就要看 multi-buffer simulation 类条目。

## 后续复查重点

- 与其它“短代码体积”条目统一 `density field` 和 `not feedback` 标注。
- 可做一页“短代码中的 for 逗号表达式如何读”的源码阅读提示。
- 前端源码重点跳到 `orb()` 和主循环的密度累积行。

## 质量审计记录

审计结论：这篇应归入 compact volumetric density field / procedural smoke orb / comma-expression shader reading。它不是 temporal feedback，也不是流体模拟，而是单 pass 内 128 步密度积分。

教学手册中建议把短代码拆开还原：`orb(p)` 给出随时间移动的球状发光中心；主循环用 `p = vec3(u*d,d+t)` 沿视线推进采样点，`e = orb(p)-.1` 约束球心附近亮度；`p.xy *= mat2(cos(.1*t+p.z/8.+...))` 按时间和深度扭转采样空间；内部倍频循环从 `a=.8` 到 32，用余弦扰动和 `sin(.1*t+p*a)` 削减 `s`，形成卷曲烟丝。亮度用 `o += 1./(s+e*3.)` 累积，最后 `tanh(o/1e1)` 压缩。

质量边界：源码未见明确许可证。128 步 march 对移动端不轻，且没有体积阴影、散射、状态保存或碰撞；学习书中应把它作为“短代码如何读懂体积密度”的练习，和真实 fluid/volume pipeline 分开。
