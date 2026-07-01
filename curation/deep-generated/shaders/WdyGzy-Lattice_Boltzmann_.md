# Lattice Boltzmann

```yaml
id: WdyGzy
name: Lattice Boltzmann
author: wyatt
source_url: https://www.shadertoy.com/view/WdyGzy
local_folder: assets/love-top-1000/000271-WdyGzy-Lattice_Boltzmann_
render_sample: artifacts/render-samples/WdyGzy-Lattice_Boltzmann_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是抽象流体可视化：灰紫色和浅色流带在画面中形成羽状、烟雾状的湍动纹理，局部有高光和柔化的镜面感。它不像自然水面，而像把二维流体速度/压力场转成发光材质后的实验图。

## 代码理解

Buffer A 是流体演化核心。每个像素的 `vec4` 表示四个方向上的能量或分布，`v` 从左右/上下差值得到速度，`p` 求平均得到压力。`A(U)` 先按速度回溯坐标再取样，相当于做半拉格朗日式平流；随后根据上下左右邻居的压力梯度更新四个方向的能量，并加入边界、粘性混合和重力偏置。

Buffer D 保存随流体移动的坐标场，初始值为屏幕坐标，之后同样随速度回溯并受邻域能量交换影响。Buffer B 用 Buffer D 去采样一张输入图，形成被流体扭曲的图像；Buffer C 根据 Buffer B 的邻域差分估算法线并做高光照明。Image pass 再做一个小范围的 lens flare / glow 合成，输出最终抽象流体。

## 重写简介

一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。

## 可复用技巧

- `vec4` 可以分别存储四个方向的流体分布，用差值得到速度。
- 坐标场随流体一起推进后，可用来扭曲任意输入图像或纹理。
- 对二维标量/颜色场做邻域差分估算法线，可以快速生成液体高光。
- 鼠标重置或注入区域适合作为流体实验的交互入口。

## 局限

- 这是视觉化的格子 Boltzmann 近似，不是严格工程流体求解器。
- 参数和边界条件偏艺术调试，稳定性依赖分辨率与时间步。
- 当前输出偏抽象，需要额外配色/材质设计才能变成具体水、烟或墨水。

