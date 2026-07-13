# Menger Journey

```yaml
id: Mdf3z7
name: Menger Journey
author: Syntopia
source_url: https://www.shadertoy.com/view/Mdf3z7
local_folder: assets/love-top-1000/000269-Mdf3z7-Menger_Journey
render_sample: artifacts/render-samples/Mdf3z7-Menger_Journey.png
deep_status: reviewed_visual_and_code
```

## 简介

一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。

## 视觉理解

截图像在巨大 Menger 海绵建筑群中穿行。画面充满层层嵌套的方形孔洞、柱廊、阶梯状边框和尖塔结构，中央是黑色深洞，左右有冷暖光照差异。它的复杂度来自分形重复，而不是独立模型数量。

## 代码理解与教学拆解

### 当前代码阅读

核心是 `DE` 距离估计函数。它先用 `abs(1.0 - mod(z, 2.0))` 把 3D 空间折叠成无限平铺，再进行 7 次左右的 KIFS/Menger 迭代，把坐标折叠、缩放和重新排序，得到无限细分的建筑化几何。`rayMarch` 用这个距离估计前进，并加入随机 jitter 减少 banding。

着色相对朴素：`getNormal` 用有限差分估算法线，`getColor` 返回白色，`getLight` 使用两组方向光，AO 则从 raymarch 步数和命中距离推导。镜头 `camPos` 随时间沿 x 方向推进，所以作品像一次穿越分形城市的飞行。

### 教学拆解建议

- 可补 Menger/KIFS 迭代流程图：tile fold -> abs fold -> sort/swap -> scale/translate。
- 适合录制短飞行视频，静态图不足以体现 journey。
- 前端源码重点跳转 `DE()`、`rayMarch()`、相机 `camPos`。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：性能、压缩表达、Code Golf 与 Demoscene 技巧、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个经典 Menger/KIFS 分形飞行 shader。它用空间折叠和迭代距离估计生成无限嵌套的方孔建筑，再通过 raymarch、有限差分法线、简单双光源和镜头推进，形成穿越分形城市的旅程。

学习要点：
- 这篇是 Menger/KIFS 分形空间折叠核心案例：复杂建筑感来自一个 `DE()`，不是模型资产。
- `abs(1.0 - mod(z, 2.0))` 先把 3D 空间折成无限平铺基本单元。
- 后续迭代中的 `abs`、分量交换/排序、缩放和平移制造出层层方孔、柱廊和尖塔结构。
- 距离估计不是严格 signed distance，所以 raymarch 需要 `FudgeFactor`、最小步长、随机 jitter 和命中 backstep。
- jitter 能缓解规则分形表面上的 marching banding，但也会引入颗粒，需要和步数/曝光一起调。
- 材质几乎是白色，双方向光、AO 和结构阴影承担主要可读性；这有利于先学习空间变换。
- “Journey” 来自相机持续穿行，静态截图无法完全表达路径和尺度变化。

练习方向：
- 先实现 `abs(1-mod(z,2))` 的 3D 平铺调试图，只显示基本单元重复；用切片或伪色格子确认空间被折回到周期单元，而不是普通噪声重复。
- 逐轮加入 Menger/KIFS 迭代，每次可视化 `z` 的绝对值、分量排序/交换、缩放和平移后的结构变化；把 1、2、4、8 轮分别截图，观察方孔、柱廊和尖塔如何逐层出现。
- 写一个最小 `DE` raymarch，分别测试无 `FudgeFactor`、不同 `FudgeFactor` 和 jitter 的 banding/过步；非严格距离估计要靠这些经验项稳定，不能按标准 SDF 教程理解。
- 加入有限差分法线和 backstep，对比非严格 DE 上直接取法线和后退取法线的稳定性；特别检查细小孔洞边缘和远处结构是否闪烁。
- 材质阶段先保持白模，只加入双方向光、AO、结构阴影和雾；这能突出空间折叠本身，避免复杂材质遮蔽分形结构。
- 做一个短飞行路径视频或多帧截图，记录相机推进如何体现分形建筑的尺度层级；至少保留近景孔洞、中景柱廊、远景深洞三类帧。
- 调参时把迭代次数、Scale/Offset、FudgeFactor、jitter、曝光和相机速度列成表，记录哪些影响几何层级，哪些只影响行进稳定和画面亮度。
- 文档中写清“Journey”依赖运动采样；静态截图只能表达结构，不能完整表达穿越尺度、速度和空间递归体验。
- 增加迭代栈面板。每一轮显示 tile fold、abs fold、分量排序/交换、scale/translate 后的坐标切片，让读者看到建筑细节是如何被同一套坐标重写逐层长出来的。
- 做 DE 稳定性实验。把 `FudgeFactor`、最小步长、jitter 和 backstep normal 放成参数矩阵，记录 banding、过步、孔洞边缘闪烁和远景噪点的变化。
- 建飞行 storyboard。固定采样一组相机时间点，标出近景孔洞、中景柱廊、远景深洞和尺度跳变，让“Journey”从一句描述变成可复盘的镜头路径。
- 做分形参数族谱。比较不同 Scale/Offset/迭代次数产生的 Menger sponge、尖塔、柱廊和噪乱碎片，区分结构参数与纯曝光/雾化参数。
- 前端展示建议：提供 3D 切片、迭代层级、march diagnostics、白模光照和飞行帧序列，不要只放单张最终图。

