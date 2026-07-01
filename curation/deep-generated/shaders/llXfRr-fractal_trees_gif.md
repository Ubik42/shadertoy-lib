# fractal trees gif

```yaml
id: llXfRr
name: fractal trees gif
author: macbooktall
source_url: https://www.shadertoy.com/view/llXfRr
local_folder: assets/love-top-1000/000272-llXfRr-fractal_trees_gif
render_sample: artifacts/render-samples/llXfRr-fractal_trees_gif.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是绿色分形树冠或灌木状结构，画面上方接近白色天空，下方是密集的枝状体积。它不像真实树木建模，更像由重复折叠产生的有机植物云，亮部过曝，暗部有绿色阴影和雾感。

## 代码理解

单 Image pass。`fractal(vec3 p)` 是核心空间变换函数，通过重复、折叠、缩放和旋转把坐标送入分形结构。`map` 把分形结果转成距离/密度，`march` 做主要 raymarch，`vmarch` 用于体积或发光式累积，`calcNormal` 提供表面法线。

作者说明里的关键点是“根据到摄像机的距离旋转分形”。这让不同深度的结构产生类似 GIF 循环的运动差异：近处和远处枝条并不是整体刚性旋转，而是在空间层级上发生不同相位的变化。`camera` 函数固定了观察路径，让分形树像被镜头穿过或从内部观察。

## 重写简介

一个绿色有机分形树 shader。它用空间折叠和重复生成枝叶状距离场，再根据距离引入旋转变化，使分形结构在动画中形成层级错动；raymarch 和体积累积把它渲染成亮白天空下的植物云。

## 可复用技巧

- 植物/树冠感可以来自分形折叠，不一定需要枝干模型。
- 按距离调制旋转或相位，能让分形动画更有空间层次。
- 体积累积可把硬 SDF 结构软化成雾状有机体。
- 高亮天空背景能帮助复杂绿色结构读出轮廓。

## 局限

- 它是抽象植物质感，不是可控树种生成器。
- 亮部容易过曝，本地截图中天空细节基本丢失。
- 分形参数强耦合，微调可能导致结构完全变形。

