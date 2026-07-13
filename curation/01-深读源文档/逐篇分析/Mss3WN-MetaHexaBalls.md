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

## 简介

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

## 视觉理解

截图是蓝灰背景中的一组三团粉红/紫红色 glossy blobs，像许多圆润球体融在一起形成的 metaball 雕塑。背景有柔和高光带，物体表面带反射、遮蔽和轻微噪声。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。代码声明 `object_count = 9`，每帧用不同频率的 sin 把 9 个 metaball 位置写入 `bpos`。`dist` 对每个位置同时计算近似 box 形和 sphere 形，使用 `smoothstep(-1, 1, d-nd)` 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。

渲染是 33 步 raymarch。命中后 `normal` 差分法线，`object_material` 计算环境、漫反射和反射：`occlusion` 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。

### 教学拆解建议

- 标签建议：metaball-like、smooth distance blending、hexa ball、raymarch、directional occlusion、NC-SA。
- 可与传统势场 metaballs 对比，说明这里的混合是距离层面的视觉近似。
- 手册中应指出 `occlusion(p,n/light/r)` 分别服务环境、阴影和反射。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交。难度 3，定位：核心样本。

学习说明：

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

学习要点：
- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

练习方向：
- 第一阶段研究单个 hexa-ball。用一个静止点同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，调混合/外推参数，显示距离切片和 silhouette。先明确它是方盒与圆球之间的距离近似，不是传统势场 metaball。
- 第二阶段扩展到多个运动体。加入 9 个由不同频率 sin 驱动的位置，分别显示每个候选距离、当前最小距离和对象 id。观察运动团块何时接近、分离和融合，确认融合顺序不是由全局势能场控制。
- 第三阶段比较混合方法。用 `smoothstep(-1,1,d-nd)` 在当前最小距离和新候选距离之间平滑切换，并与传统势场 metaball、smooth min、硬 min 三种版本对照。记录轮廓连续性、体积守恒错觉和局部凹陷差异。
- 第四阶段补基础材质。命中后加入差分法线、背景反射、Lambert 漫反射和简单高光，先得到可读 glossy blob。再让背景色函数参与反射，观察简单隐式体如何因为环境反射显得更有体积。
- 第五阶段拆 occlusion。分别沿法线、光线和反射方向做低步数 `occlusion()`，输出 ambient visibility、diffuse shadow、reflection visibility 三张图。练习重点是理解同一近似遮蔽函数在不同方向上服务不同材质项。
- 第六阶段写复用边界。固定 9 个对象、33 步 march 和近似遮蔽适合 compact demoscene 教学；若要大量 metaballs、可控造型或生产材质，应换成更清晰的 field blending、smooth-min 结构或空间加速。
- 增加 primitive blend inspector。单个 object 的 box-like 距离、sphere 距离、hexa-ball 候选距离、当前最小距离和 `smoothstep` 混合权重逐项显示。
- 做 metaball 方法对照。硬 min、smooth min、传统势场等值面、本文距离平滑切换四版比较轮廓融合和局部凹陷。
- 建九体运动轨迹面板。显示 9 个 `bpos` 的正弦频率、当前位置、候选距离贡献和当前主导 object id。
- 做三方向 occlusion 查看器。normal、light、reflection 三个方向的步进遮蔽分别输出，解释 ambient、diffuse shadow、reflection visibility 的来源。
- 前端展示建议：提供 hexa-ball blend inspector、metaball-method compare、object-motion scrubber、occlusion-direction tabs、CC BY-NC-SA badge 和“视觉近似非传统势场 metaball”提示。

## 其他信息

### 可复用技巧

- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

### 局限

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- `dist` 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

### 二次复查记录

这条应放进“隐式体混合与早期 demoscene raymarch”章节。它并不是经典 metaball 势函数求等值面，而是对 9 个运动 primitive 的距离做视觉混合：每个物体同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再把两者外推成介于 hexa/cube 和 ball 之间的形状，最后用 `smoothstep(-1,1,d-nd)` 把当前最小距离平滑切到新候选距离。

渲染链路很紧凑。`bpos` 用不同频率的 sin 生成 9 个点的位置；raymarch 只有 33 步，步长乘 0.7 提高稳定性；命中后 `normal` 用差分估计，`occlusion` 沿法线、灯光和反射方向分别少量步进，提供 ambient、diffuse shadow 和 reflection occlusion 三种可见度。

教学中应强调这是“用距离混合得到 metaball 观感”的工程化小技巧。背景函数参与反射，因此简单粉色团块会显得 glossy。源码为 CC BY-NC-SA 3.0，知识库中保留学习分析和来源即可，不作为自由复用模板。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA distance-field blending / metaball-like hexa primitives / compact demoscene raymarch material。它不是传统势场 metaballs，而是距离函数层面的视觉平滑切换。

教学手册中建议把 `dist` 作为核心：9 个 `bpos` 用不同频率正弦运动；每个点同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再外推成介于方盒和圆球之间的 hexa-ball 候选距离。当前最小距离与新候选距离通过 `smoothstep(-1,1,d-nd)` 混合，所以 blobs 看起来能融合，但数学上不是同一个连续势函数等值面。命中后 `occlusion(p,n)`、`occlusion(p,light)`、`occlusion(p,r)` 分别控制环境、漫反射阴影和反射可见度。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。固定 9 个对象、33 步 marching 和近似 occlusion 适合早期 raymarch 教学；扩展到大量物体或可控造型时应改用更清晰的 smooth-min、field blending 或空间加速结构。
