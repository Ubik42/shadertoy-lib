# Matroshka!

```yaml
id: XlcSzM
name: Matroshka!
author: BigWIngs
source_url: https://www.shadertoy.com/view/XlcSzM
local_folder: assets/love-top-1000/000146-XlcSzM-Matroshka_
thumbnail: assets/love-top-1000/000146-XlcSzM-Matroshka_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code
```

## 简介

Matroshka! 是一个复杂程序化俄罗斯套娃 SDF 角色/物件 shader。`MatroshkaDist`、`MatroshkaTop`、`MatroshkaBottom` 和 `SplitMatroshkaDist` 用 sphere、capped cylinder、smooth min/max 构造外壳、上下分离和内部小套娃；`Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin` 负责全部程序贴花和民俗装饰。它适合学习复杂对象程序建模与程序贴花。

## 视觉理解

这是一个复杂程序化俄罗斯套娃 SDF 角色/物件案例，几何由球、capped cylinder、smooth min/max 组合出上下分离和内部小套娃，装饰全部由程序贴花完成。它应作为“复杂对象程序建模 + 程序贴花”学习，不是抽象图案或泛泛生物角色。

原始标签包括：raymarching, russian, matroshka, doll。

原始描述线索：Put fullscreen and see if you can find the easter egg ;) Please see comment block for details.

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 single image pass，复杂度为 high。

主要技术归类为：raymarching: raymarching / sphere tracing；sdf-distance-field: SDF / distance field；procedural-noise-fbm: procedural noise / fbm；lighting-materials: lighting / material shading；path-ray-tracing: path tracing / ray tracing；postprocess: postprocess / screen filter；audio-reactive: audio / sound reactive。

- GLSL 行数：1160
- GLSL 字节数：37065
- 主要函数名：`CameraSetup`, `Eyes`, `Face`, `Flower`, `GetStoneTiles`, `Ground`, `GroundAO`, `GroundMat`, `GroundNormal`, `Hair`, `Kremlin`, `L2`, `Leaf`, `MatroshkaBottom`, `MatroshkaDist`, `MatroshkaMat`, `MatroshkaNormal`, `MatroshkaTex`, `MatroshkaTop`, `Mouth`, `N1`, `N2`, `N21`, `N31`, `Noise`, `NoiseTex`, `PointFlower`, `PolarCoords`, `RoseTex`, `RotY`, `RotZ`, `Scarf`, `SpiralCoords`, `SplitMatroshkaAO`, `SplitMatroshkaDist`, `TowerMask`, `X2`, `background`, `circ`, `mainImage`, `remap01`, `render`, `sSph`, `sdCappedCylinder`, `sdSphere`, `smax`, `smin`, `square`

- bufferReads: 0
- textureSamples: 0
- loops: 6
- noiseMentions: 5
- raymarchMentions: 5
- sdfMentions: 5
- lightingMentions: 26
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:musicstream https://soundcloud.com/officialskorge/skorge-tetris-theme | 0:4dfGRr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：SDF 基元、布尔组合与 Raymarching、音频、鼠标、键盘与交互控制、风格化插画、海报、笔触与非真实感渲染。难度 5，定位：参考样本。

学习说明：

Matroshka! 是一个复杂程序化俄罗斯套娃 SDF 角色/物件 shader。`MatroshkaDist`、`MatroshkaTop`、`MatroshkaBottom` 和 `SplitMatroshkaDist` 用 sphere、capped cylinder、smooth min/max 构造外壳、上下分离和内部小套娃；`Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin` 负责全部程序贴花和民俗装饰。它适合学习复杂对象程序建模与程序贴花。

学习要点：
- `MatroshkaDist/Top/Bottom/SplitMatroshkaDist` 将外壳、上下分离和内部小套娃拆成可维护的几何层。
- sphere、capped cylinder 与 smooth min/max 适合处理套娃圆润轮廓、分离边界和凹槽。
- `Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin` 等程序贴花负责民俗装饰，不依赖外部贴图。
- 音乐节奏通过固定时间缩放贴合原曲，不等于可泛化 FFT 音频响应；复用时先拆几何和贴花。

