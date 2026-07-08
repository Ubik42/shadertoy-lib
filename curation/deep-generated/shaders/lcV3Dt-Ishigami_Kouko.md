# Ishigami Kouko

```yaml
id: lcV3Dt
name: Ishigami Kouko
author: SL0ANE
source_url: https://www.shadertoy.com/view/lcV3Dt
local_folder: assets/love-top-1000/000169-lcV3Dt-Ishigami_Kouko
render_sample: artifacts/render-samples/lcV3Dt-Ishigami_Kouko.png
deep_status: reviewed_visual_and_code_programmatic_anime_portrait_preview_issue
```

## 视觉判断

本地截图是黑屏，只剩 preview overlay，不能代表原作。源码和描述显示它应是一个程序化漫画角色半身像，角色来自《Spirit Circle》，带黑白漫画质感、脸部线稿、头发和眨眼动画。

## 代码理解

三 pass：Common 提供工具函数、SDF、Bezier、quaternion、hash/noise 和 buffer memory 宏；Buffer B 用几个像素存鼠标旋转状态；Image 做角色建模、纹理和渲染。Buffer B 的 `POINTER_ROT/TIME/PRESS/MOUSE` 通过 `texelFetch(iChannel2, ivec2(P),0)` 读取上一帧状态，拖动鼠标时写入当前 quaternion，松开后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正。

Image pass 的基础身体由 `animeHead`、`neck`、`body` 组成。头部用额头 ellipsoid、下巴 round cone、脸颊 ellipsoid、鼻梁/下颚平面切除和鼻子 pyramid 组合；身体和手臂用 capsule/segment 组合。材质不是贴图，而是把命中点投影到局部 2D 坐标后调用 `getEyeTexture/getNoseTexture/getLipTexture/getScarTexture/getEarTexture/getFlushTexture`，这些函数大量使用 Bezier、ellipse、capsule 和 line distance 画漫画眼、眉毛、嘴、疤痕和红晕。`update` 以 12fps 量化时间生成眨眼，并把根骨骼随时间轻微旋转。

头发单独处理：`animeHair` 用两个 `sdRoundCone` 形成粗略发体，并把极角/纵向参数写进 material；`getHairTexture` 在这个参数空间画条状发束、刘海、侧发和高光。主函数先 `march` 身体，再两次 `marchHair`：一次从 `HAIR_FAR` 反方向 march “背面”头发，一次从近处正向 march 前发，按深度覆盖到基础角色上。

## 重写简介

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。

## 可复用技巧

- 角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。
- 眨眼/表情参数集中在 `FacialInfo`，比直接改几何更容易做动画。
- 头发用独立 marching 并分前后两次覆盖，是处理透明/遮挡关系的实用技巧。
- 小 buffer 像素可以作为跨帧交互状态内存，适合存相机旋转、按键和鼠标状态。

## 局限

- 当前本地 renderer 没有成功跑出 Image/Buffer B 的有效结果，预览为黑屏。
- 代码体量大且大量参数手调，换角色或表情需要理解局部坐标和 Bezier 线稿。
- 黑白漫画风主要靠程序线条和二值混合，抗锯齿依赖 `pixelSize`，分辨率变化需复查。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自交互审计、多 pass feedback、黑屏预览和复杂程序漫画角色技术价值；需要保留状态 buffer 与角色线稿结构。
- Pass / 状态结构：Common 定义 `POINTER_ROT/TIME/PRESS/MOUSE` 等 texel 内存和 quaternion/Bezier 工具；Buffer B 读取 mouse/keyboard，把拖动转换成 pointer quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正；Image 用 `animeHead`、neck/body、`animeHair` 建 3D 头身和头发，再用 `getEyeTexture/getNoseTexture/getLipTexture/getHairTexture` 等 2D SDF/Bezier 函数在局部 UV 上画漫画线稿，并用两次 `marchHair` 处理前后头发遮挡。
- 资源判断：没有模型、贴图或音频资源；角色、五官、头发和漫画线条全部由程序 SDF/Bezier 生成。keyboard/mouse/buffer 只用于交互旋转状态。
- 当前预览问题：本地黑屏可能来自 Buffer B 状态初始化、Image pass 高复杂度或分辨率/AA 条件；需要导出 Buffer B 指针状态和 Image 分阶段结果。
- 后续排查动作：拆“quaternion pointer state buffer”“3D SDF 头身 + 2D 局部线稿”“双向 hair marching”三个条目；预览器应支持默认 pointer state 注入和较长编译/settle。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“程序漫画角色 / 3D SDF 头身 / 2D SDF-Bezier 五官线稿 / quaternion 鼠标旋转状态”。不归入自然水体、外部纹理采样或体积渲染；`getEyeTexture/getHairTexture` 是程序线稿函数，不是贴图资源。
- 源码证据：Common 的 `POINTER_ROT/TIME/PRESS/MOUSE` 把 Buffer B 当小型状态内存；Buffer B 在拖动时写 quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正；Image 中 `animeHead`、`animeHair`、`getEyeTexture`、`getHairTexture`、`marchHair` 构成角色几何和线稿层。
- 预览状态：本地 render sample 仍为黑屏，和缩略图中的黑白漫画半身像不一致。因此保留 preview issue，后续要优先导出 Buffer B 状态 texel 和 Image 的基础头身/头发/线稿分层。
- 教学拆法：先学习“少量 buffer texel 作为交互状态”，再看 3D 头身 SDF，最后看局部 2D 坐标里的眼睛、嘴、疤痕、头发线条。它适合角色 shader 建模课程，不适合作为运行稳定样本。
