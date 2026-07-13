# Hangman+Alphabet Recognizer CNN

```yaml
id: mtKGDw
name: Hangman+Alphabet Recognizer CNN
author: kishimisu
source_url: https://www.shadertoy.com/view/mtKGDw
local_folder: assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN
thumbnail: assets/love-top-1000/000117-mtKGDw-Hangman_Alphabet_Recognizer_CNN/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_shader_cnn_app
```

## 简介

Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网络推理和 GUI 绘制。

## 视觉理解

缩略图是一套完整的 shader 内交互应用：左侧是发光橙色吊人游戏界面，底部有英文字母状态；右侧是黑底手写输入区域，白色像素笔迹形成一个大写字母，下面有 `Clear` 和 `Try` 按钮。画面中央有一条竖向分隔线，整体更像小型 GUI 程序，而不是传统的抽象视觉或 3D 渲染。

这个案例的独特性在于它把“游戏状态机 + 手写输入画布 + CNN 推理 + 神经网络可视化 + 字体 UI”全部塞进 Shadertoy 多 buffer。学习时应把它归到 shader 内应用、GPGPU 式数据布局和神经网络推理，而不是归到光照、SDF 或普通纹理采样。

## 代码理解与教学拆解

### 当前代码阅读

这是一个四 Buffer 加 Image 的 shader 内 CNN 应用。作者在 Image 注释里写明模型识别大写手写字母，输出 26 类；网络结构使用 4 个卷积层、两次 max pooling、一个 fully connected 层和 softmax/prediction。为了让每帧得到预测结果，作者把不同网络层拆在不同 buffer 的不同像素区域中计算。

Pass 结构可以这样读：

- Common：定义难度 `MAX_ATTEMPTS`、40 个待猜单词字典、输入分辨率 `28x28`、各层 feature map 数量和输出尺寸。还用 font atlas 纹理和宏生成 UI 文本。
- Buffer A：保存吊人游戏状态和输入画布。顶部若干像素记录游戏状态、当前预测、当前单词长度、分辨率；倒数第二/三行保存隐藏单词和 26 个字母是否已尝试；其余区域累积鼠标笔迹。`Try`、`Clear`、手动点字母和 game over 都在这里更新。
- Buffer B：执行 CNN 的第 1 个卷积层、第 1 次 max pooling，以及第 4 个卷积层的一部分。权重直接硬编码成大量常数乘加，并在每层后用 ReLU。
- Buffer C：执行第 2/3 个卷积层和第 2 次 max pooling。它从前一 buffer 的 feature map 区域读取，再把结果写回自己的像素网格。
- Buffer D：执行 fully connected 层和 softmax。它先把 4x4x若干 feature map 展平成向量做全连接，再对 26 个类别做 `exp` 和归一化，并把最高置信预测写在 `x=num_classes, y=1` 的像素。
- Image：负责显示。左侧可切换游戏界面和神经网络可视化界面；右侧显示输入层、当前画布、按钮和预测字母。`displayFeatureMaps` 会把 buffer 中的 feature map 区域裁出来，用调色板显示。

它的关键不是“shader 会 AI”这个噱头，而是把 CNN 张量变成纹理坐标和像素地址：feature map 横向排布，层输出占据 buffer 中的矩形区域，下一层通过 `texelFetch` 精确读取上一层。鼠标画布本身也是一个纹理状态，既供模型读取，也供 UI 显示。

### 教学拆解

建议按三个层面学习：

1. 应用层：先不看 CNN 权重，只读 Buffer A 和 Image。理解一个 shader 如何用 buffer 像素保存“当前单词、猜错次数、鼠标点击记忆、按钮状态、画布内容”。
2. 数据层：再读 Common 中的 `input_res`、`f1..f6`、`F1..F6`。把每一层 feature map 画成矩形布局图，搞清楚为什么 `8x26x26`、`8x24x24`、`10x10x10` 这些张量能塞进二维 buffer。
3. 推理层：最后读 Buffer B/C/D 的卷积、pooling、fully connected 和 softmax。权重常数很长，不需要逐个背；重点是看 `texelFetch` 如何代替数组访问，ReLU/MaxPool/Softmax 如何在片元着色器中落地。

这个 shader 是“前端式交互 + 计算 shader 思维”的好教材。它能说明 Shadertoy 的 fragment pass 虽然没有传统 CPU 状态，但只要把状态写进 buffer，下一帧就能继续读写，足以实现小应用。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体、读 ShaderToy 工程、拆函数与调试。难度 5，定位：参考样本。

学习说明：

Shadertoy 内的吊人游戏与手写字母识别器。它用 Buffer A 维护游戏状态和鼠标绘制输入，用 Buffer B/C/D 将 28x28 画布送入硬编码卷积网络、池化、全连接和 softmax，再由 Image pass 同时绘制游戏 UI、输入画布、预测结果和特征图可视化。适合学习 shader 内状态机、纹理化张量布局、GPU 上的最小神经网络推理和 GUI 绘制。

学习要点：
- 用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。
- 手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，`Clear` 或 `Try` 时清空。
- 小型神经网络可以把权重硬编码为常数乘加，把 feature map 当作纹理中的矩形区域，用 `texelFetch` 精确读取。
- Feature map 可视化不需要额外数据，只要把中间张量区域按比例裁出来，再用 palette 映射数值。
- 它同时是游戏和推理应用：Buffer A 的应用状态、Buffer B/C/D 的计算图、Image 的 GUI 必须一起读。

