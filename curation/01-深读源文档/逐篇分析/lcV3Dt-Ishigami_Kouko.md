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

## 简介

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。

## 视觉理解

本地截图是黑屏，只剩预览遮罩，不能代表原作。源码和描述显示它应是一个程序化漫画角色半身像，角色来自《Spirit Circle》，带黑白漫画质感、脸部线稿、头发和眨眼动画。

## 代码理解与教学拆解

### 当前代码阅读

三 pass：Common 提供工具函数、SDF、Bezier、quaternion、hash/noise 和 buffer memory 宏；Buffer B 用几个像素存鼠标旋转状态；Image 做角色建模、纹理和渲染。Buffer B 的 `POINTER_ROT/TIME/PRESS/MOUSE` 通过 `texelFetch(iChannel2, ivec2(P),0)` 读取上一帧状态，拖动鼠标时写入当前 quaternion，松开后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正。

Image pass 的基础身体由 `animeHead`、`neck`、`body` 组成。头部用额头 ellipsoid、下巴 round cone、脸颊 ellipsoid、鼻梁/下颚平面切除和鼻子 pyramid 组合；身体和手臂用 capsule/segment 组合。材质不是贴图，而是把命中点投影到局部 2D 坐标后调用 `getEyeTexture/getNoseTexture/getLipTexture/getScarTexture/getEarTexture/getFlushTexture`，这些函数大量使用 Bezier、ellipse、capsule 和 line distance 画漫画眼、眉毛、嘴、疤痕和红晕。`update` 以 12fps 量化时间生成眨眼，并把根骨骼随时间轻微旋转。

头发单独处理：`animeHair` 用两个 `sdRoundCone` 形成粗略发体，并把极角/纵向参数写进 material；`getHairTexture` 在这个参数空间画条状发束、刘海、侧发和高光。主函数先 `march` 身体，再两次 `marchHair`：一次从 `HAIR_FAR` 反方向 march “背面”头发，一次从近处正向 march 前发，按深度覆盖到基础角色上。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、2D 形状函数、mask 与抗锯齿、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：综合案例。

学习说明：

一个大型程序化漫画角色 shader。它用 SDF 生成头、脸、身体和头发块面，再在命中点的局部 UV 中用 2D SDF/Bezier 画出漫画线稿，鼠标交互通过 buffer feedback 存 quaternion 状态。

学习要点：
- 这是程序漫画角色：3D SDF 只负责头身和头发块面，五官线稿主要在局部 2D UV 中用 SDF/Bezier 画出。
- Common/Buffer B 把少量 texel 当交互状态内存，保存鼠标旋转 quaternion、按下时间和回正动画。
- `animeHead` 建头、脸、下巴、鼻子等体块，`getEyeTexture/getNoseTexture/getLipTexture` 在表面局部坐标里画漫画线稿。
- `FacialInfo` 集中管理眨眼和表情参数，12fps 量化时间让动画更接近手绘节奏。
- 头发单独 `marchHair` 前后两次覆盖，解决背发、前发和基础头身之间的深度/遮挡关系；当前本地黑屏应按预览受限处理。

练习方向：
- 先做一个简单 3D 头部 SDF，并把命中点投影到脸部局部 2D 坐标。头部可以从 ellipsoid、round cone 和少量平面切削开始，先解决脸部表面上“线稿画在哪里”的坐标问题。
- 用 Bezier、ellipse、capsule 距离在 2D 局部坐标里画一只眼睛、眉毛、鼻线和嘴。这个练习要把五官当成程序贴图，而不是 3D 几何；线宽、抗锯齿和局部遮罩会直接决定漫画质感。
- 写一个 `FacialInfo`，用 12fps 量化时间控制眨眼开合，而不是连续正弦。量化动画能更接近手绘帧感，也方便让眼睛、眉毛和嘴部共享同一个表情状态。
- 用 2 到 4 个 texel 保存鼠标 quaternion 状态，拖动时旋转，松开后插值回正。先输出这些 texel 的数值调试图，确认 feedback buffer 真正在跨帧保存交互状态。
- 把头发作为单独距离场前后各 march 一次，输出基础头身、背发、前发三层调试图。头发与脸部遮挡关系复杂，拆成前后两次 march 比塞进一个统一 SDF 更容易控制。
- 本地预览黑屏时，先做最小化调试：固定 pointer 状态、关闭头发、只渲染基础头部，再逐步打开线稿和 Buffer B。这样能把 renderer 状态问题、编译性能问题和 shader 本体问题分开。
- 建立角色分层截图：基础头部 SDF、身体、五官线稿、表情状态、背发、前发、最终漫画合成分别导出。程序漫画角色必须按层学习，否则会被大量 Bezier 和 SDF 参数淹没。
- 做局部 UV 检查图：脸部、头发、耳朵和身体各自显示局部坐标网格，确认线稿不会在旋转或表面边界处漂移。2D 程序贴图的关键是局部坐标稳定。
- 前端预览需要默认状态注入：初始化 Buffer B quaternion、鼠标未按下状态、回正计时和固定分辨率，并提供“关闭头发/关闭线稿”的调试模式。当前黑屏条目要变成运行时能力建设样本。

