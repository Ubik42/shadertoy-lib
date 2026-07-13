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

## 简介

一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。

## 视觉理解

截图是高饱和的演出视觉：粉紫、蓝白和黑白条纹空间中有一个中心球/洞状结构，周围像旋转镜面隧道和舞台灯光。画面明显是音乐会/派对 VJ 风格。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，源码标注 CC0，并说明是 @party online 2020 concert visuals，约 1 小时写成。时间以 `bpm=125` 转成 beat time：`bpt=iTime/60*bpm`，随后 `bp` 用当前 beat 的 sin pulse 与线性 bpt 混合，形成音乐节奏驱动的时间变量 `t`。

`scene(p)` 是 SDF/反射场的核心。`comp(p)` 先对 `p` 做 `asin(sin(p)*.9)` 周期折叠，再 `length(p)-1` 得到重复球状结构。`d1/d2/d3` 是三个不同旋转偏移的 comp，经过 `smin` 组合。`wrot(vec4)` 做四维旋转/混合，`doodad` 是对 `p4` 绝对值、wrot 和 box 距离组合出的中心结构；`lazors` 是另一个周期折叠后 yz 平面中的激光管距离。

主循环最多 80 步 raymarch。命中后并不总是停下：若满足条纹/结构条件，会计算 normal 并把 ray 反射，`atten` 按入射角衰减，继续前进。这让场景有镜面隧道和多次反射的感觉。循环中还根据 `lazors` 和 `doodad` 距离累积 `glo`、`dlglo`，形成激光和中心物体 glow。

最终材质色按 `d1/d2` 的 sin 变化混合红蓝紫，laser 命中直接给高亮白色；再混入 fog、glow、反射颜色扰动和 sqrt/smoothstep 后处理。

### 教学拆解建议

- 标签建议：VJ visuals、BPM time、reflective raymarch、laser glow、4D rotation、CC0。
- 手册中建议写出 `beat time -> scene modulation -> ray reflection -> glow accumulation`。
- 可标注“固定 BPM/无真实音频输入”，和 Waves Remix 的音频纹理驱动区分。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。

学习说明：

一个 CC0 的演出 VJ raymarch shader。它用 beat time 驱动四维旋转结构、周期折叠球场和激光管，并在命中时按条件继续反射 ray，同时累积 glow 与 fog，形成高饱和音乐会视觉。

学习要点：
- VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。
- 命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。
- 在 march 中累积基于距离的 glow，可强化 laser/舞台灯效果。
- asin(sin()) 周期折叠能快速产生重复光滑空间结构。

练习方向：
- 第一阶段用固定 `bpm=125` 把秒数转成 beat time，再实现 beat pulse、bar counter 和线性时间的混合变量；调试输出 beat 相位，确认节奏控制独立于真实音频输入。
- 第二阶段分别实现 `asin(sin())` 周期折叠球场、4D rotation doodad 和 yz 平面激光管，逐项显示距离、材质 id 和发光权重；先把舞台元素拆开看。
- 第三阶段在 raymarch 循环里累积基于距离的 laser/center glow，比较表面命中高亮、march 内雾化高亮和纯后期 bloom 的差异，理解 VJ 视觉为什么常在步进中累积光。
- 第四阶段命中后按材质条件反射 ray 并继续 marching，观察单 pass 镜面隧道感如何形成；记录反射次数、能量衰减和过曝压缩对画面稳定性的影响。
- 第五阶段做 beat-driven 场景切换：每 4/8/16 拍改变颜色、相机、折叠尺度或 laser 强度，观察固定 BPM 如何组织演出段落。
- 第六阶段做无音频输入的 VJ 模板：BPM 控制场景调制、颜色、glow、相机和切换节奏，但明确它是固定节奏自走视觉，不是 mic/musicstream 驱动。
- 第七阶段和真正音频纹理驱动案例对照，同一视觉参数分别由固定 beat、FFT bass、mic amplitude 驱动，记录响应差异。
- 第八阶段教学文档中标注 CC0 和边界；本条适合学习 beat time、反射 raymarch、laser glow 和演出向后期压缩。

## 其他信息

### 可复用技巧

- VJ shader 可直接以 BPM beat time 作为主时间轴，而不是连续秒数。
- 命中后按材质条件继续反射，是单 pass 做镜面隧道的紧凑技巧。
- 在 march 中累积基于距离的 glow，可强化 laser/舞台灯效果。
- `asin(sin())` 周期折叠能快速产生重复光滑空间结构。

### 局限

- 代码为演出快速写作，变量语义压缩，维护成本较高。
- 没有真实音频输入，只是按固定 BPM 自走。
- 高度依赖后处理压缩，局部容易过曝。

### 二次复查记录

这条应放进“现场/VJ shader：BPM 时间轴、反射 raymarch 与 march 内 glow 累积”章节。它用 `bpm=125` 把 `iTime` 转为 beat time，`bp` 再混合 beat pulse 和线性时间，驱动 `scene` 中的四维旋转、周期折叠和中心结构变化。它是音乐会自走视觉，不依赖真实音频纹理。

`scene` 由三类距离组成：`comp` 对空间做 `asin(sin(p)*.9)` 周期折叠并形成重复球状结构；`doodad` 通过 `wrot` 的四维旋转和 box-like 距离生成中心对象；`lazors` 在折叠后的 yz 平面生成激光管。主循环 raymarch 时同时累积 `glo` 和 `dlglo`，让激光和中心物体即使未直接命中也有光雾。

特殊之处是命中后不一定终止。满足条纹/结构条件时，它求 normal、衰减 `atten`，再 `reflect` ray 继续推进，形成镜面隧道感。手册中适合把它作为 VJ 快速创作案例：技术目标是节奏、反射、glow 和饱和色，而不是可维护几何系统。

### 质量审计记录

审计结论：这是 CC0 的 VJ/party concert 自走视觉案例。它没有真实音频输入，而是用固定 BPM 时间轴驱动场景，适合放在现场视觉/节奏 shader 章节。

教学拆解应按 `beat time -> scene modulation -> reflective march -> glow` 讲：`bpm=125` 把时间转成 beat，`scene` 中的周期折叠、4D rotation、doodad 和 lazors 随节奏变化；raymarch 命中后可按条件反射继续走，循环中累积 laser/center glow，最终由高饱和色和 fog 包装成演出视觉。

质量边界：代码为快速演出写作，变量语义压缩；无真实音频纹理。手册中应和 Waves Remix 区分：一个固定 BPM 自走，一个读音频输入。
