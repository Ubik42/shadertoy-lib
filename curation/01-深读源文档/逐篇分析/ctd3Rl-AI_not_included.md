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

## 简介

一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。

## 视觉理解

截图是深蓝背景中央一颗青绿色立体心形，外圈有蓝白粉色闪电/电弧环绕。心形表面有高光和暗边，整体像霓虹能量徽章。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，源码标注 CC0。主体心形来自 IQ 的 2D heart SDF，`df(p)` 把坐标缩放和平移后调用 `heart`，`hf(p)` 则把距离转换成高度：`h=tanh_approx(-20*d)`，再按中心距离压低并用 `pmin(h,0)` 做平滑截断。`nf(p)` 对 height field 做差分，得到用于 2.5D 心形照明的法线。

`effect(p,pp)` 是最终合成。它计算心形距离、height、normal、固定 light position 和 eye ray，得到漫反射色 `dbcol`、specular `sbcol`。心形内部用 `smoothstep(0,-aa,d)` 从背景电弧混入实体心形材质，边缘用 `abs(d+0.01)-0.01` 混入更亮的 `fbcol`，形成描边发光。

电弧由 `lightning(pos, pp, offset)` 生成。函数用 simplex noise/fbm 构造两套随时间移动的标量场，然后通过 `offset*glow/divf(...)` 的倒数距离形式产生亮线。`offset` 来自心形 SDF 距离，因此电弧会贴近心形边缘。三次循环叠加不同相位颜色，形成彩色闪电。

最后通过 `aces_approx` tone mapping 和 `sqrt` gamma 输出，防止电弧过曝完全裁白。

### 教学拆解建议

- 标签建议：2D SDF logo、height field normal、neon lightning、ACES tone mapping、CC0。
- 手册中建议画出 `heart SDF -> height -> normal -> material/lightning`。
- 可和 TextCandy 对比：两者都是短文字/图形徽章，本条更专注 SDF 高度场和电弧。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：2D 形状函数、mask 与抗锯齿、法线、阴影、AO 与基础光照、Bloom、景深、运动模糊、色调映射与风格化后期。难度 3，定位：核心样本。

学习说明：

一个 CC0 的霓虹心形 shader。它把 2D heart SDF 转为高度场做伪 3D 法线照明，并用沿 SDF 边缘的 fbm 倒数场生成彩色闪电，最后用 ACES 近似压高光。

学习要点：
- 2D SDF 可以转换成 height field，再用差分法线做立体徽章。
- 将距离场作为 lightning offset，可让电弧自然贴合轮廓。
- `tanh` 近似能把距离到高度的映射压在稳定范围，让心形从平面 logo 变成 2.5D 徽章。
- 强发光图案建议加 tone mapping，再做 gamma。
- 标题里的 AI 是玩笑，学习主题应按 heart SDF、高度场法线、霓虹闪电和 ACES 高光压缩处理。
- 源码 CC0，适合作为 2D SDF logo 改写实验样本。

练习方向：
- 第一阶段写 2D heart SDF。用 `smoothstep` 把内部填充、边缘描边和背景分层，单独输出距离场灰度图、边界线、内外 mask 和描边宽度。先把 logo 形体作为纯 2D 图案讲清楚。
- 第二阶段转成 height field。把 SDF 距离通过 `tanh(-k*d)` 转成高度，再用中心差分得到伪 3D 法线，比较不同 `k` 对徽章厚度、边缘坡度、中心平坦度和高光位置的影响。
- 第三阶段做徽章材质。用固定光照给心形加 diffuse、specular、暗边、青绿色底色和边缘 rim，并保留平面 logo 版、纯高度版和完整材质版作对照。学习者要看到 2.5D 立体感来自高度场法线。
- 第四阶段生成贴轮廓电弧。写 `lightning(pos, offset)`，用 simplex/fbm 和倒数亮线生成电弧，让 offset 来自心形距离，使电弧贴近轮廓。单独输出电弧密度、颜色相位和距离偏移。
- 第五阶段叠多相位彩色 glow。分别控制红、蓝、青等电弧相位，比较单色、双色、三色和随机色版本，记录霓虹感与脏色混合的边界。轮廓电弧应服务徽章，而不是淹没主体。
- 第六阶段处理高光动态范围。叠加边缘 glow、ACES tone mapping、gamma 和暗角，对比无 tone mapping、clamp、Reinhard 和 ACES 的高光细节。强发光 logo 很适合教学 tone mapping。
- 第七阶段做 logo 迁移。把 heart SDF 替换成星形、圆形徽章、文字首字母和图标轮廓，复用 height field、法线、轮廓电弧和 tone mapping，验证它是 2D SDF logo 管线。
- 第八阶段写标题纠偏。标题里的 AI 是玩笑；它是 CC0 的 2D SDF logo/徽章案例，不是 AI 主题、真实 3D 物体或物理放电模拟。

