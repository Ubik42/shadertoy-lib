# 3D Audio Visualizer

```yaml
id: dtl3Dr
name: 3D Audio Visualizer
author: kishimisu
source_url: https://www.shadertoy.com/view/dtl3Dr
local_folder: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer
thumbnail: assets/love-top-1000/000125-dtl3Dr-3D_Audio_Visualizer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。`getLevel`、`logisticAmp`、`getPitch` 和 `getVol` 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音频支持和 FFT 到空间布局映射的回归样本。

## 视觉理解

这是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader，音乐频谱会映射到重复 3D box grid 的亮度、颜色和深度分布。学习上应归入“音频特征提取 / FFT 驱动三维灯阵 / neon grid”，而不是普通火焰、UI 或后处理案例。

原始标签包括：raymarching, sound, interactive, music, pixel, light, bloom, visual, live, neon。

原始描述线索：Continuation of my attemps to extract audio features from a song

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::音频纹理的频谱与波形双行采样
引用 公共逻辑::音频频段到视觉参数的稳定映射
引用 公共逻辑::距离步进中的程序载荷沿程累积

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒
    音频通道 0 时间：标量，单位=秒；仅用于判断外部流是否已开始
    音频纹理 iChannel0：外部未发布的 musicstream，源码用 texelFetch 读取 512 宽 FFT 第 0 行 R 通道

输出
    最终颜色：RGBA，30 步发光直接累加，Alpha=1

核心数据
    全谱音量：标量，8 个稀疏 FFT bin 的算术平均，没有平滑
    射线方向：单位方向，观察空间，从原点朝 +z
    射线距离：标量，观察空间距离；每步加距离估计，但允许因负步长后退
    单元编号：三维标识，绝对值空间中的整数格编号
    步长：带符号的近似距离，重复盒与容器薄壳交集的 max 结果
    累计颜色：线性 RGB，沿固定 30 步直接加色，无透射率

顶层流程
    屏幕坐标 = (2 * 当前像素 - 屏幕尺寸) / 屏幕高度
    射线方向 = normalize((屏幕坐标, 1))
    [1] 全谱音量 = f平均八点FFT(音频纹理)
    [2] 频带映射规则 = 指数地址映射后，用前 10 秒变化阈值的 Logistic 压缩 FFT
    有声标记 = 音频通道时间 > 0 ? 1 : 0
    累计颜色 = (0, 0, 0)；射线距离 = 0

    [3] 对 步号 从 0 到 29:
        空间点 = 射线距离 * 射线方向
        单元编号 = floor(abs(空间点))
        单元内坐标 = fract(空间点) - 0.5
        重复盒距离 = f计算盒有符号距离(单元内坐标, 半尺寸=(0.3, 0.3, 0.3))
        容器壳距离 = abs(f计算盒有符号距离(空间点, 半尺寸=(7.5, 6.5, 16.5))) - 0.2 * 全谱音量
        步长 = max(重复盒距离, 容器壳距离)
        频率参数 = smoothstep(16, 0, 单元编号.z) * 3 * 有声标记 + f计算三维格点哈希(单元编号) * 1.5
        频带亮度 = f映射格点到FFT亮度(频率参数, octave=1, 当前时间, 音频纹理)
        单元颜色 = (0.8, 0.6, 1) * (cos(单元编号 * 0.4 + (0, 1, 2) + 当前时间) + 2)
        [4] 累计颜色 += 单元颜色 * f计算距离发光核(步长, 衰减=10 - 全谱音量) * 频带亮度
        射线距离 += 步长
    停止条件 = 严格完成 30 步；没有命中 epsilon、最远距离或透射率阈值
    最终颜色 = (累计颜色, 1)

函数 f平均八点FFT(音频纹理：采样器<512 宽 FFT 第 0 行>) -> 标量<瞬时全谱音量>:
    累计 = 0
    对 索引 从 0 到 7:
        FFT_bin = int((索引 / 8) * 512)
        累计 += texelFetch(音频纹理, (FFT_bin, 0), mip=0).r
    返回 累计 / 8

函数 f映射格点到FFT亮度(
    频率参数：标量,
    octave：标量,
    当前时间：秒,
    音频纹理：采样器<512 宽 FFT 第 0 行>
) -> 标量<范围约 0..1>:
    归一化地址 = 261 * 2^(频率参数 + octave) / 12000
    FFT_bin = int(归一化地址 * 512)
    FFT值 = texelFetch(音频纹理, (FFT_bin, 0), mip=0).r
    Logistic中心 = mix(0.8, 1.0, smoothstep(0, 10, 当前时间))
    返回 f归一化Logistic振幅(FFT值, 斜率=20, 中心=Logistic中心)
```

