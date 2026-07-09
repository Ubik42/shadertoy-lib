# Brush Experiment 2

```yaml
id: lt23D3
name: Brush Experiment 2
author: 104
source_url: https://www.shadertoy.com/view/lt23D3
local_folder: assets/love-top-1000/000133-lt23D3-Brush_Experiment_2
thumbnail: assets/love-top-1000/000133-lt23D3-Brush_Experiment_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_distance_brush_stroke_deep
draft_source: curation/generated/shaders/lt23D3-Brush_Experiment_2.md
```

## 视觉判断

画面像一张带纸张颗粒的书法/笔刷实验：米黄色纸面上有两条黑色拖尾笔触、一条红色笔触和左下角红色小印章。笔触头部较实，尾部逐渐散开，并有细密纤维纹理。鼠标可控制其中一条黑色粗笔触的终点。

这个案例不是三维 shader，而是 2D procedural brush。它的核心非常适合教学：只要知道“像素到笔画几何的距离”和“像素沿笔画路径走到哪里”，就能做出笔锋、拖尾、纤维、纸面渗墨和透明度变化。

原始标签包括：2d, brush。

原始描述线索：Brush strokes / calligraphy experiments. Use the mouse. All you need to apply the effect is distance-to-geometry, and "how far along the path". So if you can get those 2 things for bezier curves for example, this can get curvy. Working on a circle version

## 代码理解

这是 single image pass，无外部纹理。代码先写通用 noise、随机数、矩形 SDF 和 `dtoa` 距离转 alpha 工具，再用 `colorBrushStroke` 把任意线段旋转到轴对齐空间，最终交给 `colorAxisAlignedBrushStroke` 生成笔刷颜色。

- GLSL 行数：178
- GLSL 字节数：5803
- 主要函数名：`colorAxisAlignedBrushStroke`, `colorBrushStroke`, `dtoa`, `hash`, `mainImage`, `noise`, `noise01`, `opS`, `rand`, `rot2D`, `sdAxisAlignedRect`, `smoothstep4`
- 关键技术：2D SDF、线段局部坐标、path progress、simplex noise 纤维、距离转 alpha、纸张颗粒、鼠标交互

### 任意线段转轴对齐笔刷

`colorBrushStroke(uv, ..., p1, p2, lineWidth)` 先计算 `p2-p1` 的方向，把整套坐标旋转到笔画轴对齐空间。这样真正的笔刷函数只需要处理一条竖直/轴对齐的矩形笔触，避免为每条斜线重写距离公式。

旋转后，代码按 `lineWidth` 扩展 p1/p2，再调用：

- `colorAxisAlignedBrushStroke(uv * rotMat, uv, ..., p1, p2)`

`uvPaper` 保留原始纸面坐标，用于纸张渗墨随机项，避免纹理跟着笔画一起旋转得太假。

### 距离到几何

笔画主体用 `sdAxisAlignedRect` 得到像素到矩形笔触的距离：

- `d = sdAxisAlignedRect(uv, p1, vec2(p1.x, p2.y))`
- `d -= abs(p1.x - p2.x) * 0.5`

后面减半宽相当于把端部圆化。`dtoa(d, amount)` 把距离转成透明度式权重：越靠近笔画中心越实，边缘越淡。

### 路径进度和笔锋

`posInLine = smoothstep(p1, p2, uv)` 给出像素大致沿笔画前进到哪里。这个值用于两件事：

- `uv.x += sin(posInLine.y * pi2 * 0.2) * wobbleAmplitude`：沿路径轻微摆动，让笔画不那么机械。
- 用 `1.-posInLine.y` 调 strokeAlpha：笔尾逐渐变干、变淡、散开。

作者在描述里强调的“distance-to-geometry + how far along the path”就在这里落地。

### 纤维、填充和渗墨

`strokeAlpha` 由三层 `noise01` 相加：

- 高频纤维：与分辨率相关，制造细线。
- 中频纹理：制造笔刷纹理。
- 低频变化：制造浓淡区域。

`fillAlpha` 用 `dtoa(abs(d), 90.)` 和固定 `inkOpacity` 让笔画内部保持一定墨量。最后 `amt = 140 + rand(uvPaper.y)*30 + rand(uvPaper.x)*30` 让纸面边缘有随机渗墨，`alpha = fillAlpha * strokeAlpha * brushColor.a * dtoa(d, amt)` 得到最终混合权重。

