# Handwritten Digit Recognizer CNN

```yaml
id: msVXWD
name: Handwritten Digit Recognizer CNN
author: kishimisu
source_url: https://www.shadertoy.com/view/msVXWD
local_folder: assets/love-top-1000/000277-msVXWD-Handwritten_Digit_Recognizer_CNN
render_sample: artifacts/render-samples/msVXWD-Handwritten_Digit_Recognizer_CNN.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图像一个嵌在 ShaderToy 里的神经网络演示界面：右侧是用户绘制数字的黑色画布，底部显示预测数字，左侧和中间是卷积层、池化层和特征图的可视化。当前样本里预测结果显示为 `1`。

## 代码理解

这是一个多 pass 的交互 CNN。Buffer A 是绘图缓冲：鼠标按下时在画布区域累积白色笔迹，并在新一次点击时重置。Buffer B 做第一层卷积和最大池化，源码里直接写死多组 5x5 权重；卷积结果经过 ReLU 后写入特征图区域。

Buffer C 继续执行第二层卷积/池化和全连接计算，Buffer D 保存或整理输出。Image pass 不只是显示输入，它还通过 `getExpSumAndPrediction` 对输出做 softmax 分母与 argmax，最后把各层特征图、标签和预测数字画成完整 UI。换句话说，这不是“模拟 CNN 的图”，而是在 fragment shader 里实际执行一个小型前向推理。

## 重写简介

一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。它用多个缓冲分别保存输入笔迹、卷积特征、池化结果和输出概率，在 GLSL 中硬编码网络权重并完成前向推理，同时把中间特征图可视化出来。

## 可复用技巧

- 多 pass 可以把屏幕纹理当成小型张量存储，用像素区域划分网络层。
- 简单 CNN 的权重可以直接硬编码在 shader 中，适合教学和可视化。
- 用 Buffer A 累积鼠标输入，可以做手写板、涂鸦、粒子编辑器等交互状态。
- 显示中间特征图比只显示最终预测更适合讲解模型如何工作。

## 局限

- 网络规模很小，权重固定，不适合扩展成通用深度学习运行时。
- 输入区域和特征图布局强依赖屏幕坐标。
- 它适合教学演示，不适合作为可靠的生产级数字识别器。

