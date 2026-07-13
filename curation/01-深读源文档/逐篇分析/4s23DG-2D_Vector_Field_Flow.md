# 2D Vector Field Flow

```yaml
id: 4s23DG
name: 2D Vector Field Flow
author: morgan3d
source_url: https://www.shadertoy.com/view/4s23DG
local_folder: assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow
thumbnail: assets/love-top-1000/000141-4s23DG-2D_Vector_Field_Flow/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_vector_field_visualization
```

## 简介

一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。

## 视觉理解

画面是二维矢量场可视化：背景颜色编码局部向量方向/强度，上面按网格绘制黑色抗锯齿箭头，类似流场、速度 buffer、流体调试图或 quiver plot。

原始标签包括：visualization, flow, vector, antialiased, velocity, arrow, quiverplot。原始描述明确说它用于展示 water flow map 或 screen-space velocity buffer。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass 的 2D 调试/可视化 shader。`field(pos)` 当前用 cos 函数生成一个随时间变化的示例向量场，源码里还保留了从纹理读取 flow map / velocity buffer 的替代写法。

箭头绘制由 `arrowTileCenterCoord()` 和 `arrow()` 完成。每个 `ARROW_TILE_SIZE` 大小的格子只采样一次中心向量，把向量长度 clamp 到可见范围，再通过 signed-distance 风格的线段和箭头头部隐式形状生成抗锯齿 mask。`ARROW_LINE_STYLE` 画出带杆箭头，另一个分支可画 V 形箭头。`mainImage()` 用 `1.0 - arrow(...)` 把箭头压成黑色，再乘以 `field(fragCoord)*0.5+0.5` 形成彩色背景。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/52d2a8f514c4fd2d9866587f4d7b2a5bfa1a11a0e772077d7682deb8b3b517e5.jpg` | 0:4dfGRr |

### 教学拆解建议

- 做一个前端调试模式：把任意 buffer 的 RG 通道用本 shader 画成箭头。
- 增加不同 tile size 和颜色编码方式的对比截图。
- 与流体模拟条目交叉引用，作为“如何看懂速度场”的基础工具。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 读 ShaderToy 工程、拆函数与调试。辅助关联：2D 形状函数、mask 与抗锯齿、流体、粒子、反应扩散与元胞自动机、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

一个矢量场/速度场可视化工具。它按固定 tile 采样向量，用隐式距离绘制抗锯齿箭头，同时把逐像素向量映射成背景颜色，适合调试流体、光流、速度 buffer 或 flow map。

学习要点：
- 向量场可视化应分离“每 tile 的箭头采样”和“逐像素背景编码”。
- 箭头可以用 SDF/implicit shape 画，不必准备贴图。
- 对向量长度做最小值和最大值 clamp，可以避免静止区域看不见或高速区域穿格。
- 把 field() 替换为纹理采样，就能接入真实 flow map。

练习方向：
- 把一个 RG velocity buffer 映射成逐像素方向/强度背景色，先确认方向编码和长度范围没有反。背景层适合显示连续场的整体分布：色相表示方向，亮度或饱和度表示速度大小。先做这一步，可以快速发现 RG 通道交换、归一化范围错误或零速偏置问题。
- 按固定 tile 中心采样一次向量，并用隐式线段、三角箭头或 SDF 箭头画抗锯齿 glyph。箭头层不要逐像素采样，否则会变成密集噪声；每个 tile 只取一个代表向量，才能读出局部方向。用 SDF 画 glyph 可以避免准备箭头贴图。
- 对向量长度做最小值/最大值 clamp，避免静止区域完全不可见或高速区域箭头穿格。最小长度让微弱流动仍可读，最大长度防止高速箭头覆盖邻居 tile。调试工具要优先保证可读性，而不是严格物理比例。
- 做 tile size、向量缩放、颜色编码三个可调参数，比较 32/64/128 像素格下的信息密度。小 tile 细节多但拥挤，大 tile 更清楚但会丢失局部变化；前端工具应把这些参数暴露出来，适配不同分辨率和数据类型。
- 将 `field()` 换成真实 flow map 或流体模拟 buffer，作为调试速度场、位移场和法线场的通用查看器。这个 shader 的默认场只是演示，真正价值是“任意 RG 数据 -> 背景编码 + 箭头 glyph”的可复用调试结构。
- 在前端加入任意 RG buffer 可视化入口时，可直接复用“背景编码 + tile arrow glyph”两层结构。它适合检查流体速度、光流、flow map、UV 位移、法线 xy 分量和粒子速度场，不应被归为独立美术效果。
- 增加 RG buffer decoder。显示原始 RG、[-1,1] 解码、长度、方向角、零速阈值、clamp 前后向量和异常通道交换检测。
- 做箭头 glyph stepper。tile center、采样向量、杆线段 SDF、箭头头部 SDF、AA mask、LINE/V 形模式和最终黑色 overlay 逐步显示。
- 建背景/箭头双层对照。只显示颜色编码、只显示箭头、二者叠加、不同 tile size 和不同矢量缩放同屏比较。
- 做真实数据接入预设。flow map、fluid velocity、motion vector、UV displacement、normal.xy、particle velocity 六类 RG 数据列出推荐范围和颜色编码。
- 前端展示建议：提供 RG-buffer source picker、vector decode inspector、tile-arrow glyph editor、color-encoding presets、DPI/tile-size controls 和“调试可视化工具非最终美术效果”提示。

## 其他信息

### 可复用技巧

- 向量场可视化应分离“每 tile 的箭头采样”和“逐像素背景编码”。
- 箭头可以用 SDF/implicit shape 画，不必准备贴图。
- 对向量长度做最小值和最大值 clamp，可以避免静止区域看不见或高速区域穿格。
- 把 `field()` 替换为纹理采样，就能接入真实 flow map。

### 局限

- 当前示例函数是程序生成，不是实际水流或模拟结果。
- 输入纹理在当前源码中只是备用示例，没有参与默认输出。
- 箭头密度固定为 64px tile，缩放到移动端或高 DPI 时需要参数化。

### 二次复查记录

这条应放在“调试可视化工具”章节。它的价值不是最终视觉，而是把二维向量场转成人能读懂的图：`field(pos)` 当前生成示例向量，但也可以替换成 flow map、velocity buffer 或光流纹理；背景逐像素显示 `field*0.5+0.5` 的方向/强度编码，箭头则按 tile 中心采样，避免每个像素都画一个方向。

`arrowTileCenterCoord` 和 `arrow` 是核心。每个 64px tile 只取一个中心向量，长度 clamp 后用隐式线段和箭头头部距离构造抗锯齿 mask。`ARROW_LINE_STYLE` 让箭头有杆和头，另一个分支可以画 V 形方向符号。这个结构很适合前端/渲染器调试：既能看连续背景，又能看到离散方向。

教学手册里应把它列为“如何看懂速度场”的基础工具。它可以服务后续 fluid、motion vector、flow map、屏幕空间速度 buffer 等条目。边界也明确：默认 `field` 只是 cos 示例，输入纹理没有参与默认输出；如果要做真实工具，应把 tile size、颜色编码、向量尺度和数据源做成可调参数。

### 质量审计记录

审计结论：这是二维向量场/速度场的调试可视化工具案例，适合放在 foundation.reading-debugging / buffer 可视化节点。它的教学目标不是做最终美术效果，而是让学习者读懂 flow map、velocity buffer、光流或流体速度场。

教学拆解应强调两种尺度：背景逐像素把 `field(pos)` 映射成方向/强度颜色，箭头层则按固定 tile 中心采样一次向量，用隐式线段和箭头头部距离生成抗锯齿黑色箭头。`arrowTileCenterCoord` 负责稳定采样位置，长度 clamp 保证低速区域可见、高速区域不穿出格子。把 `field()` 换成真实纹理采样后，它就能成为调试工具。

质量边界：默认场是程序 cos 示例，输入纹理没有参与默认输出；tile size、颜色编码、向量尺度和数据源都应参数化。手册中应把它作为“怎样检查一个向量 buffer”的基础章节，而不是独立视觉风格。
