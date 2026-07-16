# Futuristic 3D circle

```yaml
id: WsG3D3
name: Futuristic 3D circle
author: jaszunio15
source_url: https://www.shadertoy.com/view/WsG3D3
local_folder: assets/love-top-1000/000176-WsG3D3-Futuristic_3D_circle
render_sample: artifacts/render-samples/WsG3D3-Futuristic_3D_circle.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

## 视觉理解

截图是深色背景上的蓝色未来感圆形 HUD，中心像悬浮平台，周围有点阵、网格、虚线圆、旋转扇区和数据文本块。多级 blur 让 UI 有体积发光和焦外扩散感。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::二维SDF组合与覆盖率
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
输入
    当前像素：二维位置，屏幕像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    Buffer A：RGBA 淡蓝HUD线稿，当前帧瞬时产物
    Buffer B/C/D：RGBA 逐级模糊结果，当前帧瞬时产物
    Image：RGBA 阈值整形后的发光HUD，显示空间
核心数据
    相机射线：起点与单位方向，程序世界空间
    平面命中：四维记录；xy=水平面局部xz位置，z=平面高度，w=沿缩放射线的近似距离
    HUD覆盖累计：标量覆盖率，各解析图元直接相加，可超过1
    模糊纹理：RGBA采样器，同帧上游Pass输出；线性过滤、clamp

Pass/模块依赖
    Common：提供哈希、旋转矩阵和固定9点模糊
    Buffer A(当前帧，无输入) -> 程序生成多平面HUD线稿
    Buffer B(当前帧) 读取 Buffer A(当前帧) -> 第1级模糊
    Buffer C(当前帧) 读取 Buffer B(当前帧) -> 第2级模糊
    Buffer D(当前帧) 读取 Buffer C(当前帧) -> 第3级模糊
    Image(当前帧) 读取 Buffer D(当前帧) -> 第4级模糊与smoothstep整形
    全管线严格前馈，无上一帧反馈、初始化或收敛状态

顶层流程
    Buffer A:
        屏幕位置 = (2 * 当前像素 - 屏幕尺寸) / 屏幕尺寸.x
        相机射线 = f建立绕中心运动的俯仰滚转相机(屏幕位置, 时间)
        [1] 13组平面命中 = f把同一射线投到高度-4.02至-3.8的指定水平面(相机射线)
        点阵网格覆盖 = f绘制点阵线网与开口圆(对应平面命中, 时间)
        圆环覆盖 = f绘制实线点线虚线圆及旋转裁切扇区(对应平面命中, 时间)
        伪文字覆盖 = f绘制两层反向平移文字网格(对应平面命中, 时间)
        [2] HUD覆盖累计 = (点阵网格覆盖 + 圆环覆盖 + 伪文字覆盖) * f由首个命中距离计算雾(平面命中.w)
        Buffer A = (0.5,0.8,1,1) * HUD覆盖累计
    Buffer B:
        [3] 采样半径 = pow(distance(当前像素 / 屏幕尺寸, (0.5,0.5)), 2.7) * (屏幕尺寸.x / 100) * 2
        Buffer B = f执行指定半径九点模糊(Buffer A, 当前像素, 屏幕尺寸, 采样半径)
    Buffer C:
        Buffer C = f执行指定半径九点模糊(Buffer B, 当前像素, 屏幕尺寸, 采样半径)
    Buffer D:
        Buffer D = f执行指定半径九点模糊(Buffer C, 当前像素, 屏幕尺寸, 采样半径)
    Image:
        第四级模糊 = f执行指定半径九点模糊(Buffer D, 当前像素, 屏幕尺寸, 采样半径)
        [4] Image = smoothstep(-0.2, 0.7, 第四级模糊)

关键子过程
    函数 f把同一射线投到高度列表(
        射线: 起点与单位方向<程序世界空间>, 平面高度列表: 标量数组<世界单位>
    ) -> 平面命中列表:
        对13个硬编码高度分别执行:
            距平面高度差 = abs(射线起点.y - 平面高度)
            缩放方向 = 射线方向 / 射线方向.y * 距平面高度差
            命中位置 = 射线起点 + 缩放方向
            记录 = (命中位置.x, 命中位置.z, 命中位置.y, length(缩放方向))
        返回 平面命中列表  // 射线方向.y接近0时没有保护

    函数 f执行指定半径九点模糊(
        输入纹理: RGBA采样器<同帧上游>, 像素位置: 二维位置<屏幕像素空间>,
        屏幕尺寸: 二维尺寸<像素>, 采样半径: 标量<像素偏移倍数>
    ) -> RGBA颜色:
        UV = 像素位置 / 屏幕尺寸
        累计颜色 = 0
        对 x 从 -1 到 1，步长1:
            对 y 从 -1 到 1，步长1:
                累计颜色 += texture(输入纹理, UV + (x,y) / 屏幕尺寸 * 采样半径)
        返回 累计颜色 / 9
```

