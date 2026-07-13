# Combustible Voronoi

```yaml
id: 4tlSzl
name: Combustible Voronoi
author: Shane
source_url: https://www.shadertoy.com/view/4tlSzl
local_folder: assets/love-top-1000/000231-4tlSzl-Combustible_Voronoi
render_sample: artifacts/render-samples/4tlSzl-Combustible_Voronoi.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。

## 视觉理解

截图是一团从中心向外扩散的燃烧云。中心偏暗红和黑，周围有橙黄高温边缘，再往外过渡到灰紫烟雾。纹理呈 Voronoi 蜂窝/细胞状层叠，但被雾化后更像爆燃烟团，而不是清晰几何图案。

## 代码理解与教学拆解

### 当前代码阅读

作者在描述里说效果本身是 moving 3D Voronoi layering，真正可复用的是火焰调色。`voronoi` 是 3D Voronoi 距离函数，`noiseLayers` 以 fBm 的方式叠加多层 Voronoi，但每层的空间频率和时间频率变化不同，所以细胞结构不会只是同步缩放，而会产生燃烧烟雾那种内外错动。

`firePalette` 用温度范围和 RGB 波长近似黑体火焰颜色，来自 Hugo Elias 火焰文章的思路。主函数把屏幕射线方向送入 `noiseLayers` 得到标量场，再加一点 hash dust，最后用火焰 palette 与 vignette 做成中心燃烧、外圈冷烟的色彩。

### 教学拆解建议

- 教学书中和 cloud/noise/fbm 章节联动，强调 Voronoi 也能做烟火而不只是蜂窝。
- 可补火焰 palette 与普通线性渐变的效果对比。
- 前端标签建议补 voronoi-fire、blackbody-fire-palette、procedural-smoke-texture。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 3，定位：核心样本。

学习说明：

一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。

学习要点：
- 这条是程序燃烧纹理，不是物理火焰、流体模拟或体积积分。
- `voronoi(vec3)` 在 3D 网格邻域寻找最近随机点，输出细胞距离作为燃烧组织基础。
- `noiseLayers` 以 fBM 方式叠加多层 Voronoi，空间频率、振幅和时间频率错开，形成内外流动的爆燃细胞。
- `firePalette` 用温度与 RGB 波长近似黑体火焰色，比手写橙红渐变更容易得到连续热感。
- 主函数用射线方向采样三维纹理，并加入 hash dust 与 vignette，让纯净细胞噪声更像烟团。

练习方向：
- 先明确它更像“燃烧感 Voronoi 纹理”而不是物理火焰模拟：第一步实现单层 3D Voronoi 最近点距离场，用固定 z 切片、随时间推进的 z 切片和平面 UV 切片分别观察细胞边界、中心距离和随机点分布，理解火焰裂纹感从哪里来。
- 叠加 5 层 Voronoi fBM，分别调空间频率、振幅、时间速度和每层方向扰动，观察层与层速度不一致时如何产生燃烧错动、膨胀和细节闪烁；每次只改一个参数，并输出标量累积值，避免直接在最终颜色里判断。
- 写一个黑体风格 `firePalette`，把低值映射到烟黑/暗红，中值映射到橙黄，高值映射到近白热区，再与普通三段线性渐变并排对比；学习重点是把标量场转换成热感，而不是靠随便加红橙颜色就得到火焰。
- 加入 hash dust、局部颗粒闪烁和 vignette，分别记录颗粒、边缘暗化、对比度压缩对烟团感和镜头感的影响；如果画面突然像噪声贴图，要回到标量场检查细胞尺度和阈值。
- 将该纹理贴到 billboard 或简单体积壳上，做一个“像火焰的屏幕空间/表面纹理”版本，再列出它与真实密度积分火焰的缺口：缺少速度场、温度/密度演化、体积吸收散射、自遮挡和光照反馈。这样可以客观定位它适合学程序纹理与调色，不适合当完整火焰仿真。
- 做尺度迁移练习。把同一 Voronoi 火焰标量场用于小火星、爆炸云团、魔法裂纹和熔岩表面，分别调 cell 尺度、时间速度和 palette，理解“燃烧感”来自细胞组织、错动节奏和热色映射的组合。
- 做阈值动画曲线。固定噪声场，只移动阈值和曝光，观察燃烧边界的推进与熄灭；这能把它转成转场遮罩、徽标燃烧或技能特效，而不必假装有真实流体。

### 学习拆解与前端展示补充

- 增加 3D Voronoi cell inspector。显示最近随机点、cell distance、固定 z 切片、时间推进切片和射线方向采样得到的全屏标量场。
- 做 Voronoi-fBM layer stack。逐层展示 5 层空间频率、振幅、时间速度、层间错动和累积标量，解释燃烧组织来自细胞结构不同步运动。
- 建 firePalette comparator。把黑体风格温度映射、普通三段橙红渐变、灰度标量和最终冷烟/白热/暗红区并排显示。
- 做 usage-boundary lab。把同一标量场用于 billboard 火焰、熔岩裂纹、魔法燃烧遮罩和爆燃烟团，对照它缺少速度场、密度积分、自遮挡和真实光照反馈。
- 前端展示建议：提供 Voronoi slice viewer、layer-frequency timeline、firePalette comparison、dust/vignette toggles、threshold animation curve、license-unknown badge 和“程序燃烧纹理非物理火焰/流体模拟”提示。

## 其他信息

### 可复用技巧

- Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。
- 火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。
- 对方向向量做噪声采样可生成全屏空间感纹理，无需真正体积 march。
- 轻微随机 dust 能打散过于干净的噪声层。

### 局限

- 源码中未看到明确许可声明。
- 这是视觉化燃烧纹理，不是物理火焰模拟。
- 分类时应标为 Voronoi fire palette / procedural smoke，而不是一般云雾。

### 二次复查记录

Combustible Voronoi 是“多层 3D Voronoi 噪声加火焰调色”的纹理型 shader。它没有做体积光线积分，也没有流体速度场，但通过细胞噪声的时间错动和热色映射，形成了爆燃云团的直觉。教学时应放在 procedural fire texture / Voronoi fBm，而不是物理火焰或烟雾模拟。

源码的 `voronoi(vec3 p)` 在 3D 网格邻域里寻找最近随机点，输出细胞距离。`noiseLayers` 把它按 fBm 思路叠加 5 层：每层空间频率翻倍、振幅减半，时间参数 `t` 也按不同速度变化。这样细胞边界不会整体同步缩放，而会形成内外错动的燃烧组织。画面中心黑红、边缘黄亮和外侧灰紫都来自同一个标量场的不同区间。

最值得拆出来的是 `firePalette`。它使用温度和 RGB 波长近似黑体辐射色，来自 Hugo Elias 火焰调色思路。相比手写几段橙红渐变，这类 palette 更容易得到“暗红到橙黄再到冷烟”的连续热感。主函数还加入 hash dust 和 vignette，让纯净 Voronoi 细胞变得像带颗粒的烟团。

独特亮点是把通常用于晶格、细胞、裂纹的 Voronoi 转成燃烧纹理。复用时可以把它当成全屏或体积 billboard 的程序纹理基础；如果目标是真实火焰，后续还需要速度场、密度积累、遮挡和光照，而不是只换 palette。

### 质量审计记录

审计结论：这篇应归入 procedural fire texture / Voronoi fBm / blackbody-style palette。它不是流体火焰模拟，也没有体积 march；主体是把 3D Voronoi 多层错动成爆燃烟团，再用热色 palette 提升可信度。

教学手册中建议把两个模块分开：`noiseLayers` 以 fBm 方式叠加 5 层 `voronoi(p+t)`，空间频率翻倍、振幅减半，时间频率用 1.5 倍错开，形成细胞组织的内外流动；`firePalette` 用温度和 RGB 波长近似把标量映射成黑红、橙黄和灰紫冷烟。主函数只是用单位射线方向采样这个三维纹理，并加入少量 hash dust 与 vignette。

质量边界：源码未见明确许可证，注释中说明 Voronoi 是 IQ 原始思路的改写，火焰调色来自 Hugo Elias 文章。适合做火焰/烟云程序纹理教材，但真实火焰章节还需要另列速度场、密度积分和光照案例。