### 逻辑梳理

一句话心智模型：把视线固定采样 30 次，每次用当前盒格的深度选择一个 FFT 频带，再把距离表面越近越亮的霓虹光直接累加。

1. **读取八点全谱音量。** 单一 Image Pass 从外部未发布的 `musicstream` 以 `texelFetch` 读取 FFT 第 0 行的 bin 0、64、128 到 448，产出 8 点算术平均音量；没有 waveform、Sound Pass、时间平滑或固定 BPM 时钟，缺失流时核心输入不可恢复。
2. **建立固定观察射线。** 当前像素按屏幕高度中心化后与 z=1 组合并归一化，产出从原点朝 +z 的观察方向；后续只推进标量射线距离，不移动相机或读取历史状态。
3. **构造盒格与容器薄壳。** 当前射线点同时查询整数重复小盒和大盒边界薄壳，两者取 `max` 产出交集近似步长；全谱音量只轻微改变壳厚与发光衰减。两项都为负时步长可为负，射线会后退，因此这不是保证单调收敛的 SDF march。
4. **让空间格选择频带。** 绝对值空间的 z 格编号提供由远到近的频率梯度，格点哈希再打散相邻单元，产出每格频率参数；通道时间未开始时 `hasSound=0` 只移除深度梯度，仍保留哈希选频。
5. **压缩对应 FFT 峰值。** 每格频率参数经指数公式映射到 512-bin 地址，读取值再经过前 10 秒将中心从 0.8 提到 1.0 的 Logistic，产出频带亮度；每像素 30 次此读取，加上 8 点音量共 38 次 FFT 获取。全零 FFT 仍令亮度为零，所以注释所称的预览保护并不能避免黑屏。
6. **固定预算推进并积光。** 每一步将单元动画色、距离发光核与频带亮度相乘后加入 RGB，再用同一个近似步长更新射线距离；循环严格执行 30 次，没有命中、远裁剪或透射率停止条件，步数直接决定深度覆盖和成本。
7. **直接输出霓虹积分。** 30 步累计颜色以 Alpha=1 输出，表面附近的倒数型发光核形成盒灯阵与柔光。没有独立 Bloom、gamma 或 tone mapping，亮度完全来自沿程直接加色。

### 关键算法

**1. 稀疏八点全谱音量。** `[1]` 对应 `getVol(8.)`，输入布局复用[音频纹理的频谱与波形双行采样](../公共逻辑/音频纹理的频谱与波形双行采样.md)的离散 FFT 契约。循环实际读取 8 个 FFT texel，归一化横坐标为 `i/8`，宏再乘 512，因此 bin 是 `0,64,128,...,448`。它不是连续频带积分，也没有平滑、峰值保持或对数频率加权，瞬时 FFT 抖动会直接进入 `vol`。FFT 静音基线为 0 时，`vol=0`；没有 waveform 的 0.5 基线问题。

**2. 指数 bin 映射与 Logistic 压缩。** `[2]` 对应 `getPitch`、`logisticAmp`，属于[音频频段到视觉参数的稳定映射](../公共逻辑/音频频段到视觉参数的稳定映射.md)中的动态范围压缩变体。最终归一化地址为

```text
x = 261 * 2^(freq + octave) / 12000
bin = int(512*x)
```

本例 `octave=1`，而 `freq` 约在 0 到 4.5 之间，通常覆盖从约 bin 22 到接近 bin 504。`logisticAmp` 把 FFT `[0,1]` 映回 `[0,1]`，斜率固定 20，中心 `c` 在前 10 秒从 0.8 提高到 1.0，后期只让接近峰值的频带明显发光。每像素每帧调用 30 次 `getPitch`，加上音量的 8 次读取，总计 38 次 FFT `texelFetch`。

**3. 固定 30 步的距离场加色。** `[3]` 复用[距离步进中的程序载荷沿程累积](../公共逻辑/距离步进中的程序载荷沿程累积.md)，不是标准“命中即停止”的 raymarch。`dst=max(boxRep,abs(boxCtn)-0.2*vol)` 表示重复盒与大盒薄壳的交集距离估计，循环无 epsilon、最大距离或透射率条件，严格执行 30 次。若两个距离都为负，`dst` 也可能为负，射线距离会后退；源码依靠场景参数与固定预算得到风格化采样，而非保证单调收敛。把循环减到 10 次仍能看到近处格光，但深度覆盖和累积亮度都会显著下降。

