# Abandoned base

```yaml
id: XsSSRW
name: Abandoned base
author: reinder
source_url: https://www.shadertoy.com/view/XsSSRW
local_folder: assets/love-top-1000/000173-XsSSRW-Abandoned_base
render_sample: artifacts/render-samples/XsSSRW-Abandoned_base.png
deep_status: reviewed_visual_and_code
```

## 简介

一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。

## 视觉理解

截图是一条昏暗的废弃基地通道，画面上下有黑边，走廊里有黄褐色灯光、反射水面和远处模糊结构。它的重点是潮湿地下设施的空间氛围，而不是单个物体。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 加 Sound pass。Image 中 `xoffset(z)` 让走廊中心随 z 缓慢左右摆动，`getSectorId` 每 12 个单位划分一个随机 sector。`map` 把空间折回当前 sector，组合倾斜盒壳、内盒差集、平行管道、水面、滴水波纹、可选天花圆柱缺口和旋转十字结构。`mapMaterial` 用同一几何返回材质 id。

`intersect` 先做 128 步主 raymarch，命中后计算法线并发射一次反射光线，最多 64 步。`shade` 根据 sector hash 选择灯位置和颜色，用三向纹理、bump、AO、soft shadow、距离雾和水面反射系数组织材质。Sound pass 复用 sector 概念，合成 lamp buzz、ceiling wind 和 step/drop 类脉冲，并按 z 位置混合前后几个 sector 的声音。

### 教学拆解建议

- 标签建议：sector corridor、SDF 走廊、水面反射、程序化声音、空间音频同步、黑边短片。
- 手册中应画出视觉 sector 与 sound sector 共享 `getSectorId` 的关系。
- 可与纯视觉 tunnel 区分：本条重点是场景重复、反射和 sound pass 联动。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 音频、鼠标、键盘与交互控制。辅助关联：大型场景组织、材质 ID、模块化与镜头、SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

一个带程序化音频的废弃基地走廊。它按 z 方向重复 sector，用 SDF 组合通道、管道、水面和随机天花结构，再通过一次反射 ray、sector 灯光、雾和 sound pass 建立潮湿地下空间感。

学习要点：
- 走廊类场景适合用 mod(z, sectorLength) 做局部重复，再用 sector hash 控制差异。
- 主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。
- 视觉 sector 和声音 sector 共用 id，可以让程序化音频跟空间结构同步。
- 黑边构图、固定前进相机和雾能强化“短片镜头”感。

练习方向：
- 第一阶段实现走廊分段。写 `getSectorId(z)` 和 `mod(z, sectorLength)`，把走廊按 z 分段并用颜色显示 sector 边界、局部 z 和当前相机所在段。
- 第二阶段用 hash 控制变化。让 sector hash 控制灯光状态、天花缺口、十字结构、水面高度、滴水位置和材质变化，保留 hash seed 调试表。
- 第三阶段搭 SDF 走廊。组合倾斜盒壳、内盒差集、管道、水面、滴水波纹和可选球体，分别输出距离、材质 id 和最近对象类型。
- 第四阶段加入一次反射 ray。主命中后发一次反射，比较无反射、只水面反射、潮湿墙面反射三种版本，记录一次反射对空间深度的提升。
- 第五阶段拆灯光和雾。输出 sector 灯光、闪烁、雾量、黑边和最终调色，理解潮湿地下空间感来自照明节奏和构图压暗。
- 第六阶段让 Sound pass 复用 sector id。合成 lamp buzz、wind、drop/step 脉冲，并按相机 z 混合前后 sector，用可视化轨道标出声音事件和视觉位置如何对齐。
- 第七阶段画音画数据流图。说明视觉 sector、材质 id、灯光、雾、反射和声音事件都从同一套空间分段派生，这是音画同步的场景结构。
- 第八阶段写移植边界。固定前进相机、黑边和雾强化短片感；自由视角版本需要重新处理重复暴露、反射稳定和音频耦合。
- 增加 sector debug map。显示相机 z、当前/上一/下一 sector、局部 z、hash 决策和 `xoffset`，帮助读者理解“重复走廊”如何被局部随机性伪装成连续空间。
- 建 SDF 走廊对象表。把外壳、内盒差集、管道、水面、滴水波纹、天花洞、旋转十字结构分别列出距离、材质 id、开关条件和调试颜色。
- 做 reflection-ray inspector。记录 primary hit、normal、reflection direction、second hit 和反射系数，解释一次反射为什么足以撑起潮湿地下空间的深度。
- 补 Sound pass 事件时间线。按 sector 标出 lamp buzz、wind、drop/step 事件和距离衰减，让声音不再只是“有音频”，而是和视觉空间共享同一套分段逻辑。
- 前端展示建议：此篇需要 Image/Sound 双预览、sector 数据流图、材质表和反射调试视图，否则会低估它的音画同步结构。

