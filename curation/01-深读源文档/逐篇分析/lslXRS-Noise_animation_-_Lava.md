# Noise animation - Lava

```yaml
id: lslXRS
name: Noise animation - Lava
author: nimitz
source_url: https://www.shadertoy.com/view/lslXRS
local_folder: assets/love-top-1000/000228-lslXRS-Noise_animation_-_Lava
render_sample: artifacts/render-samples/lslXRS-Noise_animation_-_Lava.png
deep_status: reviewed_visual_and_code
```

## 简介

一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。

## 视觉理解

截图是暗红到橙黄的熔岩噪声纹理。亮部像裂开的岩浆缝隙，暗部是卷曲的黑红烟状结构，整体是平面纹理动画而不是 3D 火焰体。

## 代码理解与教学拆解

### 当前代码阅读

这是 nimitz 的 flow noise 实验之一。`gradn` 通过纹理噪声的差分估计二维梯度，`flow` 在 6 个 octave 中分别推进坐标：主坐标 `p` 慢速流动，基础坐标 `bp` 以另一速度移动，再用旋转后的梯度场 `gr` 对 `p` 做位移。每个 octave 的噪声被 `sin(noise(p)*7.)` 变成 ridged/火焰状亮暗，再按 `1/z` 累加。

关键是注释里的 blend factor：`p = mix(bp,p,.77)` 把被位移的系统和基础系统混回去，等价于控制 advection 强度。最后 `vec3(.2,.07,.01)/rz` 和 pow 调色把高值/低值映射成暗红熔岩纹理。

### 教学拆解建议

- 教学书中和 `MdlXRS-Noise_animation_-_Flow` 合并成 flow-noise 系列章节。
- 可补 `mix(bp,p,advection)` 的动图或参数说明，帮助理解“粘性/流向”。
- 前端标签建议补 flow-noise、lava-texture、gradient-advection、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：火焰、极光、闪电、等离子与能量线、流体、粒子、反应扩散与元胞自动机。难度 3，定位：教程样本。

学习说明：

一个基于 flow noise 的二维熔岩动画。它用噪声梯度构造旋转位移场，让每个 octave 独立漂移和被平流，再用 ridged 噪声与红橙调色生成翻滚的暗色熔岩表面。

学习要点：
- 用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。
- 每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。
- mix(bp,p,advection) 是控制 flow noise 粘性和方向感的关键旋钮。
- 倒数调色 base/rz 很适合把暗底噪声变成发光裂缝。
- 它是 nimitz flow-noise 系列的 gradient-advection 版本，适合和 normalized grid swirl 版本对照。
- `sin(noise(p)*7.)` 把普通噪声变成 ridged 裂缝，是熔岩感的重要来源。

练习方向：
- 第一阶段建立标量噪声场。用噪声纹理或程序噪声做基础 noise，并用中心差分估计 `gradn`；输出原始噪声、x/y 梯度、梯度长度和局部方向，确认位移方向来自结构变化。
- 第二阶段旋转梯度形成流向。把梯度旋转 90 度或乘旋转矩阵作为坐标位移方向，和直接沿梯度、随机向量场做对照。旋转梯度更容易产生绕流和卷动，直接梯度更像爬坡扩散。
- 第三阶段拆 octave 坐标。每个 octave 分别维护 `p` 和 `bp` 两套坐标，给它们不同时间速度。`p` 表示被流场拖拽的当前采样系统，`bp` 表示基础参照系统，两者不同步能避免整张噪声一起平移。
- 第四阶段调 advection 强度。调节 `p = mix(bp,p,advection)`，记录从滑动噪声、粘稠流动、强卷曲到局部闪烁的变化。这个参数是 lava 流动黏性的核心旋钮。
- 第五阶段生成 ridged 裂缝。用 `sin(noise*7)` 做亮暗脊线，再用倒数红橙调色生成熔岩裂缝。亮裂缝不是真实发光物理，而是非线性映射把值域拉成强对比。
- 第六阶段拆调色和曝光。分别输出 ridged 值、倒数前颜色、倒数后颜色、clamp 后颜色和最终色彩，观察暗底与亮裂缝如何形成。熔岩观感很依赖动态范围。
- 第七阶段和普通 warp fBM 对照。同样是二维噪声动画，本篇强调梯度驱动平流，而不是只用噪声值扭曲坐标；用相同色板比较两者的流动感。
- 第八阶段写复用边界。它适合火焰、熔岩、电浆和粘性材质的二维动画，不是体积火焰、真实熔岩流体或物理热传导；源码为 CC BY-NC-SA。