### 逻辑梳理

一句话心智模型：先把同一相机射线投到一叠相近水平面上绘制HUD图元，再让四个同帧前馈Pass逐级扩散线稿，得到边缘更宽的淡蓝发光。

1. **建立伪三维相机。** Buffer A 把当前像素按屏幕宽度归一化，再用时间生成绕中心运动、俯仰和滚转的相机射线；这份世界空间射线成为全部 HUD 层共享的输入。
2. **投影到相近水平层。** 同一射线分别与 13 个 `y=-4.02..-3.8` 的硬编码平面求交，产出每层的 xz 局部位置与近似射线距离；高度差经透视形成轻微视差。求交直接除以 `rayDirection.y`，近平行射线没有保护。
3. **在各层生成解析覆盖。** 不同命中位置分别进入点阵、线网、实线圆、点圆、虚线圆、裁切扇区和两层伪文字函数，产出多组覆盖率；这些函数多数已经执行 `smoothstep`，因此主流程拿到的不是可继续严格布尔运算的SDF。
4. **合成原始淡蓝线稿。** 所有图元覆盖率直接相加，再乘首个平面命中距离生成的雾，产出 Buffer A；加法没有先钳制，重叠可以超过1。`softCircle`、`circularSector`、`hash21` 等已定义辅助函数未进入有效调用链。
5. **执行三级前馈扩散。** Buffer B、C、D 依次读取同帧上游，每级固定做 3×3 共9次线性采样；采样间隔从画面中心的0按 `distance^2.7` 向边缘增大。各循环固定3步，没有反馈、提前停止或收敛条件。
6. **完成第四级发光整形。** Image 对 Buffer D 再做9点模糊，然后逐通道执行 `smoothstep(-0.2,0.7)`，产出最终发光HUD；四级后处理合计每像素36次采样，且没有回加锐利的 Buffer A 中心线稿。

### 关键算法

**1. 多平面射线投影制造伪三维。** `raycastPlane` 以 `rayDirection/=rayDirection.y` 求交，没有对近平行射线保护；返回 `hitPoint.xz` 与射线段长度。13 个高度仅相差约 0.22，没有 mesh、深度缓冲或体积 march。

**2. HUD 组件混合距离构造与直接覆盖。** 圆、点圆、网格和扇区共享[二维 SDF 组合与覆盖率](../公共逻辑/二维SDF组合与覆盖率.md)的“几何标量到 mask”骨架，但函数内部已执行 `smoothstep`，主函数相加的是覆盖率而非可继续做严格布尔运算的 SDF。局部缩放和透视也没有屏幕导数补偿。

**3. 模糊半径从中心向边缘非线性增加。** 中心处半径为 0，九次采样实际落在同一 UV；越靠边缘，`distance^2.7` 令采样间隔扩大。每次 `blur` 固定双层 3x3 循环，无提前停止或可变 tap 数。

