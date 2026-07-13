# [Inércia 2022] Energetic Flyby

```yaml
id: csjGDD
name: [Inércia 2022] Energetic Flyby
author: Kali
source_url: https://www.shadertoy.com/view/csjGDD
local_folder: assets/love-top-1000/000137-csjGDD-_In_rcia_2022_Energetic_Flyby
thumbnail: assets/love-top-1000/000137-csjGDD-_In_rcia_2022_Energetic_Flyby/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_livecoded_fractal_flythrough_deep
```

## 简介

[Inércia 2022] Energetic Flyby 是一个 livecoded 分形飞行隧道。它沿 `path(t)` 搭建相机和弯曲管道，用多次 `abs` 折叠制造对称细节，再把局部球壳/支架结构放在相机前方；raymarch 过程中还会做一次条件反射，并按距离场近似累积紫红辉光。它的学习价值在于展示短代码如何把“路径相机、折叠空间、SDF 合并、反射和 glow”压成一个高能 demoscene 画面。

## 视觉理解

画面是高速飞过一个发光、反射、带孔洞的分形隧道。前景像一个被切开的能量球或曲面舱体，内部有彩色小孔、镜面反射和紫蓝色辉光；背景则是沿路径弯曲的管道和黑红色轮廓。整体是典型 demoscene/livecoding 审美：画面不追求真实物体，而追求速度感、复杂感和强对比能量。

这个 shader 适合作为“低代码量飞行隧道 + 分形距离场 + 一次反射”的案例。它不是严谨建模场景，而是在很短的代码里把路径相机、折叠空间、管道 SDF、局部球壳结构、辉光累积和反射 bounce 组合起来。

原始标签包括：demoscene, livecoding。

原始描述线索：Livecoded at Inercia Shader Royale 2022 - 04/11/22 - 4th place

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，没有外部纹理输入。代码量很短，但函数分工明确：`path` 定义相机飞行轨迹，`de` 定义主距离场，`coso` 定义局部球壳/支架结构，`fractal` 给背景和表面提供彩色分形纹理，`march` 负责 raymarch、一次反射和辉光累积。

- GLSL 行数：137
- GLSL 字节数：3282
- 主要函数名：`coso`, `de`, `fractal`, `lookat`, `mainImage`, `march`, `path`, `rot`
- 关键技术：路径相机、raymarching、空间折叠、管道距离场、局部球壳 SDF、一次反射、距离场辉光累积、方向分形背景

### 路径相机和飞行空间

`path(t)` 返回一条随 z 前进的弯曲轨迹：x/y 做正弦摆动，z 直接等于时间参数。`mainImage` 把相机放在 `path(time)` 上，并用 `path(time + .5) - from` 得到前视方向。画面中的“飞行感”主要来自这个沿 z 轴推进的路径，而不是物体自身大量移动。

`de(p)` 中先执行 `p.xy -= path(p.z).xy`，把世界空间相对于路径中心线弯曲。这样管道始终围绕路径展开，观众会感觉自己在一条弯曲能量隧道里穿行。

### 折叠管道距离场

路径对齐后，代码用 `p.xy *= rot(p.z + time*.5)` 让截面沿 z 和时间旋转，再用 `p.xy *= 1.3 - s*s*.7` 做周期性收缩。随后连续 6 次 `p = abs(p) - .4`，把空间折叠成重复对称结构。

管道主体是：

- `tub = -length(p.xy) + .45 + ...`

它本质上描述的是一个内侧管壁/负空间，叠加 z 方向正弦波和分段 smoothstep，形成环状收缩和孔洞节奏。`pos = p` 被保留下来，后面用于表面分形着色。

### 局部球壳和支架

`coso(pp)` 用一组旋转和高频 `sin(pp*40.)` 扰动构造小型球壳，同时用 `length(pp.xy)`, `length(pp.xz)`, `length(pp.yz)` 组合出三组轴向支架。`de` 会在 `sphpos = path(time + .5)` 附近采样 `coso(pp)`、`coso(pp + .7)`、`coso(pp - .7)`，所以画面前方会出现几个沿路径排列的局部能量结构。

这里的亮点是“主空间是管道，局部空间是球壳装置”。两个距离场用 `min` 合并，产生复杂但仍可 march 的结构。

### 一次反射和辉光

