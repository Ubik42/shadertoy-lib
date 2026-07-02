# tardigrade

```yaml
id: ldcyW4
name: tardigrade
author: zguerrero
source_url: https://www.shadertoy.com/view/ldcyW4
local_folder: assets/love-top-1000/000172-ldcyW4-tardigrade
render_sample: artifacts/render-samples/ldcyW4-tardigrade.png
deep_status: reviewed_code_local_preview_issue
```

## 视觉判断

历史本地截图是黑屏，只剩 preview overlay。渲染报告没有显式编译错误，但 Image 依赖 Buffer A/B/C/D 的模糊链，旧截图没有得到有效 buffer 输出，因此预览不能代表原作，后续需要用当前 viewer 重跑验证。

从源码看，它应是一个 raymarched 水熊虫模型：椭球躯体、口器、牙齿、多对腿和爪子，外加背景、三向纹理、曲率和多级 blur 后处理。

## 代码理解

六 pass：Common 提供 `BlurPass`；Buffer A 渲染主体；Buffer B/C/D 逐级 blur；Image 读最终 buffer 做噪声扰动和色调。Buffer A 的 `Tardigrade` 是建模核心：用 `sdEllipsoid`、`sdSphere`、`smin/smax` 组合身体、头、嘴、牙齿和四组对称腿。`Leg` 调用 `Claws`，每个爪子由三根细长 ellipsoid 旋转组合。`TransformPosition` 随时间扭动坐标，给水熊虫轻微蠕动。

表面细节通过 `ZCylindricalDisplace` 和 textureLod 在身体上做环状位移。`RayMarch` 最多 128 步，`NorCurv` 用四点法线同时估计曲率，`Lighting` 输出 diffuse/specular/rim 三项。`TriplanarTexture` 用纹理按法线权重采样，`BackGround` 用噪声和 sun 方向生成背景亮度。Image pass 对最终 buffer 做 `SinusNoise` 轻微扭曲，再把颜色、深度/迭代信息混成高对比结果。

## 重写简介

一个多 pass 的程序化水熊虫模型。主体在 Buffer A 中用多组椭球 SDF 和 smooth CSG 建模，后续 buffer 做模糊，Image pass 再进行噪声扭曲和色调强化。

## 可复用技巧

- 生物建模可以从 ellipsoid 组合开始，先做好躯体、头、肢体和重复爪子的层次。
- 对称肢体用 `symPos = vec3(-abs(pos.x),...)` 能把左右建模成本减半。
- 曲率项配合 triplanar texture 能给软体表面增加褶皱感。
- 多级 blur buffer 适合给微距/柔焦类画面补后期质感。

## 局限

- 历史本地 renderer 下多 buffer 链未正常出图，预览为黑屏；当前静态能力已覆盖 buffer/texture，需重新验证运行结果。
- Common 里的 blur 双循环疑似有 `j` 循环条件写成 `i <= 2.0` 的问题，依赖 Shadertoy 编译/展开行为时需要复查。
- 模型由大量手调椭球和旋转构成，修改姿态或比例需要逐项调参。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自旧 local preview issue 和 4 个 buffer 的多 pass 链；静态 capability 为 `complete`，真正风险在 buffer 顺序和 blur pass。
- Pass / 输入：Common + Buffer A/B/C/D + Image。Buffer A 读两张 texture 并渲染主体；Buffer B/C/D 逐级读上一层 buffer 做 blur；Image 读 Buffer D。未发现 video、volume、sound 或 mesh/model 资源。
- 源码确认：`Tardigrade()` 用 `sdEllipsoid`、`sdSphere`、`smin/smax`、`Leg()`、`Claws()`、`Teeth()` 拼出水熊虫；`RayMarch()` 最多 128 步；`NorCurv()` 同时求法线和曲率；`TriplanarTexture()` 叠纹理褶皱；Image 用 `SinusNoise()` 扭曲最终 buffer。
- 特殊风险：Common 的 `BlurPass()` 内层循环条件写成 `for(float j = -2.0; i <= 2.0; i++)`，这很可能导致本地或不同 GLSL 编译器行为异常；黑屏排查应先隔离 Buffer A，再修正/验证 blur。
- 后续动作：先单独渲染 Buffer A 确认水熊虫主体，再逐级开启 B/C/D；若 Buffer A 正常而 Image 黑屏，问题集中在 blur chain。
