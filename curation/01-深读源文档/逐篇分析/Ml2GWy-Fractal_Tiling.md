# Fractal Tiling

```yaml
id: Ml2GWy
name: Fractal Tiling
author: iq
source_url: https://www.shadertoy.com/view/Ml2GWy
local_folder: assets/love-top-1000/000174-Ml2GWy-Fractal_Tiling
render_sample: artifacts/render-samples/Ml2GWy-Fractal_Tiling.png
deep_status: reviewed_visual_and_code
```

## 简介

一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。

## 视觉理解

截图是一张粉紫、橙白、深色小块组成的分形马赛克。块状结构在多尺度上重复，但边缘不是硬棋盘，而是每个 cell 中间发亮、边缘渐暗，像叠了多层随机瓷砖。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入，代码很短。`pos = 256.0*fragCoord.xy/iResolution.x + iTime` 把屏幕映射到像素无关的平铺坐标。循环 6 层，每层取 `a=floor(pos)` 和 `b=fract(pos)`，再用 `sin(a.x*7 + 31*a.y + 0.01*iTime)` 生成 `w` 作为 cell 颜色和开关。

颜色累积项由三部分相乘：`w.xyz` 提供随机色，`smoothstep(0.45,0.55,w.w)` 决定 cell 是否亮，`sqrt(16*b.x*b.y*(1-b.x)*(1-b.y))` 生成单元中心高、边缘低的窗函数。每层之后 `pos /= 2.0` 降低频率、`col /= 2.0` 衰减高频，最后用非均匀 `pow` 调整色彩对比。

### 教学拆解建议

- 标签建议：2D hash、cell tiling、窗函数、多尺度累积、palette shaping、短代码纹理。
- 手册中应把方形窗函数单独画出来，解释为什么边缘自然变暗。
- 权利说明要保留在素材条目中，手册以算法学习和链接引用为主。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 1，定位：教程样本。

学习说明：

一个六层随机 cell tiling。每层用 sin hash 给格子分配颜色和亮度，再用平滑窗函数让格子中心发光，通过逐层降频和衰减生成分形拼贴纹理。

学习要点：
- sqrt(16*x*y*(1-x)*(1-y)) 是便宜的方形 cell 中心窗函数。
- 先累积颜色，再同步缩小坐标和颜色，可以快速得到多尺度 tiling。
- 用 iResolution.x 而不是 iResolution.y 做尺度，能让横向纹理密度更稳定。
- 极短 2D shader 适合作为“hash + 多 octave + palette shaping”的教学条目。

练习方向：
- 先实现 `floor(pos)` cell id 和 `fract(pos)` cell local coordinate，并把二者分别可视化；cell id 用伪色显示，local coordinate 用红绿渐变显示，确认格子身份和格内坐标是两套信息。
- 用 `sin(a.x*7+31*a.y+time)` 生成每个 cell 的随机颜色或开关，再替换成更稳定 hash，对比周期痕迹、时间闪烁和相邻格相关性；这一练习能帮助判断什么时候短代码 hash 已经够用。
- 单独画 `sqrt(16*x*y*(1-x)*(1-y))` 方形窗函数，观察中心亮、边缘暗、四角归零的形状；再把 sqrt 去掉或替换成 smoothstep，看砖块从软发光变成硬马赛克。
- 从一层 cell tiling 开始，逐层加入 6 个 octave，每层缩放坐标、降低颜色权重；建议输出 octave 1、2、4、6 的分层图，理解多尺度拼贴如何由简单 cell 叠出来。
- 调整每层 `pos` 缩放方向和颜色衰减规则，观察纹理从均匀分形、横向拉伸到低频大块的变化；注意源码中使用 `iResolution.x` 统一尺度，可以避免窗口比例变化导致纹理密度失控。
- 修改 palette `pow`、cell 开关阈值和窗函数，派生硬马赛克、软发光砖、低频拼贴三种变体；每个变体只改一类参数，方便把视觉变化归因到随机、窗函数或调色。
- 做一次“极短 shader 解剖”：把每行代码标注为 cell id、hash、window、octave、color shaping 中的哪一类。这个案例的价值是短代码内包含完整程序纹理管线。
- 最后把它归入基础 hash + cell texture 练习，而不是完整视觉系统；后续学习 Voronoi、fBM、Truchet 或 tiled material 时，可以把这里的 cell/local/hash/window 作为共同语言。