**4. 每格频带控制的发光积分。** `[4]` 对应 `freq`、`light` 和颜色累加。`smoothstep(16,0,id.z)*3` 让 z 深度提供大尺度频率梯度，`hash13(id)*1.5` 打散相邻格；`hasSound=0` 只移除深度梯度，仍保留哈希频率。`light=1/(1+|dst*(10-vol)|^1.3)` 在表面附近最亮，`getPitch` 再控制该格是否点亮。零 FFT 时 `logisticAmp(0)=0`，所以即便注释说 `hasSound` 用于避免黑色预览，真正全零的音频纹理仍会输出黑色；`hasSound` 只改变选哪个 bin。

### 难点效果怎样形成

**三维感来自频带分区而非几何变形。** 大多数音乐响应发生在颜色乘法：不同深度和哈希单元读取不同 FFT bin，于是亮点像沿空间传播。`vol` 对壳厚只乘 0.2，对衰减参数只从 10 略减，属于次级几何/光核调制。把 `getPitch` 固定为 1 后，盒阵列、深度和颜色相位仍完整，但画面不再随频带闪烁。

**霓虹光晕是距离核的单 pass 累加。** 每一步不要求真正命中，只要 `dst` 接近零就加亮，30 次加色把多个近表面样本叠成柔光。删除 `light(dst,...)` 而只在 `abs(dst)<epsilon` 时着色，会保留盒子轮廓，却失去厚实的发光体积感。

**外部流可用性决定作品是否成立。** `shader.json` 中 musicstream 输入标记为 `published: 0`，本地目录也没有音频资源；这不改变源码属于真实 FFT 驱动案例，但离线回放若没有替代 FFT，38 次读取都会得到静音值，主画面将趋黑。
## 其他信息

### 可复用技巧

- 用 `texelFetch` 或稳定坐标读取 FFT bin，避免频段采样在分辨率变化时漂移。
- `logisticAmp()` 这类压缩函数适合把大动态范围音量映射到灯光亮度，避免低频爆亮。
- 将频率、octave、深度和格子 id 绑定，可以让 3D 灯阵有明确的空间频谱结构。
- 用 `hasSound` 检测音频通道可用性，有助于本地查看器在缺 musicstream 时走 fallback。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

3D Audio Visualizer 是一个真正依赖 musicstream FFT 的 3D 音频可视化 shader。 `getLevel`、`logisticAmp`、`getPitch` 和 `getVol` 从频谱中提取音量、频段和音高响应，再把这些特征映射到重复 3D box grid 的亮度、颜色和深度分布。没有音频纹理时核心效果会退化，因此它适合作为本地音频支持和 FFT 到空间布局映射的回归样本。

学习要点：
- `getLevel` 从 musicstream FFT texture 读取频谱 bin，是画面成立的核心输入。
- `logisticAmp` 可把大动态范围音量压缩成可控灯光强度，避免低频直接爆亮。
- `getPitch/getVol` 把频率区间聚合成音高、八度和整体音量，用于驱动 3D box grid。
- 将频率与深度、格子 id 绑定，能把音频特征映射成有空间结构的霓虹灯阵。

练习方向：
- 第一阶段先验证音频输入链路。读取 musicstream FFT texture 的低频、中频、高频几个固定 bin，画成 2D debug bars，同时显示 `iChannelTime[0]`、bin index、采样坐标和 `hasSound` 状态。这个样本应作为本地音频支持的基础回归。
- 第二阶段理解 FFT 动态范围。对同一组 bin 分别做线性映射、sqrt 映射、log 映射和 `logisticAmp` 压缩，保存同一段音乐下的对比视频。重点观察低频爆亮、弱音不可见、强拍过饱和和静音噪声底的问题。
- 第三阶段提取音乐特征。实现 `getVol` 的整体音量、`getPitch` 的 octave 聚合、低中高频能量和瞬时峰值保持，分别画成 2D 仪表。学习者应先知道 shader 里可用的音乐量是什么，再把它们映射到 3D 场景。
- 第四阶段搭建重复 3D box grid。先用固定亮度显示空间结构，再把每个格子的深度、hash id、octave 分组或径向距离映射到不同频段。目标是验证“音频特征 -> 空间位置”的可读性，而不是单纯让所有盒子跟着节拍闪。
- 第五阶段比较映射策略。把 octave 聚合结果分别映射到颜色、亮度、box 尺寸、z 方向偏移、emissive bloom 和雾强度，记录哪种映射最容易被观众读出节奏、音高或低频冲击。不同音乐类型应分别测试。
- 第六阶段处理时间平滑。加入 attack/release、峰值保持和短时平均，比较无平滑、过度平滑和合适平滑下的运动质感。音频可视化的关键不是“实时采样”，而是把音乐变化变成视觉上可读的节奏。
- 第七阶段测试无音频 fallback。模拟无权限、未加载、静音、暂停和浏览器限制，验证画面是否降级为可理解的空间结构，并在前端标记 live FFT、fallback 或静音状态。这个练习直接服务当前工程的音频通道质量。
- 第八阶段形成可迁移模板。把音频输入、特征提取、动态范围压缩、空间映射、时间平滑和无音频 fallback 分成六个模块；未来可迁移到粒子喷发、隧道、体积光、UI 仪表和音乐交互装置。

