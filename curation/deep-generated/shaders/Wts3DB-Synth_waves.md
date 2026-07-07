# Synth waves

```yaml
id: Wts3DB
name: Synth waves
author: avin
source_url: https://www.shadertoy.com/view/Wts3DB
local_folder: assets/love-top-1000/000142-Wts3DB-Synth_waves
thumbnail: assets/love-top-1000/000142-Wts3DB-Synth_waves/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simplex_noise_wave_contours_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图显示深蓝黑背景上的一组彩虹波形线。它看起来像合成器示波器、等高线地图和音乐可视化之间的混合：红、粉、紫、蓝、青、绿、黄、橙等线条横向贯穿画面，每条线都有不同的噪声起伏，线与线之间会出现遮挡和层次变化。

这不是水体海面效果，原始草稿把 `wave` 误理解成海浪。这里的 wave 更接近抽象波形或噪声等高线。画面没有光照、透视、反射、法线或材质模拟，重点是“如何用很少代码生成一组有节奏的线场”。

它适合放在“程序信号和抽象构图”章节。对学习者来说，这类 shader 的价值不是复杂物理，而是展示一个非常清楚的图案生成套路：噪声定义曲线高度，窄带 SDF 画线，多条曲线用颜色序列和遮挡规则叠出视觉节奏。

原始描述是 `experiment with simplex noise`，源码也确实围绕 3D simplex noise 展开。没有外部媒体输入，画面完全由单个 Image pass 生成。

## 代码理解

源码只有 65 行，是一个很适合作为“短 shader 如何组织图案”的案例。开头定义了 `COUNT 20.`，表示要画 20 条左右的波线；`COL_BLACK` 定义背景色；`SF` 是按较短屏幕边计算的像素级抗锯齿尺度；`SS(l,s)` 用反向 `smoothstep` 生成细线边缘；`hue(h)` 把 0..1 的相位映射成彩虹色。

`hash33` 和 `simplex_noise` 是 3D simplex noise 实现。这里使用 3D 噪声不是为了三维空间，而是为了把时间作为噪声坐标的一部分。`mainImage` 中的 `t = iTime * .5` 会推进噪声场，让波形随时间缓慢滑动。

主循环从 `COUNT` 向 0 递减。每一层的曲线高度来自：

```glsl
edge = simplex_noise(vec3(uv * vec2(2., 0.) + vec2(0, t + i*.15), 1.))*.2
     + (.5/COUNT)*i + .25;
```

这行可以拆成三部分理解：`uv.x` 负责横向位置，`t + i*.15` 让不同曲线取噪声场里的不同切片，`(.5/COUNT)*i + .25` 给每条曲线一个基础高度偏移。因为 `uv * vec2(2., 0.)` 把 `uv.y` 归零，曲线形状只随 x 和时间变化，不会产生真正的二维纹理面。

细线由两个平滑阶跃相减得到：

```glsl
mi = SS(edge, uv.y) - SS(edge + .005, uv.y);
```

可以把 `edge` 理解成曲线中心线的高度，`edge + .005` 是线的另一侧边界。两个 mask 相减后只留下很窄的一条带。随后：

```glsl
m *= SS(edge, uv.y+.015);
m += mi;
```

这一段给多条线制造遮挡感。新的线加入前，已有 mask 会被当前曲线附近裁掉一点，于是线条之间不是完全透明叠加，而像层层覆盖的波形带。`if(mi > 0.) col = hue(i/COUNT).rgb;` 则让当前像素采用对应曲线的彩虹色。

最终 `mix(COL_BLACK, col, m)` 把 mask 外区域保持为深色背景，mask 内区域显示曲线色。整个 shader 没有 fBM、没有 texture，也没有后处理，视觉复杂度主要来自“噪声曲线 + 多层遮挡 + 色相序列”。

## 重写简介

一个由 simplex noise 驱动的彩色波形线场 shader。它在单 Image pass 中取 3D simplex noise 的横向切片，把每个切片转成一条随时间滑动的曲线，再用两个 `smoothstep` 的差值画出抗锯齿窄带线条。20 条曲线按高度偏移排列，并用 mask 裁切制造层叠遮挡，最后按曲线编号映射彩虹色。

在学习地图里，它适合作为“短小抽象 shader”样本：没有资源依赖，没有复杂 pass，几乎所有画面都能从三件事解释清楚：噪声、窄带距离、颜色相位。

## 教学拆解

建议按四步读：

1. 先读 `hue`。它说明不靠调色板纹理，也能用相位生成连续彩虹色。
2. 再读 `simplex_noise`。重点不是背下公式，而是理解它提供平滑、可随时间推进的随机曲线高度。
3. 再读 `mi = SS(edge, uv.y) - SS(edge + .005, uv.y)`。这是把“曲线高度函数”转成“可见细线”的核心。
4. 最后读循环里的 `m *= ...; m += mi;`。它解释了为什么线条有层次和遮挡，而不是 20 条完全独立的线。

练习时可以先把 `COUNT` 改小，观察每一条线如何生成；再把 `simplex_noise` 换成 `sin(uv.x*...)`，比较规则波和噪声波的差异；最后改 `.005` 线宽和 `.015` 裁切距离，观察线条拥挤时的层叠关系。

## 可复用技巧

- 用 3D noise 的第三维承载时间，可以让 2D 曲线平滑动画。
- 用两个 `smoothstep` 相减画窄带线，比直接判断距离更容易抗锯齿。
- 用循环编号控制基础高度和色相，可以快速生成规则但不呆板的多线图案。
- 对已有 mask 做裁切再叠加新线，可以制造线条互相覆盖的空间感。

## 局限

- 源码未看到明确许可声明，复用时需要按项目规则做授权过滤。
- 画面是抽象波形，不包含真实音频输入；不要误归为音频可视化或水体模拟。
- `col` 只在当前像素命中某条线时被赋值，当前写法依赖 mask 区域使用，移植时最好显式初始化颜色。
- 它是单一技巧的小品，适合讲图案构造，不适合承担完整材质/场景章节。
