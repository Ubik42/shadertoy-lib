# [4k] Sync Cord - Revision 2020

```yaml
id: Ws2cDD
name: "[4k] Sync Cord - Revision 2020"
author: NuSan
source_url: https://www.shadertoy.com/view/Ws2cDD
local_folder: assets/love-top-1000/000189-Ws2cDD-_4k_Sync_Cord_-_Revision_2020
render_sample: artifacts/render-samples/Ws2cDD-_4k_Sync_Cord_-_Revision_2020.png
deep_status: reviewed_visual_and_code
```

## 简介

一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。

## 视觉理解

本地截图是蓝色粒噪风格的隧道/同步线缆场景，中间有环形结构向远处延伸，周围是高对比的蓝色光斑和颗粒。左下角显示依赖 buffer 与 musicstream，当前图能作为结构预览，但完整节奏应随音乐变化。

画面有明显 DOF/路径追踪采样噪声，符合 4k intro 中常见的低字节预算 raytracing 美学。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::共享节拍时间轴的音画同步

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    宿主时间：标量，单位=秒
    musicstream：音频输入，绑定到 Image iChannel1，但 GLSL 未采样

输出
    Buffer A：RGBA 单帧渲染；RGB=40样本平均发光，A=宿主时间+48/17
    最终颜色：RGBA，显示空间

核心数据
    样本时钟：记录，含偏移时间<秒>、连续节拍<170 BPM>与16拍段落编号
    场景配置：记录，含重复盒布局编号、灯光编号和特殊开关
    路径射线：起点<三维位置，世界空间>与单位方向<世界空间>
    解析命中：记录，含距离<世界单位>、单位法线与重复盒实例标识
    累积发光：线性 RGB，40个景深/运动模糊样本、每样本最多3次命中直接相加

Pass/模块依赖
    Common -> Buffer A 与 Image：提供同步偏移、哈希和 clamp 辅助
    Buffer A 当前帧 -> Image 当前帧 iChannel0：提供单帧40样本平均色；无历史反馈
    musicstream -> Image iChannel1：仅宿主绑定，当前 GLSL 不读取

关键子过程
    函数 f计算程序节拍样本时钟(宿主时间: 秒, 样本号: 整数) -> 样本时钟:
        基准时间 = 宿主时间 + 48/17
        样本时间 = 基准时间 + 样本号 * f计算运动模糊时间间隔(基准时间)
        连续节拍 = 样本时间 * 170 / 60 - 8
        [1] 段落编号 = int(连续节拍 / 16)
        返回 样本时间, 连续节拍, 段落编号

    函数 f查找隧道解析命中并推进(路径射线: 射线记录, 场景配置) -> (解析命中, 推进后射线起点):
        最近命中 = f求起点外侧重复盒命中(路径射线, 场景配置)
        把半径5无限圆柱的远根并入最近命中
        把圆柱出口位置所属重复盒并入最近命中
        [2] 推进后射线起点 = 路径射线.起点 + 最近命中.距离 * 路径射线.方向
        返回 最近命中, 推进后射线起点

顶层流程
    Buffer A:
        累积发光 = 0
        [3] 对40个单帧样本:
            样本时钟 = f计算程序节拍样本时钟(宿主时间, 样本号)
            场景配置 = f按16拍段落选择几何与灯光(样本时钟)
            路径射线 = f建立八拍随机镜头与圆盘景深射线(当前像素, 屏幕尺寸, 样本号, 样本时钟, 场景配置)
            [4] 最多反弹3次:
                命中, 路径射线.起点 = f查找隧道解析命中并推进(路径射线, 场景配置)
                若命中距离 > 10000，停止当前样本
                发光 = f按灯光编号实例标识网格位置与节拍计算自发光(命中, 样本时钟, 场景配置)
                累积发光 += max(发光, 0)
                粗糙度 = f按场景网格与随机标识选择反射粗糙度(命中, 场景配置)
                路径射线.方向 = normalize(reflect(路径射线.方向, 命中.法线) + f生成粗糙反射锥偏移(粗糙度))
                路径射线.起点 += 命中.法线 * 0.01
        Buffer A = (累积发光 / 40, 宿主时间 + 48/17)

    Image:
        同步时间 = 宿主时间 + 48/17
        颜色 = f采样当前帧BufferA(Buffer A, 当前像素)
        [5] 对25个随机圆盘偏移，采样邻色并只把亮度阈值以上部分按0.05叠加为 bloom
        颜色 = pow(smoothstep(0, 1, 颜色), 0.4545)
        [6] 颜色 *= clamp((同步时间 - 2.8) * 2, 0, 1) * clamp((118.6 - 同步时间) * 0.35, 0, 1)
        最终颜色 = (颜色, 1)
