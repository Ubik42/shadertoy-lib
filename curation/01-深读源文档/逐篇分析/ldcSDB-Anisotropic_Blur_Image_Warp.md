# Anisotropic Blur Image Warp

```yaml
id: ldcSDB
name: Anisotropic Blur Image Warp
author: cornusammonis
source_url: https://www.shadertoy.com/view/ldcSDB
local_folder: assets/love-top-1000/000231-ldcSDB-Anisotropic_Blur_Image_Warp
render_sample: artifacts/render-samples/ldcSDB-Anisotropic_Blur_Image_Warp.png
deep_status: reviewed_visual_and_code
```

## 简介

一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。

## 视觉理解

截图像一张照片被油画笔触和流场搅拌过，橙、蓝、灰、黑的色块沿局部方向被拉伸成旋涡状叶片。它保留了原图的整体色彩分布，但细节被各向异性模糊核重组成大块笔触。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
函数 f缓冲区A(像素坐标, 上一帧向量状态):
    纹理坐标 = 像素坐标 / 分辨率; 像素步长 = 1 / 分辨率
    上一帧九点 = f九点采样(上一帧向量状态, f小数部分(纹理坐标 + 邻域偏移))
    [1] 拉普拉斯, 旋度, 散度 = f向量场差分(上一帧九点, 对角权重0.6)
    旋转角 = -0.6 * f符号(旋度) * f绝对值(旋度)
    [2] 搬运状态 = f九点平滑反向回采样(上一帧向量状态, 纹理坐标 - 上一帧九点.中心.xy * 6 * 像素步长)
    候选向量 = f组合搬运扩散与散度(搬运状态, 拉普拉斯, 散度)
    候选向量.xy = f旋转(候选向量.xy, 旋转角)
    新状态 = f线性插值(上一帧九点.中心, 候选向量, 0.2)
    如果 鼠标按下: 新状态.xy += f鼠标径向注入(像素坐标, 鼠标坐标, 半径20)
    初始噪声 = f采样噪声纹理(纹理坐标).rgb - 0.5
    [3] 如果 f状态为空(上一帧九点.中心, 初始噪声) 或 f空格按下(): 返回 f组装RGBA(初始噪声, 0)
    新状态.b = f钳制(新状态.b, -1, 1); 新状态.rg = f限制向量长度(新状态.rg, 1)
    返回 f组装RGBA(新状态.rgb, 0)
函数 f缓冲区B(像素坐标, 当前帧向量场, 上一帧图像状态):
    当前向量九点 = f九点采样(当前帧向量场, f小数部分(纹理坐标 + 邻域偏移))
    [4] 核方向 = f归一化或零(当前向量九点.中心 - 12 * f拉普拉斯(当前向量九点))
    上一帧颜色九点 = f九点采样(上一帧图像状态, f小数部分(纹理坐标 + 邻域偏移))
    [5] 对每个九点偏移: 权重 = f指数(-f长度平方(偏移 - 核方向))
    模糊色 = f伽马线性化加权并归一化(上一帧颜色九点, 权重, 2.2)
    原图色 = f采样原图(纹理坐标)
    [6] 如果 f颜色状态为空(上一帧颜色九点.中心, 原图色) 或 f空格按下(): 返回 原图色
    返回 f组装RGBA(f钳制(0.2 * 上一帧中心色 + 0.8 * 模糊色, 0, 1), 0)
函数 f图像输出(像素坐标, 当前帧缓冲区B):
    [7] 返回 fSigmoid对比度(f采样缓冲区B(像素坐标 / 分辨率), 12)
