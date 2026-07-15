# Warp Speed 2

```yaml
id: 4tjSDt
name: Warp Speed 2
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4tjSDt
local_folder: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2
thumbnail: assets/love-top-1000/000140-4tjSDt-Warp_Speed_2/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Warp Speed 2 是一个单 pass 短代码 warp/starfield shader。它沿视线做约百步深度采样，在每个采样点用 `abs(p * 2.04) / dot(p,p) - .9` 一类混沌 folding 生成密度，再累积亮度和颜色形成高速星云隧道。metadata 中的 musicstream 没有被源码采样，画面主线是时间驱动的 folding 体积感。

## 视觉理解

这是一个超短代码 warp/starfield 折叠体积案例，视觉由外层深度采样和内层混沌 folding 累积出高速星云隧道。它适合作为 compact folding starfield 模板学习，不是音频响应、真实星点模拟或 SDF 场景。

原始标签包括：3d, effect, warp, starfield, speed。

原始描述线索：Warp Speed 2 Fork of:- https://www.shadertoy.com/view/Msl3WH I had another look at an old shader.

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定深度层程序场累积

函数 f十次混沌折叠(三维点):
    [1] 固定循环 10 次:
        长度平方 = f点积(三维点, 三维点)
        三维点 = f绝对值(三维点 * 2.04) / 长度平方 - 0.9
    返回 三维点

函数 fImage当前帧(像素, 当前时间, 已绑定音乐流):
    屏幕坐标 = 像素 / 分辨率 * 2 - 1
    高速时间 = (当前时间 - 2) * 58
    起始点 = (f正弦(高速时间*0.0032)*0.3,
              0.35-f余弦(高速时间*0.005)*0.3,
              高速时间*0.002)
    深度 = 0; 累计场值 = 0; 累计颜色 = 0
    [2] 固定循环 100 个深度层:
        采样点 = 起始点 + 深度 * (屏幕坐标.x, 屏幕坐标.y, 0.05)
        采样点.z = f取小数(采样点.z)
        折叠点 = f十次混沌折叠(采样点)
        [3] 累计场值 += f幂(f点积(折叠点, 折叠点), 0.7) * 0.06
        累计颜色 += (0.2*累计场值+0.4, 12-2*深度, 0.1+累计场值)
                    * 累计场值 * 0.00003
        深度 += 0.025
    [4] 输出 (f双曲正切(累计颜色), 1)
    已绑定音乐流不采样；不读取上一帧，100 层也没有提前停止
```

### 逻辑梳理

1. 这是单一 Image Pass；`shader.json` 虽把 SoundCloud musicstream 绑定到 `iChannel0`，GLSL 没有任何 `texture` 或 `iChannel0` 引用。
2. 当前时间先乘 58，再以不同低频正弦构造三维起点；z 分量线性前进，xy 分量缓慢摆动。
3. 外层固定 100 次，以 `s=0..2.475` 在 `vec3(uv,0.05)` 方向取得程序层；这不是按距离场值推进的 raymarch。
4. 每层把 z 取 `fract`，把无限前进映射回长度 1 的周期区间，再执行 10 次 Kali 式绝对值反演折叠。
5. 折叠后的长度经 0.7 次幂加入全局 `v`；`v` 不在层间清零，所以后层颜色同时携带此前所有层的密度。
6. RGB 直接加色 100 次，其中绿色随深度从 12 降到约 7.05，红蓝随累计场值增加；末端逐通道 `tanh` 压缩到显示范围。
7. 当前帧只依赖像素、时间和分辨率，不依赖音频内容、纹理、Buffer 或上一帧状态。

### 关键算法

**1. 十次反演折叠生成单层程序场。** 内层公式是 `p=abs(p*2.04)/dot(p,p)-0.9`，输入当前三维采样点，输出折叠后的轨道状态；每个深度层固定 10 次，整像素共 1000 次折叠。`dot(p,p)` 接近 0 时会放大到非有限值，源码没有 epsilon 钳制或收敛判断；它的结果用于亮度，不是安全距离。

**2. 固定 100 层建立穿行感。** 本例对应[固定深度层程序场累积](../公共逻辑/固定深度层程序场累积.md)：外层固定取 100 个程序层，深度每次加 0.025，输入层点是 `init+s*vec3(uv,0.05)`。与公共骨架一致，循环没有命中退出、透射率或遮挡；与普通射线参数化不同，方向也未归一化。删除 z 的 `fract` 后折叠结构仍在，但周期性回卷和持续前进的隧道节奏会消失。

