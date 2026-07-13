# Structured Vol Sampling

```yaml
id: Mt3GWs
name: Structured Vol Sampling
author: huwb
source_url: https://www.shadertoy.com/view/Mt3GWs
local_folder: assets/love-top-1000/000217-Mt3GWs-Structured_Vol_Sampling
render_sample: artifacts/render-samples/Mt3GWs-Structured_Vol_Sampling.png
deep_status: reviewed_visual_and_code
```

## 简介

一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。

## 视觉理解

截图是星空下的黄昏云海，云层横向铺开，边缘有柔和霞光，整体像从云里或贴近云层飞行。画面不是为了展示某个云造型，而是展示“相机在体积内时如何采样才不闪烁/走样”。

## 代码理解与教学拆解

### 当前代码阅读

注释说明这是 camera-in-volume 的结构化体积采样算法，来源关联 `huwb/volsample`。`SetupSampling` 是关键：它不是沿 ray 做固定步长采样，而是计算当前 ray 与两组世界空间采样平面的交点，得到两套 start offset、step delta 和 blend weight。这样相机移动时采样点锁在世界平面上，减少体积内部穿行时的条纹和 temporal aliasing。

`raymarch` 使用 `SAMPLE_COUNT 40`，先调用 `SetupSampling`，再在两套采样序列之间加权混合。云密度来自 LUT texture 的 3D value noise/fbm，最后根据 alpha 和 `sky(rd)` 混合。鼠标点击可切回 naive raymarching，用来对比结构化采样的稳定性。

### 教学拆解建议

- 标签建议：结构化体积采样、camera-in-volume、世界空间采样平面、temporal aliasing、云海、CC BY-NC-SA。
- 教学中应把“采样点绑定世界”作为主结论，避免把它写成普通云 shader。
- 可与固定步长 raymarch、blue-noise jitter、froxel/volume 纹理 采样放在同一技术谱系里。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。

学习说明：

一个体积云采样算法演示。它用两组世界空间采样平面替代普通固定步长 raymarch，让相机位于体积内部时采样点更稳定，并用云海场景展示这种方法对闪烁和走样的改善。

学习要点：
- 这篇的主体不是云形状，而是 camera-in-volume 时的采样稳定性：相机在体积内部移动，普通 ray 绑定采样容易闪烁和漂移。
- `SetupSampling` 根据 ray 与两组世界空间采样平面的交点生成 start offset、step delta 和 blend weight。
- `raymarch` 在两套采样序列之间选择和混合贡献，让采样点更像锁在世界体积里，而不是跟着屏幕像素移动。
- 鼠标点击切换 naive 模式是很好的研究对照：云密度近似相同，但 temporal aliasing 和条纹稳定性不同。
- 云密度函数可以很普通；真正可复用的是采样分布、世界空间绑定和权重混合这套方法。

练习方向：
- 先写一个 naive 固定步长体积云，并让相机从云层内部穿过，录制闪烁、采样条纹和屏幕绑定漂移的对照素材。这个案例的主体不是云的造型，而是相机处在体积内部时采样点随屏幕移动导致的 temporal aliasing；没有对照素材很难看出改进价值。
- 实现一组世界空间采样平面，计算 ray 与这些平面的交点序列，输出采样点调试图，确认采样点锁在世界而不是像素上。采样点如果像贴在世界体积里，镜头移动时云内部结构会更稳定；如果采样点从相机出发固定步进，就容易产生漂移和条纹。
- 加入第二组对角采样平面和 blend weight，对比单组、双组、naive 三种模式的稳定性、条纹方向和采样均匀度。单组平面可能把条纹方向固定得太明显，双组混合能减少方向性伪影，但需要正确计算权重，否则会出现密度跳变。
- 保留点击切换 naive/structured 模式，作为前端或教学页里的 A/B 可视化，让同一云密度下只比较采样策略。密度函数、步数、光照尽量保持一致，变量只改采样分布；这样读者才能理解问题确实来自采样稳定性。
- 最后把这个算法和 blue-noise jitter、froxel/volume texture 采样放入同一对照表，说明它解决的是 camera-in-volume 稳定性问题。blue-noise 更偏打散噪声，froxel 更偏引擎体积数据结构，本例更偏世界空间结构化采样；三者解决的问题相邻但不相同。
- 增加采样平面几何视图。显示 ray、两组世界空间平面、交点序列、start offset、step delta 和 blend weight，让 `SetupSampling` 不再只是抽象公式。
- 做 temporal stability A/B。固定云密度和相机路径，naive、单组平面、双组结构化采样三栏播放/定帧比较，记录条纹方向、闪烁和漂移。
- 建采样点世界锁定诊断。相机移动前后显示同一世界空间云体中的采样点位置，验证 structured 模式是否跟世界而不是屏幕绑定。
- 做技术谱系对照。固定步长、blue-noise jitter、structured planes、froxel volume 四种方案列出优点、缺点、适用场景和实现复杂度。
- 前端展示建议：提供 plane intersection visualizer、naive/structured toggle、sample-point trails、stability metrics、density lock 和 CC BY-NC-SA 来源提示。

## 其他信息

### 可复用技巧

- 相机在体积内部时，采样点应尽量绑定世界空间，而不是绑定屏幕 ray。
- 给算法 shader 保留“点击切换 naive 模式”的对照，是很好的研究展示方式。
- 云体本身可普通，真正的知识点在采样分布和权重混合。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 注释说明场景混合参考了 Clouds 和 Cloud Ten，整理时应保留来源。

### 二次复查记录

这条应放进“体积渲染采样理论”章节，而不是按云海外观归类。它真正要解决的是 camera-in-volume 场景中的 temporal aliasing：当相机位于云体内部或贴着云层移动时，普通固定步长沿 ray 采样会让采样点跟屏幕走，容易产生闪烁、条纹和漂浮感。

`SetupSampling` 是核心知识点。结构化模式下，它根据 ray 方向选择两组世界空间平面：一组更接近主轴方向，一组是对角方向。然后计算 ray 与这些平面的交点序列，得到两套初始距离、步长和权重。`raymarch` 每次选择下一条即将相交的采样序列，并按权重混合贡献。采样点因此更像锁在世界体积里，而不是锁在屏幕像素上。

这条的教学价值在于它把算法对照留在 shader 里：鼠标点击可以切换到 naive raymarching。学习者可以直接比较“云形差不多，但稳定性不同”的差异。云的密度函数只是普通 noise/fbm，画面好看不是重点；重点是采样分布如何影响动画稳定性。

### 质量审计记录

审计结论：这篇应归入 structured volume sampling / camera-in-volume stability / CC BY-NC-SA reference。云海只是演示载体，核心是相机处于体积内部时如何降低 temporal aliasing。

教学手册中建议把 `SetupSampling` 单独成节：它沿 ray 计算与两组世界空间采样平面的交点，得到 start offset、step delta 和 blend weight；`raymarch` 在两套采样序列之间选择/混合，而不是简单固定步长从相机出发。这样采样点更像锁在世界体积中，镜头穿云时不容易产生屏幕绑定的条纹和漂移。鼠标点击切换 naive raymarching 是非常好的对照实验。

质量边界：源码明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，并参考 Clouds、Cloud Ten、huwb/volsample。学习书中应把它放进体积采样理论，不要只按云海视觉分类。
