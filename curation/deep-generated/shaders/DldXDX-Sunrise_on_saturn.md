# Sunrise on saturn

```yaml
id: DldXDX
name: Sunrise on saturn
author: mrange
source_url: https://www.shadertoy.com/view/DldXDX
local_folder: assets/love-top-1000/000207-DldXDX-Sunrise_on_saturn
render_sample: artifacts/render-samples/DldXDX-Sunrise_on_saturn.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是土星/环状行星边缘的日出。下方是几乎黑色的巨大行星弧面，左下角太阳刚露出边缘，金色行星环从左下向右上扫过，带有强烈的径向/雾状 blur。

## 代码理解

这是 Buffer A + Buffer B + Image。Buffer A 做基础空间几何：`raySphere2` 求行星球体相交，`rayPlane` 求环平面相交。`planet` 用球体厚度近似大气/折射，混合反射天空和穿过行星边缘的 refracted sky；`rings` 在倾斜平面上按半径用多组 sine 生成环纹，并用行星遮挡太阳方向来做环上的阴影。

Buffer B 是后期：先减一点偏色，用 ACES 近似 tone mapping，再用 `dblur` 做 30 次旋转采样的方向性 blur，制造太空中并不物理但很漂亮的“雾状环光”。Image pass 只对 Buffer B 做 sqrt/gamma。源码描述标注 CC0。

## 重写简介

一个 CC0 的环状行星日出 shader。它用球体相交、环平面相交和简单折射/反射模拟行星边缘与大气辉光，用多频 sine 生成土星环纹和阴影，再通过 ACES 与旋转方向 blur 做出金色科幻日出。

## 可复用技巧

- 行星环可以作为倾斜平面处理，半径函数负责环带纹理和宽度裁切。
- 行星遮挡太阳方向的 sphere intersection 能给环带提供简单可信的阴影。
- 真实太空没有雾状 blur，但艺术后期能显著提升科幻图像的冲击力。

## 局限

- Buffer B 使用了若干外部小函数，作者在注释中分别标明 WTFPL/MIT/Unknown 来源。
- 物理大气和环粒子都很简化，重点是画面构图和后期。

## 二次复查记录

这篇适合放在“行星构图 / 环带解析几何 + 后处理”的章节。它并不是完整天体物理模拟，而是用几个解析相交和强后处理搭出很有冲击力的科幻日出：黑色行星弧面、左下太阳边缘光、金色环带和方向性 blur。

Buffer A 负责几何。`planet()` 用 `raySphere2()` 求视线与行星大气球的入/出点，再根据厚度 `pi.y-pi.x` 近似折射强度和边缘辉光；同时用 `surfaceDim` 表示更小的实体表面，估算穿过大气后的 sky/refracted sky。这里的大气不是积分散射，而是厚度、Fresnel 和折射颜色的艺术近似。

`rings()` 把行星环当成一个倾斜平面。`rayPlane()` 求交后，半径 `r = length(pos-planetCenter)` 决定环带纹理；多组 `sin(.5*r)`、`sin(.2*r)`、`sin(.12*r)` 和低频 `sin(.033*r-2.)` 混合成条带。再用视线到太阳方向的 `raySphere2(pos,sunDir,planetDim)` 判断行星是否遮挡太阳，给环带产生阴影。这个方法简单但非常适合远景环状行星。

Buffer B 是画面成立的另一半。它先做 ACES 近似 tone mapping，再用 `dblur()` 做 30 次旋转方向采样，把高亮环带和日出边缘拉成金色雾状拖影。真实太空中这种 haze 不严格成立，但从视觉设计上强化了尺度和速度感。Image pass 再做 sqrt/gamma 输出。

手册中可把它和大气散射类条目区分：本篇重点不是物理 sky，而是构图和解析几何组合。可迁移技巧包括：行星球体厚度控制边缘辉光，环作为倾斜平面加径向条纹，球体遮挡产生环影，后处理方向 blur 增强图像冲击力。

## 质量审计记录

审计结论：这篇应归入 ringed planet analytic composition / atmospheric edge approximation / postprocess directional blur。它是一个 CC0 科幻构图 shader，核心是用球体、平面、径向环纹和后期 blur 组织画面，而不是天体物理或真实大气模拟。

教学手册中建议按 pass 讲：Buffer A 中 `raySphere2` 负责行星大气球与实体球厚度，`planet()` 用 `pi.y-pi.x`、Fresnel 和折射方向近似边缘辉光；`rings()` 把环带当成倾斜平面，用半径 `r` 的多频 sine 生成条纹，并用 `raySphere2(pos,sunDir,planetDim)` 判断行星遮挡太阳方向形成环影。Buffer B 再用 ACES 近似 tone mapping 和 30 次旋转采样 `dblur()` 把日出边缘与环带拉成金色拖影；Image pass 做 sqrt/gamma 输出。

质量边界：作品描述为 CC0，但源码中个别小函数分别标注 WTFPL、MIT 或 Unknown 来源。画面中的雾状空间 blur 是艺术后期，学习书中应把它和物理 sky/atmospheric scattering 分开，放在“解析几何构图 + 后期强化”的路径里。
