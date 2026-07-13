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

### 当前代码阅读

结构为 Common、Buffer A、Image。Common 只放音乐同步偏移和随机函数。Buffer A 是主渲染：`box`、`cyl`、`plane` 在全局 trace 状态里不断更新最近命中，`trace` 组合线缆、盒体和柱状结构；主循环使用多 sample、随机镜头偏移和反射递归来做 DOF 与路径追踪式光照。

Image pass 从 Buffer A 读取结果，并用 25 次附近采样做后期扩散/模糊。音乐流用于 BPM/section timing，让相机、灯光和随机段落与音频同步。

### 学习拆解与改写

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
