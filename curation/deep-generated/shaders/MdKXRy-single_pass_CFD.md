# single pass CFD

```yaml
id: MdKXRy
name: single pass CFD
author: flockaroo
source_url: https://www.shadertoy.com/view/MdKXRy
local_folder: assets/love-top-1000/000194-MdKXRy-single_pass_CFD
thumbnail: assets/love-top-1000/000194-MdKXRy-single_pass_CFD/thumbnail.jpg
render_sample: artifacts/render-samples/MdKXRy-single_pass_CFD.png
draft_source: manual_code_visual_review
deep_status: reviewed_visual_and_code_rotational_self_advection_cfd
```

## 视觉判断

缩略图是一张彩色流体/颜料场：黄绿色主流从左上向右中推进，青蓝和紫色在边缘形成涡旋，右侧有粉红红色大块染料，整体像多种颜料被湍流撕扯、旋转和拉伸。它的视觉关键不是真实水面折射，而是二维颜色场在持续自平流后形成的长条、卷边、羽化和多尺度涡旋。

本地自动截图几乎是一整块蓝色，说明离线预览停在初始化或早期状态。源码和原描述都写得很明确：按 `i` 可以初始化图像，Buffer A 需要自反馈运行一段时间才会出现复杂流纹。对 simulation shader 来说，首帧截图通常没有教学意义。

## 代码理解

结构非常精简：Buffer A 是唯一模拟状态，Image pass 只是直接显示 Buffer A。Buffer A 的通道包括自身反馈、随机纹理、初始化图像和 keyboard。`init` 函数在 `iFrame <= 4` 或按下 `KEY_I` 时把初始化纹理拷贝进状态场。

作者在注释里说明核心思想：self-advection 是 purely rotational on all scales，因此不需要 divergence-free step。传统稳定流体通常要有速度场、平流、扩散、压力投影和散度清除；这里不做完整 CFD，而是用多尺度旋转采样构造近似不可压缩的运动。

`getRot(uv, sc)` 是关键函数。它围绕当前 uv 在半径 `sc` 上取 `RotNum` 个方向样本，读取上一帧纹理的 xy 分量作为局部向量 `v`，再用 `cross(v, p2) / dot(p2, p2)` 估计这个尺度上的旋转量。`angRnd` 会给采样方向加随机角度，`posRnd` 可给采样位置加扰动。`RotNum=3` 说明它只用三个方向估计局部旋度，性能很低成本。

主循环从像素尺度 `sc=1/max(res.x,res.y)` 开始，逐级把尺度翻倍，最多 20 层，直到 `sc > 0.7`。每一层都随机选择方向，在圆周上采样 `getRot`，再把旋转量转成垂直方向的位移 `v += p2.yx * rot * vec2(-1, 1)`。这相当于在多个尺度上叠加由局部旋度驱动的位移场。

最后，Buffer A 用 `texture(iChannel0, fract(uv + v * 3.0 / Res.x))` 从上一帧反向采样，完成自平流。中心还加了一个小 motor：`fragColor.xy += 0.01 * scr.xy / (...)`，持续向中心附近注入旋转/扩张动力，避免场完全静止。因为输出仍然是纹理颜色/向量，下一帧又会把它当作状态继续更新，涡旋会不断被放大、扯开和重新折叠。

Image pass 没有调色逻辑，只是读取 Buffer A。也就是说，缩略图中的丰富颜色来自初始化图像在反馈中被持续搬运，而不是后处理 palette。

## 重写简介

这是一个单 buffer 的二维流体近似。它不求压力、不做显式散度清除，而是从上一帧场中估计多尺度局部旋度，把旋度转换成采样位移，再用反馈纹理自平流颜色场。随机方向采样提供统计平均，多尺度循环提供大涡和小涡，中心 motor 提供持续能量。它是“用旋转驱动的自反馈流体纹理”，不是严格物理 CFD。

## 教学拆解

### 1. 它为什么叫 single pass CFD

