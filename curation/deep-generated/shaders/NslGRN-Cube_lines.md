# Cube lines

```yaml
id: NslGRN
name: Cube lines
author: morimea
source_url: https://www.shadertoy.com/view/NslGRN
local_folder: assets/love-top-1000/000929-NslGRN-Cube_lines
render_sample: artifacts/render-samples/NslGRN-Cube_lines.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一个旋转的黑色立方体/盒体，表面贴着红蓝白高亮流线纹理，像发光的抽象线路或流体轨迹。立方体有明显透视、阴影和灰蓝背景，表面图案在不同面之间连续但受折射/投影变形。

## 代码理解

单 Image pass，但采样一张背景/纹理输入。源码有大量桌面壁纸参数开关，包括 alpha、阴影、相机位置、旋转速度、形状动画、颜色动画、抗锯齿等。

代码重点不是 SDF raymarch，而是解析几何交互：

- `box` / `iBilinearPatch` / `insides` 处理盒体和面。
- `calcColor` / `getColor` 生成表面线条颜色。
- `boxSoftShadow` / `segShadow` 做阴影。
- 用导数过滤处理边缘抗锯齿。
- 最终根据 alpha 混合背景纹理。

## 重写简介

一个可配置的发光线条立方体 shader。它用解析盒体/面片交互得到旋转立方体，再在表面生成红蓝白流线图案，并用软阴影、透明层排序、导数抗锯齿和背景混合做成适合壁纸的动态图。适合学习“解析几何 + 表面程序纹理 + 壁纸级参数开关”。

## 可复用技巧

- 壁纸 shader 需要把相机、alpha、阴影、颜色和性能选项做成宏开关。
- 对规则几何体，不一定要 raymarch；解析相交更可控。
- 表面线条要结合导数过滤，否则旋转时容易闪烁。
- 透明/半透明对象需要显式考虑层顺序和自交边缘。

## 局限

- 代码工程化宏很多，阅读成本高。
- 强依赖单个立方体构图，换成复杂模型时这套解析逻辑不能直接复用。

