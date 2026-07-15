# starDust

```yaml
id: 4sSSWz
name: starDust
author: and
source_url: https://www.shadertoy.com/view/4sSSWz
local_folder: assets/love-top-1000/000221-4sSSWz-starDust
render_sample: artifacts/render-samples/4sSSWz-starDust.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

## 视觉理解

截图很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 `AND'14` 标志。整体是 demoscene intro 的一个暗场片段，不是普通星空图。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::Shader常量中的紧凑静态数据解码
引用 公共逻辑::SoundPass的逐采样无状态合成
引用 公共逻辑::节拍小节与包络驱动的程序编曲
引用 公共逻辑::共享节拍时间轴的音画同步

函数 f图像Pass(像素坐标, 分辨率, 时间):
    演出时间 = f最大值(时间 - 2, 0)
    [1] 音乐时间轴 = 演出时间 * 2 / 1.7
    射线方向 = f由屏幕坐标构造未归一化射线(像素坐标, 分辨率)
    射线方向 = f施加倾斜、视场伸缩、观察偏移与两个限时弯曲(射线方向, 演出时间, 音乐时间轴)

    颜色 = 0
    对 平面侧 从 0 到 1:
        对 层号 从 0 到 63:
            如果 音乐时间轴 < 16 且 层号 >= 16: 结束当前侧循环
            [2] 交点距离 = f射线平面相交(射线方向, 平面侧, 100 + 20 * 层号)
            如果 交点距离 <= 0 或 交点距离 >= 10000: 继续
            交点 = 射线方向 * 交点距离
            通道格 = f向上取整(交点 / 100) * 100
            [3] 闪烁 = f按通道格、层号、平面侧散列并生成窄脉冲(交点, 演出时间)
            闪烁 *= f距离衰减与视角衰减(交点距离, 交点, 平面法线)
            颜色 += 闪烁 * f橙蓝循环色(演出时间)
            颜色 += f按音乐时间轴触发低音闪光(闪烁, 散列值)

    [4] 颜色 = f应用序章淡入淡出、32到48段左右静音、军鼓地平线闪光、
        16初闪、64终闪、色相循环、去饱和与暗角(颜色, 音乐时间轴)
    标志覆盖率 = f解码AND14四行位图(像素坐标, 分辨率)
    输出 f混合(颜色, 冷白色, 0.3 * 标志覆盖率)

函数 f声音Pass(样本编号, 时间):
    演出时间 = f最大值(时间 - 2, 0)
    样本位置 = 演出时间 * 采样率
    [5] 音序状态 = f拆分样本位置(每段长度=1.7秒, 每段16步)
    主奏音符 = f查询主奏Pattern(音序状态.段落 对 16 取模, 音序状态.步号)
    如果 主奏音符存在:
        共振状态 = (0, 0)
        对 历史偏移 从 32 递减到 0:
            [6] 共振状态 = f用历史样本包络和锯齿输入更新共振器(共振状态, 样本位置-历史偏移)
        混音 = f限幅(主奏声像 * 共振状态.位置 * 3)
    混音 += f双方波低音、噪声镲片、军鼓与下潜底鼓(音序状态)
    如果 段落 >= 32: 混音 = f生成Crash尾声(样本位置)
    [7] 如果 已越过3/16段延迟 且 段落 < 32:
        混音 += f用另一组声像和滤波参数重新合成(样本位置 - 延迟)
    输出 f总线限幅(混音 * 0.75)
```

### 逻辑梳理

1. Image 与 Sound 都先扣除 2 秒预热，但没有通道连接；它们分别从绝对时间推导视觉 cue 和音乐段落。
2. Image 不追踪体积或 SDF。它让射线分别与左右两组、每组最多 64 个平行平面解析相交，序章每组只计算前 16 层。
3. 每个交点被量化到 100 单位通道格，格子散列决定粒子是否闪烁、速度和橙蓝配色；距离、视角和左右静音包络再控制可见度。
4. 16、32、48、62、64 等 `mtime` 节点改变层数、闪光人口、左右闪灭和收尾，最后把四行常量位图解码成 `AND'14` 标志覆盖在画面上。
5. Sound 把每 1.7 秒分成 16 步，主奏与低音 pattern 根据段落和步号查音符，鼓组按段落逐步加入。
6. 主奏的 IIR 共振器没有跨样本保存状态，而是在每个输出样本内从零开始、倒序回放当前样本之前的 32 个位置；延迟声部会再调用一次完整合成。
7. 画面和声音共同构成 64 个视觉时间单位的 intro，单张暗帧只代表其中一个段落，不能代表作品整体结构。

