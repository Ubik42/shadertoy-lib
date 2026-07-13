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

## 简介

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

## 视觉理解

截图是黑白灰的万花筒图案：大量弧线、直线和块面围绕中心形成径向对称，近似装饰画或曼陀罗。图案既有 Truchet tile 的局部路径感，也有 kaleidoscope 折叠后的整体对称。

## 代码理解与教学拆解

### 当前代码阅读

核心函数是 `smoothKaleidoscope`、`truchet_df`、`plane` 和 `color`。`smoothKaleidoscope` 先把二维坐标转成极坐标，通过角度折叠和 `modMirror1` 形成平滑径向镜像；`truchet_df` 在网格单元中根据 hash 选择弧线、直线或连接方式，输出距离场。

`plane` 会为每一层设置随机旋转、重复尺度和 kaleidoscope 参数，再计算 Truchet 距离。`color` 从远到近混合多层平面，并用距离场控制黑白线条、灰度填充和透明度。最终画面不是单层 tile，而是多个被折叠的 Truchet 图案叠加。

### 教学拆解建议

- 教学书中和 Triangle Grid Contouring、Hexagonal Maze Flow 组成 2D tiling/contour/Truchet 专题。
- 可补“Truchet tile -> kaleidoscope -> layered planes”的流程图。
- 前端标签建议增加 truchet、kaleidoscope、layered-pattern、license-mixed-helper。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 3，定位：核心样本。

学习说明：

一个把 Truchet tile 和万花筒折叠结合的装饰 shader。它先在网格里生成随机连接的弧线/直线距离场，再对坐标做平滑径向镜像，并把多个平面层按深度混合成黑白灰曼陀罗图案。

学习要点：
- `truchet_df` 在网格 cell 中用 hash 选择圆弧、直线或连接方式，生成局部随机但整体连续的路径距离场。
- `smoothKaleidoscope` 先转极坐标，再对角度做镜像重复和平滑折叠，把普通图案组织成中心对称曼陀罗。
- `plane` 为每层设置旋转、重复尺度和 kaleidoscope 参数，同一个 Truchet 逻辑可以产生多层深度变化。
- `color` 从远到近 alpha 合成多个平面，用距离场同时控制黑白线条、灰度填充和透明边缘。
- 主作品声明 CC0，但 helper 来源混杂；学习时可复用结构思路，工程复用需逐段检查或重写 helper。

练习方向：
- 先实现单层 Truchet tile 距离场：用 hash 在 cell 内选择弧线、直线和连接方向，并显示 cell 随机值、局部坐标、线距和连接端点，确认局部随机仍能形成连续路径。
- 给同一图案加 `smoothKaleidoscope` 极坐标折叠，比较折叠前的平铺图案、普通硬折叠和带平滑过渡的折叠；重点检查中心区域、扇区边界和角度镜像是否出现接缝。
- 做 3 到 6 层 `plane`，每层使用不同旋转、重复尺度、kaleidoscope 参数和透明度，再从远到近 alpha 合成；保留单层预览，避免多层叠加后看不清每层职责。
- 把同一个距离场拆成描边、灰度填充、透明边缘和层间遮罩四个输出，练习如何用 SDF 距离同时控制图案线条、明暗和合成边界。
- 尝试彩色版本时，不只改最终调色，而是分别给层级、距离、`count/hash` 和透明度设计配色规则；记录黑白灰版本为什么更稳，以及彩色版本最容易失衡的位置。
- 做动画分解。分别只动画 Truchet cell 随机、kaleidoscope 扇区、plane 旋转和层间深度，观察哪些运动会保持曼陀罗稳定，哪些会破坏中心对称。复杂图案动画要避免所有层同时乱动。
- 做许可拆分。把 hash、alphaBlend、kaleidoscope helper 逐个替换为自写版本，保留 Truchet -> kaleidoscope -> layered planes 的结构。作品声明和 helper 来源混杂，工程复用必须清理。
- 教学上可和 contour、hex maze、tile pattern 案例组成二维图案专题。它的核心是局部路径逻辑和径向折叠构图的结合。

