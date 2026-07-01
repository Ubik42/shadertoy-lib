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