### 印章、纸面和暗角

左下角小红印章同样用矩形 SDF 生成。`opS(dist-0.028+vary, dist-0.019-vary)` 做差集，得到空心方框；最后加入全屏 grain 和 vignette，让纸面不再是干净纯色。

## 重写简介

Brush Experiment 2 是一个 2D 程序笔刷实验。它把任意线段旋转到轴对齐空间，用矩形 SDF 得到“距离到笔画”，用路径进度控制笔锋和干湿变化，再叠加多尺度 simplex noise 生成纤维、纸面渗墨和颗粒。它的学习价值在于把笔刷效果拆成可迁移的两个核心量：距离和路径进度。

## 教学拆解

1. 先把线段局部坐标标准化，避免每个方向都写一套公式。
2. 用 SDF 表达笔画轮廓，距离越小墨越浓。
3. 用沿路径的进度值控制笔锋、拖尾和透明度。
4. 用多尺度 noise 模拟纤维和墨色浓淡。
5. 用纸面坐标参与随机渗墨，让纹理不跟笔触一起旋转。
6. 最后叠加纸张 grain、印章和暗角完成画面。

## 可复用技巧

- 2D 笔刷的最小信息集是“距离到 stroke”和“沿 stroke 的参数”。
- 任意方向 stroke 可先旋转到局部坐标再处理。
- 笔刷纤维适合用沿笔画方向拉伸的 noise，而不是各向同性噪声。
- 纸面 bleed 应使用世界/纸面坐标，避免贴在笔画局部坐标上。
- 鼠标控制终点是调试 stroke 模型的好方法。

## 局限

- 当前只处理直线 stroke；曲线需要先提供曲线距离和曲线参数。
- 没有历史 buffer，不能真正累计手绘路径或模拟湿墨叠加。
- 笔触之间不会互相拖拽、混色或 smearing，作者也在注释里提到这点。
- 纸张和墨水都是程序近似，不适合直接当真实书法物理模拟。

## 二次复查记录

### 学习定位

这个条目是 2D 程序绘制章节里非常清晰的“笔刷最小模型”。它的关键不是噪声函数本身，而是把 stroke 表达为两个量：像素到笔画几何的距离，以及像素沿笔画方向的进度。掌握这两个量后，笔锋、干湿、纤维、边缘渗墨都可以继续叠加。

### 源码确认

源码中 `colorBrushStroke` 先把任意线段旋转进局部坐标，`colorAxisAlignedBrushStroke` 再用 `sdAxisAlignedRect` 得到轮廓距离。`posInLine = smoothstep(p1, p2, uv)` 被用于 wobble 和尾部衰减，多层 `noise01((p2-uv)*...)` 负责高频纤维、中频纹理和低频浓淡。`uvPaper` 保留原始纸面坐标，用于随机渗墨，避免纹理完全绑定在笔画局部空间。

### 和相邻案例的区别

它和 SDF 字体案例都使用 2D 距离概念，但字体关注阈值抗锯齿和字形采样，本条目关注 stroke 的动态材质。它和真正的绘画软件笔刷也不同：没有历史累积、速度采样和湿墨状态，只是把单帧线段渲染得像笔触。

### 学习建议

练习时先固定一条水平线，只调 `dtoa(d, amount)` 观察边缘如何变软；再加入 `posInLine` 让尾部变干；最后添加多尺度噪声。曲线扩展的下一步不是改颜色，而是先为二次/三次 Bezier 写出可靠的距离和路径参数。

## 质量审计记录

审计结论：这是 2D 程序笔刷的最小模型案例，源码没有明确统一许可证。它应放在 composition.style-illustration / procedural brush stroke 节点，而不是普通 SDF 字体或真实绘画模拟。

教学拆解应抓住两个核心量：`colorBrushStroke` 先把任意线段旋转到局部轴对齐空间，`sdAxisAlignedRect` 提供像素到笔画几何的距离；`posInLine` 表示沿路径进度，用来控制 wobble、尾部干湿和透明度。多尺度 `noise01` 负责纤维、中频纹理和低频浓淡，`uvPaper` 保持纸面坐标用于渗墨随机，避免纹理跟随笔画一起旋转。

质量边界：当前只支持单帧直线 stroke，没有历史累积、速度采样、湿墨混合或曲线参数。手册中应把它作为“distance-to-stroke + path-progress”的基础，再接 Bezier 距离/参数扩展。
