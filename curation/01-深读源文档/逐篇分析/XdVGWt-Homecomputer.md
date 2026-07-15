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

函数 f缓冲区C音频预处理(像素坐标, 上一帧C, 外部musicstream):
    横向频率坐标 = 像素坐标.x / 分辨率.x
    [1] 当前FFT = f采样音频(横向频率坐标, 行=0.25)
    当前波形 = f采样音频(横向频率坐标, 行=0.75)
    上帧滤波波形 = f采样上一帧C(横向频率坐标, 通道=z)
    上帧滤波频谱和 = f采样上一帧C(横向频率坐标, 通道=w)
    滤波波形 = f混合(当前波形, 上帧滤波波形, 0.85)
    频谱和 = 0
    循环 频率坐标 从 0 到 0.95，步长 0.05:
        频谱和 += f采样音频(频率坐标, 行=0.25)
    滤波频谱和 = f混合(f钳制(频谱和/30, 0, 1), 上帧滤波频谱和, 0.8)
    如果 帧号 < 5: 当前FFT=0; 滤波波形=0.5; 滤波频谱和=0
    返回 (当前FFT, 当前波形, 滤波波形, 滤波频谱和)

函数 f缓冲区A粒子状态(像素坐标, 上一帧A, 上一帧C):
    粒子横坐标 = 像素坐标.x / 分辨率.x
    旧速度 = f采样上一帧A(粒子横坐标, 行=0)
    旧位置 = f采样上一帧A(粒子横坐标, 行=100)
    音频控制 = f采样上一帧C(0.75, 0.25)
    [2] 新速度 = f参数轨迹速度(粒子横坐标, 时间)
    新速度.z += f由滤波波形改变相位的正弦(音频控制.z)
    新速度 += f依赖旧速度的哈希扰动(旧速度, 时间)
    如果 当前行 < 30: 新状态 = 新速度
    否则: 新状态 = 旧位置 + 新速度 * 0.002
    如果 帧号 < 5: 速度行清零，位置行设为(0,-0.7,0)
    如果 帧号可被300整除 且 当前行 > 30: 位置行重置为(0,-0.2,0)
    返回 新状态

函数 f缓冲区B粒子与拖尾(当前帧A, 上一帧B, 上一帧C):
    构造固定相机射线
    新粒子光 = 0
    [3] 循环 粒子编号 从 0 到 99:
        读取当前帧A的行100位置与行0速度
        循环 子步 从 0 到 8:
            计算粒子到相机射线的平方距离并累加发光
            位置 += 速度 * 0.003
    按28秒周期反转新粒子光
    音频控制 = f采样上一帧C(0.65, 0.1)
    回采偏移 = f旋转((当前FFT^2*0.05, (滤波波形-0.5)*0.95), 时间)
    历史光 = f采样上一帧B(当前UV + 回采偏移)
    [4] 输出 = f混合(新粒子光*10, 历史光, 0.91)
    如果 帧号 < 5: 输出=0
    返回 输出

函数 fImage输出(当前帧B):
    当前颜色 = f采样当前帧B(屏幕UV)
    [5] 当前颜色 *= f横纵扫描线(像素坐标, 时间)
    当前颜色 *= f屏幕暗角(屏幕UV)
    返回 (当前颜色, 1)
```

### 逻辑梳理

1. 外部输入是 `musicstream`，Buffer C 的 `iChannel1`；它不是 Sound pass 自合成，也不是只在 metadata 中声明但未取样的背景音乐。
2. Shadertoy 音频纹理以横轴表示 bin/波形样本，源码在 `y=0.25` 读取 FFT、在 `y=0.75` 读取 waveform。Buffer C 把原始 FFT、原始 waveform、反馈平滑 waveform、反馈平滑频谱和分别写入 RGBA。
3. Buffer C 排在 A/B 之后，因此它本帧写出的音频控制要到下一帧才被 A、B 使用；C 自己读取上一帧 C，形成明确的音频低通状态。
4. Buffer A 把每个 x 列当作一个粒子记录：前 30 行重复写速度，30 行以上重复写同一个位置；Buffer B 实际只读取行 0 和行 100。前 5 帧初始化，之后每 300 帧重置位置区。
5. 新速度不是对旧速度做惯性积分：`mix(...,1.0)` 直接选取新轨迹速度，旧速度只进入哈希扰动。滤波 waveform 的 z 通道改变速度 z 分量的正弦相位。
6. Buffer B 读取本帧已更新的 A，为 100 个粒子各绘制 9 个沿速度推进的子步，再与上一帧 B 以 0.91 历史权重合成。
7. 音频还通过回采偏移扭动历史拖尾：原始 FFT 控制一个偏移轴，滤波 waveform 相对 0.5 的偏差控制另一个轴；滤波频谱和虽然被读取到 `sndNFO.y`，但只传给未使用的 `ints` 参数，不影响发光。
8. Image 只消费当前 B，乘横纵扫描线和暗角。它不再改变粒子状态或音频状态。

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
