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

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
引用 公共逻辑::随机积分的跨帧累积与历史有效性

输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    当前帧号：整数状态，当前帧
    鼠标：二维交互位置，像素空间
    材质噪声纹理：二维采样器，nearest/repeat，Buffer A 的 iChannel1
    泛光噪声纹理：二维采样器，linear/repeat，Image 的 iChannel1；与材质噪声不是同一资源
    历史路径纹理：上一帧 Buffer A，RGBA；RGB=短时累计辐射，A=第一段距离的短时均值

输出
    最终颜色：RGBA，近似显示空间

核心数据
    世界射线：记录，起点=三维位置<世界空间>，方向=单位方向<世界空间>
    命中记录：记录，距离=非负近似世界距离或 1e8 未命中哨兵，法线=单位方向<世界空间>，物体编号=0 球/1 走廊
    路径通量：线性 RGB 权重，当前路径状态；只是底色连乘，不含 BRDF、余弦项或 PDF 校正
    路径辐射：线性 RGB，当前样本状态
    首次距离：非负近似距离，世界单位；写入 Buffer A 的 A 通道

Pass/模块依赖
    Buffer A 当前帧读取 Buffer A 上一帧 iChannel0，并写当前帧 RGBA 路径结果
    Image 当前帧以 mipmap 读取当前 Buffer A iChannel0，同时读取独立泛光噪声 iChannel1

顶层流程
    屏幕坐标 = (当前像素 - 0.5 * 屏幕尺寸) / 屏幕尺寸.y
    相机基与相机位置 = f建立前进摇摆相机(时间, 鼠标)
    球体 = f更新相机前方滚动球(时间, 相机位置)
    帧辐射和 = 线性 RGB(0)
    首次距离均值 = 0
    对 样本编号 从 0 到 11：
        世界射线 = f生成抖动世界射线(屏幕坐标, 相机基, 样本编号)
        路径辐射 = 线性 RGB(0)
        路径通量 = 线性 RGB(1)
        首次距离 = 1e8
        对 反弹编号 从 0 到 2：
            [1] 命中记录 = f求球与走廊最近解析命中(世界射线, 球体)
            如果 反弹编号 == 0：
                首次距离 = 命中记录.距离
                首次距离均值 += 首次距离 / 12
            世界射线.起点 += 世界射线.方向 * 命中记录.距离
            如果 命中记录.距离 < 1e8：
                [2] 材质 = f生成命中表面方格材质(世界射线.起点, 命中记录, 材质噪声纹理)
                [3] 路径辐射 += 材质.发光颜色 * 路径通量
                路径通量 *= 材质.底色
                [4] 世界射线.方向 = f按粗糙度混合镜面与余弦方向(世界射线.方向, 命中记录.法线, 材质.粗糙度)
                世界射线.起点 += 1e-5 * 命中记录.法线
            如果 帧辐射和.r > 1e5：结束反弹循环
        路径辐射 *= 1 / (1 + 0.02 * 首次距离^2)
        帧辐射和 += 路径辐射
        如果 路径辐射.r > 1e5：结束样本循环
    当前路径结果 = RGBA(帧辐射和 / 12, 首次距离均值)
    历史权重 = 当前帧号 < 2 ? 0 : 0.5
    [5] 当前 Buffer A = 线性混合(当前路径结果, 历史路径纹理[当前像素], 历史权重)
    归一化纹理坐标 = 当前像素 / 屏幕尺寸
    [6] 景深颜色 = f按深度聚合二十五点颜色(当前 Buffer A, 归一化纹理坐标, 焦点距离=3.5, 模糊深度带=2)
    [7] 泛光颜色 = f聚合八层噪声偏移Mip(当前 Buffer A, 泛光噪声纹理, 归一化纹理坐标)
    合成颜色 = f混合彩色边缘(景深颜色 + smoothstep(0.05, 1, 泛光颜色), 归一化纹理坐标)
    最终颜色 = pow(max(合成颜色, 0), 1 / 2.2)

函数 f求球与走廊最近解析命中(
    世界射线: 记录<世界空间>,
    球体: 记录<世界空间>
) -> 命中记录<距离、法线、物体编号>
    球命中 = f解析求交滚动球(世界射线, 球体)
    走廊命中 = f解析求交无端盖盒廊(世界射线, 半尺寸=(2, 1.5, 1e8))
    返回 距离更小的命中；走廊法线依赖求交过程写入的全局 boxNrm
