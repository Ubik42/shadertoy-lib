# Then and Before - PC4k by Altair

```yaml
id: 3ddGzn
name: Then and Before - PC4k by Altair
author: KK
source_url: https://www.shadertoy.com/view/3ddGzn
local_folder: assets/love-top-1000/000275-3ddGzn-Then_and_Before_-_PC4k_by_Altair
thumbnail: assets/love-top-1000/000275-3ddGzn-Then_and_Before_-_PC4k_by_Altair/thumbnail.jpg
render_sample: artifacts/render-samples/3ddGzn-Then_and_Before_-_PC4k_by_Altair.png
deep_status: reviewed_visual_and_code_pc4k_madtracing_timeline
```

## 视觉判断

缩略图是黑白灰的 PC 4k intro 废墟城市：两侧破损高楼像被雾吞没，中央悬浮着黑色几何核心，天空有厚重云层，地面有水坑/破碎地貌，画面带上下遮幅。它不是一个静态城市 shader，而是 demo scene 的“时间线切片”：森林、城市、毁灭、水面、黑色核心等场景会按音乐推进切换。

本地截图偏暗，只能作为管线可运行证明。真正的视觉判断要结合缩略图和源码中的 `SCENES` 时间表，因为这个作品的亮度、构图和主体会随片段变化，单帧很容易落在暗场或过渡段。

## 代码理解

这是 Common + Buffer A + Image。Image pass 只是显示 Buffer A；Common 放场景时间表、噪声、Voronoi、lattice、重复和 vines；Buffer A 用这些工具渲染压缩的多场景 intro。

- Common 顶部用 bitmask 注释定义场景控制位。低两位控制相机距离，`DC` 位控制 scenery 类型，后续位控制 glowing/solid、城市毁灭、黑球、水面、暗场、sharp in/out、shape particles 等。
- `SCENES` 是作品的剪辑表。每个 `SCENE(n,d,b)` 记录段落编号、持续时间和 bitmask，分为 intro、forest+rocks、city、destruction、outro-water、black sphere 等部分。
- Buffer A 中的 `cb(n)` 从 `seq_code` 取某一位，所有场景逻辑都通过这些 bit 查询打开/关闭。这是 4k intro 压缩结构的核心：一套 `map` 函数通过 bitmask 复用成很多镜头。
- `map` 返回 `vec3(distance, materialOrLight, colorBias)`，不是单纯距离。`dmin` 在更新最近距离时同时更新材质/发光信息。
- 地面/水面/岩石用多尺度 `noise` 组合；`cb(11)` 打开水面版本；`cb(3)` 和 `cb(2)` 决定森林、城市、地形/岩石路径。
- 森林分支用 `rep(abs(p)-1.6, 3.2)` 和 `vines` 生成藤蔓/树状结构；城市分支用 `rep(q-3.,6.)`、`lattice(rep(q,.17))`、`lattice(rep(q,.3))` 和盒体距离生成破损楼体网格。
- 中央核心根据 bitmask 在 circle、solid sphere、glowing triangle/square、黑色多面体之间切换。缩略图中的黑色悬浮核心对应这些核心分支。
- destruction 使用嵌套 `vcore` 计算 Voronoi 距离差，再用 `destr = sprog * cb(9) * (3.0 + 5.0 * cb(5))` 控制破坏半径，把材质/颜色切到毁灭状态。
- `mainImage` 先根据 `iTime` 在 `SCENES` 中定位当前片段，得到 `seq_code` 和 `sprog`。`camz`、`destr`、相机角度、sharp in/out 都由这些状态派生。
- 主循环 `QN=100` 是 forward marching / volumetric accumulation：每步根据 `map(pos1)` 推进，同时沿 `lpos3` 或随机方向采样 `pos2`，累加天空、发光和体积散射感。
- 第二个循环 `QD=50` 从命中点沿反射方向或随机半球方向继续采样，给画面增加类似 path tracing 的反射/间接发光。标签里的 madtracing/pathtracing 指的就是这种压缩的 march + 随机反射混合，而不是传统离线 path tracer。
- 最后一行 `mix(scol.xyzz, texture(iChannel0, uv), pow(.0001, iTimeDelta))` 把当前结果和上一帧 buffer 混合，维持时间稳定/积累感。

## 重写简介

一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 `map` 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demoscene 时间线压缩、多场景 SDF 复用和单 buffer 渐进渲染。

## 教学拆解

建议按五步学习：

1. 先读 `SCENES`，不要直接冲进 `map`。每个视觉片段由持续时间和 bitmask 控制，理解这些开关后，复杂分支会清晰很多。
2. 再读 `cb(n)`。它把场景位转成浮点开关，几乎每个几何/材质/转场判断都通过它完成。
3. 再读 `map` 的三类内容：地面/水/岩石作为基础层，森林/城市作为场景层，核心/毁灭作为叙事层。
4. 再读两段采样循环。第一段沿视线推进并累积体积/发光，第二段从表面反射方向继续采样；这解释了为什么画面有浓重雾和路径追踪感。
5. 最后读反馈混合和遮幅。这个作品的观感依赖时间线和 buffer 稳定，静态单帧无法代表完整 intro。

练习时可以先固定 `seq_code` 到城市段，例如只观察 city bitmask；再单独开 `cb(6)`/`cb(9)` 看毁灭逻辑；最后固定 `cb(7)` 看黑色核心如何压低画面并制造剪影。

## 可复用技巧

- 复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。
- `map` 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态。
- `lattice(rep(q,r))` 是压缩城市/楼体网格的有效写法，适合表达破损结构。
- Voronoi 距离差可用作毁灭边界、裂解半径或材质切换 mask。
- 多段 sampling loop 能在少量代码里混合 raymarch、体积感和粗糙反射，但需要时间反馈稳定噪声。

## 局限

- musicstream 没有本地化时，无法完整验证原音乐时间线与 Shadertoy 播放体验。
- 本地 render sample 偏暗，不能代表全部片段；需要按 `SCENES` 分段抽帧才公平。
- 代码为 PC 4k intro 压缩风格，变量短、bitmask 多，直接复用成本高。
- 这不是通用城市生成系统，建筑、藤蔓、核心和毁灭都服务于固定 demo 时间线。
- 单 buffer feedback 和随机采样依赖帧历史，截图/seek 可能出现噪声、残影或暗场。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P1 高分；Top 200 候选，原状态为 `reviewed_code_preview_limited`，需要补 PC4k 时间线、musicstream 缺口和 madtracing/pathtracing 解释。
- 视觉复查：缩略图为灰阶废墟城市、破损楼体、厚云、水坑地面和中央黑色悬浮核心；本地单帧偏暗。
- Pass / 状态结构：Common 场景表与工具函数；Buffer A 自反馈渲染；Image passthrough。Buffer A 输入上一帧 buffer 和 SoundCloud musicstream。
- 源码关键点：`SCENES` bitmask 时间表、`cb(n)` 场景开关、`map` 多层距离/材质返回、`lattice` 城市结构、`vines` 森林结构、`vcore` Voronoi 毁灭、`QN/QD` 两段采样循环和上一帧混合。
- 资源判断：没有模型资源；音乐流是唯一外部运行依赖，视觉几何全部程序生成。
- 后续可扩展笔记：拆成“PC4k bitmask timeline”“madtracing vs classic raymarching”“procedural ruined city with lattice”“scene-segment-aware preview sampling”四个教学条目。