### 关键算法

**1. 两个 Pass 共享的是速度常量和时间约定。** Image 使用 `mtime=(iTime-2)*2/1.7`，Sound 使用 `PATLEN=iSampleRate*1.7`，所以一个 1.7 秒音乐段对应视觉时间轴推进 2。它同时属于[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)和[节拍、小节与包络驱动的程序编曲](../公共逻辑/节拍小节与包络驱动的程序编曲.md)的固定时间网格，但视觉没有采样 Sound 输出；改变一侧的 `SPEED` 会让 16/32/64 节点与音乐段落失配。

**2. 解析平面相交把有限循环变成规则空间走廊。** `t=-(dot(org,n)+d)/dot(dir,n)`，法线只有 `(+1,0,0)` 与 `(-1,0,0)`，平面偏移为 `100+20*i`。常规阶段最多测试 `2*64=128` 个交点，序章为 `2*16=32`；负距离和超过 10000 的交点跳过。它不是 raymarch，也没有逐步收敛，删除一侧平面后画面会失去左右包围感但另一侧仍完整运行。

**3. “星尘”来自平面交点上的量化通道，而不是粒子状态。** `pp=ceil(p/100)*100` 把交点吸附到格子，`q/q2` 由格子、层号和侧别确定性散列，再经高阈值 `saturate(q*param.x-param.x+1)` 变成细长闪烁。每帧都重新计算，没有粒子位置、速度缓存或反馈；降低 `param.x` 会扩大亮区而不是增加真实粒子数量。

**4. 时间节点在几何之后重新编排画面。** 32 到 48 之间的 `mutes` 分别压暗左右平面；15 以后增加军鼓地平线闪光；16 产生全屏初闪；64 先清空画面再加衰减终闪。序章还被去饱和。删掉这些后期 cue，平面通道仍存在，但 intro 会退化成连续均匀的飞行屏保，失去段落结构。

**5. 音序状态完全由当前样本位置重建。** `q=16*fract(i/PATLEN)`、`p=int(q)`、`seqpos=int(i/PATLEN)` 分别给出连续步、步号和段落号，包络 `env=1-fract(q)`。Pattern 宏把 16 个值拆进四个 `ivec4`；音高转换为 `16.35*1.059463^note`。这同时符合[Sound Pass 的逐采样无状态合成](../公共逻辑/SoundPass的逐采样无状态合成.md)：没有上一输出样本可读。

**6. 局部回放把有状态共振器改造成可并行求值。** 主奏每个样本执行 `n=32..0` 共 33 次 `updateResonator`，依次重建位置与速度；这是有限冲激响应窗口式近似，不是把 IIR 状态跨调用保存。若启用的延迟分支再次合成，主奏最坏会做 66 次共振更新。把循环减到 8 会降低成本，但共振尾音和滤波选择性会明显缩短。

**7. 延迟是“重算过去时刻”，不是读取延迟缓冲。** `DELAY=3*PATLEN/16`，达到延迟后用不同声像、滤波频率和乐器增益调用 `synthWave(i-DELAY,m)`。因此它增加接近一倍合成成本，却保持无纹理、无反馈；段落达到 32 后关闭延迟并转入 crash 尾声。

标志部分是[Shader 常量中的紧凑静态数据解码](../公共逻辑/Shader常量中的紧凑静态数据解码.md)的位图变体：四个浮点常量对应四行，`floor(val*2^(x-125))` 后检查奇偶位得到覆盖率。它只编码固定 `AND'14`，并不是通用字体系统。

### 难点效果怎样形成

- **速度感由镜头变形、层密度和闪烁共同形成。** 射线方向先倾斜，再以不同周期伸缩 x/y 视场，并在 `mtime` 约 50、58 附近施加弯曲；128 个解析平面提供纵深层次。只冻结镜头变换，通道仍闪烁，但运动会显得机械且缺少段落转场。
- **暗场仍有可读结构。** 窄脉冲阈值把大多数交点压黑，视角衰减突出朝向观察者的平面，橙蓝缓慢换色只给少量亮线染色。直接提高全局亮度会暴露规则平面阵列，破坏“星尘”错觉。
- **音乐冲击来自分阶段加轨。** 前四段以主奏为主，4 段后加入低音和底鼓，7 段后有军鼓，8 段后有镲片，31 段强化鼓，32 段进入 crash。删除总线压缩式乘法后，底鼓不再压低已有声部，冲击边缘会变浑浊。
- **作品成立依赖音画时间轴而非单帧复杂度。** Logo、左右静音、初闪、终闪和 delay 都是明确段落功能。删掉 logo 不影响空间效果，却会失去 intro 的署名/收束层；删掉声音也不影响 Image 数值，但视觉 cue 的节拍意图不再可感知。

