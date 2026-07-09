# Cube Castle

```yaml
id: DtBGzt
name: Cube Castle
author: mhnewman
source_url: https://www.shadertoy.com/view/DtBGzt
local_folder: assets/love-top-1000/000122-DtBGzt-Cube_Castle
thumbnail: assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_voxel_castle_feedback
draft_source: curation/generated/shaders/DtBGzt-Cube_Castle.md
```

## 视觉判断

缩略图是一个由方块体素组成的灰色城堡，蓝色屋顶、红色旗帜和绿色树木围绕主体。画面像低多边形/体素玩具城堡，但光照、AO 和景深让它有更完整的场景感。

视觉重点不是单个模型，而是“程序生成城堡布局 + voxel DDA 渲染 + 多帧降噪”的组合。它适合归入“程序建筑”“体素 raymarch”“多 pass 场景生成”参考。

## 代码理解

这个 shader 是典型多 Buffer 流水线：Common 放全局尺寸和 hash；Buffer A 生成并缓存城堡平面高度与交互状态；Buffer B 从高度图派生窗户、屋顶、树和旗帜信息；Buffer C 负责体素 DDA、AO、DOF、抗锯齿和历史帧积累；Image pass 只做最终 gamma/亮度输出。

Buffer A 的 `run(pos)` 会用随机矩形块叠加城堡楼层高度，并在少量像素中记录帧计数、鼠标状态和旗帜位置。点击或分辨率变化会触发新城堡生成。Buffer B 的 `buildWindow` 和 `run` 把高度字段转成建筑语义，决定哪里是窗、蓝色屋顶、树冠、旗杆和旗面。

Buffer C 的 `scene` 从 Buffer B 采样体素属性，`castRay` 用 DDA 在网格中前进，最多 600 次主光线步进，阴影用较短步数。`voxelColor` 根据体素类型给出城堡、屋顶、树、旗帜、地面和雪色；`pass` 叠加 AA jitter、DOF 镜头采样、AO 半球采样和上一帧颜色，形成较干净的成片。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Common | common | `common.glsl` | - | - |
| Image | image | `image.glsl` | 0:buffer Buffer C | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer Buffer A self-feedback | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer Buffer A; 1:buffer Buffer B | 0:4dXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer Buffer A; 1:buffer Buffer B; 2:buffer Buffer C | 0:4dXGR8 |

## 重写简介

一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。

## 可复用技巧

- 把场景生成数据写进低分辨率 Buffer，再由渲染 pass 采样，可避免每条光线重复生成复杂布局。
- 体素场景可以把高度、窗户、屋顶、树、旗帜压进 vec4 通道，后续渲染按语义着色。
- DDA 适合格子建筑和体素物体，比普通 SDF march 更容易得到锐利直角边。
- 用历史帧计数控制 `mix(oldColor, color, 1.0/frame)`，能把 AO/DOF 的随机采样逐步收敛。

## 局限

- 动态交互或重新生成城堡时需要重置积累，否则会出现历史帧残影。
- 建筑语义强绑定到固定 `blockSize`、`blockHeight` 和 Buffer 编码，扩展到其它建筑类型要先抽象数据布局。
- 源码中未看到明确授权，公开复用前需要回查页面和作者信息。

## 后续复查重点

- 本地点击测试新城堡生成，确认鼠标状态和 Buffer A 重置逻辑。
- 把 Buffer A/B 的数据编码画成流程图，方便前端知识库展示。
- 复查雪/随机天气分支是否在当前运行中可见。

## 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“程序生成数据层 + 体素 DDA 渲染层”分离得很清楚的工程样本。它的学习重点不是城堡外观，而是如何先把建筑语义烘进 Buffer A/B，再让 Buffer C 像小型体素引擎一样负责相机、DOF、AO、阴影和帧积累。

教学拆解建议按 pass 讲：

- Common 只放稳定全局参数和 hash：`blockSize = 4`、`blockHeight = 5`、`maxFloor = 7`，保证生成层和渲染层共享同一套格子尺度。
- Buffer A 生成粗高度场。`run(pos)` 用 20 个随机矩形块叠加楼层高度，再强制中心区域达到最高层；第 `(0,0)` 像素存雪、分辨率 hash、积累帧数和 restart flag，第 `(0,1)` 附近存旗帜位置。
- Buffer B 把高度场变成建筑语义。`buildWindow()` 编码窗户大小、起始层和间隔；`run(pos)` 根据邻近 block 判断外墙、屋顶、庭院树、随机树冠、旗杆和旗面，最后返回 `vec4(height, window, roof - tree, flag)`。
- Buffer C 才做渲染。`scene()` 读取 Buffer B 判断 castle/window/roof/tree/flag 是否占用体素，`voxelColor()` 按语义给材质色，`castRay()` 用 DDA 在整数格子里前进，`pass()` 加 AA jitter、景深采样、AO 半球射线和阴影射线。
- Image pass 只做 `pow(texture(Buffer C), 0.45)` 之类的最终显示，因此整套作品的工程核心都在 A/B/C。

源码复核补充：

- `frame.z = mix(1.0, frame.z + 1.0, restart)` 是历史积累计数；Buffer C 用 `mix(oldColor, color, 1.0 / frame.z)` 做 progressive average。
- 点击或分辨率变化会让 `restart < 0.5`，Buffer A/B 重新生成城堡数据，同时 Buffer C 的积累从 1 开始，避免旧城堡残影。
- `snow = frame.x > 0.5` 不是独立 pass，而是 Buffer C 在 `voxelHit()` 和 `voxelColor()` 中把上方一层当雪覆盖。
- `roof - tree` 用一个通道同时编码屋顶和树：正值偏屋顶高度，负值偏树高度，这是典型的 shader buffer 语义压缩。

学习定位：

- 适合放在“程序建筑与体素 DDA”章节，也适合作为“多 buffer 数据管线”案例。
- 对 AI 检索很有价值的关键词是：procedural castle generation、heightfield buffer、semantic voxel buffer、DDA traversal、progressive accumulation、depth of field sampling、ambient occlusion rays、shader data layout。
- 后续教学页应先画 Buffer A/B 的数据流，再讲 DDA；否则读者会误以为城堡是硬编码模型。

## 质量审计记录

- 分类确认：应归入体素网格/程序建筑/多 buffer 数据管线。它不是单个 voxel 模型，而是生成层、语义层、渲染层分离的 shader 小引擎。
- 技术可信度：现有分析准确覆盖 Buffer A 高度场、Buffer B 建筑语义、Buffer C DDA/AO/DOF/历史积累和 Image 最终输出。需要在手册中强调 restart 与历史帧积累的关系。
- 学习价值：适合作为“shader 内数据布局”的强案例。读者可以学习如何把复杂场景先编码成低分辨率语义 buffer，再由光线遍历层消费。
- 对照关系：可与 Quadtree Prisms、Voxel Pac-Man、普通 SDF 建筑对照；本例代表更完整的体素生成与渐进式渲染管线。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtBGzt-Cube_Castle.md`
- Local folder: `assets/love-top-1000/000122-DtBGzt-Cube_Castle`
- Thumbnail: `assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg`
