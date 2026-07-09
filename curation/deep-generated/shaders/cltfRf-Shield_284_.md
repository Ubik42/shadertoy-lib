# Shield [284]

```yaml
id: cltfRf
name: Shield [284]
author: Xor
source_url: https://www.shadertoy.com/view/cltfRf
local_folder: assets/love-top-1000/000172-cltfRf-Shield_284_
render_sample: artifacts/render-samples/cltfRf-Shield_284_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色科幻能量盾，中央是六边形蜂窝状空洞，周围有向外发散的蓝色光束。画面像从球面上投影出的 hex shield，结构清晰但代码极短。

## 代码理解

单 Image pass，无外部输入，主体是 284 字符左右的 code-golf 写法。循环 `i` 从 0 到 1，步长 `.01`，相当于 100 层累积。屏幕坐标 `p` 先按层级 `i` 缩放，再用 `sqrt(max(1-dot(p,p),0))` 近似球面深度 `z`，并用它对 `p` 做球面扭曲。

随后 `p.x = p.x/.9 + t`，`p.y += fract(ceil(p.x)*.5)+t*.2` 让行错位，`v=abs(fract(p)-.5)` 得到重复 cell 局部坐标。亮度分母 `abs(max(v.x*1.5+v, v+v).y-1.)+.1-i*.09` 是六边形边界距离的紧凑近似。每层把 `vec4(2,3,5,1)/2e3*z/d` 累加，最后 `tanh(O*O)` 做压缩和发光。

## 重写简介

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

## 可复用技巧

- code-golf 光效常用多层累积替代显式体积 raymarch。
- `sqrt(1-dot(p,p))` 可快速给 2D 屏幕图案加球面感。
- 六边形网格可以通过 staggered rows 加 `max` 距离近似压到很短。
- `tanh(col*col)` 是短代码里常见的高光压缩和饱和处理。

## 局限

- 可读性低，很多表达式同时承担坐标、距离和亮度功能。
- 没有独立的材质、相机和几何层，扩展到复杂盾牌交互需要重写。
- 字符数优化牺牲了抗锯齿和参数命名。

## 二次复查记录

这条应放进“code-golf 光效拆解：球面扭曲与 hex 能量盾”章节。它只有一个 100 层循环，但实际上模拟了沿深度累积的屏幕空间体积光。循环变量 `i` 既是层级深度，也是亮度分母中的衰减项，每层根据当前 `i` 缩放屏幕坐标后叠加一层 hex pattern。

球面感来自 `z = max(1. - dot(p,p), 0.)` 和 `sqrt(z)`，随后 `p /= .2 + sqrt(z)*.3` 把屏幕图案向球面中心扭曲。hex pattern 则由错行坐标实现：`p.x = p.x/.9 + t` 后用 `ceil(p.x)` 的奇偶偏移 `p.y`，再用 `abs(fract(p)-.5)` 得到 cell 局部坐标，`max(v.x*1.5+v, v+v).y` 是压缩后的六边形边界近似。

最终 `vec4(2,3,5,1)/2e3*z/d` 把蓝色通道权重放大，`tanh(O*O)` 对高亮做软饱和。教学上应把它从不可读短代码还原成三步：球面 warp、hex distance、depth accumulation。它适合讲解 code-golf shader 的阅读方法。

## 后续复查重点

- 标签建议：code-golf、hex shield、球面 warp、多层累积、tanh tonemap、科幻护盾。
- 手册中应提供展开版伪代码，帮助读者从短表达式恢复结构。
- 可与正式 VFX shield 区分：本条是极短视觉技巧，不是可维护特效系统。

## 质量审计记录

审计结论：这条应归入“code-golf VFX 反编译阅读”，不是正式护盾系统。它用 284 字符级别的短表达式完成球面 hex 能量盾，教学重点是如何从压缩代码恢复坐标、距离、累积和 tonemap 四层结构。

教学拆解建议写成展开伪代码。第一步 `p=(I+I-v)/v.y*i` 按循环深度缩放屏幕坐标；第二步 `sqrt(max(1-dot(p,p),0))` 得到伪球面深度并扭曲图案；第三步 `ceil(p.x)` 做错行 hex，`abs(fract(p)-.5)` 得到 cell 局部坐标；第四步用六边形边界近似作为亮度分母，把 100 层蓝色光累加后 `tanh(O*O)` 压缩。

学习书中要把它和可维护 VFX 分开。它非常适合展示短代码如何复用一个变量承担多重语义，但不适合直接扩展交互、碰撞、遮挡、材质参数或游戏内护盾逻辑。若要做工程版，应重写成命名函数：sphereWarp、hexDistance、layerAccumulation、toneMap。

质量边界：源码注释写有灵感来源链接，但没有明确许可证。知识库可记录算法拆解、视觉观察和来源链接，避免把它当作可直接发布的项目素材。
