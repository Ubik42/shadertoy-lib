# Lattice Boltzmann

```yaml
id: WdyGzy
name: Lattice Boltzmann
author: wyatt
source_url: https://www.shadertoy.com/view/WdyGzy
local_folder: assets/love-top-1000/000271-WdyGzy-Lattice_Boltzmann_
thumbnail: assets/love-top-1000/000271-WdyGzy-Lattice_Boltzmann_/thumbnail.jpg
render_sample: artifacts/render-samples/WdyGzy-Lattice_Boltzmann_.png
deep_status: reviewed_visual_and_code_lattice_boltzmann_fluid_field_visualization
```

## 简介

一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。

## 视觉理解

截图是抽象流体可视化：灰紫色和浅色流带在画面中形成羽状、烟雾状的湍动纹理，局部有高光和柔化的镜面感。它不像自然水面，而像把二维流体速度/压力场转成发光材质后的实验图。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是流体演化核心。每个像素的 `vec4` 表示四个方向上的能量或分布，`v` 从左右/上下差值得到速度，`p` 求平均得到压力。`A(U)` 先按速度回溯坐标再取样，相当于做半拉格朗日式平流；随后根据上下左右邻居的压力梯度更新四个方向的能量，并加入边界、粘性混合和重力偏置。

Buffer D 保存随流体移动的坐标场，初始值为屏幕坐标，之后同样随速度回溯并受邻域能量交换影响。Buffer B 用 Buffer D 去采样一张输入图，形成被流体扭曲的图像；Buffer C 根据 Buffer B 的邻域差分估算法线并做高光照明。Image pass 再做一个小范围的 lens flare / glow 合成，输出最终抽象流体。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、法线、阴影、AO 与基础光照、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

一个基于格子 Boltzmann 思路的二维流体 shader。它用四通道存储上下左右方向的分布，通过压力梯度、速度回溯、边界交换和粘性混合推进流场，再让坐标场随流体变形输入图像，最后用法线高光和 glow 可视化。

学习要点：
- Buffer A 的 `vec4` 分别保存左右上下四个方向分布，`v()` 用方向差得到速度，`p()` 用平均值得到压力。
- `A(U)` 根据速度回溯取样，再用邻居压力梯度、方向交换、粘性混合和边界条件更新分布。
- Buffer D 维护随流体移动的坐标场，Buffer B 用它去采样输入纹理，从而把数值流场转成图像扭曲。
- Buffer C 对 Buffer B 做邻域亮度差分生成假法线和高光，Image 再加 glow/lens flare 形成抽象液体材质。
- 它是艺术化 Lattice Boltzmann 近似，适合学习 shader 状态编码和多 pass 数据流，不适合作严谨 CFD 教程。

练习方向：
- 第一阶段显示四方向分布。直接输出 Buffer A 的左右上下四通道、左右差、上下差、`v(Q)` 速度和 `p(Q)` 压力，确认 `vec4` 状态如何编码二维流体近似。
- 第二阶段拆 `A(U)` 更新。单独开关速度回溯、邻域压力梯度、方向交换、粘性混合和边界条件，观察场从扩散、漂移、反弹到形成流带的变化。每一步都保存速度/压力图。
- 第三阶段测试边界与粘性。调节边界交换、粘性混合和衰减参数，观察反弹、吸附、过度扩散和数值爆炸。艺术化流体也需要知道稳定范围。
- 第四阶段建立坐标场 advection。Buffer D 随速度回溯维护坐标场，用彩色网格显示变形，再用它采样输入纹理，建立“数值流场 -> 纹理扭曲”的因果关系。
- 第五阶段拆可视化材质。先关闭 Buffer C 高光和 Image glow，只看 advection 后的图像；再逐步打开亮度差分法线、specular、高光压缩和 lens flare，区分模拟状态与展示层。
- 第六阶段做局部扰动实验。用鼠标重置或注入局部区域，观察速度、压力、坐标场和最终纹理如何逐层传播，记录边界、粘性和注入力的视觉影响。
- 第七阶段做多 pass 数据流图。画出 Buffer A 分布场、Buffer D 坐标场、Buffer B 输入纹理采样、Buffer C 法线高光和 Image glow 的关系，方便教学拆解。
- 第八阶段写模拟边界。标注它是艺术化 Lattice Boltzmann 近似，保留状态编码和多 pass 数据流学习价值，不把参数、边界或稳定性当作严谨 CFD 结论。

