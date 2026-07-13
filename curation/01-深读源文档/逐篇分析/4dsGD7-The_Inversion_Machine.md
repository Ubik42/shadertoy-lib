# The Inversion Machine

```yaml
id: 4dsGD7
name: The Inversion Machine
author: Kali
source_url: https://www.shadertoy.com/view/4dsGD7
local_folder: assets/love-top-1000/000227-4dsGD7-The_Inversion_Machine
render_sample: artifacts/render-samples/4dsGD7-The_Inversion_Machine.png
deep_status: reviewed_visual_and_code
```

## 简介

一个带程序化声音的空间反演机器 shader。它用 `p/dot(p,p)` 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。

## 视觉理解

截图是黑白灰的机械隧道，前景横穿一根粗暗杆，中心像一台环状机器向远处重复嵌套。画面有扫描线和胶片噪声，整体像早期 demoscene/工业科幻短片。

## 代码理解与教学拆解

### 当前代码阅读

`de` 直接体现标题里的 inversion。它先计算 `dotp=dot(p,p)`，再做 `p = p/dotp*scale`，把空间按半径平方反演，然后对坐标加时间相位并取 `sin`。距离由 `length(p.yz)-width`、`length(p.xz)-width`、`length(p.xy)-width` 和 `length(p*p*p)-width*.3` 的 min 组成，形成三轴管状/环状结构。

`raymarch` 只 march 到较短距离，但会累积 `st += max(0., .04-d)` 作为靠近结构的发光/雾量。背景、随机闪烁、扫描线和开场淡入都在同一函数里完成。Sound pass 也用一个小型“fractal sound”循环生成噪声、脉冲和启动声，说明它是音画一体的机器片段。

### 教学拆解建议

- 教学书中在“程序声音 shader”章节记录它的 image/sound 双 pass 结构。
- 可补空间反演公式 `p / dot(p,p)` 对形体尺度的直观解释。
- 前端标签建议补 inversion-fractal、industrial-tunnel、distance-glow-accumulation、shader-sound-pass。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。

学习说明：

一个带程序化声音的空间反演机器 shader。它用 `p/dot(p,p)` 反演坐标，再用正弦和三轴管状距离场生成递归机械隧道，配合短距离发光累积、随机扫描线和 fractal sound 做成黑白工业科幻片段。

学习要点：
- `p = p/dot(p,p)*scale` 是球面空间反演，近处和远处互换后再配合周期函数形成递归机器腔体。
- 三轴 `length(p.yz/xz/xy)-width` 管状距离和 `length(p*p*p)` 内部结构共同建立工业隧道骨架。
- raymarch 每步累积 `st += max(0,.04-d)`，靠近距离场但未命中时也能产生 glow/雾量。
- 扫描线、随机闪烁、开场淡入和 60 秒衰减让画面像有限时长的复古机器片段。
- Sound pass 用相似的分形迭代、噪声、pulse 和淡入淡出生成机械声，是 image+sound 的音画一体案例。

练习方向：
- 先做二维/三维格线可视化 `p / dot(p,p)`：用半径色带和同心圆显示近处被推远、远处被拉近的空间反演关系，避免把它误解成普通缩放或镜像。
- 在反演后的坐标里加入三轴管距离 `length(p.yz/xz/xy)-width`，逐层打开 x/y/z 管、内部 `length(p*p*p)` 结构和周期扰动，观察机械隧道骨架如何从少量距离函数里长出来。
- 在 raymarch 中同时保留表面命中和接近度累积 `st += max(0, .04-d)`，分别输出 hit depth、step count、glow accumulator 和最终色，比较“真正打到表面”和“擦过结构产生体积亮度”的区别。
- 把扫描线、随机闪烁、开场淡入和 60 秒衰减做成独立后期层；先固定空间不动，再逐步加入时间包装，观察复古机器感来自几何、glow 还是后期节奏。
- 写一个简化 Sound pass，用相同的分形迭代、pulse、滤波和淡入淡出生成机械声，并把视觉强度或时间包络映射到声音参数，整理成 image+sound 同主题构造案例。
- 增加反演参数扫描。调整反演 scale、dot bias、管道宽度和周期函数频率，保存从规整机械管、递归腔体到噪声混沌的变化序列，帮助理解反演公式如何控制空间尺度。
- 做音画同步剖面。把 sound 的脉冲包络、启动噪声和视觉 fade/scanline 画在同一时间轴上，说明它是同主题声音设计，不是简单把图像亮度转成音频。
- 分类时标注为“空间反演分形 + 距离 glow + 程序声音”，同时记录源码未见明确许可；教学可讲公式和结构，工程复用应重写核心实现。
- 增加 inversion transform inspector。显示原始坐标、反演中心/半径、反演后坐标、尺度因子、重复/折叠前后局部距离和靠近奇异点时的距离变化。
- 做 machine geometry layer stack。分别展示三轴管道、内部尖锐结构、周期正弦扰动、材质灰阶和扫描线包装，区分“反演数学”与“工业机械感”各自贡献。
- 建 raymarch stability panel。记录反演后距离估计、步长缩放、靠近原点时的保守步进、最大步数、漏采/过曝风险和法线差分误差。
- 做视觉语义对照。关闭反演、只保留管状骨架、只保留距离 glow、打开扫描线/闪烁/声音四版，说明复杂机器感来自坐标变换、glow 累积和复古后期叠加。
- 前端展示建议：提供 inversion-coordinate viewer、distance-scale/stability graph、geometry-layer toggles、material/glow peel、sound-envelope timeline、singularity warning 和“反演空间机器非普通机械模型”提示。

