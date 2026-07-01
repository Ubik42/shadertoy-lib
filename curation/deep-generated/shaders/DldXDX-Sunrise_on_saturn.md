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
