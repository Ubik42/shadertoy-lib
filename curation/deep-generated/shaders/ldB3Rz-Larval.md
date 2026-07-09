# Larval

```yaml
id: ldB3Rz
name: Larval
author: P_Malin
source_url: https://www.shadertoy.com/view/ldB3Rz
local_folder: assets/love-top-1000/000151-ldB3Rz-Larval
thumbnail: assets/love-top-1000/000151-ldB3Rz-Larval/thumbnail.jpg
render_sample: artifacts/render-samples/ldB3Rz-Larval.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
draft_source: curation/generated/shaders/ldB3Rz-Larval.md
```

## 视觉判断

本地截图显示一个橙红色发光的外星分形体，形体像半透明膜片或幼虫组织，被大量细小亮点填满，外轮廓有强烈 bloom。背景来自蓝灰色 cubemap，给发光体提供环境反射和冷色对比。

它不是一般的火焰效果，也不是体积流体，而是 KIFS 分形折叠加 raymarch 的发光雕塑。适合归入 raymarching-sdf、fractal-folding、lighting-materials、texture-media、space-energy 和 visual-composition。

## 代码理解

单 Image pass，依赖一个 cubemap。`GetSceneDistance` 是核心：对位置做 `abs` 折叠、缩放、偏移和旋转，循环 16 次得到 KIFS 形体，同时用 orbit trap 风格的最小距离 `fTrap` 记录内部纹理亮度。最终距离是折叠后长度按累计缩放还原再减去常量半径。

`Raycast` 只 march 24 步，返回命中距离、当前距离、trap 值和 `d/t` 的最小值。`TraceRay` 用差分法线反射采样 cubemap，把环境贴图转成近似 HDR，再把 trap 值作为内部橙色发光强度。外轮廓 glow 来自 march 过程中记录的 closest ratio，因此即使没有真正命中表面，边缘附近也会形成红橙光晕。

`mainImage` 让相机绕原点缓慢旋转，鼠标按下时改为控制分形旋转轴。末端 `ApplyPostFx` 做暗角、曝光和 gamma。源码还提供 `mainVR`，说明这个单 pass 结构可以扩展到 VR 射线入口。

## 重写简介

Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow 和环境反射调色。

## 可复用技巧

- KIFS 形体可以用 `abs -> scale -> offset -> rotate` 的短循环快速搭出复杂有机结构。
- orbit trap 不只用于分形上色，也可以当作发光密度或内部纹理。
- march 过程中记录 `distance / t` 的最小值，可以给未命中的边缘区域做外发光。
- cubemap 反射能用很少代码给抽象物体补环境感。
- 曝光和 gamma 放在最后，方便把高强度 glow 控制到可显示范围。

## 局限

- 形体主要来自固定 KIFS 参数，缺少明确可控的语义结构。
- 表面没有真实透明折射，亮点和内发光是视觉近似。
- 依赖 cubemap 输入，换环境贴图会显著改变冷暖关系。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

## 复核证据

- 本地截图：`artifacts/render-samples/ldB3Rz-Larval.png`
- 本地源码：`assets/love-top-1000/000151-ldB3Rz-Larval/image.glsl`
- 输入资源：`cubemap` x1，本地 6 面资源已镜像。

## 二次复查记录

这篇应放在“KIFS 分形体 + orbit trap 发光”的重点案例。它的形体来自 16 次左右的折叠迭代：`abs` 把空间折到正象限，缩放和偏移让结构重复收缩，旋转打破轴向单调。最终距离按累计缩放还原，形成像有机膜片一样的三维分形雕塑。

真正让画面成立的是 orbit trap 和 closest ratio 的双重使用。`GetSceneDistance` 不只返回距离，还记录迭代过程中点离某些内部区域的最小距离 `fTrap`，这个值被拿来驱动橙色内部亮点和发光纹理；`Raycast` 同时记录 march 中 `distance/t` 的最小值，即使未命中也能在轮廓附近产生 glow。学习时应把它看成“分形几何 + 分形上色 + march 过程发光”三层结构。

Cubemap 反射提供冷色环境，是这篇区别于纯分形公式图案的地方。抽象物体一旦反射外部环境，就会更像在空间里存在。它适合和 Mandelbox/Menger 等硬边分形对比：Larval 更强调半透明、有机、发光的材质感。

## 后续复查重点

- 为 KIFS 章节补 `abs -> scale -> offset -> rotate` 的迭代示意。
- 把 orbit trap 上色和 closest-ratio 外发光分开讲，避免混成一个“bloom”概念。
- 在前端输入信息中标注 cubemap 对冷暖关系的重要性。

## 质量审计记录

审计结论：这是 KIFS 分形折叠、orbit trap 发光和 cubemap 环境反射组合案例，源码标注 CC BY-NC-SA 3.0。它应作为分形材质章节的重点样本，区别于硬边 Menger/Mandelbox 类型。

教学拆解应分三层：`GetSceneDistance` 的 `abs -> scale -> offset -> rotate` 迭代生成有机形体；orbit trap `fTrap` 提供内部亮点和橙色发光；`Raycast` 记录 `distance/t` 最小值，为未命中的轮廓区域提供外发光。Cubemap 反射负责把抽象发光体放进冷色环境中。

质量边界：形体参数语义弱，透明与内发光都是近似，外观依赖 cubemap。手册中应把 orbit trap 上色和 march closest-ratio glow 分开讲，避免统称为 bloom。