### 学习拆解与前端展示补充

- 增加 pointer-state memory panel。显示 Buffer B 的 `POINTER_ROT/TIME/PRESS/MOUSE` texel、当前 quaternion、鼠标按下状态、释放回正曲线和默认状态注入。
- 做 programmatic-face pipeline。按 3D head SDF、face local UV、eye/nose/lip/scar/flush Bezier line art、FacialInfo 眨眼和最终漫画线稿分层展示。
- 建 hair-depth layering debugger。分别输出基础头身、背发 march、前发 march、hair UV/parameter、遮挡深度和最终合成。
- 做 black-preview diagnosis board。提供关闭头发、关闭线稿、只渲染基础头部、固定 quaternion、显示 Buffer B texel、低 AA/固定分辨率六种排查视图。
- 前端展示建议：提供 Common/BufferB/Image pass split、state texel inspector、face local-UV grid、Bezier line-art layer toggles、hair front/back depth tabs、preview-limited badge 和“程序漫画角色 + 交互状态 buffer 非贴图/模型角色”提示。

## 其他信息

### 可复用技巧

- 角色脸部可以用简单 3D SDF 建体，再把五官作为局部 2D 程序贴图投射到表面。
- 眨眼/表情参数集中在 `FacialInfo`，比直接改几何更容易做动画。
- 头发用独立 marching 并分前后两次覆盖，是处理透明/遮挡关系的实用技巧。
- 小 buffer 像素可以作为跨帧交互状态内存，适合存相机旋转、按键和鼠标状态。

### 局限

- 当前本地 renderer 没有成功跑出 Image/Buffer B 的有效结果，预览为黑屏。
- 代码体量大且大量参数手调，换角色或表情需要理解局部坐标和 Bezier 线稿。
- 黑白漫画风主要靠程序线条和二值混合，抗锯齿依赖 `pixelSize`，分辨率变化需复查。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括交互审计、多 pass feedback、黑屏预览和复杂程序漫画角色技术价值；需要保留状态 buffer 与角色线稿结构。
- Pass / 状态结构：Common 定义 `POINTER_ROT/TIME/PRESS/MOUSE` 等 texel 内存和 quaternion/Bezier 工具；Buffer B 读取 mouse/keyboard，把拖动转换成 pointer quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正；Image 用 `animeHead`、neck/body、`animeHair` 建 3D 头身和头发，再用 `getEyeTexture/getNoseTexture/getLipTexture/getHairTexture` 等 2D SDF/Bezier 函数在局部 UV 上画漫画线稿，并用两次 `marchHair` 处理前后头发遮挡。
- 资源判断：没有模型、贴图或音频资源；角色、五官、头发和漫画线条全部由程序 SDF/Bezier 生成。keyboard/mouse/buffer 只用于交互旋转状态。
- 预览边界：本地黑屏可能来自 Buffer B 状态初始化、Image pass 高复杂度或分辨率/AA 条件；需要导出 Buffer B 指针状态和 Image 分阶段结果。
- 调试建议：拆“quaternion pointer state buffer”“3D SDF 头身 + 2D 局部线稿”“双向 hair marching”三个条目；预览器应支持默认 pointer state 注入和较长编译/settle。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“程序漫画角色 / 3D SDF 头身 / 2D SDF-Bezier 五官线稿 / quaternion 鼠标旋转状态”。不归入自然水体、外部纹理采样或体积渲染；`getEyeTexture/getHairTexture` 是程序线稿函数，不是贴图资源。
- 源码证据：Common 的 `POINTER_ROT/TIME/PRESS/MOUSE` 把 Buffer B 当小型状态内存；Buffer B 在拖动时写 quaternion，释放后用 `quaternionLerp` 在 `RECOVER_TIME=2` 秒内回正；Image 中 `animeHead`、`animeHair`、`getEyeTexture`、`getHairTexture`、`marchHair` 构成角色几何和线稿层。
- 预览状态：本地样张仍为黑屏，和缩略图中的黑白漫画半身像不一致。因此当前样张应标记为预览受限；补图时优先导出 Buffer B 状态 texel 和 Image 的基础头身/头发/线稿分层。
- 教学拆法：先学习“少量 buffer texel 作为交互状态”，再看 3D 头身 SDF，最后看局部 2D 坐标里的眼睛、嘴、疤痕、头发线条。它适合角色 shader 建模课程，不适合作为运行稳定样本。
