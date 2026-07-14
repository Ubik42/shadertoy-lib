# Basic Montecarlo

```yaml
id: MsdGzl
name: Basic Montecarlo
author: iq
source_url: https://www.shadertoy.com/view/MsdGzl
local_folder: assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo
render_sample: artifacts/render-samples/MsdGzl-Basic_Montecarlo.png
deep_status: reviewed_visual_and_code_restricted
```

## 简介

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。

## 视觉理解

截图是带强烈噪点的路径追踪画面：重复分形/盒体结构形成室内峡谷，中央有金属球，阳光从上方照入并在地面产生间接照明。噪点不是渲染失败，而是每像素每帧一条路径、逐帧累积尚未完全收敛的结果。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性
函数 f缓冲区A(像素坐标, 上一帧累计, 帧号):
    f设置随机种子(像素坐标, 帧号)
    抖动坐标 = 像素坐标 - 0.5 + f二维随机数()
    世界射线 = f构造静态相机射线(抖动坐标, 视点=(0,0,0), 目标=(1.5,0.7,1.5))
    [1] 历史 = f读取上一帧状态(上一帧累计, 像素坐标); 如果 帧号 == 0: 历史 = (0,0,0,0)
    当前样本 = f追踪路径(世界射线.起点, 世界射线.方向)
    返回 历史 + (当前样本.r, 当前样本.g, 当前样本.b, 1)
函数 f追踪路径(射线起点, 射线方向):
    路径吞吐 = (1,1,1); 辐亮度 = (0,0,0); 首交距离 = 0
    最多循环 4 个反弹，不使用俄罗斯轮盘赌:
        [2] 命中 = f光线步进命中(射线起点, 射线方向, f场景距离, 128, 0.0001, 16)
        如果 未命中 且 是首段: 返回 f首段天空颜色(射线方向)
        如果 未命中: 结束循环
        命中点 = 射线起点 + 命中.距离 * 射线方向
        [3] 法线 = f六次中心差分法线(命中点, f场景距离, 0.0001)
        材质 = f按材质编号选择表面(命中.材质编号)
        [4] 太阳可见度 = f方向可见度步进(命中点, 太阳方向, 最大80步, 最远12)
        天空方向 = f余弦半球采样(法线); 如果 天空方向.y < 0: 天空方向 = -天空方向
        天空可见度 = f方向可见度步进(命中点, 天空方向, 最大80步, 最远12)
        辐亮度 += f计算太阳与天空直接光(材质, 路径吞吐, 法线, 太阳可见度, 天空可见度)
        [5] 路径吞吐 *= 材质.表面色
        射线方向 = f采样漫反射或粗糙金属方向(射线方向, 法线, 材质)
        射线起点 = 命中点
    返回 f按首交距离混合空气雾(辐亮度, 首交距离)
函数 f图像输出(像素坐标, 当前帧累计):
    [6] 均值 = 当前帧累计.rgb / 当前帧累计.a
    显示色 = f暗部压缩(f色调映射(均值, 1.4), 0.4545)
    输出颜色 = (显示色 * f暗角(像素坐标), 1)
    返回 输出颜色
