# Interactive thinks

```yaml
id: Xt3SR4
name: Interactive thinks
author: iapafoto
source_url: https://www.shadertoy.com/view/Xt3SR4
local_folder: assets/love-top-1000/000302-Xt3SR4-Interactive_thinks
render_sample: artifacts/render-samples/Xt3SR4-Interactive_thinks.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_slider_state_spiral_volume_quality
```

## 简介

一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。

## 视觉理解

截图是绿色、粉色和白色的发光云状结构，像星云、能量膜或有机烟雾；右上角有 4 个竖向滑杆。画面有多个黑色空洞和丝状发光边缘，说明它是可交互调参的体积噪声/超结构 demo。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 负责 slider 管理。`SLIDER_init` 从上一帧第一个像素读取四个滑杆值，如果鼠标在滑杆区域就更新对应通道；`SLIDER_drawAll` 绘制右上角四个控制条，并把当前 slider 值继续写入 buffer。Image pass 读取 Buffer A 的第一个像素作为 `sliderVal`。

Image pass 主体基于 Duke 的 Type 2 Supernova 思路和 otaviogood 的 spiral noise。`SpiralNoiseC` 通过不断添加 sin/cos 并旋转坐标生成 ridged spiral noise；`map` 把 slider 值注入噪声强度、频率和尺度；`renderSuperstructure` 沿 ray 做最多 200 步体积累积，根据距离、局部光、噪声颜色和 alpha 累积出发光膜状结构。鼠标控制相机旋转，slider 控制不同视觉形态。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：参考样本。

学习说明：

一个带内置滑杆的交互式体积噪声 shader。Buffer A 存储并绘制四个 slider；Image pass 用 slider 参数驱动 spiral noise 距离/密度函数，并通过体积 raymarch 累积彩色发光云膜，形成可调的星云、有机结构和能量场效果。

学习要点：
- 简单 UI 状态可以存在 buffer 第一个像素里，Image pass 直接读取。
- Spiral noise 适合做连续、卷曲、带丝状边缘的 nebula/organic 体积结构。
- 体积 raymarch 的颜色可由局部 noise 和光距混合，不必依赖表面法线。
- 交互 slider 对构建 shader 数据库很有价值，因为它揭示参数到视觉类别的映射。
- 这条的“分类”不能只看默认截图，四个 slider 的参数空间本身就是视觉语义空间。
- Buffer A 同时保存 slider 状态和绘制 slider UI，Image pass 用这些参数驱动体积 map。

练习方向：
- 第一阶段实现 4 通道 slider 状态像素，鼠标拖动右上控制条时更新对应通道，并在首像素以颜色显示当前值。这个最小 UI 状态练习可复用到很多交互 shader。
- 第二阶段把 slider 图层作为 Buffer A 可视化输出，并叠加到 Image pass，确认 UI 绘制和状态读取一致。移动鼠标时检查点击区域、拖拽范围和上一帧状态保留是否正确。
- 第三阶段单独实现 `SpiralNoiseC`，输出灰度切片，观察尺度、频率、旋转和 ridged 强度对丝状结构的影响。先在 2D/切片中读噪声，再进入体积 raymarch。
- 第四阶段把四个 slider 分别接到噪声强度、厚度、步长或颜色参数上，记录参数到视觉类别的映射。每次只动一个 slider，整理它如何让星云变成有机膜、能量云或空洞结构。
- 第五阶段在体积 raymarch 中单独显示密度、alpha、局部发光和步数热图。交互参数改变的不只是画面颜色，也会改变性能和透明厚度。
- 第六阶段保存 5 到 8 组 preset 截图和参数值，把默认星云、有机膜、能量云、空洞结构、丝状云墙等形态区分开。分类时应把 slider 参数当作语义的一部分。
- 第七阶段做前端交互迁移设计：把 shader 内 slider 状态映射到外部 UI，并保持 Buffer A 默认值、preset、重置和截图记录一致。
- 第八阶段做授权与来源记录：源码声明 CC BY-NC-SA 且基于多个作者思路。前端可提供参数学习和截图，但直接复用代码或纳入训练语料需要按许可处理。

## 其他信息

### 可复用技巧

- 简单 UI 状态可以存在 buffer 第一个像素里，Image pass 直接读取。
- Spiral noise 适合做连续、卷曲、带丝状边缘的 nebula/organic 体积结构。
- 体积 raymarch 的颜色可由局部 noise 和光距混合，不必依赖表面法线。
- 交互 slider 对构建 shader 数据库很有价值，因为它揭示参数到视觉类别的映射。

### 局限

- 代码声明 CC BY-NC-SA 3.0，不能直接进入可训练/商用语料。
- 本地截图只是一组默认 slider 参数，不能覆盖描述里“lots of possible effects”。
- 视觉很依赖调参，后续应为几个 slider preset 单独截图/分类。

### 二次复查记录

这篇的学习价值有两层：一层是 shader 内 UI，一层是参数化体积结构。Buffer A 把四个 slider 值存在第一个像素，鼠标在右上滑杆区域时更新对应通道，其余像素用于绘制滑杆条和当前指示。Image pass 只需要 `textureLod(iChannel1, vec2(0), 0)` 就能读取参数。这是小型交互工具的典型模式：状态、UI 绘制和主渲染分开，但都留在 Shadertoy buffer 体系里。

体积主体由 `SpiralNoiseC` 和 `renderSuperstructure` 组成。`SpiralNoiseC` 每轮叠加 `sin/cos` 后把坐标在 xy/xz 平面旋转，形成 ridged、卷曲、丝状的噪声；`map` 把 slider 值注入噪声量、频率、尺度和厚度，导致同一公式能从星云、菌落、有机膜变成不同视觉类别。它说明“分类”不能只看截图，交互参数本身就是 shader 的语义空间。

`renderSuperstructure` 沿射线最多 200 步推进，用 `d=abs(map(...))+.07` 近似到结构的距离，在靠近阈值 `h` 时积累密度和 alpha；颜色来自局部噪声、到周期性光点的距离和 hsv 调色。手册中应把它作为“可调体积噪声实验台”：读者学习的不是某个固定形状，而是 slider 参数如何改变噪声场、步长、密度和颜色。

### 质量审计记录

这篇应放在“Shader 内 UI 状态 + 可调体积噪声实验台”。它的核心不是某一个固定星云画面，而是四个 slider 如何通过 Buffer A 存储状态，并驱动 Image pass 中的 spiral noise、步长、密度和颜色变化。

Buffer A 的 `SLIDER_init()` 从上一帧第一个像素读取四个滑杆值，鼠标命中右上控制区域时更新对应通道；`SLIDER_drawAll()` 同时绘制滑杆。Image pass 通过 `textureLod(iChannel1, vec2(0), 0)` 读取参数，并把 Buffer A 的滑杆图层叠到最终画面上。

体积层来自 `SpiralNoiseC()` 和 `renderSuperstructure()`。`SpiralNoiseC` 通过反复叠加 sin/cos 并旋转坐标生成 ridged spiral noise；`map()` 把 slider 注入尺度、频率和厚度；`renderSuperstructure()` 沿 ray 最多 200 步累计密度、局部发光和 alpha。它适合教学“参数空间本身也是 shader 的学习对象”。

源码声明 CC BY-NC-SA 3.0，并基于 Duke、Bers、otaviogood 等来源。知识库可用于本地分析，若要做前端学习功能，建议增加 slider preset 截图和参数记录。
