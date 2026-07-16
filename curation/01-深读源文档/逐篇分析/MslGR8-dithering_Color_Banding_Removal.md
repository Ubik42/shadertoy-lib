# dithering: Color Banding Removal

```yaml
id: MslGR8
name: dithering: Color Banding Removal
author: hornet
source_url: https://www.shadertoy.com/view/MslGR8
local_folder: assets/love-top-1000/000180-MslGR8-dithering_Color_Banding_Removal
render_sample: artifacts/render-samples/MslGR8-dithering_Color_Banding_Removal.png
deep_status: reviewed_visual_and_code
```

## 简介

一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。

## 视觉理解

截图是一个横向分层的 banding/dithering 对比板。每一行都是从暗到亮的低位深渐变，分别叠加不同 dithering 方法；上方能看到硬 banding，越往下噪声、ordered pattern、blue noise 和 triangular noise 的差异越明显。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒；默认编译配置不读取
    通道0：8x8 阈值纹理采样器，repeat+mipmap，非 sRGB
    通道1：纹理采样器；仅绑定，当前有效源码未读取
    通道2：蓝噪声纹理采样器，nearest+repeat，非 sRGB

输出
    最终颜色：RGBA，原始 RGB 数值域，alpha=1

核心数据
    窄幅灰阶：RGB 标量信号，范围约=0..1/32
    抖动前颜色：RGB，在量化前加入最多约 LSB 量级的空间偏移
    横带方法：标识，0..11，每个屏幕横带选择一种误差分配方法

顶层流程
    归一坐标 = 当前像素 / 屏幕尺寸
    [1] 窄幅灰阶 = mix(0, 1/32, 归一坐标.x)
    如果启用 ANIMATED：改用 归一坐标.x + 0.25 * sin(0.5 * 当前时间)
    横带方法 = f按纵坐标选择十二种方法(归一坐标.y)
    [2] 抖动前颜色 = f按横带分配量化误差(横带方法, 窄幅灰阶, 当前像素, 归一坐标)
    [3] 八位颜色 = floor(255 * 抖动前颜色) / 255
    放大颜色 = 32 * 八位颜色
    分隔线 = step(mod(归一坐标.y, 1/12), 0.0025)
    [4] 最终颜色 = (放大颜色 - 分隔线, 1)
    注意：最终 RGB 未钳制，分隔线可令其为负值

关键子过程
    函数 f按横带分配量化误差(
        方法：标识<0..11>,
        灰阶：RGB 标量<约0..1/32>,
        像素：二维位置<像素空间>,
        归一坐标：二维位置<纹理空间>
    ) -> RGB<量化前颜色>
        按 方法 互斥选择一次，无循环：
            0：返回 灰阶
            1：返回 灰阶 + 0.5/255
            2：返回 灰阶 + floor(mod(像素.y, 2)) * 0.5/255
            3：返回 灰阶 + (0, 1/3/256, 2/3/256)
            4：返回 灰阶 + f查询二乘二有序阈值(像素) / 255
            5：返回 灰阶 + f采样八乘八阈值(通道0, 像素) / 255
            6：返回 灰阶 + f生成交错梯度噪声(像素) / 255
            7：返回 灰阶 + f生成屏幕空间RGB抖动(像素)
            8：返回 灰阶 + 0.5/255 + f生成显示位深网格偏移(像素, 位深=8)
            9：返回 灰阶 + (2 * f三角映射(f采样蓝噪声(通道2, 像素)) - 0.5) / 255
            10：返回 灰阶 + (f散列(归一坐标) + f散列(归一坐标 + 0.59374) - 0.5) / 255
            11：返回 灰阶 + f散列(归一坐标) / 255
        注意：若启用 CHROMATIC，方法9调用缺失的 remap_noise_tri_erp，源码会编译失败
