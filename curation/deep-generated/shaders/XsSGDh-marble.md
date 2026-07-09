# marble

```yaml
id: XsSGDh
name: marble
author: mmalex
source_url: https://www.shadertoy.com/view/XsSGDh
local_folder: assets/love-top-1000/000188-XsSGDh-marble
render_sample: artifacts/render-samples/XsSGDh-marble.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是浅色背景中的半透明玻璃弹珠，球体内部有棕橙色羽毛状/螺旋状纹理，外壳有柔和折射、阴影和环境反射。背景墙上还有淡灰色的波纹纹理，强化了透镜折射感。

这是一个 improvised glass marble：重点是透明球体内部 warp 纹理，而不是石材 marble 材质。

## 代码理解

单 Image pass，输入一张纹理和两个 cubemap。`map` 给出球体/边界距离，`trace` 处理进入/离开玻璃、反射折射和内部采样，`warp` 生成球内的扭曲花纹。`nor` 用差分估计法线，`noise` 与纹理采样给内部纹路增加细节。

代码在玻璃内部按步进采样纹理和 warp 坐标，同时用 cubemap 给反射/折射提供环境色。最后加入少量 hash 噪声，模拟采样颗粒。

## 重写简介

一个玻璃弹珠 raymarch shader。它用球体距离场定义透明外壳，通过折射进入球内，在内部使用 warp 噪声和纹理采样生成棕橙色羽状花纹，再用 cubemap 反射折射完成玻璃质感。

## 可复用技巧

- 透明材质要同时处理外壳命中、内部步进、反射和折射。
- 内部程序纹理可以用 warp 坐标控制，避免只贴在表面。
- 背景图案越明确，玻璃折射效果越容易被看出来。
- cubemap 环境能以较低成本提升透明物体可信度。

## 局限

- 依赖外部纹理/cubemap，换资源会显著改变视觉。
- 折射和内部散射是近似实现，不是物理准确 glass renderer。
- 本地截图已经可用，但单帧难以判断动态旋转时的内部结构连续性。

## 二次复查记录

这条应归入“透明介质与内部体积花纹”章节。它不是表面贴一张 marble 纹理，而是先用解析二次方程求射线与单位球的入射点，然后在 `trace` 中通过 `inside` 符号来回切换外部和玻璃内部。每次碰到球面时计算法线、Fresnel 反射、cubemap 环境贡献，并用 `refract` 更新折射方向。

内部花纹来自固定小步长体积采样。进入球内后，步长被限制到 `glassstep`，`warp(p)` 把位置旋成类似圆柱羽毛的局部坐标，再采样纹理并用指数衰减更新 `col.w` 这个透射率。这里的 `col.w` 可理解为还没被吸收的光量，花纹颜色和玻璃底色都通过 `1-exp(-density*step)` 一类方式逐步累积。

边缘处理也有学习价值。球体判别式 `q` 同时用于初始命中和 silhouette 抗锯齿，末尾背景条纹和 cubemap 反射让折射变形更容易被看出来。教学中应把它拆成透明外壳事件、内部吸收/散射步进、环境反射折射和背景参照四层，而不是简单归为“玻璃材质”。

## 后续复查重点

- 标签建议：透明球体、折射、Fresnel、内部体积纹理、指数吸收、cubemap 环境、silhouette AA。
- 可与普通 alpha blending 对比，说明这种 marble 是沿折射路径积累内部颜色。
- 后续复查输入资源时，应记录 iChannel0/1/3 分别承担噪声、内部纹理和环境反射。

## 质量审计记录

审计结论：这篇应归入 transparent sphere volume / refractive internal texture march / cubemap-assisted glass material。它不是 alpha 半透明球，也不是表面 marble 贴图，而是沿折射路径在球体内部积累颜色和吸收。

教学手册中建议按“事件 + 介质步进”讲：`trace` 先用二次方程求射线与单位球相交，碰到球面时根据 `inside` 符号切换内外状态，使用 `reflect` 加 cubemap 环境反射，并用 `refract` 更新穿过玻璃后的方向。进入内部后步长被限制为 `glassstep`，`warp(p)` 产生羽毛状局部坐标，`texture(iChannel1, warp0.yz...)` 采内部纹理，`col.w` 表示剩余透射率，颜色通过 `1-exp(-density*step)` 式吸收逐步累积。

质量边界：源码未见明确许可证，效果依赖 `iChannel0` 噪声纹理、`iChannel1` 内部纹理和 cubemap 环境反射。它的折射、Fresnel 和内部散射都是近似，不是物理准确 glass renderer；前端能力标注应显示 texture/cubemap 资源依赖。
