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
```

## 简介

Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。

## 视觉理解

这是 iq 的音乐反应细胞/血管状 raymarch shader。缩略图中是暖色半透明管状结构，像显微镜下的细胞纤维或神经/血管网络，前景管体有绒毛般 bump 和次表面透光，远处结构被雾化成浅色背景。它适合归入“有机管线”“音乐反应 SDF”“fake SSS”“iq 教学/限制版权样本”。

源码版权声明非常严格。本地知识库里应作为学习索引和源码理解记录，不应把它当作可复制复用、训练或再分发素材。

原始标签：procedural, 3d, distancefield, sound, reactive, music, rayarching。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，输入包括 mp3 music、cubemap、噪声纹理和材质纹理。`freqs[16]` 在 `mainImage()` 中从 `iChannel0` 的 FFT/waveform 纹理采样，每个频段经过 `pow(...,3.0)` 压缩后写入全局数组，随后驱动细胞管半径。

`map(pos)` 是几何核心。空间先被重复到局部 cell：`qpos = mod(1000.0 + pos + 1.0, 2.0) - 1.0`，再用 `snoise3()` 生成 16 段伪随机折线。每一段通过 `sdSegment(op, p, qpos)` 计算到线段的距离，线段半径由相邻频段 `freqs[i]` 混合得到。最终距离还叠加高频 `sin(50*x)*sin(50*y)*sin(50*z)` displacement 和沿线段参数 `mint` 的动画波纹。

`raycast()` 最多 128 步 sphere tracing。命中后，`calcNormal()` 求法线，`doBumpMap()` 用纹理 fbm 沿法线加细小 bump，`calcAO()` 做随机方向 AO，`calcSSS()` 从内部沿视线推进估算厚度。`render()` 把棕橙色材质、SSS、AO、cubemap 反射和雾化合成，最终用非线性 `pow(col, vec3(0.6,0.9,1.0))` 调色。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3: texture `e6e5...46c.jpg`<br>0: music `ec8a...eda.mp3`<br>1: cubemap `9428...8a0.png` 系列<br>2: texture `f735...cfb.png` | 0: `4dfGRr` |

### 教学拆解建议

- 本地 audio runtime 应抽检该 mp3 是否能生成 FFT/waveform 纹理并影响 `freqs`。
- 检索结果中要明确版权限制，避免把它作为可生成训练素材推荐。
- 二次深读可重点图解 `map()` 的重复 cell、16 段折线和音频半径映射。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

Cell 是一个受音乐频段驱动的有机细胞管线 shader。它在重复空间中生成 16 段噪声折线，用音频 FFT 控制线段半径，再通过 raymarch、bump map、AO、厚度式 SSS、cubemap 反射和雾化生成暖色半透明细胞结构。适合作为“音乐反应 SDF”“有机管状结构”“fake SSS”的学习参考，但版权限制严格。

学习要点：
- 音频不是叠在画面上的频谱 UI，而是进入 `map()`：FFT 频段直接改变 SDF 管线半径，让几何随音乐呼吸。
- 重复空间中的 16 段噪声折线构成有机网络，适合学习细胞、血管、根须这类“管状但不规则”的结构。
- `sdSegment()` 同时提供距离和沿线参数，前者决定 tube 表面，后者可服务半径混合、波动动画和局部调色。
- bump、AO、厚度式 fake SSS、cubemap 反射和雾化共同塑造湿润半透明材质，几何本身并不复杂。
- 它依赖 music、cubemap 和多张纹理，同时版权限制严格；教学上应分析结构，不应当作可直接复用素材模板。

练习方向：
- 第一阶段用 4 个 FFT bin 控制 4 条 SDF tube 的半径。先用合成频谱、静态频谱和真实音频分别测试，确认声音数据改变的是几何管径，而不是只改变颜色或亮度。
- 第二阶段在重复 cell 里生成几段随机线段。用 `sdSegment` 输出到线段距离和最近点参数，显示线段 ID、最近点、沿线参数和 tube 半径，练习把离散线段网络变成连续有机管线。先关闭材质和音频，只看 cell 重复是否稳定。
- 第三阶段用线段参数做材质动画。沿管线做流动高光、脉冲或颜色波，让 `distance + parameter` 双输出同时服务几何半径、局部调色和动画，理解 `sdSegment` 的信息价值。
- 第四阶段逐项加入材质层。先加 bump，再加 AO、厚度式 fake SSS、cubemap 反射和雾化，对比每层如何增加厚度、遮蔽、湿润感和半透明读感。
- 第五阶段建立音频映射表。把 4 个 FFT bin 对应到 4 类 tube 半径、颜色或流动速度，逐项打开，记录低频、中频、高频分别让哪些结构“呼吸”。如果映射太多，画面会变成随机闪烁；推荐先只让半径受控。
- 第六阶段做音频缺失对照。分别用真实音乐、静态频谱、全零音频和随机频谱跑一遍，记录 shader 是否还能保持可读形体，以及低频/中频/高频分别影响哪些管线结构。全零音频下仍应保留细胞网络轮廓，不能完全黑屏。
- 第七阶段做一个非音频版本。用时间函数替代 FFT，让有机 tube 自己缓慢搏动，再和音频版本对照，理解“程序生命感”和“音乐响应感”的差异。这样前端没有音频输入时也能展示核心几何。
- 最后保留版权边界：它适合作为音频进入 SDF 几何、有机 tube 网络和湿润材质的结构学习索引；源码、音频和素材不进入复用或训练池。文档中要明确它不是医学细胞模拟，而是 tube SDF + fake SSS + audio radius modulation 的视觉案例。

## 其他信息

### 可复用技巧

- 把音频 FFT 映射到多段 SDF 半径，可以让有机结构随频段呼吸。
- 重复空间 + 噪声折线段适合构建细胞、血管、根须等有机网络。
- `sdSegment()` 返回线段距离和参数，可同时服务几何半径和沿线调色。
- bump、AO、SSS 和 cubemap 反射叠加后，简单管线也能有厚度和湿润感。

### 局限

- 版权声明严格，只适合做学习索引和链接式参考，不适合直接复制、再分发或训练用途。
- 强依赖 music FFT；没有音频纹理时，管径反应会失去主要动态。
- 代码为单 pass，几何、音频、材质和相机耦合在一起，拆复用需要谨慎。
- `rayarching` 是原始标签拼写，实际技术是 raymarching/distance field。

### 二次复查记录

这个条目应放在“音频驱动有机 SDF”章节，并明确版权边界。它不是普通 music visualizer，也不是只把频谱画成 UI；音频频段被写入 `freqs[16]`，直接改变重复空间中 16 段噪声折线的半径，使几何本身随音乐呼吸。

`map()` 的结构很适合教学有机网络。空间先 `mod` 到局部 cell，再用 `snoise3` 生成连续折线段，`sdSegment` 同时给出到线段的距离和沿线参数；相邻频段混合控制不同段的管径。这样频谱不是外部叠加，而是进入距离场定义。

材质层也值得单独讲。bump 提供绒毛/湿润细节，AO 读出管线遮蔽，`calcSSS` 从内部厚度近似次表面透光，cubemap 反射增加湿润感。手册里可以把它作为“音频驱动几何 + fake SSS 有机材质”的综合案例，而不是作为可复制代码模板。

### 质量审计记录

- 分类确认：应归入系统/音频交互与有机 SDF 材质章节。它不是频谱 UI，而是音频 FFT 直接改变距离场管径的几何反应。
- 技术可信度：已有分析准确覆盖 music 输入、`freqs[16]`、重复 cell、噪声折线、`sdSegment`、bump/AO/SSS/cubemap 材质和严格版权。需要在索引中突出限制。
- 学习价值：适合作为“音频进入几何定义”的强案例。读者能理解声音数据不仅能上屏显示，也能驱动 SDF 形体和材质厚度感。
- 对照关系：可与 Gameboy、3D Audio Visualizer、Digital Rain 和 fake SSS 有机材质对照；本例代表音频驱动有机结构。
