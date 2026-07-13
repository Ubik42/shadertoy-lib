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
```

## 简介

一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。

## 视觉理解

画面是极简程序海面：低机位看向蓝色天空和强白色太阳，海面本身在缩略图里接近蓝灰渐变。它是快速海浪/大气反射算法，不是复杂景观场景。

原始标签包括：waves, sea, water, ocean, seascape, scape。描述说明它是 Very fast procedural ocean 的改进版，远处渲染精度会降低。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，没有外部输入。源码没有明显 license 声明。

海面高度由 `getwaves(position, iterations)` 生成。它循环若干次调用 `wavedx()`，每次用不同方向、frequency、speed 和 weight 叠加 `exp(sin(x)-1.0)` 形式的波；同时用波导数 `dx` 推动 position，形成类似 choppy wave 的拖拽效果。`ITERATIONS_RAYMARCH=13` 用于交点查找，`ITERATIONS_NORMAL=48` 用于法线质量。

`raymarchwater(camera, start, end, depth)` 在水面上界和水底平面之间沿射线推进。每步在当前位置计算海浪高度 `h = getwaves(pos.xz*0.1)*depth - depth`，如果高度加随距离增大的 epsilon 超过当前 y，就返回交点距离；否则沿射线按 `pos.y - h` 继续推进。这个方法不是普通 SDF，而是水面高度场的快速交点搜索。

`normal()` 用相邻高度差生成法线。天空由 `extra_cheap_atmosphere()` 和 `sun()` 给出，海面颜色只计算 Fresnel 后的天空/太阳反射，并使用 ACES tonemap。`getRay()` 支持鼠标旋转相机，小分辨率下会跳过旋转。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与 Seascape、Very fast procedural ocean 等条目对比波函数、raymarch 和 tonemap。
- 前端索引加入 `heightfield water`, `fast ocean`, `fresnel reflection`。
- 如果做 shader 改写，可优先暴露 sun direction、wave iterations、water depth。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、反射、折射、Fresnel 与玻璃/水/晶体、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：教程样本。

学习说明：

一个追求速度的单 pass 程序海面。它用多层指数正弦波构造高度场，用快速 heightfield raymarch 找交点，再用 Fresnel 反射天空和太阳。适合作海面算法的轻量参考。

学习要点：
- 它是 heightfield water intersection，不是 SDF 海面；`raymarchwater` 用当前位置到波面高度的误差推进射线。
- `getwaves` 用多层 `exp(sin(x)-1)` 波形制造尖锐波峰，再用导数拖拽 position 得到 choppy wave 的横向挤压。
- 交点搜索和法线质量分开预算：`ITERATIONS_RAYMARCH` 保速度，`ITERATIONS_NORMAL` 保反射高光和波面细节。
- 水面颜色主要来自 Fresnel、太阳高光、廉价大气和 ACES tonemap，说明快速海面可以先把反射关系做对。
- 它没有泡沫、岸线、折射和水下散射，适合做背景海面算法入口，不适合作为完整海岸场景模板。

练习方向：
- 第一阶段比较波形。先实现只用 `sin` 的高度场水面，再替换为 `exp(sin(x)-1)`，比较波峰尖锐度、波谷平缓度和整体节奏。
- 第二阶段加入 choppy 拖拽。用导数或近似横向偏移拖拽采样 position，观察波峰如何变陡、方向如何被压缩，并输出拖拽前后的高度图。
- 第三阶段调试 `raymarchwater`。把每步 `pos.y - h` 的推进距离映射成颜色，理解它是 heightfield intersection 而不是 SDF sphere tracing。
- 第四阶段拆预算。分别把交点迭代和法线迭代调成低/高两组，记录速度、锯齿、法线噪声和反射高光的变化。
- 第五阶段逐层加材质。只保留天空 Fresnel 反射，再逐步加入太阳高光、廉价大气、雾和 ACES tonemap，观察低成本海面观感如何成立。
- 第六阶段做复杂海面对照。与 `Seascape` 或 `Malmousque` 对照，列出快速背景海面缺少的近景层：泡沫、岸线、折射、水下散射、物体交互和浪花细节。
- 第七阶段写迁移参数。许可不明时只作为学习分析条目；若要迁移，优先暴露 sun direction、wave iterations、normal iterations、step scale 和远景精度退化参数。
- 做法线 epsilon 表：不同高度差采样距离、法线迭代数和屏幕分辨率下比较高光稳定性。快速海面很容易交点还算稳定，但反射高光因为法线噪声而闪烁。
- 单独调地平线与天空反射：固定波形，只改相机高度、视线俯仰、太阳高度和大气颜色，观察“像海”的感觉何时成立。水面颜色大多来自反射环境，不能只盯着波函数。
- 做时间 aliasing 检查：提高波速、降低迭代、远景降低精度时录制短循环，记录远处波纹是否爬行或闪烁。快速海洋算法的质量边界需要通过运动判断。

- 增加波函数 inspector。并排显示普通 sine、`exp(sin(x)-1)`、多方向叠加、导数 `dx`、choppy 拖拽前后 position 和最终高度场。
- 做 heightfield intersection stepper。逐步显示 `raymarchwater` 中的 start/end、水面高度 `h`、`pos.y-h` 推进距离、命中 epsilon、远景精度退化和失败/命中状态。
- 建交点/法线预算对照。分别调 `ITERATIONS_RAYMARCH` 与 `ITERATIONS_NORMAL`，显示速度、交点误差、法线噪声、太阳高光闪烁和远景 alias。
- 做材质最小链路拆层。天空、大气、太阳、Fresnel、ACES tonemap、雾和最终反射逐层开关，说明低成本海面主要依赖环境反射关系。
- 前端展示建议：提供 wave-shape debugger、heightfield-raymarch stepper、normal-iteration quality table、sky/Fresnel/ACES layer toggles、motion-alias check 和“快速背景海面非完整海岸水体”提示。

## 其他信息

### 可复用技巧

- 海面高度场不一定要 SDF，可以在上/下平面之间用高度误差推进。
- 交点搜索和法线计算可以使用不同迭代数，平衡速度和高光质量。
- `exp(sin(x)-1)` 类型波形比普通 sin 更尖锐，适合做 choppy wave。
- Fresnel 反射天空加 ACES tonemap，是低成本海面观感的核心。

### 局限

- 只渲染反射，没有水下散射、泡沫、岸线、折射或物体交互。
- 远距离精度会主动下降，适合背景海面，不适合近景浪花。
- 当前本地源码未见明确开源许可证，知识库中按学习分析条目处理。

### 二次复查记录

这条适合放在“高度场水面交点搜索”的章节。它的海面没有 SDF 体积，也没有真实网格，`getwaves()` 只给 xz 位置返回一个高度。`raymarchwater()` 在水面上界和水底平面之间沿射线推进，每步计算当前位置的海面高度 `h`，用 `pos.y - h` 估计还差多少，再继续向前走。这是 heightfield intersection，而不是普通 sphere tracing。

波函数的学习点在 `wavedx()` 和 position 拖拽。每层波用 `exp(sin(x)-1.0)` 形成更尖的波峰，再根据导数 `dx` 微调 position，产生 choppy wave 的横向挤压感。`ITERATIONS_RAYMARCH=13` 和 `ITERATIONS_NORMAL=48` 分开设置也很实用：交点搜索用较少层数保速度，法线用更多层数保证反射高光稳定。

渲染层非常克制：天空来自 `extra_cheap_atmosphere()`，太阳是小型高亮函数，水面颜色主要由 Fresnel 反射天空和太阳，再走 ACES tonemap。教学时应把它和 Seascape 这类完整海景区分开：它是快速背景海面的算法参考，适合讲 heightfield、法线、Fresnel 和 tonemap；泡沫、岸线、水下散射、折射物体都不是它的重点。

### 质量审计记录

- 分类确认：应归入自然水体/高度场海面教程。它不是完整海景作品，而是追求速度的海面交点、法线和 Fresnel 反射算法样本。
- 技术可信度：已有分析准确覆盖 `getwaves`、指数正弦波、position 拖拽、heightfield raymarch、交点/法线迭代数分离和 ACES 输出。需要保留许可未明的复用提醒。
- 学习价值：适合讲“海面可以先当高度场求交，而不是 SDF 或网格”。它能作为 Seascape 等复杂海景之前的轻量算法入口。
- 对照关系：可与 `Seascape`、`Rough Seas Porthole`、泡沫海岸线和透明水体案例对照；本例负责说明快速背景水面而非细节水花。
