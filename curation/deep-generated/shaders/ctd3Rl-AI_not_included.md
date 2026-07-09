# AI not included

```yaml
id: ctd3Rl
name: AI not included
author: mrange
source_url: https://www.shadertoy.com/view/ctd3Rl
local_folder: assets/love-top-1000/000156-ctd3Rl-AI_not_included
render_sample: artifacts/render-samples/ctd3Rl-AI_not_included.png
deep_status: reviewed_visual_and_code_cc0
```

## 视觉判断

截图是深蓝背景中央一颗青绿色立体心形，外圈有蓝白粉色闪电/电弧环绕。心形表面有高光和暗边，整体像霓虹能量徽章。

## 代码理解

单 Image pass，源码标注 CC0。主体心形来自 IQ 的 2D heart SDF，`df(p)` 把坐标缩放和平移后调用 `heart`，`hf(p)` 则把距离转换成高度：`h=tanh_approx(-20*d)`，再按中心距离压低并用 `pmin(h,0)` 做平滑截断。`nf(p)` 对 height field 做差分，得到用于 2.5D 心形照明的法线。

`effect(p,pp)` 是最终合成。它计算心形距离、height、normal、固定 light position 和 eye ray，得到漫反射色 `dbcol`、specular `sbcol`。心形内部用 `smoothstep(0,-aa,d)` 从背景电弧混入实体心形材质，边缘用 `abs(d+0.01)-0.01` 混入更亮的 `fbcol`，形成描边发光。

电弧由 `lightning(pos, pp, offset)` 生成。函数用 simplex noise/fbm 构造两套随时间移动的标量场，然后通过 `offset*glow/divf(...)` 的倒数距离形式产生亮线。`offset` 来自心形 SDF 距离，因此电弧会贴近心形边缘。三次循环叠加不同相位颜色，形成彩色闪电。

最后通过 `aces_approx` tone mapping 和 `sqrt` gamma 输出，防止电弧过曝完全裁白。

## 重写简介

一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。

## 可复用技巧

- 2D SDF 可以转换成 height field，再用差分法线做立体徽章。
- 将距离场作为 lightning offset，可让电弧自然贴合轮廓。
- `tanh` 近似能把距离到高度的映射压在稳定范围。
- 强发光图案建议加 tone mapping，再做 gamma。

## 局限

- 心形只是 2.5D height field，不是真正可旋转 3D 模型。
- 闪电来自噪声等值线，缺少真实分叉拓扑控制。
- 作者自嘲式标题不是功能标记，分类时应按 2D SDF / neon lightning 处理。

## 二次复查记录

这条应放进“2D SDF 到 2.5D 徽章：height field 法线、霓虹边缘与噪声闪电”章节。`df` 先基于 IQ heart SDF 得到二维距离，`hf` 再用 `tanh_approx(-20*d)` 把距离转为高度，`nf` 对高度场做差分得到伪 3D 法线，因此心形能有漫反射和高光。

`effect` 的合成层次很清楚：心形内部按 SDF mask 混入实体材质，边缘用 `abs(d+0.01)-0.01` 生成发光描边，背景和边缘电弧由 `lightning` 提供。`lightning` 用 simplex/fbm 标量场和 `offset/divf(...)` 形式制造倒数亮线，offset 来自心形距离，所以闪电自然贴合轮廓。

教学上要忽略标题里的“AI”玩笑，把它按 CC0 的 SDF/霓虹技术案例处理。它适合说明 2D logo 如何通过高度场、法线和 tone mapping 获得立体感，但不应归为真正 3D 建模或物理电弧模拟。

## 后续复查重点

- 标签建议：2D SDF logo、height field normal、neon lightning、ACES tone mapping、CC0。
- 手册中建议画出 `heart SDF -> height -> normal -> material/lightning`。
- 可和 TextCandy 对比：两者都是短文字/图形徽章，本条更专注 SDF 高度场和电弧。

## 质量审计记录

审计结论：这是 CC0 的 2D SDF 到 2.5D 徽章案例。标题里的 AI 是玩笑，学习主题应归为 heart SDF、高度场法线、霓虹闪电和 tone mapping。

教学拆解应按 `heart SDF -> hf height -> nf normal -> material -> lightning` 讲：二维距离先通过 `tanh` 压成高度，差分得到伪 3D 法线；边缘和内部用 SDF mask 合成材质；`lightning` 用 fbm 标量场和倒数亮线贴合 SDF 轮廓；ACES 近似负责压住高光。

质量边界：心形不是可旋转实体，闪电也不是物理放电。手册中可把它作为 logo/徽章类 shader 的 CC0 可学样本。
