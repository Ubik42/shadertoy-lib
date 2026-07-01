# UI noise halo

```yaml
id: 3tBGRm
name: UI noise halo
author: magician0809
source_url: https://www.shadertoy.com/view/3tBGRm
local_folder: assets/love-top-1000/000291-3tBGRm-UI_noise_halo
render_sample: artifacts/render-samples/3tBGRm-UI_noise_halo.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个很适合 UI 的发光圆环：底色黑，环体从蓝到紫渐变，左下角有更亮的高光，外侧 halo 柔和扩散。相比 Total Noob，这个环更偏产品界面中的 loading/energy ring，而不是彩虹色教学图形。

## 代码理解

单 Image pass。`draw` 先计算极坐标角度和半径，再用 `snoise3(vec3(uv * noiseScale, time * .5))` 给圆环半径增加细微噪声，得到不完全规则的边缘。`light1` 和 `light2` 是两个不同衰减曲线：一个用于整体环光，一个用于绕环运动的亮点。

颜色由 `color1/color2/color3` 混合：角度加时间控制蓝紫过渡，噪声环光决定从背景色向主色过渡，移动高光再叠加亮度。`extractAlpha` 把颜色最大通道转为 alpha，最后在 `mainImage` 里按 alpha 与背景混合。

## 重写简介

一个 UI 风格的噪声发光环。它用三维噪声扰动圆环半径，用两个光照衰减函数分别生成环体和移动高光，再把颜色亮度转成 alpha 与背景混合，适合作为能量环、加载环或技能冷却环的 shader 参考。

## 可复用技巧

- 给圆环半径加低幅噪声，可以让 UI glow 不那么机械。
- 亮点可以看作沿圆周运动的小光源，再乘以环体距离衰减。
- 从 RGB 提取 alpha 适合把程序 glow 当作可叠加 UI 元素。
- `innerRadius`、`noiseScale`、颜色组可以直接变成 UI 控件参数。

## 局限

- 只处理单个中心圆环，没有响应式布局或多实例管理。
- 噪声和颜色参数写死在 shader 内，作为组件复用时需要外部 uniform 化。
- 没有文字、图标或真实 UI 状态语义，只是视觉 halo 核心。

