# Night's Backbone

```yaml
id: fdyfDm
name: Night's Backbone
author: Kali
source_url: https://www.shadertoy.com/view/fdyfDm
local_folder: assets/love-top-1000/000120-fdyfDm-Night_s_Backbone
thumbnail: assets/love-top-1000/000120-fdyfDm-Night_s_Backbone/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_galactic_backbone_kaliset
draft_source: curation/generated/shaders/fdyfDm-Night_s_Backbone.md
```

## 视觉判断

画面是一条横贯视野的银河尘埃带，中心有更亮的星核和粉紫色云气，外围是细密星点。它不是真实星图，而是用分形迭代和 fbm 拼出的程序化银河结构。

原始标签包括：procedural, fbm, galaxy, stars, kset。原始描述说明它用 Kaliset fractal 生成星点，用 fbm 生成尘埃云；每 15 秒换一个随机种子，每天也会因为 `iDate.z` 改变随机基准。鼠标按下后进入类似望远镜的局部放大模式。

## 代码理解

这是单 Image pass，无外部纹理输入。随机性主要由 `fxrand = floor(iTime / period) + iDate.z` 驱动，随后派生 `hash1` 到 `hash12`，控制银河方向、旋转、色相和分形参数。

`render(dir)` 是核心。它沿视线做 15 层累积，每层把三维点做旋转、镜像折叠和模重复，然后执行 `p = abs(p) / dot(p,p) - ...` 的 Kaliset 迭代。迭代的变化量 `a += abs(l - pa)` 被当作星云亮度，按层数衰减后累加出细密星点和亮带。

尘埃带来自 `fbm(dir.xy * 15.)`，并叠加到全局 `uvd.y` 上，用 `smoothstep` 压出银河盘面。中心核光、横向亮带、灰度混合和粉紫色调都在 `render()` 尾部完成。`mainImage()` 负责屏幕坐标、宽高比和鼠标放大区域，放大时围绕鼠标点缩小 `uv`，相当于局部望远镜观察。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

## 重写简介

一个纯程序化银河生成样本。它把 Kaliset 折叠分形当作星点密度源，再用 fbm 和屏幕空间带状遮罩做星云尘埃，适合学习“分形细节 + 大尺度云带”的组合方式。

## 可复用技巧

- 用时间段量化随机种子，让画面周期性刷新但每段内部稳定。
- Kaliset 折叠迭代可用变化量而不是最终距离来生成星点密度。
- 屏幕空间的 `uvd` 可以作为银河盘面控制变量，再由 fbm 扰动边缘。
- 鼠标局部缩放不需要移动相机，只需要围绕鼠标点重映射 `uv`。

## 局限

- 银河结构主要是屏幕空间构图，没有真实三维星系尺度或物理散射。
- 星点和尘埃颜色是经验调色，不能直接作为天文或体渲染模型。
- `iDate` 参与随机种子，同一时间在不同日期会得到不同构图，做可复现实验时需要固定日期输入。

## 后续复查重点

- 和其它 space / nebula / Kaliset 条目建立交叉引用。
- 给前端主题补充 `galaxy`, `kaliset`, `fbm-dust`, `mouse-zoom`。
- 如果用于生成器参考，可抽出“周期随机种子”和“银河盘面遮罩”两段独立示例。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/fdyfDm-Night_s_Backbone.md`
- Local folder: `assets/love-top-1000/000120-fdyfDm-Night_s_Backbone`
- Thumbnail: `assets/love-top-1000/000120-fdyfDm-Night_s_Backbone/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“程序银河 / Kaliset 星点与 fbm 尘埃带”这一类。它不是物理星系模拟，而是把小尺度折叠分形星点和大尺度屏幕空间银河盘面组合起来，形成一张可随机换种子的银河图。

### 源码确认

源码用 `period = 15.` 和 `fxrand = floor(iTime/period) + iDate.z` 生成分段随机种子，再派生 `hash1` 到 `hash12` 控制银河方向、旋转、色相和分形参数。`render(dir)` 中先调整 `dir`，再做 15 层累积；每层把点做 `mod`、`abs` 折叠，并在内层 Kaliset 迭代里执行 `p = abs(p)/dot(p,p) - ...`。迭代变化量被累加为亮度源，形成细密星点和亮带。

银河尘埃来自 `fbm(dir.xy * 15.)`，叠到 `uvd` 控制的盘面遮罩上。后段再加入中心核光、横向亮带、灰度混合和粉紫调色。`mainImage` 的鼠标逻辑不是移动三维相机，而是围绕鼠标点重映射 `uv`，得到望远镜式局部放大。

### 和相邻案例的区别

它和体积云/星云 raymarch 不同，没有沿射线积分真实介质；更多是屏幕方向场上的分形密度合成。它适合学习“怎样用分形细节做星点，用 fbm 做大尺度尘埃”，但不适合当作天文尺度或物理散射模型。

### 学习建议

读它时先固定 `fxrand`，避免日期和时间段改变构图；再分别关闭 Kaliset 星点和 fbm 尘埃，看两层各自贡献。复用时可以抽出“周期换种子”和“鼠标局部缩放”两段，它们对生成器和浏览器预览很有价值。

## 质量审计记录

- 分类确认：应归入空间/星云银河的程序构图案例。它不是物理体积星云，也不是真实天文星图，而是 Kaliset 星点和 fbm 尘埃带的屏幕方向合成。
- 技术可信度：已有分析准确说明分段随机种子、iDate 影响、Kaliset 迭代亮度、fbm 尘埃、银河盘面遮罩和鼠标局部放大。需要提示复现实验要固定日期/随机种子。
- 学习价值：适合讲“大尺度遮罩 + 小尺度分形细节”的星空生成方式。读者可以把周期换种子和望远镜式缩放复用到生成器里。
- 对照关系：可与体积星云、黑洞、行星大气和 Kaliset 抽象图案对照；本例负责银河构图而非物理散射。
