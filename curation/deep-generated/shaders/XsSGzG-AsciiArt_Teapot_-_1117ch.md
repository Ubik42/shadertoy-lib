# AsciiArt Teapot -  1117ch

```yaml
id: XsSGzG
name: AsciiArt Teapot -  1117ch
author: iapafoto
source_url: https://www.shadertoy.com/view/XsSGzG
local_folder: assets/love-top-1000/000153-XsSGzG-AsciiArt_Teapot_-_1117ch
render_sample: artifacts/render-samples/XsSGzG-AsciiArt_Teapot_-_1117ch.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是灰色背景中的红色 Utah teapot。外形圆润，壶身、壶盖和把手都可辨认，边缘带轻微阴影和高光。标题虽然叫 ASCIIArt，但当前画面主要呈现为代码高尔夫式 SDF teapot 渲染。

## 代码理解

这是高度压缩的单 Image pass。源码用宏把控制点和几何计算挤在一起，`T` 数组存储轮廓/控制点数据，`A(i)` 从整数中解码二维点。`B(i)` 根据相邻控制点计算一段二次曲线/轮廓到当前点的距离，并把最近参数写入全局 `K`。

`M(p)` 是主距离函数：先平移缩放，再用多段 `B(i)` 组合壶身轮廓、口沿、盖子和把手，局部还通过旋转/归一化让二维轮廓绕轴形成三维 teapot。主函数设置相机，支持用鼠标控制竖直视角，raymarch 最多 99 步。命中后用四点差分估算法线，再做一轮简化软阴影和高光。

最终颜色通过背景灰、漫反射和镜面项混合，形成红色茶壶。代码目标明显是用很少字符表达完整模型，因此牺牲了可读性。

## 重写简介

一个 code-golf 风格 Utah teapot SDF。它把茶壶轮廓压进整数数组，再用少量宏解码距离函数、raymarch、法线、阴影和红色材质。

## 可复用技巧

- 旋转体对象可以用二维轮廓距离生成，大幅减少建模数据量。
- 整数打包控制点适合 shader toy/code golf，但需要额外文档说明编码。
- 命中后只做有限差分法线和少量阴影迭代，就能得到可读的产品轮廓。

## 局限

- 源码极度压缩，变量语义弱，不适合作为可维护工程模板。
- 模型为固定茶壶，控制点数据没有通用编辑接口。
- 注释标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，复用需核对授权。

## 二次复查记录

这篇应放在“数据压缩建模/code-golf SDF”的学习单元。它不是 ASCII 渲染教程，当前可见画面核心是把 Utah teapot 的二维轮廓压进整数常量，再通过旋转体和局部距离组合生成三维茶壶。学习价值在于理解“复杂模型不一定来自 mesh 或纹理，也可以来自一串被编码的控制点和一套距离函数解释器”。

源码极短但信息密度很高：`A(i)` 从整数数组里解码控制点，`B(i)` 评估轮廓曲线到当前点的最近距离，`M(p)` 把壶身、壶嘴、把手、盖子等部分组合成主距离。为了省字符，它牺牲了变量名、结构和可编辑性；因此教学时不应让学习者直接模仿压缩写法，而应先把它还原成“控制点表 -> 轮廓距离 -> 旋转/组合 -> raymarch -> 法线/阴影”的清晰管线。

独特亮点是它把“几何数据”和“渲染器”塞进一个单 pass。对比普通 SDF demo 里手写球、盒、圆环，这里真正有一个可识别的经典模型，说明距离场并不只能画抽象形体。它适合作为讲解“程序资产压缩”的样本，和 Gabor 人像、压缩字体、ASCII teapot 这类“常量表驱动的图像/几何重建”放在同一章。

## 后续复查重点

- 尝试把 `A/B/M` 还原成带语义变量的教学版伪代码。
- 和真正 ASCII 后处理案例分开，避免标题误导分类。
- 补一节“旋转体 SDF 如何从 2D 轮廓生成 3D 对象”。
