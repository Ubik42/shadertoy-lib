# Handwritten Digit Recognizer CNN

```yaml
id: msVXWD
name: Handwritten Digit Recognizer CNN
author: kishimisu
source_url: https://www.shadertoy.com/view/msVXWD
local_folder: assets/love-top-1000/000277-msVXWD-Handwritten_Digit_Recognizer_CNN
thumbnail: assets/love-top-1000/000277-msVXWD-Handwritten_Digit_Recognizer_CNN/thumbnail.jpg
render_sample: artifacts/render-samples/msVXWD-Handwritten_Digit_Recognizer_CNN.png
deep_status: reviewed_visual_and_code_mnist_cnn_shader_deep
```

## 简介

一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，Buffer D 把 80 个特征接入 10 类全连接输出，Image pass 计算 softmax、argmax，并把输入层、卷积层、池化层、全连接层、输出概率和预测结果画成一个可交互的网络可视化界面。

在学习地图里，它不是用来学习漂亮材质，而是用来理解“纹理作为张量存储”“fragment shader 作为并行计算 kernel”“多 pass 作为计算图阶段”的案例。它和流体反馈 shader 属于同一类底层能力：都在用 buffer 保存状态，只是一个保存物理场，一个保存神经网络特征图。

## 视觉理解

缩略图和本地截图显示的是一个完整的手写数字识别演示界面，而不是单纯的 shader 图案。右侧是黑底输入画布，用户可以用鼠标画白色数字；左侧和中间按网络层级显示 `Convolution 1`、`Max Pooling 1`、`Convolution 2`、`Max Pooling 2`、`Fully Connected` 和 `Output Layer`。底部还有 `Prediction` 文本和输出柱状图，说明它把神经网络的中间特征和最终分类同时展示出来。

这个作品最重要的学习价值是“真实前向推理被搬进了 fragment shader”。画面不是画了一张 CNN 示意图，而是在 Shadertoy 的多 pass buffer 里保存输入、卷积特征、池化结果和输出 logits，再由 Image pass 计算 softmax 和可视化。它适合归入“shader 作为通用并行计算/可视化平台”的章节。

截图里的预测数字会随输入和缓冲状态变化。由于 Buffer B/C 的卷积和池化采用分帧反馈，静态截图只能代表某一帧的网络状态；要理解它，重点不在某一次预测对不对，而在它如何把 CNN 的张量和计算阶段映射到纹理区域。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A/B/C/D + Image 的交互 CNN。Common 定义了网络常量：输入是 28x28，第一层 8 个 feature map，第二层 5 个 feature map，类别数 10，并保存 MNIST 归一化用的 mean/std。源码注释写明这是一个预训练 MNIST CNN，共 2023 个可训练参数，训练准确率约 98%。这些信息决定了它是一个小而完整的分类器。

Buffer A 是输入绘图缓冲。鼠标按下时，它在画布区域附近用平滑圆形笔刷累积白色笔迹；新一次点击会清掉旧输入。这个 pass 把“交互绘制”转成后续网络可以读取的 28x28 灰度图。

Buffer B 负责第一层卷积和第一层最大池化。源码把 5x5 卷积核权重硬编码在 shader 里，并按屏幕坐标把不同 feature map 放在不同区域。卷积输出经过 ReLU。由于同一个 pass 还要基于上一帧结果做 max pooling，作者采用两帧处理：先写卷积图，下一帧再从 `iChannel1` 读取卷积图，取 2x2 最大值得到 8x12x12 的池化特征。Buffer B 还会在右侧把 28x28 input layer 像素化显示出来。

Buffer C 做第二层卷积和第二层最大池化。它从 Buffer B 读取 8 个 12x12 的 pooled feature map，再用硬编码权重生成 5 个 8x8 卷积特征，随后用同样的反馈方式池化为 5x4x4。这里能看到 shader 与深度学习框架的最大差异：没有动态张量、没有矩阵库、没有循环抽象，网络拓扑直接被写成坐标区域和硬编码表达式。

Buffer D 是全连接输出层。它读取 Buffer C 中 5x4x4 共 80 个特征，对每个类别计算硬编码权重和 bias 的线性组合，写出 10 个 logits。Image pass 再读取这些 logits，用 `getExpSumAndPrediction` 计算 softmax 分母、每类概率和 argmax，并把输出柱状图、预测数字、层名称、边框和特征图面板画出来。

所以这个 shader 有两条并行价值线：计算线是 MNIST CNN 的前向推理；展示线是把每一层中间张量变成可以观察的 UI。它尤其适合说明 Shadertoy 多 pass 不只服务图形特效，也可以服务小规模 GPGPU 教学。

