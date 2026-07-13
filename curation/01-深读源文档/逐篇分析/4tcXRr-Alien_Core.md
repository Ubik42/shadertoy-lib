# Alien Core

```yaml
id: 4tcXRr
name: Alien Core
author: glkt
source_url: https://www.shadertoy.com/view/4tcXRr
local_folder: assets/love-top-1000/000246-4tcXRr-Alien_Core
render_sample: artifacts/render-samples/4tcXRr-Alien_Core.png
deep_status: reviewed_visual_and_code
```

## 简介

一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。

## 视觉理解

截图是蓝紫色发光异形核心：中心像被挖空的深洞，周围有厚重的放射状/瓣状结构，边缘带明亮体积光。整体是 raymarch 出来的有机科幻形体。

## 代码理解与教学拆解

### 当前代码阅读

`map(p)` 先用噪声扰动两个球壳距离，再用多条 `max(abs(...)-s, abs(...)-thin)` 的条带结构通过 `smin` 平滑并入主体，形成连接/触须状 ribs。鼠标可以控制整体旋转；即使不点击，物体也会按时间旋转和摆动。

主循环从屏幕 uv 发射射线，最多步进 99 次。它不是只在命中时着色，而是在接近表面时不断累计蓝青色光，密度由 `noise(p)`、距离和 mask 控制；真正接近表面后再加颜色函数和高光。因此画面有“内部发光的云状实体”而不是单纯硬壳。

### 教学拆解建议

- 教学书中和 Flux Core、Just another cube、NEON LOVE 比较 emissive/glow 的三种来源。
- 可补“噪声球壳 + soft min ribs”的结构示意。
- 前端标签建议补 organic-sdf-core、biplanar-noise、emissive-shell。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、云、雾、烟与体积积分、Hash、随机、噪声与 fBM。难度 3，定位：核心样本。

学习说明：

一个小而有效的异形核心 raymarch shader。它用噪声球壳和多条平滑连接 ribs 构造有机中心体，并在步进过程中持续累积蓝紫色发光，形成像外星能量核心或生物结构的体积感。

学习要点：
- 有机核心由内外噪声球壳夹出中空结构，再用多条细 rib 通过 `smin` 软并入主体。
- `noise` 采用近似 bi-planar 纹理投影，把球壳边界撕裂成不规则有机表面，而不是普通 3D fBM。
- 主循环用大量小步近表面采样，不只是命中后着色；颜色在靠近表面时持续累积，形成半体积蓝紫发光。
- rib 列表、中心 mask、正弦相位和 noise 强度共同控制 emissive，适合学习小型科幻核心如何从几何和发光同时构造。
- 鼠标/时间旋转让中心对称体展示多个角度，但形体参数仍高度硬编码，工程化时应先把 shell、rib 和 glow 参数化。

练习方向：
- 第一阶段先写内外球壳 SDF。分别显示外壳距离、内壳距离、二者 `max`/差集后的中空结构，再加入噪声扰动 shell 边界，观察不规则有机外形从哪里出现。调试图要能看出中心洞口、壳厚和噪声撕裂边界。
- 第二阶段加入 rib 结构。先添加 3 到 5 条长条或薄柱 SDF，用 `smin` 平滑并入球壳；分别输出 rib 距离、球壳距离和融合后距离，观察软连接如何改变中心洞口、外轮廓和有机骨架感。
- 第三阶段对比硬表面和半体积发光。普通版本只在命中点着色；发光版本在 raymarch 循环中根据靠近表面的程度、中心 mask、正弦相位和噪声强度持续累积 emissive。并排观察蓝紫光从“贴在表面”变成“包在壳层里”的差异。
- 第四阶段把形体参数化。把 shell 内外半径、rib 数量/方向/厚度、noise 强度、时间旋转、glow mask 和中心洞口大小做成参数，尝试生成一个原创能量核心，而不是只复刻原始硬编码列表。
- 第五阶段替换噪声入口。比较原本近似 bi-planar 纹理投影、标准 triplanar、程序 3D fBM 和无噪声版本，记录接缝、球壳撕裂感和可控性差异。这个练习能说明纹理投影方式对有机表面非常敏感。
- 最后记录工程边界：硬编码 rib 列表适合小 demo，不适合可控模型；高步数近表面采样适合展示核心发光，但成本高。源码未见明确许可，知识库中保留 organic SDF core / emissive shell 的学习结构即可。
- 增加 shell/rib geometry viewer。分别显示外壳、内壳、中空差集、每条 rib 距离、`smin` 融合结果和中心洞口 mask。
- 做 bi-planar noise 对照。原始双平面投影、triplanar、程序 3D fBM、无噪声四版比较接缝、壳层撕裂和有机表面可控性。
- 建近表面 emissive 累积面板。每步距离、中心 mask、noise 强度、正弦相位、迭代比例和累计蓝紫光同屏显示。
- 做参数化生成器。shell 半径、rib 数量/方向/厚度、glow 强度、旋转速度和洞口大小形成 preset，鼓励从结构上生成原创核心。
- 前端展示建议：提供 shell-rib layer peel、noise-projection compare、emissive-march accumulator、organic-core parameter board、mouse-rotation preview 和“硬编码 rib 小样本非通用模型”提示。

