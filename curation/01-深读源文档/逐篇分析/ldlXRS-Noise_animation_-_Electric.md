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

## 简介

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

## 视觉理解

截图是紫色电场云，黑暗背景里分布着发亮的裂纹网络，中心有一圈明亮的圆形电弧。视觉上像等离子、电磁场、魔法阵或能量屏障。

它不是物理电流模拟，而是把噪声场扭曲后再用环形函数强调亮边。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张噪声纹理。`fbm` 用纹理噪声做 ridged/turbulent 累加。`dualfbm` 先用两个随时间相反移动的 fbm 结果作为二维偏移，扭曲原始坐标，再对扭曲后的坐标再做 fbm。

`circ` 对半径取 `log(sqrt(r))` 后做周期环形函数。主函数先计算 `rz = dualfbm(p)`，再把坐标按时间指数缩放，使用 `pow(abs(0.1 - circ(p)), .9)` 把噪声压成环形电弧。最终颜色是紫色基色除以 `rz`，距离场越接近亮线越爆亮。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、空间重复、镜像、折叠与分形距离估计。难度 3，定位：核心样本。

学习说明：

一个二维电场噪声动画。它用双重 fbm 做 domain warp，让噪声纹理形成流动裂纹，再用对数半径环函数制造向中心收缩/扩散的电弧，最终通过高对比紫色倒数调色得到发亮的电网效果。

学习要点：
- 这篇是 2D domain warp 能量场，不是物理电弧；电感来自噪声裂纹、环形调制和高对比调色。
- `dualfbm` 先用两组反向移动的 fbm 生成二维偏移，再采样被扭曲后的噪声，是流动裂纹网络的核心。
- Ridged/turbulent fbm 比普通平滑 fbm 更容易出现尖锐脊线，适合电流、裂缝和魔法阵背景。
- 对半径取 `log` 后周期化会让中心附近环越来越密，能做向内收缩或无限延伸的能量环。
- `color / field` 倒数调色很容易爆亮，适合屏幕特效，但需要抗闪烁、亮度限制或后续 bloom/tonemap 控制。

练习方向：
- 先实现普通纹理 fbm 和 ridged/turbulent fbm，对比平滑云纹与电裂纹的差别。普通 fbm 适合云雾，`abs(noise-.5)` 这类脊线化处理更容易出现尖锐分支和裂缝。
- 用两个随时间相反移动的 fbm 作为二维 offset，做 domain warp，并单独显示 offset 场。先看偏移向量的方向和强度，再看被扭曲后的噪声，能避免把所有复杂度都归因于最终调色。
- 加入 `log(radius)` 环形函数，让电噪声被中心环结构调制，形成魔法阵、能量盾或中心收缩读感。记录普通半径环和 log 半径环的差异，尤其是中心附近环密度如何变化。
- 分别用线性调色、倒数调色和带 clamp 的倒数调色输出，观察高亮裂缝、过曝和闪烁风险。倒数调色很有效，但在低分辨率或动画中容易爆亮，需要限制最小值或后续 tonemap。
- 做一版降低亮度、加抗锯齿或 temporal smoothing 的工程化版本，比较它和原始高对比版本的视觉冲击。屏幕特效在产品中通常需要牺牲一些亮度来换稳定性。
- 增加“能量路径”调试图。把最终场值按阈值提取成细线、粗线和 glow 三层，理解电感其实来自脊线场的轮廓选择，而不是显式生成一条条闪电曲线。
- 做主题替换练习。保留 dualfbm 和 log-radius 环，分别改成蓝白电盾、绿色毒雾屏障、红色警报能量场和黑白漫画网点，观察哪些视觉特征由噪声结构决定，哪些只是调色。
- 最后做一版无纹理 hash noise 替代版本，记录资源依赖、性能和纹理版质感差异。文档中明确它是 2D 能量场，不是曲线电弧或体积等离子模拟。

### 学习拆解与前端展示补充

