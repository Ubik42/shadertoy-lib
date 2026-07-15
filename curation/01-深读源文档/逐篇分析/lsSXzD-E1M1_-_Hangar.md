# E1M1 - Hangar

```yaml
id: lsSXzD
name: E1M1 - Hangar
author: P_Malin
source_url: https://www.shadertoy.com/view/lsSXzD
local_folder: assets/love-top-1000/000195-lsSXzD-E1M1_-_Hangar
render_sample: artifacts/render-samples/lsSXzD-E1M1_-_Hangar.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 GLSL 复刻 Doom E1M1 起始房间的 shader。它把关卡拆成 sector、墙面、地板、sprite 和相机控制，并额外用 sound pass 合成音乐，适合作为“在片元着色器里重建老游戏场景和交互”的复杂案例。

## 视觉理解

截图明确还原了 Doom E1M1 起始区域：低分辨率感的灰色石板地、金属墙、棕色柱体、蓝色水池和暗色天花板。画面不是现代 PBR 风格，而是刻意保留 90 年代 FPS 的像素化材质、硬边空间和迷宫式室内透视。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SoundPass的逐采样无状态合成
引用 公共逻辑::低分辨率逻辑画布与显示设备呈现

函数 f求交Sector(射线, 地板高度, 天花高度, 墙段列表):
    地板交点深度, 天花交点深度 = f射线与水平面求交(射线)
    地板穿越计数, 天花穿越计数 = 0
    对 每条墙段:
        墙深度, 墙内比例, 朝向 = f射线与二维线段求交(射线.xz, 墙段)
        [1] 按墙类型更新穿越计数，并测试实墙、下墙或上墙的有效高度区间
        如果 候选墙深度更近: 更新 (最近深度, 墙面坐标, 光照级别, 纹理编号)
    [2] 若地板或天花交点位于奇数穿越的多边形内部，也与最近墙面竞争

函数 f图像Pass(像素坐标, 鼠标, 时间):
    [3] 把像素吸附到 320x240 虚拟分辨率
    如果 鼠标正在拖动: 从按下方向和拖动偏移构造相机
    否则: 从 28 秒循环的 smoothstep 镜头路径构造相机
    射线 = f相机射线(相机, 像素坐标)

    最近命中 = 未命中
    对 默认启用的 9 个 Sector:
        f求交Sector(射线, Sector 数据)
    [4] 对 3 个桶和 1 具尸体求 billboard 平面交点；遮罩通过后再竞争最近深度

    如果 命中纹理编号是天空: 改用射线方向生成天空坐标
    如果 处于开场擦入阶段: 改用开场效果坐标和纹理编号
    [5] 颜色 = f程序纹理分派(纹理编号, 命中二维坐标) * f光照与距离雾(命中数据)
    颜色 = f有限色阶量化(颜色)
    输出 颜色

函数 f声音Pass(样本编号, 时间秒):
    音乐时间 = 时间秒 - 3 秒
    音符时间 = 音乐时间 * 200
    [6] 分别查询 8 张宏编码音符表，得到音高与音符起点
    对 每个声部:
        频率 = 440 * 2^((音高 - 69) / 12)
        声部样本 = f振荡器或噪声乐器(频率, 距音符起点的时间)
    单声道 = f钳制(全部声部之和 * 0.1, -1, 1)
    在约 19 至 24 秒间淡出
    返回 (单声道, 单声道)
```

### 逻辑梳理

1. 作品包含相互独立的 Image 与 Sound 两个 pass，二者都没有输入通道；图像不读取声音，声音也不读取图像或上一样本。
2. Image 先把画面量化到 320×240，再由鼠标拖动或固定演示路径生成相机；所有空间求交都在世界 `xz` 平面和竖直 `y` 高度上解析完成。
3. `MapIntersect` 每像素调用所有默认启用的 9 个 sector。每个 sector 用墙段围出二维多边形，并给出地板/天花高度、光照级别和程序纹理编号。
4. `Wall/Open/Upper/Lower/Null` 都先做射线与二维线段求交；区别只在命中高度是否属于实体墙，以及这条边怎样参与地板/天花的奇偶穿越测试。
5. Sector 完成后，3 个桶和 1 具尸体以朝向相机的 billboard 平面参与同一个最近深度比较，二维 mask 再剔除透明轮廓。
6. 最近命中记录的 `xy` 是材质坐标，`z` 是预设光照，`w` 是纹理编号；`SampleTexture` 根据编号调用程序纹理，随后叠距离雾、48 级颜色量化和开场擦入效果。
7. Sound 把长音符序列编码在 `N/L` 宏调用中，每个采样时刻重新查询 8 个声部，转换为频率和音符内时间，再用锯齿、余弦近似、噪声、包络及鼓声函数混音。