**4. 四级前馈模糊形成 glow。** 本例对应[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)的归一化方核变体：Pass 顺序是 A 线稿 -> B blur -> C blur -> D blur -> Image blur+阈值，每级都读取同帧已完成的上游。它没有单独回加锐利中心，最后 smoothstep 会抬高低强度模糊并压平亮部，因此更准确地说是 LDR 级联模糊发光。

### 难点效果怎样形成

- 悬浮圆盘的“3D”主要来自高度差、透视和相机运动，不同平面没有真实厚度，也不会互相遮挡。
- 数据感来自角度量化点圆、极角 fract 虚线、扇区 mask 与 hash 伪文字，不需要外部字体或纹理。
- 柔光来自四次半径随屏幕位置变化的模糊，边缘比中心扩散更强，随后阈值增强把淡线连成蓝色光晕。
- 删除 B/C/D 并让 Image 直接读 A，会保留完整 HUD 几何与动画，但 glow 大幅收窄；删除 `writingsGrid` 只移除数据块，不影响圆盘主体和模糊链。

## 其他信息

### 可复用技巧

- 多个近平行 UI 平面可用轻微高度差和相机透视制造视差。
- 原始线稿与发光后处理分 Pass，便于分别调试。
- 固定 3x3 blur 串联可快速得到风格化 LDR glow。

### 局限

- 平面求交未保护 `rayDirection.y` 接近零，极端视角可能数值爆炸。
- 四级模糊成本固定，且没有保留原始锐利线稿的独立合成支路。

### 当前代码阅读

六 pass。Buffer A 负责绘制原始 HUD，Common 提供 hash 和 3x3 blur。Buffer B/C/D 连续对上一层做 blur，Image 读取最后一层并 smoothstep 增强，所以最终是多级 glow pipeline。

Buffer A 并不是 raymarch 3D 物体，而是把相机 ray 投到多个不同高度的水平 plane。`raycastPlane` 得到各层 plane UV 后，分别画 `dottedGrid`、`lineGrid`、`dottedCircle`、`circle`、`dashedCircle`、`cutSector`、`writingsGrid` 等元素。相机围绕中心旋转并带俯仰/roll，多个 plane 高度略有差异，于是 2D HUD 元素有了透视层次。最后所有元素合成 `UI_COLOR * UIMerge`。

### 教学拆解建议

- 标签建议：HUD、ray-plane projection、多 pass blur、dotted circle、pseudo writing、blue glow。
- 手册中应画出 `Buffer A line art -> B/C/D blur cascade -> Image threshold` 的 pass 管线。
- 可与真实 3D UI 区分：本条是平面投影叠层，不是 mesh 或 SDF 立体结构。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积、2D 形状函数、mask 与抗锯齿。难度 4，定位：核心样本。

学习说明：

一个多 pass 未来 HUD 圆环效果。它在 Buffer A 中把多层平面投影当作 3D UI 面板，绘制圆环、虚线、点阵、扇区和伪文字，再经过三层 blur 和最终阈值增强，形成发光的蓝色科技圆盘。

学习要点：
- 伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。
- HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。
- 多级 ping-pong blur 能把普通线框变成有体积感的 glow。
- 随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。
- Buffer A 产出线稿，Buffer B/C/D/Image 负责级联 glow，说明 UI 元素绘制和发光后处理应当分层。
- 多个水平 plane 的高度差制造透视层次，但本质仍是 2D primitive 的组合，不是 mesh UI。

