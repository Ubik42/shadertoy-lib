# Path traced GI

```yaml
id: Wt3XRX
name: Path traced GI
author: loicvdb
source_url: https://www.shadertoy.com/view/Wt3XRX
local_folder: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI
thumbnail: assets/love-top-1000/000237-Wt3XRX-Path_traced_GI/thumbnail.jpg
render_sample: artifacts/render-samples/Wt3XRX-Path_traced_GI.png
deep_status: reviewed_visual_and_code_path_traced_gi_reprojection
```

## 简介

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。

## 视觉理解

缩略图是一个偏抽象的蓝灰色 fractal 岩体/云状结构，边缘有强烈直接光，阴影里有柔和的蓝色间接光和雾化散射。它不像 Cornell box 那样展示明确的彩色墙面反弹，而更像用复杂 SDF/fractal 表面验证“只重投影 GI 后，直接光和体积雾仍保持清晰”的效果。

本地截图是黑屏，不能代表作者效果。结合代码看，它依赖 Buffer B hit position、Buffer A previous hit、Buffer C GI history、Buffer D 体积雾合成和多帧重投影；当前预览链路很可能没有正确积累这些历史状态。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区B(像素坐标):
    屏幕坐标 = (像素坐标 - 0.5 * 分辨率) / 分辨率.y; 世界射线 = f相机生成射线(屏幕坐标)
    [1] 命中 = f光线步进命中(相机位置, 世界射线, f分形距离场, 两次预跳, 128, 0.015, 4)
    输出 命中 ? (世界命中点, 1) : (0, 0, 0, 0)
函数 f缓冲区A(像素坐标):
    输出 = f读取上一帧缓冲区B(像素坐标)
函数 f缓冲区C(像素坐标):
    当前命中 = f读取当前帧缓冲区B(像素坐标)
    如果 当前命中.alpha == 0: 输出 = (f背景散射(f当前像素相机射线(像素坐标)), 1); 返回
    几何法线 = f六次距离差分法线(当前命中.xyz)
    [2] 间接方向 = f余弦加权半球采样(几何法线, f像素时间随机数)
    [3] 间接光 = f固定一次弹射(当前命中.xyz, 间接方向, 最多32步, f方向可见度步进)
    [4] 历史 = f世界命中重投影(当前命中, 上一帧相机, f读取当前帧缓冲区A, 3x3邻域)
    样本数 = 历史.alpha + (历史.alpha > 150 ? 0 : 1)
    输出 = (f增量混合(历史.rgb, f低样本夹取(间接光, 样本数), 1 / 样本数), 样本数)
函数 f缓冲区D(像素坐标):
    累积GI = f读取当前帧缓冲区C(像素坐标); 当前命中 = f读取当前帧缓冲区B(像素坐标)
    [5] 表面颜色 = 当前命中.alpha != 0 ? f合成发光材质直射与GI(当前命中, 累积GI, f方向可见度步进) : 累积GI.rgb
    随机起点 = f读取噪声纹理alpha(像素坐标); 雾颜色, 透射率 = f八段带阴影体积积分(f当前像素相机射线(像素坐标), 随机起点)
    输出 = (表面颜色 * 透射率 + 雾颜色, f相机到命中距离(当前命中))
函数 f图像输出(像素坐标):
    [6] 景深色 = f可变圆盘聚合(f读取当前帧缓冲区D, 焦距7.5, 光圈0.025)
    泛光 = f二十五次高斯mip采样(f读取当前帧缓冲区D)
    输出 = (fACES映射(景深色 + 0.06 * 泛光), 1)