## 其他信息

### 可复用技巧

- 空间反演加三轴管距离能用很少代码制造深层机械隧道。
- 靠近距离场时累积一个 glow 标量，可以让非命中区域也有体积亮度。
- 随机扫描线和开场淡入适合强化复古机器感。
- 声音 pass 可复用同一分形/随机思想，让视觉主题和音色一致。

### 局限

- 源码中未看到明确许可声明。
- 黑白扫描线是风格选择，不代表材质真实。
- 分类时应标为 inversion fractal / industrial tunnel / shader sound。

### 二次复查记录

The Inversion Machine 是“空间反演 + 工业隧道 + 程序声音”的音画一体 shader。它的视觉结构非常少，但 `p/dot(p,p)` 反演会把近处/远处空间互换，配合三轴管状距离场得到递归机器腔体。教学时应放在 inversion fractal / shader sound，而不是普通 SDF tunnel。

`de` 是标题的核心。它先计算 `dotp=dot(p,p)`，再把 `p` 变为 `p/dotp*scale`，这是球面反演：靠近原点的点会被推到远处，远处会压回内部。随后 `p=sin(p+vec3(...))` 把反演空间周期化，距离取三组 `length(p.yz/xz/xy)-width` 的 min，再加 `length(p*p*p)-width*.3` 作为更尖锐的内部结构。最后乘 `dotp/scale` 把距离尺度拉回原空间。

`raymarch` 只推进到 `totdist>2`，但每步累积 `st += max(0., .04-d)`。这让没有真正命中的近距离区域也会产生 glow/雾感。命中时用 `normal` 和 `light` 计算灰阶 diffuse/specular；未命中时使用背景 radial glow。随机变量 `ra/rab/rac/ral` 控制噪声、扫描线、闪烁和早期淡入，`clamp(60.-iTime,0.,1.)` 让作品本身像一个有限时长的机器片段。

Sound pass 使用同一类分形/随机思路：`x=1.3/abs(x)-1.` 迭代 23 次得到尖锐混沌信号，再叠加左右声道随机噪声、指数衰减 pulse、启动噪声和 60 秒衰减。它不是从视觉 pass 采样声音，而是在声音 pass 中重新生成同主题的机械噪声。前端如果只播放图像会丢失一部分作品设计。

### 质量审计记录

审计结论：这篇应归入 inversion fractal tunnel / shader sound pass。它是音画一体的小型工业机器片段，视觉核心是 `p/dot(p,p)` 空间反演，声音核心是独立 sound pass 中的 fractal noise。

教学手册中建议把 image 与 sound 分别讲：Image 的 `de` 用 `dotp=dot(p,p)`、`p=p/dotp*scale` 做球面反演，再用 `sin(p+...)` 周期化空间，三轴管距离和 `length(p*p*p)` 生成机器腔体；`raymarch` 只追到短距离，但用 `st+=max(0,.04-d)` 累积靠近距离场的 glow，叠加扫描线、随机闪烁和 60 秒淡出。Sound pass 的 `mainSound` 通过 `x=1.3/abs(x)-1` 迭代、随机噪声、pulse 和启动噪声构造同主题机械声。

质量边界：源码未见明确许可证。前端如果只展示画面会漏掉作品设计的一半，应在运行能力里标为 image+sound；教学书中把它放到程序声音章节。
