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
输入
    当前像素：二维位置，像素空间
    分辨率：二维尺寸，单位=像素
    当前时间与帧间隔：标量，单位=秒
    噪声纹理：采样器，当前帧 Buffer D 只读取 A 通道作为雾积分起点抖动

输出
    最终颜色：RGBA，ACES 映射后的显示颜色，A=1

核心数据
    当前命中缓存：当前帧 Buffer B 的 RGBA；RGB=世界空间命中位置，A=1 表示命中、0 表示天空
    上一帧命中副本：当前帧 Buffer A 的 RGBA；逐像素复制上一帧 Buffer B，供几何历史验证
    GI 累积状态：Buffer C 跨帧反馈的 RGBA；RGB=线性间接辐射，A=有效样本数，最高实际到 151
    路径吞吐量：线性 RGB 权重，单条间接路径内初值=1；命中后乘漫反射色，但当前 Bounces=1，更新后不再被下一跳消费
    合成缓存：当前帧 Buffer D 的 RGBA；RGB=表面/天空与雾的线性颜色，A=近似相机深度，单位=世界单位

Pass/模块依赖
    Buffer A：读取上一帧 Buffer B -> 写当前帧“上一帧命中副本”
    Buffer B：无通道输入 -> 写当前帧世界位置命中缓存
    Buffer C：读取上一帧自身 GI、当前帧 Buffer B、当前帧 Buffer A -> 写当前帧 GI 累积状态
    Buffer D：读取当前帧 Buffer C、当前帧 Buffer B、外部噪声纹理 -> 写当前帧合成缓存
    Image：读取当前帧 Buffer D 的基础层与 mip -> 写最终颜色

顶层流程
    当前相机 = f建立旋转分形相机(当前时间, 焦距=1, 对焦距离=7.5, 光圈=0.025)
    当前观察射线 = f由像素生成世界射线(当前像素, 分辨率, 当前相机)

    Buffer A:
        上一帧命中副本 = f逐像素读取上一帧BufferB(当前像素)
        写出 上一帧命中副本

    Buffer B:
        [1] 当前命中 = f沿分形距离场寻找当前命中(
            当前相机.位置, 当前观察射线,
            先执行2次无条件距离步进, 最多再执行128步,
            命中条件=距离<0.015, 逃逸条件=距离>4
        )
        命中时再沿射线执行3次回退修正并写出 (命中位置_世界, 1)
        未命中时写出 (0, 0, 0, 0)

    Buffer C:
        如果 当前命中.A == 0:
            写出 (常量密度乘平行光颜色, 1)
        否则:
            当前法线 = f由六次距离查询估计世界法线(当前命中.RGB, 差分间距=0.015)
            [2] 间接方向 = f按余弦分布采样世界半球方向(当前法线, 当前像素与时间随机种子)
            [3] 本帧GI样本 = f追踪一次间接弹射(
                起点=当前命中.RGB, 初始吞吐量=(1,1,1), 最多反弹=1,
                每段最多32步, 命中条件=距离<0.015, 逃逸条件=距离>4
            )
            命中时样本 = 吞吐量 * (发光色 + 漫反射色 * 最多32步软阴影直射)
            逃逸时样本 = 吞吐量 * Henyey-Greenstein背景散射
            [4] 历史GI = f重投影并验证上一帧GI(
                当前命中, 上一帧相机, 上一帧命中副本, 上一帧BufferC,
                搜索3x3候选且按世界位置距离选择最近者
            )
            如果没有候选通过随深度缩放的阈值: 历史GI = (0,0,0,0)
            新样本数 = 历史GI.A + (历史GI.A > 150 ? 0 : 1)
            截断样本 = clamp(本帧GI样本, 0, 新样本数 / 10)
            写出 (按 1/新样本数 增量混合历史GI与截断样本, 新样本数)

    Buffer D:
        如果 当前命中.A != 0:
            [5] 表面颜色 = 发光色 + 漫反射色 * (当前GI + 最多32步软阴影直射)
            雾积分上限 = min(13, 相机到命中位置的世界距离)
        否则:
            表面颜色 = Buffer C 的背景颜色
            雾积分上限 = 13
        雾步长 = 雾积分上限 / 8
        雾采样位置 = 当前相机.位置 + 当前观察射线 * 雾步长 * 噪声纹理.A
        雾颜色 = (0,0,0); 雾透射率 = (1,1,1)
        固定循环 8 次:
            雾透射率 *= exp(-介质密度 * 雾步长)
            雾颜色 += 单步散射颜色 * 雾透射率 * f估计平行光可见度(雾采样位置, 最多32步)
            雾采样位置 += 当前观察射线 * 雾步长
        合成颜色 = 表面颜色 * 雾透射率 + 雾颜色
        写出 (合成颜色, 相机到当前命中缓存.RGB的距离)
        注意：天空像素仍用命中缓存中的零位置计算 A，后续景深会把这项错误深度当真

    Image:
        [6] 景深颜色 = f按BufferD深度执行可变圆盘聚合(对焦距离=7.5, 模糊半径上限=0.3屏高乘光圈)
        泛光颜色 = f执行5x5高斯mip采样(Buffer D, 尺度=0.07屏高, 共25次采样)
        最终颜色 = (f执行ACES映射(景深颜色 + 0.06 * 泛光颜色), 1)
