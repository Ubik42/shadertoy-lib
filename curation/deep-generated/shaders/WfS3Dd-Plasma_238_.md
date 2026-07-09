# Plasma [238]

```yaml
id: WfS3Dd
name: Plasma [238]
author: Xor
source_url: https://www.shadertoy.com/view/WfS3Dd
local_folder: assets/love-top-1000/000150-WfS3Dd-Plasma_238_
thumbnail: assets/love-top-1000/000150-WfS3Dd-Plasma_238_/thumbnail.jpg
render_sample: artifacts/render-samples/WfS3Dd-Plasma_238_.png
deep_status: reviewed_visual_and_code
draft_source: curation/generated/shaders/WfS3Dd-Plasma_238_.md
```

## 视觉判断

本地截图显示为一个球状 plasma 能量体：黑色背景中有红橙与蓝 cyan 两股亮带，沿近似球形边界扭曲流动，中部保持暗色。画面不是物理流体模拟，而是 code-golf 风格的迭代坐标扭曲和调色结果。

这个 shader 适合归入 space-energy、visual-composition、optimization-code-golf 和 patterns-geometry。它的价值不在工程可读性，而在展示极短代码如何用几行向量表达式构造强烈的能量球视觉。

## 代码理解

单 Image pass，无纹理和 buffer。`mainImage` 里把屏幕坐标中心化并按高度校正宽高比，`z` 用 `4.0 - 4.0*abs(0.7-dot(p,p))` 形成类似球体截面的深度权重，越接近指定半径越容易产生亮边。

变量 `f` 是流动坐标，初始值来自 `p*z`。循环 8 次，每次把 `(sin(f)+1).xyyx * abs(f.x-f.y)` 累加进颜色，同时用 `cos(f.yx*i.y+i+iTime)/i.y + 0.7` 改写 `f`。这里没有显式噪声函数，流动感来自正弦/余弦的相互反馈、迭代次数和时间项。

最后用 `tanh(7.0*exp(...)/O)` 做强压缩调色和边缘衰减。这个写法会把累积颜色的倒数关系转成高亮曲线，所以亮带集中在坐标扭曲产生强梯度的位置。

## 重写简介

Plasma [238] 是一个短代码 plasma 能量球案例。它用中心化坐标、球形深度权重、8 次三角函数反馈迭代和 `tanh/exp` 调色，在单 pass 中生成红蓝双色的流动亮带。适合作为“少量代码生成强风格抽象能量效果”的学习样本。

## 可复用技巧

- 用 `dot(p,p)` 构造径向权重，可以快速得到球形或环形的视觉约束。
- 坐标反馈不一定要用 noise，三角函数互相喂入也能生成 fluid-like 的流动纹理。
- `abs(f.x-f.y)` 可以把两个坐标分量的差异转成亮线或能量脊。
- `tanh` 适合压缩高动态范围，让短代码产生类似 tone mapping 的柔和高光。
- code-golf shader 可读性弱，整理知识库时要把变量语义重新展开。

## 局限

- 代码高度压缩，变量复用多，不适合作为工程结构模板。
- 没有真实体积、粒子或流体状态，不能按物理模拟理解。
- 没有明确的源码许可证标记，作为改写参考时应保留来源链接并避免直接复制表达式。
- 本条目已完成源码和本地截图复核；后续如做二次分析，可重点拆 `tanh/exp` 调色对亮带分布的影响。

## 复核证据

- 本地截图：`artifacts/render-samples/WfS3Dd-Plasma_238_.png`
- 本地源码：`assets/love-top-1000/000150-WfS3Dd-Plasma_238_/image.glsl`
- Pass：single image pass，无外部输入。

## 二次复查记录

这篇适合放在“短代码能量图案/三角函数反馈”的学习单元。它没有噪声函数、没有体积积分、没有真正球体几何，球感来自 `dot(p,p)` 生成的径向权重，流动感来自 8 次正弦/余弦坐标反馈。学习时要先把它从“plasma 球”还原成“径向 mask + 迭代坐标场 + 高动态调色”。

代码最值得拆的是最后一行 `tanh(7.*exp(...)/O)`。前面的循环把颜色累积到 `O`，同时 `abs(f.x-f.y)` 把坐标差异转成亮脊；最后用 `exp` 和除法把某些区域推到很高亮，再用 `tanh` 压回可显示范围。这说明很多 code-golf 视觉不是单个公式直观画出来的，而是通过非线性曝光把数值分布重新拉开。

这篇也适合作为“可读性还原”练习。原代码 238 字符左右，但教学版应该把 `p`、`z`、`f`、`O` 拆成 uv、radialWeight、flowCoord、accumColor，让读者看到短代码背后的结构，而不是只欣赏压缩技巧。

## 后续复查重点

- 写一个变量语义展开版，用于教学手册解释 code-golf shader。
- 和 `70s Melt` 对比：两者都是迭代坐标反馈，但一个直接调色，一个用径向 mask 和 HDR 压缩成能量球。
- 进一步复查 `tanh/exp` 调色如何影响红蓝亮带位置。

## 质量审计记录

审计结论：这是 code-golf 风格的短代码 plasma 能量体，源码没有明确统一许可证。它应放在“三角函数反馈/抽象能量图案”章节，重点是还原压缩变量背后的结构。

教学拆解应把 238 字符写法展开成四个概念：中心化 uv、由 `dot(p,p)` 得到的径向权重、8 次正弦/余弦反馈形成的 flow coordinate、以及 `exp/tanh` 曝光压缩。这样读者能理解球感和流动感都来自屏幕空间数值场，不是真实体积或粒子。

质量边界：代码可读性低，不适合作为工程模板；视觉是经验调色结果。手册中应把它与 `70s Melt` 放成坐标反馈对照案例，并提供语义变量版。
