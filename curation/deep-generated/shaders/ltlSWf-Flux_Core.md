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

## 视觉判断

截图是一个巨大的科幻能量核心/机械管道空间：画面中有重复的灰白结构、蓝色和橙色光带，透视像在无限复杂的能源隧道里飞行。局部细节非常密，靠 glow 和径向结构撑起尺度感。

## 代码理解

核心是 `DistanceToObject(p)`。它先用 `mapSpiralMirror` 把 yz 空间改造成对数螺旋/镜像空间，并用 `animStructure` 在原空间和螺旋空间之间混合。之后通过外半径和内半径切出环壳，再用 `fract(p)-0.5` 做 3D 网格切片和三轴圆柱挖空，形成分形/机械孔洞。

距离场中还加入了伸向中心的 radial struts、随时间脉冲的 spiral glow、旋转 wobble torus 和中心发光柱。全局 `glow`、`glow2`、`glow3` 在距离函数中按接近程度累积，`RayTrace` 命中后再估算法线、环境遮蔽、太阳阴影、锈蚀噪声纹理和红蓝补光。代码还包含非实时高质量 block renderer 选项，用于截图。

## 重写简介

一个 CC0 的科幻能量核心 raymarch shader。它通过螺旋空间重映射、网格切片、三轴圆柱挖空、旋转 torus 和中心 glow 生成复杂机械结构，再用 AO、阴影、锈蚀噪声和多色补光渲染成高速穿越的能源隧道。

## 可复用技巧

- 对数螺旋空间重映射能把普通环壳变成强烈的旋涡/能源核心结构。
- 在 SDF 中同时累积多组 glow，可把几何接近程度转成发光层。
- 三轴圆柱挖空加重复缩放，是制造机械分形孔洞的有效套路。
- 非实时 block renderer 适合为复杂 shader 生成高质量静帧。

## 局限

- 源码标注 CC0。
- 距离函数有许多经验参数和全局 glow 副作用，拆解复用需要耐心整理。
- 图像高度抽象，适合作为“能量核心/隧道”素材，不适合直接表达真实机械结构。

## 二次复查记录

Flux Core 是复杂 SDF 场景组织的强样本：它把空间重映射、重复切片、三轴挖空、中心能量柱、三组 glow 副作用、飞行镜头和截图级非实时渲染选项放在一个 CC0 shader 里。它不是“真实机械建模”，而是用程序空间变换制造机械/能量核心的视觉可信度。

`DistanceToObject` 是核心。开头 `p.yz = mapSpiralMirror(p.yz)` 把 yz 平面改成 log radius + angle 的螺旋镜像空间，再用 `animStructure` 在原空间和螺旋空间之间混合。外半径 `lenXY-outerRad` 与内半径 carve 构成环壳，`grid = -abs(fract(p)-0.5)+slice` 做 3D 切片，随后三轮 `fract(rep*scale)-0.5` 对 xz、xy、yz 三个平面做圆柱挖空，形成机械分形孔洞。

发光来自距离函数内部的全局副作用，而不是后处理 bloom。中心柱 `glow += .../length(orig.yz)`，橙色 wobble torus `glow2 += 0.0015/max(0.03, torus)`，蓝紫 spiral beam `glow3 += 0.0018/max(0.0025, spiral)`。这类写法在纯函数意义上不干净，但对实时 shader 很实用：几何接近程度顺手变成发光强度。

渲染层也值得学：210 步 raymarch，命中后用距离差分法线、近远两级 AO、太阳方向软阴影、高频 noise 扰动 normal、`RustNoise3D` 生成锈蚀纹理，再混红蓝补光和中心 glow。相机被分成多个时间段，从直隧道过渡到螺旋核心；`NON_REALTIME_HQ_RENDER` 还提供 block render、AA 和 motion blur，用于输出高质量静帧。

复用时建议拆成四个模块：空间重映射、机械重复挖空、全局 glow 累积、镜头时间线。源码 CC0，非常适合实验改写，但参数高度经验化，不适合直接当工业机械模型。

## 后续复查重点

- 教学书中和 Alien Core、Dynamism、Hex marching 组成“能量核心/隧道”对照。
- 可补“distance function 中累积 glow 的利弊”说明。
- 前端标签建议补 spiral-space-remap、mechanical-sdf-core、distance-glow-accumulation、cc0-template。