练习方向：
- 第一阶段做 28x28 手写画布。鼠标写入 buffer，Clear 清空，Try 锁定输入，显示笔刷强度、画布像素和输入锁状态，确认交互可持久保存。
- 第二阶段画状态 texel 表。把当前单词、猜错次数、预测字母、点击锁、分辨率哨兵、当前单词长度等固定像素位置用颜色可视化。
- 第三阶段实现最小卷积。用一个 3x3 卷积核输出单层 feature map 到固定矩形区域，并在 Image pass 中放大显示，理解纹理化张量布局。
- 第四阶段验证张量布局。给每个 feature map 区域画边框、坐标和通道号，确认 `texelFetch` 读取的是预期权重和激活值。
- 第五阶段补最小推理链。加入 max pooling、全连接和 softmax，先识别 2 到 3 类假字母，观察 feature map、logits 和概率分布如何跨 buffer 传递。
- 第六阶段接 Hangman 规则。让预测结果真正改变字母尝试列表、胜负状态、错误计数和 UI 文本，区分推理输出与游戏状态更新。
- 第七阶段做错误样本调试。显示预测 top-3、置信度、输入画布缩放图和中间 feature map，记录误判来自输入笔迹、画布归一化还是模型权重。
- 第八阶段写运行边界。硬编码 CNN 权重只是可行性展示，不是推荐部署方式；字体 atlas、鼠标输入、多 buffer 顺序和 feedback warm-up 都是必要条件。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 shader 内完整交互应用样本，组合了游戏状态机、手写画布、CNN 推理、特征图可视化和字体 UI。
- 前端展示核心：应提供应用状态表、张量布局图、feature map 放大镜、预测 top-3、Hangman 规则状态和输入画布调试。
- 学习分层：先读 Buffer A 的游戏/画布状态，再读 B/C/D 的卷积池化与 softmax，最后读 Image 的 UI 和特征图展示。
- 工程边界：权重硬编码、模型小、布局固定、依赖字体 atlas 和多 buffer 顺序；它是教学可行性案例，不是推荐的生产推理架构。
- 前端展示建议：做成“Shader 内 CNN 应用页”，让用户能从一个手写字母追踪到 feature map、logits、softmax 和游戏状态更新。

## 其他信息

### 可复用技巧

- 用固定像素位置保存小型应用状态，例如游戏状态、点击锁、当前预测、分辨率哨兵和当前单词长度。
- 手写画布可以直接存在 buffer 中，鼠标按下时对邻近像素加笔刷强度，`Clear` 或 `Try` 时清空。
- 小型神经网络可以把权重硬编码为常数乘加，把 feature map 当作纹理中的矩形区域，用 `texelFetch` 精确读取。
- Feature map 可视化不需要额外数据，只要把中间张量区域按比例裁出来，再用 palette 映射数值。
- Shader 内 UI 可以用字体贴图 + 字符宏绘制按钮、标签和预测文本，比手写大量线段更可维护。

### 局限

- 模型权重硬编码在 GLSL 中，文件体积极大，维护和修改都不方便；它展示的是可行性，不是推荐的生产部署方式。
- 识别范围限制在大写字母，作者也说明模型对 I、D、V 等字母比较吃力。
- 推理和游戏都依赖多 buffer 读写顺序、鼠标输入和字体贴图；离线预览如果不模拟交互，只能看到默认状态。
- 它没有外部模型文件或 3D 模型资源；CNN 权重已经内联在 shader 源码里，外部纹理主要是字体 atlas。
- 由于很多层被塞进同一帧的不同 buffer 区域，可读性比常规 ML 代码差，教学时最好先画数据布局图。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 96；这是 1000 个样本中少见的 shader 内 ML/应用案例，能补足“shader 不只是视觉效果，也能承载状态机和推理管线”的教学维度。
- 视觉复查：缩略图为左侧 Hangman 游戏、右侧 Draw Area 和按钮，当前预测为手写大写字母。画面主轴是交互应用，不是自然场景或光照材质。
- Pass / 状态结构：Common 定义字典、网络尺寸和字体工具；Buffer A 保存游戏状态和输入画布；Buffer B/C 分担卷积与池化；Buffer D 做全连接、softmax 和最高置信预测；Image 绘制游戏 UI、画布、按钮、预测和 feature map 可视化。
- 源码关键点：`isGameWon`、`getCurrentWordLength`、`clickOnTry`、`i(vec2 p)`、多段硬编码卷积、`displayFeatureMaps`、`texelFetch(iChannel2, ivec2(num_classes, 1), 0)` 是理解这份 shader 的主轴。
- 资源判断：没有 3D 模型；没有外部神经网络模型文件。唯一关键外部资源是字体/字符 atlas 纹理，神经网络权重写死在 GLSL 中。
- 后续可扩展笔记：拆成“ShaderToy buffer 作为应用状态表”“CNN feature map 二维纹理布局”“hardcoded CNN weights in GLSL”“shader GUI 字体与按钮系统”四个教学条目。

### 质量审计记录

- 分类确认：应归入 shader 应用/游戏 UI/神经网络推理章节。它不是视觉特效，而是多 buffer 应用状态机和 CNN 推理管线。
- 技术可信度：已有分析准确覆盖 Buffer A 状态表和画布、Buffer B/C 卷积池化、Buffer D 全连接 softmax、Image UI/feature map 可视化和字体 atlas 依赖。需要强调权重硬编码是演示可行性，不是推荐部署方式。
- 学习价值：适合展示 Shadertoy buffer 可承载小应用和 GPGPU 数据布局。读者能学习纹理化张量、状态持久化、交互 UI 和推理输出如何协作。
- 对照关系：可与 Battleships、Digital Rain、font 系统和普通 ML 推理代码对照；本例代表 shader 内完整交互应用。
