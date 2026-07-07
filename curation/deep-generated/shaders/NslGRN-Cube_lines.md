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

## 二次复查记录

这篇适合放在“解析几何相交 / 透明层排序 / 表面程序线条”的章节。它容易被误看成普通贴图立方体或视差 shader，但源码重点不是 parallax mapping，而是先用解析 box 进入透明立方体，再在每个面内部求若干 bilinear patch 的相交，并按距离排序混合多层半透明颜色。空间感来自真实几何相交、前后层 alpha 合成和折射/反射方向，而不是在一个平面上挪 UV。

`box()` 先求外部盒体入射点和面法线；命中后代码根据当前盒面把坐标系转到局部面空间。`insides()` 里同一套 bilinear patch 会围绕三个方向旋转检查，`iBilinearPatch()` 解二次方程求 ray 与弯曲面片的交点，还会返回 self-intersection 的第二个交点 `tsi`。这使一个立方体内部能出现多层曲面线条，旋转时会表现出真实前后遮挡和透明叠加。

颜色并不是贴图。`getColor()` 对位置做反演 `0.5*p/dot(p,p)` 后用多组不同频率的余弦生成红蓝白线条；`fcos()` 用 `fwidth()` 做导数过滤，防止高频线条在旋转时闪烁。如果导数失效，源码还手写了小范围多点平均的 fallback。`calcColor()` 再根据交点距离、局部光照和 alpha 组织每层颜色，`insides()` 对三层相交结果排序后混合，专门处理 self-intersection 透明边缘。

这篇的教学亮点是“透明几何不是只调 alpha”。它同时处理了盒体入射/出射、曲面面片求交、自交层、距离排序、导数抗锯齿、背景/阴影 alpha 和壁纸场景宏开关。学习时可以把它作为“为什么半透明程序几何需要显式排序和过滤”的案例；如果只是学习视差贴图或普通材质贴图，这篇反而过重。
