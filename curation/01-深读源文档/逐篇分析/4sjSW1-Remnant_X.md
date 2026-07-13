# Remnant X

```yaml
id: 4sjSW1
name: Remnant X
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4sjSW1
local_folder: assets/love-top-1000/000438-4sjSW1-Remnant_X
render_sample: artifacts/render-samples/4sjSW1-Remnant_X.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_mandelbox_music_flight_quality
```

## 简介

一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。

## 视觉理解

截图是一个巨大的分形机械/残骸城市峡谷，画面两侧有密集金属块、孔洞和橙色板片，中心通向远处亮光。它像飞入科幻机器内部或废墟空间，细节非常密集。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 是 Mandelbox/boxplorer 风格的分形距离估计。`Map` 对四维点反复 clamp-fold、球形 inversion、scale + translate，得到分形距离。`Scene` 用距离估计 raymarch，并在命中后用 `BinarySubdivision` 二分细化表面，避免分形表面漏掉。

`Colour` 用 orbit trap 生成材质色，`renderColour` 计算法线、点光/太阳光、阴影和高光。`Scene` 同时累积 near-surface glow。相机沿 `CameraPath` 飞行，鼠标 x 可以 time warp。Sound pass 是完整的合成音乐：bass、kick、snare、cymbals、lead。

### 教学拆解建议

- 前端源码重点跳转 `Map()`、`Scene()`、`BinarySubdivision()`、`Colour()`、Sound pass 的 `Lead()`。
- 可以补“分形 distance estimate 为什么要二分细化”的小节。
- 许可为 CC BY-NC-SA，教学引用和工程复用要分开标记。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、音频、鼠标、键盘与交互控制。难度 5，定位：进阶样本。

学习说明：

一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。

学习要点：
- Mandelbox 类场景的复杂度来自 box fold、sphere inversion、scale 和 translate 的重复迭代，不是手工建模的机械城市。
- 分形距离估计常常不够严格，命中后用二分细化能改善薄结构和高频表面的交点精度。
- Orbit trap 上色把迭代轨迹转成材质信息，适合给抽象分形赋予金属、岩石或残骸般的局部变化。
- Near-surface glow 可以在 raymarch 过程中顺手累积，把密集分形的边缘从暗部提出来，增强峡谷纵深。
- Sound pass 是程序合成配乐，不是外部 musicstream；这类 demo 要同时看镜头路径、视觉节奏和音频结构。

练习方向：
- 第一阶段建立 Mandelbox DE 基线。实现 box fold、sphere inversion、scale/translate，输出灰度距离、步数图、逃逸/命中状态和估计误差。
- 第二阶段调折叠参数。分别改变 scale、translate、box fold 范围和 sphere inversion 半径，观察残骸密度、峡谷宽度和机械感如何变化。
- 第三阶段加入二分细化。raymarch 命中后做 4 到 6 次 binary subdivision，对比薄结构边缘、深处峡谷表面和相机运动闪烁是否改善。
- 第四阶段使用 orbit trap 上色。记录迭代中最小半径、坐标范围或轴向距离，把它映射成金属、岩石、残骸等两到三种材质色。
- 第五阶段累积 near-surface glow。marching 过程中记录接近表面的 glow，观察它如何把分形峡谷从黑背景分离出来，以及过强 glow 如何抹掉结构。
- 第六阶段加入双光源和阴影。分别开关主光、辅光、阴影和高光，检查分形细节在光照下是否仍可读。
- 第七阶段整合镜头与 Sound pass。写固定飞行路径，再加入程序鼓点/Lead 或时间同步参数，学习分形、镜头和配乐如何共同组织 demo。
- 第八阶段写复用边界。保留 CC BY-NC-SA 许可和结构不可语义化编辑说明；它适合分形氛围场景，不适合需要可控建模的机械城市。
- 增加 Mandelbox iteration debugger。逐轮显示 box fold、sphere inversion、scale/translate 后的位置长度、`p.w` 和估计距离，说明机械残骸密度来自迭代轨迹。
- 做 binary subdivision 对照。关闭/开启二分细化并记录薄结构命中、边缘闪烁、深峡谷漏步和步数变化，解释非严格 DE 为什么需要命中后修正。
- 建 orbit trap 材质面板。显示 `trap`、`log(dot(p,p))`、三组材质色和最终混合，帮助读者理解抽象分形如何获得金属/残骸色块。
- 做视觉与 Sound pass 时间轴。标出 CameraPath 关键位置、near-surface glow 强度、鼓点/lead 段落和画面节奏，按 demo 作品而不是静态分形图阅读。
- 前端展示建议：提供 DE iteration、march steps、binary refine compare、orbit trap color、glow layer、sound timeline 和 CC BY-NC-SA 复用提示。

