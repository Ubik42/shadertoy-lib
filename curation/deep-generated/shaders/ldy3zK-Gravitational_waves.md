# Gravitational waves

```yaml
id: ldy3zK
name: Gravitational waves
author: tomkh
source_url: https://www.shadertoy.com/view/ldy3zK
local_folder: assets/love-top-1000/000135-ldy3zK-Gravitational_waves
thumbnail: assets/love-top-1000/000135-ldy3zK-Gravitational_waves/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_wave_feedback_blackholes
draft_source: curation/generated/shaders/ldy3zK-Gravitational_waves.md
```

## 视觉判断

画面是星云背景中的双黑洞/引力波环。中心两个黑色圆形天体周围有玻璃状环形扭曲，背景是红蓝星场，整体像引力透镜、水波和黑洞合并的视觉化混合。原始描述提示约 16 秒后 collapse。

原始标签包括：ripples, water, blackhole, gravitationalwaves。

## 代码理解

这是 Buffer A + Image 的反馈波动 shader。Buffer A 基于 Hugo Elias 水波教程式的离散波方程：读取当前像素上一帧状态 `c.x` 与前一状态 `c.y`，再取上下左右四邻居 `p10/p01/p21/p12`，用 `-(p11-.5)*2. + (neighbors - 2.)` 更新波高并乘 `.99` 阻尼。两个随时间旋转的 source 通过 `smoothstep()` 注入，模拟双黑洞激发的波纹。边界像素复制邻近值，减少边缘破坏。

Image pass 先从 Buffer A 的左右/上下差分得到 `grad`，把它当假法线/位移，用来扰动 Kali stars 体积星场采样方向。`kali_stars()` 是折叠迭代星云函数，给出背景星云；波面 gradient 再参与漫反射和高光。最后根据同样的双黑洞 source mask 把中心区域压黑，形成黑洞吞噬感。鼠标按下时会以鼠标为中心放大查看。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:buffer self-feedback | 0:4dXGR8 |

## 重写简介

一个把水波反馈用于引力波视觉化的 shader。Buffer A 运行二维波动方程，两个移动 source 代表双黑洞扰动；Image pass 用波高梯度折射/扰动 Kali 星场，再把 source 区域压黑，形成双黑洞和环形引力波效果。

## 可复用技巧

- 经典水波方程 feedback 可以复用到引力波、声波、冲击波等抽象效果。
- 将高度场梯度当作背景采样扰动，是低成本折射/透镜视觉化方法。
- 同一 source mask 同时驱动波动注入和黑洞遮罩，可保证视觉结构一致。
- 双通道存当前/上一状态，是单 buffer 波动模拟常见做法。

## 局限

- 这是视觉化，不是广义相对论或真实引力波模拟。
- Buffer A 初始和边界处理简单，长时间运行可能有数值耗散。
- 黑洞区域只是屏幕空间 mask，没有真实光线弯曲或吸积盘物理。

## 二次复查记录

这篇适合放在“二维波动反馈 / 物理概念视觉化”的章节。它把经典水波方程借用来表现双黑洞引力波，所以教学上要先讲清楚：算法是水波高度场，不是广义相对论模拟；但作为视觉语言，它能很好展示“中心扰动 -> 环形波传播 -> 背景折射”的链路。

`Buffer A` 用单张 RGBA buffer 保存两帧状态。上一帧当前高度在 `c.x`，再上一帧在 `c.y`；更新时取上下左右四邻居 `p10/p01/p21/p12`，使用 `d += -(p11-.5)*2. + (neighbors - 2.)` 这种离散波方程形式，再乘 `.99` 做阻尼。最后写 `vec4(d, c.x, 0, 0)`，把当前高度推到 x，旧高度推到 y。

扰动源由两个移动 smoothstep 圆盘组成。`dpos = vec2(cos(phase),sin(phase))*scale*dist` 控制双源绕行，两个源大小不同，叠加到波高里。原描述里 16 秒左右 collapse 的观感，也来自这套源位置随 `cos(t*.03)` 改变后的靠近与重叠。

`Image` pass 不直接显示灰度波高，而是用 Buffer A 的左右/上下差分得到 `grad`，把它当假法线/折射方向扰动 Kali stars 星云采样。随后用同一个双源 mask 把黑洞区域压黑，并用 gradient 做 diffuse/specular。这样波动场既影响背景扭曲，也影响表面光泽，视觉结构保持一致。

手册中可把它和 `Sand Rain`、`Biological Particles` 放在反馈模拟路线里对照：`Sand Rain` 保存粒子位置/速度，`Biological Particles` 保存速度和扩散场，本篇保存当前/上一帧波高。三者都是“纹理即状态”的不同形态。

## 后续复查重点

- 做 Buffer A 波高灰度图和最终星场扰动对照。
- 记录 16 秒前后的 collapse 动态，静态截图难以表达。
- 与 Wave Propagation Effect 和其他 feedback wave 条目建立算法链路。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/ldy3zK-Gravitational_waves.md`
- Local folder: `assets/love-top-1000/000135-ldy3zK-Gravitational_waves`
- Thumbnail: `assets/love-top-1000/000135-ldy3zK-Gravitational_waves/thumbnail.jpg`

## 质量审计记录

审计结论：这是用二维水波 feedback 方程视觉化双黑洞/引力波的案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / wave feedback visualization 节点，而不是真实广义相对论模拟。

教学拆解应分两层：Buffer A 用双通道保存当前/上一帧波高，读取四邻居执行离散波方程并加入阻尼，两个旋转 source 负责持续激发波纹；Image pass 对 Buffer A 做梯度差分，把它当折射/法线扰动 Kali stars 背景，并用同一 source mask 压黑黑洞区域。这样能讲清“状态纹理 -> 波高 -> 梯度 -> 背景扭曲”的链路。

质量边界：黑洞和 collapse 只是屏幕空间视觉隐喻，没有真实光线弯曲或引力波物理。手册中应配 Buffer A 灰度波高图和最终星场图对照。