```

### 逻辑梳理

一句话心智模型：用固定170 BPM程序时钟切换隧道、灯光和镜头，在每帧独立追踪40个景深/运动模糊样本，再用亮区扩散与首尾淡化完成4k intro 画面。

1. **建立不依赖音频采样的同步时钟。** Common 提供 `StartOffset=48/17` 与哈希；每个样本把偏移时间换算为170 BPM连续节拍，再每16拍得到一个段落编号。musicstream 虽绑定到 Image `iChannel1`，GLSL 没有读取它，因此视觉节奏完全由宿主时间公式决定。
2. **按段落选择镜头、几何与灯光。** 段落编号在五套重复盒布局、五种灯光状态和两类相机之间切换，八拍随机种子进一步改变镜头；40个样本各自有轻微时间偏移。产出的样本射线同时包含圆盘景深与运动模糊，转场由程序时间稳定复现。
3. **用解析 primitive 穿过隧道。** 路径先测试起点外侧重复盒，再测试半径5无限圆柱的远根，最后测试圆柱出口处的重复盒，只保留最近距离、法线与盒实例标识。命中后直接把射线起点推进到表面，没有 SDF 步进误差。
4. **固定预算累积自发光。** 每像素40个样本，每样本最多3次反弹，即最多120个路径段；每次命中按节拍、网格和实例标识生成灯光，再用带粗糙锥偏移的反射继续。路径没有吞吐衰减，只直接累加非负自发光，所以亮度更像风格化多反射采样而非能量守恒路径追踪。
5. **输出单帧 Buffer A。** 40样本平均 RGB 与同步时间 alpha 写入 Buffer A；它不读取上一帧，也没有历史计数或跨帧降噪。Image 实际只消费 RGB，动态颗粒来自当前帧有限样本，alpha 时间只是未使用的附带数据。
6. **把高亮扩散成 bloom。** Image 先读取当前像素，再取25个随机圆盘邻域样本，只把亮度接近阈值上端的部分以0.05权重叠加。该固定采样让蓝色灯带产生扩散光斑，同时增加单像素25次纹理读取。
7. **完成显示映射和演出边界。** bloom 结果经过 `smoothstep` tone mapping 与0.4545幂伽马，再按同步时间在开头淡入、118.6秒附近淡出。最终画面保持蓝色粒噪隧道、节拍化灯带和明确的演出起止。

### 关键算法

**1. 视觉与外部音乐共享固定 170 BPM 约定。** `basetime=iTime+48/17+sampleOffset`，`bpm=basetime*170/60-8`，每 16 拍换一个 `section`。它对应[共享节拍时间轴的音画同步](../公共逻辑/共享节拍时间轴的音画同步.md)的 musicstream 模式：音频由宿主播放，Buffer/Image 都不读取频谱；`StartOffset`、170 BPM 和负 8 拍必须与该音轨版本一起维护。

**2. 盒与圆柱使用统一最近命中全局记录。** `box` 在旋转后的局部空间用 slab 分量比值求交，`cyl` 解 `xy` 二次式并以 `side=1` 选择远根；两者只在候选正且小于全局 `d` 时写 `d/n`。这属于[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)，但 `trace` 的三次调用顺序还承担“盒外进入、圆柱内壁、出口盒”拓扑，不能任意排序。

**3. 40 个样本同时承担 DOF 和运动模糊。** 每个样本按随机圆盘偏移光圈，再向焦平面会聚；`basetime` 又按样本号递增，作者意图是在 77 秒附近把时间间隔从 `0.0005` 增强到约 `0.0085`。但源码写的是反向边界 `smoothstep(7.5,4.5,abs(ttime-77.))`，GLSL 规范在 `edge0>=edge1` 时结果未定义，移植时应改写为 `1-smoothstep(4.5,7.5,x)`。因为 section 也按样本时间计算，段落边界附近不同样本可能落入不同几何/灯光状态，产生真正的状态混合。

**4. 每个样本最多三次无能量路径反弹。** 单次 `trace` 固定测试两个盒候选和一个圆柱候选，40×3 最多执行 120 次 trace，即 240 次 box 与 120 次 cylinder。每次命中只累加自发光，反射方向按粗糙度扰动，没有材质乘积、概率密度补偿或 Russian roulette，因此更准确地说是多反射发光采样器。

**5. Bloom 是 25-tap 随机空间扩散。** Image 先采一次原图，再以 5 个角组×5 个半径组取 25 次；半径按 `ad^2*6/resolution` 增长，起始角和半径由像素 hash 随时间变化。每个像素总计 26 次 Buffer 采样，阈值 `smoothstep(.8,1,dot(cur,.33))` 防止暗部一起模糊。

**6. 后期时间门控与 Buffer 独立。** `c01((time-2.8)*2)` 在偏移时钟约 2.8 秒后淡入，`c01((118.6-time)*.35)` 在结尾约 2.86 秒淡出。Buffer alpha 中的时间未被消费，删除 alpha 写入不会改变最终画面。

### 难点效果怎样形成

- 隧道轮廓来自半径 5 圆柱内壁与重复盒的解析交替。删除圆柱求交后，盒仍会出现，但失去把镜头限制在线缆/管道内部的连续环形边界。
- 蓝色同步感来自 170 BPM section、`boxid` 和多套灯光公式，而不是音频振幅。替换 musicstream 为静音资源不改变画面；改动 BPM 或 `StartOffset` 才会让视觉与原曲错拍。
- 粒状景深由 40 个随机光圈样本和最多 3 次粗糙反射共同形成。关闭 `voff` 只移除景深，粗糙反射噪声和运动模糊仍在；把反弹数替换为 1 则二三级反射灯光消失。
- 后期光晕由 25 个阈值采样扩散。去掉 Image 循环后 Buffer 的环形结构、灯光和颗粒全部保留，但高亮不会扩成蓝色雾团，画面更硬、更暗。
- 几何和灯光都在 40 样本循环内按样本时间求值。把所有样本强制使用同一个 `basetime` 会保留 DOF，却移除快速运动和 77 秒强化的时间拖影。
## 其他信息

### 可复用技巧

- 小型 demo 可把随机函数和时间同步放 Common，主 pass 专注场景。
- 用 buffer 累积多 sample 可以在低代码量下模拟 DOF、反射和噪声质感。
- 音频驱动最好同时记录无音频预览状态，方便离线知识库复查。
- `box/cyl/plane` 以过程式命中更新组织，比完整 SDF map 更贴近简化 ray tracer。

### 局限

- musicstream 会影响最终节奏，本地静态截图不能代表完整 demo。
- 画面依赖采样积累，短 settle 时间下噪声偏高。
- 4k intro 写法压缩较强，变量语义需要人工整理后才适合教学。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、Buffer A 多采样累积、4k intro 时间轴和多 pass 后期；需要确认音乐同步机制与视觉资源关系。
- Pass / 状态结构：Common 只定义 `StartOffset=48./17.` 和 hash；Buffer A 是主 path-tracing pass，`ttime=iTime+StartOffset`，`bpm=basetime*170./60.-8.`，再按 `section=int(bpm/16.)` 选择 scene/light/camera。`box`、`cyl`、`trace` 维护最近命中，主循环做 40 sample、motion blur、DOF、三次反射和节奏化灯光；Image 从 Buffer A 读取并做 25 次扩散/模糊。
- 资源判断：没有模型资源；线缆、盒体、柱体和灯光全是程序 ray tracing。musicstream 是原始演出同步音轨，当前 GLSL 没有采样 `iChannel1`，而是用固定 BPM 与 `StartOffset` 对齐。
- 预览边界：本地截图可显示结构，但不能覆盖完整 170 BPM 时间轴和多 section 灯光变化；短 settle 会保留采样噪声。
- 调试建议：增加按 time offset 抽帧，覆盖 intro、section A/B、break、end；知识库拆“BPM section 时间轴”“程序 box/cyl ray tracer”“buffer 多采样 DOF/扩散”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“音乐时间轴 4k intro / 程序 ray tracer / 多采样 DOF”案例进入教学手册；音乐流缺口只影响原作音画同步体验，不阻塞视觉结构学习。
- 技术定位：它不是 SDF raymarch，而是 `box`、`cyl`、`trace` 组成的解析求交小型 ray tracer。`bpm = basetime * 170./60. - 8.` 和 `section=int(bpm/16.)` 驱动场景、灯光、相机与 roughness，Buffer A 40 sample + 3 bounce 形成采样噪声美学，Image 做 25 tap bloom 和 tonemap。
- 运行依赖判断：metadata 有 SoundCloud 音轨，但当前 GLSL 没有读取音频纹理；同步通过固定 `StartOffset` 和 170 BPM 时间公式完成。离线预览可分析视觉结构，但不能复现“听音乐时正好卡点”的体验。
- 预览风险：随机截图只能覆盖某个 section，且短 settle 下噪声很明显。前端应提供按时间点抽帧：intro、section A、break+B、break2、end，避免把它看成单一蓝色隧道。
- 教学练习：固定 `section` 比较不同 `scene/light` 分支；把 `SAMPLE_COUNT` 降到 1/8/40 观察采样噪声与 DOF；关闭 Image pass bloom 看 Buffer A 原始路径追踪结果；输出 `boxid` 或 `light` 分支辅助理解节奏化灯光。

### 原有教学拆解记录

#### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。

学习要点：
- 这篇要按 4k intro 的时间轴来读：`ttime`、`bpm`、`section` 先决定当前段落，后面的相机、灯光、roughness 和场景分支都围绕节拍变化。
- Buffer A 不是标准 SDF，而是 `box`、`cyl`、`plane` 按最近命中更新的解析 ray tracer；线缆、盒体和柱体都用过程式求交组织。
- 40 sample、motion blur、DOF 和 3 次反射让低代码场景有路径追踪颗粒感，Image pass 的 25 tap 扩散再把蓝色灯光推成演出感。
- metadata 有 musicstream，但代码主要靠固定 BPM 与 `StartOffset` 对齐节奏；离线学习时应把“音画同步机制”和“实际音频采样”分开理解。
- 这类压缩写法适合学习如何把时间、几何求交、采样累积和后期扩散塞进小型 demo，而不是学习干净的引擎架构。

练习方向：
- 固定 `section` 分别截图 intro、主段、break 和结尾，整理成一张时间轴表。4k intro 不能用随机单帧理解，`ttime/bpm/section` 先决定当前段落，后续相机、灯光和 roughness 都围绕节拍变化。
- 把 `box`、`cyl`、`plane` 的最近命中更新改写成清晰结构体，输出命中类型调试图。它不是标准 SDF raymarch，而是由解析 primitive 最近命中组成的小型 ray tracer；结构化后更容易读。
- 将 sample 数设为 1、8、40，对比 DOF、反射噪声和历史积累对画面的贡献。采样数量决定粒噪、景深、反射和 motion blur 的质感，少样本噪点也是 demoscene 美学的一部分。
- 暂时关闭 Image pass 扩散，只看 Buffer A 原始结果，再恢复 25 tap bloom 观察后期如何改变读感。Buffer A 负责几何和多反射，Image pass 的扩散把蓝色灯光推成演出感；二者职责不同。
- 做一个无音乐 fallback 版本，用手动 time offset 展示主要段落，服务知识库预览。当前 GLSL 主要靠固定 BPM 和 StartOffset 同步，不直接读音频纹理；离线预览应以时间点覆盖为主。
- 文档中分开“固定 BPM/StartOffset 同步”和“实际音频采样”：musicstream 主要影响原作观演体验，不应把它误归为频谱驱动 shader。它适合讲 4k intro 时间轴、解析求交和多采样后期。
- 增加 BPM/section timeline。显示 `StartOffset`、170 BPM、`bpm`、`section`、intro/main/break/end、scene/light/camera/roughness 分支和推荐抽帧时间点。
- 做解析求交 trace 面板。box、cyl、plane、trace 最近命中、boxid、normal、light 分支和线缆/盒体/柱体结构逐项显示。
- 建采样累积对照。1/8/40 samples、motion blur、DOF、3 bounce、反射噪声、Buffer A 原始结果和 settle 时间并排。
- 做 Image pass 扩散层剥离。关闭扩散、25 tap bloom/blur、tonemap、蓝色灯光扩散和最终演出感四版对比。
- 前端展示建议：提供 4k-demo timeline scrubber、section screenshot queue、primitive-hit debugger、sample-count/noise matrix、BufferA-vs-Image switch 和“固定 BPM 同步非 FFT 采样”提示。
