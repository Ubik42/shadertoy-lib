# Will it blend

```yaml
id: lsdGzN
name: Will it blend
author: nmz
source_url: https://www.shadertoy.com/view/lsdGzN
local_folder: assets/love-top-1000/000253-lsdGzN-Will_it_blend
render_sample: artifacts/render-samples/lsdGzN-Will_it_blend.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一个颜色混合实验台：左侧是大块弯曲/圆柱形色带，右侧是多条竖向渐变条和色块。它不是追求单一漂亮画面，而是在同一屏中比较不同色彩插值方式的差异。

## 代码理解

作者实现了多套颜色空间转换和混合：sRGB 处理、RGB 到 XYZ/Lab/Lch、Lch 回 RGB、HSV 互转、HSV hue 环绕插值，以及一个自定义 `iLerp`。说明中明确比较 RGB lerp、HSV blending、CIE Lch 和 custom blending。

关键在 `iLerp`：它先做普通 RGB 混合，再估计理想饱和度与当前混合饱和度的差异，沿远离 RGB 立方体灰轴的方向修正颜色，避免普通 RGB 插值在中点变脏、变灰。场景中的圆柱和渐变条就是把这些插值结果并排展示出来。

## 重写简介

一个颜色插值方式对比 shader。它把 RGB、HSV、CIE Lch 和自定义饱和度修正混合放在同一画面中，直观展示为什么普通 RGB lerp 容易变灰，以及如何通过颜色空间或饱和度补偿得到更鲜活的渐变。

## 可复用技巧

- 色彩工具 shader 应同时提供可视化比较，而不只给函数。
- Hue 插值需要处理角度环绕，否则红色到紫色等过渡会绕错方向。
- 在 RGB 空间做混合后再补偿饱和度，是比完整感知色彩空间更便宜的折中。
- 用鼠标改变端点颜色，能快速暴露插值算法的弱点。

## 局限

- 这是教学/比较型 shader，画面本身不是最终作品。
- CIE Lch 转换代码较长，移植到性能敏感 shader 时要考虑成本。
- 自定义混合是经验修正，不等同于严格感知一致的色彩模型。

## 二次复查记录

Will it blend 应归入“颜色空间与渐变质量”章节。它不是为了做一个漂亮场景，而是把 RGB lerp、HSV blending、CIE Lch blending 和作者自定义的 improved RGB blending 放到同屏对比。对 shader 学习很重要的一点是：颜色插值不是无关紧要的后处理细节，错误的空间会让高饱和颜色中途变灰、变脏或亮度跳变。

源码前半部分是颜色工具库。Lch 路径先用矩阵把 RGB 转 XYZ，再经 Lab 得到 Lch，用 `lerpAng` 处理 hue 环绕；HSV 路径用 Sam Hocevar/IQ 风格的 `rgb2hsv/hsv2rgb`，同样要处理 hue 的圆周插值。`iLerp` 则是折中方案：先 `mix(a,b,x)` 得到 RGB 中点，再比较当前饱和度与两端饱和度插值的差 `sd`，沿远离 RGB 灰轴的方向 `dir` 做位移，尽量避免中间掉饱和。

画面设计也很有教学性。左侧 3D 圆柱/切片对象用 Lch 和 HSV 生成空间色彩，右侧四条竖向矩形分别显示 RGB、HSV、Lch 和 improved RGB；鼠标会改变两端色相、饱和度和亮度，因此用户能直接看到算法在不同端点组合下的弱点。作者注释还给出大致指令成本：RGB 最便宜，HSV 中等，Lch 最贵，自定义方法在质量和成本之间折中。

教学手册应强调它的复用单位不是整幅画，而是“颜色混合策略选择”。做 UI 渐变、粒子色带、热力图、材质 ramp、调色器时，可以按需求选择 RGB、HSV、Lch 或便宜的饱和度补偿。源码注释引用了 improved color blending 思路和色彩空间资料，但头部没有明确开源许可证，公开复用前要回到原页面确认授权。

## 后续复查重点

- 教学书中建立“什么时候 RGB lerp 足够，什么时候要 HSV/Lch”的决策表。
- 可和 palette/ramp、tone mapping、gradient UI 条目交叉引用。
- 前端标签建议补 color-space-blending、lch-hsv-rgb、technical-comparison。

## 质量审计记录

审计结论：这篇应归入颜色空间/渐变质量参考，而不是艺术效果章节。截图是实验台：左侧圆柱和右侧竖条共同比较 RGB、HSV、CIE Lch 和自定义 improved RGB blending 的差异。

教学手册中要把它转成决策知识：RGB lerp 成本最低但高饱和远色相容易变灰；HSV 能保饱和但亮度感可能跳；Lch 更接近感知平滑但成本最高；`iLerp` 通过估计饱和度误差并沿远离 RGB 灰轴方向补偿，是一种工程折中。源码注释中的指令成本对照很适合做表格。

质量边界：源码头部没有明确开源许可证，应谨慎复用；但它的分析价值很高。教学书中应服务 UI 渐变、粒子 ramp、热力图、调色器和材质色带，而不是只展示单张画面。
