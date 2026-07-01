# Truchet + Kaleidoscope FTW

```yaml
id: 7lKSWW
name: Truchet + Kaleidoscope FTW
author: mrange
source_url: https://www.shadertoy.com/view/7lKSWW
local_folder: assets/love-top-1000/000273-7lKSWW-Truchet_Kaleidoscope_FTW
render_sample: artifacts/render-samples/7lKSWW-Truchet_Kaleidoscope_FTW.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白灰的万花筒图案：大量弧线、直线和块面围绕中心形成径向对称，近似装饰画或曼陀罗。图案既有 Truchet tile 的局部路径感，也有 kaleidoscope 折叠后的整体对称。

## 代码理解

核心函数是 `smoothKaleidoscope`、`truchet_df`、`plane` 和 `color`。`smoothKaleidoscope` 先把二维坐标转成极坐标，通过角度折叠和 `modMirror1` 形成平滑径向镜像；`truchet_df` 在网格单元中根据 hash 选择弧线、直线或连接方式，输出距离场。

`plane` 会为每一层设置随机旋转、重复尺度和 kaleidoscope 参数，再计算 Truchet 距离。`color` 从远到近混合多层平面，并用距离场控制黑白线条、灰度填充和透明度。最终画面不是单层 tile，而是多个被折叠的 Truchet 图案叠加。

## 重写简介

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

## 可复用技巧

- Truchet tile 适合生成“局部随机但整体连续”的路径图案。
- kaleidoscope 折叠可以把普通二维图案转换成强中心构图。
- 多层平面混合比单层图案更有深度和复杂度。
- 距离场线条可同时控制描边、填充和透明边缘。

## 局限

- 源码声明主作品为 CC0，但包含若干来自其他作者的辅助函数并带有各自许可注释；复用时需要分别检查。
- 图案偏抽象装饰，不对应真实物体。
- 黑白灰风格很统一，若要做彩色版本需要重新设计层间配色。

