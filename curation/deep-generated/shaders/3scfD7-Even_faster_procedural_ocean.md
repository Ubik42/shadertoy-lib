# Even faster procedural ocean

```yaml
id: 3scfD7
name: Even faster procedural ocean
author: jarble
source_url: https://www.shadertoy.com/view/3scfD7
local_folder: assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean
thumbnail: assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_fast_procedural_ocean
draft_source: curation/generated/shaders/3scfD7-Even_faster_procedural_ocean.md
```

## 视觉判断

画面是极简程序海面：低机位看向蓝色天空和强白色太阳，海面本身在缩略图里接近蓝灰渐变。它是快速海浪/大气反射算法，不是复杂景观场景。

原始标签包括：waves, sea, water, ocean, seascape, scape。描述说明它是 Very fast procedural ocean 的改进版，远处渲染精度会降低。

## 代码理解

这是单 Image pass，没有外部输入。源码没有明显 license 声明。

海面高度由 `getwaves(position, iterations)` 生成。它循环若干次调用 `wavedx()`，每次用不同方向、frequency、speed 和 weight 叠加 `exp(sin(x)-1.0)` 形式的波；同时用波导数 `dx` 推动 position，形成类似 choppy wave 的拖拽效果。`ITERATIONS_RAYMARCH=13` 用于交点查找，`ITERATIONS_NORMAL=48` 用于法线质量。

`raymarchwater(camera, start, end, depth)` 在水面上界和水底平面之间沿射线推进。每步在当前位置计算海浪高度 `h = getwaves(pos.xz*0.1)*depth - depth`，如果高度加随距离增大的 epsilon 超过当前 y，就返回交点距离；否则沿射线按 `pos.y - h` 继续推进。这个方法不是普通 SDF，而是水面高度场的快速交点搜索。

`normal()` 用相邻高度差生成法线。天空由 `extra_cheap_atmosphere()` 和 `sun()` 给出，海面颜色只计算 Fresnel 后的天空/太阳反射，并使用 ACES tonemap。`getRay()` 支持鼠标旋转相机，小分辨率下会跳过旋转。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。

## 可复用技巧

- 海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。
- 交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。
- `exp(sin(x)-1)` 类型波形比普通 sin 更尖锐，适合做 choppy wave。
- Fresnel 反射天空加 ACES tonemap，是低成本海面观感的核心。

## 局限

- 只渲染反射，没有水下散射、泡沫、岸线、折射或物体交互。
- 远距离精度会主动下降，适合背景海面，不适合近景浪花。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

## 后续复查重点

- 与 Seascape、Very fast procedural ocean 等条目对比波函数、raymarch 和 tonemap。
- 前端索引加入 `heightfield water`, `fast ocean`, `fresnel reflection`。
- 如果做 shader 改写，可优先暴露 sun direction、wave iterations、water depth。

## 二次复查记录

这条适合放在“高度场水面交点搜索”的章节。它的海面没有 SDF 体积，也没有真实网格，`getwaves()` 只给 xz 位置返回一个高度。`raymarchwater()` 在水面上界和水底平面之间沿射线推进，每步计算当前位置的海面高度 `h`，用 `pos.y - h` 估计还差多少，再继续向前走。这是 heightfield intersection，而不是普通 sphere tracing。

波函数的学习点在 `wavedx()` 和 position 拖拽。每层波用 `exp(sin(x)-1.0)` 形成更尖的波峰，再根据导数 `dx` 微调 position，产生 choppy wave 的横向挤压感。`ITERATIONS_RAYMARCH=13` 和 `ITERATIONS_NORMAL=48` 分开设置也很实用：交点搜索用较少层数保速度，法线用更多层数保证反射高光稳定。

渲染层非常克制：天空来自 `extra_cheap_atmosphere()`，太阳是小型高亮函数，水面颜色主要由 Fresnel 反射天空和太阳，再走 ACES tonemap。教学时应把它和 Seascape 这类完整海景区分开：它是快速背景海面的算法参考，适合讲 heightfield、法线、Fresnel 和 tonemap；泡沫、岸线、水下散射、折射物体都不是它的重点。

## 质量审计记录

- 分类确认：应归入自然水体/高度场海面教程。它不是完整海景作品，而是追求速度的海面交点、法线和 Fresnel 反射算法样本。
- 技术可信度：已有分析准确覆盖 `getwaves`、指数正弦波、position 拖拽、heightfield raymarch、交点/法线迭代数分离和 ACES 输出。需要保留许可未明的复用提醒。
- 学习价值：适合讲“海面可以先当高度场求交，而不是 SDF 或网格”。它能作为 Seascape 等复杂海景之前的轻量算法入口。
- 对照关系：可与 `Seascape`、`Rough Seas Porthole`、泡沫海岸线和透明水体案例对照；本例负责说明快速背景水面而非细节水花。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3scfD7-Even_faster_procedural_ocean.md`
- Local folder: `assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean`
- Thumbnail: `assets/love-top-1000/000122-3scfD7-Even_faster_procedural_ocean/thumbnail.jpg`