## 其他信息

### 可复用技巧

- Menger 类场景的复杂度主要来自折叠和迭代，不需要资产。
- 对非严格 signed distance 的分形，可以在求法线时稍微 backstep。
- 用随机初始步长 jitter 可以缓解分形 marching 的层带。
- 单色材质配强结构阴影，足以表现高复杂分形。

### 局限

- 几何不可局部编辑，改变参数会整体改变分形结构。
- `getColor` 基本是白色，材质表达弱于几何表达。
- 视觉依赖飞行镜头，静态截图会丢失“旅程”的时间感。

### 二次复查记录

这篇适合放在“分形距离估计 / Menger 空间折叠”的核心章节。它是学习 fractal raymarch 的经典样本：画面复杂度不是来自大量对象，而是来自一个 `DE()` 函数不断把空间折叠、排序、缩放和重复。

`DE(z)` 先用 `abs(1.0 - mod(z,2.0))` 把空间折成无限平铺的基本单元。随后多次迭代中把 `z=abs(z)`，再通过分量比较和交换让坐标落入某种排序域，最后缩放并平移，形成 Menger/KIFS 式自相似结构。每次迭代都在同一个坐标上改写，最终得到层层方孔和柱廊。

raymarch 用的不是严格 signed distance，而是距离估计，所以代码里有 `FudgeFactor`、最小距离和随机初始 jitter。jitter 能缓解沿规则分形表面行进时出现的 banding；法线用有限差分，但命中点会略微 backstep，避免在非严格距离场上取样太贴表面。

着色非常克制。`getColor()` 基本返回白色，`getLight()` 用两组方向光和 AO/step 信息撑起结构读感。这个选择反而适合教学：先让学生看清空间折叠和阴影，不被复杂材质分散注意力。

手册中应把它放在 `fractal pyramid` 之后。`fractal pyramid` 展示短代码折叠和 glow，`Menger Journey` 展示更可控的分形距离估计、相机路径和无限建筑感。它是进入 Mandelbox、Kleinian、Menger sponge 类 shader 的好桥梁。

### 质量审计记录

审计结论：这篇是 Menger/KIFS 分形空间折叠的核心案例。截图里的方孔建筑、柱廊、尖塔和深洞都来自 `DE()` 的无限平铺、abs fold、分量排序、缩放和平移，而不是一组可单独编辑的建筑模块。

教学手册应把它作为“分形复杂度来自迭代坐标变换”的示范。`DE` 先用 `abs(1.0-mod(z,2.0))` 平铺 3D 空间，再迭代旋转、取绝对值、分量交换和 `Scale*z-Offset*(Scale-1)`；`rayMarch` 因为距离估计不严格，使用 `FudgeFactor`、jitter、最小距离和 backstep normal。这个流程能解释为什么分形 raymarch 既高效又容易产生 banding/过步。

复用边界：材质几乎是白色，学习价值主要在空间结构和飞行路径。若要做可控建筑或关卡，需要把分形视觉转译成模块化资产；若保留分形，应把相机路径、迭代次数、FudgeFactor 和曝光作为主要调参入口。