练习方向：
- 第一阶段先写 `raycastPlane`。把相机射线投到一个水平 UI 平面，在平面 UV 上画坐标轴、圆环、命中范围和距离；先建立伪 3D UI 的透视来源。
- 第二阶段做 HUD primitive 库。分别实现 `dottedCircle`、`dashedCircle`、`cutSector`、点阵网格、线网和小标记，每个 primitive 单独开关，统一线宽、抗锯齿和像素尺度。
- 第三阶段叠多层平面。放 3-4 个不同高度的 UI plane，让同一套圆环/网格产生轻微视差；比较平面层叠与真实 mesh UI 在遮挡、透视和可编辑性上的差异。
- 第四阶段生成伪文字块。用 hash 控制行长度、闪动、缺口、密度和局部对齐，观察“数据界面感”如何从随机块状文字出现；不要把它误当真实字体系统。
- 第五阶段设计线稿 pass。Buffer A 只输出干净白线、alpha 和少量颜色 id，关闭 glow 后检查图形是否仍可读；线稿是后续发光的基础。
- 第六阶段做 blur cascade。把 Buffer A 送入 B/C/D 两到三层 blur，Image pass 做阈值增强和颜色混合；对比无 glow、单层 glow、多级 glow、过曝糊边四种结果。
- 第七阶段做主题迁移。改变平面高度、圆环密度、文字密度和配色，生成雷达盘、能量核心、科幻仪表三种变体；保持 UI 绘制与发光后处理分层。
- 最后绘制 pass 管线图：Buffer A 线稿，B/C/D blur cascade，Image threshold/glow。它是 pseudo-3D HUD，不是 mesh、体积或真实 3D 物体。

### 既有其他信息

### 可复用技巧

- 伪 3D UI 可用 ray-plane intersection 做透视，不必建真实 3D mesh。
- HUD 元素要拆成 circle、dotted circle、sector、grid、writing 等小 primitive。
- 多级 ping-pong blur 能把普通线框变成有体积感的 glow。
- 随机伪文字块用 hash 控制行长度和闪动，成本低但很像数据流。

### 局限

- 多 buffer 只是做 blur 链，效果依赖 pass 顺序和分辨率。
- HUD 形态高度硬编码，通用编辑性不强。
- glow 没有 HDR 管线，只是多次模糊和 smoothstep 的视觉近似。

### 二次复查记录

这条应放进“伪 3D HUD 与多 pass glow”章节。Buffer A 的核心不是三维建模，而是把相机 ray 与多个 y 高度接近的水平 plane 求交。`raycastPlane` 返回平面 UV 和距离，随后同一套圆、虚线、点阵、网格、扇区、伪文字函数在不同 plane 高度上重复绘制，形成有透视差的科技圆盘。

HUD 元素的拆法很适合教学：`dottedCircle` 用角度量化放点，`dashedCircle` 用极角 `fract` 切出虚线，`cutSector` 按角度裁扇区，`writingsGrid` 用 hash 控制行块闪动。它说明 UI shader 不一定要准备贴图资产，很多“数据界面感”来自小型 2D primitive 的组合。

发光链路同样清晰。Buffer B、C、D 都只是对上一层调用 3x3 `blur`，blur 半径又随像素到屏幕中心距离增强。最终 Image 再 blur 一次并 `smoothstep(-0.2, 0.7, col)` 压阈值。手册里应把它作为“原始线稿 pass”和“多级后处理 pass”分离的例子，而不是把 glow 写进绘制函数内部。

### 质量审计记录

审计结论：这篇应归入 pseudo-3D HUD / ray-plane UI composition / blur cascade glow。它的“3D”来自多层平面投影和相机透视，不是 mesh、体积或 SDF 立体物体。

教学手册中建议明确两条主线：Buffer A 用 `raycastPlane` 把 ray 投到多个接近高度的平面，在不同平面 UV 上组合 `dottedGrid`、`lineGrid`、`dottedCircle`、`dashedCircle`、`cutSector`、`writingsGrid` 等 primitive；Common 的 `blur` 被 Buffer B/C/D 和 Image 串成级联 glow，最后 Image 再 `smoothstep(-0.2,0.7,col)` 压阈值。这样学生能看清“线稿 pass”和“发光后处理”是分离的。

质量边界：`shader.json` 标注 CC BY 3.0，并说明灵感来自 stock image；没有外部贴图。它适合作为 HUD primitive 与多 pass 发光的学习样本，但通用编辑能力弱，形态、颜色和视角都高度硬编码。