```

### 逻辑梳理

1. Common 的相机先把像素变成世界射线；Buffer B 用分形距离场找当前帧命中，RGB 写世界位置，alpha 只是命中标志。
2. Buffer A 在 Buffer B 之前执行，它的 `iChannel0` 因此是上一帧 Buffer B；它逐像素复制这份世界命中记忆，不产生颜色。
3. Buffer C 的 `iChannel1` 读当前 Buffer B，`iChannel2` 读当前 Buffer A 中的上一帧命中，`iChannel0` 读自身上一帧 GI 和样本数。未命中像素直接写背景散射。
4. 命中像素每帧只发一条余弦半球间接射线，最多一次 bounce；它命中时计算该点的直射，逃离时取 Henyey-Greenstein 背景。
5. Buffer C 把当前世界点投回上一帧相机，在 Buffer A 的 3x3 候选中验证几何，只把通过的 Buffer C 历史与本帧一个 GI 样本混合。
6. Buffer D 的 `iChannel0/1/2` 分别承载当前 GI、当前命中和外部噪声 alpha。它重算表面直射，再做 8 段带阴影雾积分，并把相机距离写入 alpha。
7. Image 只读 Buffer D，先按 alpha 深度做可变半径景深，再用 25 次 mip 采样加泛光，最后 ACES 压缩成可显示颜色。

### 关键算法

下文第 2 项把[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)缩成一个 GI 样本和一次 bounce，第 4 项按[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)执行世界命中重投影、邻域验证和封顶计数运行平均。

**1. 主射线步进只生产世界命中位置。** Buffer B 对应[「SDF 光线步进与几何缓冲」](../公共逻辑/SDF光线步进与几何缓冲.md)，但本例在主循环前还做两次 `pos += dir*sdf(pos)`，命中后再做两次 SDF 回退校正。循环最多 128 步，`dist < 0.015` 命中，`dist > 4` 或步数耗尽为未命中；最坏是 `2 + 128 + 2 = 132` 次 `sdf` 调用。每次 `sdf` 内部固定做 7 轮分形折叠，且局部 `time=15` 把分形本身固定，运动主要来自相机。Buffer B 不写法线或射线深度，后续用 RGB 世界点重建它们。

**2. 单帧 GI 是一样本、一 bounce 的余弦半球积分。** `getCosineWeightedSample` 用两个随机数得到 `dir = cos(phi)*sqrt(1-r^2)*o1 + sin(phi)*sqrt(1-r^2)*o2 + r*n`，其中 `n` 是当前法线，`o1/o2` 是切平面正交基，`phi` 是方位角，`r=sqrt(random)` 产生余弦权重。`IndirectSamples=1`、`Bounces=1`，没有 Russian roulette；间接射线逃离、命中或固定一 bounce 后终止。提高样本数能降低单帧方差，提高 bounce 会增加多次反弹，但两者都线性增加步进成本。

**3. 间接命中的直射使用另一条距离场方向可见度链。** `sampleIndirectLight` 最坏调用 32 次间接 `sdf`，命中后法线差分再调 6 次，材质查询 1 次，`directLight` 最多调 32 次，共 71 次；加上 Buffer C 开头的 6 次法线查询，每个命中像素最多 77 次场查询。阴影循环对应[「距离场方向可见度步进」](../公共逻辑/距离场方向可见度步进.md)：遇 `dist < 0.015` 返回黑，`dist > 4` 或 32 步后停止，每步以 `2.5*dist` 超步进并用最小角估计软阴影。该场的 `diffuseColor=1`、`emissionColor=0` 后面的赋值已被注释，所以默认 throughput 不染色，也没有真实发光表面。

**4. 历史接受依赖世界命中而不只是屏幕 UV。** `previousSample` 以上一帧相机把当前点投影为 `prevFragCoord`，在间距 `PixelCheckDistance=0.5` 的 3x3 邻域最多读 9 次 Buffer A，候选距离实际是 `length(prevPos-hit)` 的四分量距离，两者 alpha 均为 1 时才等同世界位置距离。仅当最小值小于 `1.5 * |hit-cam| / focalLength / resolution.y` 时再读 1 次上一帧 Buffer C。拒绝历史或反馈初始为空时，计数从 1 重启；没有额外的相机或几何变更重置。`alpha > 150` 才停止加一，因此计数实际可到 151；此后 RGB 仍每帧以 `1/151` 混入新样本。边界检查的两个条件用了 `&&`，单侧越界可能落入 clamp sampler，这是实现边界而非理想重投影行为。

**5. 只有 GI 进入历史，直射和雾在 Buffer D 每帧重算。** 命中表面使用 `ec + dc*(GI + directLight)`，随后 8 段雾按 `stepAbs=exp(-Density*stepDist)` 更新透射率，每段都调用一次最多 32 步的 `directLight`。Buffer D 命中路径的上限是材质 1 + 法线 6 + 表面阴影 32 + 雾阴影 `8*32 = 256`，共295 次场查询；从 Buffer B 经 C 到 D 的最坏总上限是 `132+77+295=504` 次，不含 Image 纹理读取。外部噪声纹理只读 1 次 alpha 打散雾的起点。未命中时 `col.a` 在 `finalPos` 仍为零向量时已写成相机到世界原点的距离，后面的 `finalPos=cam+dir*100` 没有重算 alpha，因此背景 DOF 读到的不是 100 单位远度。

**6. Image 的景深成本由分辨率决定，而不是 `DoFSamples`。** 源码以 `frd = resolution.y * 0.025 * 0.3`定义圆盘半径，聚合读取数是该整数圆盘覆盖的像素数 `N_dof`；450p 时 `frd=3.375`，实际读 45 次 Buffer D。随后 `bloom` 固定做 5x5，即 25 次 `textureLod`，所以 450p 总计 70 次 Buffer D 读取。`DoFSamples=128` 未被使用；提高竖直分辨率会以圆面积速度增加 DOF 成本，光圈或 `DoFClamping` 越大也会同时增加模糊和读取数。

### 难点效果怎样形成

这张图的稳定感来自分层而不是单一的高样本路径追踪：Buffer B 给出可重投影的世界几何，Buffer C 只平均一样本 GI，Buffer D 重算清晰直射和带阴影雾，Image 再用深度景深与 mip 泛光隐藏剩余噪声。它没有独立 AO；暗部主要由 SDF 直射遮挡、低样本 GI 和雾透射共同决定。

可执行删层验证是让 Buffer C 跳过 `previousSample` 并直接输出本帧 `iLight`：分形轮廓、Buffer D 的直射阴影和 8 段雾仍在，但阴影中的间接光会变成每帧闪烁的 1 spp 噪声。反过来，若把 Buffer D 最终合成也送入历史，GI 更平滑，但相机运动时直射边缘和雾会一起拖影。再单独把雾循环中的 `directLight` 替换为 1，表面 GI 与几何仍在，但雾会变成穿过遮挡物的均匀发亮层。

## 其他信息

### 可复用技巧

- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- `previousSample` 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。
- 低样本 path tracing 可以只稳定噪声项，把 direct lighting、fog、postprocess 留在当前帧。

### 局限

- 当前本地预览黑屏，文档只记录代码结构；后续应修复 preview 对反馈 buffer 的支持后重截。
- 单帧 GI 噪声高，必须依赖多帧积累。
- 未在源码中看到明确许可声明。
- 默认 bounce/sample 数很低，目标是实时稳定感，不是离线路径追踪精度。
- fractal SDF 场景适合展示复杂遮挡，但不代表通用 mesh 场景的重投影成本。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个多 buffer path traced GI 实验。它把命中位置、间接光重投影、直接光/体积雾合成和最终 DOF/bloom 分成不同 pass，只对 GI 部分做历史累积，以避免整个画面被时域混合拖糊。它适合学习“世界空间 hit reprojection”和“把 noisy GI 与清晰 direct/fog composite 分离”的实时路径追踪组织方式。读者应先读 `Screen Space Horizon GI` 的 screen-space history，再用本例理解“有真实 world hit 时，历史验证可以更严格”。

学习要点：
- GI 的历史累积可以按命中点位置重投影，而不是简单屏幕空间累积。
- previousSample 用上一帧相机把世界点投回屏幕，再用邻域距离筛选历史样本。
- 间接光采样和体积雾合成分 pass，便于分别调噪声和清晰度。
- 对预览器来说，历史 buffer 自拷贝/反馈链路是必须重点验证的能力。
- Buffer A 这种“只复制上一帧 Buffer B”的 pass 也很重要；它承担 previous hit memory，而不是视觉效果。
- 只累积 Buffer C 的 GI，不累积 Buffer D/Image，能让 direct light、fog、DOF 和 bloom 保持当前帧响应。

练习方向：
- 第一阶段按 pass 调试。Buffer B 只显示当前 hit position/depth、normal 和主射线命中状态，确认 fractal SDF 主射线确实命中。
- 第二阶段建立历史 hit 缓存。Buffer A 只复制上一帧 hit buffer，再把当前 hit 投影回上一帧屏幕，画出 previous UV、屏幕速度和 3x3 邻域搜索范围。
- 第三阶段实现 `previousSample(hit)`。用世界距离筛选历史样本，分别显示 history accepted/rejected、sample count 和拒绝原因，防止旧 GI 贴错表面。
- 第四阶段只做 noisy GI。Buffer C 只采 1 次 cosine hemisphere indirect light，再比较 current-only GI、history averaged GI、不同 bounce 数和不同邻域半径。
- 第五阶段重新合成清晰项。Buffer D 每帧重新合成 direct light、emissive、GI 和 `FogSteps` 体积雾，验证只累积 noisy GI、不累积最终整张画面的取舍。
- 第六阶段做稳定性测试。移动相机、改变 SDF 形体、切换分辨率，观察重投影历史何时拖影、闪烁或断裂，并记录 settle 帧数。
- 第七阶段写教程边界。本地预览黑屏不能代表作者效果，后续应按 Buffer B/C/D/Image 分阶段截图验证；它是实时 GI 稳定性实验，不是离线路径追踪精度范例。

前端展示建议：
- 提供 BufferB hit-position、BufferA previous-hit、BufferC GI/sample-count、BufferD fog composite、Image DOF/bloom 五段切换。
- 给 `previousSample()` 做重投影调试层：previous UV、3x3 search candidate、final distance、accept/reject mask 和 sample count。
- 提供 GI-only accumulation 开关：current-only GI、history GI、direct-only、GI+direct、fog-only、full composite。
- 加黑屏排查向导：先查 Buffer B alpha，再查 Buffer C alpha/sample count，再查 Buffer D RGB，最后查 Image DOF 半径和 bloom。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：预览受限、多 buffer path traced GI、体积雾、reprojection 和 history accumulation；需要明确黑屏不是普通媒体缺失，而是反馈/历史链路问题。
- Pass / 状态结构：Common 定义 fractal SDF scene、材质、直接光、相机和雾参数。Buffer B 输出当前 hit position/depth；Buffer A 只是把上一帧 Buffer B 线性拷贝成 previous hit buffer。Buffer C 是 GI 历史层，读取当前 hit、previous hit 和上一帧 GI，`previousSample` 用上一帧相机投回屏幕并在 3x3 邻域筛选历史，`sampleIndirectLight` 做 cosine hemisphere indirect samples。Buffer D 合成 GI、directLight、emissive 和 `FogSteps` 体积散射。Image 做 bloom 和 ACESFilm。
- 资源判断：没有模型、音频或外部媒体资源；唯一 texture 是噪声/抖动辅助。效果成败取决于 buffer feedback 顺序、历史重投影和足够帧数。
- 预览边界：黑屏应优先查 Buffer B hit、Buffer C history、Buffer D composite 是否逐层有值，而不是按单 Image shader 调试。
- 教学定位：放入“路径追踪 GI / 世界空间重投影 / GI-only temporal accumulation / 体积雾合成”章节；后续导出 Buffer B/C/D 和 Image 的分阶段截图，补“历史 buffer settle 帧数”测试。

### 质量审计记录

审计结论：这篇应作为 path traced GI architecture / hit reprojection 的高阶参考，而不是靠单张截图学习的视觉 shader。当前本地预览黑屏，问题更可能在多 buffer feedback、历史帧和合成链路，而不是媒体资源缺失。

教学手册中建议用 pass 图讲：Buffer B 输出当前 hit position；Buffer A 保存上一帧 hit；Buffer C 只计算 noisy indirect GI，并通过 `previousSample` 把当前 world hit 投回上一帧相机，在 3x3 邻域按世界距离筛选历史样本；Buffer D 每帧重新合成 direct light、emissive 和 `FogSteps` 体积雾；Image 再做 DOF、bloom 和 ACES。这个结构的关键是只稳定 GI，不把整张最终图做 temporal blur。

质量边界：源码未见明确许可证；本地截图不能代表作者效果。后续应按 Buffer B/C/D/Image 分阶段截图和 settle 帧数验证，再写更完整教程。默认 `IndirectSamples=1`、`Bounces=1`，它是实时稳定性实验，不是离线路径追踪精度范例。
