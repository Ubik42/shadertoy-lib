# Raytraced Rolling Ball

```yaml
id: DstcWn
name: Raytraced Rolling Ball
author: Shane
source_url: https://www.shadertoy.com/view/DstcWn
local_folder: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball
thumbnail: assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/thumbnail.jpg
render_sample: artifacts/render-samples/DstcWn-Raytraced_Rolling_Ball.png
deep_status: reviewed_visual_and_code
```

## 简介

Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。

## 视觉理解

本地截图显示一条黑色高反射走廊，墙面、地面和滚动球体上铺满彩色发光方块。画面有明显 Monte Carlo 噪声、景深模糊、bloom 和强反射，中心球体反射周围灯块，远处通道逐渐暗下去。

它不是普通后处理滤镜，而是 Buffer A 中实时伪路径追踪出带深度的场景，Image pass 再做景深和廉价 bloom。推荐归入 path-tracing、lighting-materials、multi-pass-feedback、postprocessing、patterns-geometry 和 visual-composition。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Buffer A + Image。Buffer A 负责渲染和时间积累。场景求交由 `intersect` 在一个滚动球和盒状走廊内表面之间取最近命中，球用解析 sphere intersection，走廊用改造的 box intersection。球和墙面的图案来自 `distField` / `distField2`，用随机 cell、旋转条纹和方格生成 emissive 面板。

每个像素每帧做 `sampNum=12` 个采样，每条路径最多 3 次 bounce。命中表面后先把当前 emissive 乘以 throughput 累加，再把 throughput 乘以表面颜色，下一跳用 `reflect` 和 cosine hemisphere 方向按 roughness 混合。这样可以让彩色发光格子通过反射和多跳把颜色带到球体、墙面和地面上。

Buffer A 的 alpha 存第一跳距离，颜色和上一帧同像素结果混合做 temporal accumulation。源码也说明没有 camera reprojection，因此运动时会有时间模糊。Image pass 读取 Buffer A，用 `DpthFld` 按 alpha 深度做 25 taps 景深，再用 `HARDWARE_BLOOM` 从 mip/随机偏移采样亮部，最后做彩色暗角和 gamma。

### 教学拆解建议

- 教学书中可和 `Pseudo Realtime Path Tracing` 放成一组，说明同类架构如何换主体和后期。
- 可补一张数据流图：Buffer A path trace/alpha depth -> Image DOF -> hardware bloom -> grade。
- 前端源码入口应优先跳到 Buffer A 的 bounce loop 和 Image pass 的 `DpthFld`。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交。难度 5，定位：参考样本。

学习说明：

Raytraced Rolling Ball 是一个实时伪路径追踪走廊场景。它用解析球体/盒体求交、程序化 emissive 方格、多跳粗糙反射和 temporal accumulation 生成彩色全局光照，再用深度场景深和硬件 bloom 做最终镜头感。适合学习小场景 path tracing、发光材质传播和 buffer 后处理分工。

学习要点：
- 简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。
- emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。
- 通过 throughput *= surfaceColor 可以模拟彩色反射对后续 bounce 的染色。
- alpha 通道存线性距离，后处理阶段就能做景深。

练习方向：
- 第一阶段做解析几何命中。只实现滚动球和盒状走廊的求交，把第一跳距离写入 alpha，同时输出 normal 色、surface id 色和深度灰度。这个阶段要确认几何预算很低，后续才能把算力留给采样和 bounce。
- 第二阶段单独研究发光图案。把 `distField/distField2` 的程序方格显示成 UV 调试图，分别看球面和墙面上的 cell id、发光 mask 和颜色随机性。目标是理解光源不是外部贴图或真实灯具，而是程序材质在命中表面上产生的 emissive 区域。
- 第三阶段实现低样本路径循环。先 1 bounce 只累加直接命中 emission，再 2/3 bounce 引入 `emissive * throughput` 与 `throughput *= surfaceColor`。用分屏显示每跳贡献，观察彩色方格如何通过 throughput 染到球体和走廊。
- 第四阶段加入粗糙反射取舍。下一跳方向从纯镜面反射逐步混入 cosine hemisphere diffuse，比较球面反射清晰度、走廊噪声、彩色 GI 强度和收敛速度。这里要写清它是艺术化 roughness 混合，不是完整微表面 BRDF。
- 第五阶段接 temporal accumulation。分别测试静止相机、滚动球、移动相机三种状态，观察累积如何降低噪声，也如何因为缺少重投影产生 smear。把“时间累积节省采样”和“运动拖影代价”一起记录。
- 第六阶段拆 Image pass 后期。依次打开 alpha-depth DOF、hardware bloom、暗角、曝光和 gamma，并保留 Buffer A 原始 path trace 结果对照。最终数据流应写成：Buffer A 负责光线与能量传播，Image pass 负责摄影感，不要把 bloom/DOF 误认为路径追踪本身。

