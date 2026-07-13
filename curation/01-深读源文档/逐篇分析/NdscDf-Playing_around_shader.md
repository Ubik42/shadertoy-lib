# Playing around shader

```yaml
id: NdscDf
name: Playing around shader
author: MinimilisticBits
source_url: https://www.shadertoy.com/view/NdscDf
local_folder: assets/love-top-1000/000183-NdscDf-Playing_around_shader
render_sample: artifacts/render-samples/NdscDf-Playing_around_shader.png
deep_status: reviewed_visual_and_code
```

## 简介

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

## 视觉理解

截图是黑底上的高亮粒子、射线、圆环和强烈 RGB 色散，中心白色爆点向四周放射，左右还有类似眼睛或分形环的结构。它更像实验性 feedback/postprocess 作品，而不是命名清晰的单一几何场景。

## 代码理解与教学拆解

### 当前代码阅读

两 pass：Buffer A 生成原始图案，Image pass 对 Buffer A 做强后处理。Buffer A 里包含大量分形距离估计函数和折叠函数，如 `jb`、`DEmine`、`sphere_fold`、`de22`、`DEeerr`、`fractal`、`fractal_de46`，但主路径主要通过 `lens` 函数把 ring、box、`jb3` 分形项和 Voronoi 点亮叠加。`mainImage` 对 15 个随机 offset 做旋转和 lens 叠加，形成放射状粒子/光斑。

Image pass 先用 `blur2` 做 150 点黄金角散布的能量加权模糊，再沿屏幕中心方向做 20 次 RGB 分离采样，制造径向色散。最后经过指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma，把 Buffer A 的亮斑压成高对比图像。

### 教学拆解建议

- 前端源码入口应标注当前主路径是 `lens` 和 Image 后期，避免读者误以为所有 DE 函数都参与主效果。
- 可作为“实验草稿型 shader 如何阅读”的案例：先找 main path，再判断未使用/弱使用函数。
- 教学书中可放到 postprocess/color grading 章节，而不是纯分形章节。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。

学习说明：

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

学习要点：
- 复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。
- 黄金角螺旋采样适合做高质量散布 blur/bokeh。
- 径向 RGB 偏移采样能快速做强烈 chromatic aberration。
- 保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

练习方向：
- 第一阶段做 shader archaeology：从 `mainImage` 真实调用链出发，标出当前真正参与画面的主路径，把未使用或弱使用的 DE、fold、Voronoi 函数临时折叠或注释到阅读笔记里。目标是训练实验草稿型 shader 的阅读方法。
- 第二阶段只保留 Buffer A 的图案发生器。关闭 Image pass 的大半径 blur、径向色差和 tone mapping，只输出干净的 lens/ring/Voronoi/分形光斑底图，确认底层抽象图案本身的结构。
- 第三阶段逐步加回 Image 后期。先加普通 blur，再加黄金角螺旋散布 bokeh，再加径向能量扩散，最后加 RGB 分离和色调映射。每加一层都保存中间截图，区分图案发生器和镜头后期的贡献。
- 第四阶段实现黄金角螺旋采样的散布 blur。比较 32、80、150 次采样的质量、噪点、采样花纹和性能；再调采样半径，观察能量扩散如何从轻微柔化变成强烈爆发。
- 第五阶段拆径向 RGB 偏移。把红、绿、蓝三个通道沿中心方向使用不同偏移单独采样，调试偏移半径、方向和权重，观察它如何从轻微镜头色差变成迷幻后期。随后加入曝光、sigmoid、ACESFilm 和 gamma，控制高亮不过曝。
- 最后把它归入 postprocess/color grading 与实验图案发生器章节，而不是纯分形或完整几何场景。学习卡应明确主路径、重后期成本和残留函数状态，避免读者被复杂命名误导。
- 增加调用链审计面板。从 Buffer A `mainImage` 到 `lens`，再到 Image pass 的 `blur2`、径向 RGB 采样、tonemap，列出真实执行路径和未进入主路径的残留函数。
- 做后期剥离图。Raw Buffer A、普通 blur、黄金角 bokeh、径向 RGB split、曝光/sigmoid、ACES/gamma 六栏并排，说明最终观感主要由镜头后期塑形。
- 建采样成本仪表。150 点 blur、20 次径向采样、AA/随机 offset 分别统计采样次数和视觉收益，帮助判断可否移植到实时前端。
- 做残留函数分类。DE/fold/Voronoi/ring 旧函数按“主路径、辅助路径、实验残留、未知”标记，形成 shader archaeology 阅读笔记。
- 前端展示建议：提供 callgraph browser、postprocess layer peel、sample-count profiler、residual-function tags、color-grading toggles 和“实验草稿型 shader”标签。

## 其他信息

### 可复用技巧

- 复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。
- 黄金角螺旋采样适合做高质量散布 blur/bokeh。
- 径向 RGB 偏移采样能快速做强烈 chromatic aberration。
- 保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

### 局限

- 原始描述和标签几乎无信息，语义分类只能依赖源码和截图。
- Buffer A 里大量函数是实验残留，可读性和可复用性较弱。
- 后处理非常重，150 次 blur 加 20 次径向采样成本高。

### 二次复查记录

Playing around shader 应放在“实验性图案发生器 + 强镜头后期”的分支。它不像命名清楚的场景 shader，有大量分形 DE、fold、Voronoi 和 ring 函数残留；当前有效主线是 Buffer A 生成高能 lens/ring/分形光斑，Image pass 用大半径 blur 和径向色散把它压成彩色爆发。

Buffer A 的 `lens` 是学习重点：它把 ring、box、分形项、Voronoi 点亮和纹理反馈混在一个局部图案函数里。`mainImage` 对 15 个随机 offset 做旋转和 lens 累加，因此中心和周边会出现像眼睛、光环、粒子喷发的结构。那些更复杂的 DE 函数虽然存在，但不是当前视觉路径的唯一核心。

Image pass 才真正决定最终观感。`blur2` 用 150 次近似黄金角散布采样做 bokeh/能量扩散；随后 20 次沿中心方向采样，并对 RGB 使用不同偏移，制造强烈 chromatic aberration。最后指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma 把亮度压进屏幕范围。教学上它适合说明“后期可以把普通抽象图案变成强镜头效果”，但也要指出成本很高。

### 质量审计记录

审计结论：这篇应归入 experimental generator-plus-postprocess / bokeh blur and chromatic aberration / shader archaeology reading case。它不是干净的分形章节核心样例，而是“草稿型抽象图案如何被镜头后期塑形”的案例。

教学手册中建议分两 pass 讲：Buffer A 虽然保留大量 DE、fold、Voronoi 函数，但当前视觉主路径是 `lens` 与 15 个随机 offset 的旋转累加，生成 ring、box、分形光斑和高能粒子；Image pass 才决定成片风格，`blur2` 用 150 次散布采样做大半径能量扩散，随后 20 次中心径向 RGB 分离制造强 chromatic aberration，再经曝光、sigmoid、ACESFilm 和 gamma 压进屏幕。

质量边界：源码未见明确许可证，原描述与标签信息弱。文档应明确哪些函数是主路径、哪些更像实验残留；它的后期成本很重，不适合作为轻量实时模板。学习价值在阅读方法：先追 `mainImage` 真实调用链，再判断命名复杂的函数是否真的参与最终画面。
