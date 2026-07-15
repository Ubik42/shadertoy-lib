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

函数 f计算样本时钟(宿主时间, 样本号):
    基准时间 = 宿主时间 + 48/17
    样本时间 = 基准时间 + 样本号 * f运动模糊时间间隔(基准时间)
    连续节拍 = 样本时间 * 170 / 60 - 8
    [1] 段落 = int(连续节拍 / 16)
    返回 样本时间, 连续节拍, 段落

函数 f解析追踪(射线起点, 射线方向, 场景编号):
    最近距离 = 100000
    最近记录 = f重复盒求交(射线, 外侧入口, 场景编号, 最近距离)
    最近记录 = f半径5无限圆柱远根求交(射线, 最近记录)
    最近记录 = f重复盒求交(射线, 圆柱出口位置所属盒, 最近记录)
    [2] 射线起点 += 最近记录.距离 * 射线方向
    返回 最近记录, 更新后的射线起点

函数 f渲染BufferA(像素, 宿主时间):
    累积颜色 = 0
    [3] 循环 40 个样本:
        时钟 = f计算样本时钟(宿主时间, 样本号)
        场景编号, 灯光编号, 特殊开关 = f按段落选择几何灯光()
        相机起点与目标 = f按8拍随机种子场景和节拍构造镜头()
        射线 = f加入圆盘景深并按焦距会聚(像素, 样本号)
        [4] 循环 最多3次反弹:
            命中 = f解析追踪(射线, 场景编号)
            如果 命中距离 > 10000: 退出
            发光 = f按灯光编号盒ID网格位置和节拍计算自发光()
            累积颜色 += max(发光, 0)
            粗糙度 = f按场景网格和随机ID选择()
            射线方向 = normalize(reflect(射线方向, 法线) + f随机锥偏移(粗糙度))
            射线起点 += 法线 * 0.01
    返回 (累积颜色 / 40, 基准时间)

函数 f后处理(BufferA, 像素, 宿主时间):
    时间 = 宿主时间 + 48/17
    颜色 = f采样BufferA(像素)
    [5] 循环 25 个随机圆盘偏移:
        邻色 = f采样BufferA(像素 + 偏移)
        颜色 += 邻色 * smoothstep(0.8, 1, dot(邻色, 0.33)) * 0.05
    颜色 = pow(smoothstep(0, 1, 颜色), 0.4545)
    [6] 颜色 *= clamp((时间 - 2.8) * 2, 0, 1) * clamp((118.6 - 时间) * 0.35, 0, 1)
    返回 颜色
```

### 逻辑梳理

1. Common 提供 `StartOffset=48/17` 与 hash；Buffer A 无输入、每帧独立渲染，Image 的 `iChannel0` 读 Buffer A，`iChannel1` musicstream 没有任何 GLSL 采样。
2. 每个样本从 170 BPM 程序时钟计算 `section=int(bpm/16)`，再按 16 拍段落选择 5 套重复盒参数、5 套灯光状态和两类相机；40 个样本各自有轻微时间偏移以形成运动模糊。
3. 几何完全由解析求交组成：先测试起点外侧重复盒，再取半径 5 无限圆柱的远根，最后测试圆柱出口位置对应的重复盒，最近距离和法线保存在全局变量中。
4. 每像素固定 40 个景深样本，每样本最多 3 次反弹，即最多 120 个路径段；路径没有吞吐衰减，只把每次命中的程序自发光直接加到 `col`。
5. 盒的重复尺寸、旋转、位移和大小随 `scene` 改变；灯光用 `boxid`、网格 cell、节拍和 hash 产生蓝色扫描、随机灯、中心带与结尾彩灯。
6. Image 读取原色后再取 25 个随机圆盘邻域样本，只让亮度超过阈值的部分扩散；最后执行基础 tone mapping、gamma 和首尾淡入淡出。
7. Buffer alpha 写入 `ttime`，但 Image 只读取 `.xyz`；没有反馈、历史计数或跨帧降噪，动态颗粒是单帧 40 样本预算的结果。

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
