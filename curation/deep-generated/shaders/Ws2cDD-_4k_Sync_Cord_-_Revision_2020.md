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

## 视觉判断

本地截图是蓝色粒噪风格的隧道/同步线缆场景，中间有环形结构向远处延伸，周围是高对比的蓝色光斑和颗粒。左下角显示依赖 buffer 与 musicstream，当前图能作为结构预览，但完整节奏应随音乐变化。

画面有明显 DOF/路径追踪采样噪声，符合 4k intro 中常见的低字节预算 raytracing 美学。

## 代码理解

结构为 Common、Buffer A、Image。Common 只放音乐同步偏移和随机函数。Buffer A 是主渲染：`box`、`cyl`、`plane` 在全局 trace 状态里不断更新最近命中，`trace` 组合线缆、盒体和柱状结构；主循环使用多 sample、随机镜头偏移和反射递归来做 DOF 与路径追踪式光照。

Image pass 从 Buffer A 读取结果，并用 25 次附近采样做后期扩散/模糊。音乐流用于 BPM/section timing，让相机、灯光和随机段落与音频同步。

## 重写简介

一个音乐同步的 4k intro 风格 buffered raytracing shader。Buffer A 负责随机相机、线缆/盒体求交、DOF 和多反射采样，Image pass 做屏幕空间扩散，最终得到蓝色粒噪隧道和节奏化灯光。

## 可复用技巧

- 小型 demo 可把随机函数和时间同步放 Common，主 pass 专注场景。
- 用 buffer 累积多 sample 可以在低代码量下模拟 DOF、反射和噪声质感。
- 音频驱动最好同时记录无音频预览状态，方便离线知识库复查。
- `box/cyl/plane` 以过程式命中更新组织，比完整 SDF map 更贴近简化 ray tracer。

## 局限

- musicstream 会影响最终节奏，本地静态截图不能代表完整 demo。
- 画面依赖采样积累，短 settle 时间下噪声偏高。
- 4k intro 写法压缩较强，变量语义需要人工整理后才适合教学。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 musicstream 缺口、Buffer A 多采样累积、4k intro 时间轴和多 pass 后期；需要确认音乐同步机制与视觉资源关系。
- Pass / 状态结构：Common 只定义 `StartOffset=48./17.` 和 hash；Buffer A 是主 path-tracing pass，`ttime=iTime+StartOffset`，`bpm=basetime*170./60.-8.`，再按 `section=int(bpm/16.)` 选择 scene/light/camera。`box`、`cyl`、`trace` 维护最近命中，主循环做 40 sample、motion blur、DOF、三次反射和节奏化灯光；Image 从 Buffer A 读取并做 25 次扩散/模糊。
- 资源判断：没有模型资源；线缆、盒体、柱体和灯光全是程序 ray tracing。musicstream 是原始演出同步音轨，当前 GLSL 没有采样 `iChannel1`，而是用固定 BPM 与 `StartOffset` 对齐。
- 当前预览问题：本地截图可显示结构，但不能覆盖完整 170 BPM 时间轴和多 section 灯光变化；短 settle 会保留采样噪声。
- 后续排查动作：增加按 time offset 抽帧，覆盖 intro、section A/B、break、end；知识库拆“BPM section 时间轴”“程序 box/cyl ray tracer”“buffer 多采样 DOF/扩散”三个条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与教学质量审计，可作为“音乐时间轴 4k intro / 程序 ray tracer / 多采样 DOF”案例进入教学手册；musicstream 缺口只影响原作音画同步体验，不阻塞视觉结构学习。
- 技术定位：它不是 SDF raymarch，而是 `box`、`cyl`、`trace` 组成的解析求交小型 ray tracer。`bpm = basetime * 170./60. - 8.` 和 `section=int(bpm/16.)` 驱动场景、灯光、相机与 roughness，Buffer A 40 sample + 3 bounce 形成采样噪声美学，Image 做 25 tap bloom 和 tonemap。
- 运行依赖判断：metadata 有 SoundCloud 音轨，但当前 GLSL 没有读取音频纹理；同步通过固定 `StartOffset` 和 170 BPM 时间公式完成。离线预览可分析视觉结构，但不能复现“听音乐时正好卡点”的体验。
- 预览风险：随机截图只能覆盖某个 section，且短 settle 下噪声很明显。前端应提供按时间点抽帧：intro、section A、break+B、break2、end，避免把它看成单一蓝色隧道。
- 教学练习：固定 `section` 比较不同 `scene/light` 分支；把 `SAMPLE_COUNT` 降到 1/8/40 观察采样噪声与 DOF；关闭 Image pass bloom 看 Buffer A 原始路径追踪结果；输出 `boxid` 或 `light` 分支辅助理解节奏化灯光。
