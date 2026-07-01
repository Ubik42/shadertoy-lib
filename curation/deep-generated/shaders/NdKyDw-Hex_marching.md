# Hex marching

```yaml
id: NdKyDw
name: Hex marching
author: mrange
source_url: https://www.shadertoy.com/view/NdKyDw
local_folder: assets/love-top-1000/000254-NdKyDw-Hex_marching
render_sample: artifacts/render-samples/NdKyDw-Hex_marching.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高饱和的霓虹六边形通道：粉、青、黄的线条和光晕围绕中心六边形递进，像在发光蜂窝隧道里高速前进。Buffer 后期让边缘有柔化、拖影和 bloom 感。

## 代码理解

Buffer A 是主体图案。`hextile` 把平面映射到六边形格子，返回单元内局部坐标和 cell id；`effect` 再结合极坐标、hash、offset 和多层线条，生成每个六边形面上的动态纹样。`color` 沿视线穿过多个平面，把每层平面的图案按距离和 fade 累积起来，形成“向内行进”的空间感。

Buffer B 用 `dblur` 做方向性模糊/后期拖影，Image pass 只负责显示 Buffer B。这个结构说明作者把复杂图案和后期表现分开，让主逻辑更容易调试。

## 重写简介

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

## 可复用技巧

- `hextile` 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。
- 多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。
- 主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。
- HSV 调色适合这种高饱和几何动画。

## 局限

- 源码主声明偏 CC0，但注释中引用的辅助片段有 WTFPL、Unknown、MIT/CC-BY-NC 等混合来源，复用时要逐段确认。
- 画面强依赖后期模糊；只看 Buffer A 会比最终图更硬。
- 技法适合抽象隧道，不适合直接表达实体场景。
