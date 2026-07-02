# Ethereal

```yaml
id: ltB3DG
name: Ethereal
author: Kali
source_url: https://www.shadertoy.com/view/ltB3DG
local_folder: assets/love-top-1000/000192-ltB3DG-Ethereal
render_sample: artifacts/render-samples/ltB3DG-Ethereal.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图呈现柔软的金棕、粉紫色星云尘埃场，画面里有大量细小亮点和半透明云状层次，没有硬边几何。整体像在观察一个缓慢旋转的分形体积切片。

它的“ethereal”感来自低对比体积累积，而不是明确的物体表面。明暗变化细碎但不锐利，适合归为 kaliset/fractal volumetric 小品。

## 代码理解

单 Image pass，代码只有 45 行，但信息密度高。`kset` 对三维点做 20 次迭代折叠/归一化，生成 kaliset 分形密度；`sphere` 给 2D 切片做 raytraced sphere 约束；`mainImage` 再从 20 到 50 做体积步进，沿旋转后的坐标累计颜色。

输入纹理只采样一次，主要作为细节/扰动辅助。鼠标和时间控制旋转，使体积切片在二维屏幕上有连续的空间运动。

## 重写简介

一个短代码的体积分形渲染。它用 kaliset 迭代生成密度，把许多球形切片沿视线累积，并通过时间/鼠标旋转获得柔和漂浮的星云质感。

## 可复用技巧

- Kaliset 迭代适合快速生成细碎、星尘状的体积纹理。
- 用球形切片限制体积范围，可以避免整屏均匀噪声。
- 低步数体积渲染应优先调曝光和衰减，保持云雾透明层次。
- 短 shader 可先保留迭代公式，再把相机和调色拆出来便于教学。

## 局限

- 结构可控性弱，很难指定具体形状。
- 体积细节依赖迭代参数，微小参数变化会导致整体风格突变。
- 截图只能表达静帧云雾，无法完整呈现鼠标旋转带来的空间感。
