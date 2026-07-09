# Liberation of the True Self

```yaml
id: tlGfzd
name: Liberation of the True Self
author: Kali
source_url: https://www.shadertoy.com/view/tlGfzd
local_folder: assets/love-top-1000/000228-tlGfzd-Liberation_of_the_True_Self
render_sample: artifacts/render-samples/tlGfzd-Liberation_of_the_True_Self.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个发光的抽象机械/分形结晶体：中心是红橙色蜂窝状核心，周围有多个紫蓝发光球体和连杆，左下到中心还有一道黄橙光束。画面有路径追踪式噪声和强霓虹边缘。

## 代码理解

`de` 是距离估计函数。它先随时间旋转空间，然后对 `p` 做多轮 `abs(p)*1.3-.5` 折叠和 45 度旋转，得到中心分形核 `fra`。随后又用一组沿 x/y/z 方向的 tube、sphere 和杆状距离构造外部结构，并把 `fra` 与这些结构取 min。`objcol` 会根据命中位置或是否命中分形核改变颜色依据。

`march` 不只是普通步进。每步用 `de(p)` 估计距离，并加入 hash 抖动；当距离变成负值时，代码计算法线并反射射线，让光线在结构内部/表面发生反弹。颜色在 march 中按距离、反射和对象颜色累积，因此截图会出现霓虹球、杆件和中心核心一起发光的复杂体积感。

## 重写简介

一个反射式分形结构 raymarch shader。它把多轮折叠分形核与球体、轴向管线和连杆 SDF 组合起来，射线进入负距离区域时反射继续前进，从而生成带霓虹边缘和发光核心的抽象自我释放装置。

## 可复用技巧

- 折叠分形核可与显式 SDF 基元混合，得到既有有机细节又有机械结构的形体。
- march 时对负距离命中做反射，可以制造类似多次反弹/内部折射的视觉。
- 随机抖动距离步长能产生颗粒感，也能打散硬边。
- `objcol` 这种全局材质标记在短代码里很实用，但后续维护性较弱。

## 局限

- 源码中未看到明确许可声明。
- 画面语义抽象，应归为 reflective fractal object / neon SDF assembly。
- 本地截图噪声较多，若要做视觉库缩略图可另取更长时间累积或更稳定帧。

## 二次复查记录

Liberation of the True Self 是 Kali 式“折叠分形核 + 显式 SDF 架构 + 反射 march”的抽象物体。它不是完整路径追踪，但通过在负距离区域反射射线，产生了类似玻璃/金属结构内部多次反弹的霓虹感。教学时应放在 reflective fractal SDF assembly，而不是一般 fractal-only 或 object-only 分类。

`de` 的第一部分构造分形核：空间随时间在 xz/yz 平面旋转，循环 4 次执行 `p=abs(p)*1.3-.5-f*.1-a`，再绕 xy/xz 旋转 45 度，最后 `length(p)/s-.5` 得到 `fra`。参数 `a` 来自 `mod(time,17.)` 的 smoothstep 时间段，像机器展开/收缩的宏观控制；`f` 是快速抖动，让结构更活。

第二部分是显式 SDF 装配：`abs(pos)-2.-a` 得到对称空间，球、三轴管、连杆和沿 x/y 偏移的球体/管线逐步 `min` 合并。`objcol` 是全局颜色状态，默认取 `abs(p)`，如果当前最小距离来自 `fra`，就改成红色核心。这个做法粗糙但有效，让分形核和外部机械结构在 march 累积时呈现不同颜色。

`march` 的独特处在 `if (d2<0.)`：射线进入物体内部或穿过距离场负区时，计算法线并 `reflect(dir,n)`，随后把步长设成 0.1 继续前进。每步 `col += .01 * objcol`，最后平方强化亮部。因此画面不是单次表面命中着色，而是沿路径持续吸收/发光的近似。哈希抖动步长会带来颗粒感，也解释了本地截图噪声较强。

## 后续复查重点

- 教学书中和 The Inversion Machine、Kali fractal 类条目对照，讲空间折叠和反射 march 的差异。
- 可补“负距离触发反射”作为非物理但有效的视觉技巧。
- 前端标签建议补 reflective-fractal-sdf、folded-core-assembly、negative-distance-reflection、neon-abstract-object。
## 质量审计记录

审计结论：这篇应归入 reflective folded-fractal SDF assembly。它的独特之处不是单纯分形，也不是普通机械 SDF，而是把折叠核心、显式球/管/杆结构和负距离反射 march 结合成霓虹装置。

教学手册中建议拆三层：`de` 前半段用 4 次 `abs(p)*1.3-.5-f*.1-a` 和 45 度旋转生成红色分形核；后半段在对称空间里添加球、三轴管和连杆，并用 `objcol` 标记当前最小距离的材质颜色；`march` 每步加 hash 抖动，遇到 `d2<0` 时计算法线并 `reflect(dir,n)`，再继续沿路径累积 `.01*objcol`。这种“内部反射式累积”解释了画面的高噪点和霓虹边缘。

质量边界：源码未见明确许可证。本地样张噪声强，适合概念分析；若做缩略图或展示页，可后续补更稳定帧。
