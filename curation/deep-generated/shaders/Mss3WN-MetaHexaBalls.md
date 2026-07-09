# MetaHexaBalls

```yaml
id: Mss3WN
name: MetaHexaBalls
author: mu6k
source_url: https://www.shadertoy.com/view/Mss3WN
local_folder: assets/love-top-1000/000182-Mss3WN-MetaHexaBalls
render_sample: artifacts/render-samples/Mss3WN-MetaHexaBalls.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是蓝灰背景中的一组三团粉红/紫红色 glossy blobs，像许多圆润球体融在一起形成的 metaball 雕塑。背景有柔和高光带，物体表面带反射、遮蔽和轻微噪声。

## 代码理解

单 Image pass。代码声明 `object_count = 9`，每帧用不同频率的 sin 把 9 个 metaball 位置写入 `bpos`。`dist` 对每个位置同时计算近似 box 形和 sphere 形，使用 `smoothstep(-1, 1, d-nd)` 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。

渲染是 33 步 raymarch。命中后 `normal` 差分法线，`object_material` 计算环境、漫反射和反射：`occlusion` 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。

## 重写简介

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

## 可复用技巧

- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

## 局限

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- `dist` 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

## 二次复查记录

这条应放进“隐式体混合与早期 demoscene raymarch”章节。它并不是经典 metaball 势函数求等值面，而是对 9 个运动 primitive 的距离做视觉混合：每个物体同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再把两者外推成介于 hexa/cube 和 ball 之间的形状，最后用 `smoothstep(-1,1,d-nd)` 把当前最小距离平滑切到新候选距离。

渲染链路很紧凑。`bpos` 用不同频率的 sin 生成 9 个点的位置；raymarch 只有 33 步，步长乘 0.7 提高稳定性；命中后 `normal` 用差分估计，`occlusion` 沿法线、灯光和反射方向分别少量步进，提供 ambient、diffuse shadow 和 reflection occlusion 三种可见度。

教学中应强调这是“用距离混合得到 metaball 观感”的工程化小技巧。背景函数参与反射，因此简单粉色团块会显得 glossy。源码为 CC BY-NC-SA 3.0，知识库中保留学习分析和来源即可，不作为自由复用模板。

## 后续复查重点

- 标签建议：metaball-like、smooth distance blending、hexa ball、raymarch、directional occlusion、NC-SA。
- 可与传统势场 metaballs 对比，说明这里的混合是距离层面的视觉近似。
- 手册中应指出 `occlusion(p,n/light/r)` 分别服务环境、阴影和反射。

## 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA distance-field blending / metaball-like hexa primitives / compact demoscene raymarch material。它不是传统势场 metaballs，而是距离函数层面的视觉平滑切换。

教学手册中建议把 `dist` 作为核心：9 个 `bpos` 用不同频率正弦运动；每个点同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再外推成介于方盒和圆球之间的 hexa-ball 候选距离。当前最小距离与新候选距离通过 `smoothstep(-1,1,d-nd)` 混合，所以 blobs 看起来能融合，但数学上不是同一个连续势函数等值面。命中后 `occlusion(p,n)`、`occlusion(p,light)`、`occlusion(p,r)` 分别控制环境、漫反射阴影和反射可见度。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。固定 9 个对象、33 步 marching 和近似 occlusion 适合早期 raymarch 教学；扩展到大量物体或可控造型时应改用更清晰的 smooth-min、field blending 或空间加速结构。
