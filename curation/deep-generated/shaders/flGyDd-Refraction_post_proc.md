# Refraction + post proc

```yaml
id: flGyDd
name: Refraction + post proc
author: mrange
source_url: https://www.shadertoy.com/view/flGyDd
local_folder: assets/love-top-1000/000166-flGyDd-Refraction_post_proc
render_sample: artifacts/render-samples/flGyDd-Refraction_post_proc.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝色地平线前的透明玻璃环/球体组合，主体有清晰折射、反射和后处理光晕。画面不像严格路径追踪，而是实时 SDF 多次反弹加 bloom 的干净 demo。

## 代码理解

三 pass：Buffer A 渲染折射场景，Buffer B 做模糊/bloom，Image 做色调映射。Buffer A 的 `df` 旋转场景并组合 3 个不同朝向的扁 torus 和一个球体，同时写入 `g_mat` 和 `g_beer`，用于材质与 Beer 吸收。

`render` 最多处理 6 次 bounce。它维护 `isInside`，在物体内部把 distance factor 取负，以便继续从内部 marching 到出射面。命中后根据 `1+dot(rd,sn)` 得到 Fresnel 权重，在反射和折射之间切换；内部传播按行进距离用 `exp(-st*g_beer)` 做吸收。未命中时返回带平面 glow 的 skyColor。

Buffer B 的 `dblur` 以旋转步进采样 30 次，结合动画径向 mask 给高亮区域增加模糊 bloom。最终 Image pass 使用 `aces_approx` 和 sRGB 转换输出。

## 重写简介

一个实时 SDF 折射和后处理示例。它用有限 bounce、内外侧 marching、Fresnel、Beer 吸收和 bloom，把简单 torus/球体做成玻璃感强的画面。

## 可复用技巧

- 折射 SDF 需要显式记录光线是否在物体内部，并反转 distance marching 方向。
- Beer 吸收可以只按内部行进距离指数衰减，成本低但能明显增加玻璃厚度感。
- 主渲染和 bloom 分 pass 写，Image pass 只做 tonemap，结构清晰且便于调试。

## 局限

- 反射/折射选择是实时近似，不是能量严格守恒的路径追踪。
- 场景几何少，主要价值在折射流程和后处理，而不是复杂建模。

## 二次复查记录

这篇适合放在“实时折射 SDF + 后处理”的小节。它的几何只有几个旋转扁 torus 和一个球，但画面有很强的玻璃厚度、内部色散感和 bloom。学习重点是有限 bounce 如何在 SDF 里处理进入/离开透明体，而不是复杂建模。

Buffer A 是主渲染。`df()` 在旋转空间里组合三个不同朝向的 flat torus 和一个 sphere，同时通过全局 `g_mat` 与 `g_beer` 写出材质反射/折射参数和 Beer 吸收颜色。这个写法不是最纯净的函数式 SDF，但在短 shader 中很常见：距离查询顺便更新当前最近材质，让后续命中点能拿到吸收参数。

`render()` 的关键状态是 `isInside` 和 `ragg`。如果起点在物体内部，就把 `dfactor` 设为 -1，让 `rayMarch()` 沿负距离场寻找出射面；外部时正常 marching。每次命中后用 `sn = dfactor * normal(sp)` 保证法线朝当前介质外侧，再计算 Fresnel 近似、反射方向和折射方向。如果折射方向为零就反射，否则切换 inside 状态并沿折射方向继续。

Beer 吸收只在内部传播时发生：`ragg *= exp(-st*g_beer)`。这让透明体越厚、内部路径越长，颜色衰减越强。后续 Buffer B 用 30 次旋转采样做 directional blur/bloom，Image pass 再用 ACES 近似和 sRGB 转换输出。也就是说，画面“发光玻璃”的一半来自光线流程，另一半来自后处理把高亮扩散出来。

手册中可把它作为 `Multiple Transparency` 的简化前置练习：先理解 inside/outside、反转 marching、Fresnel 和 Beer 吸收，再去看多对象 ray stack。它不追求严格能量守恒，但非常适合快速搭建实时玻璃、能量环、透明 logo 或抽象折射装置。

## 质量审计记录

审计结论：这是一个 CC0 声明的实时 SDF 折射 + 后处理案例，三 pass 结构清楚：Buffer A 负责透明体 bounce，Buffer B 负责 blur/bloom，Image 做 ACES 与 sRGB 输出。它适合放在玻璃材质和多 pass 后处理的交叉位置。

教学拆解应优先讲状态机而不是几何：`isInside` 决定 marching 符号，命中后用外侧法线计算 Fresnel、反射和 `refract`，进入内部后按路径长度用 `exp(-st*g_beer)` 做 Beer 吸收。`g_mat/g_beer` 由距离函数顺便写出，是短 shader 常见的材质传递方式。

质量边界：反射/折射切换和能量分配是实时近似，不是物理正确路径追踪；源码里包含若干外部小函数的单独 license 注释，归档时应保留。学习手册中可把它作为透明体入门，不要把它等同于完整多层透明排序或色散模拟。