## 其他信息

### 可复用技巧

- 有机结构可以用噪声球壳加多条平滑长条 SDF 拼成。
- Raymarch 循环中按距离累积颜色，能得到半体积发光感。
- `smin` 适合把球体、管状连接和条带揉成软连接。
- 鼠标旋转对这类中心对称物体很有展示价值。

### 局限

- 只有单 pass，小巧但可控性有限。
- 形体参数写死，想得到不同生物结构需要重新设计条带组合。
- 未在源码中看到明确许可声明，公开复用前需要确认原页面。

### 二次复查记录

Alien Core 是“噪声球壳 + 软连接 rib + 近表面积累发光”的小型有机科幻样本。它不依靠复杂材质，而是让一个被噪声撕开的双层球壳和几条平滑条带组合出“异形核心”的轮廓，再用接近表面时的蓝绿色累积光制造内部能量感。教学时适合放在 organic SDF / emissive core，而不是通用体积云。

`noise(vec3 p)` 不是标准 3D noise，而是把归一化方向 `np` 投影到 `np.xy` 和 `np.yz` 两个平面采样纹理，近似 bi-planar mapping；再按 `abs(np.x/z/y)` 混合回中值，减少投影接缝。`map` 先用 `(-length(p)+3.0)+1.5*noise(p)` 和 `(length(p)-1.5)+1.5*noise(p)` 形成外壳/内壳约束，再用多条 `max(abs(linearCoord)-s, abs(otherCoord)-.07)` 生成细 rib，最后用 `smin` 软并入主体。

主循环写成 `rayCount=1024` 的小步进，不是传统少步数 sphere tracing。每次把相机点 `vec3(0,0,-3)` 沿 ray 推进 `t`，再对采样点做鼠标旋转、时间旋转、中心 mask 变形、y 方向波动和整体缩放。命中条件是 `d<0.01` 或到达最大步数；颜色里 `ao` 来自当前迭代比例，emissive mask 来自中心距离、正弦相位和 `noise(p)` 强度。

复用上，它适合做一个屏幕中心展示的能量核心、异形卵、科幻装置内腔。若要做可控模型，需要把 rib 列表参数化，并把纹理噪声换成明确的 3D noise 或统一的 triplanar 方案。源码头部只写了作者/年份，没有明确开源许可，工程复用前应回原页面确认。

### 质量审计记录

审计结论：这篇应归入 organic SDF core / emissive shell 小样本。截图的蓝紫异形核心来自噪声球壳、soft-min ribs 和高步数近表面采样，不是体积云，也不是完整实体材质流程。

教学重点是形体与发光的最小组合：`noise` 用近似 bi-planar texture projection 给球壳做不规则撕裂；`map` 用外壳/内壳距离夹出中空结构，再用多条 `max(abs(linear)-s, abs(other)-.07)` 的细 rib 通过 `smin` 并入主体；主循环使用 `rayCount=1024` 小步推进，命中或耗尽步数后按迭代比例、中心 mask 和 noise 强度加蓝绿色 emissive。这个案例适合和 `Just another cube` 对照两种 glow 来源。

质量边界：源码没有明确许可证，公开复用前要确认；它依赖纹理噪声和硬编码 rib 列表，可控性有限。若要工程化，应把 rib 方向、shell 半径、noise 投影和 emissive mask 参数化。
