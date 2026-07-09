# Taste of Noise 7

```yaml
id: NddSWs
name: Taste of Noise 7
author: leon
source_url: https://www.shadertoy.com/view/NddSWs
local_folder: assets/love-top-1000/000474-NddSWs-Taste_of_Noise_7
render_sample: artifacts/render-samples/NddSWs-Taste_of_Noise_7.png
deep_status: reviewed_visual_and_code_organic_sdf_noise_feedback_quality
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

## 二次复查记录

这篇适合放在“有机抽象 SDF/噪声形态”的章节。它不是在模拟真实生物，而是用空间重复、折叠和 smooth min 生成一种“像花、像菌丝、像珊瑚”的视觉语法。学习时不要急着追问它画的是什么，应该关注它如何让抽象形态保持中心构图、层次和颜色秩序。

Buffer A 是实际画面，Image 只显示 Buffer A。`map()` 先把空间放进重复网格，格子 ID 经 hash 后给每个 cell 不同相位；循环中反复折叠 `p.xz`、旋转、平移，并用球体距离/局部 shape 和当前 `scene` 做 `smin`。这些操作会产生类似万花筒的重复枝杈，但 smooth min 又让形体边界互相融合，所以不是硬几何拼接。

全局 `material` 是很值得学的小技巧。它不是单独的材质 ID，而是在 `map()` 内部随着 shape 和 scene 的混合程度更新：`material = mix(material, float(index), smoothing(...))`。最终着色时用 `material`、`length(pos)` 和余弦 palette 生成颜色，于是颜色和几何生成过程绑定，复杂纹理不会完全随机。

raymarch 只有约 30 步，并且在 march 中加入 white-noise dithering，让细碎结构和低步数误差变成柔和颗粒，而不是明显 banding。最后还把当前结果和上一帧 `texture(iChannel0) - 0.01` 做 max，形成轻微残影。教学中可把它作为“抽象程序纹理如何保持审美控制”的案例：重复/折叠提供复杂度，中心射线和 palette 提供秩序，dither/反馈提供柔化。

## 质量审计记录

这篇可以进入“有机 SDF 折叠与噪声形态”章节。它的画面像花簇、珊瑚、菌丝和羽状生物，但源码没有在模拟具体生物结构，而是在重复空间里用 SDF 球体、折叠、旋转和平滑并集制造大量近自然形态。学习标签应偏向“抽象有机纹理 / SDF 形态生成 / 程序审美控制”，而不是植物、海底或粒子。

源码结构很清楚：Common 只提供 `hash13`、`smin`、`smoothing`、`rot` 和重复宏；Buffer A 才是主体；Image pass 只是显示 Buffer A。`map()` 先按 5 单位网格重复空间，`cell` 和 `hash13(cell)` 给每个格子不同时间相位；循环内反复 `abs(p.xz)` 折叠、旋转三组平面，再用球体距离和 `smin(scene, shape, 1.*a)` 合成。`material` 在距离场混合过程中同步更新，最终颜色通过余弦 palette 绑定到几何层级。

它很适合教学“复杂度从哪里来”：空间重复提供数量，折叠提供分枝，smooth min 让硬几何变成柔软有机形，white-noise dithering 和上一帧反馈让低步数 raymarch 变得柔和。源码注明“licensed under hippie love conspiracy”，不是标准开源许可证；知识库中可学习技术结构，但复用整段代码时需要谨慎。
