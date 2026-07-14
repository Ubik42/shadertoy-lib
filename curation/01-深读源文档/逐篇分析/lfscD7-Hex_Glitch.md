# Hex Glitch

```yaml
id: lfscD7
name: Hex Glitch
author: igneus
source_url: https://www.shadertoy.com/view/lfscD7
local_folder: assets/love-top-1000/000573-lfscD7-Hex_Glitch
render_sample: artifacts/render-samples/lfscD7-Hex_Glitch.png
deep_status: reviewed_visual_and_code_hex_glitch_bloom_pipeline_quality
```

## 简介

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

## 视觉理解

本地截图可信。画面是灰色背景中的半透明六边形/球状扰动，边缘有 RGB 分离和彩色偏移，像视频信号损坏或折射故障效果。它不是简单贴图偏移，而是较复杂的六边形坐标变换和 bloom 管线。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
引用 公共逻辑::当前帧空间门控故障与通道破坏
函数 f缓冲区A(像素坐标):
    [1] 干扰坐标, 强位移 = f帧哈希静电与横纵带位移(像素坐标, 帧号)
    抖动阈值 = f有序抖动(像素坐标 / f块哈希除数())
    颜色 = 0
    遍历 5x5 子像素: 颜色 += f单样本六边图案(干扰坐标 + 子像素偏移, 样本序号, 强位移)
    颜色 = f覆盖混合(颜色 / 25, 固定蓝灰色, 混合量)
    如果 强位移: 颜色 = f五级逐通道量化(颜色, 抖动阈值)
    返回 (f色相校正(颜色), 1)
函数 f单样本六边图案(屏幕坐标, 样本序号, 强位移):
    随机量 = f读取随机纹理整数像素(); 样本时间 = f时间加低差异快门偏移(样本序号, 强位移)
    [2] (相位, 形变, 混合量) = f划分百分之八十五稳定段和百分之十五踢落段(样本时间, 屏幕坐标.y)
    视图坐标 = f屏幕转中心视图(屏幕坐标)
    视图坐标 /= 1 + 0.05 * f长度(视图坐标) * 随机量.z
    视图坐标 = f二维旋转缩放(视图坐标, 混合量)
    反转位 = 0
    [3] 最多遍历 2 层六边状态:
        (重心坐标, 格编号) = f六边离散(视图坐标)
        如果 非强位移 且 格编号不为零: 停止
        细分数 = 1 + f整数(f指数(-100 * (2*相位-1)^2) * 100)
        (细重心, 细格编号) = f六边离散(f细分旋转坐标(视图坐标, 细分数, 相位))
        如果 f格哈希(相位段, 细分数, 细格编号) 为偶数: f按边界或条纹翻转(反转位); 首层时停止
        否则 f按波纹阈值翻转(反转位, 7 个方向, 每方向 5 个波纹)
        视图坐标 = f旋转平移缩放到下一层(视图坐标, 形变)
    返回 f按反转位与光谱色着色(混合量, 随机量.x)
函数 f五级逐通道量化(颜色, 抖动阈值):
    [4] 返回 f向下取整(颜色 * 5 + f逐通道进位(颜色, 抖动阈值)) / 5
函数 f缓冲区B(像素坐标):
    [5] 返回 f当前帧邻域Bloom(缓冲区A, 像素坐标, 横向高斯核, 阈值0.2, 仅输出扩散色)
函数 f图像输出(像素坐标):
    纵向光晕 = f当前帧邻域Bloom(缓冲区B, 像素坐标, 纵向高斯核, 无二次阈值, 仅输出扩散色)
    主体 = f读取缓冲区A整数像素(像素坐标) * 0.6
    返回 (f暗角与幂调色(f饱和(纵向光晕 + 主体)), 1)
