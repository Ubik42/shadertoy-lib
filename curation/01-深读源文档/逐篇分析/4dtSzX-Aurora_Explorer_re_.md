# Aurora Explorer [re]

```yaml
id: 4dtSzX
name: Aurora Explorer [re]
author: KylBlz
source_url: https://www.shadertoy.com/view/4dtSzX
local_folder: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_
thumbnail: assets/love-top-1000/000119-4dtSzX-Aurora_Explorer_re_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_interactive_volumetric_fractal_camera
```

## 简介

Aurora Explorer [re] 是一个交互式体积分形探索 shader。Buffer A 保存相机位置、速度、旋转和鼠标状态；Image pass 读取这些状态后，对 `map` / `ROSA` 定义的彩色体积场做 raymarch，并在地面、反射球体和远景中混合高饱和辉光。

## 视觉理解

这是一个交互式体积分形探索 shader，画面主体是地面网格上方的彩虹色体积丝带、发光球体和高饱和辉光反射。学习上应归入“体积分形 raymarch / 相机状态 feedback / 键鼠飞行控制”，不应当按传统星云、行星或 path tracing 案例阅读。

原始标签包括：3d, fractal, raymarch, volumetric, raytrace, controls。

原始描述线索：Must watch for at least 1 minute! Controls: WASD/Arrows, Shift, Space, Mouse!

## 代码理解与教学拆解

### 当前代码阅读

代码结构初判为 self-feedback buffer + image，复杂度为 medium。

主要技术归类为：raymarching: volumetric raymarching；sdf-distance-field: scene collision / ground hit；fractal-iteration: `map` / `ROSA` field；volumetric-rendering: additive aurora/plasma accumulation；temporal-feedback: camera state buffer；interaction: keyboard/mouse flight controls；texture-sampling: ground/detail textures。

- GLSL 行数：336
- GLSL 字节数：11053
- 主要函数名：`ROSA`, `csqr`, `getAcceleration`, `getValue`, `linearAngle`, `mainImage`, `map`, `raymarch`, `rotateXY`, `traceScene`, `vRotateY`

- bufferReads: 0
- textureSamples: 12
- loops: 2
- noiseMentions: 1
- raymarchMentions: 2
- sdfMentions: 5
- lightingMentions: 10
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/0c7bf5fe9462d5bffbd11126e82908e39be3ce56220d900f633d58fb432e56f5.png<br>1:texture /media/a/85a6d68622b36995ccb98a89bbb119edf167c914660e4450d313de049320005c.png<br>0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 1:keyboard /presets/tex00.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：进阶样本。

学习说明：

Aurora Explorer [re] 是一个交互式体积分形探索 shader。Buffer A 保存相机位置、速度、旋转和鼠标状态；Image pass 读取这些状态后，对 `map` / `ROSA` 定义的彩色体积场做 raymarch，并在地面、反射球体和远景中混合高饱和辉光。

学习要点：
- Buffer A 用固定 texel 保存相机位置、速度、旋转和鼠标状态。
- 键盘输入先转成加速度，再通过最大速度和摩擦得到稳定飞行控制。
- Image pass 读取状态后执行体积分形 raymarch，而不是只播放静态图案。
- 地面、反射球体和高饱和辉光共同提供探索空间的尺度参照。

