# smoke rings

```yaml
id: 4dVXDt
name: smoke rings
author: mahalis
source_url: https://www.shadertoy.com/view/4dVXDt
local_folder: assets/love-top-1000/000118-4dVXDt-smoke_rings
thumbnail: assets/love-top-1000/000118-4dVXDt-smoke_rings/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_smoke_ring_texture_noise
```

## 简介

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

## 视觉理解

画面是白底上的绿色/黑色烟环，边缘有手绘墨迹般的飘散细丝。它不是真实体积烟，而是 2D 环形 mask 叠加纹理噪声扰动后的静谧烟圈。

原始标签包括：procedural, 2d, ring, smoke, wisp。原始描述提到受 Anders Hoff / inconvergent 作品启发。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，但依赖一张噪声纹理。`waves()` 用两组 dot/sin/cos 生成周期扰动。`ringMultiplier()` 从 `iChannel0` 取两处噪声样本，把噪声通道映射到波形频率、相位和扭曲方向，再把当前坐标沿归一化扰动方向偏移，最后用 `smoothstep()` 和 `pow(abs(length(...) - radius), falloffPower)` 得到一个软环。

`mainImage()` 从屏幕中心构造等比 uv，白色作为初始背景。循环 `RING_COUNT=30` 次，每一层用不同 `ringsFraction` 调整扭曲强度、噪声相位和 tint，在乘法累积中把白底逐渐压出绿色、深色的烟环纹理。`baseXOffset` 随时间轻微摆动，使烟环缓慢呼吸。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png` | 0:4dfGRr |

### 教学拆解建议

- 增加多环位置参数，验证它能否作为程序墨迹/烟雾笔刷。
- 与真实流体/feedback smoke 条目区分：本条是 layered 2D mask。
- 在索引里标明外部资源为噪声 texture，不是模型或照片主体。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：云、雾、烟与体积积分、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：案例样本。

学习说明：

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

学习要点：
- 这篇是 2D layered mask，不是流体模拟：烟环来自 30 层被噪声扰动的 soft ring 叠加。
- `ringMultiplier()` 先从噪声纹理采样参数，再用这些参数驱动 `waves()` 的频率、相位和扰动方向。
- 环形本体由 `abs(length(distortedCoord)-radius)` 得到，再通过 `pow(..., falloffPower)` 和 `smoothstep` 做宽而软的边缘。
- `RING_COUNT` 多层轻微错位和不同 tint 通过乘法累积压暗白底，形成墨迹/烟雾厚度。
- 外层 `distortAmount` 更大，所以烟丝边缘更飘散；这比单层 noise mask 更像扩散介质。

练习方向：
- 第一阶段写单个 `abs(length(uv)-radius)` 环形 soft mask，对比不同 `falloffPower` 的边缘宽度。`falloffPower < 1` 会让边缘更宽、更像扩散介质；指数过高会变成干净 UI 圆环。
- 第二阶段用噪声纹理驱动波形频率、相位和偏移方向，而不是直接把噪声画出来。这个练习要把噪声当作参数源：它改变环的扭曲方式，而不是直接贴到颜色上。
- 第三阶段把 `waves()` 的输出单独可视化，观察切向扰动、径向扰动和时间相位对环边缘的影响。烟丝感来自边缘变形，不是整张噪声覆盖。
- 第四阶段将 `RING_COUNT` 从 1 增到 5、15、30，观察单环如何变成厚烟圈。每层只做轻微半径、相位、tint 和扭曲差异，最终厚度来自多层叠加。
- 第五阶段分别尝试加法、alpha blend 和乘法累积，比较白底烟雾/墨迹效果差异。乘法在白底上会逐渐压暗颜色，更像墨迹染开。
- 第六阶段让外层 `distortAmount` 比内层更大，观察烟丝边缘如何变得飘散。这样可以把稳定核心环和松散外沿分开控制，避免整团烟都一样乱。
- 第七阶段扩展成多位置烟雾笔刷：每个环有独立半径、颜色、噪声相位和轻微时间漂移，测试静态海报、慢速动效和转场遮罩三种用途。
- 第八阶段写边界说明：它是 2D layered mask 和噪声参数驱动烟圈，不是流体模拟、体积烟或反馈扩散；外部噪声纹理是关键输入。
- 增加 ring-mask layer viewer。显示单层 `abs(length(uv)-radius)` 环、`falloffPower` 软边、噪声扰动坐标、每层 tint 和 30 层乘法累积过程。
- 做噪声参数源面板。分别展示噪声采样位置、通道值、映射到 `waves()` 的频率/相位/扭曲方向，以及直接贴噪声与参数驱动的差异。
- 建叠加模式对照。比较乘法、alpha、加法、min/max、单层/多层和不同外层 `distortAmount`，说明墨迹厚度来自多层错位压暗白底。
- 做笔刷化练习。开放半径、层数、颜色、噪声相位、中心位置、时间漂移和外沿松散度，用同一结构生成烟圈、墨迹边、腐蚀遮罩和转场 wipe。
- 前端展示建议：提供 ring-layer stack、noise-parameter inspector、blend-mode compare、falloff curve graph、brush preset panel、texture dependency badge 和“2D layered mask 非流体/体积烟模拟”提示。

## 其他信息

### 可复用技巧

- 多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。
- 噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。
- 乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。
- `falloffPower < 1` 可以让环边缘更宽、更像扩散介质。

### 局限

- 没有 feedback 或速度场，烟圈不会真实扩散。
- 依赖外部噪声纹理；换纹理会明显改变边缘形态。
- 颜色和构图固定，默认只能生成单个居中的烟环。

### 二次复查记录

这条应放在“纹理驱动的 2D layered mask”章节。它的烟环不是体积流体，也没有 feedback 速度场；核心是 `ringMultiplier()` 根据当前坐标和噪声纹理生成一个被扰动的软环 mask，然后主函数循环 30 层，把这些轻微不同的环用乘法叠到白底上，得到绿色和黑色墨迹边缘。

噪声纹理在这里不是直接当颜色，而是作为参数源。`texture(iChannel0, sampleLocation1/2)` 得到两组噪声后，用不同通道控制 `waves()` 的频率、相位和扭曲方向；`distortAmount` 随层数增加，让外层烟丝更飘散。环本身由 `pow(abs(length(distortedCoord)-radius), falloffPower)` 和 `smoothstep` 控制，`falloffPower=0.3` 让边缘更宽、更像扩散介质。

教学时要把它和真实烟雾模拟区分开。它适合做静态烟圈、墨迹、腐蚀边和程序笔刷，不适合讲 Navier-Stokes、advection 或体积散射。改写练习可以把 `RING_COUNT` 从 1 提到 30，观察单环如何变成厚烟；再固定噪声采样，观察缺少参数扰动后边缘会变得机械。

### 质量审计记录

- 分类确认：应归入自然云雾/2D layered mask 案例。它不是体积烟或流体反馈，而是噪声参数驱动的多层环形 mask。
- 技术可信度：已有分析准确覆盖 `ringMultiplier`、噪声纹理参数源、30 层错位软环、falloffPower 和乘法染色。需要强调外部噪声纹理是关键输入。
- 学习价值：适合讲静态烟雾/墨迹笔刷的低成本生成。读者能从单一 ring mask 过渡到多层扰动厚度。
- 对照关系：可与 Drippy Room、体积烟、procedural ink 和 2D particle snow 对照；本例代表图案层叠而非物理模拟。
