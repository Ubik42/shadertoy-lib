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

## 视觉判断

截图是黑底上高亮蓝白色的拓扑线场，像很多发光曲面、等值线和管状网格在空间里互相穿插。亮线局部过曝，暗部仍能看到细密的虚线轨迹，整体更接近体积密度场的积分可视化，而不是几何网格线。

## 代码理解

单 Image pass，源码标注 CC0。`Hash3d`、`mixP` 和 `noise` 实现了一个简单 3D value noise。`Density` 采两次低频噪声：主值和偏移后的 `other` 都先中心化，再用 `0.1 / abs(final*final*other)` 形成尖锐的 `1/x` 式脉冲，最后缩小到很低密度。

`mainImage` 用鼠标和时间控制相机绕原点远距离旋转，然后沿视线固定步进 37 次。每步调用 `Density`，并用 `inc = 1.9 + temp*0.05` 让高密度区域略微改变步长，累积后只用蓝色通道系的 emissive color 输出。没有真实散射、法线或表面命中，画面来自密度场投影。

## 重写简介

一个 CC0 的低频噪声密度场可视化。它把噪声值通过奇异函数放大成发光等值线，再沿相机射线少量步进累积，形成蓝白色拓扑线团。

## 可复用技巧

- `1 / abs(noise^2 * noise2)` 能把平滑噪声变成尖锐发光脊线。
- 不需要完整 volume renderer 时，固定步数密度累积足以生成抽象能量场。
- 用变量 `ZERO_TRICK` 阻止编译器展开循环，可改善某些老 shader 的编译时间。
- CC0 条目适合后续作为可复用代码片段候选单独标注。

## 局限

- 密度公式包含奇异点，亮度高度依赖 clamp 和步长。
- 没有物理透射或遮挡，不能当作通用体积光模型。
- 视觉复杂度来自参数巧合，作者也说明后续 tweak 不完全可解释。

## 二次复查记录

这条应放进“抽象密度场与 emissive volume”章节。`Density` 只采两次低频 value noise，把它们都中心化后使用 `0.1/abs(final*final*other)` 放大接近零的等值面。也就是说，视觉中的发光曲面并不是 mesh，而是噪声场零交叉附近被奇异函数放大的密度脊线。

渲染非常直接：相机从半径 200 左右看向原点，沿 ray 固定最多 37 步，每步把 `Density(pos)*inc` 累加到 density。步长 `inc=1.9+temp*0.05` 会在高密度处略微变大，形成更狂野的采样节奏。最后只用蓝色 emissive color 和 sqrt gamma 输出，没有 absorption、phase function 或表面法线。

教学时它适合作为“如何把平滑噪声变成拓扑线团”的案例。`1/abs()` 类函数很容易出效果，但也很容易过曝和不稳定，需配合步数、缩放和 clamp 控制。CC0 许可使它适合后续抽出为可复用抽象体积小模板。

## 后续复查重点

- 标签建议：CC0、emissive volume、noise zero-crossing、奇异密度函数、固定步进、抽象拓扑线。
- 可与真实体积云对比：本条只做发光累积，不做透明度和散射。
- 手册中应提醒 `1/abs(field)` 需要防止除零、过曝和闪烁。