```

### 逻辑梳理

1. Buffer A 的 `iChannel0` 是自身上一帧的 RGBA：RGB 保存历帧颜色总和，A 保存样本数；只有 `iFrame==0` 时清零。
2. 当前帧用像素坐标和帧号播种，每像素只生成 1 条带子像素抖动的相机路径，场景和相机本身都不随时间变化。
3. 每段路径在世界空间调用 `intersect`，以最多 128 次 `map` 查询、`0.0001` 命中阈值和 16 单位最远距离寻找重复盒分形、金属球或地面。
4. 命中后用 6 次额外场查询求法线，再分别向固定太阳和随机天空方向做最多 80 步的二值遮挡查询。
5. 直接光加入当前辐亮度后，`colorMask` 乘表面色；漫反射走余弦半球方向，金属走镜面反射加极小球内扰动，最多固定 4 段，遇到天空提前结束，不做俄罗斯轮盘赌。
6. 当前样本以 `(rgb,1)` 加到历史；Image 在当前帧读取 Buffer A，除以 A 得到均值，再执行 tone map、gamma 和暗角，形成逐帧收敛的噪声画面。

### 关键算法

下文第 1 项把[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)接成未缩放样本和与计数，第 5 项把[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)接成 4 段、无俄罗斯轮盘赌且逐顶点加入显式直接光的版本。

本节事实核对自本地 [buffer_a.glsl](../../../assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo/buffer_a.glsl)、[image.glsl](../../../assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo/image.glsl) 与 [shader.json](../../../assets/love-top-1000/000218-MsdGzl-Basic_Montecarlo/shader.json)。

**1. 上一帧累计是 Monte Carlo 样本和，不是颜色反馈特效。** 这部分接线遵循[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但状态更新只是 `data += vec4(calculateColor(...), 1.0)`。第 `N` 帧后 `data.rgb=ΣL_k`、`data.a=N`，Image 显示 `ΣL_k/N`。每像素每帧恰好 1 个样本；全局 `seed` 被 `frand` 按调用顺序原地更新，并由像素坐标和 `iFrame` 重播种，作者元数据也明确警告该旧随机数更噪且有偏。代码仅在 `iFrame==0` 重置，没有相机、分辨率或场景变化检测。当前相机和几何是静态的，所以现状可累积；一旦把时间或交互接入场景，就必须同步清历史。

**2. 主射线是标准 SDF 步进，材质编号随最近距离一起返回。** `intersect` 对应[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)中的命中骨架：`t` 从 `0.01` 开始，每步执行 `h=map(ro+rd*t)` 和 `t+=h.x`，在 `h.x<0.0001` 或 `t>16` 时停止，最多 128 次。`map` 的 XZ 坐标先按周期 2 重复，再做 6 轮分形盒折叠，并与小球和地面取最近值；循环内的 `float h=float(m)/6.0` 从未参与后续表达式，是可直接删除的死变量。减小阈值会提高贴面精度但增加步数，扩大场形变而不保持保守距离则会增加跨面风险。每个像素路径最多 4 段，因此主射线上限是 `4×128=512` 次 `map`。

**3. 法线固定使用 6 次中心差分场查询。** `calcNormal` 分别计算 `map(p+εx)-map(p-εx)`、Y 差分和 Z 差分，再归一化，其中 `ε=0.0001`。这使每个有效命中额外调用 6 次 `map`，四次命中最多 24 次；它没有 AO、曲率或纹理法线查询。增大 ε 会平滑细节，过小则更容易放大浮点误差。

**4. 每个顶点显式查询太阳和天空可见度。** 两次 `light` 都在 `dot(lightDir,nor)>0.00001` 时调用 `shadow`，其行为是[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)的硬遮挡变体：从 `t=0.001` 出发，最多 80 次 `map`，在距离低于 `0.0001` 或超过 12 时停止，只返回 0/1。天空方向由余弦半球采样后强制翻到 `y>=0`，贡献再除以 `dot(nor,skyDir)+0.00001`。最坏情况下每个命中有 160 次阴影场查询，四个命中是 640 次；连同主射线 512 次和法线 24 次，完整路径的 `map` 调用上限为 **1176 次**。每次 `map` 又固定执行 6 轮分形折叠，因此对应最多 7056 轮内部折叠；阴影因背光而跳过时实际成本更低。

**5. 路径以固定深度和吞吐累乘终止。** `colorMask *= surfColor` 让后续直接光经过此前材质衰减；非金属以 `cosineDirection(nor)` 继续，金属以 `normalize(reflect(...)) + glo*uniformVector()` 继续，其中金属 `surfSpecN=2000` 使 `glo²` 很小。没有 Russian roulette、MIS 权重或显式 PDF 状态，终止只来自 4 次固定上限或 `intersect` 未命中。首段 miss 直接返回天空，后续 miss 结束；首交距离还通过 `exp2(-0.2*fdis)` 混入经验雾。元数据声称关闭镜面反射，但可执行代码仍保留金属反射和直接光中的高光，只是非金属的随机镜面分支被注释。

**6. Image 只负责从累计状态恢复显示色。** `col=data.xyz/data.w` 后使用 `col*1.4/(1+col)` 压缩高亮、`pow(col,0.4545)` 做近似 gamma，再乘四边变暗的暗角。Buffer A 的 `iChannel0` 是上一帧，Image 的 `iChannel0` 是当前帧已写完的 Buffer A；两个 Pass 都没有外部纹理。tone map 强度增大会整体更亮但更早压缩高光，它不改变路径积分的样本权重。

### 难点效果怎样形成

噪点、间接照明和清晰硬阴影来自三层不同机制：帧间累计控制噪声；随机 bounce 与 `colorMask` 传播前序材质的间接贡献；每个顶点额外执行太阳/天空可见度查询，保证直接光不必靠路径偶然撞中光源。分形峡谷则完全来自 `map` 的 XZ 重复与 6 轮盒折叠，不是路径追踪自动生成的复杂几何。

可执行删层验证：把两处 `shadow(...)` 替换为 `1.0` 后，分形轮廓、金属球、随机 bounce 和渐进降噪都仍在，但太阳与天空会穿过遮挡，缝隙、球底和峡谷内的硬阴影消失；若只把上一帧 `data` 固定清零，光照结构仍在，却会永久停留在每像素 1 样本的强噪声状态。

## 其他信息

### 可复用技巧

- path tracing 示例可拆成随机数、采样方向、SDF 求交、显式光源采样、累积显示五层。
- 将 sample count 存在累计 buffer 的 alpha 里，image pass 可直接 `rgb/a` 得到收敛结果。
- 低质量随机数会显著影响噪点和偏差，作者也在描述里明确提示。

### 局限

- 源码明确限制托管、展示、分发、商业/非商业项目使用、NFT 和 AI 训练；本条仅作为个人理解资料，不作为训练候选。
- 本地截图只跑了有限帧，画面噪点会比长时间累积更强。

### 教学拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching。难度 4，定位：进阶样本。

学习说明：

一个渐进式 Monte Carlo/path tracing 教学 shader。它用 SDF sphere tracing 找交点，用随机半球方向做多次反弹，并把每帧的一条路径累积到 buffer 中，最终在 image pass 里平均、tone map 和 gamma 校正。读者应先用它理解 progressive accumulation，再进入 `GLSL smallpt`、`Path traced GI`、MIS 和 Disney BRDF/BSDF 这些更复杂的路径。

学习要点：
- 这条是渐进式 Monte Carlo/path tracing 结构课，不是普通直接光照 SDF shader。
- Buffer A 每帧每像素只打一条随机路径并累加到历史 buffer，Image pass 用 `rgb/a` 显示逐渐收敛的均值。
- 随机数、半球采样方向、SDF sphere tracing 求交、显式 sun/sky 采样和 bounce 吞吐量构成完整闭环。
- 每个命中点主动估计太阳与天空可见性，再继续随机反弹，能引出 next-event estimation 的降噪意义。
- 随机质量、样本数和帧累积直接决定噪点与偏差，本地有限帧截图不代表长时间收敛质量。

练习方向：
- 第一阶段建立渐进累积框架。写一个每帧每像素 1 sample 的 Buffer A，把 sample count 存进 alpha，Image pass 用 `rgb/a` 求均值；同时输出 sample count、首帧随机种子、当前帧贡献和累积均值四个调试视图。
- 第二阶段做最小 SDF 路径追踪场景。用平面和球体作为唯一几何，先只实现一次 diffuse 半球 bounce，单独显示 first hit normal、albedo、命中距离和是否 miss sky。把几何求交和路径积分分开读。
- 第三阶段加入多 bounce throughput。用 `colorMask` 或 throughput 记录每次反弹后的能量衰减，把 bounce 0、1、2、3 的贡献分别输出。学习者要理解路径颜色不是每次独立算出来的，而是被前面材质不断乘掉。
- 第四阶段加入显式太阳采样。每个命中点主动采样 sun 和 sky dome，再用 shadow 查询可见性；用相同帧数对比“只靠随机路径碰到光源”和“next-event estimation”在噪点、阴影和收敛速度上的差异。
- 第五阶段加入材质分支。分别做 diffuse、metal mirror、rough metal 和不同 albedo，把反射方向、粗糙扰动、throughput 和最终贡献输出。通过这个练习解释材质如何改变路径方向和能量分布。
- 第六阶段研究随机数质量。更换 hash、frame seed、pixel seed、blue-noise/white-noise 输入和半球采样策略，保存同样帧数下的噪点差异。要区分方差、偏差、条纹相关和低频闪烁。
- 第七阶段做收敛曲线。输出 1、4、16、64、256、1024 帧的同一视角截图，记录噪声下降、暗部收敛、caustic 缺失和小光源难采样问题。有限帧静态样张不能代表长时间 path tracing 质量。
- 第八阶段整理原创最小 path tracer。受限源码只作为结构学习材料；可复用练习应另写累积 buffer、SDF 求交、显式光源采样、随机 bounce、throughput 和 tone mapping 这些概念，不复制原实现。

前端展示建议：
- 突出受限源码边界，只展示结构、链接和未改截图。
- 让累积框架可见：当前帧 sample、历史 buffer、alpha sample count、`rgb/a` 均值、tone map/gamma/vignette。
- 拆路径状态：随机种子、first hit、normal、material、throughput、sun/sky 直接光、bounce 方向和每次贡献。
- 用时间轴展示 1/4/16/64/256/1024 帧截图、噪声下降、暗部收敛、小光源方差和随机数质量对照。
- 做成“Basic Montecarlo 渐进路径追踪页”，包含累积 buffer、bounce 路径调试、next-event estimation 对照、随机质量测试和严格受限授权提示。

### 二次复查记录

这篇是渐进式 path tracing 的基础课，适合放在“Monte Carlo 积分为什么需要累积”的章节。它和单帧多采样 path tracer 不同：Buffer A 每帧只给每个像素打一条随机路径，然后把颜色累加到上一帧 buffer，Image pass 再用 `rgb/a` 得到均值。这种结构让学习者直接看到样本数、噪声和收敛之间的关系，也解释了为什么预览截图会带噪点。

源码层次可以拆成五层。第一层是随机数：`srand(ivec2(fragCoord), iFrame)` 把像素和帧号混成旧式 `rand()` 种子。第二层是采样方向：`cosineDirection(nor)` 做漫反射半球采样，`uniformVector()` 给金属粗糙反射和天空采样使用。第三层是几何：`map()` 用重复盒分形、一个金属小球和地面组成 SDF，`intersect()` 仍然用 sphere tracing 找最近命中。第四层是每个命中点的显式光照：太阳方向与天空方向都被直接采样，并通过 `shadow()` 判断遮挡。第五层才是 bounce：`colorMask` 乘上表面颜色后，漫反射随机半球继续，金属沿反射方向加粗糙扰动继续。

`calculateColor()` 最多做 4 次 bounce，但它不是纯粹“打到光源才有贡献”的 naive path tracer；每个顶点都会显式估计 sun 和 sky dome 的直接光，再继续随机弹射收集间接光。这能在教学上引出 next-event estimation 的动机：完全靠路径偶然命中小光源会非常慢，而在每个表面点主动问一次“光源从这里可见吗”可以大幅降噪。它还保留了雾化远景 `ff = exp2(-0.2*fdis)` 和 Image pass 的 tone map/gamma/vignette，说明 path tracing 输出仍然需要显示映射。

它的独特亮点是“最少工程包住完整路径追踪闭环”：SDF 求交、显式直接光、随机 bounce、逐帧累积、显示平均都在一处。局限也必须严肃标注：源码声明非常严格，只能作为链接和截图层面的教育参考；同时它使用旧式随机数，作者也提示随机质量会影响噪声与偏差。我们的手册应讲思想和结构，不应把源码当可复用素材。

### 质量审计记录

审计结论：这篇应归入 progressive Monte Carlo path tracing / SDF intersection / restricted educational reference。它是路径追踪结构课，不是普通 SDF 光照 shader。

教学手册中建议按闭环讲：Buffer A 每帧每像素打一条随机路径，`srand(ivec2(fragCoord), iFrame)` 初始化随机数，`intersect` 用 sphere tracing 找 SDF 命中；每个顶点显式采样 sun 和 sky dome，用 `shadow` 做遮挡；diffuse 用 `cosineDirection(nor)` 继续弹射，metal 用反射加 `uniformVector` 粗糙扰动；`colorMask` 累乘路径吞吐，最终把 `vec4(calculateColor(...),1)` 累加到 buffer。Image pass 用 `rgb/a` 求均值，再 tone map、gamma 和 vignette。

质量边界：源码明确禁止托管、展示、分发、商业/非商业项目、NFT 和 AI 训练，只能作为链接、归纳和未改截图层面的教育参考。知识库应讲 Monte Carlo 累积、显式直接光和随机 bounce 的思想，不复用源码。
