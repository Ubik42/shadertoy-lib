# 3D Fire [340]

```yaml
id: 3XXSWS
name: 3D Fire [340]
author: Xor
source_url: https://www.shadertoy.com/view/3XXSWS
local_folder: assets/love-top-1000/000224-3XXSWS-3D_Fire_340_
render_sample: artifacts/render-samples/3XXSWS-3D_Fire_340_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑暗背景中一束明亮金黄色火焰，底部橙红，向上卷曲成细长火舌，周围有柔和烟雾和光晕。画面很像真正 3D 空间里的小火柱，而不是平面火焰纹理。

## 代码理解

这是 Xor 的短代码 3D turbulence fire。主循环 raymarch 50 次，每次根据当前深度 `z` 得到采样点 `p`，先让 `p.xz` 随 `p.y` 旋转并按高度向上扩展。随后内部 turbulence loop 从频率 `d=2` 到 15，不断加上 `cos((p.yzx - vec3(t/.1,t,d))*d)/d`，用多频波扰动采样点。

距离/密度最终用于 `O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d` 的发光累积。颜色随深度相位变化，形成黄、橙、红的火焰层次。短短几十行里同时完成了射线步进、3D 扭曲湍流、上升扩展和 glow 累积。

## 重写简介

一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度相关旋转、向上扩展和多频 cosine turbulence，再按距离倒数累积暖色 glow，生成一束卷曲的金色火柱。

## 可复用技巧

- 高度相关的 `xz` 旋转能让火焰自然扭转。
- 多频 cosine turbulence 是短代码里替代噪声纹理的有效办法。
- 按距离倒数累积发光适合短小火焰和能量柱。
- 与 2D flow noise 火焰对照时，它展示了同类视觉如何迁移到 3D raymarch。

## 局限

- 源码中未看到明确许可声明。
- 短代码重可读性较低，不适合作为工程模板直接复用。
- 没有物理燃烧、温度或烟雾模拟，重点是视觉近似。
