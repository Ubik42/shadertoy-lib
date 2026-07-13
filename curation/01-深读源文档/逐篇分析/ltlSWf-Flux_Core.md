# Flux Core

```yaml
id: ltlSWf
name: Flux Core
author: otaviogood
source_url: https://www.shadertoy.com/view/ltlSWf
local_folder: assets/love-top-1000/000243-ltlSWf-Flux_Core
render_sample: artifacts/render-samples/ltlSWf-Flux_Core.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。

## 视觉理解

截图是一个巨大的科幻能量核心/机械管道空间：画面中有重复的灰白结构、蓝色和橙色光带，透视像在无限复杂的能源隧道里飞行。局部细节非常密，靠 glow 和径向结构撑起尺度感。

## 代码理解与教学拆解

### 当前代码阅读

核心是 `DistanceToObject(p)`。它先用 `mapSpiralMirror` 把 yz 空间改造成对数螺旋/镜像空间，并用 `animStructure` 在原空间和螺旋空间之间混合。之后通过外半径和内半径切出环壳，再用 `fract(p)-0.5` 做 3D 网格切片和三轴圆柱挖空，形成分形/机械孔洞。

距离场中还加入了伸向中心的 radial struts、随时间脉冲的 spiral glow、旋转 wobble torus 和中心发光柱。全局 `glow`、`glow2`、`glow3` 在距离函数中按接近程度累积，`RayTrace` 命中后再估算法线、环境遮蔽、太阳阴影、锈蚀噪声纹理和红蓝补光。代码还包含非实时高质量 block renderer 选项，用于截图。

### 教学拆解建议

- 教学书中和 Alien Core、Dynamism、Hex marching 组成“能量核心/隧道”对照。
- 可补“distance function 中累积 glow 的利弊”说明。
- 前端标签建议补 spiral-space-remap、mechanical-sdf-core、distance-glow-accumulation、cc0-template。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。

学习说明：

一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。

学习要点：
- 这篇是 CC0 的 spiral space remap + mechanical SDF core 综合模板，适合拆成模块学习。
- `mapSpiralMirror` 把 yz 平面改成 log radius + angle 的螺旋镜像空间，再通过 `animStructure` 与原空间混合。
- 外半径和内半径先形成主体环壳，后续网格切片和圆柱挖空都在这个空间骨架上发生。
- `fract` 网格切片与 xz/xy/yz 三轴 cylinder carve 组合，制造机械分形孔洞。
- `glow/glow2/glow3` 在距离函数内部按中心柱、wobble torus、spiral beam 接近程度累积，是全局副作用式 glow。
- 渲染层的多级 AO、soft shadow、RustNoise3D、红蓝补光和飞行镜头让抽象距离场读成能源核心。
- `NON_REALTIME_HQ_RENDER` 的 block render、AA 和 motion blur 适合为高密度 shader 输出静帧。

练习方向：
- 先只实现一个环壳距离场，再加入 `mapSpiralMirror`，观察普通环如何变成螺旋核心，并输出变换前后坐标调试色。
- 加入 `fract` 网格切片和三轴圆柱挖空，分别显示每一轴 carve 对机械孔洞的贡献；先看 xz、xy、yz 单轴，再看三轴合成。
- 把 `glow/glow2/glow3` 改成显式返回的累积结构，比较全局副作用写法和工程化写法；教学版本应让距离、材质和发光数据更清楚。
- 分别开启中心柱 glow、torus glow、spiral beam glow，记录三组发光层的视觉职责；中心负责核心，torus 负责机械环，spiral beam 负责运动方向。
- 分层加入 AO、soft shadow、RustNoise3D、红蓝补光和雾，观察能源隧道从灰模到静帧质感的建立过程。
- 实现一个低实时版和高质量静帧版，比较步数、AA、motion blur、block render 与画面稳定性的取舍；高密度 shader 应明确输出目标。
- 作为 CC0 模板复用时先拆参数和副作用；它适合做能量核心/隧道素材，不适合表达真实机械结构或严格 SDF 建模范式。
- 文档中归为 spiral space remap + mechanical SDF core 综合模板，强调视觉工程结构而非物理机械系统。
- 做空间重映射网格图：在 yz 平面画规则网格，再显示 `mapSpiralMirror` 后的网格和 `animStructure` 混合中的中间状态。Flux Core 的第一层复杂度来自坐标被改写，不是几何突然变多。
- 将 `DistanceToObject` 拆成调试返回结构：主体环壳距离、切片距离、三轴 carve 距离、strut 距离、torus 距离、spiral beam 距离、材质 ID 和三组 glow。教学版本应牺牲短代码，换取可解释性。
- 建立相机时间线表：每个时间段的镜头位置、运动方向、结构混合参数、核心可见度和 motion blur 需求。能量隧道类 shader 的镜头路径会强烈影响尺度感。
- 做副作用风险实验：同一像素多次调用距离函数求法线/AO 时，观察全局 `glow` 累积是否被重复污染；然后改成显式返回 glow 的版本对比。距离函数内部累积 glow 很实用，但要知道工程风险。
- 前端展示建议提供“实时低步数”和“HQ 静帧”两个 preset，并显示步数、AA、motion blur、block render 开关。这个案例适合教同一 shader 面向预览和出片的两套参数。

## 其他信息

### 可复用技巧

- 对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。
- 在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。
- 三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效套路。
- 非实时 block renderer 适合为复杂 shader 生成高质量静帧。

### 局限

- 源码标注 CC0。
- 距离函数有许多经验参数和全局 glow 副作用，拆解复用需要耐心整理。
- 图像高度抽象，适合作为“能量核心/隧道”素材，不适合直接表达真实机械结构。

### 二次复查记录

Flux Core 是复杂 SDF 场景组织的强样本：它把空间重映射、重复切片、三轴挖空、中心能量柱、三组 glow 副作用、飞行镜头和截图级非实时渲染选项放在一个 CC0 shader 里。它不是“真实机械建模”，而是用程序空间变换制造机械/能量核心的视觉可信度。

`DistanceToObject` 是核心。开头 `p.yz = mapSpiralMirror(p.yz)` 把 yz 平面改成 log radius + angle 的螺旋镜像空间，再用 `animStructure` 在原空间和螺旋空间之间混合。外半径 `lenXY-outerRad` 与内半径 carve 构成环壳，`grid = -abs(fract(p)-0.5)+slice` 做 3D 切片，随后三轮 `fract(rep*scale)-0.5` 对 xz、xy、yz 三个平面做圆柱挖空，形成机械分形孔洞。

发光来自距离函数内部的全局副作用，而不是后处理 bloom。中心柱 `glow += .../length(orig.yz)`，橙色 wobble torus `glow2 += 0.0015/max(0.03, torus)`，蓝紫 spiral beam `glow3 += 0.0018/max(0.0025, spiral)`。这类写法在纯函数意义上不干净，但对实时 shader 很实用：几何接近程度顺手变成发光强度。

渲染层也值得学：210 步 raymarch，命中后用距离差分法线、近远两级 AO、太阳方向软阴影、高频 noise 扰动 normal、`RustNoise3D` 生成锈蚀纹理，再混红蓝补光和中心 glow。相机被分成多个时间段，从直隧道过渡到螺旋核心；`NON_REALTIME_HQ_RENDER` 还提供 block render、AA 和 motion blur，用于输出高质量静帧。

复用时建议拆成四个模块：空间重映射、机械重复挖空、全局 glow 累积、镜头时间线。源码 CC0，非常适合实验改写，但参数高度经验化，不适合直接当工业机械模型。

### 质量审计记录

审计结论：这篇应作为 spiral space remap + mechanical SDF core 的综合模板。它不是机械模型还原，而是把对数螺旋空间、环壳切割、重复网格挖空、三组距离 glow 和飞行镜头组合成能源隧道的高密度视觉。

教学手册中建议把 `DistanceToObject` 分解成四段：`mapSpiralMirror` 把 yz 平面改成螺旋镜像坐标；外/内半径形成主体环壳；`fract` 网格和三轴 cylinder carve 生成机械孔洞；中心柱、wobble torus、spiral beam 在距离函数里同步累积 `glow/glow2/glow3`。渲染层再用 210 步 raymarch、距离差分法线、多级 AO、软阴影、RustNoise3D 和红蓝补光完成静帧质感。

质量边界：源码 CC0，适合做可读化改写和实验模板；但全局 glow 副作用和大量经验参数会让距离函数不够纯净。教学书中应明确它是“视觉工程结构”样本，不是物理机械或严格 SDF 建模范式。