练习方向：
- 用 feedback buffer 的固定像素保存 position、velocity、rotation 和 mouse 状态，先做状态调试视图；每个 texel 对应一个状态槽，避免把控制器误读成全屏模拟。
- 把 WASD、方向键、Space、Shift 和鼠标输入转换成加速度，再经过最大速度和摩擦得到稳定飞行控制器；分别测试无摩擦、速度过高和旋转过快时的失控情况。
- 在 Image pass 读取相机状态后执行体积分形 raymarch，输出相机位置、ray direction、步数和累积密度，确认 Buffer A 是相机状态机而不是流体/粒子 feedback。
- 在体积 raymarch 里加入地面、反射球体、灯光或碰撞参照物，并单独显示它们的命中深度；高饱和极光/等离子体需要实体参照才能建立尺度。
- 录制一段至少包含键鼠移动后的教学预览，对比默认静帧、自动飞行和人工探索三种状态，说明探索器类 shader 的学习样本不能只靠缩略图判断。
- 做碰撞/地面测试。让相机靠近地面和反射球体，观察控制器是否穿透、反射颜色是否稳定、体积辉光是否还能提供空间深度。探索器需要交互边界，不只是漂亮图案。
- 做状态重置与持久化测试。清空 Buffer A、切换分辨率、暂停/恢复后检查 position/velocity 是否合理。相机状态 feedback 的风险在初始化和历史残留。
- 教学分类写成“shader 内相机状态机 + 体积分形探索器”，并和 path tracing、流体模拟区分；原始 `raytrace` 标签只表示求交/反射，不代表随机多 bounce 渲染。
- 增加 camera-state buffer inspector。显示 Buffer A 固定 texel 中的 position、velocity、rotation、mouse、初始化标记和上一帧状态，明确它是相机控制器。
- 做输入到运动的链路面板。展示 WASD/方向键/Space/Shift、鼠标增量、加速度、摩擦、最大速度、旋转角和最终 camera ray 的变化。
- 建体积 raymarch 调试视图。输出步数、累积密度、`ROSA/map` 场值、颜色贡献、早停条件、地面/球体命中和反射再次采样体积的路径。
- 做预览质量分级。提供默认静帧、自动巡航、键鼠录制回放、状态重置、1 分钟长预览和交互能力缺失提示，避免用缩略图误判探索器类作品。
- 前端展示建议：提供 buffer-state viewer、input-motion timeline、volumetric accumulation graph、scene-reference toggles、recorded-flight playback、reset-state button 和“相机 feedback 探索器非流体/path tracing”提示。

## 其他信息

### 可复用技巧

- 用上一帧 buffer 保存相机位置、速度、旋转和鼠标状态，搭出 shader 内飞行控制器。
- 用固定 texel 作为状态槽位，比把相机状态散落在全屏像素里更容易调试。
- 用体积 raymarch 叠加彩色密度场，再用地面与反射球体提供尺度参照。
- 将键盘加速度、最大速度和摩擦分开，可以让 shader 内自由飞行更稳定。
- 高饱和抽象体积需要实体参照物，否则画面容易失去空间尺度。

### 局限

- 默认静帧不能代表完整效果，作者也提示至少观察约 1 分钟；教学预览应录制键鼠移动后的体积场变化。
- Buffer A 是相机状态机，不是流体、粒子或物理反馈；不要把 self-feedback 结构误读成模拟系统。
- `raytrace` 原始标签更接近碰撞/反射求交描述，不代表随机路径追踪或多 bounce path tracer。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是一个交互式体积/分形探索器。Buffer A 用 self-feedback 保存相机状态，Image pass 读取这些状态后执行体积 raymarch。
- 关键实现：Buffer A 把速度、位置、旋转和鼠标状态分别写进固定 texel，`getAcceleration()` 从 keyboard 通道读取 W/S/A/D、方向键、Space、Shift，并用 MAX_ACCELERATION、MAX_VELOCITY、FRICTION 做惯性移动；Image pass 再用 `raymarch`、`traceScene`、`ROSA`、`map` 等函数渲染反射球体、地面、灯光和极光/等离子体式分形体积。
- 交互与预览：视觉成立依赖 keyboard、mouse 和较长运行时间，描述里也提示需要观察约 1 分钟；因此它在本地查看器里应归入交互能力与预览能力双重复查，而不是普通静态图案。
- 学习价值：适合作为“shader 内相机状态机”的案例。后续要做可飞行的分形空间、极光探索、键鼠漫游 shader，可以复用它的状态 texel 设计和体积步进结构。

### 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“体积分形 raymarch / 相机状态 feedback / 键鼠飞行控制 / 高饱和辉光抽象”。不归入 path tracing；原始 `raytrace` 标签更接近反射/碰撞求交描述，不是随机路径采样或多 bounce path tracer。
- 源码证据：Buffer A 的固定 texel 保存 loc、vel、rot、mouse 状态；`getAcceleration()` 从 W/A/S/D、方向键、Space、Shift 读取输入，再用 `MAX_ACCELERATION`、`MAX_VELOCITY`、`FRICTION` 控制惯性移动。Image pass 读取这些状态进入 `raymarch` 和 `traceScene`。
- 体积重点：`map` 和 `ROSA` 定义高饱和体积/分形场，`raymarch` 沿视线累积颜色；`traceScene` 提供地面、球体等碰撞参照，反射方向会再次采样体积颜色。
- 运行要求：默认静帧只能说明画面风格；教学截图应至少覆盖 1 分钟运行或键鼠移动后的状态。要讲清楚“Buffer A 是相机控制器”，而不是把它误读为流体/粒子模拟。
