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

## 视觉判断

截图是一个巨大的分形机械/残骸城市峡谷，画面两侧有密集金属块、孔洞和橙色板片，中心通向远处亮光。它像飞入科幻机器内部或废墟空间，细节非常密集。

## 代码理解

Image pass 是 Mandelbox/boxplorer 风格的分形距离估计。`Map` 对四维点反复 clamp-fold、球形 inversion、scale + translate，得到分形距离。`Scene` 用距离估计 raymarch，并在命中后用 `BinarySubdivision` 二分细化表面，避免分形表面漏掉。

`Colour` 用 orbit trap 生成材质色，`renderColour` 计算法线、点光/太阳光、阴影和高光。`Scene` 同时累积 near-surface glow。相机沿 `CameraPath` 飞行，鼠标 x 可以 time warp。Sound pass 是完整的合成音乐：bass、kick、snare、cymbals、lead。

## 重写简介

一个带音乐的分形机械飞行场景。它用 Mandelbox 类折叠/反演距离估计生成无限复杂残骸结构，用二分细化提高命中精度，再叠加 orbit-trap 材质、双光源阴影、近表面 glow 和程序合成音乐，形成高密度科幻峡谷。

## 可复用技巧

- 分形距离场命中后加二分细化，可以改善薄结构表面精度。
- orbit trap 是给抽象分形上色的关键。
- near-surface glow 能把密集分形从黑暗里提出来。

## 局限

- 细节来自分形，结构不可语义化编辑。
- 采样和后处理较重，批量渲染成本高。
- 许可证为 CC BY-NC-SA，后续用途要过滤。

## 二次复查记录

这篇适合放在“分形距离估计 / demoscene 飞行场景 / Sound pass 配乐”的综合章节。它的核心是 Mandelbox 风格折叠：`Map()` 把 `pos` 扩展成 `vec4(p,1)`，9 次执行 box fold、sphere inversion、scale + translate，最后用 `p.w` 缩放得到距离估计。

`Scene()` 是学习分形 raymarch 的重点。它从一个带纹理扰动的初始 `t` 出发，最多 100 步前进；如果 `h<0.0005` 就记录上一段和当前段，再交给 `BinarySubdivision()` 做 6 次二分细化。这个结构说明非严格距离估计的分形场景为什么常需要命中后细化。

材质来自 orbit trap。`Colour()` 重复一部分折叠过程，记录 `trap=min(trap,r2)`，再把最终 `log(dot(p,p))` 和 `sqrt(trap)` 映射到三组材质色。它不是给“物体表面贴图”，而是用迭代轨迹给分形内部结构上色。

画面气氛由三层组成：`renderColour()` 做分形法线、spot/sun 双光、shadow 和高光；`Scene()` 同时累计 near-surface glow；`mainImage()` 的 `CameraPath()` 让镜头在分形内部穿行，鼠标 x 还能 time warp。Sound pass 则合成 bass、kick、snare、cymbal 和 lead，其中 lead 用 `Tract()` 模拟元音/formant，和视觉的机械残响很匹配。

手册中应把它和 `Menger Journey` 对照：Menger 更适合讲规则建筑折叠，Remnant X 更适合讲 Mandelbox 式折叠、orbit trap 上色、glow 和配乐整合。

## 后续复查重点

- 前端源码重点跳转 `Map()`、`Scene()`、`BinarySubdivision()`、`Colour()`、Sound pass 的 `Lead()`。
- 可以补“分形 distance estimate 为什么要二分细化”的小节。
- 许可为 CC BY-NC-SA，教学引用和工程复用要分开标记。

## 质量审计记录

这篇应归到“Mandelbox 分形飞行 / orbit trap 上色 / 视觉与 Sound pass 整合”。它不是普通科幻城市或机械模型；密集残骸感来自分形折叠和反演，而不是可编辑的建筑模块。本地样张中两侧高密度机械块、中心峡谷和强光远景都来自这套分形距离估计。

源码证据很明确。`Map()` 把位置扩展为 `vec4(pos,1)`，多次执行 box fold、sphere inversion、scale + translate，并用 `p.w` 得到距离估计；`Scene()` 最多 100 步 march，命中后用 `BinarySubdivision()` 六次二分细化，这是分形距离估计不稳定时的关键补偿；`Colour()` 通过 orbit trap `trap=min(trap,r2)` 和最终 `log(dot(p,p))` 给分形结构上色。`Scene()` 同时累积 near-surface glow，`renderColour()` 负责双光源、阴影和高光。

Sound pass 不是外部音频，而是完整程序合成：`Bass()`、`Kick()`、`Snare()`、`Cymbals()`、`Lead()`，其中 `Lead()` 使用 `Tract()` 做类似 formant 的音色。源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported；学习时可重点拆分“分形距离估计、二分细化、orbit trap、glow、配乐同步”，复用时遵守非商用和相同方式共享限制。
