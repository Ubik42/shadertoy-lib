# One Sample Blur

```yaml
id: MsdGD2
name: One Sample Blur
author: iq
source_url: https://www.shadertoy.com/view/MsdGD2
local_folder: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur
thumbnail: assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/thumbnail.jpg
render_sample: artifacts/render-samples/MsdGD2-One_Sample_Blur.png
deep_status: reviewed_visual_and_code_one_sample_blur_feedback_runtime_issue_cc_by_nc_sa_3
```

## 简介

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

## 视觉理解

本地预览截图当前是接近纯白的画面，不能可靠展示原 shader 预期效果。结合源码看，它本应显示一张程序生成的图像被 feedback buffer 重复做 2x2 box blur 的过程。这个条目按源码复核为主，前端应标记为“本地预览受限”，读者应把重点放在采样坐标、linear filtering 和自反馈初始化顺序上。

视觉分类不应是几何/SDF，而应是 postprocessing、multi-pass-feedback 和 texture-media。它是一个“采样技巧”教学 shader，不是艺术场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间，片元中心位于半整数坐标
    屏幕尺寸：二维尺寸，单位=像素
    帧号：非负整数；0=初始化，之后奇偶交替
    Buffer A 上一帧：RGBA 采样器，屏幕纹理空间，linear + clamp，LOD=0，内部格式声明为 byte

输出
    Buffer A 当前帧：RGBA 状态纹理；第 0 帧为程序种子，之后为累计模糊颜色
    最终颜色：RGBA，与当前帧 Buffer A 的对应整数纹素相同

核心数据
    反馈颜色状态：RGBA 状态，Buffer A 读取上一帧并写回当前帧，边缘采用 clamp 且每帧经过 byte 量化
    复数轨道：二维向量，复平面坐标，无屏幕长度单位，只在第 0 帧的 80 轮初始化中推进
    最小轨道特征：四维标量记录，保存 80 轮内四种距离/周期特征的逐分量最小值

Pass/模块依赖
    Buffer A 当前帧 <- Buffer A 上一帧；第 0 帧用程序种子覆盖反馈采样结果
    Image 当前帧 <- Buffer A 当前帧；Image 不参与状态更新

顶层流程
    Buffer A：
        如果 帧号 == 0:
            [1] 种子颜色 = f生成复数轨道种子(当前像素 / Buffer A 通道尺寸, 固定迭代=80)
            写入 Buffer A 当前帧 = (种子颜色, 1)
        否则:
            对角偏移_像素 = ((帧号 按位与 1) - 0.5, (帧号 按位与 1) - 0.5)
            角点坐标_纹理 = (当前像素 + 对角偏移_像素) / 屏幕尺寸
            [2] 反馈颜色 = f在线性过滤角点读取四纹素平均(Buffer A 上一帧, 角点坐标_纹理, LOD=0)
            写入 Buffer A 当前帧 = 反馈颜色
    Image：
        [3] 最终颜色 = f按整数纹素读取当前帧状态(Buffer A 当前帧, 当前像素, LOD=0)

关键子过程
    函数 f生成复数轨道种子(
        归一坐标: 二维位置<纹理空间>,
        固定迭代: 整数
    ) -> RGB颜色:
        复数轨道 = 1.1 * (-1 + 2 * 归一坐标) * (Buffer A 宽高比, 1)
        最小轨道特征 = (1000, 1000, 1000, 1000)
        逃逸标记 = 0
        重复 80 次，不提前停止:
            复数轨道 = (-0.1, 0.68) + f计算复数平方(复数轨道)
            最小轨道特征 = min(最小轨道特征, f计算四种轨道特征(复数轨道))
            如果 dot(复数轨道, 复数轨道) > 4: 逃逸标记 = 1
        种子颜色 = f按轨道特征着色(最小轨道特征, 逃逸标记)
        注：源码表达式“col * 0.4 + 0.6 * w”未赋值，不改变种子颜色
        返回 种子颜色
