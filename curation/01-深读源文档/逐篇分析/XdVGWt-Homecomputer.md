# Homecomputer

```yaml
id: XdVGWt
name: Homecomputer
author: nimitz
source_url: https://www.shadertoy.com/view/XdVGWt
local_folder: assets/love-top-1000/000151-XdVGWt-Homecomputer
thumbnail: assets/love-top-1000/000151-XdVGWt-Homecomputer/thumbnail.jpg
render_sample: artifacts/render-samples/XdVGWt-Homecomputer.png
deep_status: reviewed_visual_and_code_audio_input_cc_by_nc_sa_3
```

## 简介

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

## 视觉理解

本地截图显示一个浅色 CRT/网格质感的音乐可视化画面，青绿色粒子轨迹在左侧和中部拖出雾状残影，最终 Image pass 又叠加了横竖 scanline 和暗角。由于 SoundCloud 原始流没有本地可直接解码文件，当前截图使用合成 FFT/waveform fallback，动态强度会和原曲版本有差异。

它不是云天空，而是多 buffer 粒子状态模拟 + 音频驱动的可视化 shader。适合归入 multi-pass-feedback、simulation-fluid、audio-sound、postprocessing、texture-media 和 visual-composition。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::音频纹理的频谱与波形双行采样

输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间与帧号：标量；时间单位=秒
    iChannel1@Buffer C：音频采样器，外部 SoundCloud musicstream；y=0.25 为 FFT，y=0.75 为 waveform
    iChannel0@Buffer C：状态采样器，Buffer C 上一帧
    iChannel0@Buffer A：状态采样器，Buffer A 上一帧，nearest+clamp
    iChannel2@Buffer A/B：状态采样器，Buffer C 上一帧
    iChannel0@Buffer B：采样器，Buffer A 当前帧；iChannel1@Buffer B：Buffer B 上一帧
    iChannel0@Image：采样器，Buffer B 当前帧

输出
    Buffer C：当前帧音频状态，R=原始FFT，G=原始waveform，B=平滑waveform，A=平滑FFT和
    Buffer A：当前帧粒子状态，RGB=速度或位置，A=归一化粒子横坐标
    Buffer B：当前帧 RGBA 粒子发光与反馈拖尾状态
    Image：RGBA，显示空间，A=1

核心数据
    音频状态：Buffer C 跨帧状态；A/B 在本帧读取上一帧 C，C 在本帧末更新
    粒子状态：Buffer A 跨帧状态；y<30 为冗余速度区，y>30 为冗余位置区，实际读取行 0 与 100
    拖尾状态：Buffer B 跨帧颜色；当前粒子光与位移回采的上一帧 B 混合
    粒子位置与速度：三维向量，程序相机所用的世界空间；每帧位移未乘 iTimeDelta

Pass/模块依赖
    Buffer A 当前帧 = f推进粒子状态(Buffer A 上一帧, Buffer C 上一帧)
    Buffer B 当前帧 = f绘制粒子拖尾(Buffer A 当前帧, Buffer B 上一帧, Buffer C 上一帧)
    Buffer C 当前帧 = f更新音频状态(Buffer C 上一帧, musicstream 当前帧)
    Image 当前帧 = f显示CRT(Buffer B 当前帧)