### 教学拆解

建议按六层阅读：

1. 先读 Common 的常量。输入分辨率、feature map 数量、类别数和归一化参数决定了所有 buffer 的空间布局。
2. 再读 Buffer A。它是最容易理解的状态 buffer：鼠标笔迹如何累积、如何重置、如何变成 28x28 输入。
3. 再读 Buffer B 的输入采样和第一层卷积。重点看 `(val-mean)/std` 归一化、硬编码 5x5 权重、ReLU，以及不同 feature map 如何映射到屏幕坐标。
4. 然后读 Buffer B 的 pooling 分支。它从上一帧读取卷积结果做 2x2 max pooling，体现了 Shadertoy 里用反馈 pass 拆计算阶段的方式。
5. 再读 Buffer C 和 Buffer D。第二层卷积/池化把特征压缩到 5x4x4，全连接层把 80 个特征转成 10 个类别 logits。
6. 最后读 Image。`getExpSumAndPrediction` 负责 softmax 与预测，`displayFeatureMaps` 和文字绘制负责把张量解释给人看。

练习时可以先把 Image 里的某个 feature map 放大显示，再改输入数字观察第一层边缘特征和第二层组合特征如何变化。更进一步，可以把某一类输出的权重置零，观察 softmax 柱状图和预测如何变化。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个把手写数字识别 CNN 搬进 Shadertoy 的交互 shader。Buffer A 累积鼠标绘制的 28x28 输入，Buffer B 用硬编码 5x5 权重执行第一层卷积和最大池化，Buffer C 执行第二层卷积和最大池化，Buffer D 把 80 个特征接入 10 类全连接输出，Image pass 计算 softmax、argmax，并把输入层、卷积层、池化层、全连接层、输出概率和预测结果画成一个可交互的网络可视化界面。

在学习地图里，它不是用来学习漂亮材质，而是用来理解“纹理作为张量存储”“fragment shader 作为并行计算 kernel”“多 pass 作为计算图阶段”的案例。它和流体反馈 shader 属于同一类底层能力：都在用 buffer 保存状态，只是一个保存物理场，一个保存神经网络特征图。

学习要点：
- 多 pass 可以把屏幕纹理当成小型张量存储，用像素区域划分网络层。
- 简单 CNN 的权重可以直接硬编码在 shader 中，适合教学和可视化。
- 用 Buffer A 累积鼠标输入，可以做手写板、涂鸦、粒子编辑器等交互状态。
- 显示中间特征图比只显示最终预测更适合讲解模型如何工作。
- Buffer B/C 的卷积和池化不是一次 CPU 调用，而是把上一 pass 的纹理区域当输入张量读取，再把下一层特征写到新的纹理布局。
- 这不是通用 AI 推理框架，而是一个非常具体的 MNIST 小网络可视化；它的价值在于展示 GPU fragment pass 如何拼出计算图。

练习方向：
- 第一阶段做 28x28 鼠标绘制输入 buffer，把笔刷半径、清屏、新笔画重置和像素网格显示调清楚。输入张量可靠之后，再进入卷积层调试。
- 第二阶段画出纹理布局图：输入区、第一层 feature map、pooling 输出、第二层 feature map、全连接输入和 logits 分别占哪些像素区域。先把坐标到张量索引的映射讲清楚。
- 第三阶段单独可视化第一层特征图，不关心最终预测，只观察不同卷积核对横线、竖线、斜线、端点和空白背景的响应。把输入数字逐步改变，记录特征图如何随笔画移动。
- 第四阶段实现一个最小 3x3 卷积 + ReLU，把输出写到纹理某个区域，理解 texel 地址如何对应张量索引。再对照原作硬编码 5x5 权重，理解 shader 中张量布局如何被铺到屏幕坐标。
- 第五阶段在下一 pass 做 2x2 max pooling，对比池化前后的笔画粗细、位置容忍度和信息损失。特别记录为什么 Buffer B/C 需要用上一 pass 的纹理把卷积和 pooling 分成阶段。
- 第六阶段修改、缩放或清零某一类全连接权重，再看 logits、softmax 概率和预测柱状图如何变化。这个练习能说明最终 UI 不是装饰，而是在解释网络输出。
- 第七阶段把它和流体反馈 shader 对照：二者都用 buffer 保存状态和中间量，只是一个保存物理场，一个保存神经网络张量。这样能把它放进“shader 作为计算图/GPGPU”学习主题。
- 第八阶段做工程边界说明：权重硬编码、模型很小、布局固定、编译成本高。学习目标是“纹理即张量、多 pass 即计算图”，不是把 Shadertoy 当通用 AI 推理框架。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 shader 作为小型计算图/GPGPU 的代表案例，学习目标是纹理张量布局、多 pass 阶段和中间特征可视化。
- 前端展示核心：应提供“输入画布、Conv1、Pool1、Conv2、Pool2、FC logits、Softmax output”七段流程图，并把每段对应的 buffer 区域高亮。
- 交互学习方式：用户画数字后，页面应放大某个 feature map，并显示输入笔迹如何改变卷积响应、池化结果和最终概率柱状图。
- 工程边界：模型很小、权重硬编码、布局固定、编译成本高；它适合讲前向推理和可视化，不是通用 AI 运行时。
- 前端展示建议：做成“纹理即张量的 CNN 可视化页”，提供张量布局图、层级特征图放大镜、softmax 柱状图和多帧计算状态提示。

