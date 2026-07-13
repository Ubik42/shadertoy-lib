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

## 简介

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

## 视觉理解

截图是蓝色科幻能量盾，中央是六边形蜂窝状空洞，周围有向外发散的蓝色光束。画面像从球面上投影出的 hex shield，结构清晰但代码极短。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入，主体是 284 字符左右的 code-golf 写法。循环 `i` 从 0 到 1，步长 `.01`，相当于 100 层累积。屏幕坐标 `p` 先按层级 `i` 缩放，再用 `sqrt(max(1-dot(p,p),0))` 近似球面深度 `z`，并用它对 `p` 做球面扭曲。

随后 `p.x = p.x/.9 + t`，`p.y += fract(ceil(p.x)*.5)+t*.2` 让行错位，`v=abs(fract(p)-.5)` 得到重复 cell 局部坐标。亮度分母 `abs(max(v.x*1.5+v, v+v).y-1.)+.1-i*.09` 是六边形边界距离的紧凑近似。每层把 `vec4(2,3,5,1)/2e3*z/d` 累加，最后 `tanh(O*O)` 做压缩和发光。

### 教学拆解建议

- 标签建议：code-golf、hex shield、球面 warp、多层累积、tanh tonemap、科幻护盾。
- 手册中应提供展开版伪代码，帮助读者从短表达式恢复结构。
- 可与正式 VFX shield 区分：本条是极短视觉技巧，不是可维护特效系统。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：火焰、极光、闪电、等离子与能量线、2D 形状函数、mask 与抗锯齿。难度 2，定位：案例样本。

学习说明：

一个极短的科幻 hex shield shader。它用球面坐标扭曲和错行 hex 距离场，在 100 层中累积蓝色亮度，再用 tanh tonemap 得到发散的能量盾光效。

学习要点：
- 这篇适合练习 code-golf VFX 反编译：把 284 字符拆回球面 warp、hex distance、layer accumulation 和 tonemap。
- 循环变量 `i` 同时代表伪深度、屏幕缩放和亮度衰减；100 层累积替代了真正体积 raymarch。
- `sqrt(max(1-dot(p,p),0))` 给 2D 图案增加伪球面深度，再通过坐标缩放把 hex 网格弯成护盾表面。
- `ceil(p.x)` 的错行偏移加 `abs(fract(p)-.5)` 构成紧凑 hex cell 局部坐标。
- `max(v.x*1.5+v, v+v).y` 是压缩后的六边形边界近似，适合短码但不适合直接当通用 hex SDF。
- `vec4(2,3,5,1)` 强化蓝色通道，`tanh(O*O)` 把多层高亮压成科幻能量盾 glow。

练习方向：
- 第一阶段写非压缩版。拆出 `sphereWarp(uv, layer)`、`hexDistance(p)`、`accumulateShieldGlow()` 和 `toneMap()`，用清晰变量替代复用变量，先恢复原视觉和变量语义。
- 第二阶段从平面 hex 开始。先只画平面 hex 网格和滚动方向，再加入 `sqrt(max(1-dot(p,p),0))` 球面 warp，对比护盾感如何从 2D 图案被弯曲出来。
- 第三阶段逐步增加层数。把循环层数设为 1、10、50、100，记录体积光、发散光束、过曝、噪声和成本的变化。说明这 100 层是伪深度累积，不是真实体积 raymarch。
- 第四阶段替换 hex 近似。用标准 hex SDF 替换短码近似，比较边缘形状、抗锯齿、可读性和 code size。学习短码技巧和工程可维护性的取舍。
- 第五阶段做工程版参数面板。暴露半径、hex 尺寸、滚动速度、层数、蓝色强度、边缘宽度和 tonemap，形成可调护盾小样。
- 第六阶段加入边缘遮罩和击中点扩展。先在球面 warp 后添加一个局部亮斑或冲击波，观察它如何与 hex 网格叠加。这个扩展能把短码能量盾连接到游戏 VFX，但要保持为自写工程版。
- 第七阶段做抗锯齿和分辨率测试。比较直接距离阈值、`fwidth` 边缘和后期 bloom 三种做法，记录 hex 线在不同分辨率下是否稳定。护盾类 UI/VFX 很容易因细线过密闪烁。
- 第八阶段写 VFX 边界。总结它是 code-golf VFX 反编译，不是可维护护盾系统；正式游戏护盾需要补碰撞、遮挡、交互、AA、材质层和授权过滤。知识库中保留方法拆解，不把短码当项目素材。

