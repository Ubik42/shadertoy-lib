# Remnant X

```yaml
id: 4sjSW1
name: Remnant X
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4sjSW1
local_folder: assets/love-top-1000/000438-4sjSW1-Remnant_X
render_sample: artifacts/render-samples/4sjSW1-Remnant_X.png
deep_status: reviewed_visual_and_code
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