## 其他信息

### 可复用技巧

- 走廊类场景适合用 `mod(z, sectorLength)` 做局部重复，再用 sector hash 控制差异。
- 主命中后再追一次反射 ray，是水面/金属通道性价比很高的增强。
- 视觉 sector 和声音 sector 共用 id，可以让程序化音频跟空间结构同步。
- 黑边构图、固定前进相机和雾能强化“短片镜头”感。

### 局限

- 反射只追一次，水面多次反射和折射被简化。
- 固定镜头和黑边构图很强，交互自由视角下可能暴露重复结构。
- Sound pass 与画面参数耦合，单独复用画面时需要清理音频逻辑。

### 二次复查记录

这条应放进“走廊 sector 场景与程序化声音同步”章节。视觉空间由 `xoffset(z)` 和 `getSectorId(z)` 组织：z 方向每 12 个单位重复一个 sector，坐标先通过 `mod(p.z+6,12)-6` 折回局部段，再用 sector hash 决定是否出现天花圆柱缺口、旋转十字结构、灯光闪烁等变化。

几何层适合当 SDF 走廊教学样板：外层倾斜盒壳提供通道截面，内盒差集挖出空间，`sdPPipe/sdPipe` 做管道，`p.y+2.03` 做水面，`dropPosition` 周围用衰减正弦加入滴水波纹。`intersect` 主命中后立即用法线反射 ray，再跑 64 步找反射命中，最终用湿度/反射系数把第二次 shade 加回来。

Sound pass 的价值很高。它复用同样的 `getSectorId`，根据 sector 决定 lamp buzz、ceiling wind，再把当前 z 前后多个 sector 的声音按距离平方衰减混合。这样画面中走过灯、管道和空洞时，声音也沿空间变化。手册中应把它作为音频支持章节的重点案例。

### 质量审计记录

审计结论：这条应作为“sector 化走廊场景 + 程序化声音”的重点案例。它不是单纯 raymarch tunnel，也不是只靠水面反射取胜；真正的结构是 z 方向分段、每段随机变化、视觉和声音都沿同一套 sector id 组织。

教学拆解建议从 `getSectorId` 讲起。空间每 12 个单位折回一个局部段，`xoffset(z)` 给整条走廊横向摆动，sector hash 决定灯、天花缺口、十字结构、闪烁等差异。SDF 层由倾斜盒壳、内盒差集、管道、水面、滴水波纹和可选球体组成；`mapMaterial` 复用几何逻辑返回材质 id，避免视觉和材质判定分叉。

渲染亮点是一次反射 ray。主命中后按法线反射，再 marching 最多 64 步，把第二次 `shade` 按水面/湿度反射系数加回。它不是物理完整的多 bounce 反射，但对潮湿基地走廊非常划算。Sound pass 同样复用 sector：lamp buzz、ceiling wind、step/drop 类脉冲按 z 位置混合前后 sector，让空间推进感同时出现在画面和声音里。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0，并依赖外部纹理与 sound pass。前端需要把 Image 与 Sound pass 都展示出来，否则读者会误以为它只是普通视觉 shader。黑边、固定前进镜头和单次反射很强，移植到自由相机时需要重新检查重复结构和反射稳定性。