```

### 逻辑梳理

一句话心智模型：用少量解析几何支撑 12 条三反弹随机路径，再把短时历史、深度景深和 mip 泛光叠成滚动发光球的摄影画面。

1. **建立运动场景与主射线。** 当前像素、时间和鼠标先生成沿走廊前进并摇摆的世界空间相机，球心保持在相机前方并左右滚动；产出的相机基和球体位置供本像素的 12 个随机样本共享。
2. **取得每段最近命中。** 每个样本产生一条抖动射线，每条路径最多走 3 段；每段同时解析求交球体与无前后端盖的走廊并保留较近记录，第一段距离另外送往深度通道。球或墙的轮廓由这一步确定，正常满预算为 36 组最近命中。
3. **把命中点变成发光材质。** 上一步的物体编号和法线决定表面参数化：球面转到球心局部空间后做立方映射，走廊按墙面选择世界平面；两套程序距离场结合材质噪声，输出底色、发光颜色和粗糙度供路径更新。
4. **递推辐射与路径通量。** 当前命中的发光颜色乘既有通量后加入路径辐射，通量再乘表面底色；下一方向按粗糙度在镜面反射和余弦半球方向间插值。这里没有 BRDF、余弦项、PDF 或光源采样，因此输出是风格化多跳染色，不是无偏路径积分。
5. **合并样本与短时历史。** 12 条路径的 RGB 取平均，第一段距离也取平均写入 A；前两帧直接使用当前结果，之后与上一帧同像素做 50/50 混合。产出的 Buffer A 同时给下一帧反馈和本帧 Image 使用，但没有重投影，所以运动必然带短拖影。
6. **由深度生成景深。** Image 先读取一次 A 通道求模糊量，再按写死的 `800x450` 尺度聚合 25 个 RGB 样本；该景深结果继续进入最终合成，分辨率变化时模糊半径不会按真实像素一致缩放。
7. **加入泛光并编码显示。** 独立噪声纹理扰动 8 个显式 mip 采样，形成宽泛光并加到景深颜色；画面边缘再混入通道轮换色，最后做 `1/2.2` 幂编码。于是路径阶段已经存在的发光与反射被保留，后期只扩大光晕和镜头感。

### 关键算法

下文第 3、4 项把[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)实现为 12 条三段风格化反射路径，第 5 项则采用[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的无重投影固定权重 EMA。

**1. 解析球/走廊求交把几何成本固定在两个候选。** 本例复用[「解析射线基元求交与最近命中」](../公共逻辑/解析射线基元求交与最近命中.md)的最近命中协议。`sphereIntersect` 以 `h=b*b-c` 判断球根，`b=dot(ro-center,rd)`、`c=|ro-center|^2-radius^2`；`b>0` 或 `h<0` 返回 `1e8`，否则取近根 `-b-sqrt(h)`。`boxIntersect` 分别求 X/Y 两组平面，Z 方向尺寸是 `1e8`，因此实际是无端盖走廊。正常路径是 `12*3=36` 次 `intersect`，即 36 次球求交和 36 次盒求交；只有两个 `>1e5` 的极端颜色守卫可提前停止。`boxNrm` 是 `intersect` 写、`getNorm` 读的全局副作用，不能把两者乱序。

**2. 发光面板是命中后计算的程序材质，不是额外几何。** 球体局部点经旋转和 `cubeMap` 得到面 UV，走廊则从 `xy/yz/xz` 中按墙面选择。`distField2` 分格并以距离 `d` 生成边框，`distField` 生成随机旋转条纹；两者输出的 cell id 继续驱动颜色、闪烁发光和 roughness。`hash21` 真实读取 Buffer A `iChannel1` 的 nearest/repeat 噪声纹理：球材质最多 7 次，墙体分支最多 8 次，因此全部 36 段命中时最坏为 288 次该纹理读取。图案尺度越大，格子越密，但 `sf=1/resolution.y` 的边界平滑仍只是近似像素宽度。

**3. 路径能量是简化的 emission/throughput 递推。** 每次命中执行 `sCol += emissive*through; through *= oCol`：`emissive` 是当前表面发光，`through` 是之前表面底色的连乘，`oCol` 是本表面底色。每像素每帧 12 个样本，每个最多 3 bounce，最终等权除以 12；没有 Russian roulette，也没有 BRDF、余弦项和 PDF 的显式除法。因此它是为观感调出的伪路径积分，不是无偏估计。每个样本最后还乘 `1/(1+0.02*fogD^2)`，这只是按第一次距离做的艺术化衰减。

**4. 粗糙反射是方向插值，不是微表面采样。** 源码以 `rd = normalize(mix(reflect(rd,sn), cosDir(0.,sn), rough))` 生成下一段，`rough` 由 cell 哈希和世界点哈希调制，大致从 0.025 向 0.3 增大。越小越接近清晰镜面，越大越接近随机半球并增加噪声。若插值后落入表面，`dot(rd,sn)<0` 会翻转它；起点沿法线偏移 `1e-5`避免自交。循环固定三轮，未命中时源码也没有立即 `break`，只是跳过材质分支。`cosDir` 的 `seed` 形参没有使用；`cam`、`col`、外层 `emissive`、`retVal`、`gT`、`sRnd` 以及 `sBoxS` 也都不参与最终输出。

**5. Buffer A 是固定权重的同像素反馈，不会随帧数收敛为全历史平均。** `fragColor = mix(preCol, current, blend)` 在 `iFrame<2` 时以 `blend=1` 直接重置为当前帧，之后始终是 0.5；RGB 和 alpha 深度都以相同权重混合。它没有运动矢量、世界点验证或相机重投影，而相机、球和发光格又都持续运动，所以它是短记忆指数平滑，拖影是必然代价。把当前帧权重降到 0.1 会更平滑，但运动残影会明显变长。

**6. 景深先读一次 alpha，再固定聚合 25 个 RGB 样本。** `l=abs(depth-focD-coc)-coc`、`dof=clamp(l/coc,0,1)`，其中 `focD=3.5` 是焦点距离，`coc=2` 控制清晰深度带，`dof` 控制 5x5 样本的偏移。因此 `DpthFld` 实际读 26 次 Buffer A，不是 25 次。偏移分母写死为 `vec2(800,450)`，分辨率改变时模糊像素半径不会保持一致。

**7. 硬件泛光使用噪声偏移和显式 mip 层近似大半径模糊。** 8 轮中每轮读 1 次 Image `iChannel1` 噪声和 1 次 Buffer A，LOD 为 `i/2`，权重每轮乘 0.7071。Image 的完整成本是 34 次 Buffer A 读取（景深26 + 泛光8）与 8 次外部噪声读取，共42 次纹理读取。降低 mip 增量会使光晕更窄更细，提高则更宽但更容易丢失局部结构。Buffer A 的哈希噪声与 Image 的泛光噪声是两张不同的本地纹理，两者都被真实读取。

### 难点效果怎样形成

  彩色走廊不是由 bloom 直接“画亮”：解析几何先保证 36 段射线便宜命中，程序方格在命中表面上给出 emission/albedo/roughness，三段 throughput 让镜面与间接发光出现在球体和走廊中，50/50 反馈压低 Monte Carlo 闪烁，最后 DOF 和 mip bloom 才增加镜头感。这里的“GI”是简化多段发光命中，没有物理 BRDF/PDF 或 Russian roulette。

删除第二、第三段反弹并在首次命中后结束路径，球体和墙面的发光方格仍会直接可见，但由 `sCol += emissive*through` 传播到后续表面的彩色反射与间接照明会消失；关闭 Image 的八级 mip bloom 只会收紧亮区光晕，不会删除 Buffer A 已算出的发光和反射。

可执行删层验证是把 `sCol += emissive*through` 改为只在 `i==0` 时累加：球和走廊的程序方格、几何轮廓与第一次直接发光仍在，但反射中看到的后续发光格和彩色间接层会消失。另一个对照是注释 Image 的 `HARDWARE_BLOOM`：Buffer A 中的彩色传播、反射和时域拖影完全保留，只有亮格周围的宽光晕消失，这能明确区分路径贡献与后期泛光。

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
