# Noise - simplex - 2D

```yaml
id: Msf3WH
name: Noise - simplex - 2D
author: iq
source_url: https://www.shadertoy.com/view/Msf3WH
local_folder: assets/love-top-1000/000122-Msf3WH-Noise_-_simplex_-_2D
thumbnail: assets/love-top-1000/000122-Msf3WH-Noise_-_simplex_-_2D/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simplex_noise_2d
draft_source: curation/generated/shaders/Msf3WH-Noise_-_simplex_-_2D.md
```

## 视觉判断

缩略图是灰度噪声教学图，竖线把画面分成左右两部分。左侧是高频单层 simplex noise，可看到密集的斑驳细胞和梯度变化；右侧是更柔和的四 octave fractal noise，尺度更大，更接近云雾、烟、地形底纹这类自然纹理。

这个 shader 不是“完成作品”，而是基础函数教材。它清楚展示了 simplex noise 的单 octave 输出和 fBM 叠加后的差异，适合作为后续云、火、水面、材质扰动、地形高度等主题的前置知识。

## 代码理解

这是一个极小的单 Image pass，无外部资源依赖，并在源码开头标注 MIT License。核心只有 `hash`、`noise` 和 `mainImage`。

`noise` 函数实现 2D simplex noise：

- `K1 = (sqrt(3)-1)/2`、`K2 = (3-sqrt(3))/6` 用于把正方格 skew 到 simplex lattice。
- `i = floor(p + (p.x+p.y)*K1)` 找到当前 simplex cell。
- `a`、`b`、`c` 是到三角形三个顶点的局部 offset；`step(a.y,a.x)` 决定当前点落在三角形的哪一半。
- `hash(i+...)` 为每个顶点生成伪随机梯度方向。
- `h = max(0.5 - distance², 0)` 是紧支撑权重，`h^4 * dot(offset, gradient)` 累加三个顶点贡献。
- 最后乘 `70.0` 把结果归一到较可用的幅度范围。

`mainImage` 左侧 `p.x < 0.6` 直接画 `noise(16.0*uv)`，右侧把 uv 放大后用矩阵 `mat2(1.6,1.2,-1.2,1.6)` 连续旋转/缩放，按 `0.5, 0.25, 0.125, 0.0625` 四个权重叠加成 fractal noise。`smoothstep(abs(p.x-0.6))` 只是画出中间分隔线。

## 重写简介

二维 simplex noise 与四层分形噪声教学案例。它用极短 GLSL 展示 simplex lattice 的 skew/unskew、三角形顶点梯度插值和 `h^4` 权重衰减，并用左右分屏比较单层高频噪声与四 octave fBM 的视觉差异。适合作为程序纹理、云雾、水面和地形扰动的基础函数条目。

## 教学拆解

建议按三步学习：

1. 先只读 `hash`：它不是高质量随机库，只是把整数格点映射到二维伪随机梯度，便于最小示例运行。
2. 再读 `noise` 的 simplex cell 划分：和 value noise / classic gradient noise 不同，2D simplex 每次只需要 3 个顶点贡献，而不是方格 4 个角。
3. 最后读右侧 fBM：单层 noise 是基础材料，真正自然纹理通常来自多 octave 叠加、频率递增和幅度递减。

这个案例也适合讲“函数库 shader”的价值：它本身画面简单，但后续大量复杂 shader 的自然细节都能追溯到类似函数。

## 可复用技巧

- Simplex noise 的核心是 skew lattice、选择 simplex 三角形、顶点梯度点乘和紧支撑权重。
- 单 octave 可用于高频粗糙度、扰动和细节；多 octave fBM 更适合云、烟、地形和材质底色。
- fBM 每层用旋转/缩放矩阵更新坐标，可以减少明显轴向重复。
- 基础噪声函数最好无纹理依赖，便于复制到其他 shader、离线工具或生成器中。
- 教学时把单层和 fBM 分屏显示，比直接给最终云/火效果更容易理解贡献来源。

## 局限

- `hash` 注释也写了“replace this by something better”，它足够教学，但不是最高质量梯度随机。
- 这里只输出标量噪声，没有提供解析导数、tileable 版本、周期控制或 3D/4D 扩展。
- 没有抗锯齿或 bandlimit 处理，高频缩放过大时可能闪烁或 alias。
- 视觉只是函数预览，不包含真实材质、光照或场景构图。
- 源码是 MIT License，可作为函数学习参考；复用时应保留版权和许可说明。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：优先级 95；这是基础程序信号章节中非常重要的 simplex noise 最小样本。
- 视觉复查：缩略图为左右分屏灰度噪声，左侧高频单层，右侧四 octave fBM，竖线分隔。
- Pass / 状态结构：单 Image pass，无外部输入、无 buffer feedback。
- 源码关键点：`hash`、`noise`、`K1/K2`、三顶点 offset、`h*h*h*h` 权重、右侧四 octave fBM 是阅读主轴。
- 资源判断：没有模型、贴图、音频或视频资源；完全由 GLSL 程序生成。
- 后续可扩展笔记：拆成“simplex skew lattice”“gradient contribution weighting”“single octave vs fBM”“noise function licensing and reuse”四个技术卡。

## 质量审计记录

- 分类确认：应作为基础信号/随机噪声章节的教程条目，而不是按视觉效果归入自然纹理。它是后续云、火、水、地形和材质扰动的前置函数样本。
- 技术可信度：现有分析准确覆盖 skew lattice、三顶点梯度贡献、`h^4` 权重和右侧 fBM 对比。需要保留源码 MIT 许可信息，便于后续作为可复用函数讲解。
- 学习价值：适合放在学习地图靠前位置，用左右分屏说明单 octave 与多 octave fBM 的差异。它本身画面简单，但能解释大量复杂 shader 的底层信号来源。
- 对照关系：可与 value noise、Voronoi、3D texture LUT noise、三角噪声案例串联，形成“程序信号工具箱”的第一层。
