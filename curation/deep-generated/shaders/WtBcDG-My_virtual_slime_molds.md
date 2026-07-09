# My virtual slime molds

```yaml
id: WtBcDG
name: My virtual slime molds
author: michael0884
source_url: https://www.shadertoy.com/view/WtBcDG
local_folder: assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds
thumbnail: assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simulation
draft_source: curation/generated/shaders/WtBcDG-My_virtual_slime_molds.md
```

## 视觉判断

My virtual slime molds 是一个黏菌/粒子群落模拟。缩略图中上方是黑色背景里的细长轨迹和洞状网络，下方是青绿色高密度区域，边界不断长出枝状、管状、空洞状结构。

原始标签包括：particles, ca。

原始描述线索：Virtual biological stuff, much slime, so wow *doge.png*

这篇不属于体积渲染或 SDF 场景；它是 packed particle + SPH-like pressure + sensor steering + pheromone/trail 的二维反馈模拟。Image pass 只是把粒子质量和 trail 信息转成颜色。

## 代码理解

代码结构为 Common + Buffer A + Buffer B + Image，复杂度为 high。Buffer A 做粒子 reintegration/advection，Buffer B 做力和速度更新，Image 渲染当前粒子密度/轨迹。

主要技术归类为：slime mold simulation、packed particle state、conservative reintegration、SPH-like pressure force、pheromone/trail sensing、sensor steering、mouse force injection、border collision、feedback particle system。

- GLSL 行数：368
- GLSL 字节数：8381
- 主要函数名：`Dir`, `G`, `G0`, `Pf`, `Reintegration`, `Rot`, `Simulation`, `V`, `bN`, `border`, `decode`, `distribution`, `encode`, `hash32`, `hsv2rgb`, `mainImage`, `mixN`, `saveParticle`, `sdBox`, `unpack`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- `Common` 定义粒子结构 `particle{X,V,M}`，其中位置 offset 和速度通过 `pack/unpack` 塞进 float，`M.x` 是质量，`M.y` 是 trail/pheromone。
- `getParticle`/`saveParticle` 在像素格坐标和局部粒子坐标之间转换，允许每个像素保存一份局部粒子状态。
- Buffer A 的 `Reintegration` 遍历周围 5x5 邻域，把邻居粒子按速度推进后用 `distribution` 分配回当前 cell，保持质量/速度的守恒式再积分；首帧在中心圆形区域播种粒子。
- Buffer B 的 `Simulation` 计算 SPH-like pressure force，读取左/右传感器方向的 trail `.w` 来转向，并叠加重力、鼠标拖动力和边界碰撞。
- `border` 用 box SDF 定义边界/障碍，`bN` 估计边界法线，粒子靠近或越界时速度被反射/压制。
- Image pass 从 Buffer A 取粒子，按 `G((pos-x0)/0.75)` 估算当前像素质量和 trail，使用余弦调色和 `tanh` 压缩出青绿色/黑色的黏菌纹理。
- 文件头说明它 fork 自作者自己的 Everflow 和 Paint streams，属于该作者反馈粒子实验链路的一部分。

## 重写简介

My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。

## 可复用技巧

- 用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。
- Reintegration 先推进邻居粒子再分配质量，比简单 nearest-pixel 移动更平滑、也更守恒。
- 黏菌 steering 可用前方左右两个 sensor 读取 trail 强度，再施加侧向力。
- 将边界写成 SDF 并用数值法线反弹速度，可快速加入容器或障碍。
- Image pass 与模拟 pass 分离，方便替换渲染风格而不改动力学。

## 局限

- 这是视觉/动力学模拟，不是真实生物黏菌模型。
- 对 feedback 精度、pass 顺序和 float bit packing 支持敏感；部分移动端或降精度路径可能出错。
- 初始粒子只在中心区域播种，长时间形态依赖随机 seed、边界和 trail 参数。
- 代码大量依赖宏和短变量，建议通过状态图学习，不宜逐行照搬。
- thumbnail: assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds/thumbnail.jpg
- no external media dependency detected

## 二次复查记录

这篇适合放在“packed particle feedback / 黏菌自组织”的高级模拟章节。它不是 cellular automata 的单格规则，也不是普通粒子 splat；它把局部粒子位置、速度、质量和 trail 都塞进 RGBA buffer，再通过 reintegration 和 sensor steering 形成连续流动的黏菌网络。学习它时最重要的是状态打包和两阶段更新。

Common 里定义了粒子状态：`particle{X,V,M}`，其中 `X` 是像素内局部位置，`V` 是速度，`M.x` 是质量，`M.y` 是 trail/pheromone。`encode/decode` 用 `floatBitsToUint/uintBitsToFloat` 把两个 [-1,1] 分量打包进一个 float，因此 RGBA 四通道可以保存比普通颜色更多的物理状态。这是它对工程最有启发的地方，但也解释了为什么它对精度和平台支持敏感。

Buffer A 的 `Reintegration()` 负责守恒式移动。它遍历周围 5x5 邻域，把邻居粒子按速度推进 `P0.X += P0.V*dt`，再用 `distribution()` 计算推进后的粒子覆盖当前 cell 的比例，把质量、位置和速度加权沉积回来。相比直接把粒子写到最近像素，这种再积分能减少断裂和质量跳变，让大群粒子连续流动。

Buffer B 的 `Simulation()` 负责力。它先用邻域质量和 `Pf()` 形成类似 SPH pressure 的排斥/压力力，再用左右传感器读取前方两侧 trail `.w`，通过 `sense_force` 施加转向；还叠加重力、鼠标拖动力和 SDF 边界反弹。边界来自 `border()` 的 box SDF，`bN()` 数值估算法线，所以可以比较方便地改容器或障碍形状。

Image pass 只是可视化当前密度和 trail：按核函数估算像素附近质量，再用青绿色调和 `tanh` 压缩成高对比纹理。手册中可把它和 `Interactive Fluid Simulation` 对照：流体样本是连续场的多通道反馈，本篇是打包粒子的守恒再分配和传感器转向。两者都能产生有机流动，但状态表达完全不同。

## 后续复查重点

- 可与 Biological Particles、Lattice Reaction、Fluid solver 共同整理成“反馈模拟专题”。
- 本地预览应观察动态演化；静态截图只能说明最终纹理，不能说明传感器转向过程。
- 如果做改写实验，优先暴露 `sense_ang`、`sense_dis`、`sense_force`、`border`、`trailing` 等参数。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/WtBcDG-My_virtual_slime_molds.md`
- Local folder: `assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds`
- Thumbnail: `assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds/thumbnail.jpg`

## 质量审计记录

审计结论：这是 packed particle feedback、守恒再分配和 sensor steering 组成的黏菌自组织案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / packed slime mold simulation 节点，而不是普通 Voronoi 或贴图纹理。

教学拆解应分两阶段：Common 用 `floatBitsToUint/uintBitsToFloat` 把局部位置、速度、质量和 trail 打包进 RGBA；Buffer A 的 `Reintegration` 遍历 5x5 邻域，将邻居粒子按速度推进后通过 `distribution` 分配回当前 cell，保持连续移动和质量守恒；Buffer B 的 `Simulation` 再计算 SPH-like pressure、左右 sensor trail steering、鼠标力和 SDF 边界反弹。Image pass 只是把密度和 trail 映射成青绿色纹理。

质量边界：它是视觉/动力学模型，不是真实生物黏菌；对 buffer 精度、pass 顺序和 bit packing 支持敏感。手册中应配状态打包图和 A/B 两阶段更新图。