## 其他信息

### 可复用技巧

- `vec4` 可以分别存储四个方向的流体分布，用差值得到速度。
- 坐标场随流体一起推进后，可用来扭曲任意输入图像或纹理。
- 对二维标量/颜色场做邻域差分估算法线，可以快速生成液体高光。
- 鼠标重置或注入区域适合作为流体实验的交互入口。

### 局限

- 这是视觉化的格子 Boltzmann 近似，不是严格工程流体求解器。
- 参数和边界条件偏艺术调试，稳定性依赖分辨率与时间步。
- 当前输出偏抽象，需要额外配色/材质设计才能变成具体水、烟或墨水。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把格子 Boltzmann 分布场、坐标场和材质可视化分层记录。
- Pass / 状态结构：Buffer A 维护四方向分布/能量场，读取自身、坐标场和渲染结果；Buffer D 推进随流体移动的坐标场；Buffer B 用坐标场去采样输入 texture，得到被流体扭曲的图像；Buffer C 对 Buffer B 做邻域差分法线和高光；Image 读取 Buffer C 做最终 glow/显示。
- 核心算法：Buffer A 的 `vec4` 存上下左右方向分布，`A(U)` 先根据速度回溯，再从上下左右邻居取样，使用压力平均、方向差分、粘性混合和边界条件更新分布。Buffer D 连续两次 `U -= .5*v(A(U))` 回溯位置，让纹理坐标随流体运动。Buffer C 根据亮度差分构造 `vec3(e-w,n-s,1)` 法线并打高光。
- 资源判断：没有模型、视频、musicstream、sound、volume 或 keyboard；外部 texture 只是被流场扭曲的图案源。
- 当前预览状态：静态截图能表现抽象流体，但稳定性和图案会受分辨率、初始化和反馈历史影响；不应把它当严格 CFD 教程。
- 知识库用途：适合作为“vec4 四方向 LBM 近似”“坐标场 advection 纹理扭曲”“流体场差分法线高光”“艺术化 Lattice Boltzmann”的案例。

### 质量审计记录

- 审计日期：2026-07-09
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“vec4 四方向分布场 + 坐标场 advection + 法线高光可视化”的艺术化 Lattice Boltzmann 案例进入教学手册。
- 视觉定位：主视觉是灰紫色抽象流体/数值场可视化，像被流场揉碎的纹理和高光，不是自然水面、烟雾场景或后期 bloom demo。源站缩略图和本地样张高度一致。
- 技术定位：Buffer A 的 `vec4` 保存左右上下四方向分布，`v()` 用方向差得到速度，`p()` 求平均压力，`A(U)` 做两次半步回溯；Buffer D 维护随流体运动的坐标场，Buffer B 用坐标场采样输入纹理，Buffer C 用邻域亮度差分做法线和高光，Image 只做小范围 lens flare/glow。
- 学习边界：它借用了 LBM 的四方向分布和邻域交换思路，但参数、边界和可视化都偏艺术化；适合学习 shader 里的数值状态编码，不适合作为严谨 CFD 或物理 LBM 课程。
- 练习建议：先直接显示 Buffer A 的 `v(Q)` 和 `p(Q)`，再显示 Buffer D 坐标场；关闭 Buffer C 高光和 Image glow，只看被 advection 的输入纹理；用鼠标重置区域观察局部扰动如何扩散。