## 其他信息

### 可复用技巧

- 分形距离场命中后加二分细化，可以改善薄结构表面精度。
- orbit trap 是给抽象分形上色的关键。
- near-surface glow 能把密集分形从黑暗里提出来。

### 局限

- 细节来自分形，结构不可语义化编辑。
- 采样和后处理较重，批量渲染成本高。
- 许可证为 CC BY-NC-SA，后续用途要过滤。

### 二次复查记录

这篇适合放在“分形距离估计 / demoscene 飞行场景 / Sound pass 配乐”的综合章节。它的核心是 Mandelbox 风格折叠：`Map()` 把 `pos` 扩展成 `vec4(p,1)`，9 次执行 box fold、sphere inversion、scale + translate，最后用 `p.w` 缩放得到距离估计。

`Scene()` 是学习分形 raymarch 的重点。它从一个带纹理扰动的初始 `t` 出发，最多 100 步前进；如果 `h<0.0005` 就记录上一段和当前段，再交给 `BinarySubdivision()` 做 6 次二分细化。这个结构说明非严格距离估计的分形场景为什么常需要命中后细化。

材质来自 orbit trap。`Colour()` 重复一部分折叠过程，记录 `trap=min(trap,r2)`，再把最终 `log(dot(p,p))` 和 `sqrt(trap)` 映射到三组材质色。它不是给“物体表面贴图”，而是用迭代轨迹给分形内部结构上色。

画面气氛由三层组成：`renderColour()` 做分形法线、spot/sun 双光、shadow 和高光；`Scene()` 同时累计 near-surface glow；`mainImage()` 的 `CameraPath()` 让镜头在分形内部穿行，鼠标 x 还能 time warp。Sound pass 则合成 bass、kick、snare、cymbal 和 lead，其中 lead 用 `Tract()` 模拟元音/formant，和视觉的机械残响很匹配。

手册中应把它和 `Menger Journey` 对照：Menger 更适合讲规则建筑折叠，Remnant X 更适合讲 Mandelbox 式折叠、orbit trap 上色、glow 和配乐整合。

### 质量审计记录

这篇应归到“Mandelbox 分形飞行 / orbit trap 上色 / 视觉与 Sound pass 整合”。它不是普通科幻城市或机械模型；密集残骸感来自分形折叠和反演，而不是可编辑的建筑模块。本地样张中两侧高密度机械块、中心峡谷和强光远景都来自这套分形距离估计。

源码证据很明确。`Map()` 把位置扩展为 `vec4(pos,1)`，多次执行 box fold、sphere inversion、scale + translate，并用 `p.w` 得到距离估计；`Scene()` 最多 100 步 march，命中后用 `BinarySubdivision()` 六次二分细化，这是分形距离估计不稳定时的关键补偿；`Colour()` 通过 orbit trap `trap=min(trap,r2)` 和最终 `log(dot(p,p))` 给分形结构上色。`Scene()` 同时累积 near-surface glow，`renderColour()` 负责双光源、阴影和高光。

Sound pass 不是外部音频，而是完整程序合成：`Bass()`、`Kick()`、`Snare()`、`Cymbals()`、`Lead()`，其中 `Lead()` 使用 `Tract()` 做类似 formant 的音色。源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported；学习时可重点拆分“分形距离估计、二分细化、orbit trap、glow、配乐同步”，复用时遵守非商用和相同方式共享限制。