### 学习拆解与前端展示补充

- 学习入口应是“gradient-advection flow noise”。这篇不是体积火焰，而是用噪声纹理的梯度场推动多层坐标，得到粘稠熔岩式二维动画。
- 前端应提供 flow 链路视图：原始噪声、`gradn` x/y、旋转后的梯度、每层 `p/bp`、`mix(bp,p,advection)` 前后、ridged 值、倒数调色和最终熔岩色。
- 调试图建议包括 advection 强度扫描、octave 单层贡献、主/次坐标速度差、`sin(noise*7)` 裂缝 mask、`1/rz` 高亮裂缝和普通 fBM warp 对照。
- 可交互参数建议包括 octave 数、梯度旋转角、主坐标速度、基础坐标速度、advection、ridged 频率、倒数调色强度、曝光和 CC BY-NC-SA 授权提示。需要提供“非体积/非流体模拟”标签。
- 前端展示建议：详情页做“熔岩 flow-noise 实验台”，左侧最终动画，右侧显示梯度向量场和 `p/bp` 混合；拖动 advection 时同步解释从滑动噪声到粘稠流动的变化。

## 其他信息

### 可复用技巧

- 用噪声梯度而不是随机向量场做位移，流动方向会更贴近纹理自身结构。
- 每个 octave 使用不同主/次速度，可以避免噪声层同步滑动。
- `mix(bp,p,advection)` 是控制 flow noise 粘性和方向感的关键旋钮。
- 倒数调色 `base/rz` 很适合把暗底噪声变成发光裂缝。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 这是 2D 纹理动画，不是真实体积熔岩。
- 与 `MdlXRS` 是同一系列，应在后续分类中合并为 flow-noise animation 技法组。

### 二次复查记录

Noise animation - Lava 是 nimitz flow noise 系列中很干净的“二维流动熔岩纹理”范例。它没有 raymarch、没有体积积分、没有真实流体求解，而是用噪声梯度驱动多 octave 坐标平流，再用倒数调色得到红橙发光裂缝。教学定位应是 flow noise / animated procedural texture。

`gradn` 通过对 `iChannel0` 噪声纹理做中心差分，得到局部梯度向量。`flow` 中每个 octave 都有两套坐标：`p` 是被位移的当前系统，`bp` 是基础系统。`p += time*.6` 和 `bp += time*1.9` 让主流动和感知流速不同步；`gr = gradn(i*p*.34+time)` 再经过 `makem2(time*6.-(...))` 旋转，成为随位置和时间变化的位移场。

关键旋钮是 `p = mix(bp,p,.77)`。它把被扰动的坐标和基础坐标混合，等价于控制平流强度：值低时纹理更像普通滑动噪声，值高时纹理更像被粘稠流场拖拽。每层 `rz += (sin(noise(p)*7.)*.5+.5)/z` 使用 sinus ridged fBm，产生亮暗裂缝；`z *= 1.4`、`p *= 2.`、`bp *= 1.9` 控制层级尺度。

最后的 `vec3(.2,.07,.01)/rz` 不是常规“值越大越亮”，而是用倒数把某些低值区域变成高亮裂缝，再 `pow(col, vec3(1.4))` 加强暗红对比。源码标注 CC BY-NC-SA 3.0，教学书应提示复用需要遵守非商业和相同方式共享。

### 质量审计记录

审计结论：这篇应归入 nimitz flow-noise series / gradient advection lava texture。它是纯 2D 程序纹理，不是体积火焰或真实熔岩流体；学习价值在“噪声梯度如何变成流动方向”。

教学手册中建议和 `MdlXRS-Noise_animation_-_Flow` 成对讲：本篇用 `gradn` 对噪声纹理做中心差分，再把梯度经 `makem2` 旋转后位移当前 octave 坐标；`p += time*.6` 与 `bp += time*1.9` 分开控制主坐标和感知流速；`p=mix(bp,p,.77)` 是平流强度旋钮；`sin(noise(p)*7.)` 形成 ridged 亮暗，`vec3(.2,.07,.01)/rz` 把暗底变成亮裂缝。

质量边界：源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端分类应标为 animated procedural texture / flow-noise，而不是 fire-volume。