### 学习拆解与前端展示补充

- 增加 FFT-input monitor。显示 `iChannelTime[0]`、hasSound、低/中/高频 bin、FFT texture row、采样坐标和 musicstream 加载状态。
- 做 feature-extraction panel。拆出 `getLevel`、`getVol`、`getPitch`、octave 聚合、瞬时峰值、平滑前后值和 `logisticAmp` 压缩曲线。
- 建 3D-grid mapping debugger。显示重复 box grid 的 cell id、depth、hash frequency assignment、对应 FFT bin、亮度、颜色和 bloom 贡献。
- 做 audio-fallback lab。对比 live musicstream、静音、未授权/未加载、冻结音频、synthetic spectrum 和 fallback 空间结构，作为本地音频支持回归。
- 前端展示建议：提供 live FFT bars、frequency-to-depth mapping overlay、logistic compression curve、box-grid cell inspector、audio status badge、fallback switch、musicstream source link 和“真音频驱动 3D 霓虹灯阵非普通随机闪烁”提示。

### 二次复查记录

复查日期：2026-07-03

这是一个真正的 3D 音频可视化 shader。音乐输入不是背景元数据，而是直接控制发光盒阵列的亮度、颜色和空间频段映射。当前本地如果没有可用 musicstream，会影响核心效果判断。

源码关键路径：

- `getLevel(x)` 从 `iChannel0` 的 FFT 纹理读取频谱 bin：`texelFetch(iChannel0, ivec2(int(x*512.),0),0).r`。
- `logisticAmp()` 对音量做压缩，避免频谱能量直接线性爆亮。
- `getPitch(freq, octave)` 把频率区间聚合成不同音高/八度响应。
- `getVol(samples)` 计算多个频谱采样点的平均音量，用于整体强度控制。
- 主渲染通过 raymarch 进入重复的 3D box grid，`sdBox` 负责盒子距离场。
- 每个格子的 `freq` 与深度、hash id 关联，形成“远处低频、近处高频”的灯光分布。
- `hasSound` 会依据 `iChannelTime[0]` 做保护；没有音频时画面仍可能有基础结构，但缺少真正节奏响应。

可学习点：

- 适合作为 Shadertoy 音频 FFT 接入模板：频谱读取、频段聚合、音量压缩、音高映射都比较集中。
- 三维空间不是随机闪烁，而是把频率和深度绑定，这一点适合学习“音频特征 -> 空间布局”的设计。
- 本地渲染器支持音频后，应优先用这条做回归测试。

### 质量审计记录

审计结论：这是真正依赖 musicstream FFT 的 3D 音频可视化案例，应放在 systems.audio-interaction / fft-driven 3d light grid 节点。机器初稿中的泛泛火焰/后处理分类应被覆盖；核心是音频频谱如何映射到重复 3D box grid 的亮度、颜色和深度分布。

教学拆解应围绕音频特征链：`getLevel(x)` 从 FFT texture 读取频谱 bin，`logisticAmp()` 压缩音量避免爆亮，`getPitch(freq,octave)` 聚合音高/八度响应，`getVol()` 计算整体音量。渲染侧用 `sdBox` 和重复空间形成 3D 盒阵列，每个格子的频率与深度、hash id 关联，形成远处低频、近处高频或分层灯光响应。`hasSound` 通过 `iChannelTime[0]` 判断音频是否可用。

质量边界：没有 musicstream 或 FFT 纹理时核心效果会退化，只能看到基础结构。手册中应把它作为本地音频支持回归样本，并明确音频特征到空间布局的映射。