```

### 逻辑梳理

一句话心智模型：先把当前世界命中位置单独缓存，再只对低频 GI 做路径采样和跨帧重投影，最后在锐利几何上重加直射、雾、景深与泛光。

1. **保存前后两帧的几何依据。** Buffer A 消费上一帧 Buffer B，原样产出上一帧世界命中位置；Buffer B 同时从当前相机发射观察射线，产出当前帧命中位置。两份位置缓存随后让 Buffer C 能比较“同一个世界点”而不是仅比较屏幕像素。
2. **为当前表面生成一个 GI 样本。** Buffer C 消费当前命中位置，先估计法线，再按余弦分布发出一条间接射线。该射线最多走 32 次距离查询且只允许一次反弹，命中时取发光与带阴影直射，逃逸时取相函数背景，因此每像素每帧只产生一个高方差线性辐射样本。
3. **用路径吞吐量表达反射权重。** 间接路径的吞吐量从白色开始，命中后乘表面漫反射色，理论上供下一跳使用；当前编译常量把反弹数固定为 1，所以这次更新不会进入第二跳。这个实现仍展示了路径积分的数据接口，但画面实际只有一次间接弹射。
4. **按世界位置验证历史。** 当前命中点被投影到上一帧相机，在上一帧命中副本的 3x3 邻域中寻找世界距离最近者；只有几何误差低于随深度缩放的阈值，才读取对应的上一帧 GI。源码的屏幕越界判断使用两个条件的 `&&`，会漏掉只在单轴越界的候选，这是历史污染风险。
5. **累计低频 GI 而保留锐利边界。** 通过验证的历史 RGB 与本帧一个样本按递增样本数混合，低样本阶段还把异常亮值截到 `样本数/10`；A 通道在 150 时仍会再加一次，因此上限实际为 151。未命中像素则直接写常量背景，不参与重投影。
6. **重新组合表面与体积。** Buffer D 消费锐利的当前命中、平滑 GI 和噪声 A 通道，在当前表面重新计算材质与直射，再沿观察射线固定积 8 段雾。每段还调用最多 32 步的光源可见度查询，产出的 RGB 供后处理，A 供景深。
7. **后处理并暴露深度缺陷。** Image 消费 Buffer D，按 A 通道聚合景深，再取 25 个 mip 高斯样本形成泛光并做 ACES。天空像素的 A 是“相机到零向量”的距离而不是天空深度，因此景深可能错误模糊背景；源码中的 `DoFSamples=128` 也没有控制实际圆盘循环。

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