```

### 逻辑梳理

一句话心智模型：首帧生成一张程序图，之后每帧只在上一帧的纹素角点取一次线性样本，让硬件把四邻纹素平均并反复写回。

1. **建立反馈协议。** Buffer A 把自身上一帧作为输入，并把结果写成当前帧状态；Image 只读取已经完成的当前帧 Buffer A。这个先后关系把“参与下一帧的状态”和“本帧显示结果”分开。
2. **生成唯一一次种子。** 当帧号为 0 时，每个像素固定推进 80 轮复数轨道，收集四种最小轨道特征并产生 RGBA 种子。循环没有逃逸停止，逃逸条件只把标记置 1；源码中未赋值的颜色表达式也不影响产出。
3. **选择本帧采样角点。** 从第 1 帧起，帧号奇偶把二维偏移同时设为 `-0.5` 或 `+0.5` 像素，使采样点在两组对角纹素边界间交替。该角点坐标交给下一步的反馈读取。
4. **用一次读取完成四点平均。** Buffer A 以 `linear`、LOD 0 读取角点，硬件对周围四个纹素做等权双线性混合，输出一次 2x2 box 平均。[2] 的关键是过滤器和半像素位置共同成立，而不是手写四次采样。
5. **把平均结果继续反馈。** 当前平均色写回 Buffer A，并在下一帧再次成为输入，因此小核被逐帧卷积成越来越宽的模糊。`clamp` 会重复边界纹素，byte 内部格式还会让每轮结果再次量化。
6. **原样显示当前状态。** Image 用一次整数 `texelFetch` 读取当前帧 Buffer A，直接得到最终颜色，不增加第二层过滤。若反馈改成 nearest、首帧种子缺失或 Buffer A 原地读写当前帧，预期的稳定累计模糊就不再成立。

### 关键算法

**1. 明确种子的反馈生命周期。** 本例接入[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但初始化不是清零，而是 80 次无提前退出的 `z=z²+c` 轨道统计。四个 `dmin` 分量分别追踪到点、曲线、原点平方距离和周期格的最小特征，`w` 一旦检测到 `dot(z,z)>4` 就保持 1。第 0 帧每像素执行完整 80 轮；源码中的 `col * 0.4+0.6*w;` 没有赋值，是不影响结果的死表达式。种子分支保证 alpha 为 1，没有未初始化分量。

**2. 一次纹理指令得到 2x2 box 核。** 对像素中心 `fragCoord=(i+0.5,j+0.5)`，减去 `0.5` 后归一化会落在 texel 角点；双线性过滤等价于

\[
C'_{i,j}=\tfrac14(C_{i-1,j-1}+C_{i,j-1}+C_{i-1,j}+C_{i,j}).
\]

加上 `0.5` 时改取另一侧四邻域。`iFrame&1` 令两种对角角点交替，避免核始终向同一方向漂移。源级预算：第 0 帧 Buffer A 仍出现 1 次 `textureLod`，但结果被种子覆盖；后续每帧 Buffer A 恰好 1 次 `textureLod`，硬件内部贡献 4 个 texel。循环没有终止条件，反馈持续到渲染停止。nearest 会把这条指令退化成单 texel 读取，模糊立即消失。

**3. 当前帧显示与上一帧反馈必须分开。** Image 的通道 0 指向当前帧已经写完的 Buffer A，并执行 1 次 `texelFetch`；所以每个显示像素在稳定帧共有 2 条源级纹理读取指令：Buffer A 的一次线性反馈采样和 Image 的一次整数读取。Image 不使用线性采样，不会再扩大核。若运行器错误地让 Image 读取上一帧，画面只会延迟一帧；若让 Buffer A 原地读写当前帧，则结果会依赖执行顺序并失去定义良好的卷积。

### 难点效果怎样形成

模糊强度不是单帧大半径核，而是“角点双线性四邻平均 + 奇偶对角切换 + 上一帧写回 + 多帧重复”形成的时间递推。一次采样只有 2x2 box 核，多次应用后权重逐渐呈二项分布式的平滑轮廓；这仍不是可指定标准差的严格高斯模糊，也没有先提亮部再合成，不能称为 Bloom。

把 Buffer A 的 sampler 从 `linear` 换成 `nearest`，种子图案和 Image 拷贝仍在，但后续帧不再产生四邻平均，画面基本冻结而不是持续变糊；删除 self-feedback、每帧都执行 `createTexture` 时，程序图案仍可见，时间累积模糊完全消失。若删掉 Image 的 `texelFetch`，Buffer A 仍会在后台演化，但屏幕没有任何可见输出。

## 其他信息

### 可复用技巧

- 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。
- 用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。
- 初始化图像和反馈更新放在同一个 Buffer pass 里，`iFrame==0` 负责 seed。
- Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。
- 做本地 renderer 验证时，feedback shader 要专门检查 `iFrame`、buffer 尺寸和 sampler filter。

### 局限

- 当前本地截图是白屏状结果，说明本地渲染链路对这个反馈案例仍需排查。
- 这个技巧依赖线性过滤和准确的 texel 坐标，移植到不同纹理尺寸或 WebGL 设置时要复核。
- 它演示的是 box blur 思路，不是高质量可控半径的 Gaussian blur。
- 源码声明 CC BY-NC-SA 3.0，复用时要注意非商业与同协议限制。

### 复核证据

- 本地截图：`artifacts/render-samples/MsdGD2-One_Sample_Blur.png`
- 本地源码：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/buffer_a.glsl`
- 显示 pass：`assets/love-top-1000/000151-MsdGD2-One_Sample_Blur/image.glsl`
- Pass：Buffer A self-feedback + Image。

### 二次复查记录

