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

## 结构化初稿来源

- Generated card: `curation/generated/shaders/DtBGzt-Cube_Castle.md`
- Local folder: `assets/love-top-1000/000122-DtBGzt-Cube_Castle`
- Thumbnail: `assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg`