### 学习拆解与前端展示补充

- 增加 path-loop inspector。按 sample index 和 bounce index 显示 first hit distance、surface id、emissive hit、throughput、next direction、roughness mix 和每跳 radiance 贡献。
- 做 procedural-light-panel view。拆出球面/墙面 `distField` 方格、cell random、emissive mask、surface albedo 和发光颜色，说明灯源来自程序材质而不是外部模型灯具。
- 建 temporal-accumulation comparison。对比 1/4/16/64 帧、静止相机、滚动球、相机移动三组，标注无重投影造成的 smear。
- 做 postprocess split。显示 Buffer A raw path trace、alpha depth、25 taps DOF、hardware bloom、vignette、grade/gamma 和最终图。
- 前端展示建议：提供 BufferA/Image pass split、bounce contribution scrubber、emissive tile debug、throughput color trail、accumulation frame slider、DOF/bloom toggles、motion-smear warning、license-unknown badge 和“低样本伪路径追踪 + 摄影后期非完整离线 path tracer”提示。

## 其他信息

### 可复用技巧

- 简单场景可以用解析求交替代 SDF march，把预算留给多采样和多 bounce。
- emissive 面板不一定要是真几何，程序化图案也能作为光源参与路径累积。
- 通过 `throughput *= surfaceColor` 可以模拟彩色反射对后续 bounce 的染色。
- alpha 通道存线性距离，后处理阶段就能做景深。
- 用上一帧 buffer 混合能降低路径追踪噪声，但运动画面会产生拖影。

### 局限

- 这是实时伪路径追踪，采样数和 bounce 数都较低，噪声明显。
- temporal accumulation 没有重投影，球体和相机运动时会产生模糊。
- bloom 使用 mip/jitter 的硬件近似，便宜但不可精确控制亮部扩散。
- 源码没有明确整体许可证标记，后续复用应保留来源链接。
- 本条目已完成源码和本地截图复核。

### 二次复查记录

Raytraced Rolling Ball 在教学地图里应归入“实时伪路径追踪小场景”的分支，适合放在基础 ray tracer 与完整 path tracer 之间。它的场景非常克制：一个解析球和一个盒状走廊，但作者把预算花在 12 samples、3 bounce、程序化 emissive tile、粗糙反射和时间累积上，所以画面看起来有彩色全局光、反射和摄影后期，而不是普通 raymarch demo。

最值得拆的是光如何进入系统。球面和墙面都不是放了真实灯具，而是用 `distField` / `distField2` 生成方格距离场，再按 cell id 随机决定哪些格子发光。路径循环每次命中表面先 `sCol += emissive * through`，再 `through *= oCol`，下一跳方向在镜面反射和余弦半球采样之间按 roughness 混合。这样发光格子的颜色会通过 throughput 被带到后续表面，形成“像 GI 一样”的染色。

和 `Pseudo Realtime Path Tracing` 相比，这条更强调滚动球作为反射主体，以及 Image pass 的镜头后处理。Buffer A 的 alpha 存第一跳平均距离，Image pass 用它做 25 taps 景深；随后 `HARDWARE_BLOOM` 用 mip/jitter 采样叠出亮部扩散。教学上要把它拆成两个阶段：Buffer A 负责光线与能量传播，Image 负责摄影感。

它的独特点是工程取舍非常清楚：解析求交节省几何成本，发光图案节省光源管理成本，时间累积节省单帧采样成本，后处理弥补低样本噪声。缺点也同样清楚：没有重投影，所以相机和球运动会产生 temporal smear；粗糙反射是艺术混合，不是严谨 BRDF。

### 质量审计记录

审计结论：这是解析求交小场景上的实时伪路径追踪与后处理案例，源码没有明确统一许可证。它适合放在基础 ray tracer 和完整 path tracer 之间，讲低样本、多 bounce、发光图案和 temporal accumulation 的取舍。

教学拆解应按 pass 分层：Buffer A 用解析球/盒求交、程序 emissive 方格、12 samples、3 bounce 和 throughput 累积模拟彩色间接光，并把第一跳深度写入 alpha；Image pass 读取颜色/深度做景深、硬件 bloom、暗角和 gamma。这样能清楚区分能量传播和摄影后期。

质量边界：采样数低，temporal accumulation 无重投影，运动会拖影；bloom 是 mip/jitter 近似。手册中应把它与同类伪 path tracing 案例并排讲工程取舍。

### 复核证据

- 本地截图：`artifacts/render-samples/DstcWn-Raytraced_Rolling_Ball.png`
- 本地源码：`assets/love-top-1000/000151-DstcWn-Raytraced_Rolling_Ball/buffer_a.glsl`、`image.glsl`
- 输入资源：`buffer` feedback x2、`texture` x2，本地预览可加载。
