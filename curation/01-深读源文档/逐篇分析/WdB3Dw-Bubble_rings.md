# Bubble rings

```yaml
id: WdB3Dw
name: Bubble rings
author: tdhooper
source_url: https://www.shadertoy.com/view/WdB3Dw
local_folder: assets/love-top-1000/000328-WdB3Dw-Bubble_rings
thumbnail: assets/love-top-1000/000328-WdB3Dw-Bubble_rings/thumbnail.jpg
render_sample: artifacts/render-samples/WdB3Dw-Bubble_rings.png
deep_status: reviewed_visual_and_code_4d_clifford_torus_projection
```

## 简介

一个用 stereographic projection 渲染 4D Clifford torus 的泡泡环 shader。它把 3D raymarch 点反投影到 4D，旋转后计算 Clifford torus 距离，再与球形边界平滑相交，配合光谱调色和 glow 形成彩虹透明环面。

## 视觉理解

截图是一个彩虹色透明泡泡环。中心像扭转的环面，外侧有球形外壳和亮黄色边缘，颜色在紫、青、绿、粉之间平滑变化，背景干净，重点是 4D 几何投影带来的不寻常拓扑形状。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是“Clifford torus intersected with a sphere”。`inverseStereographic` 把 3D 点映射到 4D 超球坐标，并返回缩放因子 `k`。`fTorus` 在 4D 中比较 `xy` 与 `zw` 两组长度，得到 Clifford torus 的距离感；`fixDistance` 用 stereographic 缩放因子修正距离，使 4D 投影后的 raymarch 步长更可用。

`map` 先把 3D 点投影到 4D，随时间旋转 `p4.zy` 与 `p4.xw` 两个 4D 平面，再对 torus 距离取绝对值变成厚壁结构，最后用 smooth max 与 3D 球相交/裁切。主循环故意用较低步数穿过模型并累积 glow，形成透明、雾化、泡泡般的视觉。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、半透明、次表面散射与有机材质、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。

学习说明：

一个用 stereographic projection 渲染 4D Clifford torus 的泡泡环 shader。它把 3D raymarch 点反投影到 4D，旋转后计算 Clifford torus 距离，再与球形边界平滑相交，配合光谱调色和 glow 形成彩虹透明环面。

学习要点：
- 这篇是 4D Clifford torus 反立体投影 + 半透明 glow 积累，不是真实液体泡环。
- `inverseStereographic` 把 3D 采样点投到 4D 单位超球，同时返回投影缩放因子 `k`。
- `fTorus` 比较 4D 坐标里 `xy` 与 `zw` 两组长度，得到 Clifford torus 隐式距离。
- `fixDistance` 用投影缩放修正 march 距离，否则厚度和步长会随投影严重失真。
- `abs(d)-0.2` 把 torus 变成厚壁结构，`smax` 再与球壳平滑相交，形成泡泡外轮廓。
- 渲染故意不追求精确表面命中，而是低步数穿过模型并按近表面距离累积光谱 glow。
- 透明感来自体积式近表面累加，不是折射/反射材质。

练习方向：
- 第一阶段实现 inverse stereographic projection。把 3D 点投到 4D 单位超球，并可视化 4D 坐标、投影尺度因子 `k` 和空间中尺度变化。理解 `k` 是后续距离修正的前提。
- 第二阶段写 Clifford torus 距离。实现 `fTorus`，比较 4D 坐标里 `xy` 与 `zw` 两组长度，输出距离灰度、等值线和若干切片图。先不做彩虹材质，只确认隐式结构成立。
- 第三阶段测试 4D 旋转。对 4D 坐标加入不同平面的旋转，观察投影到 3D 后的形体变化。这个练习帮助理解画面运动不是普通 3D 旋转。
- 第四阶段禁用/启用 `fixDistance`。对比 raymarch 步长、厚壁厚度、边缘稳定性和漏步。4D 投影后的距离不能直接当普通 3D SDF 使用。
- 第五阶段加入球壳裁切。去掉球形 `smax` 观察纯 torus 投影，再加回球壳得到泡泡形态。球壳不是装饰，而是给抽象拓扑结构提供可读外轮廓。
- 第六阶段比较硬命中与 glow。把硬命中 shading 和低步数 glow accumulation 并排比较，说明透明拓扑感的来源。硬表面更像数学模型，glow 积累更像彩虹泡泡环。
- 第七阶段调光谱和厚度。系统调厚壁宽度、glow 衰减、光谱颜色和步数，记录彩虹透明感、过曝和形体可读性的边界。
- 第八阶段写数学边界。它不是真实液体泡环，没有流体、表面张力或折射物理；学习重点是高维投影、距离修正和近表面体积发光。

## 其他信息

### 可复用技巧

- 4D 几何可以通过 inverse stereographic projection 映射到 3D raymarch 空间。
- 投影后的距离要用投影缩放因子修正，否则步长和厚度会失真。
- 厚壁 torus + 球形裁切能做出非常“泡泡”的拓扑形状。
- 低步数累积雾/光晕有时比精确命中更适合透明抽象物体。

### 局限

- 数学结构比较强，普通 SDF 学习者需要先理解 stereographic projection 和 4D torus。
- 视觉是抽象拓扑泡泡，不对应真实液体泡环模拟。
- 代码没有多 pass 降噪，边缘和内部 glow 的平衡依赖固定参数。

### 二次复查记录

这篇最适合放在“高维几何投影与透明体积观感”里，而不是流体泡泡。`inverseStereographic` 把 3D 采样点投到 4D 单位超球，同时返回投影缩放因子 `k`；`fTorus` 比较 4D 坐标中 `xy` 与 `zw` 两组长度，得到 Clifford torus 的隐式距离。这个结构解释了为什么画面像泡泡环却不是普通 3D torus：它是 4D 拓扑结构被投影回 3D 后的截面感。

距离修正很关键。直接拿 4D torus 距离 march 会因为 stereographic 投影的尺度变化而失真，所以 `fixDistance` 用 `k` 对距离做非线性压缩和恢复；随后 `abs(d)-0.2` 把 torus 变成厚壁，`smax(d, length(p)-1.85, .2)` 再与球边界做平滑相交。这个组合让结构有球形外壳和内部缠绕的环带。

渲染并不追求精确命中。循环只走 82 步，使用 `abs(distance)*0.8` 慢慢推进，同时每步根据距离接近程度累积青绿/紫色 glow，再按 ray length 和光谱调色变化颜色。它的亮点是“把 SDF 当半透明介质积累”，适合教学透明抽象形体：准确表面不是目标，穿过复杂拓扑时的近表面发光才是视觉核心。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“4D Clifford torus 反立体投影 + 半透明 glow 积累”的抽象几何案例进入教学手册。
- 视觉定位：主视觉是彩虹透明拓扑泡泡环，不是真实流体泡环，也没有泡泡物理模拟；“Bubble”更像视觉比喻，分类时应优先进入抽象几何/高维投影。
- 技术定位：`inverseStereographic()` 把 3D 采样点投到 4D，`fTorus()` 计算 Clifford torus 隐式距离，`fixDistance()` 用投影缩放因子修正 march 距离，`smax()` 把厚壁 torus 与球壳平滑相交。
- 渲染定位：它故意不追求精确表面命中，而是用低步数 raymarch 穿过模型、按近表面距离累积 glow 和光谱颜色，因此“透明感”来自体积式累加而不是折射/反射材质。
- 练习建议：去掉球形 `smax` 裁切观察纯 torus 投影；禁用 `fixDistance()` 看步长失真；把 glow 累积改成硬命中 shading，对比透明拓扑感如何消失。
