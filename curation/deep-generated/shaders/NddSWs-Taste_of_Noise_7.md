# Taste of Noise 7

```yaml
id: NddSWs
name: Taste of Noise 7
author: leon
source_url: https://www.shadertoy.com/view/NddSWs
local_folder: assets/love-top-1000/000474-NddSWs-Taste_of_Noise_7
render_sample: artifacts/render-samples/NddSWs-Taste_of_Noise_7.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高密度的有机彩色图案，中心有黄绿色羽状/花蕊形结构，周围布满类似珊瑚、花瓣、菌丝和火焰边缘的重复纹理。它不是在画具体物体，而是在展示“噪声 + 折叠 + SDF”的有机形态生成能力。

画面复杂但不混乱，原因是中心射线方向、调色板和重复空间把图案压回一个统一构图。

## 代码理解

Image pass 只负责显示 Buffer A。Common 放 hash、平滑最小值和旋转矩阵。真正内容在 Buffer A。

`map(vec3 p)` 先做 5 单位网格重复，再用 `cell` 的 hash 给每个格子不同相位。循环里反复对 `p.xz` 折叠、平移、旋转，用球体距离和平滑混合积累出一个 kaleidoscopic SDF。`material` 全局变量随局部形状更新，最后用 IQ cosine palette 按 material 和位置染色。主函数只走 30 步 raymarch，并用每像素 white noise 做 dithering，避免带状硬边。

## 重写简介

一个有机噪声形态实验。它在重复空间中用折叠、旋转、球体 SDF 和 smooth min 反复组合出花状/菌丝状结构，再用少量 raymarch、随机抖动和余弦调色板生成高密度的彩色抽象生物纹理。

## 可复用技巧

- 对 SDF 空间做重复和折叠，可以快速生成“自然但非具体”的有机花纹。
- 用全局 `material` 记录距离场内部状态，可把几何生成过程转化成颜色。
- 少步数 raymarch 加随机距离扰动，能让复杂纹理更柔和。

## 局限

- 语义非常抽象，难以从代码直接映射到明确物体。
- 图案依赖随机和折叠参数，改动小参数会大幅改变视觉。
- 适合作为风格/纹理样本，不适合作为可控场景样本。