- 复查日期：2026-07-02
- 学习定位：这是“采样坐标 + sampler filter 就是算法”的小型后处理案例，预览问题集中在运行时反馈初始化。
- Pass / 输入：Buffer A 的 `iChannel0` 指向自身上一帧；Image 的 `iChannel0` 指向 Buffer A。没有外部 texture、volume、video、sound 或 mesh/model 资源。
- 源码确认：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)` 只采一次，靠 linear filtering 在 texel 角点自动平均 2x2；`iFrame&1` 让采样点在 -0.5/+0.5 之间交替；`iFrame==0` 用 `createTexture()` 生成初始 Mandelbrot/Julia 风格图案。
- 预览判断：白屏更像 Buffer A 没有正确 seed、self-feedback 读写顺序不对，或 sampler filter 没按 linear 生效。Image pass 本身只是 `texelFetch` 拷贝，不是问题核心。
- 调试建议：给本地 renderer 增加 self-feedback 用例时，应分别检查第 0 帧 seed、第 1 帧采样结果、`iChannelResolution[0]` 和 Buffer A 的 filter/wrap。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成源码与教学质量审计，可作为“硬件双线性过滤实现 2x2 box blur”的后处理微技巧案例进入教学手册；当前本地样张白屏，前端应标记为 self-feedback 运行链路受限，并优先展示源码分析。
- 技术定位：核心只有一行反馈采样：`textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)`。采样点落在 texel 角点时，linear filtering 会把四个相邻 texel 平均成一次采样结果。
- 教学价值：它适合解释“采样坐标 + sampler filter 本身就是算法的一部分”。这比普通多 tap blur 更适合作为 GPU 纹理采样课程的小节。
- 运行依赖判断：没有外部媒体输入，只有 Buffer A 自反馈和 Image 拷贝。本地白屏优先排查第 0 帧 seed、buffer 读写顺序、linear filter 是否生效，以及 `iChannelResolution[0]` 是否正确。
- 复用边界：源码声明 CC BY-NC-SA 3.0，知识库可讲技术原理和链接引用，避免直接抽取代码作为可复用库片段。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 2，定位：教程样本。

学习说明：

One Sample Blur 是一个利用硬件双线性过滤做 2x2 box blur 的教学 shader。它把采样点放在 texel 角点，让一次 texture sample 等价于四个邻居的平均，并通过 feedback buffer 重复应用 blur。当前本地 viewer 截图未能正确表现预期画面，但源码路径清楚，适合学习低采样数后处理和 buffer 反馈。

学习要点：
- 采样 texel 角点可以借助 bilinear filtering 免费得到 2x2 平均。
- 用 feedback buffer 重复应用同一个廉价操作，可以累积出更强的 blur。
- 初始化图像和反馈更新放在同一个 Buffer pass 里，iFrame==0 负责 seed。
- Image pass 只做最终显示，便于把调试重点集中到 Buffer pass。

练习方向：
- 第一阶段只跑第 0 帧 seed。让 Buffer A 在 `iFrame==0` 时只执行 `createTexture()`，显示 Mandelbrot/Julia 风格初始图案，并检查分辨率、坐标归一化和初始 alpha。先排除白屏来自初始化失败。
- 第二阶段做一次硬件平均。第 1 帧开始只执行一次 `textureLod(iChannel0, (fragCoord+s)/iResolution.xy, 0.0)`，把采样点放在 texel 角点。用 2x2 像素放大视图确认一次 linear sample 是否等价于四邻居平均。
- 第三阶段比较 sampler 状态。切换 linear/nearest、clamp/repeat 和不同 LOD，观察一次采样结果如何变化。这个练习要强调“采样坐标 + sampler filter 就是算法的一部分”，不是普通多 tap blur。
- 第四阶段加入反馈累积。用 `iFrame & 1` 交替 `s=-0.5/+0.5`，比较单次 box blur、两帧交替、多帧累积后的扩散程度。记录 feedback 读写顺序错、self channel 未绑定、filter 不生效时的白屏或冻结表现。
- 第五阶段保持 Image pass 简单。Image 只用 `texelFetch` 拷贝 Buffer A，不把调试重点放在显示 pass。需要定位时输出第 0 帧 seed、第 1 帧采样结果、`iChannelResolution[0]` 和 Buffer A 的 filter/wrap。
- 第六阶段写复用边界。它适合讲硬件双线性过滤、feedback blur 和低采样后处理，不适合直接当高质量可控 blur。若做工程版，应补可控半径、多 pass/downsample 结构、边界策略和授权过滤。

### 学习拆解与前端展示补充

- 这篇应作为“采样坐标 + sampler filter 即算法”的后处理微技巧页。前端要标注本地预览白屏/feedback 受限，优先展示源码链路。
- 调试视图要按帧拆：第 0 帧 seed、第一帧 one-sample blur、交替 offset、累积多帧、Image pass texelFetch。
- Sampler 状态要可见：linear/nearest、clamp/repeat、LOD、iChannelResolution、texel 角点采样位置和 2x2 放大结果。
- 反馈错误要列出：seed 未写入、self-feedback 未绑定、读写顺序错误、filter 不生效、buffer 尺寸不一致。
- 前端展示建议：做成“One Sample Blur feedback 调试页”，包含硬件 2x2 平均示意、帧序列、sampler 状态矩阵、本地白屏诊断和 CC BY-NC-SA 3.0 提示。
