# Noise animation - Electric

```yaml
id: ldlXRS
name: Noise animation - Electric
author: nimitz
source_url: https://www.shadertoy.com/view/ldlXRS
local_folder: assets/love-top-1000/000466-ldlXRS-Noise_animation_-_Electric
render_sample: artifacts/render-samples/ldlXRS-Noise_animation_-_Electric.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_domain_warp_electric_noise_quality
```

## 视觉判断

截图是紫色电场云，黑暗背景里分布着发亮的裂纹网络，中心有一圈明亮的圆形电弧。视觉上像等离子、电磁场、魔法阵或能量屏障。

它不是物理电流模拟，而是把噪声场扭曲后再用环形函数强调亮边。

## 代码理解

单 Image pass，输入一张噪声纹理。`fbm` 用纹理噪声做 ridged/turbulent 累加。`dualfbm` 先用两个随时间相反移动的 fbm 结果作为二维偏移，扭曲原始坐标，再对扭曲后的坐标再做 fbm。

`circ` 对半径取 `log(sqrt(r))` 后做周期环形函数。主函数先计算 `rz = dualfbm(p)`，再把坐标按时间指数缩放，使用 `pow(abs(0.1 - circ(p)), .9)` 把噪声压成环形电弧。最终颜色是紫色基色除以 `rz`，距离场越接近亮线越爆亮。

## 重写简介

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

## 可复用技巧

- 双 fbm 位移是生成电流、云纹、能量场的高性价比方法。
- 对半径取 log 再周期化，可以做无限靠近中心的环形重复。
- 用 `color / field` 的倒数式调色能快速制造亮裂缝。

## 局限

- 依赖噪声纹理输入，不是纯程序无纹理版本。
- 没有真实几何或光照，适合屏幕特效和背景。
- 高对比亮线容易在低分辨率下闪烁。

## 二次复查记录

这篇适合放在“domain warp 电噪声/能量屏幕特效”的章节。它不建模电弧路径，也不做体积 march，而是在 2D 屏幕空间里把噪声场反复扭曲，最后用高对比倒数调色把场值接近零的区域变成亮裂缝。和 `Plasma Globe` 的曲线体积电弧相比，它更适合全屏能量背景和魔法阵表面。

`fbm(p)` 使用噪声纹理做 turbulent/ridged 累加：每个 octave 取 `abs((noise(p)-0.5)*2.)/z`，得到偏裂纹的纹理。`dualfbm(p)` 先计算两个相反时间方向移动的 fbm，作为二维 `basis` 偏移原坐标，再对变形后的坐标继续 fbm。这个双层 domain warp 是画面流动和电场网络感的来源。

`circ(p)` 把半径 `r=dot(p,p)` 转成 `log(sqrt(r))` 后周期化。log 半径的意义是越靠近中心环越密，适合做向内无限收缩的电弧。主函数中 `rz=dualfbm(p)` 后又乘上 `pow(abs(0.1-circ(p)), .9)`，于是噪声裂纹和环形结构相互调制。最终 `vec3(.2,.1,.4)/rz` 让小值区域爆亮，形成紫色电网。

复用时要控制两件事：domain warp 决定裂纹流动，倒数调色决定高光强度。高对比能量线很容易闪烁，所以在产品环境里通常需要额外做抗锯齿、降低亮度或加 temporal smoothing。

## 质量审计记录

这篇应归到“2D domain warp 能量场 / 电噪声屏幕特效”。它不是电弧物理模拟，也不是有几何厚度的体积效果；画面里的紫色裂纹来自二维噪声场的扭曲和倒数增亮。对学习者来说，它比很多大型 raymarch 场景更适合入门“噪声如何变成能量感”。

代码证据集中在 `fbm()`、`dualfbm()` 和 `circ()`。`fbm()` 用输入噪声纹理做 ridged/turbulent 累加，`dualfbm()` 先用两个随时间相反移动的 fbm 生成二维偏移，再采样扭曲后的 fbm；`circ()` 对半径做 `log(sqrt(r))` 后周期化，制造中心附近越来越密的环。最终 `vec3(.2,.1,.4)/rz` 把小场值变成高亮裂缝。

教学时可以把它拆成三步：先做普通噪声，再做 domain warp，再用径向环函数和倒数调色制造“电感”。源码明确标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，知识库里应保留非商用与相同方式共享限制。