### 学习拆解与前端展示补充

- 这篇应作为基础 hash + cell texture 入门页。前端要同时显示 cell id 伪色、cell local coordinate 红绿图、hash 随机值、window 函数和最终颜色。
- 方形窗函数要单独交互：`sqrt(16*x*y*(1-x)*(1-y))`、去掉 sqrt、smoothstep 版本、硬边版本，展示中心发光和边缘暗化如何改变 tile 气质。
- 多 octave 层要可拆：第 1/2/4/6 层、每层坐标缩放、颜色权重、cell 开关阈值和最终叠加图。
- 极短代码解剖要保留：每一行归类为 cell id、local coord、hash、window、octave、palette shaping，帮助初学者建立程序纹理词汇。
- 前端展示建议：做成“Fractal Tiling 基础纹理实验台”，包含 cell/local/hash/window 四视图、octave 分层、palette `pow` 调色、hash 替换对照和受限权利提示。

## 其他信息

### 可复用技巧

- `sqrt(16*x*y*(1-x)*(1-y))` 是便宜的方形 cell 中心窗函数。
- 先累积颜色，再同步缩小坐标和颜色，可以快速得到多尺度 tiling。
- 用 `iResolution.x` 而不是 `iResolution.y` 做尺度，能让横向纹理密度更稳定。
- 极短 2D shader 适合作为“hash + 多 octave + palette shaping”的教学条目。

### 局限

- 只有色块纹理，没有几何、光照或交互结构。
- 随机来自简单 sin hash，长时间或大范围下可能出现周期痕迹。
- 原作者版权限制严格，适合作学习分析和链接引用，不适合直接复制到项目中发布。

### 二次复查记录

这条应放进“极短程序纹理：hash、cell window、多尺度累积”章节。它只有一个 6 层循环，却完整展示了程序贴砖的最小组成：`floor(pos)` 作为 cell id，`fract(pos)` 作为 cell 内坐标，`sin(a.x*7.0 + 31.0*a.y + 0.01*iTime)` 生成每个 cell 的随机颜色和开关。

最值得保留的公式是 `sqrt(16*b.x*b.y*(1-b.x)*(1-b.y))`。它是方形 cell 内部的软窗函数，中心最大、四边趋近 0，因此每个随机色块不是硬棋盘，而是像被灯光从中心托起来。`smoothstep(0.45,0.55,w.w)` 进一步决定哪些 cell 参与发光。

循环后半段体现了分形 tiling 的基本节奏：每层 `pos /= 2.0` 降低频率，`col /= 2.0` 衰减已有颜色，再叠下一层大尺度图案。最后对 RGB 使用不同 `pow` 指数塑造色彩。它适合放在手册很靠前的位置，帮助读者理解“随机格子、多 octave、palette shaping”这三个基础部件。

### 质量审计记录

审计结论：这条是“极短代码展示完整程序纹理结构”的样板。它没有材质、光照和几何，但在几十行内把 cell id、cell local coordinate、hash、窗函数、多 octave 累积和 RGB shaping 都串起来，适合作为学习书前半部分的基础案例。

教学拆解建议围绕一个像素走完整流程：`floor(pos)` 决定当前格子身份，`fract(pos)` 决定格子内位置，`sin(a.x*7.0 + 31.0*a.y + 0.01*iTime)` 生成随机 `w`，`smoothstep` 控制 cell 是否被点亮，`sqrt(16*b.x*b.y*(1-b.x)*(1-b.y))` 决定中心亮、边缘暗。读者学会这一条后，再看更复杂的 tiling、Voronoi、noise 会更容易。

手册中应把它合并到“hash 与 cell texture”章节，不应单独拔高成完整视觉系统。它更像一个公式盒：换 hash、换窗函数、换 palette、换 octave 规则，就能派生很多 2D 纹理。

复用边界：原作者在源码中写了很严格的使用限制，适合教育分析和链接引用，不适合作为可复制素材发布。知识库可以记录算法思想、公式解释和截图观察，前端源码页应保留权利提示。