```

### 逻辑梳理

1. 逻辑依赖是当前帧 `Buffer A -> Buffer B -> Image`：A 的 `iChannel0` 是外部随机纹理，B 的 `iChannel0` 是 A，Image 的 `iChannel0` 是 B、`iChannel1` 是 A；没有任何 Pass 读取自身或上一帧。Common 只提供函数，RGBA 协议在三层均为 RGB 颜色、A=1。
2. Buffer A 先用分组帧哈希偶发移动扫描带或整段坐标，再对每像素执行固定 5x5 子像素/快门时间样本；外部随机纹理只为每个 `Render` 提供随机四元组。
3. 每个样本把像素转成以画高归一化的中心视图空间，做径向色差缩放和二维旋转；时间被离散为交替区间，并在 85% 稳定段与 15% 踢落段之间切换形变和颜色混合。
4. 六边函数把连续坐标变成三分量重心局部坐标与整数格 ID；最多两层细分用格哈希、边界、条纹和 7x5 波纹阈值翻转一个二值状态，没有持久化格状态。
5. 25 个样本平均后叠 Overlay、可选五级量化和 HSV 色相校正，写入 Buffer A；强位移只由本帧哈希决定，下一帧重新计算。
6. Buffer B 只在 `x<width/3`、`0<y<height/3` 的紧凑区域横向读取 Buffer A，首行和其余区域返回黑；它先逐通道减 `0.2` 提取亮部，再做归一化高斯卷积。Image 纵向线性采样这块紧凑结果并放大回全屏。
7. Image 把光晕与 Buffer A 当前像素的 `0.6` 倍相加，经过饱和、`pow(0.8)`、灰阶范围映射和暗角，得到可见的高亮六边体与彩色故障带。

### 关键算法

**1. 故障“状态”是当前帧门控，不是反馈状态。** 本例接入[当前帧空间门控故障与通道破坏](../公共逻辑/当前帧空间门控故障与通道破坏.md)，空间单元由横纵带和后续六边格共同提供。`Interfere()` 用 `iFrame` 的分组哈希决定静电、竖向位移或横向带位移；PAL 式扫描线随机也只修改本次 `xy.x`。`isDisplaced` 决定快门增益从 10 提到 100，并开启后续五级量化。`tint` 在部分分支被赋值却从未读取，是死载荷；Buffer A 不读任何 buffer，格 ID 也不存入 RGBA，因而没有上一帧六边状态。

**2. 相位分段把连续时间变成可设计的动画区间。** 每个 AA 样本的 `xi.y` 作为快门时间偏移，`phase<0.85` 时按屏幕 y 延迟波前并计算 `morph`，后 15% 用 `KickDrop()` 生成突变 `blend`。`interval=(int(time)&1)<<1` 只产生 0 或 2，使相邻周期交替颜色/方向；格哈希又使用 `uint(phase*6.)`，把相位分成最多 6 个离散种子段。所谓动态状态由当前时间函数重算，暂停时间即可完全冻结。

**3. 六边离散、早停和真实计算量。** `Cartesian2DToHexagonalTiling()` 先把平面裁进 `2*(1.5,sqrt(3)/2)` 周期，再转三分量重心坐标，并通过四个越界分支修正整数 `ij`；语义可对照[六边形网格语义坐标](../公共逻辑/六边形网格语义坐标.md)，但本例不是公共文档的双中心最近法，格 ID 不可直接互换。每个 `Render()` 先做 1 次粗六边映射，再在最多 2 轮中各做 1 次粗判断和至多 1 次细分映射，因此是 2..5 次；25 个样本合计 50..125 次。非强位移且粗格非零会立即停止，首轮偶哈希也会停止；完全进入两轮时每样本计算 `2*7*5=70` 个波纹距离项，全像素最多 1750 项。`sigmaWeight` 可能因正负对数权重接近零而除零，源码没有保护。

**4. 量化只是强位移分支的颜色破坏。** `jpegDamage` 来自 4x4 有序抖动，RGB 先乘 5，按各通道小数是否超过阈值加 1，再 `floor()/5`。它没有 JPEG 的 DCT、量化表或块变换；参数传入 `Render()` 后并未使用，影响只发生在 25 样本平均之后。计算 `xyDither` 时除数是 `HashOf(...) & 127u`，可能为 0，构成整数除零风险。Buffer A 每像素固定 25 次 `Rand(iChannel0)`/`texelFetch`、25 次光谱重建和 175 次 `CIEXYZGauss()`；`rngSeed` 在 Buffer A 中没有调用 `PCGInitialise()`，因此 `PCGAdvance()` 的初值依赖实现对未初始化全局量的处理。

**5. 两个当前帧线核组成亮部 Bloom。** 本例接入[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)：半径 `R=int(0.5+min(width,height)*0.02/3)`。Buffer B 的有效像素各用 `2R+1` 次 `texelFetch` 横向读取 A，减 `0.2` 后归一化；Image 每像素用 `2R+1` 次线性 `texture` 纵向读取 B，再用 1 次 `texelFetch` 读取 A。1080p 时 `R=7`，分别是 15 与 16 次 buffer 读取。A 的外部纹理声明 mipmap/repeat，但 `texelFetch(...,LOD0)` 绕过过滤、wrap 和 mip；B 横卷积也用 `texelFetch`，负坐标和右边界越界不受声明的 clamp 保护。Image 对 B 才实际使用 linear+clamp。Buffer B 开头的 `rgba *= 0.` 会读取未初始化的 out 参数；当前 `kApplyBloom=true` 随后完整覆盖 RGBA，若关闭该宏则输出未定义。`InverseSternograph()`、`len`、`spectrumBlend`、`kBloomTint`、`kDebugBloom` 均未参与结果；画面没有执行逆立体投影。

### 难点效果怎样形成

主体的空间结构来自六边重心坐标和格 ID，而非纹理贴图：相位控制细分数在 1..101 之间尖峰变化，格哈希决定边界/条纹翻转，两轮 7 向波纹再打破纯网格。时间抖动的 25 次采样把不同相位平均成运动拖影，帧哈希坐标位移与五级量化制造电子故障，光谱色和 HSV 校正提供彩边，最后的两级亮部卷积才扩散高亮轮廓。逆立体投影函数虽然存在于 Common，但完全没有调用，不能把球状观感归因于它。

删掉 Buffer B 并令 Image 的 `rgb` 只取 `0.6*BufferA` 后，六边形、相位突变、彩色横带、量化和运动拖影都仍在，但白色外扩光和柔亮边缘消失，主体会更硬、更像图案。把六边离散替换成普通方格时，故障门控、量化和 Bloom 仍可工作，但三向重心条纹、六边轮廓和 60 度方向组织会消失。它与 MPEG 案例同样能产生数字故障感，却不是同一算法：本例先程序生成六边主体再破坏颜色，MPEG 案例只错采现有视频。

## 其他信息

### 可复用技巧

- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

### 局限

- Common 体量大，复用前最好拆分成坐标、随机、后期三个模块。
- 视觉语义抽象，难以直接指定具体物体。
- 自动截图只记录某个动画瞬间，不代表完整 morph 周期。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：2D 形状函数、mask 与抗锯齿、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个复杂的六边形故障/干扰 shader。它用六边形 tiling、相位 morph、ripple、反立体投影和随机干扰把输入纹理扭成发光的 glitch 形体，再通过 separable bloom 和 vignette 完成后期。适合学习高级屏幕空间坐标变形、hex tiling、视频故障和 shader 内 bloom 管线。

学习要点：
- 把 hex 坐标转换和干扰后期拆到 Common，后续效果可复用。
- RGB tint、静电、水平/垂直位移组合，比单一位移更像真实 glitch。
- bloom 可以在 shader 多 buffer 中手写 down/up 采样。
- phase/morph 参数让抽象形体有阶段性动画，而非随机噪声跳动。

练习方向：
- 先抽出 Common 里的 hex 坐标转换，单独画出六边形 cell id、局部坐标和边界距离，确认抽象图案的空间基础。hex tiling 是主体几何语言，glitch 和 bloom 只是后续包装。
- 将 glitch 后期拆成 RGB tint、静电噪声、水平位移、垂直位移四个开关，逐层观察哪一层负责“电子故障”质感。真实感来自多种小故障叠加，而不是单一随机偏移；分层开关能帮助复用。
- 跟踪 phase/morph 参数，让同一个 hex 图案从稳定、变形到破碎分阶段演进，而不是只做随机闪烁。phase 让抽象体有动画段落，morph 让结构变化可控，二者比纯噪声跳动更有设计感。
- 手写一个简化 bloom down/up 采样链，比较只提亮中心图案与让故障边缘扩散的观感差异。bloom 放在 glitch 之后会让 RGB 边缘和破碎高光一起扩散，形成更强的电子屏幕感。
- 把 hex 图案替换成圆形或方格底图，判断哪些 glitch 模块可复用，哪些效果强依赖六边形结构。RGB 偏移、静电、bloom 较可复用，hex 局部坐标、边界距离和 morph 则强依赖六边形。
- 复用前把 Common 拆成坐标、随机、后期三个模块；单帧截图只代表动画周期中的一个 morph 状态。这个条目适合高级屏幕空间坐标变形和 glitch 管线学习，不应按静态图归类。
- 增加 Common 模块拆分表。把 hex tiling、随机/PCG、颜色空间、blend mode、Interfere、separable blur 分成独立知识卡，标出每个模块的输入输出和可复用程度。
- 做 hex 坐标探针。鼠标指向画面时显示 cell id、barycentric/local 坐标、边界距离、morph phase 和当前变形量，帮助学习者把抽象发光体拆回六边形局部空间。
- 做 morph 时间轴。冻结 phase 在 0、0.25、0.5、0.75、1.0，分别输出稳定网格、球化、ripple、破碎和恢复状态，说明故障动画是阶段设计而不是随机噪声。
- 做 Interfere 图层矩阵。单独开启静电、块状 jitter、水平位移、垂直位移、RGB tint、jpegDamage、量化和 dither，记录每层对“视频故障感”的贡献。
- 前端学习页建议提供 Buffer A 主体、Buffer B bloom atlas/blur、Image 合成和 Common 模块索引，体现它是完整后期管线而不是单个 hex 图案。

### 学习拆解与前端展示补充

- 学习入口应写成“hex 坐标主体 + glitch 图层 + bloom 管线”。这篇不是单个六边形图案，也不是单纯 RGB 错位，而是用结构化的 hex 变形主体承载一整套视频故障和发光后期。
- 前端应把 Common 拆成知识卡：hex tiling、随机/PCG、颜色空间、blend mode、Interfere、separable blur。每张卡显示输入、输出和可复用程度，避免学习者被大 Common 文件淹没。
- 主体调试图建议包括 hex cell id、局部坐标、边界距离、phase/morph、ripple/zoom、stereographic 变形和 Buffer A 最终主体。对抽象 shader 来说，局部坐标探针比最终图更能解释画面为什么这样变形。
- 后期调试图建议包括静电、块状 jitter、水平位移、垂直位移、RGB tint、jpegDamage、量化/dither、bloom downsample、bloom upsample 和 final。每层单独开关后，glitch 由小错误叠加而来的逻辑会清楚很多。
- 前端展示建议：详情页提供“模块矩阵”视图，横轴为 hex 主体阶段，纵轴为故障/后期层；点击格子时同步显示对应中间图和源码片段，帮助用户从抽象画面反推坐标和 pass 结构。

### 二次复查记录

这篇适合放在“屏幕空间坐标变形 + 后期 bloom”的章节。它不是把画面简单做 RGB 偏移，而是先构造一个会变形的六边形几何/折射主体，再叠加信号干扰和 bloom。教学上要把它拆成三层：Common 提供坐标、随机、颜色和 blur 工具；Buffer A 生成 glitch 主画面；Buffer B/Image 完成亮部扩散和合成。

Buffer A 的 `Render()` 是核心。它先把屏幕坐标转到 view 空间，再通过 `Cartesian2DToHexagonalTiling()` 得到 hex 单元的 barycentric 坐标和格子 ID。`phase`、`morph`、`KickDrop`、ripple、zoom 和 stereographic-like 变形决定当前动画阶段：有时像一个半透明球体，有时被压扁成六边形网格，有时突然细分成更多 hex cell。这样 glitch 的形体不是随机跳动，而是有阶段性和结构感。

`Interfere()` 负责把它变成“视频故障”。它会修改采样坐标、返回是否出现强位移，并改变 tint；后面还有 per-block hash、jpegDamage、颜色量化、AA/dither 等处理。真正像故障的地方来自多种小错误叠加：水平/垂直位移、色彩 tint、随机块状抖动、局部量化和动态 motion blur，而不是单一噪声。

后期链路也值得单独讲。Buffer B 对 Buffer A 做 `SeparableBlurDown()`，Image 再用 `SeparableBlurUp()` 把 bloom 扩回全分辨率，并叠回主画面加 vignette。这个 shader 很适合教学“抽象效果也需要工程化 pass 分层”：如果只保留 hex tiling，画面会像图案；如果只保留干扰，会像坏信号；两者加 bloom 才形成发光故障体。

### 质量审计记录

本轮复核把它稳定归入“屏幕空间坐标变形 / glitch 后期管线”。本地样张显示半透明六边形主体、RGB 边缘偏移和灰色背景；源码结构是 Common + Buffer A + Buffer B + Image，说明它不是单 pass 贴图偏移，而是完整的效果管线。

主要学习价值在分层工程组织：Common 提供 hex tiling、随机、颜色空间和 blur 工具；Buffer A 用 `Cartesian2DToHexagonalTiling()`、phase/morph、ripple、interference 生成主体；Buffer B 和 Image 完成 separable bloom、合成和 vignette。它适合放在高级 2D 后期章节，作为“抽象几何主体 + 视频故障 + bloom”的案例。

本地源码未见明确开源许可文本；知识库中按学习分析归档，不把它标为可直接复用代码。复用时更适合抽取概念层次：hex 坐标变换、干扰分层、buffer bloom 管线，而不是整体搬运。
