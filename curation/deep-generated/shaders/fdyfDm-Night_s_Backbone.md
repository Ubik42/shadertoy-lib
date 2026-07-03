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
