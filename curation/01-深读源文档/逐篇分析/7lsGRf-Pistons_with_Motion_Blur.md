# Pistons with Motion Blur

```yaml
id: 7lsGRf
name: Pistons with Motion Blur
author: bad_dreams_
source_url: https://www.shadertoy.com/view/7lsGRf
local_folder: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur
thumbnail: assets/love-top-1000/000115-7lsGRf-Pistons_with_Motion_Blur/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_audio_motion_blur
```

## 简介

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 `temporalSample()` 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

## 视觉理解

画面是金属活塞/曲柄机构的程序化 3D 展示，多个机械部件沿 z 方向重复排列。由于 shader 在一个 frame 的快门时间内采样多次，活塞运动形成真实三维运动模糊，而不是简单屏幕后处理拖影。背景使用 cubemap，金属表面有反射、AO 和 tone mapping。

原始描述提示可点击拖拽旋转场景，暂停后还能从不同角度观察 3D motion blur。原始标签包括：sound, motionblur, piston。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f机械相位(初始角, 世界时间): 返回 初始角 + 世界时间 * f最小值(世界时间, 32)

函数 f单活塞距离(世界点, 初始角, 世界时间):
    [1] 凸轮角 = f机械相位(初始角, 世界时间)
    凸轮 = f圆锥台距离(f轴角旋转(世界点, 凸轮角), 0.3, 0.15, 0.38); 机构 = f平滑交集(凸轮, 薄盒容器, 0.02)
    机构 = f并入支柱关节连杆与杆座(机构, 世界点, 凸轮角)
    [2] 活塞头 = f圆柱头减去裙孔与腕孔(世界点, 凸轮角)
    返回 f最小值(机构, 活塞头)

函数 f场景距离(世界点, 世界时间):
    当前格中心 = (f向下取整(世界点.z * 1.8) + 0.5) / 1.8; 相邻格中心 = 当前格中心 + f按侧别选择(-1, 1)
    当前机构 = f单活塞距离(世界点 - (0, 0, 当前格中心), π * f向下取整(当前格中心), 世界时间)
    [3] 场景 = f最小值(当前机构, f相邻格代理盒距离(世界点, 相邻格中心))
    返回 f平滑交集(场景, 总容器盒, 0.02)

函数 f追踪反射颜色(屏幕坐标, 世界时间):
    射线 = f鼠标相机射线(屏幕坐标)
    通量 = (1, 1, 1)
    最多循环 2 次反射:
        [4] 命中 = f包围盒内距离步进(射线, f场景距离, 128, 0.0001, 6)
        如果 未命中: 通量 *= 2 * f采样天空立方体(通道0, 射线方向); 结束循环
        法线 = f四面体差分法线(命中点, 4次场景距离)
        如果 第一次命中: 通量 *= f三点遮蔽(命中点, 法线)
        通量 *= 0.5
        射线 = f反射并偏移射线(命中点, 射线方向, 法线, 0.001)
    如果 两次均命中: 通量 *= f采样天空立方体(通道0, 射线方向)
    返回 通量

函数 f图像输出(像素坐标):
    [5] 蓝噪声 = f采样纹理(通道1, 像素坐标 / 1024); 累计颜色 = 0
    对 时间样本编号 从 0 到 15:
        样本时间 = iTime - iTimeDelta * 时间样本编号 / 16
        子像素坐标 = 像素坐标 + 预设采样偏移[时间样本编号]
        [6] 累计颜色 += f追踪反射颜色(子像素坐标, 样本时间)
    输出颜色 = f海吉尔色调映射(累计颜色 / 16) 后做伽马校正

函数 f声音输出(音频时间):
    [7] 相位 = f机械相位(0, 音频时间); 单声道 = f冲击方波(相位) * f启动包络(音频时间) + f两层散列噪声冲击(音频时间)
    返回 (单声道, 单声道)