练习方向：
- 第一阶段实现圆润外壳。只写 `MatroshkaTop` 和 `MatroshkaBottom`，用 sphere、capped cylinder、smooth min/max 构造外形，并输出上下半身距离和合并结果。
- 第二阶段加入分离结构。实现 `SplitMatroshkaDist`，调试上下分离边界、凹槽、开合遮罩和内部小套娃层级，对比硬切割与 smooth 过渡。
- 第三阶段建立局部表面坐标。把命中点转换到套娃表面坐标，显示极角、高度、左右镜像和局部 mask，为脸、围巾、花纹和建筑装饰提供统一坐标。
- 第四阶段逐层打开程序贴花。分别开启 `Face`、`Eyes`、`Hair`、`Scarf`、`Flower/RoseTex`、`Kremlin`，观察装饰层如何叠加、遮挡和共享局部坐标。
- 第五阶段拆材质层。单独调外壳颜色、边缘 AO、内部遮蔽、花纹颜色和高光，确认贴花负责图案，材质负责体积感和读图性。
- 第六阶段处理内外层级。打开内部小套娃和上下开合动画，检查遮挡、法线、材质和 AO 是否让“套娃里还有套娃”的层级成立。
- 第七阶段区分时间同步与音频响应。将 `iTime*.96` 的节奏同步与真正 FFT 音频响应区分开：它是按时间贴合原曲的演出节奏，不是从音频纹理采样驱动画面。
- 第八阶段写阅读策略。按几何层、贴花层、材质层、演出节奏分段阅读；复杂角色/物件完全程序建模时，应从结构入口读起，而不是从 `mainImage` 线性硬读。

## 其他信息

### 可复用技巧

- 将套娃外壳拆成 top、bottom、split 和内部小套娃函数，复杂对象会更容易维护。
- `smooth min/max` 适合处理套娃圆润外形、分离边界和凹槽，而不是硬布尔拼接。
- 程序贴花可按 Face、Eyes、Hair、Scarf、Flower、Kremlin 分层，比贴图更适合纯 shader 学习。
- 材质函数应接收几何局部参数，方便在同一 SDF 命中上画脸、花纹和装饰。
- 时间同步偏向演出节奏，不等于可泛化 audio reactive；复用时先拆出几何和贴花。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。
- 源码体量较大，教学阅读应按场景层、状态层、材质层和后处理分段，不适合从 `mainImage` 线性阅读。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的程序 SDF 俄罗斯套娃角色 shader，metadata 挂了 SoundCloud `musicstream`，源码开头明确说明节奏要和音乐同步。
- 关键实现：`MatroshkaDist`、`MatroshkaTop`、`MatroshkaBottom`、`SplitMatroshkaDist` 用 sphere/capped cylinder/smooth min/max 组合套娃外形、上下分离和内部小套娃；`MatroshkaTex`、`Face`、`Eyes`、`Hair`、`Scarf`、`Flower`、`RoseTex`、`Kremlin` 负责全部程序贴花和装饰纹理。
- 演出逻辑：`render` 做 raymarch 和材质着色，`MatroshkaMat` 结合 AO、法线、表面纹理和内部遮蔽；源码里 `t = iTime*.96` 用来贴合 Tetris 主题音乐节奏，属于时间同步视觉而非频谱采样。
- 学习价值：适合作为“复杂角色/物件完全程序建模”的案例。后续做 SDF 玩偶、瓷器、民俗角色、开合嵌套物件、程序贴花与面部图案时优先索引。

### 质量审计记录

审计结论：这是复杂程序化俄罗斯套娃 SDF 角色/物件案例，metadata 有 musicstream，但源码更偏时间同步演出而非频谱响应。它应放在复杂物件程序建模与程序贴花章节。

教学拆解应以 `MatroshkaDist/MatroshkaTop/MatroshkaBottom/SplitMatroshkaDist` 为几何入口：套娃外壳、上下分离和内部小套娃由 sphere、capped cylinder、smooth min/max 组合；`Face/Eyes/Hair/Scarf/Flower/RoseTex/Kremlin` 负责全部程序贴花和民俗装饰；`render/MatroshkaMat` 统一 raymarch、AO、法线、材质和内部遮蔽。

质量边界：音乐节奏通过 `iTime*.96` 贴合原曲，不等于可泛化 audio reactive；当前缺完整 render_sample，需按缩略图和源码阅读审计。手册中应把它作为“复杂对象完全程序建模 + 程序贴花”的案例。
