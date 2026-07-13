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

## 简介

一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度相关旋转、向上扩展和多频 cosine turbulence，再按距离倒数累积暖色 glow，生成一束卷曲的金色火柱。

## 视觉理解

截图是黑暗背景中一束明亮金黄色火焰，底部橙红，向上卷曲成细长火舌，周围有柔和烟雾和光晕。画面很像真正 3D 空间里的小火柱，而不是平面火焰纹理。

## 代码理解与教学拆解

### 当前代码阅读

这是 Xor 的短代码 3D turbulence fire。主循环 raymarch 50 次，每次根据当前深度 `z` 得到采样点 `p`，先让 `p.xz` 随 `p.y` 旋转并按高度向上扩展。随后内部 turbulence loop 从频率 `d=2` 到 15，不断加上 `cos((p.yzx - vec3(t/.1,t,d))*d)/d`，用多频波扰动采样点。

距离/密度最终用于 `O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d` 的发光累积。颜色随深度相位变化，形成黄、橙、红的火焰层次。短短几十行里同时完成了射线步进、3D 扭曲湍流、上升扩展和 glow 累积。

### 教学拆解建议

- 教学书中与 Combustible Voronoi、Noise animation Lava/Flow 对照，区分 2D texture fire、3D raymarched fire、Voronoi smoke fire。
- 可补“cosine turbulence 替代噪声”的短代码技巧。
- 前端标签建议补 compact-3d-fire、cosine-turbulence、distance-glow-accumulation、tanh-tonemap。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM。难度 3，定位：案例样本。

学习说明：

一个 340 字符级 3D 火焰 raymarch。它在射线采样点上做高度相关旋转、向上扩展和多频 cosine turbulence，再按距离倒数累积暖色 glow，生成一束卷曲的金色火柱。

学习要点：
- 高度相关的 `xz` 旋转能让火焰自然扭转，并帮助形成向上卷曲的火舌轮廓。
- 多频 cosine turbulence 是短代码里替代噪声纹理的有效办法，频率递增时能快速制造 3D 湍流感。
- 按距离倒数累积发光适合短小火焰和能量柱。
- 与 2D flow noise 火焰对照时，它展示了同类视觉如何迁移到 3D raymarch。
- `tanh` 压缩让距离倒数累积的高亮保持金黄火焰质感，而不是直接爆白。

练习方向：
- 先写 50 步固定上限的 raymarch，把像素坐标转成相机射线采样点，并只画一个相机前方的空心锥/火焰壳距离场。这个阶段不要加入 turbulence，只用灰度显示“壳越近越亮”，确认火焰的基础体积来自 3D 空间中的采样，而不是 2D 贴图滚动。
- 对采样点做高度相关 `xz` 旋转和高度缩放，单独输出扰动前后的横截面。高度越高，火焰越窄、越扭转、越向上拉伸；如果把高度项关掉，画面会退化成普通球形雾团或柱状光雾。这个对照能解释短代码为什么只用少量变换就有“火舌向上卷”的方向感。
- 加多频 cosine turbulence，从 1 层、3 层到完整频率递增循环逐步比较。它没有采样噪声纹理，而是用不同频率的 `cos` 波叠加出伪湍流；频率升高后，高层火焰边缘会出现卷曲和撕裂感。练习时可以把每层 turbulence 单独可视化，观察哪些频段负责大形，哪些负责细碎火花。
- 用扰动后的壳距离同时控制步长和亮度分母，记录距离过小、步长过大、采样数不足时会出现的爆亮、断层和闪烁。这个 shader 的发光感来自距离倒数累积，因此数值非常敏感；调试时要给亮度分母加下限，并观察固定步数下近距离区域如何更容易过曝。
- 最后按深度相位给出黄、橙、红暖色层次，并用 `tanh` 做高光压缩。把它和 2D flow-noise 火焰放在一起对照：2D 火焰主要靠屏幕纹理流动制造形状，3D 版本则能在相机移动和截面变化中保留体积感。复用时应把它标为 compact volumetric fire / code-golf 思路，而不是物理燃烧模拟。
- 增加短码展开面板。把原式拆成 ray setup、height twist/scale、cosine turbulence、shell distance、glow accumulation、tanh tonemap 六段，避免直接读压缩变量。
- 做高度截面调试。显示不同 `p.y` 高度下的 xz 横截面、旋转角、缩放因子和壳距离，说明火焰向上变窄和卷曲的来源。
- 建 cosine turbulence 频谱剥离。每个频段单独输出位移向量和最终火焰差分，区分低频大火舌与高频边缘撕裂。
- 做数值稳定性视图。显示距离分母、每步亮度贡献、累计 HDR 值和 tonemap 后值，标记爆亮、断层、采样不足的危险区域。
- 前端展示建议：提供 code expansion、height cross-section、frequency toggles、distance/glow heatmap、2D-vs-3D fire compare 和“视觉近似非燃烧模拟”提示。

