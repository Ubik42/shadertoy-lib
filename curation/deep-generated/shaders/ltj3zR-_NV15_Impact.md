# [NV15] Impact

```yaml
id: ltj3zR
name: "[NV15] Impact"
author: cabbibo
source_url: https://www.shadertoy.com/view/ltj3zR
local_folder: assets/love-top-1000/000196-ltj3zR-_NV15_Impact
render_sample: artifacts/render-samples/ltj3zR-_NV15_Impact.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑暗太空中的一颗行星/小天体，外圈有强烈橙色日冕或撞击辉光，背景是深蓝紫色星云。画面像一个行星接近、撞击或爆发的音乐短片中的一帧。底部显示它包含 image 和 sound pass。

## 代码理解

这是一个音画同步 shader。Image pass 的主场景是一个带噪声位移的大行星和一个小行星/撞击体。`sdPlanet` 在 sphere SDF 上叠 triNoise 和 sin 扰动，`map` 把主行星和 `planet` 位置的小球做 union。`timeInLoop` 控制小行星绕行、接近和撞击；`doCamera` 按 loop 时间移动相机，接近撞击时额外 sweep 和 shake。

体积气氛由 `overlayFog` 沿射线做 20 步采样，接近行星表面时累积橙色 corona，接近小行星方向时叠 HSV 噪声雾。撞击前 `impactLU` 数组手写了 IMPACT 文字的像素坐标，`impact` 函数用小方块拼出标题并淡出到白色。Sound pass 自己合成音乐：chime、bass、chord、noise explosion 和 final tone 按同一 loop 时间淡入淡出。

## 重写简介

一个包含自生成音频的行星撞击短片。视觉上用 SDF 行星、小行星轨道、体积 corona、星云噪声和手写像素标题表现从宁静到撞击的过程；声音 pass 用合成 chime、bass、和弦与噪声爆炸同步构成完整的音画循环。

## 可复用技巧

- Shadertoy 的 sound pass 可以和 image pass 共用同一套 loop 时间参数，形成真正同步的短片。
- 手写小型文字 lookup 适合在 shader 内做标题，不需要字体纹理。
- 行星日冕可以用距离场外的体积采样，而不必建真实粒子。

## 局限

- 未见明确授权条款，且代码综合了多位作者帮助/片段，先作为个人理解和技术索引资料保留。
- 静态截图无法体现它的叙事时间线和声音设计。
