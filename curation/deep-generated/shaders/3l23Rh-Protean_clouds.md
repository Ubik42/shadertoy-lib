# Protean clouds

```yaml
id: 3l23Rh
name: Protean clouds
author: nimitz
source_url: https://www.shadertoy.com/view/3l23Rh
local_folder: assets/love-top-1000/001578-3l23Rh-Protean_clouds
render_sample: artifacts/render-samples/3l23Rh-Protean_clouds.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是橙金色的抽象体积云/星云：中心有明亮的旋涡状光区，周围是被拉伸的烟云纹理。它不像自然天空云层，更像能量云、星云或梦境式体积流场。

## 代码理解

单 Image pass，无外部输入。源码注释说明主密度来自“deformed periodic grid”，即变形周期网格生成的廉价体积噪声。`map` 返回密度和辅助值，`render` 在体积中 march。它为了速度做了两件事：

- 某些密度信息只用于决定步长，不一定用于最终着色。
- step size 根据总体密度变化，跳过不重要区域。

雾的处理不是固定每步叠加，而是比较积分差值，以适应不均匀步长。

## 重写简介

一个完全程序化的三维体积云/星云 shader。它用变形周期网格构造廉价密度场，在 raymarch 中动态调整步长，并把发光、雾化和颜色混合成漩涡状的橙金体积效果。它的价值在于“低成本体积纹理生成 + 自适应 march”，适合抽象云、星云和能量场。

## 可复用技巧

- 不一定要用昂贵噪声；变形周期网格也能产生丰富体积纹理。
- 可把“用于步长控制的密度”和“用于着色的密度”分开。
- 自适应步长适合平滑体积，但要小心 fog/opacity 积分一致性。

## 局限

- 视觉偏抽象，不适合写实天气云。
- 光照不是严格物理模型，更多是风格化体积着色。
- CC BY-NC-SA，后续复用要注意许可。

## 二次复查记录

这篇适合放在“抽象体积云/能量雾”的章节，和写实天气云分开。它的价值不在云层形状真实，而在于展示如何用非常便宜的密度函数和自适应步进做出复杂体积感。源码注释已经把思路讲得很直接：主 volume noise 来自 deformed periodic grid，它不是昂贵 fBm，也不是贴图噪声，而是用周期结构经过扭曲后产生足够丰富的云状纹理。

`map(p)` 返回两个量：一个用于密度/着色，一个与中心距离或辅助结构相关。`render()` 从相机沿 ray 进入体积，最多 130 步，但每一步不是固定距离。它先用 `map(pos)` 得到 `mpv`，再把 `mpv.x` 转成 `den` 和 `dn`：`den` 决定当前是否有可见颜色，`dn` 则进入步长公式 `t += clamp(0.5 - dn*dn*.05, 0.09, 0.3)`。密度越关键，步子越小；空或平滑区域步子更大。

着色也很有教学价值。可见体积只在 `mpv.x > 0.6` 时累积，颜色由正弦 palette、`mpv.y`、`pos.z` 和密度共同决定；漫散射感来自两次前向偏移采样 `map(pos+.8)` / `map(pos+.35)`，用密度差估计光线方向上的变亮。雾不是简单每步加常数，而是维护 `fogT`，用 `fogC - fogT` 表示不均匀步长下的积分差，这正是自适应 march 容易出错的地方。

和 `Cloud Ten` 对照时，`Protean clouds` 更偏抽象星云/能量场：它没有清晰云底和相机穿云路径，重点是密度函数和步长控制；`Cloud Ten` 则把密度组织成云海层。复用时可以借它的“辅助密度控制步长”和“fog integral difference”思路，但如果目标是自然天空，颜色、光照和密度边界都要重写。
