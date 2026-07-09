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

## 视觉判断

截图是一团从中心向外扩散的燃烧云。中心偏暗红和黑，周围有橙黄高温边缘，再往外过渡到灰紫烟雾。纹理呈 Voronoi 蜂窝/细胞状层叠，但被雾化后更像爆燃烟团，而不是清晰几何图案。

## 代码理解

作者在描述里说效果本身是 moving 3D Voronoi layering，真正可复用的是火焰调色。`voronoi` 是 3D Voronoi 距离函数，`noiseLayers` 以 fBm 的方式叠加多层 Voronoi，但每层的空间频率和时间频率变化不同，所以细胞结构不会只是同步缩放，而会产生燃烧烟雾那种内外错动。

`firePalette` 用温度范围和 RGB 波长近似黑体火焰颜色，来自 Hugo Elias 火焰文章的思路。主函数把屏幕射线方向送入 `noiseLayers` 得到标量场，再加一点 hash dust，最后用火焰 palette 与 vignette 做成中心燃烧、外圈冷烟的色彩。

## 重写简介

一个用多层 3D Voronoi 噪声生成的燃烧烟云 shader。它把不同频率和时间偏移的 Voronoi 层叠成细胞状湍流，再用近似黑体温度的火焰调色板映射出橙黄火芯、暗红烟团和灰紫外缘。

## 可复用技巧

- Voronoi 不只适合做晶格，也能通过多层时间错动表现燃烧细胞。
- 火焰 palette 可以用温度和 RGB 波长公式近似，少量代码得到可信热色。
- 对方向向量做噪声采样可生成全屏空间感纹理，无需真正体积 march。
- 轻微随机 dust 能打散过于干净的噪声层。

## 局限

- 源码中未看到明确许可声明。
- 这是视觉化燃烧纹理，不是物理火焰模拟。
- 分类时应标为 Voronoi fire palette / procedural smoke，而不是一般云雾。

## 二次复查记录

Combustible Voronoi 是“多层 3D Voronoi 噪声加火焰调色”的纹理型 shader。它没有做体积光线积分，也没有流体速度场，但通过细胞噪声的时间错动和热色映射，形成了爆燃云团的直觉。教学时应放在 procedural fire texture / Voronoi fBm，而不是物理火焰或烟雾模拟。

源码的 `voronoi(vec3 p)` 在 3D 网格邻域里寻找最近随机点，输出细胞距离。`noiseLayers` 把它按 fBm 思路叠加 5 层：每层空间频率翻倍、振幅减半，时间参数 `t` 也按不同速度变化。这样细胞边界不会整体同步缩放，而会形成内外错动的燃烧组织。画面中心黑红、边缘黄亮和外侧灰紫都来自同一个标量场的不同区间。

最值得拆出来的是 `firePalette`。它使用温度和 RGB 波长近似黑体辐射色，来自 Hugo Elias 火焰调色思路。相比手写几段橙红渐变，这类 palette 更容易得到“暗红到橙黄再到冷烟”的连续热感。主函数还加入 hash dust 和 vignette，让纯净 Voronoi 细胞变得像带颗粒的烟团。

独特亮点是把通常用于晶格、细胞、裂纹的 Voronoi 转成燃烧纹理。复用时可以把它当成全屏或体积 billboard 的程序纹理基础；如果目标是真实火焰，后续还需要速度场、密度积累、遮挡和光照，而不是只换 palette。

## 后续复查重点

- 教学书中和 cloud/noise/fbm 章节联动，强调 Voronoi 也能做烟火而不只是蜂窝。
- 可补火焰 palette 与普通线性渐变的效果对比。
- 前端标签建议补 voronoi-fire、blackbody-fire-palette、procedural-smoke-texture。
## 质量审计记录

审计结论：这篇应归入 procedural fire texture / Voronoi fBm / blackbody-style palette。它不是流体火焰模拟，也没有体积 march；主体是把 3D Voronoi 多层错动成爆燃烟团，再用热色 palette 提升可信度。

教学手册中建议把两个模块分开：`noiseLayers` 以 fBm 方式叠加 5 层 `voronoi(p+t)`，空间频率翻倍、振幅减半，时间频率用 1.5 倍错开，形成细胞组织的内外流动；`firePalette` 用温度和 RGB 波长近似把标量映射成黑红、橙黄和灰紫冷烟。主函数只是用单位射线方向采样这个三维纹理，并加入少量 hash dust 与 vignette。

质量边界：源码未见明确许可证，注释中说明 Voronoi 是 IQ 原始思路的改写，火焰调色来自 Hugo Elias 文章。适合做火焰/烟云程序纹理教材，但真实火焰章节还需要另列速度场、密度积分和光照案例。
