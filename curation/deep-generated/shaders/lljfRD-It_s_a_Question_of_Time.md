# It's a Question of Time

```yaml
id: lljfRD
name: It's a Question of Time
author: rigel
source_url: https://www.shadertoy.com/view/lljfRD
local_folder: assets/love-top-1000/000172-lljfRD-It_s_a_Question_of_Time
render_sample: artifacts/render-samples/lljfRD-It_s_a_Question_of_Time.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是深蓝背景上的一组彩色圆形钟表和齿轮，大小层级像 Apollonian gasket。大圆里有刻度和指针，小圆逐渐变成齿轮和螺丝，整体是数学圆堆叠与时间主题的装饰图案。

## 代码理解

单 Image pass，无外部输入。主体函数 `apollonian` 使用 Descartes configuration 来寻找当前点所属的 Apollonian circle。初始配置来自对称 Steiner chain：一个负 bend 的外圆和三个相切内圆。随后最多 7 次迭代，每次找离采样点最远的圆，把它替换成 Descartes 新解，直到找到包含该点的圆或半径过小。

`scene` 根据返回的局部圆坐标和半径决定画什么。半径大于 `.3` 时画 clock：圆盘、外圈、小时/分钟刻度、两根随时间旋转的指针和中心点。半径 `.05-.3` 之间画 gear，用角度 modulo 生成齿；更小的圆画 screw。鼠标按下时可对 UV 做 circle inversion，改变 packing 的映射位置。

## 重写简介

一个用 Descartes configuration 生成 Apollonian circle packing 的 2D shader。它把不同半径层级映射成钟表、齿轮和螺丝，并用 SDF fill/stroke 和时间旋转指针强化“时间机器”主题。

## 可复用技巧

- Apollonian packing 不一定要显式生成所有圆，可以按当前点局部迭代找到所属圆。
- 半径层级可以直接驱动语义绘制：大圆画主体，小圆画装饰。
- `stroke`、`fill`、`sdfRect`、`sdfCircle` 组合足够画复杂 2D 图标。
- circle inversion 是给 2D packing 增加交互变化的有效方式。

## 局限

- 迭代深度固定，极小圆层级会被截断。
- 图案是局部判定绘制，不保留全局圆对象列表，做选择或编号不方便。
- 色彩和主题强绑定钟表装饰，作为通用 packing 可视化还要重写绘制层。
