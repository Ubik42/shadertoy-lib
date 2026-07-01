# notebook drawings

```yaml
id: XtVGD1
name: notebook drawings
author: flockaroo
source_url: https://www.shadertoy.com/view/XtVGD1
local_folder: assets/love-top-1000/000572-XtVGD1-notebook_drawings
render_sample: artifacts/render-samples/XtVGD1-notebook_drawings.png
deep_status: reviewed_code_render_input_limited
```

## 视觉判断

本地截图只显示纸张网格和轻微噪声，不足以代表作品。源码依赖 `iChannel0` video 输入，描述也提到可以用 webcam；我们当前自动预览没有真实视频源，所以只看到了 notebook/paper 质感和很弱的边缘结果。

## 代码理解

单 Image pass，输入一个 video 和一个随机纹理。目标是把视频/摄像头画面转成手绘铅笔效果。`getCol` 按宽高比从视频采样颜色，并把高亮区域压向灰色；`getVal` 取灰度，`getGrad` 计算亮度梯度。

主循环有 3 个方向 `AngleNum`，每个方向采 16 个样本 `SampNum`。它沿方向及其垂直方向偏移，比较梯度在笔触方向上的投影，把边缘梯度转成线条强度 `col`；同时用随机纹理 `getColHT` 做半调/纸面颗粒。最后乘上 `karo` 网格纸纹和 vignette，形成“视频轮廓被铅笔线扫出来”的效果。

## 重写简介

一个视频到手绘笔记本风格的后处理 shader。它从 webcam/video 中采样颜色和亮度梯度，在多个方向上累积边缘线条，再叠加随机半调、纸张网格和暗角，让输入画面像画在方格纸上的铅笔/手绘图。当前本地样本缺少真实视频输入，只能确认纸张和算法结构。

## 可复用技巧

- 多方向梯度采样可以把照片/视频边缘转成笔触。
- 随机纹理半调能让线条更像纸面墨迹。
- 单独考虑输入视频宽高比，避免 webcam 被拉伸。
- 纸张网格可作为最终乘色层，成本很低。

## 局限

- 没有视频/摄像头输入时，自动截图几乎没有主体内容。
- 效果质量强依赖输入对比度和分辨率。
- 这是后处理风格化，不会理解画面语义。
