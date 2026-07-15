# Radiance Cascades

```yaml
id: mtlBzX
name: Radiance Cascades
author: fad
source_url: https://www.shadertoy.com/view/mtlBzX
local_folder: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades
thumbnail: assets/love-top-1000/000184-mtlBzX-Radiance_Cascades/thumbnail.jpg
render_sample: artifacts/render-samples/mtlBzX-Radiance_Cascades.png
deep_status: reviewed_visual_and_code_radiance_cascades_gi
```

## 简介

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

## 视觉理解

缩略图是一张 2D 全局光照交互 demo：粗黑线是遮挡墙，彩色手绘线是发光笔刷，背景出现红、绿、蓝、紫、黄的柔和光晕，并且会被黑色遮挡线切断或绕开。它的重点不是几何复杂度，而是“发光线段、遮挡 SDF、方向辐射合并、低频漫反射”的关系。画面像一个可以随手涂光源和墙体的 2D 光照实验台。

本地自动截图是黑屏，原因不在视觉内容本身，而在 Shadertoy 运行链路：它需要 Buffer A/B 的交互绘制状态、keyboard 切换、cubemap feedback，以及多帧 cascade 合并。源码还提供了无鼠标时的自动 mouse fallback，但离线 renderer 必须正确跑过这些 buffer 和 cubemap 历史，单帧黑屏不能代表算法失败。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::辐射缓存的跨帧单步推进与预热

函数 f缓冲区A(输出鼠标状态 M, 当前纹素 F):
    如果 F 不在首行前三个纹素: 返回
    [1] 如果 iFrame == 0:
        M的纹素0 = 0, M的纹素1 = 0, M的纹素2 = iMouse
        返回
    当前鼠标 = iMouse；如果没有真实输入则 f生成自动轨迹并写入 MAGIC
    上一帧旧点 = 上一帧 BufferA的纹素1
    上一帧新点 = 上一帧 BufferA的纹素2
    平滑点 = f按半径与摩擦追踪(上一帧新点, 当前鼠标, iTimeDelta)
    M的纹素0、纹素1、纹素2 = 上一帧旧点、上一帧新点、平滑点

函数 f缓冲区B(输出绘图状态 D, 当前像素 F):
    如果 iFrame == 0: D = (最大浮点数, 0, 0, 0)
    否则: D = 上一帧 BufferB[F]
    当前三点 = 当前帧 BufferA的前三个纹素
    笔划距离 = f按按下与抬起阶段选择圆点线段或二次贝塞尔距离(F, 当前三点)
    [2] 如果 笔划距离 < max(D.r, 0) 且按键1未开启:
        D.r = min(笔划距离 - 笔刷半径, D.r)
        D.gba = f当前发光颜色或零(空格切换, 自动轨迹闪烁)

函数 f区间辐射(起点 ro, 方向 rd, 区间长度 tMax):
    如果 ro 已在绘图内部: 返回 (起点发光色, 可见性0)
    [3] 先把射线裁到屏幕 AABB，再最多步进 100 次:
        d = abs(f采样当前绘图SDF(ro + rd * t))
        t += d
        如果 t >= tMax: 返回 (0, 0, 0, 1)
        如果 t > 0.2 且原始SDF < 1: 返回 (命中发光色, 0)
    返回 (0, 0, 0, 1)

函数 f立方体缓存(输出区间状态 C, cubemap纹素地址):
    f把六个面线性地址解码为(cascade层 n, 空间格 p, 方向组 d)
    本层射线数 = n == 0 ? 16 : 4
    本层距离区间 = n == 0 ? 从0到t1 : 从t1*4^(n-1)到t1*4^n
    对 本方向组中的每条射线:
        区间状态 = f区间辐射(ro + rd * tMin, rd, tMax - tMin)
        [4] 如果区间仍可见:
            如果 n == 4: 区间辐射 += f解析积分天空(方向角区间)
            否则: 区间辐射 += 可见性 * f双线性读取上一帧 CubeA 的 n+1 层四纹素
        累加区间状态
    C.rgba = 平均(辐射RGB, 连续可见性A)

