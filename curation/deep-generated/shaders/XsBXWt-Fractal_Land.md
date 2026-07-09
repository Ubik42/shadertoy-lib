# Fractal Land

```yaml
id: XsBXWt
name: Fractal Land
author: Kali
source_url: https://www.shadertoy.com/view/XsBXWt
local_folder: assets/love-top-1000/001067-XsBXWt-Fractal_Land
render_sample: artifacts/render-samples/XsBXWt-Fractal_Land.png
deep_status: reviewed_visual_and_code_fractal_cartoon_sound_sprite_quality
```

## 视觉判断

截图并不是普通“分形地形”。它是一个高饱和、卡通化的分形隧道/城市峡谷：两侧是彩色重复拱形结构，中间有道路般的透视线，远处是爆炸状太阳，天空中还有 Nyan Cat 和彩虹尾迹。画面有黑色圆角边框，像老电视或镜头遮罩。

## 代码理解

Image + Sound pass，输入包括 music 和 texture。源码注释称它原本是 “Fractal Cartoon / DE edge detection”。核心结构：

- `formula` / `de` 生成 Amazing Surface 一类的分形距离估计。
- `raymarch` 沿相机路径穿过分形世界。
- `normal` 同时用于法线和边缘检测，画面用深色边线强调卡通感。
- `nyan` 采样纹理贴出 Nyan Cat，并叠加 `rainbow` 尾迹。
- `mainSound` 生成/处理音频，画面中太阳大小会响应音乐纹理。

## 重写简介

一个卡通化分形飞行场景。它用距离估计 raymarch 穿过重复分形结构，再用法线差和边缘增强把 3D 分形变成漫画式彩色隧道；额外叠加 Nyan Cat 纹理、彩虹尾迹、声音 pass 和镜头边框。适合学习分形 raymarch 如何转成强风格化画面，而不是写实地形。

## 可复用技巧

- 分形距离估计不一定要走暗黑金属风，也可以用高饱和色和边缘线做卡通。
- `normal` 差异可以兼作边缘检测。
- 2D sprite/纹理可以直接叠进 3D raymarch 场景，形成混合媒体效果。
- 音频输入可驱动局部参数，而不是整屏频谱可视化。

## 局限

- 有音乐和纹理依赖，离线复现要保证资源完整。
- Nyan Cat 是外部文化符号/纹理，数据库用途要单独标注。
- 画面强风格化，不适合归为自然地形。

## 二次复查记录

这篇适合放在“分形距离场的风格化表达”里，而不是普通 fractal landscape。它的 `formula` 是 Amazing Surface 一类的折叠/反演迭代，`de` 把重复分形结构和道路/栏杆状几何取 `min`，相机沿 `path` 自动飞行，raymarch 后得到法线。真正决定观感的是作者没有走写实光照：源码注释明确说明没有灯光和 AO，颜色主要来自 `1 - abs(normal)`，再乘以法线二阶差分得到的黑色 edge。

边缘检测是这篇的核心教学点。`normal` 在六个偏移点采样距离场，同时计算中心距离与相邻距离平均值的差，得到 `edge`；这个值既能单独显示线框，也能压暗正常颜色。于是复杂分形不再像金属洞穴，而更像彩色漫画隧道。对学习者来说，这是“几何同一套，风格完全可变”的好例子：同一个 DE 结构通过 normal-color、edge、gamma、saturation 就能从写实转向卡通。

它还展示了 2D/3D 混合媒体的做法。音乐纹理只驱动太阳大小，Nyan Cat sprite 和彩虹尾迹在背景距离较远时叠加到 raymarch 结果上，最后用黑色圆角边框统一成老电视/演示片段的观感。手册里应强调：它的价值不在资源图本身，而在“分形空间 + 边缘线 + sprite 叠加 + 音频参数”的风格化组合。

## 质量审计记录

本条不应按“地形”或“机械/电视装置”归类。它的主体是 Amazing Surface 分形距离场的卡通化飞行场景，Nyan Cat、彩虹和圆角边框只是风格叠层。视觉树应优先给“分形/发光抽象/混合媒体”，学习路线应落在“空间折叠与分形距离估计 + 风格化表现”。

它在教学书中的价值是说明同一类 DE 几何可以脱离暗黑金属风。作者没有使用真实光照和 AO，而是用 `1. - abs(normal)` 直接把法线方向映射成颜色，再用距离场二阶差异做黑色 edge。这个思路对 NPR、漫画线稿、低成本 toon shader 都有启发。

音频和 sprite 要分开讲：music 只通过纹理采样影响太阳大小，Sound pass 提供声音，Nyan Cat 纹理和 rainbow 函数是在远处背景层叠加。它们增强记忆点，但不是分形几何的必要部分。复刻练习应先关掉 `NYAN/BORDER/WAVES`，只看 `formula/de/normal/edge` 的主线。

资源边界：Nyan Cat 是外部文化符号，教学中可讲叠加方式，不应把它当作可复用原创素材。
