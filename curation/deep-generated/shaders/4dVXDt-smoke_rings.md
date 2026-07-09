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
draft_source: curation/generated/shaders/4dVXDt-smoke_rings.md
```

## 视觉判断

画面是白底上的绿色/黑色烟环，边缘有手绘墨迹般的飘散细丝。它不是真实体积烟，而是 2D 环形 mask 叠加纹理噪声扰动后的静谧烟圈。

原始标签包括：procedural, 2d, ring, smoke, wisp。原始描述提到受 Anders Hoff / inconvergent 作品启发。

## 代码理解

这是单 Image pass，但依赖一张噪声纹理。`waves()` 用两组 dot/sin/cos 生成周期扰动。`ringMultiplier()` 从 `iChannel0` 取两处噪声样本，把噪声通道映射到波形频率、相位和扭曲方向，再把当前坐标沿归一化扰动方向偏移，最后用 `smoothstep()` 和 `pow(abs(length(...) - radius), falloffPower)` 得到一个软环。

`mainImage()` 从屏幕中心构造等比 uv，白色作为初始背景。循环 `RING_COUNT=30` 次，每一层用不同 `ringsFraction` 调整扭曲强度、噪声相位和 tint，在乘法累积中把白底逐渐压出绿色、深色的烟环纹理。`baseXOffset` 随时间轻微摆动，使烟环缓慢呼吸。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png` | 0:4dfGRr |

## 重写简介

一个 2D 程序烟环。它用噪声纹理决定每层环的波形参数和扭曲方向，重复叠加 30 个轻微错位的软环，通过乘法染色得到水墨式烟圈边缘。

## 可复用技巧

- 多层 ring mask 轻微错位，比单个环更容易形成烟雾厚度。
- 噪声纹理可用于驱动波形参数，而不只是直接当颜色贴图。
- 乘法累积适合在白底上“染出”烟雾、墨迹和腐蚀边。
- `falloffPower < 1` 可以让环边缘更宽、更像扩散介质。

## 局限

- 没有 feedback 或速度场，烟圈不会真实扩散。
- 依赖外部噪声纹理；换纹理会明显改变边缘形态。
- 颜色和构图固定，默认只能生成单个居中的烟环。

## 后续复查重点

- 增加多环位置参数，验证它能否作为程序墨迹/烟雾笔刷。
- 与真实流体/feedback smoke 条目区分：本条是 layered 2D mask。
- 在索引里标明外部资源为噪声 texture，不是模型或照片主体。

## 二次复查记录

这条应放在“纹理驱动的 2D layered mask”章节。它的烟环不是体积流体，也没有 feedback 速度场；核心是 `ringMultiplier()` 根据当前坐标和噪声纹理生成一个被扰动的软环 mask，然后主函数循环 30 层，把这些轻微不同的环用乘法叠到白底上，得到绿色和黑色墨迹边缘。

噪声纹理在这里不是直接当颜色，而是作为参数源。`texture(iChannel0, sampleLocation1/2)` 得到两组噪声后，用不同通道控制 `waves()` 的频率、相位和扭曲方向；`distortAmount` 随层数增加，让外层烟丝更飘散。环本身由 `pow(abs(length(distortedCoord)-radius), falloffPower)` 和 `smoothstep` 控制，`falloffPower=0.3` 让边缘更宽、更像扩散介质。

教学时要把它和真实烟雾模拟区分开。它适合做静态烟圈、墨迹、腐蚀边和程序笔刷，不适合讲 Navier-Stokes、advection 或体积散射。改写练习可以把 `RING_COUNT` 从 1 提到 30，观察单环如何变成厚烟；再固定噪声采样，观察缺少参数扰动后边缘会变得机械。

## 质量审计记录

- 分类确认：应归入自然云雾/2D layered mask 案例。它不是体积烟或流体反馈，而是噪声参数驱动的多层环形 mask。
- 技术可信度：已有分析准确覆盖 `ringMultiplier`、噪声纹理参数源、30 层错位软环、falloffPower 和乘法染色。需要强调外部噪声纹理是关键输入。
- 学习价值：适合讲静态烟雾/墨迹笔刷的低成本生成。读者能从单一 ring mask 过渡到多层扰动厚度。
- 对照关系：可与 Drippy Room、体积烟、procedural ink 和 2D particle snow 对照；本例代表图案层叠而非物理模拟。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4dVXDt-smoke_rings.md`
- Local folder: `assets/love-top-1000/000118-4dVXDt-smoke_rings`
- Thumbnail: `assets/love-top-1000/000118-4dVXDt-smoke_rings/thumbnail.jpg`
