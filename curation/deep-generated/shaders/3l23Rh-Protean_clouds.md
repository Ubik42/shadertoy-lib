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

