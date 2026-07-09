# Cell

```yaml
id: Xdl3R4
name: Cell
author: iq
source_url: https://www.shadertoy.com/view/Xdl3R4
local_folder: assets/love-top-1000/000119-Xdl3R4-Cell
thumbnail: assets/love-top-1000/000119-Xdl3R4-Cell/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cell_restricted_music
draft_source: curation/generated/shaders/Xdl3R4-Cell.md
```

## 视觉判断

这是 iq 的音乐反应细胞/血管状 raymarch shader。缩略图中是暖色半透明管状结构，像显微镜下的细胞纤维或神经/血管网络，前景管体有绒毛般 bump 和次表面透光，远处结构被雾化成浅色背景。它适合归入“有机管线”“音乐反应 SDF”“fake SSS”“iq 教学/限制版权样本”。

源码版权声明非常严格。本地知识库里应作为学习索引和源码理解记录，不应把它当作可复制复用、训练或再分发素材。

原始标签：procedural, 3d, distancefield, sound, reactive, music, rayarching。

## 代码理解

这是单 Image pass，输入包括 mp3 music、cubemap、噪声纹理和材质纹理。`freqs[16]` 在 `mainImage()` 中从 `iChannel0` 的 FFT/waveform 纹理采样，每个频段经过 `pow(...,3.0)` 压缩后写入全局数组，随后驱动细胞管半径。

`map(pos)` 是几何核心。空间先被重复到局部 cell：`qpos = mod(1000.0 + pos + 1.0, 2.0) - 1.0`，再用 `snoise3()` 生成 16 段伪随机折线。每一段通过 `sdSegment(op, p, qpos)` 计算到线段的距离，线段半径由相邻频段 `freqs[i]` 混合得到。最终距离还叠加高频 `sin(50*x)*sin(50*y)*sin(50*z)` displacement 和沿线段参数 `mint` 的动画波纹。

`raycast()` 最多 128 步 sphere tracing。命中后，`calcNormal()` 求法线，`doBumpMap()` 用纹理 fbm 沿法线加细小 bump，`calcAO()` 做随机方向 AO，`calcSSS()` 从内部沿视线推进估算厚度。`render()` 把棕橙色材质、SSS、AO、cubemap 反射和雾化合成，最终用非线性 `pow(col, vec3(0.6,0.9,1.0))` 调色。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3: texture `e6e5...46c.jpg`<br>0: music `ec8a...eda.mp3`<br>1: cubemap `9428...8a0.png` 系列<br>2: texture `f735...cfb.png` | 0: `4dfGRr` |

## 重写简介

Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。

## 可复用技巧

- 把音频 FFT 映射到多段 SDF 半径，可以让有机结构随频段呼吸。
- 重复空间 + 噪声折线段适合构建细胞、血管、根须等有机网络。
- `sdSegment()` 返回线段距离和参数，可同时服务几何半径和沿线调色。
- bump、AO、SSS 和 cubemap 反射叠加后，简单管线也能有厚度和湿润感。

## 局限

- 版权声明严格，只适合做学习索引和链接式参考，不适合直接复制、再分发或训练用途。
- 强依赖 music FFT；没有音频纹理时，管径反应会失去主要动态。
- 代码为单 pass，几何、音频、材质和相机耦合在一起，拆复用需要谨慎。
- `rayarching` 是原始标签拼写，实际技术是 raymarching/distance field。

## 二次复查记录

这个条目应放在“音频驱动有机 SDF”章节，并明确版权边界。它不是普通 music visualizer，也不是只把频谱画成 UI；音频频段被写入 `freqs[16]`，直接改变重复空间中 16 段噪声折线的半径，使几何本身随音乐呼吸。

`map()` 的结构很适合教学有机网络。空间先 `mod` 到局部 cell，再用 `snoise3` 生成连续折线段，`sdSegment` 同时给出到线段的距离和沿线参数；相邻频段混合控制不同段的管径。这样频谱不是外部叠加，而是进入距离场定义。

材质层也值得单独讲。bump 提供绒毛/湿润细节，AO 读出管线遮蔽，`calcSSS` 从内部厚度近似次表面透光，cubemap 反射增加湿润感。手册里可以把它作为“音频驱动几何 + fake SSS 有机材质”的综合案例，而不是作为可复制代码模板。

## 后续复查重点

- 本地 audio runtime 应抽检该 mp3 是否能生成 FFT/waveform 纹理并影响 `freqs`。
- 检索结果中要明确版权限制，避免把它作为可生成训练素材推荐。
- 二次深读可重点图解 `map()` 的重复 cell、16 段折线和音频半径映射。

## 质量审计记录

- 分类确认：应归入系统/音频交互与有机 SDF 材质章节。它不是频谱 UI，而是音频 FFT 直接改变距离场管径的几何反应。
- 技术可信度：已有分析准确覆盖 music 输入、`freqs[16]`、重复 cell、噪声折线、`sdSegment`、bump/AO/SSS/cubemap 材质和严格版权。需要在索引中突出限制。
- 学习价值：适合作为“音频进入几何定义”的强案例。读者能理解声音数据不仅能上屏显示，也能驱动 SDF 形体和材质厚度感。
- 对照关系：可与 Gameboy、3D Audio Visualizer、Digital Rain 和 fake SSS 有机材质对照；本例代表音频驱动有机结构。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xdl3R4-Cell.md`
- Local folder: `assets/love-top-1000/000119-Xdl3R4-Cell`
- Thumbnail: `assets/love-top-1000/000119-Xdl3R4-Cell/thumbnail.jpg`