顶层流程
    [1] 音频协议 = Buffer C 读取当前 musicstream 与上一帧 C，输出 RGBA 原始/平滑音频状态
    [2] 粒子协议 = Buffer A 按纹理行区分速度与位置，并用上一帧 C 驱动当前状态
    [3] 绘制协议 = Buffer B 为 100 个当前粒子各累加 9 个射线距离发光子步
    [4] 拖尾协议 = 当前粒子光与位移回采的上一帧 B 按历史权重 0.91 混合
    [5] 显示协议 = Image 只给当前 B 乘扫描线与暗角
    音频状态_上一帧 = f采样BufferC上一帧(控制坐标)
    粒子状态_当前帧 = f推进粒子状态表(Buffer A 上一帧, 音频状态_上一帧, 时间, 帧号)
    Buffer A = 粒子状态_当前帧

    当前粒子光 = f沿相机射线累加粒子光(Buffer A 当前帧, 当前像素, 时间)
    如果 mod(时间 + 屏幕位置偏移, 28) < 14：当前粒子光 = 反色(当前粒子光)
    回采偏移 = f由上一帧音频旋转反馈偏移(Buffer C 上一帧, 时间)
    历史拖尾 = f采样BufferB上一帧(当前UV + 回采偏移)
    Buffer B = mix(当前粒子光 * 10, 历史拖尾, 0.91)
    如果 帧号 < 5：Buffer B = 0

    横向音频坐标 = 当前像素.x / 屏幕尺寸.x
    当前FFT = f采样音频(Buffer C.iChannel1, 横向音频坐标, 行=0.25)
    当前波形 = f采样音频(Buffer C.iChannel1, 横向音频坐标, 行=0.75)
    上帧滤波波形 = f采样BufferC上一帧(横向音频坐标, 行=0.25).B
    上帧滤波FFT和 = f采样BufferC上一帧(横向音频坐标, 行=0.25).A
    滤波波形 = mix(当前波形, 上帧滤波波形, 0.85)
    当前FFT和 = 0
    循环音频横坐标从 0 到 0.95，步长 0.05，共 20 次：
        当前FFT和 += f采样音频(Buffer C.iChannel1, 音频横坐标, 行=0.25)
    当前FFT和 = clamp(当前FFT和 / 30, 0, 1)
    滤波FFT和 = mix(当前FFT和, 上帧滤波FFT和, 0.8)
    如果 帧号 < 5：当前FFT=0；滤波波形=0.5；滤波FFT和=0
    Buffer C = (当前FFT, 当前波形, 滤波波形, 滤波FFT和)

    显示颜色 = f采样BufferB当前帧(当前UV).RGB
    显示颜色 *= f计算横纵扫描线(当前像素, 时间)
    显示颜色 *= f计算屏幕暗角(当前UV)
    Image = (显示颜色, 1)

关键子过程
    函数 f推进粒子状态表(上一帧A, 上一帧音频状态, 时间, 帧号) -> 当前帧粒子状态：
        旧位置 = f采样BufferA上一帧(当前列, 行=100).RGB
        旧速度 = f采样BufferA上一帧(当前列, 行=0).RGB
        音频控制 = f采样BufferC上一帧((0.75, 0.25))
        新速度 = f生成参数轨迹速度(当前列横坐标, 时间, 音频控制.B, 旧速度哈希扰动)
        如果 当前行 < 30：新状态.RGB = 新速度
        否则：新状态.RGB = 旧位置 + 0.002 * 新速度
        如果 帧号 < 5：速度区清零；其余行位置设为 (0,-0.7,0)
        如果 帧号能被 300 整除且当前行 > 30：位置设为 (0,-0.2,0)
        y=30 不属于速度区，也不会被周期重置；下游不读取该行
        返回新状态，声明的 iTimeDelta 未参与推进

    函数 f沿相机射线累加粒子光(当前帧A, 像素, 时间) -> RGBA颜色：
        构造固定相机射线
        粒子光 = 0
        循环粒子编号 0..99：
            位置 = f采样BufferA当前帧(粒子编号, 行=100).RGB
            速度 = f采样BufferA当前帧(粒子编号, 行=0).RGB
            循环子步 0..8，共 9 次，无提前停止：
                计算粒子到无限相机射线投影点的平方距离并累加软发光
                位置 += 0.003 * 速度
        返回粒子光；子步只补绘本帧轨迹，不写回粒子状态
