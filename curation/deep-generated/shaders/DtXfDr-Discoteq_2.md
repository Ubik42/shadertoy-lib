# Discoteq 2

```yaml
id: DtXfDr
name: Discoteq 2
author: supah
source_url: https://www.shadertoy.com/view/DtXfDr
local_folder: assets/love-top-1000/000324-DtXfDr-Discoteq_2
render_sample: artifacts/render-samples/DtXfDr-Discoteq_2.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑底上的几条柔和发光曲线，橙金和蓝紫线条互相交叉，左右两侧有水平拖尾模糊。它像极简音频可视化或舞池灯光轨迹，效果靠少量线条叠加而不是复杂场景。

## 代码理解

单 Image pass，只有 18 行。`Line` 接收 UV、速度、高度和颜色，先用 `smoothstep` 让靠近中心的 x 区域发生随时间和 x 变化的正弦位移，再用另一层 `smoothstep` 在 `abs(uv.y)` 附近画出极细曲线。线条强度还乘上随 `abs(uv.x)` 变化的衰减，因此两端会拖成柔光。

`mainImage` 把屏幕坐标中心化后循环 6 次，每次给 `Line` 传入略不同的速度、高度和颜色，把多条相位不同的曲线加法混合成最终画面。它是“短代码发光曲线”的纯粹例子。

## 重写简介

一个 18 行的极简发光线条 shader。它用 smoothstep 绘制细线，并用正弦函数沿 x 方向扰动 y 位置，循环叠加多条不同速度和颜色的曲线，形成黑底上的舞池灯光/示波器式交叉轨迹。

## 可复用技巧

- `smoothstep(width, 0, abs(distance))` 是画发光细线的核心模式。
- 线条的位移幅度可以按 `abs(x)` 衰减，制造中心清晰、两端拖尾的镜头感。
- 多条同构曲线只需改变 speed/height/color，就能快速得到复杂叠加。
- 很适合做 UI 背景、音频可视化占位或代码高尔夫示例。

## 局限

- 没有真实音频输入，视觉只是时间驱动的正弦线。
- 没有几何/材质/交互，作为语料应归到“极简 2D 发光曲线”。
- 效果简单，独立文档价值主要在短代码技法，而不是复杂 shader 架构。

