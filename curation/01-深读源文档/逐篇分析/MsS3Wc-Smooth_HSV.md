# Smooth HSV

```yaml
id: MsS3Wc
name: Smooth HSV
author: iq
source_url: https://www.shadertoy.com/view/MsS3Wc
local_folder: assets/love-top-1000/000197-MsS3Wc-Smooth_HSV
render_sample: artifacts/render-samples/MsS3Wc-Smooth_HSV.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。

## 视觉理解

截图是一张从左到右改变 hue、从下到上增加 value 的 HSV 色块。上方是亮彩虹，底部逐渐变黑，中间过渡更平滑。它是颜色空间函数演示，不是场景 shader。

## 代码理解与教学拆解

### 当前代码阅读

这个 shader 使用 MIT License。它对比两种 HSV 到 RGB 的转换：`hsv2rgb` 是标准的分段线性形式，RGB 分量在 hue 线性插值时存在 C1 不连续；`hsv2rgb_smooth` 在 clamp 后对 rgb 做 `rgb*rgb*(3.0-2.0*rgb)` cubic smoothing，让 RGB 曲线在分段连接处变得更平滑。

主函数把屏幕 x 当 hue，y 当 value，saturation 固定为 1。`sin(2.0*iTime)` 通过 smoothstep 控制标准转换与平滑转换之间来回混合，所以动画中可以观察两种转换在彩虹带上的差异。

### 教学拆解建议

- 标签建议：MIT、HSV、颜色空间、smoothstep、palette、C1 continuity、工具函数。
- 教学中应配合标准版/平滑版对比图，说明平滑代价是偏离标准定义。
- 可与 cosine palette、ACES tone mapping、sRGB/linear 转换章节互相索引。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 坐标系统、时间驱动与调色。辅助关联：Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。

学习说明：

一个平滑 HSV 转 RGB 的颜色空间演示。它在标准 HSV 分段线性转换之后加入 cubic smoothstep，使 hue 线性变化时 RGB 分量更连续，并用全屏 hue/value 渐变对比标准版本和平滑版本。

学习要点：
- 对 HSV 彩虹渐变，标准转换可能出现导数不连续；对 RGB 分量做 cubic smoothing 能改善视觉过渡。
- `rgb*rgb*(3-2*rgb)` 能让标准 HSV 三角波更平滑，但它会偏离严格 HSV 定义。
- 颜色函数演示可以直接把屏幕坐标映射为 hue/value 参数，最清楚。
- 这种小函数很适合进入 shader 工具库，给 palette、UI 色带和光效渐变复用。
- 视觉用途和颜色科学转换要分开：好看的 palette 函数不一定是标准颜色空间实现。

练习方向：
- 第一阶段实现标准 `hsv2rgb`。把屏幕 x 映射为 hue、y 映射为 value，画出全屏色带，并输出 R/G/B 随 hue 变化的一维曲线。
- 第二阶段加入 cubic smoothing。在标准输出后对 RGB 分量应用 `rgb*rgb*(3-2*rgb)`，做出 `hsv2rgb_smooth`；放大 hue 分段连接处，观察导数突变如何被平滑。
- 第三阶段做多种对比视图。用时间混合、左右分屏、差值图、一维曲线和局部放大五种方式对比标准版和平滑版，确认差异不只来自主观观感。
- 第四阶段试其它 smoothing。比较 quintic smoothing、cosine smoothing 和不平滑版本，记录视觉更平滑、亮度变化和偏离标准 HSV 定义的取舍。
- 第五阶段接实际应用。把函数接到 cosine palette、UI 色带、光效渐变、debug false-color、粒子颜色和热力图里测试，确认哪些用途更需要平滑连续性。
- 第六阶段写工具库规范。说明它是视觉 palette 工具函数，不是严格颜色科学转换；需要标准 HSV/HSL、色彩管理或科学可视化时不要无条件替换。
- 第七阶段保留授权信息。MIT 许可可进入工具库，但函数注释里应保留来源、用途和“smooth variant”的语义，避免后续误当标准转换。
- 做导数曲线页：把标准 HSV 和 smooth HSV 的 R/G/B 曲线、一阶差分和局部分段连接点画在同一屏。这个条目的学习点是连续性，不只是最终色带更好看。
- 建立误差图：显示标准 HSV 与 smooth HSV 的 RGB 差值、亮度差值和色相偏移。平滑版会偏离标准定义，偏离量应可见。
- 做 UI 可读性测试：用标准版和平滑版生成按钮、滑条、热力图和调试 false-color，检查文字覆盖、色阶分辨率和视觉断层。
- 增加线性空间/sRGB 对照：在 sRGB 中直接平滑和在线性空间中处理后再输出，比较饱和度和明度变化。颜色工具函数应明确运行色彩空间。
- 前端学习页建议提供函数签名、MIT 许可、标准/平滑/差值/曲线四个 tab，方便后续把它作为工具库函数引用。

### 学习拆解与前端展示补充

- 推荐学习定位：这是颜色工具函数基础课，适合放在 palette、debug false-color、UI 色带和光效渐变之前学习。
- 前端展示应以对比为主：标准 HSV、smooth HSV、RGB 差值、亮度差值和 R/G/B 曲线要能切换，重点说明连续性改善来自 cubic smoothing。
- 工具库信息：MIT 许可可复用，函数旁应保留来源和“视觉平滑变体”的语义；它适合 palette，不适合严格颜色科学转换。
- 练习面板建议：提供 hue/value/saturation 映射、cubic/quintic/cosine smoothing、sRGB/linear 处理位置和时间混合速度。
- 前端展示建议：做成“颜色函数工具卡”，默认显示全屏色带，旁边附函数签名、许可、标准/平滑/差值/曲线四个 tab。

## 其他信息

### 可复用技巧

- 对 HSV 彩虹渐变，标准转换可能出现导数不连续；对 RGB 分量做 cubic smoothing 能改善视觉过渡。
- 颜色函数演示可以直接把屏幕坐标映射为色彩参数，最清楚。
- 这种小函数很适合进入工具库，给 palette 和 UI 色带复用。

### 局限

- 平滑版会偏离标准 HSV/HSL 定义，适合视觉用途，不适合作严格颜色学转换。
- MIT 允许复用，但需要保留版权与许可声明。

### 二次复查记录

这条应放进“颜色函数工具箱 / palette 基础”。它不是视觉场景，而是一个小而重要的函数教学：标准 HSV 到 RGB 的分段线性转换在 hue 分段连接处只有 C0 连续，RGB 分量的导数不连续；当 hue 被线性动画或空间渐变驱动时，这些折点会造成不够顺滑的色带。

`hsv2rgb_smooth` 的做法非常直接：先按标准公式得到 clamp 后的 RGB 三角波，再对每个分量应用 cubic smoothstep `rgb*rgb*(3-2*rgb)`。这会让 RGB 曲线达到 C1 连续。源码注释还提到如果需要 C2 连续，可以换成 quintic polynomial，但这些都会偏离严格 HSV 定义。

教学中应强调“视觉工具函数”和“颜色科学转换”的边界。对于 shader 调色板、UI 渐变、光效色带，它通常更好看；对于需要标准 HSV/HSL 数值一致性的工具，则不应偷偷替换。

### 质量审计记录

审计结论：这篇应归入 MIT color utility / smooth HSV-to-RGB conversion / palette continuity reference。它不是场景 shader，而是一个可进入工具库的小型颜色函数教材。

教学手册中建议直说问题和代价：标准 `hsv2rgb` 把 hue 映射成分段线性的 RGB 三角波，线性移动 hue 时 RGB 分量在分段连接处不够平滑；`hsv2rgb_smooth` 在 clamp 后对每个 RGB 分量应用 `rgb*rgb*(3.0-2.0*rgb)`，让视觉渐变更顺滑。主函数用屏幕 x 表示 hue、y 表示 value，并用 `smoothstep(-0.2,0.2,sin(2*iTime))` 在标准版和平滑版之间动画混合，适合直接做对比图。

质量边界：源码明确 MIT License，复用时保留版权和许可声明。平滑版偏离标准 HSV/HSL 定义；学习书中应把它放在 shader palette/UI 渐变工具函数里，而不是严格颜色科学转换。