```

### 逻辑梳理

一句话心智模型：上一帧音频先驱动当前粒子状态和拖尾位移，当前帧末再更新音频低通状态，最终 Image 只给粒子反馈画面覆盖 CRT 表面效果。

1. **识别音频状态来源。** Buffer C 的 iChannel1 是外部 `musicstream`，不是 Sound Pass 自合成；代码在 `y=0.25` 读取 FFT、在 `y=0.75` 读取 waveform。它输出原始 FFT、原始波形、平滑波形和平滑 FFT 和四个通道，形成下一帧可消费的音频记录。
2. **推进一帧延迟的音频反馈。** Buffer C 读取上一帧自身 B/A 通道，以 85% 历史平滑 waveform，并固定采样 20 个 FFT 点却除以 30，再以 80% 历史平滑。前 5 帧建立 `(FFT=0, 平滑波形=0.5, 平滑和=0)`，当前写出的结果要到下一帧才会被先执行的 A/B 使用。
3. **把纹理区域解释为粒子表。** Buffer A 每个 x 列对应粒子编号，`y<30` 重复保存速度，其他行重复保存位置，Buffer B 实际只读行 0 和 100。前 5 帧初始化，之后每 300 帧仅重置 `y>30`；边界行 30 不满足任一区域条件，但下游没有读取它。
4. **生成当前粒子运动。** 上一帧 C 的平滑 waveform 改变参数轨迹 z 分量，新速度通过 `mix(...,1.0)` 完全替换旧速度，旧速度只参与哈希扰动。位置每帧固定增加 `0.002*速度`，声明的 `iTimeDelta` 未使用，因此产出的当前 A 状态依赖帧率。
5. **把粒子状态画成连续光轨。** Buffer B 消费当前帧 A，为 100 个粒子各执行 9 次射线距离发光和局部位置推进，共 900 次距离评估且没有早退。这个内层推进只补齐当前画面的高速轨迹，不会回写 A。
6. **用上一帧颜色形成拖尾。** 上一帧 C 的原始 FFT 与平滑 waveform 生成旋转回采偏移，Buffer B 用它读取上一帧自身，再以 0.91 历史权重和当前粒子光混合。平滑 FFT 和虽被传入 `drawParticles` 的 `ints` 参数，但该参数未使用，不影响亮度。
7. **维持反馈中的反色与寿命。** 28 秒周期反色发生在与历史混合之前，所以反色结果也进入后续 Buffer B 状态；前 5 帧则无条件清零，阻止未建立的历史进入画面。产出的当前 B 同时是本帧显示输入和下一帧拖尾状态。
8. **只在显示层添加 CRT 外观。** Image 消费当前 B，乘两组扫描线和四边暗角后输出不透明颜色。该 Pass 不修改音频、粒子或拖尾状态，因此删除它的表面调制仍会保留运动、音频响应与反馈轨迹。

### 关键算法

**1. FFT/waveform 行、bin 与反馈平滑。** `[1]` 对应 Buffer C，并复用[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)的行语义。单像素先在相同 `q.x` 读取 1 次 FFT 和 1 次 waveform；然后固定采样 20 个 FFT 坐标 `0,0.05,...,0.95`，却除以 30 而非 20，因此所谓强度先被额外压到三分之二。`fwave=mix(nwave,owave,0.85)` 每帧保留 85% 历史，`ffts=mix(nfft,offt,0.8)` 保留 80% 历史。它匹配[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)：前 5 帧建立 `z=0.5,w=0` 的初态，之后读取、更新并写回；没有分辨率变化重置。按常见 Shadertoy 编码，静音 waveform 基线约为 0.5、FFT 为 0，正好与源码的初始化值一致。

**2. 纹理行充当粒子状态表。** `[2]` 对应 Buffer A。对每个 x 列，`y<30` 写相同 velocity，其他行写由行 100 旧位置推进后的相同 position；这不是“每一行一个不同状态字段”，而是两个有冗余行数的区域。每帧位置推进量固定为 `0.002*velocity`，声明的 `iTimeDelta` 没被使用，所以模拟速度依赖帧率。每 300 帧只重置 `fragCoord.y>30`，恰好 `y=30` 既不属于速度区也不被周期重置，是一个边界行，但下游从不读取它。

**3. 100×9 次射线距离发光。** `[3]` 对应 `drawParticles`。每像素固定读取 100 对位置/速度，并执行 900 次距离评估；没有距离停止或早退。距离是粒子到无限相机射线投影点的平方距离，随后经 `2/(d^(1+oscillation)+1.5)` 转成软光斑。9 个子步每次把局部位置增加 `velocity*0.003`，只在本帧绘制中补连续轨迹，不会回写 A。删掉内层子步而只画当前位置，粒子状态与运动路径仍在，但高速轨迹会断成离散亮点。

**4. 带音频回采位移的颜色反馈。** `[4]` 对应 Buffer B 的 `mix(cola,colb,0.91)`，同样复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。B 在前 5 帧清零；之后先生成当前粒子光，再用上一帧 B 的 `q+mv` 位置回采，历史权重 0.91 负责寿命，音频位移负责搬运。没有边界专门处理，通道 sampler 为 clamp，超出屏幕的拖尾会钳在边缘。周期反色发生在写入反馈之前，因此反色也会进入后续历史。

**5. 显示层与状态层分离。** `[5]` 对应 Image。横纵扫描线各乘 `1+0.04*sin(pixel*350+time)`，再乘四边乘积的 0.1 次幂暗角；这三项只调制当前显示颜色。删除 Image 的扫描线与暗角后，粒子、音频响应、反色和反馈拖尾全部保留，只失去 CRT 屏幕表面感。

### 难点效果怎样形成

**稳定音频控制来自两种不同平滑。** waveform 是逐 x 坐标做一阶低通，频谱强度则先跨 20 个 bin 求和再做一阶低通。前者仍保留波形空间差异，后者接近全局强度；本例真正用于运动的是 `z`，`w` 的显示强度路径因 `ints` 未使用而中断。

**轨迹连续性由空间子步和时间反馈叠加。** 9 子步填补一帧内的空间空隙，0.91 反馈延长多帧寿命，两者解决不同问题。删除反馈时仍有每帧九点短线，但长残影消失；删除子步时反馈仍会留下历史点，却更容易形成断裂虚线。

**音频影响有明确层级。** 滤波 waveform 先改变 A 的 z 方向轨迹相位，又在 B 中改变反馈回采偏移；原始 FFT 只参与回采偏移。它们没有直接乘最终颜色。将 `mv` 固定为零后，粒子仍会随 waveform 改变三维运动，但拖尾不再随频谱晃动，可用于验证两层音频耦合。
## 其他信息

### 可复用技巧

- 音频不要直接驱动画面，先在 buffer 中做低通或频段求和，视觉会稳定很多。
- 可以把 buffer 的不同行当作结构化状态表，例如前几行存速度，其余行存位置。
- 对高速粒子每帧做多个子步绘制，比单点绘制更容易得到连续拖尾。
- 用上一帧颜色高比例混合可以快速得到持续残影。
- 最终屏幕感可以用 scanline、暗角和周期性反色集中在 Image pass 处理。

### 局限

- 原始 SoundCloud 音频没有本地镜像时只能使用 synthetic FFT fallback，不能还原 Dubmood remix 的真实频谱响应。
- 粒子状态使用低分辨率 buffer 坐标编码，可扩展性有限。
- 画面依赖反馈积累，刚启动或重置后需要一小段时间进入稳定状态。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、流体、粒子、反应扩散与元胞自动机、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。

学习说明：

Homecomputer 是一个 SoundCloud 音乐可视化 shader。它把音频频谱先滤波成稳定控制信号，再用多 buffer 保存粒子速度和位置，最后用反馈拖尾与 CRT 后处理形成浅色电子屏幕上的青绿色粒子轨迹。适合学习音频纹理预处理、GPU 粒子状态存储和 feedback trail。

学习要点：
- 这条是音频真正参与控制的多 buffer 粒子可视化，不同于只声明 musicstream 的背景音乐案例。
- Buffer C 先把 FFT/waveform 预处理成低通 waveform 和频段和，避免原始音频直接驱动画面抖动。
- Buffer A 把 buffer 行当作结构化状态表，前 30 行存 velocity，其余行存 position。
- Buffer B 对 100 个粒子每帧绘制 9 个子步，并与上一帧以高比例混合形成 feedback trail。
- Image pass 集中做 scanline、暗角和 CRT 化，明确区分状态模拟和最终屏幕风格。

练习方向：
- 单独显示 Buffer C 的 `fft`、`waveform`、`filtered waveform`、`filtered fft sum` 四通道。这个 shader 的音频不是背景装饰，而是先经过预处理再驱动粒子；把原始和滤波后的信号分开看，才能判断画面抖动是音乐本身还是控制信号太噪。
- 用两行或多行 buffer 存粒子 velocity/position，写一个最小跨帧粒子状态表。Buffer A 把纹理行当作结构化数据表，前几行存速度，后几行存位置；这个布局是理解多 buffer 粒子系统的入口。
- 给高速粒子加入每帧多子步绘制，对比单点绘制和 9 子步拖尾的连续性。粒子移动快时，只画当前位置会断成点；一帧内补多个子步可以形成连续轨迹，再和 feedback trail 叠加。
- 调整 Buffer B trail 混合系数，从 0.5 到 0.95 观察残影长度和画面糊化。混合系数低，轨迹短而清楚；系数高，残影长但更容易糊成一片。这个参数决定电子屏幕拖尾质感。
- 用 synthetic FFT 和真实音频两种输入对比，记录管线可用性与音乐节奏真实性的差异。合成频谱能验证粒子状态、反馈和 CRT 后期，但不能代表原曲节奏、频段分布和真实音画关系。
- 前端详情要区分真实 musicstream 和 synthetic fallback；截图只能说明粒子系统成立，不能评价“跟歌”质量。这个条目应作为真实音频输入驱动的多 buffer 粒子可视化样本，而不是普通粒子屏保。

### 复核证据

- 本地截图：`artifacts/render-samples/XdVGWt-Homecomputer.png`
- 本地源码：`assets/love-top-1000/000151-XdVGWt-Homecomputer/buffer_a.glsl`、`buffer_b.glsl`、`buffer_c.glsl`、`image.glsl`
- 输入资源：`buffer` x7、`texture` x1、`musicstream` x1；musicstream 当前走合成 FFT fallback。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、授权风险复核、多 buffer feedback 和音频可视化价值；已有有效截图，但需要明确真实音频与合成 fallback 的差异。
- Pass / 状态结构：Buffer C 是音频预处理层，采样 SoundCloud FFT/waveform，输出 `x=fft`、`y=waveform`、`z=filtered waveform`、`w=filtered fft sum`，并用上一帧做低通；Buffer A 用前 30 行存 velocity、后续行存 position，读取 Buffer C 的滤波音频驱动 hypotrochoid 粒子；Buffer B 对 100 个粒子做每帧 9 个子步绘制，并和上一帧 trail 混合；Image 只做 scanline、暗角和最终屏幕合成。
- 资源判断：没有模型资源；唯一真正缺口是 SoundCloud musicstream。噪声纹理是扰动辅助，主体视觉来自 GPU 粒子状态和 feedback trail。
- 预览边界：本地 synthetic FFT fallback 能验证粒子和拖尾结构，但不能还原 Dubmood remix 的频段响应和节拍。
- 调试建议：如果能镜像音频，导出真实音频版和 synthetic fallback 对比；知识库拆“音频低通控制信号”“buffer 粒子状态表”“feedback trail + CRT 输出”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“真实音频输入驱动的多 buffer 粒子可视化”案例进入教学手册；它和前面那些仅有背景音乐槽的 shader 不同，音频纹理是核心控制信号。
- 技术定位：Buffer C 采样 `iChannel1` 的 FFT/waveform，并输出滤波后的 waveform 与多频段 FFT sum；Buffer A 把这些信号混入粒子速度；Buffer B 使用 100 个粒子、9 个子步和上一帧 feedback 形成连续拖尾；Image 只做 scanline、暗角和 CRT 化。
- 运行依赖判断：缺失 SoundCloud 原曲会改变动态节奏和频段响应；synthetic FFT fallback 只能验证管线、粒子状态和反馈拖尾，不能代表 Dubmood remix 的真实音画关系。噪声纹理已本地存在，是初始化/扰动辅助。
- 预览风险：截图只能证明粒子系统和屏幕后处理成立，不能评价音乐可视化是否“跟歌”。前端应在详情中区分“synthetic fallback 预览”和“真实音频待补全”。
- 教学练习：先单独显示 Buffer C 的 `fft/nwave/fwave/ffts` 四通道；固定 `ffts` 看粒子轨迹退化；把 Buffer B 的 trail 混合系数从 `0.91` 改低观察残影长度；关闭 Image pass scanline 区分状态模拟和屏幕风格。
