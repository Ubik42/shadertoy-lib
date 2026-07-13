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
```

## 简介

一个以 Kali-set surface trap 为主体的体积穿行样本。它适合学习如何不求精确 SDF，而是沿射线密集采样分形 trap 值，把“接近某个分形状态”的程度渲染成纹理和体积亮度。

## 视觉理解

画面是黑白灰为主的 Kali-set 分形纹理，局部像半透明泡状细胞、褶皱皮肤和岩石断面。它不是单一硬表面，而是沿相机路径穿过分形体积时积累出的 surface trap 亮度。

原始标签包括：3d, raymarching, fractal, volume, kali, blackwhite, hybrid。原始描述说明它展示同一参数集里不同地理位置的形状和尺度关系，并强调结果可能非常依赖浮点精度。源码内写明 License aGPLv3。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，无外部输入。`kali(p)` 是核心迭代：循环 31 次执行 `p = abs(p) / dot(p,p)`，累积 `average += vec4(p, mag)`，再减去固定偏移 `vec3(.5,.5,1.1)`。返回值包括最终 `p` 和 `mag`，全局 `average` 用来做 trap 分类。

`ray_color(pos, dir, stp)` 做 40 步体积 march。每步计算 `kali(p)`，用 `pick = abs(k.x - .9)` 作为表面 trap 距离，`mx = smoothstep(0.02, 0., abs(average.y-.448))` 作为局部形态分支。亮度 `bright = 1/(1 + pick * ... * 200)`，并将 `mx` 映射到偏红或灰白的颜色差异。

`path(ti, pid)` 手工给出 4 组观察位置，每组只做很小的正弦偏移。`mainImage()` 用 `pid = ti/3. + uv.x` 让不同屏幕横向区域和时间切换不同分形位置，再用 `path(ti+0.3) - path(ti)` 得到前向方向，构造相机矩阵。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | - |

### 教学拆解建议

- 前端主题补充 `kali-set`, `surface-trap`, `volume-fractal`, `agplv3`。
- 与 Night's Backbone、其它 Kali / Mandelbox 类条目建立交叉引用。
- 后续可把 `kali()` 与 `ray_color()` 的 trap 流程拆成教学图。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个以 Kali-set surface trap 为主体的体积穿行样本。它适合学习如何不求精确 SDF，而是沿射线密集采样分形 trap 值，把“接近某个分形状态”的程度渲染成纹理和体积亮度。

学习要点：
- 这篇是 Kali-set surface trap 体积采样，不是严格 SDF fractal，也不是物理体积。
- `kali(p)` 反复执行 `p = abs(p)/dot(p,p)` 并减偏移，形成折叠反演状态场。
- 每轮累积 `average += vec4(p, mag)`，说明分形迭代中间量本身就能作为形态分类和材质信号。
- `pick = abs(k.x-.9)` 是 surface trap 接近度，接近目标值的位置被转成亮带，而不是被当作几何表面命中。
- `mx = smoothstep(... abs(average.y-.448))` 用平均状态区分局部形态，并映射到灰红色差。
- `ray_color` 沿射线固定小步采样 trap 亮度，视觉像半透明体积纹理，但没有真实法线、阴影或散射。
- 手工 path 对分形探索很实用，因为有趣的结构只出现在少数参数位置；作者也提示浮点精度会影响细节。
- 源码 aGPLv3，适合算法阅读和协议意识案例。

练习方向：
- 第一阶段把 `kali(p)` 输出成 2D 切片。分别显示最终 `p.x`、`mag`、`average.y` 和迭代次数影响，先在静态切片里看清折叠反演状态场，再进入 3D 体积穿行。
- 第二阶段制作 surface trap。用 `abs(k.x-target)` 做一条亮线，调节 target 看亮带如何移动。这里的“表面”是分形状态接近某个目标值的位置，不是距离场命中的几何表面。
- 第三阶段沿射线固定步采样。沿一条射线采样 trap 并累积灰度亮度，理解它为什么不需要距离命中。固定小步 march 负责采样状态场，亮度来自 trap 接近度。
- 第四阶段加入平均状态调色。用 `average.y` 或其他迭代中间量做分类，把同一 trap 亮带分成不同形态区域。中间状态本身可以成为材质信号。
- 第五阶段探索手工路径。复现一个手工 camera path，并记录不同观察位置、步长、相机方向和 target 参数对图案的影响。分形 trap 场的有趣结构常集中在少数位置，路径选择是作品的一部分。
- 第六阶段测试精度敏感性。改变步长、迭代数、浮点精度、缩放和偏移，记录细节漂移、消失或爆亮。作者提示精度敏感，应在教学里保留。
- 第七阶段和 SDF fractal 对照。把它与 Mandelbox、Mandelbulb、KIFS surface distance estimation 并排讲：本例是 trap-volume，不是距离估计表面。
- 第八阶段写协议边界。源码 aGPLv3，适合算法阅读和协议意识学习；不适合直接嵌入闭源模板或混入未标注来源的代码库。
- 增加 Kali iteration inspector。显示每轮 `abs(p)/dot(p,p)`、偏移、`mag`、最终 `p`、`average` 累积和迭代数对切片图案的影响。
- 做 surface-trap 面板。展示 `abs(k.x-target)`、target 扫描、trap 接近度、`bright` 亮度曲线、`average.y` 分类和灰红调色。
- 建 ray trap accumulation timeline。沿 ray 显示每步位置、trap 值、亮度贡献、固定步长、累积颜色和 path 位置切换。
- 做精度/参数敏感性对照。比较浮点精度、步长、迭代数、偏移参数、target 值和不同 GPU/预览设置可能造成的结构差异。
- 前端展示建议：提供 Kali-iteration slice viewer、surface-trap target slider、average-state material inspector、ray accumulation timeline、precision-sensitivity table、aGPLv3 badge 和“trap-volume 分形非严格 SDF/物理体积”提示。

## 其他信息

### 可复用技巧

- 分形迭代中的中间平均值可以作为形态分类和着色依据。
- Surface trap 的 `abs(value-target)` 可直接转成亮度，不一定要形成严格距离场。
- 手工 path 对分形探索很实用，因为有趣结构常出现在少数参数位置。
- 小步长 clamp 能保证高频分形区域不会一次跨过亮带。

### 局限

- 作者注释已提示浮点精度敏感，不同 GPU 或精度设置可能改变细节。
- 不是物理体积，也没有真实表面法线、阴影或材质。
- 源码为 aGPLv3，复用时需要按对应开源协议处理。

### 二次复查记录

这条适合放在“fractal trap 体积采样”的章节。`kali(p)` 每轮执行 `p = abs(p)/dot(p,p)` 再减偏移，31 次后得到 Kali-set 的局部状态；它同时把每轮的 `vec4(p, mag)` 累到全局 `average`，后续用这个平均值判断局部形态。学习重点是：分形迭代的中间量本身就可以成为材质和分类信号。

`ray_color()` 不是标准 SDF raymarch。它沿射线做小步体积采样，每步用 `pick = abs(k.x-.9)` 表示当前点离某个 trap 条件有多近，再用 `bright = 1/(1+pick*...*200)` 转成亮度。`mx = smoothstep(0.02,0.,abs(average.y-.448))` 则把一部分形态染成偏红/灰白差异。这里的“表面”只是 trap 值接近目标时出现的亮带。

教学时可以让学习者先把 `kali()` 画成二维切片，再看 `ray_color()` 如何把 trap 接近度积成体积纹理。它适合和 Mandelbox/SDF fractal 对照：有些分形 shader 追求距离估计和表面法线，这条更像穿过分形状态场。源码是 aGPLv3，手册中应作为算法阅读和协议意识案例。

### 质量审计记录

审计结论：这是 aGPLv3 的 Kali-set surface trap 体积采样案例，应放在 geometry.space-repetition-folding / fractal trap volume 节点。它不是严格 SDF fractal，也不是物理体积，而是沿射线采样分形迭代状态场，把接近 trap 条件的位置积成亮带和半透明纹理。

教学拆解应先孤立 `kali(p)`：反复执行 `abs(p)/dot(p,p)` 和偏移，让点在折叠反演系统里演化；每轮累积 `average`，说明分形中间状态可以作为形态分类和着色信号。`ray_color()` 再沿 ray 做固定步采样，用 `abs(k.x-.9)` 这类 trap 距离转亮度，用 `average.y` 的阈值把局部结构染成不同灰红区域。它最适合讲“分形表面不是一定来自距离估计，也可以来自状态接近度”。

质量边界：作者已提示浮点精度敏感，不同 GPU 可能出现细节差异；协议为 aGPLv3，适合做算法阅读和学习归档。手册中应和 Mandelbox/SDF fractal 分开，突出 trap-volume 的路径。
