# Terminator

```yaml
id: MdSXzG
name: Terminator
author: and
source_url: https://www.shadertoy.com/view/MdSXzG
local_folder: assets/love-top-1000/000164-MdSXzG-Terminator
render_sample: artifacts/render-samples/MdSXzG-Terminator.png
deep_status: reviewed_visual_and_code_sound_limited
```

## 简介

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

## 视觉理解

截图是经典 Terminator 半脸图像，右眼有红色发光点，画面有磁带/CRT 失真和冷暖分区。视觉截图完整；Sound pass 已读源码，Web 查看器可生成音频，但这份深读没有做完整听感评估。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::Shader常量中的紧凑静态数据解码
引用 公共逻辑::共享节拍时间轴的音画同步
引用 公共逻辑::SoundPass的逐采样无状态合成
引用 公共逻辑::节拍小节与包络驱动的程序编曲

函数 f图像Pass(像素坐标, 分辨率, 时间, 样本纹理, 噪声纹理):
    图像坐标 = f按短边归一化并翻转纵轴(像素坐标, 分辨率)
    原始坐标 = 图像坐标
    噪声值 = f采样噪声纹理(图像坐标.yy + 时间)
    [1] 磁带故障门 = f窄扫描带(正弦(图像坐标.y + 时间))
    图像坐标.x += 磁带故障门 * 2000 * (噪声值.r * 2 - 0.75)
    图像坐标.x += 0.1

    [2] 灰度 = f解码20×20块图像(图像坐标):
        块坐标 = f向下取整(图像坐标 * 20)
        候选块队列 = 四个未定义值
        对 压缩常量表中与当前纵向边缘相交的一到两行:
            顺序检查该行20个块
            如果 块横向范围与当前像素或去块边缘相交:
                把压缩块推入四元素队列
        对 队列中固定四个候选:
            源块坐标, 亮度系数 = f从单精度浮点解码27位字段(压缩块)
            源采样坐标 = (源块坐标 + 当前块内坐标 * 10) / 512
            边缘权重 = f二维平滑去块权重(当前块内坐标, 邻块方向)
            灰度 += f采样样本纹理绿色通道(源采样坐标) * 亮度系数 * 边缘权重

    [3] 节奏事件 = f查询12步节奏Pattern((时间 * 4 * 86 / 60) 对 12 取模)
    节奏亮度 = f由事件编号与事件内时间生成快速衰减包络(节奏事件)
    基础颜色 = f按灰度和左右位置做冷暖分区(灰度, 图像坐标, 节奏亮度)

    [4] 输出颜色 = f叠加阴影细节红眼双眼高光蓝色磁带噪声与CRT闪烁(基础颜色, 原始坐标, 图像坐标, 时间)
    输出 f线性转显示空间(输出颜色)

函数 f声音Pass(样本编号, 时间秒):
    [5] 旋律事件 = f查询192步LeadPattern(时间秒)
    和弦事件 = f查询192步PadPattern(时间秒)
    节奏事件 = f查询12步RhythmPattern(时间秒)

    [6] 直接声 = f合成完整编曲(时间秒, 主混音参数):
        合成 双层五声部齐奏Lead
        合成 三声部齐奏的延迟Lead与Pad
        合成 双层五声部齐奏Bass
        按节奏事件加入Drum与Snare
        加入Bell

    [7] 延迟声 = f合成完整编曲(时间秒 - 3 / 节拍步频, 延迟混音参数)
    左右声道 = 直接声 + 延迟声
    左右声道 *= f五秒淡入与60秒前五秒淡出(时间秒)
    输出 f限制到负一至一(左右声道 * 0.7)