函数 f图像输出(输出颜色 O, 当前像素 F):
    [5] fluence = 2π * f双线性读取当前帧 CubeA 的 cascade0 四纹素
    当前绘图 = f采样当前帧 BufferB，并按需叠加按键1临时笔划
    fluence = f用高分辨率绘图SDF覆盖三像素内的低分辨率光照边缘(fluence, 当前绘图)
    O = 1 - 1 / (1 + fluence)^2.5
```

### 逻辑梳理

1. 通道顺序是 Buffer A -> Buffer B -> Cube A -> Image。Buffer A 的 `iChannel0` 是自身上一帧；Buffer B 的 `iChannel0` 是当前帧 A、`iChannel1` 是自身上一帧、`iChannel2` 是键盘；Cube A 的 `iChannel0` 是自身上一帧、`iChannel1` 是当前帧 B、`iChannel2` 是键盘；Image 读取当前帧 Cube A、当前帧 B 和键盘。
2. Buffer A 只有首行前三个纹素有协议意义，依次保存向前平移后的三代鼠标状态；`MAGIC` 区分自动轨迹和真实按下。Buffer B 全图 `R` 是 signed distance，`GBA` 是发光率，首帧以 `MAX_FLOAT/0` 初始化，之后永久笔划从上一帧原地累积。
3. 按键 `1` 的临时光源不写入 Buffer B；它由 Common 的 `sampleDrawing` 在 Cube A 和 Image 读取绘图时临时合成。空格只切换笔刷发光率，非发光笔划仍以同一 SDF 成为遮挡物。
4. Cube A 把六个 cubemap 面当线性存储。cascade 0 每格只存一个方向聚合值但实际平均 16 条近距离射线；cascade 1 到 4 每个方向组各平均 4 条射线，空间分辨率逐层减半，方向数逐层乘四，距离区间按四倍扩张。
5. 每条射线先裁剪到屏幕矩形，再对 Buffer B SDF 做最多 100 步的二维 sphere tracing。达到区间末端代表“本段未遮挡”，命中则读取 `GBA`；起点已在几何内部时直接返回该点发光率且不再让远层透过。
6. 非顶层只从上一帧 cubemap 的更高一层取值，所以本帧新算出的高层不能立刻供低层使用。顶层在当前帧接上解析天空；五层远场信息要从 frame 0 的顶层开始逐帧下传，约到 frame 4 才完整到达 cascade 0，之后场景修改也有同类延迟。
7. Image 不再追光线，只读取当前帧 cascade 0 的四纹素并乘 `2π`，再用当前 SDF/发光率修复细线边缘并 tone map。全部 Pass 都已接入；cubemap 活跃区之外的纹素直接返回且没有定义可消费状态。

### 关键算法

**1. 三纹素 lazy-brush 反馈状态。** `[1]` 接入[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。首帧显式写零、零、`iMouse`；随后 Buffer A 自反馈把旧 `[1]`、旧 `[2]` 向前移，并以 `1 - FRICTION^(iTimeDelta*10)` 计算新平滑点。它不是整张历史纹理，只有 `(0,0)`、`(1,0)`、`(2,0)` 三个状态纹素；删掉自反馈后，贝塞尔笔划失去前后控制点，只剩不连续的当前输入。

**2. 永久 SDF/emissivity 与临时笔划分流。** `[2]` 对应 Buffer B 的反馈更新。点按、起笔、连续拖动和抬笔分别选择圆点、线段、二次贝塞尔和收尾线段，贝塞尔最近距离最多检查三次方程的 3 个实根。只有 `KEY_1` 未开启时才把更近的负距离和当前 `GBA` 写回历史；`KEY_1` 开启时，临时线段由 `sampleDrawing` 叠加，松开即消失。Buffer B 只在 `iFrame==0` 重置，画布没有清屏交互或分辨率变化验证。

**3. 有限区间 SDF 射线与停止条件。** `[3]` 使用二维屏幕 AABB 缩短有效段，再最多调用 100 次 `sdDrawing`；`t >= tMax` 停止为可见，`t>0.2 && d<1` 停止为命中，耗尽 100 步也按未命中返回。一次 `radiance` 还会在起点和命中点各采样一次绘图；因此最坏约为 102 次绘图采样。使用 `abs(d)` 允许从负距离附近向外推进，但命中阈值固定为 1 像素，分辨率与细线厚度会影响误差。

**4. 跨帧反向层级合并。** `[4]` 的级联地址接入[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)，帧间合并接入[辐射缓存的跨帧单步推进与预热](../公共逻辑/辐射缓存的跨帧单步推进与预热.md)。每个状态 texel 的 `RGB` 保存该方向组的平均 radiance，`A` 保存穿过本区间并可继续接收远层的 visibility。cascade 0 每 texel 调用 16 次 `radiance`；其余层每 texel调用 4 次。非顶层每条仍可见射线再取上一帧高层 4 个 texel 做双线性插值，最高每个 cascade 0 texel 因而会产生 `16 * 4 = 64` 次高层 fetch。没有显式 cubemap 清零，首轮低层远场取值不可依赖，必须等待五层链路预热。

**5. 低频光照与高频几何边缘合成。** `[5]` 每个屏幕像素固定读取 4 个 cascade 0 texel 和 1 次绘图状态。`2π` 把方向平均恢复到圆周积分尺度；`clamp(3-data.r,0,1)` 在 SDF 三像素带内用原始发光率覆盖插值光照。删除这层覆盖后，GI 仍存在，但细笔划会按 cascade 0 空间网格变宽和发糊；删除 tone map 则高亮天空与发光线容易饱和。

### 难点效果怎样形成

**彩色光晕。** 永久或临时笔划先提供发光 `GBA`，区间射线只在命中这些 SDF 区域时取得颜色；无发光笔划仍把 visibility 截断。近层保留空间边界，远层保留更多方向，逐层合并后形成被墙体切开的柔和光晕。

**跨尺度遮挡。** 当前区间只负责自己的距离段，`A=1` 才允许上一帧高层 radiance 继续传入。把 visibility 强制为 1 会让远光穿过所有墙；强制为 0 则只剩本层直接命中，远场和天空消失。

**交互延迟。** Cube A 每帧同时重算全部层，但低层只能读取上一帧高层。删除 cubemap 自反馈后，顶层天空仍能生成，cascade 0 却永远接不到完整远层；只保留反馈并等待约五帧，修改后的照明才完整下传。

**边缘清晰度。** 光照缓存故意是低频的，Image 再从 Buffer B 取高分辨率 SDF。删掉 SDF 覆盖不会破坏传播，却会立刻暴露格点插值造成的粗边；这条删层测试能把“GI 缓存分辨率”与“最终几何轮廓修复”分开验证。

## 其他信息

### 可复用技巧

- 用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。
- 把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。
- Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。
- `visibility` 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。
- 最终 Image 只取 cascade 0 插值，再叠加高分辨率 SDF 边缘，是很实用的低频/高频分离。

### 局限

- 当前本地截图黑屏，需要正确支持 cubemap feedback、keyboard、自动鼠标和多帧 cascade settle。
- 这是 2D GI demo，不是 3D 生产级全局光照系统。
- 小点光会有 ringing artifact，方向/空间离散化仍然会留下误差。
- Shadertoy 版有多帧 temporal lag，不能直接代表论文算法在正常 compute pipeline 中的延迟表现。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Radiance Cascades 属于现代实时 GI 重点算法；本地黑屏但源码结构完整，适合独立教学章节。
- Pass / 状态结构：Common 定义 cascade 布局和 `cascadeFetch`；Buffer A 平滑鼠标；Buffer B 存 SDF + emissivity；Cube A 计算 radiance interval 并与上层 cascade / sky 合并；Image 插值 cascade 0 fluence。
- 资源判断：无模型资源；cubemap 是 radiance cache，不是视觉资产。
- 预览边界：需要多帧 cubemap feedback 和初始化 drawing；离线单帧不可信。
- 教学定位：放入“实时全局光照 / Radiance Cascades / 结构化纹理存储 / 交互 SDF 光源”章节。

### 质量审计记录

审计结论：这篇应归入 interactive 2D GI system / Radiance Cascades data-structure mapping / cubemap-backed radiance cache。它是现代实时 GI 算法移植案例，重点在 cascade 布局和 Shadertoy 存储约束。

教学手册中建议从 Common 的 `cascadeFetch` 入手：cubemap 六个 face 被当作线性内存，`(cascade n, spatial p, direction d)` 被转换成一维 index，再映射回 cubemap face/xy。Buffer A 用 lazy brush 保存最近三帧鼠标点；Buffer B 把笔刷轨迹写成 SDF 和 emissivity；Cube A 对每个 radiance interval 沿 SDF drawing 追 ray，命中光源就返回辐射，没命中则保留 visibility 并与上层 cascade 或 analytic sky 合并。Image pass 只从 cascade 0 插值 fluence，再用原始 SDF/emissivity 修复线条边缘并 tone map。

质量边界：源码未见明确许可证，并引用 Radiance Cascades 论文、Mathis sky integral、Envy24 Bezier SDF、fad Smooth Mouse Drawing 等来源。当前本地黑屏主要是 cubemap feedback、keyboard/mouse 和多帧 settle 条件没跑完整；知识库应保留算法分析，但不要把单帧预览作为失败结论。它是 2D 交互 GI demo，不是 3D 生产 GI。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

这是一个把 Radiance Cascades 论文思路压进 Shadertoy 的交互式 2D 全局光照系统。它用 Buffer A/B 把鼠标笔刷变成 signed distance + emissivity 的可编辑场景，用 Cube A 把多层级、多方向 radiance interval 打包进 cubemap 并逐层合并，用 Image 从 cascade 0 插值得到屏幕 fluence。它的学习价值在于“算法数据结构如何映射到 Shadertoy pass 和纹理存储”，不是某个单独的光照公式。

学习要点：
- 用 cubemap 线性化结构化数据，可以在 Shadertoy 中模拟多层 cache。
- 把交互输入拆为 lazy brush 和 SDF drawing，能让绘制、遮挡、发光都稳定。
- Radiance Cascades 文档必须画清楚空间分辨率、方向分辨率和距离区间，否则调试会非常困难。
- visibility 与 radiance 一起存储，可以表达“当前没命中，但远处仍可贡献光”。

练习方向：
- 第一阶段画 cascade 数据布局。标明每层空间分辨率、方向分辨率、距离区间、radiance interval 数量和 cubemap 线性化位置。
- 第二阶段拆交互场景输入。Buffer A 做 lazy brush，Buffer B 写入 SDF 与 emissivity，分别显示笔刷轨迹、遮挡距离场和发光强度。
- 第三阶段实现单层 radiance interval。Cube A 先只追一层，存储 radiance 与 visibility，输出命中距离、可见性和辐射值 debug。
- 第四阶段逐层合并 cascade。加入上层 cascade 或 analytic sky contribution，显示合并前、合并后、只天空、只局部光四种结果。
- 第五阶段 Image pass 只取 cascade 0。采样 cascade 0 的 fluence，再叠加高分辨率 SDF/emissivity 边缘，理解低频光照和高频几何边界的分离。
- 第六阶段做直接光对照。用 brute force 2D ray cast 或少量方向积分做一张参考图，再和 cascade 0 输出比较，观察 radiance cascade 用空间/方向分辨率交换成本后会丢失哪些高频光影。
- 第七阶段设计交互测试场景。分别画单点光、长条灯、狭窄遮挡缝、封闭房间和高亮小物体，记录每类场景在 cascade 合并中出现的漏光、延迟、ringing 和方向模糊。
- 第八阶段做性能账本。列出每层 cascade 的 texel 数、方向数、ray 段数、cubemap face 占用和 pass 间依赖，解释为什么它更像“把 GI 数据结构塞进 Shadertoy”而不是普通后处理。
- 第九阶段写 GI 边界。记录小点光 ringing、temporal lag、cubemap feedback 初始化和 2D 限制，避免把 Shadertoy demo 当成完整 3D 生产 GI。

### 学习拆解与前端展示补充

- 推荐学习定位：这是现代实时 GI 数据结构移植案例，应作为独立 Radiance Cascades 专题，而不是普通光照后处理。
- 前端首屏应放数据流图：Buffer A lazy brush，Buffer B SDF/emissivity，Cube A radiance interval cache，Image cascade 0 fluence。
- 调试视图建议：cascade 布局、cubemap 线性化地址、每层方向区间、visibility、radiance、上层合并、direct reference 和最终 fluence。
- 预览边界：当前本地黑屏来自多帧 cubemap feedback、keyboard/mouse 和 settle 条件；页面应以算法结构和调试图为主，单帧截图不作为判断。
- 前端展示建议：做成“Radiance Cascades 2D GI 实验页”，提供交互画笔、cascade inspector、temporal lag 说明和 ringing 测试场景。