### 学习拆解与前端展示补充

- 增加 code-golf shield decompiler。把短表达式拆成 `sphereWarp`、`hexDistance`、`layerAccumulation`、`toneMap` 四个命名阶段，并与 284 字符原版并排。
- 做 spherical-hex warp panel。显示平面 hex、`sqrt(max(1-dot(p,p),0))` 伪球面深度、坐标缩放、护盾弯曲和中心/边缘的形变差异。
- 建 layer-count accumulation lab。用 1/10/50/100 层对比伪深度、发散光束、过曝、成本和 `i` 同时作为层级/缩放/衰减的复用关系。
- 做 engineering-vfx rewrite。用标准 hex SDF、`fwidth` AA、可调颜色/半径/滚动速度/冲击点扩展重写一版可维护护盾参数面板。
- 前端展示建议：提供 expanded pseudocode view、sphere-warp/hex-distance debug、layer count slider、tanh tonemap comparison、standard-hex replacement toggle、AA/resolution test、license-unknown badge 和“code-golf hex shield 非正式可维护护盾系统”提示。

## 其他信息

### 可复用技巧

- code-golf 光效常用多层累积替代显式体积 raymarch。
- `sqrt(1-dot(p,p))` 可快速给 2D 屏幕图案加球面感。
- 六边形网格可以通过 staggered rows 加 `max` 距离近似压到很短。
- `tanh(col*col)` 是短代码里常见的高光压缩和饱和处理。

### 局限

- 可读性低，很多表达式同时承担坐标、距离和亮度功能。
- 没有独立的材质、相机和几何层，扩展到复杂盾牌交互需要重写。
- 字符数优化牺牲了抗锯齿和参数命名。

### 二次复查记录

这条应放进“code-golf 光效拆解：球面扭曲与 hex 能量盾”章节。它只有一个 100 层循环，但实际上模拟了沿深度累积的屏幕空间体积光。循环变量 `i` 既是层级深度，也是亮度分母中的衰减项，每层根据当前 `i` 缩放屏幕坐标后叠加一层 hex pattern。

球面感来自 `z = max(1. - dot(p,p), 0.)` 和 `sqrt(z)`，随后 `p /= .2 + sqrt(z)*.3` 把屏幕图案向球面中心扭曲。hex pattern 则由错行坐标实现：`p.x = p.x/.9 + t` 后用 `ceil(p.x)` 的奇偶偏移 `p.y`，再用 `abs(fract(p)-.5)` 得到 cell 局部坐标，`max(v.x*1.5+v, v+v).y` 是压缩后的六边形边界近似。

最终 `vec4(2,3,5,1)/2e3*z/d` 把蓝色通道权重放大，`tanh(O*O)` 对高亮做软饱和。教学上应把它从不可读短代码还原成三步：球面 warp、hex distance、depth accumulation。它适合讲解 code-golf shader 的阅读方法。

### 质量审计记录

审计结论：这条应归入“code-golf VFX 反编译阅读”，不是正式护盾系统。它用 284 字符级别的短表达式完成球面 hex 能量盾，教学重点是如何从压缩代码恢复坐标、距离、累积和 tonemap 四层结构。

教学拆解建议写成展开伪代码。第一步 `p=(I+I-v)/v.y*i` 按循环深度缩放屏幕坐标；第二步 `sqrt(max(1-dot(p,p),0))` 得到伪球面深度并扭曲图案；第三步 `ceil(p.x)` 做错行 hex，`abs(fract(p)-.5)` 得到 cell 局部坐标；第四步用六边形边界近似作为亮度分母，把 100 层蓝色光累加后 `tanh(O*O)` 压缩。

学习书中要把它和可维护 VFX 分开。它非常适合展示短代码如何复用一个变量承担多重语义，但不适合直接扩展交互、碰撞、遮挡、材质参数或游戏内护盾逻辑。若要做工程版，应重写成命名函数：sphereWarp、hexDistance、layerAccumulation、toneMap。

质量边界：源码注释写有灵感来源链接，但没有明确许可证。知识库可记录算法拆解、视觉观察和来源链接，避免把它当作可直接发布的项目素材。