### 学习拆解与前端展示补充

- 增加 Truchet-distance-field viewer。显示 cell id、hash 选择、局部坐标、弧线/直线连接、线距、端点和单层路径连续性。
- 做 kaleidoscope-folding inspector。对比原始平铺、硬镜像、`smoothKaleidoscope` 平滑折叠、扇区边界、中心区域和角度 mirror repeat。
- 建 layered-plane compositor。逐层展示 plane 旋转、重复尺度、kaleidoscope 参数、距离场、描边/填充/透明边缘和从远到近 alpha 合成。
- 做 license-helper audit。列出主作品 CC0、helper 函数 mixed/unknown/MIT/CC-BY-NC 来源，并给出自写替换的结构边界。
- 前端展示建议：提供 single-layer Truchet debug、kaleidoscope sector overlay、plane layer toggles、distance-to-line/fill tabs、colorization experiment panel、mixed-license badge 和“Truchet 局部路径 + 万花筒折叠装饰图案非真实物体”提示。

## 其他信息

### 可复用技巧

- Truchet tile 适合生成“局部随机但整体连续”的路径图案。
- kaleidoscope 折叠可以把普通二维图案转换成强中心构图。
- 多层平面混合比单层图案更有深度和复杂度。
- 距离场线条可同时控制描边、填充和透明边缘。

### 局限

- 源码声明主作品为 CC0，但包含若干来自其他作者的辅助函数并带有各自许可注释；复用时需要分别检查。
- 图案偏抽象装饰，不对应真实物体。
- 黑白灰风格很统一，若要做彩色版本需要重新设计层间配色。

### 二次复查记录

Truchet + Kaleidoscope FTW 是“局部随机图案如何变成中心对称装饰”的好样本。它把 Truchet tile 的局部路径连续性，和 kaleidoscope 的全局径向镜像结合起来，再用多层 plane marching 叠出深度。教学时应放在图案生成/装饰构图章节。

`smoothKaleidoscope` 先把坐标转极坐标，对角度做 mirror repeat，再用平滑绝对值让镜像边界不那么硬。`truchet_df` 在网格 cell 中用 hash 选择圆弧、直线或混合连接，输出距离场。单独看 Truchet 是局部随机；经过 kaleidoscope 折叠后，它会围绕中心形成曼陀罗式秩序。

`plane` 为每一层设置不同随机旋转、重复数、尺度和 Truchet 半径；`color` 沿 z 方向取 6 个平面，从近到远做 alpha 合成，并根据路径导数构建相机。这样画面不是一张平贴图，而像穿过多层半透明装饰纸片。

复用时要注意许可来源：主作品标 CC0，但源码里若干 helper 函数标注 unknown、MIT 或 MIT/CC-BY-NC-4.0，工程模板不能只看顶部声明。教学手册可以把结构讲清楚，实际复用时应替换或重新实现 helper。

### 质量审计记录

审计结论：这篇应作为 Truchet 图案与万花筒坐标折叠的装饰构图案例。截图中的黑白曼陀罗并非单张平面纹理，而是局部 Truchet 路径、径向镜像折叠和多层 plane alpha 合成的结果。

教学重点应放在流程链：`truchet_df` 在网格里产生局部随机但连续的线/弧距离场；`smoothKaleidoscope` 把普通二维图案折成径向镜像；`plane` 给每层设置随机旋转、重复和尺度；`color` 沿路径取多个平面并合成。这个顺序能解释为什么它既有局部路径逻辑，又有强中心对称。

许可边界需要细分：作品描述为 CC0，但源码中的 alphaBlend/hash/tanh helper 标注 unknown，另有 IQ MIT、Mercury MIT 或 CC-BY-NC-4.0 片段。教学手册可以讲方法；如果工程复用，要替换未知来源 helper 或逐段确认许可。