## 其他信息

### 可复用技巧

- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数/bit 操作直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 分层整理。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。

### 教学拆解建议

- 教学书中单列 demoscene intro 音画结构：视觉时间轴、logo、sequencer、合成器。
- 补充 64 秒时间轴节点，解释为什么静帧不足以评价该 shader。
- 标签可包含 demoscene-intro、procedural-soundtrack、bitmap-logo、timeline-visuals、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：综合案例。

学习要点：

- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数或指数移位式计算直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定需要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 与 delay 分层整理。

原有练习与展示建议：

- 把 64 秒 intro 分成 0-8、8-16、16-32、32-48、48-64 等时间段，记录暗色通道、logo、音乐段落和收尾。
- 复现一个小型位图 logo 编码，用整数/指数运算无纹理解码显示。
- 只用平面相交、时间相机和雾化颜色做高速暗色通道，观察无需完整 SDF 也能形成空间运动感。
- 将 Sound pass 拆成 pattern、waveform、filter、compress 四层，记录每层在 tracker 风格音乐中的职责。
- 制作原创 demoscene intro 小样，让低资源视觉、位图 logo、程序音频和时间轴统一。
- 增加平面/lane 调试视图、logo bit decoder、Sound sequencer 面板、intro scrubber、关键帧队列和 sound stem mixer。

### 二次复查记录

starDust 是真正的 Shadertoy demoscene intro，而不是普通星空。它有视觉时间轴、像素 logo、完整 sound pass、pattern sequencer、delay 和 64 秒左右的段落设计。教学时应按 audiovisual shader production 分析，单帧截图只能说明很少一部分。

Image pass 分为 `drawEffect` 和 `drawLogo`。`drawLogo` 用几行常数位图把 `AND'14` 画在右下角，典型 intro 做法是把 logo 数据直接编码进 shader。`drawEffect` 则使用两组平面 `pn=vec3(±1,0,0)` 和 `isectPlane`，在 64 层平面上生成粒子通道；粒子位置通过 `ceil(p/100.)*100.` 量化成 lanes，再用 pseudo random `q/q2` 控制闪烁、颜色和粒子密度。

视觉时间轴由 `mtime = SOUND_OFFSET + time*2./SPEED` 驱动。前 16 秒只画少量 layers，8 秒后开始允许 bass-flash 粒子，15 秒后加入 snare horizon flash，16 秒有 initial flash，32-48 秒用 `mutes` 做左右平面静音/闪动，64 秒结束并 final flash。FOV、tilt、view direction 和两段 bend 变换也都随时间变化，因此截图偏暗并不代表效果单调。

Sound pass 是完整电子音乐结构。`PATLEN` 由 `iSampleRate*SPEED` 定义，`drum_pat/snare_pat/bass_pat/lead_pat` 和对应 seq 函数负责 pattern，`note2Freq` 把音符编号转频率，`saw/square/noise` 提供波形，`Resonator` 是 AND intro 里常用的 IIR filter，`synthWave` 混合 lead、bass、hihat、snare、drum、crash。`DO_DELAY` 会用不同 mixer 权重再次调用 `synthWave(i-DELAY,m)` 做 echo/delay。源码 CC BY-NC-SA 3.0，且音画要一起索引。

### 质量审计记录

审计结论：这篇应归入 audiovisual demoscene intro / procedural soundtrack / bitmap logo timeline。它不是普通星空；暗色静帧只捕捉到 intro 时间轴中的一小段。

教学手册中建议按 production 分层：Image 的 `drawLogo` 用常数位图绘制 `AND'14`，`drawEffect` 在两组平面上用量化 lanes、随机闪烁、FOV/tilt/bend 和 `mtime` 节点做 64 秒视觉段落；Sound 的 `drum_pat/snare_pat/bass_pat/lead_pat`、`SequencerState`、`Resonator`、`synthWave` 和 `DO_DELAY` 组成完整 chiptune/acid 结构。视觉闪光和粒子人口也跟 `mtime` 节点绑定，必须音画一起索引。

质量边界：Image 与 Sound 都明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端预览应提供时间轴/声音入口，否则用户容易把它误判为“很暗的星尘图”。