## 其他信息

### 可复用技巧

- 高度相关的 `xz` 旋转能让火焰自然扭转。
- 多频 cosine turbulence 是短代码里替代噪声纹理的有效办法。
- 按距离倒数累积发光适合短小火焰和能量柱。
- 与 2D flow noise 火焰对照时，它展示了同类视觉如何迁移到 3D raymarch。

### 局限

- 源码中未看到明确许可声明。
- 短代码重可读性较低，不适合作为工程模板直接复用。
- 没有物理燃烧、温度或烟雾模拟，重点是视觉近似。

### 二次复查记录

3D Fire [340] 是 Xor 的“短代码 3D turbulence 火柱”样本。它没有噪声纹理、没有流体模拟、没有温度场，却用 50 步 raymarch、坐标扭转、多频 cosine turbulence 和距离倒数 glow 做出了立体火焰。教学时应放在 compact volumetric fire / code-golf turbulence。

主循环把像素转成射线采样点：`p = z * normalize(vec3(I+I,0)-iResolution.xyy)`，然后 `p.z += 5.+cos(t)` 把火柱推到视野前方。`p.xz *= mat2(cos(p.y*.5+vec4(...))) / max(p.y*.1+1.,.1)` 同时做两件事：高度越高旋转角越变，产生火焰扭动；再除以高度相关因子，让形体向上变窄/扩展，接近火舌形状。

内部 turbulence loop `for(d=2.; d<15.; d/= .6)` 实际上频率不断升高，因为除以 0.6 等于乘 1.67。每层把 `cos((p.yzx - vec3(t/.1,t,d))*d)/d` 加到 `p`，相当于用几组相位不同的 cosine 波替代传统噪声。短代码里这比 fBm 噪声函数更省字符，也更适合形成卷曲火焰。

距离步进使用 `d=.01+abs(length(p.xz)+p.y*.3-.5)/7.`，可理解为一个被扰动的空心锥/火焰壳距离。颜色累积 `O += (sin(z/3.+vec4(7,2,3,0))+1.1)/d`，越靠近壳面越亮，`sin` 相位给出黄橙红层次，最后 `tanh(O/1e3)` 做 HDR 压缩。独特亮点是它展示了 2D turbulence 技法如何迁移到 3D 采样空间。

### 质量审计记录

审计结论：这篇应归入 compact 3D volumetric fire / cosine turbulence code-golf。它不是物理火焰，也不使用噪声纹理；火柱感来自高度相关旋转、短码 cosine turbulence 和距离倒数 glow 累积。

教学手册中建议和 2D flow-noise 火焰对照：主循环 50 步，`p.xz` 随 `p.y` 扭转并按高度缩放，形成上升火舌轮廓；内部 `for(d=2.; d<15.; d/=.6)` 让频率持续升高，用 `cos((p.yzx-vec3(t/.1,t,d))*d)/d` 代替 fBm 噪声；距离近似为扰动后的空心锥壳，颜色 `sin(z/3.+vec4(...))` 按深度变黄橙红，最后 `tanh(O/1e3)` 压亮度。它很适合讲“短码如何用波函数替代噪声函数”。

质量边界：源码未见明确许可证，来自 XorDev 的短码/教程链接。可学习结构与变量复用，不宜直接纳入可复用代码模板。