`march` 最多走 200 步。若命中管道并且 `hit == 1.`，会用有限差分估算法线，然后执行一次 `dir = reflect(dir, n)`，把 ray 反射继续走。它只允许一次反射，避免 livecoding 场景里性能失控。

辉光不是体积散射，而是沿 marching 过程累积：

- `g += .1/(.1 + br*13.)`：靠近球壳/支架时增强。
- `li += .1/(.1 + tub*5.)`：靠近管道时增强。

最后把 `g` 转成紫红色 glow，并随 `so = fract(sin(time)*123.456)` 轻微闪烁。背景色来自 `fractal(uv)`，其中 `uv` 使用 ray 方向的角度和长度，适合做高速飞行的环境纹理。

### 教学拆解

1. 用 `path(z)` 先决定镜头和管道中心线，让飞行感成立。
2. 在 `de` 中把 `p.xy` 减去 `path(p.z).xy`，把直管变成弯曲管。
3. 用旋转、缩放和多次 `abs(p)-c` 折叠制造复杂重复细节。
4. 用 `min(tub, coso)` 合并主管道与局部球壳结构。
5. 在 march 中只做一次反射，保留镜面感但控制成本。
6. 用距离场的“接近程度”累积 glow，而不是单独写体积系统。

### 教学拆解建议

- 教学书中可与 `20210930_CLUB-CAVE-09` 同列为 livecoding 章节，但本条偏路径飞行和折叠隧道。
- 可补“path-followed distance field”的图示：世界点减路径中心线，直管变弯管。
- 前端预览如能录屏，应优先展示运动，不只展示静态截图。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、火焰、极光、闪电、等离子与能量线。难度 3，定位：案例样本。

学习说明：

[Inércia 2022] Energetic Flyby 是一个 livecoded 分形飞行隧道。它沿 `path(t)` 搭建相机和弯曲管道，用多次 `abs` 折叠制造对称细节，再把局部球壳/支架结构放在相机前方；raymarch 过程中还会做一次条件反射，并按距离场近似累积紫红辉光。它的学习价值在于展示短代码如何把“路径相机、折叠空间、SDF 合并、反射和 glow”压成一个高能 demoscene 画面。

学习要点：
- `path(t)` 同时定义相机前进路线和管道中心线；`de` 中的 `p.xy -= path(p.z).xy` 让直管被弯成跟随路径的飞行空间。
- 旋转、周期缩放和多次 `abs(p)-.4` 折叠负责细节密度，是 livecoding 中低代码高反馈的核心。
- `tub` 是主管道负空间，`coso` 是局部球壳/支架装置，二者用 `min` 合并形成“长隧道 + 前景能量结构”。
- `march` 只允许一次条件反射，既增加镜面复杂感，又把性能和调试风险控制在 livecoding 可接受范围。
- `g`、`li` 等辉光来自 marching 过程中对 `br/tub` 的接近度累积，不是独立体积光系统。

练习方向：
- 先只写 `path(z)` 和最简单的圆形/矩形管道，输出世界坐标减去 `path(p.z).xy` 后的路径局部坐标；用直管、弯管、飞行相机三张对照图确认“相机沿路径走”和“距离场围绕路径弯曲”是同一条中心线驱动的。
- 加入 1、3、6 次 `abs(p)-c` 折叠，并在每个版本里保存距离场灰度图、最终命中图和 aliasing 情况；观察 livecoding 中少量折叠如何快速堆出细节密度，以及过多折叠什么时候会牺牲可读轮廓。
- 单独渲染 `coso` 球壳/支架结构，再与主管道 `tub` 用 `min` 合并，观察“长隧道背景 + 相机前方局部能量装置”的构图如何形成焦点；同时尝试移动 `sphpos`，看前景装置离相机过近或过远时的视觉问题。
- 关闭一次反射，只保留直接 raymarch 命中；再恢复命中后的单次 `reflect`，比较镜面 bounce 对空间复杂感、亮部闪烁和性能的贡献。练习时要保持最多一次反射，理解这是 livecoding 中控制成本的折中。
- 输出 `g` 和 `li` 的灰度图，整理一张“距离场中间量转辉光”的公式卡：哪些量来自球壳/支架，哪些来自管道，哪些只是闪烁调味。最后标注它是短代码 demoscene 视觉策略，不是可编辑场景或物理反射系统。
- 增加路径速度表。固定几何，只改相机前进速度、look-ahead 距离和 path 振幅，观察高速飞越感、眩晕和空间可读性之间的平衡。
- 做 livecoding 解压版。把全局变量、路径、距离、反射、glow 和调色拆成可维护函数，和原短代码并排，训练“现场作品如何读成工程结构”。
- 做节奏截图/短视频。至少截取进入、靠近前景装置、反射高亮、飞离四个时刻，避免只用单帧评价 flyby 类作品。