这里的 single pass 指模拟状态只有 Buffer A 一个 pass。传统流体通常需要多个 pass：计算速度、advect、求 divergence、Jacobi pressure、subtract gradient。这个 shader 把这些步骤都绕开，用一个旋转式采样公式直接更新状态。因此它很适合教学“流体近似的另一种思路”：少做物理解算，多利用反馈和旋度视觉。

### 2. 旋度估计如何产生流动

`getRot` 在一个小圆周上采样邻域向量，计算向量和半径方向的 cross。若邻域向量沿圆周转动，cross 会累积出明显旋转量；若只是径向扩张或随机噪声，结果会弱一些。把这个旋转量再转成垂直位移，就能让纹理沿局部旋转方向被搬运。视觉上，它会形成卷边和涡核。

### 3. 多尺度为什么重要

只在一个像素尺度上算旋转，画面会只有细碎噪声；只在大尺度上算，细节会糊成大片。主循环从小尺度开始，逐级翻倍，把不同大小的旋转都叠到位移 `v` 中。结果是大色块被整体卷动，小边缘又被撕出细纹。缩略图里黄绿、青蓝、粉红之间的羽化边缘正是多尺度反馈的结果。

### 4. 随机采样如何替代高阶求解

作者提到 stochastic sampling 会随时间得到 higher order scales 的 proper mean values。这里不是一帧内精确积分很多方向，而是每帧用少量随机方向，依靠 feedback 和时间平均逐步收敛出复杂运动。`RotNum` 越高，单帧旋度估计越稳定；`angRnd` 越高，运动越随机、越能打破方向性，但也更容易产生噪声。

### 5. 为什么不需要 divergence-free step

严格地说，它不是“真的不需要不可压缩约束”，而是它的位移由旋转分量构造，视觉上更接近无源旋涡场。因为主要运动来自局部旋转而不是任意速度场，画面不会明显出现全局膨胀/塌缩。它牺牲了物理准确性，换来单 pass 的速度和非常强的纹理化流体观感。

### 6. 初始化和 motor 的作用

初始化纹理提供颜色分布和初始状态；中心 motor 提供持续扰动。没有初始化，画面可能只是一块平色；没有 motor，反馈最终可能趋于平滑或静止。simulation shader 的文档必须记录这两个条件，否则读者会误以为算法没有效果。

## 可复用技巧

- 单 buffer 自反馈可以保存随时间演化的颜色/速度混合状态。
- 局部旋度估计可以制造涡旋感，适合颜料、烟雾、云图、抽象流体纹理。
- 多尺度旋转采样比单尺度 blur/advection 更容易得到大结构和细节同时存在的流动。
- 随机方向采样可用时间平均换取低成本近似。
- 中心 motor 或外部 force 很重要，否则反馈系统可能缺乏持续能量。
- 对 simulation shader，预览器应支持按键初始化和 settle 帧数，而不是只抓首帧。

## 局限

- 它不是完整流体求解，没有压力投影、边界条件、质量守恒或真实速度场。
- 输出颜色和状态混在同一张纹理里，难以像标准 CFD 那样分别调试速度/密度/压力。
- 视觉高度依赖初始化图像、随机纹理和时间演化，单帧蓝屏不能代表效果。
- 参数 `RotNum`、`angRnd`、motor 强度和采样尺度需要一起调，单独改某个值可能迅速破坏稳定性。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：流体模拟主题高价值样本；当前自动截图蓝屏，需要源码解释其真实机制。
- Pass / 状态结构：Buffer A 读取自身反馈、随机纹理、初始化纹理和 keyboard；Image 直接显示 Buffer A。
- 资源判断：没有模型资源；两张 2D 纹理分别用于随机采样和初始化颜色场，核心是反馈状态。
- 当前预览问题：需要按 `i` 或初始帧重置，并运行足够多帧；离线首帧容易停在近似平色。
- 教学定位：放入“反馈模拟 / 近似流体 / 旋度与自平流 / 单 pass simulation”章节。
