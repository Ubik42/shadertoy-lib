# Creation by Silexars

```yaml
id: XsXXDn
name: Creation by Silexars
author: Danguafer
source_url: https://www.shadertoy.com/view/XsXXDn
local_folder: assets/love-top-1000/001351-XsXXDn-Creation_by_Silexars
render_sample: artifacts/render-samples/XsXXDn-Creation_by_Silexars.png
deep_status: reviewed_visual_and_code_1k_optical_demoscene_quality
```

## 视觉判断

截图是黑底上的对称光学图案：中心有彩虹圆环和白色发光十字，左右上下有镜像的 RGB 光斑、弧形透镜光晕和衍射色散。画面像 1k demoscene intro 的镜头光斑/抽象光学实验。

上一轮机器分类把它归为基础片元着色，太粗了。视觉上它应归为“抽象光学 / 镜头光斑 / demoscene 极简代码”。

## 代码理解

单 Image pass，只有一个 `mainImage`。它的特色不是函数架构，而是高度压缩的表达式：通过坐标归一化、时间、三角函数、长度场和颜色通道偏移生成对称光斑。代码结构符合 1k intro 的写法：少函数、少命名、把效果压在一个片元表达里。

## 重写简介

一个极简 demoscene 风格的抽象光学 shader。它用很少的 GLSL 代码生成中心彩虹环、镜像光斑、RGB 色散和暗背景透镜弧线，重点展示“短代码如何通过坐标场和颜色通道偏移做出复杂光学错觉”。适合作为 code-golf shader、镜头光斑和对称构图样本。

## 可复用技巧

- 用 `length`、`sin/cos` 和坐标折叠做中心对称结构。
- RGB 通道轻微偏移可以制造色散/棱镜感。
- 黑底 + 高亮小面积发光是低成本提升视觉冲击力的办法。

## 局限

- 几乎没有可读结构，教学价值更多在“效果观察”，不在模块化代码。
- 这种压缩写法不适合直接作为可维护 shader 模板。

## 二次复查记录

这篇适合放在“短代码抽象光学 / demoscene 坐标折射”章节。它只有一个 3 次循环，却能生成彩虹圆环、中心十字、对称光斑和 RGB 色散。学习重点不是模块化工程，而是理解少量坐标变换如何放大成复杂视觉结构。

核心坐标从 `p=fragCoord.xy/r` 开始，先移动到屏幕中心并按宽高比修正；`l=length(p)` 得到到中心的半径。随后 `uv += p/l*(sin(z)+1.)*abs(sin(l*9.-z-z))` 把坐标沿径向推拉：`p/l` 是从中心向外的单位方向，`sin(l*9.-2z)` 在半径上形成环形波，时间项让这些环像透镜呼吸一样变化。

每个颜色通道单独循环一次，`z += .07` 让 R/G/B 使用略不同的时间相位。最后 `c[i]=.01/length(mod(uv,1.)-.5)` 把变形后的坐标折回 1x1 重复单元，并在单元中心制造反比亮点。三个通道的亮点位置轻微错开，就形成棱镜色散和光斑分裂；中心区域因为 `1/l` 式的径向项最强，所以自然聚成彩虹环和亮核。

这篇的独特亮点是“没有真实镜头模型，但有镜头错觉”。它不计算物理折射、衍射或 bloom，而是通过黑底、高动态范围小亮点、径向坐标扭曲和通道相位差，让人读成镜头光斑。手册中可把它和正式后处理 bloom/flare 样本区分：本篇是坐标场生成图案，不是对已有场景做屏幕空间光晕。

复用时适合借鉴三个方法：用 `length(p)` 做中心环，用 `mod()` 做重复焦点阵列，用 RGB 通道相位差做色散。它不适合作为可维护代码模板，但非常适合作为“如何用极少代码建立视觉复杂度”的反例/正例双重教学样本。

## 质量审计记录

本条应进入“性能/短代码/demoscene”路线，而不是作为普通 shader 入门。它几乎没有命名结构和模块分层，读代码时不能按 `map/shade/post` 的常规顺序拆；学习价值在于观察短代码如何用坐标场、径向推拉、`mod` 重复和 RGB 相位差制造复杂光学错觉。

教学上建议作为“效果转写”练习：先把压缩表达式展开成 `centeredUV`、`radius`、`radialWarp`、`cellCenterDistance`、`channelPhase` 等变量，再让学习者逐步关掉色散、重复单元、中心除法和时间相位，看画面如何退化。这样比直接讲原始短代码更有效。

它和正式后处理 lens flare/bloom 的区别要写清楚：本条不是从已有亮区扩散出光晕，而是直接生成抽象光学图案。前端分类可以放在“万花筒_镜像”或“发光抽象”，学习路线以 code-golf 和坐标变形为主。
