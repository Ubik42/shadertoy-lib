# Waterfall - Procedural GFX

```yaml
id: ts2cWD
name: Waterfall - Procedural GFX
author: NuSan
source_url: https://www.shadertoy.com/view/ts2cWD
local_folder: assets/love-top-1000/000180-ts2cWD-Waterfall_-_Procedural_GFX
render_sample: artifacts/render-samples/ts2cWD-Waterfall_-_Procedural_GFX.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑白/棕褐色的 Escher《Waterfall》风格建筑：高架水渠、房屋、塔楼、水车和阶梯构成不可能几何。画面带有 executable graphics / 手绘版画的噪声笔触，颜色很克制，重点在结构和线稿质感。

## 代码理解

两 pass：Buffer A 做渐进采样并自反馈，Image pass 只读取 buffer 并做 `value.xyz / value.w` 的平均输出。Buffer A 每帧只更新 10 个横向 tile 中的一个，保存累积颜色和 sample count；鼠标点击或分辨率变化会清空累积。

几何是大型 SDF 组合。`pathpart`、`path`、`waterpath`、`pathtop` 组成反复旋转的水渠；`hou1` 造近处/远处房屋，`wheel` 造水车，`water` 造瀑布和水流，`stair`、`back`、`fore` 补背景和前景结构。`map` 把这些模块组合成 Escher 式不可能建筑。`trace` 做 sphere tracing，`normal` 用 6 次采样近似法线，`shadow` 做硬阴影。主循环最多 4 次反射 bounce，并用随机扰动、rough reflection、edge mask 和 `samp` 的噪声笔触函数把结果转成版画线稿。

## 重写简介

一个用 SDF 和渐进采样重现 Escher《Waterfall》的 procedural graphics shader。它把不可能几何拆成水渠、房屋、水车、瀑布、阶梯等 SDF 模块，利用固定正交构图和重复/旋转制造视觉悖论，再通过自反馈采样、阴影和噪声 stroke 做出 4k intro 式黑白插画质感。

## 可复用技巧

- 复杂静态插画可以用 buffer 分 tile 渐进渲染，降低单帧压力。
- 不可能几何依赖相机视角，SDF 模块可以在世界中“作弊”复制和裁切。
- 手绘/版画质感可以在照明值后加三向投影噪声 stroke，而不是建真实笔触几何。
- Image pass 只做累积平均，让 Buffer A 保持所有采样和清空逻辑。

## 局限

- 构图与固定相机强绑定，移动相机后不可能几何会露馅。
- SDF 参数大量手调，模块复用成本高。
- 渐进 tile 渲染意味着短时间预览会有噪声和未收敛区域。
