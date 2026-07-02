# @Party Concert Visuals 2020

```yaml
id: WtscW4
name: "@Party Concert Visuals 2020"
author: blackle
source_url: https://www.shadertoy.com/view/WtscW4
local_folder: assets/love-top-1000/000156-WtscW4-_Party_Concert_Visuals_2020
render_sample: artifacts/render-samples/WtscW4-_Party_Concert_Visuals_2020.png
deep_status: reviewed_visual_and_code_cc0
```

## 视觉判断

截图是高饱和的演出视觉：粉紫、蓝白和黑白条纹空间中有一个中心球/洞状结构，周围像旋转镜面隧道和舞台灯光。画面明显是音乐会/派对 VJ 风格。

## 代码理解

单 Image pass，源码标注 CC0，并说明是 @party online 2020 concert visuals，约 1 小时写成。时间以 `bpm=125` 转成 beat time：`bpt=iTime/60*bpm`，随后 `bp` 用当前 beat 的 sin pulse 与线性 bpt 混合，形成音乐节奏驱动的时间变量 `t`。

`scene(p)` 是 SDF/反射场的核心。`comp(p)` 先对 `p` 做 `asin(sin(p)*.9)` 周期折叠，再 `length(p)-1` 得到重复球状结构。`d1/d2/d3` 是三个不同旋转偏移的 comp，经过 `smin` 组合。`wrot(vec4)` 做四维旋转/混合，`doodad` 是对 `p4` 绝对值、wrot 和 box 距离组合出的中心结构；`lazors` 是另一个周期折叠后 yz 平面中的激光管距离。

主循环最多 80 步 raymarch。命中后并不总是停下：若满足条纹/结构条件，会计算 normal 并把 ray 反射，`atten` 按入射角衰减，继续前进。这让场景有镜面隧道和多次反射的感觉。循环中还根据 `lazors` 和 `doodad` 距离累积 `glo`、`dlglo`，形成激光和中心物体 glow。

最终材质色按 `d1/d2` 的 sin 变化混合红蓝紫，laser 命中直接给高亮白色；再混入 fog、glow、反射颜色扰动和 sqrt/smoothstep 后处理。

## 重写简介

一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。

## 可复用技巧

- VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。
- 命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。
- 在 march 中累积基于距离的 glow，可强化 laser/舞台灯效果。
- `asin(sin())` 周期折叠能快速产生重复光滑空间结构。

## 局限

- 代码为演出快速写作，变量语义压缩，维护成本较高。
- 没有真实音频输入，只是按固定 BPM 自走。
- 高度依赖后处理压缩，局部容易过曝。
