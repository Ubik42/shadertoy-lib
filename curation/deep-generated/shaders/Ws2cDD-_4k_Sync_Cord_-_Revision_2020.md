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