**3. 跨层累计场值把深度顺序写进曝光。** 每层先做 `v += pow(dot(p,p),0.7)*0.06`，再用更新后的同一个 `v` 计算颜色，因此远层不是独立样本，交换层顺序会改变结果。成本为固定 100 次幂运算加 1000 次折叠；增加层数而不重标定 `0.00003` 会同时改变密度和曝光。

**4. `tanh` 是加色预算的最终压缩。** 100 层没有归一化，最终 `tanh(col)` 将正颜色逐通道压向 1，保留暗部差异并形成高亮饱和。它不做 gamma、邻域 Bloom 或时间累积；删除 `tanh` 并直接输出，数值可能远超显示范围，简单 clamp 会更早丢失亮部层次。

### 难点效果怎样形成

- 时间驱动的 `init.z` 与逐层 `fract(p.z)` 共同形成无限穿行；只把时间速度设为 0，隧道纹理仍在但不再高速前进。
- 内层 10 次折叠制造尖锐、重复而混沌的亮度结构。替换为一次长度噪声后，100 层仍有纵深加色，却会失去复杂星云纤维。
- 外层 100 层提供密度和视差，累计 `v` 又让后层越来越亮。只保留单层可以看见折叠图案，但不会形成充满画面的 warp 隧道。
- 深度相关绿色系数与 `v` 驱动的红蓝把不同距离映射成色彩变化；固定为灰度后，速度结构仍成立，空间层次会更扁。
- 末端 `tanh` 形成饱和亮芯。关闭它不会改变几何纹理位置，却会让高动态加色难以稳定显示。

## 其他信息

### 可复用技巧

- 用“外层深度采样 + 内层 folding 迭代”可以在很短代码里生成体积星云/隧道感。
- `fract(p.z)` 一类深度循环能制造无限前进感，适合 warp speed、隧道和短代码空间飞行。
- 把亮度累积和 `tanh` / gamma 压缩结合，能让高密度短代码效果不至于整体过曝。
- metadata 中的 musicstream 未参与源码采样；要做音乐版应显式把 FFT 接入速度、增益或颜色。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

复查日期：2026-07-03

这是 David Hoskins 风格的紧凑 warp/starfield shader，核心是沿视线方向累计混沌 folding 体积感。metadata 里虽然有 `musicstream`，源码没有任何音频采样，也没有使用 `iChannel0`，因此不应归为音频响应。

源码关键路径：

- 单 Image pass，代码非常短，没有外部纹理依赖。
- `uv` 从屏幕坐标归一化到 `[-1,1]`，`time=(iTime-2.0)*58.0` 提供高速前进感。
- `init` 是随时间变化的三维起点，z 分量随时间线性推进。
- 外层循环 100 次沿 `s` 累积采样点：`p = init + s * vec3(uv, 0.05)`，再对 `p.z` 取 `fract()` 形成循环深度。
- 内层循环 10 次执行 `p = abs(p * 2.04) / dot(p, p) - .9`，这是画面复杂星云/隧道纹理的混沌 folding 来源。
- 每一步用 `pow(dot(p,p), .7)` 累计亮度 `v`，再按深度 `s` 混合颜色，最后 `tanh(col)` 做压缩。

可学习点：

- 适合学习超短代码的高速星际隧道：没有 raymarch SDF，也没有真实星点列表，而是 folding 迭代生成密度。
- 外层“深度采样”与内层“混沌折叠”分工清晰，可作为 compact shader 结构模板。
- 如果要做音乐版，可以后续把 `time` 或颜色增益接到音频 FFT；原始源码本身并未这样做。

### 质量审计记录

审计结论：这是超短代码 warp/starfield 折叠体积案例，源码没有明确统一许可证。它应放在 natural.space-planet-nebula / compact folding starfield 节点，而不是音频响应或真实星点模拟。

教学拆解应突出双循环结构：外层约 100 步沿视线和时间推进深度采样点，`fract(p.z)` 让空间循环；内层约 10 次执行 `p = abs(p * 2.04) / dot(p,p) - .9`，用混沌 folding 生成星云/隧道密度；每个深度样本再用 `pow(dot(p,p), .7)` 累积亮度并按深度调色，最后 `tanh` 压缩高亮。metadata 中的 musicstream 没有被源码采样，画面完全由时间和 folding 驱动。