```

### 逻辑梳理

1. Buffer A 的 RG 保存二维向量，B 保存散度状态，A 固定为 0；它从自身上一帧取九邻域，并从 256×256 噪声纹理初始化。
2. A 用同一九邻域估计 Laplacian、curl 和 divergence，再从 uv-velocity×6texel 处做九点平滑反向回采样；候选更新只占 20%，其余 80% 保留旧中心状态。
3. 鼠标按下会向远离鼠标的径向注入向量，空格键或检测到零状态时重置为 noise.rgb-0.5；写回前把散度和向量长度限制到 [-1,1]。
4. 同一帧稍后的 Buffer B 读取当前 A 的九邻域，同时读取自身上一帧 RGB 九邻域；原始 1024×1024 图片只负责初始化或重置颜色状态。
5. B 先用向量场 Laplacian 做 12 倍锐化并归一化，再把这个单位向量当成 3×3 高斯核在离散偏移空间中的中心。
6. 当前像素以 20% 上一帧中心色和 80% 方向性九点模糊混合；逐帧重复后，颜色沿连续变化的偏心核来源轨迹拉成长笔触。
7. Image 读取当前帧 B 一次并施加斜率 12 的 sigmoid 对比度。反馈没有收敛检测或固定轮数，会每帧继续演化，直到渲染停止或空格重置。

### 关键算法

**1. 向量场差分决定控制场怎样旋转和稳定。** Buffer A 对上一帧 RGB 状态先读中心、四邻和四角共 9 次。Laplacian 权重为中心 -20/6、轴邻 4/6、角邻 1/6；curl 和 divergence 也组合同一邻域，角项权重 0.6。RG 是向量分量，蓝通道是随 dp=-0.04 和 pl=0.3 更新的散度状态；旋度经 cs=-0.6 变成候选向量旋转角。所有差分都没有除以 texel 或 texel²，也没有 iTimeDelta，因此是分辨率、帧率相关的艺术动力系统，不是单位完备的微分求解。

**2. A 的反向回采样是公共平流骨架的九点平滑变体。** [反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)用 x-vΔt 找上一帧来源；本例 advect 取 aUv=vUv-ab*6*texel，再在该来源周围以 0.25/0.125/0.0625 读取中心、边邻、角邻，9 个权重总和为 1。主函数此前已经为差分读取上一帧 A 9 次，所以每像素对自反馈 Buffer 共 18 次 texture 调用。平滑回采样会主动耗散细节，后续 ls=0.05 的 Laplacian、散度耦合和 curl 旋转再塑造旋涡。

**3. 初始化、交互和通道限制构成明确状态生命周期。** 这符合[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：A(n) 读取 A(n-1)，检测零中心或空格后写入 noise.rgb-0.5；鼠标项 exp(-length(pixel-mouse)/20) 沿 pixel-mouse 的方向向外注入；稳态写回 R/G 向量、B 散度、A=0。精确比较 uv==vec3(0) 依赖反馈纹理初态恰为零，环境若给未定义非零内容就可能跳过初始化。normz 对零向量有保护，向量和散度钳制避免无界增长。

A 每个稳态像素执行 18 次历史采样、1 次噪声采样和 1 次键盘采样，共 20 次；首次零状态因短路可跳过键盘读取，为 19 次。没有循环，九邻域在源码中完全展开。

**4. 各向异性方向来自向量场，不来自图片梯度。** Buffer B 先对当前帧 A(n) 读 9 次，用同一 Laplacian 算 ab+=-12*lapl，再将 ab 归一化。这个负 Laplacian 是向量场空间锐化，不是原图亮度或颜色梯度；原图边缘从未参与方向计算。若 ab=(1,0)，后续核对东邻偏移 (1,0) 权重最大，而西邻 (-1,0) 权重为 exp(-4)，因此当前像素主要拉取上一帧东侧颜色，视觉特征大致向西移动。

**5. 所谓各向异性核是偏心九点高斯，不是旋转椭圆积分。** 每个离散偏移 r∈{-1,0,1}² 的权重为
\[
D(r)=\exp(-\|r-ab\|^2),\qquad C'=\frac{\sum_r D(r)C(x+r)}{\sum_r D(r)}.
\]
r 是邻像素偏移，ab 是归一化向量场方向，D 是以 ab 为中心的各向同性高斯值；相对当前像素看，它产生强烈单向偏置，但没有沿切线采很多距离点，也没有方向协方差矩阵。9 个历史颜色先 pow(color,2.2) 进入近似线性空间，归一化后再 pow(1/2.2)，权重和由正指数构成，不会为零。

**6. 长笔触来自 B 自反馈的逐帧路径复合。** B(n) 读取 B(n-1) 的 9 个 RGB，再以 0.2 中心色和 0.8 偏心模糊写回；原图 iChannel0 每帧仍读取 1 次，但稳态分支不用它，只在零状态或空格重置时注入。于是第 n 帧当前像素的来源约为 x+ab_n，继续追溯会组合 x+ab_n+ab_{n-1}+...，形成离散、带扩散的历史路径；它不是单帧循环积分。B 稳态成本为 9 次当前 A、9 次上一帧 B、1 次原图、1 次键盘，共 20 次；首次短路为 19 次。稳态 RGB 钳在 0..1，A 写 0；重置帧直接保留原图 RGBA。

**7. Image 只做一次显示映射。** Image(n) 线性 clamp 采样当前 B(n) 1 次，对 RGBA 全部应用 1/(1+exp(-12(x-0.5)))；RGB 被拉高局部对比度，稳态 A=0 会映到接近 0 而非精确 0。Image 中计算的 texel 没有使用，是明确死变量。全链稳态每输出像素按源码计 20+20+1=41 次 texture 调用，首次典型为 39 次；线性或 mipmap 过滤的底层硬件 tap 不重复计入源码调用数。

采样器语义也参与结果：A/B 反馈与 Image 都是 linear+clamp，但 A/B 的邻域坐标显式 fract，实际形成周期边界并在 1 跳回 0；噪声纹理和原图分别是 256×256 PNG、1024×1024 JPG，均为 mipmap+repeat+vflip=true+srgb=false，普通 texture 调用使用自动 LOD；键盘是 linear+clamp。源码没有未初始化局部变量，除零只依赖非零分辨率，反馈初态的精确零判断才是主要可移植风险。

### 难点效果怎样形成

油画式重组由三层时间尺度叠加：A 的自平流、curl、divergence 和 Laplacian 让控制方向持续演化；B 把当前方向变成偏心九点核；B 的自身历史再把每帧约一个 texel 的偏移复合成长轨迹。gamma 空间处理避免暗部权重明显发灰，Image sigmoid 则把已混合的色块重新拉开。

把 Buffer B 的 ab 强制为 (0,0) 后，A 的旋涡向量仍会继续演化，但九点权重围绕当前像素对称，画面只剩逐帧普通模糊与对比度压缩，定向叶片和旋涡笔触消失。若保留偏心核但让 B 每帧都从原图而不是 B(n-1) 采样，只会得到单次 3×3 轻微方向拖曳，长距离笔触不会形成。把 cs 设为 0 则仍有搬运和方向模糊，但控制场缺少 curl 驱动的局部旋转，涡旋组织会显著减弱。

它视觉上像流体沿流线搬运颜料，也像各向异性扩散，但边界不同：A 没有压力投影、守恒时间步或边界通量，B 没有读取图像结构张量/梯度，也没有沿连续流线多步积分。这里的“积分路径”只存在于偏心 3×3 gather 跨帧复合的历史中。

## 其他信息

### 可复用技巧

- 把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。
- 3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。
- curl 项能让普通 blur warp 产生更自然的旋转笔触。
- reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢复。

### 局限

- 源码中未看到明确许可声明。
- 效果依赖输入图片，本地截图只代表当前 texture 样本。
- 更适合归入 image processing / anisotropic blur / vector-field warp，而不是纯生成图像。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：流体、粒子、反应扩散与元胞自动机、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个由向量场驱动的各向异性图像模糊/扭曲 shader。它先在 buffer 中演化可交互的流场，再用这个流场为每个像素构造方向性模糊核，反复把输入图像拉伸成油画般的旋涡笔触。

学习要点：
- 把控制向量场和图像处理分成两个 buffer，能让效果可交互且可累积。
- 3x3 邻域也能做方向性模糊，关键是权重由局部向量和距离共同决定。
- curl 项能让普通 blur warp 产生更自然的旋转笔触。
- reset 逻辑对这类反馈式图像处理很重要，否则状态很难恢复。

练习方向：
- 先只显示 Buffer A 的二维向量场，用颜色编码方向、亮度编码强度，并加入鼠标扰动和 space reset；先确认控制场能被观察和重置，再处理图像。
- 在 Buffer A 中逐项打开 reverse advection、curl、divergence、laplacian，观察普通噪声如何变成可流动的笔触方向场；每一项都单独截图，记录它对旋涡、扩散和稳定性的影响。
- 用 3x3 邻域实现各向异性 blur kernel，让权重同时受局部向量方向和邻域距离影响，并输出 kernel 权重 debug 图；对比普通均匀 blur 与方向性 blur 的边缘拉伸差异。
- 把原图、一次 blur、累积反馈 30 帧三种状态并排显示，理解为什么这种图像处理依赖历史状态；单帧只说明 kernel，累积才产生油画式笔触。
- 关闭 feedback 只看当前帧处理，再打开 Buffer B 自身历史读取，观察笔触如何逐渐变长、变厚或失控；这类效果需要明确状态寿命。
- 换三类输入图：人像、几何图、低对比照片，记录向量场 warp 对边缘、纹理和大面积平坦区域的不同表现；低对比图通常需要先增强才能看出笔触。
- 做一组鼠标扰动和 space reset 测试，前端说明该 shader 需要交互和若干帧稳定，不应只用首帧截图判断。
- 文档中归为 vector-field image processing / feedback painterly filter，重点是控制场与被处理图像分离，而不是纯生成图案。

### 学习拆解与前端展示补充

- 增加 vector-field state view。显示 Buffer A 方向色、强度、divergence、curl、laplacian、reverse advection 结果、鼠标扰动和 reset 状态。
- 做 anisotropic-kernel inspector。对每个像素显示 3x3 邻域、局部向量、各向异性高斯权重、归一化前后 kernel 和普通 blur 对照。
- 建 feedback-painterly timeline。对比原图、一次 blur、10/30/120 帧反馈、自身历史关闭、space reset 后的恢复过程。
- 做 input-image stress test。用人像、几何图、低对比照片、纹理图四类输入比较流场 warp 对边缘、色块和细节的重组方式。
- 前端展示建议：提供 BufferA/B/Image pass split、vector-field overlay、kernel weight grid、mouse/reset controls、input image switcher、feedback frame slider、license-unknown badge 和“向量场驱动图像处理非纯生成图案”提示。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括复杂技术、交互审计、多 pass 反馈和预览能力缺口；需要把可交互向量场与各向异性图像模糊的关系固定下来。
- Pass / 状态结构：Buffer A 读取 noise texture、keyboard 和自身历史，维护二维向量场与 divergence；Buffer B 读取原始图片、向量场、自身历史和 keyboard，执行方向性 blur/warp；Image 只做 sigmoid contrast 和显示。没有模型、视频、musicstream、sound 或 volume。
- 核心算法：Buffer A 使用 reverse advection、3x3 邻域、curl、divergence、laplacian 和鼠标扰动生成流场，space reset 重新初始化。Buffer B 根据向量场邻域构造 3x3 anisotropic blur kernel，源码明确 normalize blur kernel，再反复把输入图像沿局部方向拉伸成笔触。
- 资源判断：原始图片是被处理素材，noise texture 是流场种子；核心技术是反馈向量场驱动的图像处理，不是资产生成。
- 预览边界：静态截图只代表一个输入图和一个历史状态；要学习交互，需要展示鼠标扰动、reset 和不同原图。
- 知识库用途：适合作为“vector-field image warp”“anisotropic blur kernel”“feedback painterly filter”“interactive image-processing shader”的案例。

### 质量审计记录

审计结论：这篇应归入 vector-field image processing / anisotropic blur feedback / interactive painterly filter。它不是纯生成图像，而是用一个可演化的二维向量场持续重写输入图片，形成油画笔触式图像变形。

教学手册中建议按 pass 数据流讲：Buffer A 维护向量场和 divergence，使用 reverse advection、laplacian、curl、divergence update、鼠标扰动与 space reset；Buffer B 读取原图、向量场和自身历史，把向量 `ab` 转成 3x3 高斯权重中心，normalize blur kernel 后做方向性模糊；Image pass 只负责最终对比度显示。这个案例很适合说明 feedback shader 中“控制场”和“被处理图像”分离的工程价值。

质量边界：源码未见明确许可证，且效果依赖输入图片与历史帧状态。前端预览应标为需要 mouse/keyboard 与反馈稳定帧；单张样张只能说明某个输入图上的笔触结果。