```

### 逻辑梳理

1. `Common` 不产生纹理，而是给 `Image` 和 `Sound` 同时提供机械相位、旋转、平滑 CSG、距离基元和色调映射函数；两个输出 Pass 之间没有缓冲区或帧反馈。
2. `Image` 在局部空间用圆锥台、盒、圆柱和线段距离拼出凸轮、支柱、关节、连杆、杆座与开孔活塞头，全部由同一个时间相位驱动。
3. 场景按 `z` 方向选择当前重复单元，精确计算当前活塞，同时把相邻单元表示为盒代理，再与总容器做平滑交集。
4. 每条相机射线先与场景包围盒解析求交，只在近远交点之间最多推进 128 步；命中后用四面体差分法线、三点遮蔽和最多两次镜面反射形成金属机构。
5. 一个像素固定取 16 个快门样本；每个样本既换一个 `iTimeDelta` 内的几何时刻，也换一个预设子像素位置，因此同时积累真实几何运动模糊与抗锯齿。
6. 每个时间样本最终从通道 0 cubemap 获得未命中方向或第二次反射后的环境色，16 个样本平均后做 Hejl 色调映射和伽马校正。
7. 独立 `Sound` Pass 使用同一 `getCamAngle()` 相位生成启动后逐渐增强的冲击与噪声，并把相同结果写入左右声道，使听觉节奏与机构运动同源。

### 关键算法

**1. 共享相位驱动的机械约束。** `getCamAngle(initialAngle, worldTime)` 返回 `initialAngle + worldTime * min(worldTime, 32)`：前 32 秒角速度随时间增加，之后相位变成 `initialAngle + 32 * worldTime`，即恒定高速旋转。`camAttachment = erot((0,0,0.38), y轴, camAngle)` 同时决定关节位置、连杆末端和活塞头的 `z` 位移，因此部件不是各自播放动画，而是共享一个凸轮运动学变量。`Sound` 也读取该相位，但只是程序声效同步，不是机械碰撞的物理声学模拟。

**2. 平滑 CSG 活塞总成。** `partDistance()` 先把坐标重排并对 `z` 取绝对值，形成镜像结构；圆锥台凸轮与薄盒做平滑交，再平滑并入支柱和关节。连杆使用点到有限线段的距离减半径，活塞头是平滑圆柱，`opSmoothSubtraction(min(skirtCut, wristCut), head, 0.01)` 切出两个孔。基元本身多数是解析 SDF，但平滑布尔、坐标镜像和多层组合会改变距离梯度，因此整体应视为距离估计。

**3. 重复单元与相邻盒代理。** `sceneDistance()` 只对当前 `z` 格调用一次 `partDistance()`，相邻格并未再次计算完整活塞，而是直接把 `boxDistance(...)` 通过 `min` 并入几何。这能压低每次场景查询成本，也意味着相邻区域显示的是盒形代理而非同等精度机构；它不是单纯的步长保护。源码命名为 `neighborCenter`，但它在当前中心上加减 `1.0`，并不等于当前格宽 `1/1.8`，移植时不能擅自当作标准周期相邻格。最外层总容器通过平滑交集限制可见范围。

**4. 包围盒裁剪后的距离步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的主骨架。`boxIntersect()` 先给出近远参数，循环从 `max(0, near)` 开始，命中条件为 `dist < 0.0001`，越过 `min(6, far)` 或达到 128 步停止。源码直接 `time += dist`，没有小于 1 的安全系数；对上述距离估计而言依赖作者构图和光滑参数保持稳定。每次命中额外做 4 次 `sceneDistance()` 求四面体法线，第一命中还以 `0.04、0.032、0.0256` 三个法线偏移求遮蔽。

**5. 蓝噪声与默认配置的真实作用。** `temporalSample()` 每像素读取通道 1 一次，并计算蓝噪声加黄金比例的 `adjustedJitter`。但常量 `useTemporalJitter = false`，所以默认 `sampleTime` 不使用该蓝噪声，只沿规则时间序列取样；蓝噪声计算在源码路径中存在，却不改变默认成片。16 个 `msaaOffsets` 仍逐样本改变空间采样位置。

**6. 快门区间内完整重渲染。** 第 `i` 个样本使用 `sampleTime = iTime - iTimeDelta * i / 16`，即从当前时刻到前一帧间隔的 `15/16` 处，每次都重新计算机械距离场、法线、遮蔽和反射。单个 `sceneColor()` 最坏为两次各 128 步追踪、两次各 4 点法线和首命中 3 点遮蔽，共 267 次 `sceneDistance()`；16 样本理论上限为 4272 次，并产生 16 次 cubemap 采样。运动模糊因此正确反映三维遮挡变化，成本也近似按样本数倍增。

**7. 与视觉同相位的独立声音。** `mainSound()` 每个音频样本调用一次 `getCamAngle()`，用 `sin(camAngle)` 经 `fract` 形成双极冲击，再乘两个随 `time²` 增长的包络；另有两次 `hash11()` 提供次级与噪声成分，2 秒后逐渐加入第三层噪声。输出 `vec2(sum)` 使左右声道完全相同。声音不读取 Image，也不会反向影响几何。

### 难点效果怎样形成

- 机械可信度来自“共享凸轮相位 + 连杆端点 + 活塞头位移”，圆角只负责表面观感。删掉 `camAttachment.z` 对杆端和活塞头的接线后，凸轮仍旋转、基元仍完整，但连杆和活塞不再保持联动。
- 金属感来自两次理想反射、每次命中 `0.5` 的通量衰减、cubemap 环境和首命中遮蔽，并非完整 PBR。去掉第二次反射后结构与第一层环境反射保留，但相互反射路径和深部金属层次消失，场景距离成本也近乎减半。
- 运动模糊是 16 个不同几何时刻的平均。把 `sampleTime` 固定为 `iTime` 后，16 个空间偏移仍保留抗锯齿，但活塞拖影完全消失；反过来固定子像素偏移、保留时间变化，运动模糊仍在而静止边缘抗锯齿变差。
- Sound 与 Image 只共享数学相位。删除 `Sound` Pass 不会改变任何像素；删除 Image 中的时间采样也不会停止声音，二者不是音频驱动渲染关系。

## 其他信息

### 可复用技巧

- 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。
- 机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。
- 视觉动画与声音可以共用一个时间函数，如这里的 `getCamAngle()`，保证节奏一致。
- 把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

### 局限

- 16 次 temporal samples 成本较高，低端设备或高分辨率下压力明显。
- Sound pass 只生成简单冲击/噪声，不是完整机械声学模拟。
- 本地视觉预览如果不启用 sound pass，只能验证图像和运动模糊，不能验证声音输出。

### 教学拆解建议

- 本地预览检查拖拽旋转、暂停观察和 motion blur 稳定性。
- 把 `temporalSample()` 做成“快门时间运动模糊”专题示例。
- 在前端查看器里给 sound pass 条目增加音频可播放/不可播放状态提示。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体、纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。

学习说明：

一个程序机械 SDF + 真实时间采样运动模糊 + sound pass 的 shader。它把活塞机构建成可反射的距离场，在 `temporalSample()` 中按快门时间多次渲染同一像素，从而得到可从不同视角观察的 3D motion blur，同时用 Sound pass 生成同步机械噪声。

学习要点：
- 真实运动模糊可以用“多次重渲染同一像素的不同时间点”实现，适合强调几何在快门期间的位置变化。
- 机械结构适合用 SDF smooth union / subtraction / intersection 组合，能快速得到圆角、关节和杆件。
- 视觉动画与声音可以共用一个时间函数，如这里的 getCamAngle()，保证节奏一致。
- 把 MSAA offsets 合并进 temporal sampling，可以在已有多时间采样成本上顺带抗锯齿。

练习方向：
- 第一阶段搭一个单活塞单元。用 SDF/CSG 做凸轮、外壳、立柱、连杆、关节、杆座、活塞头和切割孔洞，并让关键部件都由同一个 `getCamAngle(time)` 驱动。先输出材质 id 和局部坐标，确认机械关系不是靠贴图假装。
- 第二阶段只渲染单时间点。关闭 motion blur 和 sound，检查包围盒裁剪、raymarch 命中、四面体法线、AO、反射次数和 cubemap 背景。这个阶段要把机械 SDF 本身做稳，否则多时间采样只会平均错误。
- 第三阶段实现 `temporalSample()`。在 `iTimeDelta` 快门区间内采 8、16 个时间点，每个时间点完整重算 `sceneColor`，和屏幕空间拖影/上一帧混合做对照。重点理解真实 motion blur 来自快门期间几何状态变化，而不是事后抹颜色。
- 第四阶段合并 AA 与时间抖动。把 MSAA offsets、blue-noise、golden-ratio time jitter 放进同一采样循环，观察边缘抗锯齿、运动模糊颗粒、采样噪声和成本。记录主渲染复杂度如何几乎按采样数倍增。
- 第五阶段加入交互和 Sound pass。鼠标旋转视角时检查 blur 方向是否仍可信；Sound pass 使用同一相位函数生成机械冲击、摩擦或低频噪声，导出几秒音频对齐视觉活塞撞击。
- 第六阶段总结适用范围。真实时间采样运动模糊适合少量高价值、高速机械对象，不适合直接套到所有复杂场景。文档中应把它和 TAA、屏幕拖影、velocity buffer motion blur 分开讲。

### 学习拆解与前端展示补充

- 增加 piston-SDF assembly viewer。按凸轮、外壳、立柱、关节、连杆、杆座、活塞头、切割孔洞和 z 方向重复单元显示 `partDistance/sceneDistance`。
- 做 shutter-time sampling panel。展示 `iTimeDelta` 快门区间、16 个 temporal samples、blue-noise/golden-ratio jitter、MSAA offset 和每个时间点的 `sceneColor`。
- 建 motion-blur comparison。并排显示无模糊、屏幕空间拖影、上一帧混合、8 样本真实几何重算、16 样本真实几何重算的差异和成本。
- 做 visual-sound sync debugger。显示 `getCamAngle()`、机械相位、活塞位置、sound pass 冲击/噪声包络和鼠标旋转视角下的模糊方向。
- 前端展示建议：提供 mechanical part toggles、time-sample strip、motion-blur mode comparison、sample-count cost meter、reflection/cubemap controls、sound waveform monitor、resource dependency badges 和“快门时间多次重渲染 motion blur 非屏幕后处理拖影”提示。

### 二次复查记录

这篇的教学价值在于它没有把运动模糊当成屏幕后期，而是把快门时间内的几何状态真实重算。`partDistance` 用 SDF/CSG 搭出一个活塞单元：凸轮、外壳、立柱、关节、连杆、杆座、活塞头和切割孔洞都围绕 `getCamAngle(initialAngle, worldTime)` 改变；`sceneDistance` 再沿 z 重复这个单元，并用邻近盒体和容器限制空间。机械运动首先是距离场本身随时间变化。

`sceneColor` 负责单个时间点的渲染：相机可由鼠标旋转，射线先过包围盒，命中后取 tetrahedral 法线和 AO，最多做 2 次反射，背景来自 cubemap。它不是完整 PBR，但金属感来自反射 bounce、环境图和遮蔽共同作用。对机械 SDF 学习者来说，值得关注 smooth union/intersection/subtraction 如何让关节、杆件和圆角连接更自然。

`temporalSample` 是核心小课题：它取 `iTimeDelta` 作为 shutterTime，将同一像素在快门区间内采 16 次，每次使用 blue noise + golden ratio jitter 改变采样时间，并顺带使用 16 个 MSAA offset。最终颜色是 16 次完整 `sceneColor` 的平均。它展示了真实时间采样运动模糊的成本和收益：画面可信，但相当于把主渲染乘以 16，适合少量高价值机械/高速对象，不适合随便套到所有复杂场景。

### 质量审计记录

- 分类确认：保持在 `geometry.sdf-primitives-composition` 下可用，但教学书里应突出“机械 SDF + 快门时间运动模糊 + Sound pass”。它不是单纯活塞建模案例。
- 技术可信度：现有分析准确识别 `partDistance` 机械构造、`sceneColor` 反射着色、`temporalSample` 多时间采样和 Sound pass。需要明确运动模糊来自重复渲染不同时间点，而不是后处理 smear。
- 学习价值：适合作为高级运动模糊章节样例。读者可以理解真实 temporal blur 的成本模型：主渲染复杂度几乎按采样数倍增，但高速机械运动的可信度也明显提升。
- 对照关系：可和屏幕空间拖影、TAA 抖动、普通 SDF 机械模型对照。它补充的是“同一像素在快门区间重算几何状态”这条更物理的实现路径。