### 关键算法

**1. 墙段同时承担可见面和多边形边界。** `Cross2d` 解二维射线与线段的参数 `t,u`；`0<=u<1` 表示落在线段内部，`denom<0` 只保留朝向射线的正面。`Wall` 在 sector 的完整高度内可见，`Open` 只画低于下开口或高于上开口的部分，`Upper/Lower` 各保留一侧，`Null` 完全不画但仍更新穿越计数。这里没有迭代收敛和提前停止，每条启用墙段都会被测试。

**2. 奇偶穿越恢复地板和天花覆盖。** `BeginSector` 先解析求出射线与两个水平面的深度；每次墙段交叉若比相应平面交点更远，就给 `vSectorState.zw` 加一。`EndSector` 用 `fract(count*.5)*2` 判断交点是否落在 sector 二维轮廓内部，再让地板/天花与墙面竞争最近深度。这是 point-in-polygon 的射线奇偶规则，不是 SDF raymarch；删除 `Null` 边即使不直接少一面墙，也会破坏开口 sector 的地板或天花覆盖。

**3. 低分辨率是渲染坐标的一部分。** 它遵循[低分辨率逻辑画布与显示设备呈现](../公共逻辑/低分辨率逻辑画布与显示设备呈现.md)的“先离散内容”原则：`floor(uv*vec2(320,240)+.5)/vec2(320,240)` 在发射射线前就合并像素，而不是最后加马赛克后期。因此轮廓、材质坐标和移动都共享稳定像素格；再配合纹理坐标 `floor` 和 `Quantize(col)=round(col*48)/48`，形成统一的老 FPS 采样感。

**4. Billboard 复用同一命中记录。** `Sprite` 用相机横向向量构造竖直平面，返回平面深度与局部二维坐标；`MaskBarrel` 以整数像素裁角，`MaskCorpseSprite` 用椭圆距离和余弦扰动近似尸体轮廓。遮罩通过且 `spriteT<fClosestT` 时，才整体替换深度、UV、光照和纹理编号。删除 mask 后每个 sprite 会变成完整矩形卡片；删除深度比较则会穿过墙体显示。

**5. 纹理编号驱动程序材质解释器。** `SampleTexture` 先为每种材质指定尺寸与噪声参数，把命中 UV 吸附到材质像素，再统一计算四层 fBM 和横向噪声，最后分派给毒液、天空、地板、门、灯、金属墙、终端或 sprite 函数。几何只保存一个浮点纹理编号，视觉资产完全由代码重建；代价是大量 `if` 分派与噪声每个可见像素都重新求值。

**6. 每个声音样本从宏音符表重建。** 它遵循[Sound Pass 的逐采样无状态合成](../公共逻辑/SoundPass的逐采样无状态合成.md)：`mainSound` 只使用绝对时间，`PlayMidi` 每次调用 8 个 `GetTrack*Note`，再通过 `NoteToHz` 和相对起音时间驱动乐器。`N(T,N)` 累加时值，`L(T,N,X)` 只在持续窗口内返回音符；这些宏展开后仍会从头扫描整张表，没有跨样本播放头。最终返回相同左右声道，属于单声道程序音乐。

### 难点效果怎样形成

- **Doom 空间感来自 2.5D sector 约束。** 墙是 `xz` 线段拉伸出的竖面，地板和天花是水平面，开口只比较高度区间；这种结构恰好匹配经典关卡，而无需一般三角形或距离场。若把所有 `Open` 换成 `Wall`，连接 sector 的门洞和高差会被封死，场景立刻变成互不连通的盒子。
- **关卡数据与渲染协议被压在函数调用里。** `Sector27` 等函数的端点、长度、高度、亮度和纹理编号就是地图；`MapIntersect` 默认仍逐个执行所有启用 sector，没有空间加速。增加远处 sector 会直接提高每像素墙段测试数，即使它不在当前视野。
- **程序纹理刻意保持有限色阶和整数边缘。** `Indent`、`SmoothBump`、周期格纹和 fBM 重建门板、灯箱、地砖和毒液，再经过纹理像素化与最终量化。关闭两处量化后空间结构不变，但材质会变得平滑、噪声连续，失去 Doom 贴图的统一颗粒尺度。
- **视觉与音乐同属作品，但不是信号耦合。** Sound 在 3 秒后开始并按自己的音符表淡出，Image 只使用 `iTime` 驱动镜头和闪灯。静音不会改变画面；删除 Sound pass 只损失听觉复刻，不会影响 sector、sprite 或材质求交。

