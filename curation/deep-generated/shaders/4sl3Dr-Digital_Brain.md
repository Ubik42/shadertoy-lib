# Digital Brain

```yaml
id: 4sl3Dr
name: Digital Brain
author: srtuss
source_url: https://www.shadertoy.com/view/4sl3Dr
local_folder: assets/love-top-1000/000367-4sl3Dr-Digital_Brain
render_sample: artifacts/render-samples/4sl3Dr-Digital_Brain.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是暗底上发光的蓝白网络纹理。它看起来像神经网络、电子脑或电路网，但画面没有节点对象或真实图结构，主要是大量 Voronoi 边界和移动亮点叠出的科技感。

## 代码理解

单 Image pass。`voronoi` 使用 Chebyshev 距离，返回最近和次近细胞距离差，因此天然得到方形/矩形感的细胞边界。`mainImage` 先做缓慢缩放、旋转和时间平移，再叠加三层不同频率的 Voronoi。

低频层提供大结构，较高频层额外采样一个随时间移动的 Voronoi，形成作者注释里的“moving electrons-effect”。边缘通过 `1.0 - smoothstep(...)` 变尖，`noise1` 被当作强度映射，`flicker` 让第一层轻微闪烁。最终颜色来自输入纹理的低频采样，作为三个通道的指数 `cexp`，对累积强度 `v` 做幂次调色。

## 重写简介

一个 Voronoi 科技网络纹理。它用 Chebyshev Voronoi 的距离差生成矩形细胞边界，再叠加多频八度、时间移动的小尺度 Voronoi 和闪烁强度，把抽象噪声塑造成类似电子脑/神经电路的发光图案。

## 可复用技巧

- `nearest2 - nearest1` 的 Voronoi 差值适合画细胞边和电路线。
- 高频移动 Voronoi 叠在低频结构上，可以模拟电流沿网络流动。
- 用强度的不同幂次控制 RGB，能把灰度结构变成彩色发光。

## 局限

- 它不是真实神经网络或图布局，只是 Voronoi 纹理。
- 颜色依赖输入纹理采样，换纹理会改变整体色调。
- 没有 pass 状态，动态主要来自坐标平移和闪烁。

