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

## 二次复查记录

3D Fire [340] 是 Xor 的“短代码 3D turbulence 火柱”样本。它没有噪声纹理、没有流体模拟、没有温度场，却用 50 步 raymarch、坐标扭转、多频 cosine turbulence 和距离倒数 glow 做出了立体火焰。教学时应放在 compact volumetric fire / code-golf turbulence。

主循环把像素转成射线采样点：`p = z * normalize(vec3(I+I,0)-iResolution.xyy)`，然后 `p.z += 5.+cos(t)` 把火柱推到视野前方。`p.xz *= mat2(cos(p.y*.5+vec4(...))) / max(p.y*.1+1.,.1)` 同时做两件事：高度越高旋转角越变，产生火焰扭动；再除以高度相关因子，让形体向上变窄/扩展，接近火舌形状。

内部 turbulence loop `for(d=2.; d<15.; d/= .6)` 实际上频率不断升高，因为除以 0.6 等于乘 1.67。每层把 `cos((p.yzx - vec3(t/.1,t,d))*d)/d` 加到 `p`，相当于用几组相位不同的 cosine 波替代传统噪声。短代码里这比 fBm 噪声函数更省字符，也更适合形成卷曲火焰。

距离步进使用 `d=.01+abs(length(p.xz)+p.y*.3-.5)/7.`，可理解为一个被扰动的空心锥/火焰壳距离。颜色累积 `O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d`，越靠近壳面越亮，`sin` 相位给出黄橙红层次，最后 `tanh(O/1e3)` 做 HDR 压缩。独特亮点是它展示了 2D turbulence 技法如何迁移到 3D 采样空间。

## 后续复查重点

- 教学书中与 Combustible Voronoi、Noise animation Lava/Flow 对照，区分 2D texture fire、3D raymarched fire、Voronoi smoke fire。
- 可补“cosine turbulence 替代噪声”的短代码技巧。
- 前端标签建议补 compact-3d-fire、cosine-turbulence、distance-glow-accumulation、tanh-tonemap。

## 质量审计记录

审计结论：这篇应归入 compact 3D volumetric fire / cosine turbulence code-golf。它不是物理火焰，也不使用噪声纹理；火柱感来自高度相关旋转、短码 cosine turbulence 和距离倒数 glow 累积。

教学手册中建议和 2D flow-noise 火焰对照：主循环 50 步，`p.xz` 随 `p.y` 扭转并按高度缩放，形成上升火舌轮廓；内部 `for(d=2.; d<15.; d/=.6)` 让频率持续升高，用 `cos((p.yzx-vec3(t/.1,t,d))*d)/d` 代替 fBm 噪声；距离近似为扰动后的空心锥壳，颜色 `sin(z/3.+vec4(...))` 按深度变黄橙红，最后 `tanh(O/1e3)` 压亮度。它很适合讲“短码如何用波函数替代噪声函数”。

质量边界：源码未见明确许可证，来自 XorDev 的短码/教程链接。可学习结构与变量复用，不宜直接纳入可复用代码模板。