## 其他信息

### 可复用技巧

- 多 pass 可以把屏幕纹理当成小型张量存储，用像素区域划分网络层。
- 简单 CNN 的权重可以直接硬编码在 shader 中，适合教学和可视化。
- 用 Buffer A 累积鼠标输入，可以做手写板、涂鸦、粒子编辑器等交互状态。
- 显示中间特征图比只显示最终预测更适合讲解模型如何工作。
- 反馈 buffer 可以把同一 pass 分成“先写卷积、后读池化”的两帧计算流程。
- Shadertoy 的 UI 绘制能力可以把计算结果包装成教学仪表盘，而不只是输出最终颜色。

### 局限

- 网络规模很小，权重固定，不适合扩展成通用深度学习运行时。
- 输入区域和特征图布局强依赖屏幕坐标。
- 它适合教学演示，不适合作为可靠的生产级数字识别器。
- 卷积和池化依赖多帧反馈，截图可能落在中间状态，复核时最好观察连续帧。
- 硬编码权重让案例可在 ShaderToy 独立运行，但维护和替换模型成本很高。

### 二次复查记录

这个条目是“fragment shader 作为计算图执行器”的代表。它真正执行了一个小型 MNIST CNN 的前向推理，而不是画一张网络结构图。Common 里的 `input_res=28`、`feature_maps_1=8`、`feature_maps_2=5`、`num_classes=10` 决定了所有 buffer 的空间布局；每一层张量都被铺到二维纹理坐标里。

Buffer A 是输入张量生成器，鼠标笔刷把 28x28 画布累积成灰度图，并在新点击时清空旧输入。Buffer B 把第一层卷积 28x28 到 8x24x24 和 max pooling 8x12x12 拆在同一张纹理不同区域里，卷积权重硬编码为展开表达式；pooling 从上一帧的 iChannel1 读卷积结果，所以它本质是用反馈帧分隔计算阶段。Buffer C 用同样方式做第二组卷积/池化，Buffer D 把 5x4x4 的 80 个特征连到 10 个 logits。

Image pass 完成 softmax、argmax 和网络可视化。`getExpSumAndPrediction` 读取 logits，计算概率分母并找最大类别；`displayFeatureMaps` 把指定矩形中的张量区域缩放、裁剪、调色，变成左侧的层级面板。它的教学亮点是计算线和展示线并行存在：学生可以同时看输入、卷积特征、池化特征、全连接值和最终预测。

迁移时应学习“纹理区域即张量布局，多 pass 即计算图阶段”的方法，而不是手工抄权重。适合做小网络、卷积可视化、图像处理 pipeline 和 GPGPU 教学；如果模型更大，就要考虑权重纹理、自动代码生成、离线布局工具，以及避免超长 GLSL 表达式带来的编译时间问题。

### 质量审计记录

审计结论：这篇应归入 shader 作为计算图/GPGPU 教学，而不是图形特效。当前本地截图是空输入状态，显示预测为 1 并不代表作品核心；真正的学习价值在 Buffer A/B/C/D 把输入、卷积、池化、全连接和 logits 映射成纹理区域，并由 Image pass 可视化网络中间状态。

源码核对显示它明确是预训练 MNIST CNN：输入 28x28，第一层 8 个 feature map，第二层 5 个 feature map，输出 10 类，总参数 2023。Buffer B/C 用多帧反馈拆分卷积与 max pooling，Image pass 的 `getExpSumAndPrediction` 读取 logits 做 softmax 和 argmax。这是“多 pass 即计算阶段，纹理即张量”的非常明确案例。

教学手册中应避免把它写成“shader 能跑 AI 所以万能”。客观边界是：网络极小、权重硬编码、编译成本高、输入布局固定，适合展示 CNN 前向推理和特征图可视化，不适合当通用深度学习运行时。后续若做工程化复用，应该走权重纹理、自动代码生成和布局工具。
