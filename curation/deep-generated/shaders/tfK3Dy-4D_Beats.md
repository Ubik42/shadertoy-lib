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