```

### 逻辑梳理

1. Image 使用通道 0 的 512×512 样本纹理作为重构字典，通道 1 的重复噪声纹理负责磁带位移、阴影细节和蓝色故障；Sound 不读取任何通道。
2. 画面先在短边归一化的方形坐标中定位肖像，再用极窄的时间扫描带把部分行横向推开，之后才进入块图像重构。
3. 20×20 常量表不是直接保存像素：每个有效浮点记录一个 10×10 源纹理块的 9 位 x、9 位 y 和 9 位亮度字段。
4. 去块模式最多保留当前像素周围四个候选，逐个采样源纹理并按二维平滑边缘权重相加；关闭去块时只解一个块、采样一次。
5. 灰度肖像经左右不同的幂函数调色，并由与 Sound 相同的 86 BPM、12-step 节奏 pattern 调节暗部亮度；Image 并未读取声音波形。
6. 红眼、眼部高光、阴影纹理、蓝色 tape distortion 和扫描闪烁都在重构后叠加，因此它们不属于压缩图像数据。
7. Sound 每个样本从绝对时间查询 lead、pad、rhythm 事件，合成多组 FM/锯齿齐奏乐器，再把整套编曲在延迟 3 step 的时间点重算一次，最后淡入、淡出和限幅。

### 关键算法

**1. 磁带故障先改变重构查询坐标。** `sm=pow(clamp(4·sin(uv.y+t)-3.9,0,1),5)` 只在正弦峰值附近形成很窄的横带，再以通道 1 红色噪声把 `uv.x` 放大位移。因为位移发生在 `decodeImage` 前，它会让扫描带查询到完全不同的压缩块，而不只是对成品颜色做轻微波纹。删除这一步后肖像仍完整，随机横向撕裂和后续蓝色故障能量会一起消失。

**2. 一个浮点块记录三组 9 位语义字段。** `decodeBlock` 用 `ceil(log2(bits))` 取指数的 5 位贡献，再从归一化尾数依次取 4 位亮度低位、9 位 x 和 9 位 y，最终把组合后的 9 位亮度除以 64。它是[Shader 常量中的紧凑静态数据解码](../公共逻辑/Shader常量中的紧凑静态数据解码.md)的浮点字段协议：输出是“源块坐标 + 增益”，而不是目标像素。`IMAGE_BEGIN/X/N` 展开的 20×20 表中，0 表示无效块，`0.5` 是零亮度安全记录；更换样本纹理会改变所有记录的视觉含义。

**3. 视觉节奏与声音共享 pattern，而非共享采样结果。** 两个 Pass 都定义 `BPM=86`、`STEP=4·BPM/60` 和同样的 12-step `rhythm_pat`。Image 用事件编号 `mus.x` 与事件内时间 `mus.y` 构造六次幂衰减亮度，并在前五秒淡入、60 秒前淡出；Sound 用同一 pattern 选择鼓、军鼓和动态压低。这符合[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)：修改一侧的 pattern 或 BPM 而不修改另一侧会直接错拍。

**4. 最终肖像由“重构层”和“识别性后期层”相乘相加。** 灰度先平方到近似线性空间，通道 1 的绿色噪声只增强暗部细节；红眼包含紧核 `pow(clamp(0.9-1200r²),2)` 和长尾 `1/(1+2000r²)²`，两个眼部高光使用更高次幂，磁带蓝光只在 `sm` 扫描带出现，CRT 项再按纵坐标与 33 Hz 时间闪烁。删掉红眼后压缩肖像仍可辨认，但 Terminator 的主要视觉锚点消失；删掉通道 1 后肖像和红眼保留，磁带撕裂、暗部颗粒与蓝色故障消失。

**5. Pattern 查询返回音高和事件内时间。** 宏 `N(note,length)` 顺序扣减以 step 为单位的时长，命中后返回 `vec2(note,t_local)`；lead 循环 192 step，pad 同样循环 192 step，rhythm 循环 12 step。`note2Freq` 使用 `16.35·1.059463^note`，等价于以 C0 为基准的十二平均律。它属于[节拍、小节与包络驱动的程序编曲](../公共逻辑/节拍小节与包络驱动的程序编曲.md)；跳播到任意时间都能重建当前事件，不需要播放此前样本。

**6. 音色成本来自齐奏与算子调制。** `wave_bass` 和 `wave_lead` 都让高频算子 `op4` 调制多个低频锯齿/正弦算子，再用归一化 attack-decay 包络塑形；`UNISON` 为每个声部改变频率、相位和左右声像。一次 `synthWave` 固定包含两组 5 声部 lead、两组 3 声部 pad、两组 5 声部 bass，共 26 个齐奏 voice，另外按节奏加入 drum/snare/bell。减少齐奏数量会显著降低每个声音样本的波形求值数，但 lead、pad 和 bass 会从宽厚立体声退化为窄而单薄的音色。

**7. Delay 通过重算整首编曲实现。** `mainSound` 先以主 Mixer 调一次 `synthWave(t)`，再改小各轨增益和声像，以 `t-3/STEP` 调第二次，而不是读取历史音频缓存；因此启用 delay 时前述 26 个齐奏 voice 也近似翻倍到 52 个。末尾五秒淡入、55 到 60 秒淡出，再硬限制到 `[-1,1]`。这是[Sound Pass 的逐采样无状态合成](../公共逻辑/SoundPass的逐采样无状态合成.md)的解析延迟：关闭 `DO_DELAY` 不改变音符与视觉同步，只会去掉回声和交叉声像。

### 难点效果怎样形成

- **照片被重构，而不是把整张照片塞进常量。** 常量表只选择源纹理中的小块及亮度，目标肖像来自 400 个块的重新排列。只看 `iChannel0` 无法直接看到 Terminator，忽略通道 0 又无法解释常量为何能形成照片。
- **去块只在边缘支付邻块混合。** 行宏只执行与当前 y 或边缘相交的一到两行，`marchBlock` 再从每行 20 个记录中挑横向邻居；最终循环固定四次纹理采样。关闭 `DO_DEBLOCKING` 后每像素降为一次样本纹理读取，但 20×20 块边界会明显暴露。
- **冷暖半脸来自非对称幂曲线。** 左侧在暗部偏冷，右侧用另一组指数并乘节奏亮度，最后按 `smoothstep(2uv.x-0.5)` 混合；它不是简单的左右纯色遮罩。将两侧指数设为相同后构图仍在，但金属脸的冷暖分割会消失。
- **音乐与画面共享的是节奏语法。** rhythm pattern 同时决定鼓事件和暗部脉冲，lead/pad 则只存在于声音中；因此视觉不会对每个旋律音符闪烁。删除 Image 的 rhythm 包络后 Sound 完整播放，肖像只失去随鼓点呼吸的暗部亮度。

## 其他信息

### 可复用技巧

- 小图像可通过“样本块坐标 + 亮度系数”压缩进 shader 常量，再从纹理中重构。
- 去块可以只在 block 边缘混合相邻 block，不必全图做昂贵滤波。
- Sound pass 与 image pass 共享节奏 pattern，能把画面亮度和音乐节拍绑定。

### 局限

- Web 查看器可生成并播放 Sound pass；当前深读仍主要记录源码结构，没有做完整听感校验。
- 压缩数据与原图纹理强绑定，更适合作为 sizecoding 技巧而不是通用图像管线。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个图像压缩和 FM 音乐合成组合 shader。它把 Terminator 肖像压缩成浮点块常量，再通过去块、调色、红眼、噪声失真和同步音轨做成完整 audiovisual demo。

学习要点：
- 这条是 audiovisual remake：Image pass 做样本块图像压缩/重构，Sound pass 做 FM 合成与节奏同步。
- `decodeBlock` 从浮点常量解析 block 坐标和亮度系数，`IMAGE_BEGIN` 宏展开压缩肖像数据。
- `marchBlock4` 在当前像素附近维护相邻 block 队列，配合 `DO_DEBLOCKING` 减少 20x20 块状断裂。
- 肖像重构后再叠加磁带横向扰动、CRT flicker、冷暖分区、阴影细节和红眼 glow。
- Sound pass 使用 rhythm/lead/pad pattern、FM 波形、包络、unison 与 delay，视觉亮度通过共享节奏 pattern 同步。

练习方向：
- 第一阶段做小图压缩实验。用 4x4 或 8x8 block 表压缩一张自制灰度图，写最小 `decodeBlock` 重构，并输出 block id、局部坐标、亮度系数和重构误差。
- 第二阶段实现邻块队列。模拟 `marchBlock4` 在当前像素附近维护相邻 block，只在边缘区域混合采样，比较开启/关闭 deblocking 时的马赛克断裂和细节损失。
- 第三阶段拆视觉后期。把重构图像、磁带横向扰动、红眼 glow、CRT flicker、冷暖分区、阴影细节分成独立开关，理解复刻画面由压缩数据和后期层叠而成。
- 第四阶段做音频结构卡。把 Sound pass 中 rhythm、lead、pad、FM 波形、包络、unison 和 delay 分层整理，先用极简 pattern 播出一小段可听节奏。
- 第五阶段建立音画同步。用同一个 BPM/STEP 或 beat 值调制画面亮度、红眼强度和 flicker，验证 Image pass 与 Sound pass 共享节奏参数，而不是视觉随机抖动。
- 第六阶段导出听看对照。导出主题进入、delay 叠加、高潮和 fade out 的短音频/视频片段，把视觉截图、听感备注和同步点分开保存。
- 第七阶段写复刻边界。编码、同步、deblocking 和 FM pattern 可学；肖像、音乐语境和压缩数据要按复刻作品谨慎处理，不当作通用素材资产。
- 增加压缩图像解码器视图。选中一个 block 后显示压缩浮点、解出的 x/y、亮度系数、源纹理采样坐标、重构灰度和误差，帮助读者理解样本块常量如何形成肖像。
- 做 deblocking 对照。关闭/开启 `DO_DEBLOCKING`，并在 block 边缘显示相邻 block queue、混合权重和最终边缘过渡，说明去块只在必要区域工作。
- 建视觉后期层栈。重构肖像、tape warp、CRT flicker、冷暖分区、红眼 glow、rhythm brightness 六层逐项开关，区分压缩数据和复刻氛围。
- 做 Sound pass 分轨面板。pad、bass、lead、drum、snare、bell、delay、fade 每层单独显示波形/频谱和节奏 pattern，与画面 beat 同步点对齐。
- 前端展示建议：提供 image block decoder、deblocking compare、visual layer toggles、sound stem mixer、beat sync markers 和听感样本占位。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Sound pass 媒体运行时审计和旧 `sound_limited` 状态；静态能力为 `complete`，但仍缺实际听感样本。
- Pass / 输入：Image + Sound。Image 使用两张 2D texture；Sound pass 纯代码合成，没有外部 music/musicstream/mic、video、volume 或 mesh/model 资源。
- 源码确认：Image 用 `decodeBlock` / `decodeImage` 把 20x20 压缩块表重构为肖像，再叠加 `DO_DEBLOCKING`、磁带横向扰动、红眼、CRT flicker 和 `rhythm_pat` 音乐同步亮度。Sound 用 `rhythm_pat`、`lead_pat`、`pad_pat`、`synthWave` 和 `mainSound` 组织 FM pad/bass/lead/drum/snare/bell，并用 3 step delay 与 60 秒 fade。
- 预览判断：视觉截图可信；音频需要导出或播放检查，尤其是 0-10 秒主题进入、delay 是否过载、60 秒 fade out 是否截断。
- 教学补充：音频验证队列应记录一个 WAV/WebAudio 样本和听感备注；知识库可拆“sample-block image compression”“music-synced image shader”“FM Sound pass pattern”。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的 audiovisual remake，Image pass 做样本块图像压缩/重构，Sound pass 做 FM 合成。它适合放在“图像压缩常量 + Sound pass 同步”的综合案例，而不是单纯肖像后处理。

教学拆解应分成视觉和声音两条线：视觉线从 `decodeBlock`、`IMAGE_BEGIN` 压缩块表、`marchBlock4` 邻块选择和 `DO_DEBLOCKING` 去块讲起，再进入磁带失真、红眼、CRT flicker；声音线从 `rhythm_pat/lead_pat/pad_pat`、`note2Freq`、包络、unison 和 delay 讲起。二者通过 BPM/STEP 与 `rhythm_pat` 共享节奏。

质量边界：原图作者未知，原主题旋律也有明确来源；本地当前视觉样张可信，但 Sound pass 仍需要听感样本补充。手册中应把它作为 sizecoding/audiovisual 研究案例，不要把压缩肖像表当成通用资产管线。