### 学习拆解与前端展示补充

- 增加 path-followed field viewer。显示 `path(t)`、相机位置、look-ahead、世界点减 `path(p.z).xy` 后的管道局部坐标和弯管中心线。
- 做 folding-tunnel debugger。对比 0/1/3/6 次 `abs(p)-c` 折叠、周期截面旋转、收缩、主管道 `tub` 和折叠细节密度。
- 建 local-energy-object panel。单独显示 `coso` 球壳/支架结构、`sphpos` 位置、与主管道的 `min` 合并、前景焦点和移动距离对构图的影响。
- 做 glow-reflection trace。输出每步 `br/tub` 接近度、`g/li` 辉光累积、首次命中、一次 `reflect` bounce 和关闭/开启反射对空间复杂感的差异。
- 前端展示建议：提供 path local-coordinate overlay、fold iteration toggles、tube/coso distance split、single-bounce reflection trace、glow accumulation heatmap、short-video/storyboard slots、license-unknown badge 和“livecoding 分形飞行隧道非可编辑物理场景”提示。

## 其他信息

### 可复用技巧

- 飞行隧道先写路径相机，再让距离场跟随路径，比直接移动一堆物体更稳定。
- `abs` 折叠适合 livecoding：代码短、细节密度高、视觉反馈强。
- 一次条件反射能显著增加材质复杂度，但性能和调试成本仍可控。
- 距离场 marching 中的中间量可以用来做辉光权重。
- 方向角 `atan(dir.x, dir.y)` 很适合作为背景/环境分形的坐标。

### 局限

- 距离场不是严格物理或可编辑建模，很多参数是 livecoding 手感调出来的。
- `hit`、`br`、`tub` 等全局状态耦合较强，改动局部函数容易影响反射和辉光。
- 反射只有一次，且没有能量守恒；它服务于画面冲击力，不适合当真实镜面参考。
- 画面高度依赖运动和闪烁，静态截图很难完整表达其节奏。

### 二次复查记录

[Inercia 2022] Energetic Flyby 应放在“livecoded demoscene 飞行隧道”的分支。它的价值不是严谨建模，而是用很短的代码把路径相机、折叠管道、局部能量结构、一次反射和距离场辉光组织成高速飞行体验。

`path(t)` 同时服务相机和场景中心线。`de` 里先 `p.xy -= path(p.z).xy`，把世界点转到围绕路径的局部管道坐标；再随 z 和时间旋转截面、周期收缩，并多次 `abs(p)-.4` 折叠出复杂细节。主管道 `tub` 和局部 `coso` 球壳/支架结构用 `min` 合并，因此画面既有长隧道，也有相机前方的能量装置。

`march` 中的辉光是教学重点：它不是单独体积系统，而是在每步 marching 时根据 `br`、`tub` 等距离场中间量累积 `g` 和 `li`。命中后只允许一次 `reflect`，让表面有镜面复杂感但不失控。对于 livecoding，这种“全局状态 + 少量反射 + 距离接近度 glow”是很高效的视觉策略。

### 质量审计记录

审计结论：这是 livecoded demoscene 分形飞行隧道案例，源码没有明确统一许可证。它应放在 geometry.space-repetition-folding / path-followed fractal flythrough 节点，而不是严谨建模或物理反射章节。

教学拆解应按短代码演出策略讲：`path(t)` 同时定义相机和管道中心线，`de` 通过减去 `path(p.z).xy` 把世界点转入路径局部空间，再用旋转、周期收缩和多次 `abs(p)-c` 折叠制造细节；`coso` 提供局部球壳/支架，`min` 合并进主管道；`march` 只允许一次反射，并在每步用 `br/tub` 等中间距离累积 glow。这个结构适合讲 livecoding 中如何用少量状态获得高速复杂感。

质量边界：全局状态耦合、参数手感化、反射不守恒，静态截图也难表达节奏。手册中应优先做路径局部坐标图和短视频，而不是把它作为可编辑场景模板。