## 其他信息

### 可复用技巧

- 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。
- sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。
- 程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。
- 保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

### 局限

- 代码规模很大，复用前需要先拆成地图、材质、sprite、音频四层。
- 本地截图只验证了视觉房间；sound pass 可在 Web 查看器生成播放，但静态文档没有完整试听记录。
- 这种复刻依赖原游戏视觉记忆，作为通用 shader 技巧时需要处理版权和素材相似性。

### 教学拆解建议

- 标签建议：Doom 复刻、sector renderer、billboard sprite、程序纹理、sound pass、MIDI-like 合成、IP 风险。
- 教学中应拆成 sector 命中、sprite mask、材质函数、程序音乐四层。
- 前端预览应保留 sound pass 链接/播放能力；静态截图不能代表完整作品。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、相机射线与解析几何求交。难度 5，定位：综合案例。

学习要点：

- 老 FPS 场景可以用 sector/墙面列表建模，比通用 raymarch 更贴近原游戏空间。
- sprite mask 适合在纯 shader 场景中放置桶、尸体、标记等细节物件。
- 程序音频可以和视觉复刻放在同一 Shadertoy 作品内，但验证要分开记录。
- 保留低分辨率材质感是风格的一部分，不一定需要抗锯齿到现代效果。

原练习与展示记录：

- 用墙面列表、地板/天花高度、材质编号和相机朝向抽出最小 sector renderer，再加入 solid wall、open wall、null wall 三类边界。
- 为地面、墙、门、灯箱和毒液池写程序纹理，保留最近邻、有限调色和像素颗粒感。
- 把桶和尸体作为 billboard mask 放入 3D 空间，检查遮挡、缩放、深度排序和透明边缘。
- 将大文件分为地图、sector renderer、材质函数、sprite、程序音频五层，并单独验证 Sound pass 的音符表、包络、乐器和混音路径。
- 展示时同步提供 sector 小地图、当前墙/门/地板命中、sprite 列表、材质编号，以及 Sound pass 音符时间线和包络状态。

### 二次复查记录

这条应作为“shader 微型游戏引擎 / sector renderer + 程序音乐”的复杂案例，而不是普通 raymarch。视觉 pass 里 `BeginSector/Wall/Open/Upper/Lower/EndSector` 形成了 Doom 风格 sector 渲染管线：每个 sector 先计算地板/天花平面交点，再逐条墙段更新最近命中和进出状态，最后由 `EndSector` 决定当前 ray 是否命中 floor/ceiling。大量 `Sector*` 函数相当于硬编码关卡数据。

sprite 系统也值得单独讲。`Sprite` 负责 billboard 投影，`MaskBarrel`、`MaskCorpseSprite` 决定透明像素是否写入命中，`BarrelSprite/CorpseSprite` 把桶和尸体放进 3D 空间。材质层不是贴原始资源，而是用 `TexFloor*`、墙面纹理函数和随机值重建低分辨率 Doom 感。

Sound pass 是真实的程序音乐，不是占位。`GetTrack*Note` 给多个声部的 MIDI-like note，`NoteToHz` 转频率，`Instrument/Track*Instrument` 合成波形，`PlayMidi` 混合多轨，`mainSound` 返回 `PlayMidi(time-3.0)`。教学中应把它列为少见的“视觉复刻 + shader 内 MIDI 合成”案例，同时标明 IP/复刻风险。

### 质量审计记录

审计结论：这篇应归入 shader micro-engine remake / Doom-style sector renderer / procedural MIDI sound。它不是 raymarch 场景，而是把老 FPS 的 sector、sprite、材质和音乐都压进 shader 的工程案例。

教学手册中建议按四层讲：`BeginSector`、`Wall/Open/Null`、`EndSector` 用 2D wall segment 和 floor/ceiling 高度做 Doom 式 sector 命中；`BarrelSprite`、`CorpseSprite` 和 mask 函数把 billboard 物件插入射线结果；`SampleTexture` 与大量 `Tex*` 函数程序化重建低分辨率地面、墙、门、灯箱和毒液池；sound pass 用 `GetTrack*Note`、`NoteToHz`、`Instrument`、`PlayMidi` 合成多轨 MIDI-like 音乐。静态样本能看出空间复刻，但完整价值还包括可拖拽视角和声音。

质量边界：源码未见明确许可证，并且视觉目标是 Doom E1M1 复刻，存在 IP/相似性风险。学习书中可作为“sector renderer 和 shader 内程序音乐”的教学分析，不应把它当作通用可商用关卡素材。
