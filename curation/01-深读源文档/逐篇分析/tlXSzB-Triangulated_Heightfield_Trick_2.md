# Triangulated Heightfield Trick 2

```yaml
id: tlXSzB
name: Triangulated Heightfield Trick 2
author: fizzer
source_url: https://www.shadertoy.com/view/tlXSzB
local_folder: assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2
thumbnail: assets/love-top-1000/000139-tlXSzB-Triangulated_Heightfield_Trick_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_heightfield_traversal
```

## 简介

Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。

## 视觉理解

Triangulated Heightfield Trick 2 是一个三角网格高度场 ray tracing 技巧演示。缩略图呈现低多边形山地/冰川地形，表面由等边三角形构成，边线清晰，远处有蓝色雾化。重点不是生成复杂地形，而是展示如何在三角网格高度场中高效求交。

原始标签包括：raytracing, heightfield, polygonal。

原始描述线索：作者重新实现了一个“每步只采样一个 heightfield”的 triangulated heightfield tracing 方法，这次使用 regular equilateral triangle tiling grid，让逻辑更简单。

它依赖两张本地纹理作为高度场输入，不依赖音频或视频。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Common + Image，复杂度为 high。Common 只有旋转矩阵和三角形面积；Image 中 `trace` 是核心，沿等边三角形网格 traversal，每跨过一条网格线只采样新顶点高度，然后用当前三角面与射线求交。

主要技术归类为：triangulated heightfield tracing、equilateral triangle grid traversal、single-sample-per-step height update、barycentric edge rendering、shadow by secondary trace、low-poly terrain shading。

- GLSL 行数：280
- GLSL 字节数：8192
- 主要函数名：`area`, `sampleHeightfield`, `trace`, `rfunc`, `mainImage`

- bufferReads: 0
- textureSamples: 2
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 3
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture /media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg<br>1:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |

核心链路：

- `sampleHeightfield(p)` 从两张纹理读取高度：一张大尺度缓慢移动，一张较高频细节，两者相乘后 clamp 到 `[0,maxHeight)`，`maxHeight=6`。
- 等边三角形网格由三组方向法线 `ns[3]` 定义。代码先通过矩阵 `m` 把等边三角网格变换成带对角线的 square grid，方便定位当前三角形，再用 `mt` 变回原坐标。
- `trace(ro,rd,out triNorm,out bary)` 先把 ray 起点推进到 heightfield 的 y slab 边界，避免从场外无效 traversal。
- 起始三角形的三个角点通过 `fu.x > fu.y` 分支确定；随后对三个角点分别调用 `sampleHeightfield` 得到初始三角面。
- `rod` 和 `rdd` 把 ray 投影到三组三角网格线坐标中，`is` 存到下一条网格线的距离。
- 主循环最多 200 次：每次找最近的网格线 `idx`，在当前三角平面上求 ray-plane 交点 `t`。如果 `t` 落在当前 cell 的 `[t0,t1]` 范围内，就命中这个三角面。
- 如果没命中，就跨过最近网格线，把对侧角点沿 `triSteps[idx]` mirror 到邻接三角形，只对这个新角点重新采样高度；另外两个角点 swap 保持 winding。
- 命中后通过三角面积算 barycentric 坐标，用于后续画三角边线。
- `mainImage` 从移动相机 `vec3(cos(iTime/4)*4,10,-iTime)` 发射 ray，命中后用 `triNorm` 做 directional light，再从命中点沿光方向二次 `trace` 做 shadow。
- 颜色用高度 `rp.y` 调制青绿蓝渐变，`min(bary)` 加强三角边线，最后按距离做蓝雾和 gamma。

### 教学拆解建议

- 适合与 `Triangulated Heightfield Trick` 系列和 voxel traversal 样本建立相似关系。
- 可作为 AI 生成“低多边形地形 / 三角网格高度场”时的算法参考。
- 前端源码面板可突出 `trace` 函数和 `sampleHeightfield` 的关系。
- 教学书中补一个“第一版 vs 第二版”的对照表：square diagonal grid 与 equilateral triangle grid。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 高度场追踪：海面、地形与单值表面。辅助关联：相机射线与解析几何求交、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

Triangulated Heightfield Trick 2 的价值在 traversal 算法：它不是普通 height raymarch，也不是逐点采样 signed distance，而是在等边三角网格上逐 cell 前进，每跨一个三角只采样一个新顶点高度。这样能以低采样成本得到严格的低多边形地形交点和法线。

学习要点：
- 把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。
- traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步一个 height sample”的关键。
- barycentric min 可直接用于绘制三角边线或 wireframe 风格。
- 同一个 trace 函数可用于主可见性和阴影测试，保证几何一致。