### 学习拆解与前端展示补充

- 增加 heart-SDF-to-height pipeline。显示 2D heart distance、inside/outside mask、`tanh(-k*d)` height、差分法线、漫反射和高光。
- 做 lightning-offset inspector。展示 SDF 距离作为 offset、simplex/fBM 标量场、倒数亮线、贴轮廓电弧、三相位彩色 glow 和噪声相位。
- 建 badge-material stack。分层显示青绿色实体、边缘描边、rim、specular、背景、电弧、ACES、gamma 和暗角。
- 做 logo-migration lab。将同一 height+lightning 管线迁移到星形、字母、圆形徽章和图标轮廓，验证它是 SDF logo 技法。
- 前端展示建议：提供 SDF/height/normal split、lightning density overlay、edge-glow controls、tone-mapping comparison、logo-shape swapper、CC0 badge 和“标题 AI 是玩笑；2.5D SDF 徽章非 AI/真实放电模拟”提示。

## 其他信息

### 可复用技巧

- 2D SDF 可以转换成 height field，再用差分法线做立体徽章。
- 将距离场作为 lightning offset，可让电弧自然贴合轮廓。
- `tanh` 近似能把距离到高度的映射压在稳定范围。
- 强发光图案建议加 tone mapping，再做 gamma。

### 局限

- 心形只是 2.5D height field，不是真正可旋转 3D 模型。
- 闪电来自噪声等值线，缺少真实分叉拓扑控制。
- 作者自嘲式标题不是功能标记，分类时应按 2D SDF / neon lightning 处理。

### 二次复查记录

这条应放进“2D SDF 到 2.5D 徽章：height field 法线、霓虹边缘与噪声闪电”章节。`df` 先基于 IQ heart SDF 得到二维距离，`hf` 再用 `tanh_approx(-20*d)` 把距离转为高度，`nf` 对高度场做差分得到伪 3D 法线，因此心形能有漫反射和高光。

`effect` 的合成层次很清楚：心形内部按 SDF mask 混入实体材质，边缘用 `abs(d+0.01)-0.01` 生成发光描边，背景和边缘电弧由 `lightning` 提供。`lightning` 用 simplex/fbm 标量场和 `offset/divf(...)` 形式制造倒数亮线，offset 来自心形距离，所以闪电自然贴合轮廓。

教学上要忽略标题里的“AI”玩笑，把它按 CC0 的 SDF/霓虹技术案例处理。它适合说明 2D logo 如何通过高度场、法线和 tone mapping 获得立体感，但不应归为真正 3D 建模或物理电弧模拟。

### 质量审计记录

审计结论：这是 CC0 的 2D SDF 到 2.5D 徽章案例。标题里的 AI 是玩笑，学习主题应归为 heart SDF、高度场法线、霓虹闪电和 tone mapping。

教学拆解应按 `heart SDF -> hf height -> nf normal -> material -> lightning` 讲：二维距离先通过 `tanh` 压成高度，差分得到伪 3D 法线；边缘和内部用 SDF mask 合成材质；`lightning` 用 fbm 标量场和倒数亮线贴合 SDF 轮廓；ACES 近似负责压住高光。

质量边界：心形不是可旋转实体，闪电也不是物理放电。手册中可把它作为 logo/徽章类 shader 的 CC0 可学样本。