- 增加 domain-warp pipeline。依次显示 base noise、ridged/turbulent fbm、两组反向移动 fbm offset、warped coordinates、second fbm 和 final field。
- 做 log-radius ring panel。对比普通半径环、`log(sqrt(r))` 周期环、中心环密度、时间缩放和与噪声裂纹相乘后的电弧结构。
- 建 energy-color safety lab。对比线性调色、倒数调色、clamped inverse、threshold glow、bloom/tonemap 和低分辨率闪烁风险。
- 做 resource/fallback comparison。纹理噪声版与纯 hash noise 版并排，记录质感、性能、稳定性和资源依赖。
- 前端展示建议：提供 fbm/dualfbm channel toggles、warp-vector overlay、ring-function preview、brightness clamp slider、CC BY-NC-SA badge 和“2D domain-warp 电噪声屏幕特效非物理电弧/体积等离子”提示。

## 其他信息

### 可复用技巧

- 双 fbm 位移是生成电流、云纹、能量场的高性价比方法。
- 对半径取 log 再周期化，可以做无限靠近中心的环形重复。
- 用 `color / field` 的倒数式调色能快速制造亮裂缝。

### 局限

- 依赖噪声纹理输入，不是纯程序无纹理版本。
- 没有真实几何或光照，适合屏幕特效和背景。
- 高对比亮线容易在低分辨率下闪烁。

### 二次复查记录

这篇适合放在“domain warp 电噪声/能量屏幕特效”的章节。它不建模电弧路径，也不做体积 march，而是在 2D 屏幕空间里把噪声场反复扭曲，最后用高对比倒数调色把场值接近零的区域变成亮裂缝。和 `Plasma Globe` 的曲线体积电弧相比，它更适合全屏能量背景和魔法阵表面。

`fbm(p)` 使用噪声纹理做 turbulent/ridged 累加：每个 octave 取 `abs((noise(p)-0.5)*2.)/z`，得到偏裂纹的纹理。`dualfbm(p)` 先计算两个相反时间方向移动的 fbm，作为二维 `basis` 偏移原坐标，再对变形后的坐标继续 fbm。这个双层 domain warp 是画面流动和电场网络感的来源。

`circ(p)` 把半径 `r=dot(p,p)` 转成 `log(sqrt(r))` 后周期化。log 半径的意义是越靠近中心环越密，适合做向内无限收缩的电弧。主函数中 `rz=dualfbm(p)` 后又乘上 `pow(abs(0.1-circ(p)), .9)`，于是噪声裂纹和环形结构相互调制。最终 `vec3(.2,.1,.4)/rz` 让小值区域爆亮，形成紫色电网。

复用时要控制两件事：domain warp 决定裂纹流动，倒数调色决定高光强度。高对比能量线很容易闪烁，所以在产品环境里通常需要额外做抗锯齿、降低亮度或加 temporal smoothing。

### 质量审计记录

这篇应归到“2D domain warp 能量场 / 电噪声屏幕特效”。它不是电弧物理模拟，也不是有几何厚度的体积效果；画面里的紫色裂纹来自二维噪声场的扭曲和倒数增亮。对学习者来说，它比很多大型 raymarch 场景更适合入门“噪声如何变成能量感”。

代码证据集中在 `fbm()`、`dualfbm()` 和 `circ()`。`fbm()` 用输入噪声纹理做 ridged/turbulent 累加，`dualfbm()` 先用两个随时间相反移动的 fbm 生成二维偏移，再采样扭曲后的 fbm；`circ()` 对半径做 `log(sqrt(r))` 后周期化，制造中心附近越来越密的环。最终 `vec3(.2,.1,.4)/rz` 把小场值变成高亮裂缝。

教学时可以把它拆成三步：先做普通噪声，再做 domain warp，再用径向环函数和倒数调色制造“电感”。源码明确标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported，知识库里应保留非商用与相同方式共享限制。