练习方向：
- 先显示三组等边三角网格线 `ns[3]`，再把坐标变换到 square grid 定位当前三角形，确认 cell 选择没有跳边。第二版的难点在网格坐标系：它不是方格对角线，而是等边三角网格，需要先解决“当前射线处在哪个三角形”这个定位问题。
- 用两张高度纹理组合 `sampleHeightfield`：大尺度形体慢速移动，高频纹理提供细节，并把 clamp 后高度单独输出。高度纹理决定地形形体，clamp 决定高度范围；在接入 traversal 前先把 heightmap 看清楚，可以避免把纹理缺失或采样错误误判为遍历算法失败。
- 实现 `trace(ro, rd)` 的 y slab 进入步骤，避免射线从高度场外部开始时做无效 traversal。射线如果还没进入高度范围，就不该沿三角网格做大量无意义前进；先求进入区间能显著减少远处或高空视线的浪费。
- 在 traversal 中维护三个三角顶点，跨越最近网格线时 mirror 对侧顶点，只对新顶点重新采样高度。这个“每步一个 height sample”的缓存策略是整篇的核心：相邻三角共享两个顶点，只有跨边对面的新顶点需要更新。
- 命中后用 barycentric 坐标显示三角边线，再复用同一个 `trace` 做阴影射线，观察主命中、wireframe 和阴影如何共享几何。barycentric min 很适合画 wireframe，阴影射线共用 trace 能保证可见面和遮挡基于同一张低多边形高度场。
- 增加 traversal stepper。逐步显示当前三角、三条候选边距离、被跨越的边、新顶点 mirror 位置、重新采样高度和当前三角平面，帮助读者看懂“跨一个 cell 只采一个点”。
- 做 y-slab 进入/退出图。把高度场最大高度、射线起点、进入 t、退出 t 和有效 traversal 区间画出来，避免把 slab 裁剪误当作普通 early-out。
- 建第一版/第二版对照。方格对角线三角网格、等边三角网格、顶点更新方式、height source、边线显示和阴影 trace 用表格比较。
- 做纹理依赖 fallback。两张 height texture 分别单独显示，缺失时用 procedural height 替代，并在前端标出“算法可读、原视觉不完整”的状态。
- 前端展示建议：提供 triangle grid overlay、trace stepper、height sample cache view、barycentric wireframe toggle、shadow trace compare 和 height texture dependency badge。

## 其他信息

### 可复用技巧

- 把三角网格变换到 square grid 定位，再变回等边三角坐标，可以简化起始 cell 选择。
- traversal 时只更新跨边对面的那个顶点高度，另外两个顶点复用，是“每步一个 height sample”的关键。
- `barycentric min` 可直接用于绘制三角边线或 wireframe 风格。
- 同一个 `trace` 函数可用于主可见性和阴影测试，保证几何一致。
- 高度场纹理可以用多张纹理组合，算法并不依赖具体噪声函数。

### 局限

- 适用于规则三角高度场，不适用于任意 mesh 或会折叠的 overhang 几何。
- 纹理高度需要本地资源；缺纹理时地形会塌成错误形态。
- 单步一个采样的效率来自网格结构约束，迁移到非规则网格需要重写 traversal。
- 二次 shadow trace 成本不低，复杂场景可能需要降低步数或简化阴影。

### 二次复查记录

Triangulated Heightfield Trick 2 是第一版算法的更规整版本，适合放在同一系列的进阶小节。它把高度场组织到等边三角形 tiling 上，而不是方格对角线三角；这样三角形更均匀，视觉上更像自然 low-poly 地形，也便于画 wireframe 边线。

`trace` 的主线是：先进入 heightfield 的 y slab，确定当前等边三角形的三个角点，采样初始高度；随后把 ray 投影到三组三角网格线坐标，计算下一条边的距离。每次跨边，只把对侧角点 mirror 到邻接三角形并重新采样高度，另外两个点复用。命中后用三角面积算 barycentric，用 `min(bary)` 直接强化边线。

教学上可以把它与 `XlcBRX` 对照：第一版强调方格对角线和 rolling vertex update，第二版强调等边三角网格、barycentric 边线和纹理高度输入。两者共同说明，高度场不只有 raymarch 一条路，也可以按实际三角网格做精确 traversal。

### 质量审计记录

审计结论：这是等边三角网格高度场 traversal 的进阶算法案例，源码没有明确统一许可证且依赖两张高度/细节纹理。它应放在 geometry.heightfield-tracing / triangulated heightfield 系列节点，与第一版方格对角线方案并列。

教学拆解应突出第二版改进：先把等边三角网格变换到便于定位的 square grid，再恢复到原坐标；`trace` 进入高度场 y slab 后确定当前三角三个顶点，每跨过最近网格线只 mirror 对侧顶点并重新采样一个高度，另外两个顶点复用；命中后用 barycentric 坐标画边线，并用同一 `trace` 做 shadow。这样能讲清“每步一个 height sample”的来源。

质量边界：只适用于规则三角高度场，不适用于任意 mesh、overhang 或多层地貌；纹理缺失会破坏地形。手册中应做第一版/第二版表格：square diagonal grid 对 equilateral triangle grid、程序 height 对纹理 height、边线策略差异。