```

### 逻辑梳理

一句话心智模型：把同一条极窄灰阶复制到十二条横带，各自在 8 位量化前加入不同空间误差，再把量化台阶放大以比较色带如何被重新分布。

1. **构造诊断信号。** 当前像素先变成 0..1 坐标，x 方向生成仅跨越 `0..1/32` 的灰阶，y 方向选择十二种方法之一。这个窄动态范围是后续共同输入，使少数 8 位台阶足够醒目；本 Pass 没有历史帧或 Buffer。
2. **选择唯一误差分配器。** 每个像素只进入一个互斥横带分支，输出量化前 RGB；方法覆盖无扰动、半 LSB、规则矩阵、程序噪声、蓝噪声和通道错位。没有循环，任一像素最多采样一张纹理。
3. **区分纹理和程序输入。** 8x8 方法读取 repeat+mipmap 的通道0，蓝噪声方法读取 nearest+repeat 的通道2，其余方法由像素或散列计算；绑定的通道1未被有效源码消费。缺任一被选纹理时，只影响对应横带。
4. **决定图案的空间尺度。** 大多数规则方法消费整数像素坐标，因此图案固定在屏幕像素格；底部两种散列消费归一坐标，分辨率变化会改变其输入间距和频谱。所有方法都把结果交给同一个量化步骤。
5. **统一执行 8 位量化。** 量化前颜色经 `floor(color*255)/255` 变成真实离散级，再乘 32 放大误差。输出让读者比较的不是不同位深，而是同一位深下误差呈规则、随机或高频分布时的可见差异。
6. **叠加面板边界。** 归一 y 每隔 `1/12` 减去一条分隔线并输出 alpha 1；RGB 未钳制，所以线内可能为负。默认 `ANIMATED` 与 `CHROMATIC` 均关闭，若开启后者，蓝噪声分支引用缺失函数并导致编译失败。

### 关键算法

**1. 先缩小动态范围，才能暴露量化台阶。** 基础信号为 `its=mix(0,1/32,pos.x)`，只有约八个 8 位量化级，随后再放大 32 倍。这样每个 `1/255` 误差最终显示为约 `32/255`，色带和噪声结构都被刻意放大。`ANIMATED` 开启时只会给横向参数加 `0.25*sin(0.5*iTime)`，默认代码不读取时间。

**2. 十二个互斥误差分配器。** 源码用从 `11/12` 到 `1/12` 的严格 `>` 比较，恰好落在边界的像素归入下一条带。顶部依次是不扰动、加半 LSB 的舍入、隔扫描线加 `0/0.5 LSB`、RGB 分别偏移；中段是 2x2 有序矩阵、通道 0 的 8x8 阈值图、Interleaved Gradient Noise、Portal 风格 RGB 屏幕散列和显示位深网格；底部是通道 2 蓝噪声经三角分布映射、两次 hash 相加以及单次均匀 hash。完整源级预算按像素分支计算：绝大多数横带 0 次纹理采样；8x8 行恰好 1 次通道 0 `texture(...,-10)`；蓝噪声行恰好 1 次通道 2 nearest 采样；任何像素上限都是 1 次。双 hash 行调用 `hash12` 2 次，最底行 1 次，其余 hash 为 0；没有循环、邻域卷积或显式 `dFdx/dFdy`。通道 0 的 mipmap `texture` 会用片元组的隐式坐标导数选择 LOD，再叠加 `-10` 偏置以强制靠近最高细节层。`hash11` 从未调用，通道 1 只存在于注释代码。

**3. 抖动改变误差分布，量化仍由同一式子完成。** 最终量化是

\[
q(c)=\frac{\lfloor255(c+n)\rfloor}{255},
\]

其中 `c` 是窄幅灰阶，`n` 是当前横带加入的亚 LSB 偏移。规则矩阵把误差变成稳定空间图案，hash 把误差打散，蓝噪声把可见能量推向较高空间频率。这里两种所谓“三角”实现都不是严格零均值：`2*bnTri-0.5` 与 `hashA+hashB-0.5` 的范围约为 `[-0.5,1.5)` LSB，均值偏正；它们仍可打散台阶，但不能直接当成无偏生产模板。

**4. 面板输出及编译边界。** 黑线用 `step(mod(pos.y,1/12),0.0025)` 从三个通道同时减 1，没有钳制，因此线内可能输出负 RGB。所有互斥分支都给 `outcol` 赋值，不存在未初始化颜色。两个宏默认注释；若直接开启 `CHROMATIC`，蓝噪声分支调用源码中不存在的 `remap_noise_tri_erp`，会编译失败，必须改为已定义的 `remap_pdf_tri_unity` 或补齐函数。三张输入均声明 `srgb:false`，Shader 本身也不做传递函数转换，所以不能据此断言这些公式是在显示 gamma RGB 或严格线性光空间执行。

### 难点效果怎样形成

面板的教学价值来自“极窄渐变 + 量化前亚 LSB 扰动 + 强制 8 位 floor + 32 倍误差放大 + 同屏横带对照”。抖动没有消除量化误差，而是把连续成片的低频色带重新分配成规则网、颗粒或蓝噪结构；不同横带的纹理感正是频谱和偏置不同造成的。

删除统一的 `floor(outcol*255)/255` 后，十二种偏移仍会留下极细噪声，但诊断对象“8 位色带”基本消失，面板不再能证明抖动如何跨越量化阈值。把有序、IGN 和屏幕空间方法的 `fragCoord` 全部替换成归一化 `pos`，图案会随分辨率伸缩，失去像素锁定并在动态分辨率下爬动；删除某一横带的噪声只会让该带恢复清晰色带，不影响其他带。

## 其他信息

### 可复用技巧

- 评估 dithering 时要先强制量化并放大结果，否则差异不明显。
- 三角分布噪声比均匀噪声更适合隐藏量化误差。
- screen-space dither 应使用像素坐标，不要用归一化 UV，否则分辨率变化会改变频谱。
- RGB channel offset 能改善灰阶 banding，但会引入细微 chromatic 变化。

### 局限

- 这是实验板，不是直接可用的后处理管线。
- 不同显示器 bit-depth、gamma 和 TAA 会改变实际观感。
- 某些 pattern 在静态截图里可接受，动画或 VR 中可能产生闪烁/结构纹。

### 二次复查记录

这条应作为“颜色量化与 dithering 诊断面板”重点收录。它先构造非常窄的渐变 `its`，最后统一执行 `floor(outcol*255)/255` 模拟 8-bit 输出，并用 `c0=32` 放大差异。没有这一步，很多 dither 方法在普通显示下很难肉眼比较。

每一横条对应一种策略：无处理、0.5 LSB rounding、scanline、RGB 通道错位、2x2 ordered、8x8 纹理 Bayer、Interleaved Gradient Noise、Portal/Valve 风格 screen-space dither、显示器 bit-depth grid shift、blue noise triangular PDF、双 hash triangular noise、uniform hash noise。`CHROMATIC` 和 `ANIMATED` 宏还可切换彩色扰动与时间变化。

教学时应强调 dithering 的目标不是消灭误差，而是把大块 banding 转换成更难察觉的高频或蓝噪声误差。三角分布通常比均匀噪声更适合隐藏量化，因为它更接近两个独立均匀噪声之差的误差模型。该条目适合作为后处理章节的诊断工具，而不是最终推荐单一方案。

### 质量审计记录

审计结论：这篇应归入 dithering diagnostic panel / quantization error visualization / blue-noise and triangular-PDF comparison。它是教学对比板，不是直接套用的单一后处理方案。

教学手册中建议按实验设计讲：先构造低幅度灰阶渐变，再统一 `floor(outcol*255)/255` 模拟 8-bit 量化，并用 `c0=32` 放大 banding；每一行只替换 dithering 策略，包括 rounding、scanline、RGB channel offset、2x2 ordered、8x8 Bayer、Interleaved Gradient Noise、Portal/Valve 风格 screen-space dither、显示器 bit-depth grid shift、blue noise triangular PDF、hash triangular noise 和 uniform noise。

质量边界：源码未见明确许可证，并使用多个纹理输入用于 Bayer/blue-noise 等对比。dithering 结果与 gamma space、TAA、显示器 bit-depth、静态/动画状态强相关；知识库应把它作为选择方法的诊断工具，而不是声明某一行永远最佳。

### 教学拆解建议

- 标签建议：dithering、color banding、8-bit quantization、blue noise、triangular PDF、ordered dither、diagnostic panel。
- 手册中应说明为什么要先量化再放大，否则截图无法体现问题。
- 可补充实际项目注意：TAA、display bit depth、gamma space 会改变 dither 观感。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：坐标系统、时间驱动与调色、Hash、随机、噪声与 fBM。难度 3，定位：教程样本。

学习说明：

一个专门展示色带消除方法的诊断 shader。它把同一条低幅度灰阶渐变分成多行，逐行应用 ordered、screen-space、blue-noise、hash-noise、triangular PDF 和 RGB offset 等策略，再量化到 8-bit，直观看每种方法如何把 banding 转化为不同频谱的噪声。

学习要点：
- 评估 dithering 时要先强制量化并放大结果，否则差异不明显。
- 三角分布噪声比均匀噪声更适合隐藏量化误差。
- screen-space dither 应使用像素坐标，不要用归一化 UV，否则分辨率变化会改变频谱。
- RGB channel offset 能改善灰阶 banding，但会引入细微 chromatic 变化。

练习方向：
- 先生成一条低频渐变并强制量化到 8-bit、6-bit、4-bit，放大观察 banding 如何出现。不要直接在自然图片上测试，否则色带可能被纹理细节掩盖；低幅度灰阶渐变最容易暴露量化误差，也最适合做诊断面板。
- 分别加入均匀噪声、三角分布噪声、ordered dither、blue-noise 风格纹理，比较隐藏色带的能力和引入的纹理感。均匀噪声简单但颗粒感明显，三角分布更适合抵消量化误差，ordered dither 稳定但会有规则纹，blue-noise 更适合静帧观感但需要纹理或高质量生成。
- 把 dither 坐标从归一化 UV 改成像素坐标，再改变窗口分辨率，确认 screen-space pattern 的稳定性。屏幕空间 dither 应随像素网格固定，而不是随 UV 拉伸；否则窗口大小变化会改变频谱，甚至在缩放时出现移动条纹。
- 尝试给 RGB 三个通道使用不同 offset，观察灰阶 banding 是否减弱，以及是否产生不希望的彩色噪点。RGB offset 可以打散单通道量化边界，但会引入细微色彩变化；在纯灰 UI、天空渐变或视频压缩场景中，要评估这种 chromatic noise 是否可接受。
- 在 gamma space 和 linear space 各做一次量化与 dither，对比最终显示端 bit-depth、TAA 或视频压缩可能带来的差异。dither 的视觉效果不只由 shader 决定，还会受显示器位深、浏览器颜色管理、TAA 累积和编码压缩影响。知识库应把它作为诊断工具页，而不是宣称某一种 dither 永远最佳。
- 增加方法矩阵说明。每一横条标出 dither 类型、噪声分布、是否 screen-space、是否 chromatic、是否 animated、需要纹理与否，便于前端检索。
- 做误差频谱视图。对无 dither、ordered、uniform、triangular、blue-noise 输出误差图和近似频谱，说明“把低频 banding 转成高频/蓝噪误差”的目标。
- 建 bit-depth/gamma 实验。4/6/8/10 bit、linear/gamma 两组切换，展示同一种 dither 在不同输出链路下的观感变化。
- 做动画稳定性测试。静态、时间随机、frame-index blue-noise 三版动图/帧序列，标记闪烁、爬纹和规则 pattern 风险。
- 前端展示建议：提供 dither method table、error spectrum panel、bit-depth toggles、gamma-space compare、animation stability preview 和 diagnostic-tool 标签。
