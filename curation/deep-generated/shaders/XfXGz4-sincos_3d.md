# sincos 3d

```yaml
id: XfXGz4
name: sincos 3d
author: ChunderFPV
source_url: https://www.shadertoy.com/view/XfXGz4
local_folder: assets/love-top-1000/000216-XfXGz4-sincos_3d
render_sample: artifacts/render-samples/XfXGz4-sincos_3d.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑紫背景上的霓虹正弦/余弦轨迹，青色和粉色发光线在空间中交叉，端点用亮球强调。它像一个把数学曲线做成 3D 霓虹管的小型 raymarch demo。

## 代码理解

代码很短，主要靠三个宏。`A(v)` 根据鼠标或时间构造旋转矩阵，`W(v)` 计算当前点到 sine/cosine 空间曲线的距离，`P(v)` 计算端点球。主循环最多 raymarch 50 步，把相机点变换到旋转后的空间，使用 `min(max(p.x+lt, W(sin)), P(sin))` 和同样的 cos 距离场合成两条曲线。

颜色来自 march 距离和两条曲线的距离 `k`，把蓝/粉通道交错相加，形成发光轮廓。它没有复杂照明，价值在“用三角函数直接写曲线距离场”的简洁表达。

## 重写简介

一个极简 3D sine/cosine 霓虹曲线 shader。它用宏定义两条参数曲线和端点球的距离场，通过短 raymarch 得到空间线管，再用距离振荡和通道混合生成青粉发光。

## 可复用技巧

- 参数曲线可以直接转成距离函数，适合教学“函数图像到 SDF”的转换。
- 宏虽然压缩，但这里清楚表达了 rotate、wave、point 三层结构。
- 对数学可视化类 shader，保留公式比保留风格标签更重要。

## 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 视觉依赖动画和鼠标旋转，静帧只能看到一个角度。
