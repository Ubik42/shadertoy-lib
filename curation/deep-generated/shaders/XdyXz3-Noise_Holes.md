# Noise Holes

```yaml
id: XdyXz3
name: Noise Holes
author: airtight
source_url: https://www.shadertoy.com/view/XdyXz3
local_folder: assets/love-top-1000/000115-XdyXz3-Noise_Holes
thumbnail: assets/love-top-1000/000115-XdyXz3-Noise_Holes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_topographic_noise_paper_holes_deep
draft_source: curation/generated/shaders/XdyXz3-Noise_Holes.md
```

## 视觉判断

画面像白纸上切出的彩色等高线洞：白色背景上有几块不规则孔洞，洞壁按层级显示绿、青、蓝、紫等颜色，越深越暗，并带有一点纸面噪声。它不是 3D 几何洞穴，而是用 2D simplex noise 生成深度值，再把深度离散成分层颜色。

这个案例适合学习“如何把连续噪声变成等高线/地形切片/纸雕孔洞”。代码短，但视觉概念很明确。

原始标签包括：noise, holes, ashima。

原始描述线索：Topographical holes cut in colored paper sheets.

## 代码理解

这是 single image pass，依赖 1 张噪声/纸纹理输入做末端颗粒。主体噪声来自 Ashima simplex noise。

- GLSL 行数：201
- GLSL 字节数：5298
- 主要函数名：`snoise`, `getNoise`, `getDepth`, `hsv2rgb`, `mainImage`
- 关键技术：3D simplex noise、threshold cutoff、depth quantization、HSV 分层配色、offset shadow、paper grain

### 噪声生成孔洞

`getNoise(uv, t)` 叠加两层 simplex noise：

- 第一层低频，决定孔洞大轮廓。
- 第二层高频，权重较小，负责边缘细节。

噪声被移到 0 到 1 范围。`CUTOFF = 0.65` 以下的区域直接显示白色墙面；只有噪声超过阈值的区域才被解释为洞。

这个阈值是画面成立的关键：不是整张图都着色，而是只让少数高噪声岛屿变成孔洞。

### 深度离散成等高线

`getDepth(n)` 把超过 cutoff 的噪声重新映射到 0 到 1，然后乘以 `STEPS = 8` 并 floor，得到 8 层离散深度。这样连续噪声不会变成平滑渐变，而是变成像地图等高线或纸层叠片的阶梯。

颜色用 HSV：hue 随深度变化，value 随深度降低。结果就是越往洞里越偏蓝紫、越暗，浅层偏黄绿。

### 偏移阴影

代码在 `uv + OFFSET` 处再算一次深度。如果当前深度比偏移位置更浅或更深，就调整 value。这个小技巧模拟了纸层边缘的投影，让等高线边界有立体感。

它不是物理阴影，但非常适合 2D 纸雕/地图切片风格。

### 纸面质感

末端先乘一个垂直灰度渐变，再采样噪声纹理加少量颗粒。白色区域因此不完全平滑，更像拍摄到的纸面。

## 重写简介

Noise Holes 是一个把 simplex noise 转成“彩色纸层洞”的 2D shader。它用 cutoff 让高噪声区域变成孔洞，再把噪声深度量化成 8 层等高线，用 HSV 映射颜色，并通过偏移深度比较制造层间阴影。它的学习价值是说明：简单噪声只要经过阈值、量化和配色，就能从“随机纹理”变成明确的视觉物件。

## 教学拆解

1. 先生成两层噪声，低频定轮廓，高频定边缘。
2. 用 cutoff 把画面分成白色纸面和洞区域。
3. 把超过 cutoff 的值重新映射成深度。
4. 用 floor 把深度离散成固定层数。
5. 用 HSV 按深度着色，越深越暗。
6. 对偏移位置再算深度，用差值模拟层间阴影。

## 可复用技巧

- 连续噪声经过 cutoff 后可以变成清晰的岛屿/孔洞/地貌。
- 深度量化是制作等高线、纸雕、切片地形的核心。
- HSV 比 RGB 更适合按深度扫 hue。
- 偏移采样可以廉价模拟 2D 层次阴影。
- 末端纸纹噪声能显著提升扁平图形的材质感。

## 局限

- 这是 2D 深度图假象，不存在真实孔洞几何或视角变化。
- cutoff 和 steps 参数强烈决定视觉密度，换比例需要重新调。
- 阴影只沿固定 offset 方向，不能响应真实光源。
- 纹理输入只用于纸面颗粒；没有它时画面仍成立但质感更平。

## 二次复查记录

这个条目应放在“噪声到图形语义的转换”章节。它非常适合说明：噪声本身只是连续标量场，经过 cutoff、重映射、量化和配色后，才会变成“纸层洞”这种明确视觉物件。教学时不要只说 simplex noise，要讲完整的后处理链。

`CUTOFF` 和 `STEPS` 是两个关键旋钮。`CUTOFF` 决定哪些噪声岛屿会变成洞，`STEPS` 决定洞内部有多少等高线层。连续渐变被 `floor(d*STEPS)/STEPS` 离散后，画面立刻从软噪声变成地图/纸雕/地形切片语言。

偏移阴影是独特亮点。代码在 `uv + OFFSET` 再采一次深度，用深度差模拟纸层投影，完全不需要 3D 法线或光照。手册里可以把它作为 2D 图形设计技巧：如果图案本身有“深度层级”，偏移采样就能快速给层级增加方向性和材质感。

## 质量审计记录

- 分类确认：保持在 `foundation.hash-random-noise` 下是合理的。它不是单纯展示 simplex noise，而是展示噪声标量场如何通过阈值、量化、配色和偏移阴影转成具体图形语言。
- 技术可信度：现有分析对 `CUTOFF`、`STEPS`、HSV 深度配色和 `uv + OFFSET` 偏移采样的解释可信。需要避免把它讲成真实 3D 洞穴或真实纸张光照，它本质是 2D 深度假象。
- 学习价值：适合放在“噪声不是终点，噪声后处理才产生视觉主体”的章节。读者可以直接改 cutoff、层数、offset 方向和色相范围，理解程序纹理如何从随机变成设计。
- 对照关系：可和普通 fBm 云雾、Voronoi 图案、地形等高线案例并排。它的独特位置是把连续噪声离散成纸雕层级，并用一次偏移采样做低成本层间阴影。
