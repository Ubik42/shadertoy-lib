# 4D Beats

```yaml
id: tfK3Dy
name: 4D Beats
author: mrange
source_url: https://www.shadertoy.com/view/tfK3Dy
local_folder: assets/love-top-1000/000187-tfK3Dy-4D_Beats
render_sample: artifacts/render-samples/tfK3Dy-4D_Beats.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是以中心红色光核为轴的左右对称能量图案，黄色和粉色圆点沿圆环/网格排列，背后有半透明线框和十字红光。左下角显示 `image:music`，说明真实动画依赖音频输入。

画面更像 beat-synced 4D grid/超球投影，而不是普通 2D 音频频谱。当前截图能看出结构，但不能验证完整音乐节奏变化。

## 代码理解

单 Image pass，输入 mp3。源码注释说明 BPM 为 114，并且动画依赖 audio timestamp。`mainImage` 内用 beat 同步时间 `floor(T)+sqrt(F)` 调制旋转和速度，随后在一个 77 步循环中做类似 raymarch/体积累积。

核心距离结构把 3D 坐标反复做反演缩放 `p*=k=9./dot(p,p)`，再取 `length(p.xz/yz/xy)` 和 `length(p)-.2` 一类项，形成多维网格、球点和发光线框。颜色亮度随反演尺度和 beat fade 累积。

## 重写简介

一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。

## 可复用技巧

- 音频 shader 文档要记录 BPM、音频初始化和静态截图限制。
- 反演折叠 `p *= c/dot(p,p)` 能快速制造高维/万花筒式网格。
- beat 时间可用整数拍加小数拍缓动，让运动既同步又有加速感。
- 多个距离项取 min 后累积 glow，适合构造抽象仪表和音乐可视化。

## 局限

- 完整效果依赖音乐播放状态，静态自动截图只能代表某个时刻。
- 单文件短代码语义压缩强，后续拆解需要先重命名时间和距离变量。
- 权利标记为 CC0/creative commons，仍应保留来源。

## 二次复查记录

这条应放在“音频同步抽象视觉 / 4D folding”章节。它不是简单用 `iTime` 做动画，而是直接读取 `iChannelTime[0]` 作为音乐播放时间，并按 BPM 114 把时间换算成 beat 相位。`floor(T)+sqrt(fract(T))` 让每拍开始时运动更快，后半拍逐渐放缓，因此画面节奏会跟音频 timestamp 绑定。

空间结构来自 4D 反演网格。代码把相机 ray 扩展成 `vec4`，分别在 xw、yw、zw 平面旋转，再执行 `p *= 9/dot(p,p)` 的反演放大。随后 `abs(p-round(p))` 把空间折进单位晶格，距离项同时包含三组 2D cross、一个 4D 小球和 box edge，形成中心对称的圆点、线框和网格。

教学时要强调它的静态截图局限：没有音乐初始化时，它会缺失真正的 beat progression。它的价值在于展示“音频时间相位 + 4D 旋转/反演 + glow 累积”如何压缩成极短代码。源码标注 CC0，适合作为可研究的 minishader，但仍要保留原始作者和音乐输入条件。

## 后续复查重点

- 标签建议：音乐可视化、BPM 同步、4D 旋转、反演折叠、晶格 glow、CC0。
- 前端条目应明确显示 `music` 输入，否则用户会误以为静态截图就是完整效果。
- 手册中可用两层图解释：beat 时间函数，以及 4D 点折回单位晶格的过程。

## 质量审计记录

审计结论：这篇应归入 CC0 music-timestamp visualizer / 4D inversion lattice / beat-synced glow accumulation。它是真正使用 `music` 输入的音频时间案例，不是只有音乐元数据的普通动画。

教学手册中建议先讲节拍：BPM 114 对应每秒 1.9 拍，源码直接用 `T = iChannelTime[0] * 1.9`，再把 `floor(T)+sqrt(fract(T))` 作为节拍缓动时间。空间部分把 3D 相机 ray 扩展到 `vec4`，在 xw/yw/zw 平面旋转，用 `p *= 9. / dot(p,p)` 做反演放大，再用 `abs(p-round(p))` 折回单位晶格。距离项混合 2D cross、4D 小球和 box edge，颜色按 `k` 和 beat fade 做 glow 累积。

质量边界：源码注释标注 CC0，但也明确“music may require clicking play/stop to initialize”。前端能力判断应显示 `image:music`，并在静态截图旁提示：没有音频播放时间时无法评估真正的 beat progression。
