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

## 简介

一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。

## 视觉理解

截图是以中心红色光核为轴的左右对称能量图案，黄色和粉色圆点沿圆环/网格排列，背后有半透明线框和十字红光。左下角显示 `image:music`，说明真实动画依赖音频输入。

画面更像 beat-synced 4D grid/超球投影，而不是普通 2D 音频频谱。当前截图能看出结构，但不能验证完整音乐节奏变化。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入 mp3。源码注释说明 BPM 为 114，并且动画依赖 audio timestamp。`mainImage` 内用 beat 同步时间 `floor(T)+sqrt(F)` 调制旋转和速度，随后在一个 77 步循环中做类似 raymarch/体积累积。

核心距离结构把 3D 坐标反复做反演缩放 `p*=k=9./dot(p,p)`，再取 `length(p.xz/yz/xy)` 和 `length(p)-.2` 一类项，形成多维网格、球点和发光线框。颜色亮度随反演尺度和 beat fade 累积。

### 教学拆解建议

- 标签建议：音乐可视化、BPM 同步、4D 旋转、反演折叠、晶格 glow、CC0。
- 前端条目应明确显示 `music` 输入，否则用户会误以为静态截图就是完整效果。
- 手册中可用两层图解释：beat 时间函数，以及 4D 点折回单位晶格的过程。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。

学习说明：

一个音频同步的 4D 网格发光 shader。它用 BPM 驱动时间相位，在反演折叠空间里累积球点、圆环和轴线 glow，生成随节拍展开的对称能量结构。

学习要点：
- 这条是真正使用 `music` 时间输入的节拍视觉，不是只有背景音乐槽的普通动画。
- BPM 114 被换算成 `iChannelTime[0] * 1.9`，再用 `floor(T)+sqrt(fract(T))` 做每拍内的缓动。
- 相机 ray 被扩展到 `vec4` 并在 xw/yw/zw 平面旋转，形成 4D 旋转的空间基础。
- `p *= 9./dot(p,p)` 反演放大与 `abs(p-round(p))` 晶格折叠共同制造高维网格/万花筒结构。
- 2D cross、4D 小球、box edge 等距离项被合成并累积 glow，得到随节拍展开的发光结构。

练习方向：
- 用固定 BPM 和 `iChannelTime[0]` 写一个 beat phase 显示器，把整数拍、小数拍、缓动拍和当前小节编号分别画在屏幕角落，先确认音乐时间输入确实可用。
- 实现 `floor(T)+sqrt(fract(T))`、线性拍、smoothstep 拍和带停顿的 stepped 拍四种时间函数，用同一个旋转物体对比节奏冲击、加速度变化和镜头晕动感。
- 在 2D 平面中先做 `p *= c/dot(p,p)` 反演折叠并显示半径热力图，再扩展到 3D/`vec4` 旋转，逐步理解“距离接近原点时被放大”的空间来源。
- 将 cross、4D 小球点阵、box edge 三类距离项分别输出为黑白 mask，再组合成 glow 累积，记录每一类结构在音乐节拍中承担的是骨架、节点还是边缘高光。
- 做一版无音频 fallback：用 `iTime` 模拟 BPM，同时在前端标注 music 初始化状态，避免静态截图或未授权音频环境误判为 shader 本身失效。
- 做同步误差测试。把 `iChannelTime[0]` 与 `iTime` 同时输出成曲线，暂停/恢复音乐后观察二者是否漂移。真正的节拍视觉要以音乐时间为准，fallback 只能用于无音频预览。
- 做 glow 预算测试。分别调节距离项权重、累积步数、tonemap 和节拍 fade，记录亮度如何从结构清晰变成整屏过曝。4D lattice 的学习重点是结构随拍展开，不是单纯堆亮。
- 迁移到其它 renderer 时，把音频时间、BPM 参数、`vec4` 旋转和 glow 累积拆成独立模块，先跑固定时间回放，再接真实音频流做同步误差检查。分类上应标为 music timestamp visualizer，而不是 Sound pass 合成声音。

## 其他信息

### 可复用技巧

- 音频 shader 文档要记录 BPM、音频初始化和静态截图限制。
- 反演折叠 `p *= c/dot(p,p)` 能快速制造高维/万花筒式网格。
- beat 时间可用整数拍加小数拍缓动，让运动既同步又有加速感。
- 多个距离项取 min 后累积 glow，适合构造抽象仪表和音乐可视化。

### 局限

- 完整效果依赖音乐播放状态，静态自动截图只能代表某个时刻。
- 单文件短代码语义压缩强，后续拆解需要先重命名时间和距离变量。
- 权利标记为 CC0/creative commons，仍应保留来源。

### 二次复查记录

这条应放在“音频同步抽象视觉 / 4D folding”章节。它不是简单用 `iTime` 做动画，而是直接读取 `iChannelTime[0]` 作为音乐播放时间，并按 BPM 114 把时间换算成 beat 相位。`floor(T)+sqrt(fract(T))` 让每拍开始时运动更快，后半拍逐渐放缓，因此画面节奏会跟音频 timestamp 绑定。

空间结构来自 4D 反演网格。代码把相机 ray 扩展成 `vec4`，分别在 xw、yw、zw 平面旋转，再执行 `p *= 9/dot(p,p)` 的反演放大。随后 `abs(p-round(p))` 把空间折进单位晶格，距离项同时包含三组 2D cross、一个 4D 小球和 box edge，形成中心对称的圆点、线框和网格。

教学时要强调它的静态截图局限：没有音乐初始化时，它会缺失真正的 beat progression。它的价值在于展示“音频时间相位 + 4D 旋转/反演 + glow 累积”如何压缩成极短代码。源码标注 CC0，适合作为可研究的 minishader，但仍要保留原始作者和音乐输入条件。

### 质量审计记录

审计结论：这篇应归入 CC0 music-timestamp visualizer / 4D inversion lattice / beat-synced glow accumulation。它是真正使用 `music` 输入的音频时间案例，不是只有音乐元数据的普通动画。

教学手册中建议先讲节拍：BPM 114 对应每秒 1.9 拍，源码直接用 `T = iChannelTime[0] * 1.9`，再把 `floor(T)+sqrt(fract(T))` 作为节拍缓动时间。空间部分把 3D 相机 ray 扩展到 `vec4`，在 xw/yw/zw 平面旋转，用 `p *= 9. / dot(p,p)` 做反演放大，再用 `abs(p-round(p))` 折回单位晶格。距离项混合 2D cross、4D 小球和 box edge，颜色按 `k` 和 beat fade 做 glow 累积。

质量边界：源码注释标注 CC0，但也明确“music may require clicking play/stop to initialize”。前端能力判断应显示 `image:music`，并在静态截图旁提示：没有音频播放时间时无法评估真正的 beat progression。
