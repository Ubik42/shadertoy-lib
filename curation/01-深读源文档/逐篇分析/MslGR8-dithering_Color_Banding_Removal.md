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
函数 f主图像(输出颜色, 像素坐标):
    归一坐标 = 像素坐标 / 屏幕分辨率
    [1] 窄幅灰阶 = f线性插值(0.0, 1.0 / 32.0, 归一坐标.x)
    横带编号 = f按严格大于阈值选择(归一坐标.y, 11/12, 10/12, ..., 1/12)
    [2] 按 横带编号 选择 抖动前颜色:
        0: 抖动前颜色 = f灰度(窄幅灰阶)
        1: 抖动前颜色 = f灰度(窄幅灰阶 + 0.5 / 255)
        2: 抖动前颜色 = f隔行偏移(窄幅灰阶, 像素坐标.y)
        3: 抖动前颜色 = f通道错位(窄幅灰阶)
        4: 抖动前颜色 = f二乘二有序抖动(窄幅灰阶, 像素坐标)
        5: 抖动前颜色 = f采样八乘八阈值纹理(通道0, 像素坐标)
        6: 抖动前颜色 = f交错梯度噪声抖动(窄幅灰阶, 像素坐标)
        7: 抖动前颜色 = f屏幕空间通道抖动(窄幅灰阶, 像素坐标)
        8: 抖动前颜色 = f显示位深网格偏移(窄幅灰阶, 像素坐标, 8)
        9: 抖动前颜色 = f蓝噪声三角映射(窄幅灰阶, 通道2, 像素坐标)
        10: 抖动前颜色 = f双散列三角噪声(窄幅灰阶, 归一坐标)
        11: 抖动前颜色 = f单散列均匀噪声(窄幅灰阶, 归一坐标)
    [3] 八位颜色 = f向下取整(255 * 抖动前颜色) / 255
    放大颜色 = 32 * 八位颜色
    分隔线 = f阶跃(f取模(归一坐标.y, 1.0 / 12.0), 0.0025)
    [4] 输出颜色 = (放大颜色 - 分隔线, 1.0)
```

### 逻辑梳理

1. 唯一的 Image Pass 把屏幕分成 12 条横带，并为所有横带构造同一条仅跨越 `0..1/32` 的横向灰阶；没有历史帧或上游 Buffer。
2. 每个像素只进入一个互斥分支，分别测试不处理、舍入、规则矩阵、程序噪声、蓝噪声和通道错位等量化前扰动。
3. 通道 0 只服务 8x8 阈值纹理行，使用 repeat 与 mipmap sampler；通道 2 只服务蓝噪声行，使用 nearest 与 repeat。绑定的通道 1 在有效源码中没有读取。
4. 多数规则方法以整数 `fragCoord` 建立屏幕像素图案；底部两种 hash 改用归一化坐标，因此分辨率变化时其输入尺度和频谱会变化。
5. 选定扰动后，所有横带统一执行 `floor(color*255)/255`，真实地产生 8 位台阶，再乘 32 放大窄幅误差供肉眼比较。
6. 横带边界减去一条黑线，RGB 可以因此变成负值且没有 clamp；alpha 始终写 1。
7. 默认编译关闭 `ANIMATED` 和 `CHROMATIC`，因此面板静止且灰度；源码没有显式线性化、gamma 编码、Oklab 转换或 TAA，结果属于原始 RGB 数值域诊断。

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