质量边界：它不是 SDF、没有真实星体列表，也不含原生音频可视化；如果要做音乐版，需要另行把 FFT 或音量接到时间/增益/颜色。手册中应把它作为“外层深度采样 + 内层折叠密度”的 compact shader 模板。


### 历史教学记录

#### 当前代码阅读

代码结构初判为 single image pass，复杂度为 medium。

主要技术归类为：fractal-iteration: fractal iteration / folding。

- GLSL 行数：29
- GLSL 字节数：999
- 主要函数名：`mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/jeanmicheljarre/zero-gravity-album-version-preview | - |

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、音频、鼠标、键盘与交互控制。难度 2，定位：案例样本。

学习说明：

Warp Speed 2 是一个单 pass 短代码 warp/starfield shader。它沿视线做约百步深度采样，在每个采样点用 `abs(p * 2.04) / dot(p,p) - .9` 一类混沌 folding 生成密度，再累积亮度和颜色形成高速星云隧道。metadata 中的 musicstream 没有被源码采样，画面主线是时间驱动的 folding 体积感。

学习要点：
- 外层深度采样与内层混沌 folding 分工清晰，是短代码星云隧道的核心结构。
- `fract(p.z)` 让深度循环，能制造持续向前飞行的 warp speed 观感。
- `abs(p * scale) / dot(p,p) - bias` 这类 folding 可在没有星点列表和 SDF 的情况下生成体积密度。
- metadata 中的 musicstream 没有被源码采样；要做音乐版需要另行把 FFT 接入时间、增益或颜色。

练习方向：
- 第一阶段只写外层深度采样。沿 `vec3(uv, depthStep)` 从近到远累积 100 个点，先显示 `fract(p.z)` 产生的循环深度条纹。目标是确认无限前进感来自深度取小数和时间推进，而不是来自真实星体移动。
- 第二阶段加入内层 folding。实现 `p = abs(p * scale) / dot(p,p) - bias`，分别测试 3、6、10 次迭代，显示每次迭代后的 `dot(p,p)` 或密度值。记录迭代数如何改变星云细节、隧道速度感和计算成本。
- 第三阶段拆累积与曝光。把亮度累积、按深度调色、`pow(dot(p,p), .7)` 和 `tanh(col)` 压缩分开输出，观察高密度短代码如何避免整体过曝。这个练习能帮助理解“亮”不等于简单加法无上限。
- 第四阶段做参数敏感性表。调整 folding `scale`、`bias`、外层采样数、深度步长、time speed 和 uv 缩放，分别记录哪些影响结构，哪些只影响曝光、速度或画幅。把参数分成“形态参数”和“表现参数”。
- 第五阶段接入可选音频响应。用模拟音量曲线或 FFT 值驱动速度、亮度增益或颜色偏移，明确这是新增能力，不是原源码已有 musicstream 采样。测试音量响应过强时隧道结构是否失去连续性。
- 第六阶段和真实 starfield 对照。做一个列表星点/粒子式星空版本，比较它和 folding 密度隧道在空间稳定性、星体可控性、抽象速度感和 code size 上的差异。最终把本例归为 compact folding tunnel，而不是真实天文场景。
- 增加 dual-loop structure viewer。外层 100 深度采样、`fract(p.z)` 循环、内层 10 次 folding、每步 density 和最终累积颜色分层显示。
- 做 folding iteration inspector。每次 `abs(p*scale)/dot(p,p)-bias` 后的位置、`dot(p,p)`、密度贡献和结构复杂度逐步输出。
- 建曝光/压缩面板。亮度累积、深度调色、`pow(dot(p,p), .7)`、`tanh(col)`、gamma 和过曝风险并排比较。
- 做 musicstream 事实卡。metadata musicstream、源码未采样 iChannel、可选新增 FFT 驱动速度/亮度/颜色三版对照，避免误归音频响应。
- 前端展示建议：提供 folding-tunnel stepper、depth-sample scrubber、parameter sensitivity table、exposure/tanh graph、starfield-vs-folding compare 和“compact folding tunnel 非真实星点/非原生音频响应”提示。
