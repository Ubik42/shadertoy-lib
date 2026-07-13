# Topologica

```yaml
id: 4djXzz
name: Topologica
author: otaviogood
source_url: https://www.shadertoy.com/view/4djXzz
local_folder: assets/love-top-1000/000183-4djXzz-Topologica
render_sample: artifacts/render-samples/4djXzz-Topologica.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。

## 视觉理解

截图是黑底上高亮蓝白色的拓扑线场，像很多发光曲面、等值线和管状网格在空间里互相穿插。亮线局部过曝，暗部仍能看到细密的虚线轨迹，整体更接近体积密度场的积分可视化，而不是几何网格线。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，源码标注 CC0。`Hash3d`、`mixP` 和 `noise` 实现了一个简单 3D value noise。`Density` 采两次低频噪声：主值和偏移后的 `other` 都先中心化，再用 `0.1 / abs(final*final*other)` 形成尖锐的 `1/x` 式脉冲，最后缩小到很低密度。

`mainImage` 用鼠标和时间控制相机绕原点远距离旋转，然后沿视线固定步进 37 次。每步调用 `Density`，并用 `inc = 1.9 + temp*0.05` 让高密度区域略微改变步长，累积后只用蓝色通道系的 emissive color 输出。没有真实散射、法线或表面命中，画面来自密度场投影。

### 教学拆解建议

- 标签建议：CC0、emissive volume、noise zero-crossing、奇异密度函数、固定步进、抽象拓扑线。
- 可与真实体积云对比：本条只做发光累积，不做透明度和散射。
- 手册中应提醒 `1/abs(field)` 需要防止除零、过曝和闪烁。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 2，定位：案例样本。

学习说明：

一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。

学习要点：
- 视觉结构来自噪声零交叉放大：两次低频 value noise 中心化后，`1/abs(final*final*other)` 会把接近零的区域推成发光脊线。
- 它是 emissive density-field visualization，不是线框 mesh，也不是物理体积散射；没有法线、表面命中、阴影或相函数。
- 固定 37 步沿 ray 累积密度就能形成抽象能量团，说明很多“体积感”可以先从投影积分入门。
- 奇异密度函数对 epsilon、clamp、曝光和步长非常敏感，复用时必须控制除零、过曝和闪烁。
- `ZERO_TRICK` 体现了老 shader 中绕编译器展开循环的工程经验；CC0 许可让它适合作为可复用小模板候选。

练习方向：
- 写一个 3D value noise 场，先显示原始 noise，再显示减去 0.5 后的中心化场；用单独颜色标出零交叉附近区域，理解发光脊线从哪里来。
- 将密度公式从 `abs(field)`、`1/(abs(field)+eps)` 逐步改到双噪声乘积，观察线团如何变细、变亮、变敏感；每一步都输出灰度密度，不急着加蓝白调色。
- 给奇异函数加入不同 epsilon 和 clamp，记录除零闪烁、过曝、线条厚度和运动稳定性的变化；这个 shader 的可用性高度依赖数值保护。
- 用固定步数累积和带吸收的体积合成各做一版，对比抽象 emissive volume 与物理体积的差异；本例的线团是发光密度投影，不是带相函数和阴影的散射介质。
- 扫描步数 16、37、64、128，观察线条连续性、过曝和成本；固定步数少量 ray accumulation 是它的风格来源之一。
- 把 `ZERO_TRICK` 或等价写法单独记录，说明它是编译器展开循环相关的工程经验，不是视觉公式的一部分；教学版本可以用正常循环表达。
- 把这个 CC0 公式抽成最小可复用片段，标清输入频率、密度缩放、epsilon、clamp、曝光和风险参数。
- 文档中归为 noise zero-crossing amplification / emissive density-field visualization，不要误写成线框 mesh、物理体积散射或真实拓扑建模。

- 增加 noise zero-crossing inspector。显示两路低频 value noise、中心化场、`final*final*other`、epsilon/clamp 前后和接近零区域的发光脊线。
- 做奇异密度稳定性面板。比较 `abs(field)`、`1/(abs(field)+eps)`、双噪声乘积、不同 epsilon、density scale、过曝和闪烁风险。
- 建固定步进累积视图。沿单 ray 显示 37 步采样位置、Density、`inc`、累计亮度、蓝色 emissive 输出和无 absorption/phase 的边界。
- 做抽象体积/物理体积对照。并排显示 emissive density projection、带吸收体积合成、表面 raymarch 和线框 mesh 的数据流差异。
- 前端展示建议：提供 zero-crossing density viewer、singular-function safety controls、fixed-step accumulation graph、emissive-vs-physical-volume compare、CC0 reusable-snippet badge 和“噪声零交叉发光体积非几何线框”提示。

## 其他信息

### 可复用技巧

- `1 / abs(noise^2 * noise2)` 能把平滑噪声变成尖锐发光脊线。
- 不需要完整 volume renderer 时，固定步数密度累积足以生成抽象能量场。
- 用变量 `ZERO_TRICK` 阻止编译器展开循环，可改善某些老 shader 的编译时间。
- CC0 条目适合后续作为可复用代码片段候选单独标注。

### 局限

- 密度公式包含奇异点，亮度高度依赖 clamp 和步长。
- 没有物理透射或遮挡，不能当作通用体积光模型。
- 视觉复杂度来自参数巧合，作者也说明后续 tweak 不完全可解释。

### 二次复查记录

这条应放进“抽象密度场与 emissive volume”章节。`Density` 只采两次低频 value noise，把它们都中心化后使用 `0.1/abs(final*final*other)` 放大接近零的等值面。也就是说，视觉中的发光曲面并不是 mesh，而是噪声场零交叉附近被奇异函数放大的密度脊线。

渲染非常直接：相机从半径 200 左右看向原点，沿 ray 固定最多 37 步，每步把 `Density(pos)*inc` 累加到 density。步长 `inc=1.9+temp*0.05` 会在高密度处略微变大，形成更狂野的采样节奏。最后只用蓝色 emissive color 和 sqrt gamma 输出，没有 absorption、phase function 或表面法线。

教学时它适合作为“如何把平滑噪声变成拓扑线团”的案例。`1/abs()` 类函数很容易出效果，但也很容易过曝和不稳定，需配合步数、缩放和 clamp 控制。CC0 许可使它适合后续抽出为可复用抽象体积小模板。

### 质量审计记录

审计结论：这篇应归入 CC0 emissive density-field visualization / noise zero-crossing amplification / abstract volume linework。它是抽象发光体积积分，不是几何线框或物理体积散射。

教学手册中建议直接拆 `Density`：两次低频 3D value noise 先减去 0.5，使零交叉附近成为视觉结构；`0.1/abs(final*final*other)` 把接近零的区域放大成尖锐高亮脊线，最后乘 `0.0001` 让总密度可控。`mainImage` 只做 37 步固定射线累积，并用 `ZERO_TRICK` 防止编译器展开循环。最终颜色是蓝色 emissive 累积，没有表面命中、法线、阴影、吸收或相函数。

质量边界：源码为 CC0，适合标成可复用学习片段候选。风险是奇异函数会产生除零、过曝、闪烁和采样步长敏感；复用时需要加 epsilon、clamp、曝光控制或 temporal 稳定策略。
