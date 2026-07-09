# kali-traps d

```yaml
id: 4lX3RB
name: kali-traps d
author: bergi
source_url: https://www.shadertoy.com/view/4lX3RB
local_folder: assets/love-top-1000/000132-4lX3RB-kali-traps_d
thumbnail: assets/love-top-1000/000132-4lX3RB-kali-traps_d/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kali_traps_agplv3
draft_source: curation/generated/shaders/4lX3RB-kali-traps_d.md
```

## 视觉判断

画面是黑白灰为主的 Kali-set 分形纹理，局部像半透明泡状细胞、褶皱皮肤和岩石断面。它不是单一硬表面，而是沿相机路径穿过分形体积时积累出的 surface trap 亮度。

原始标签包括：3d, raymarching, fractal, volume, kali, blackwhite, hybrid。原始描述说明它展示同一参数集里不同地理位置的形状和尺度关系，并强调结果可能非常依赖浮点精度。源码内写明 License aGPLv3。

## 代码理解

这是单 Image pass，无外部输入。`kali(p)` 是核心迭代：循环 31 次执行 `p = abs(p) / dot(p,p)`，累积 `average += vec4(p, mag)`，再减去固定偏移 `vec3(.5,.5,1.1)`。返回值包括最终 `p` 和 `mag`，全局 `average` 用来做 trap 分类。

`ray_color(pos, dir, stp)` 做 40 步体积 march。每步计算 `kali(p)`，用 `pick = abs(k.x - .9)` 作为表面 trap 距离，`mx = smoothstep(0.02, 0., abs(average.y-.448))` 作为局部形态分支。亮度 `bright = 1/(1 + pick * ... * 200)`，并将 `mx` 映射到偏红或灰白的颜色差异。

`path(ti, pid)` 手工给出 4 组观察位置，每组只做很小的正弦偏移。`mainImage()` 用 `pid = ti/3. + uv.x` 让不同屏幕横向区域和时间切换不同分形位置，再用 `path(ti+0.3) - path(ti)` 得到前向方向，构造相机矩阵。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

## 重写简介

一个以 Kali-set surface trap 为主体的体积穿行样本。它适合学习如何不求精确 SDF，而是沿射线密集采样分形 trap 值，把“接近某个分形状态”的程度渲染成纹理和体积亮度。

## 可复用技巧

- 分形迭代中的中间平均值可以作为形态分类和着色依据。
- Surface trap 的 `abs(value-target)` 可直接转成亮度，不一定要形成严格距离场。
- 手工 path 对分形探索很实用，因为有趣结构常出现在少数参数位置。
- 小步长 clamp 能保证高频分形区域不会一次跨过亮带。

## 局限

- 作者注释已提示浮点精度敏感，不同 GPU 或精度设置可能改变细节。
- 不是物理体积，也没有真实表面法线、阴影或材质。
- 源码为 aGPLv3，复用时需要按对应开源协议处理。

## 后续复查重点

- 前端主题补充 `kali-set`, `surface-trap`, `volume-fractal`, `agplv3`。
- 与 Night's Backbone、其它 Kali / Mandelbox 类条目建立交叉引用。
- 后续可把 `kali()` 与 `ray_color()` 的 trap 流程拆成教学图。

## 二次复查记录

这条适合放在“fractal trap 体积采样”的章节。`kali(p)` 每轮执行 `p = abs(p)/dot(p,p)` 再减偏移，31 次后得到 Kali-set 的局部状态；它同时把每轮的 `vec4(p, mag)` 累到全局 `average`，后续用这个平均值判断局部形态。学习重点是：分形迭代的中间量本身就可以成为材质和分类信号。

`ray_color()` 不是标准 SDF raymarch。它沿射线做小步体积采样，每步用 `pick = abs(k.x-.9)` 表示当前点离某个 trap 条件有多近，再用 `bright = 1/(1+pick*...*200)` 转成亮度。`mx = smoothstep(0.02,0.,abs(average.y-.448))` 则把一部分形态染成偏红/灰白差异。这里的“表面”只是 trap 值接近目标时出现的亮带。

教学时可以让学习者先把 `kali()` 画成二维切片，再看 `ray_color()` 如何把 trap 接近度积成体积纹理。它适合和 Mandelbox/SDF fractal 对照：有些分形 shader 追求距离估计和表面法线，这条更像穿过分形状态场。源码是 aGPLv3，手册中应作为算法阅读和协议意识案例。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/4lX3RB-kali-traps_d.md`
- Local folder: `assets/love-top-1000/000132-4lX3RB-kali-traps_d`
- Thumbnail: `assets/love-top-1000/000132-4lX3RB-kali-traps_d/thumbnail.jpg`

## 质量审计记录

审计结论：这是 aGPLv3 的 Kali-set surface trap 体积采样案例，应放在 geometry.space-repetition-folding / fractal trap volume 节点。它不是严格 SDF fractal，也不是物理体积，而是沿射线采样分形迭代状态场，把接近 trap 条件的位置积成亮带和半透明纹理。

教学拆解应先孤立 `kali(p)`：反复执行 `abs(p)/dot(p,p)` 和偏移，让点在折叠反演系统里演化；每轮累积 `average`，说明分形中间状态可以作为形态分类和着色信号。`ray_color()` 再沿 ray 做固定步采样，用 `abs(k.x-.9)` 这类 trap 距离转亮度，用 `average.y` 的阈值把局部结构染成不同灰红区域。它最适合讲“分形表面不是一定来自距离估计，也可以来自状态接近度”。

质量边界：作者已提示浮点精度敏感，不同 GPU 可能出现细节差异；协议为 aGPLv3，适合做算法阅读和学习归档。手册中应和 Mandelbox/SDF fractal 分开，突出 trap-volume 的路径。
