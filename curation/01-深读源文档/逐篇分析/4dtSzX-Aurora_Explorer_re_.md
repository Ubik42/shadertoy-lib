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

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::反馈状态生命周期

函数 f更新相机状态(像素坐标, 上一帧状态, 键盘, 鼠标):
    如果 像素不在第0行: 丢弃
    读取当前槽的上一帧值
    如果 首帧: [1] 初始化槽0速度、槽1位置、槽2旋转、槽3鼠标基准
    如果 是旋转槽且按住鼠标: 由当前鼠标与上一帧鼠标基准更新俯仰/偏航
    否则如果 是鼠标槽且鼠标释放: 保存上一帧旋转
    否则如果 是速度槽:
        [2] 读取10个键位形成局部加速度，按偏航转到世界空间
        积分加速度，限制速度到4，并按8*dt摩擦减速
    否则如果 是位置槽:
        读取上一帧速度并积分位置，限制最低y=-10.99
    写回当前槽

函数 f体积采样(射线原点, 方向, 起止距离):
    t = 起点; dt = (终点-起点)/128; 密度 = 0
    循环 固定128次:
        [3] t += (0.6 + 0.01*t^2) * dt * exp(-上次场值^2)
        场值 = f三次折叠分形场((原点+t*方向)*size)
        密度 += 场值^2 * normalize(abs(位置.zyx))
    返回 0.007*密度

函数 f渲染探索场景(像素坐标, 当前相机状态, 两张地面纹理):
    构造相机射线并移动光源、clump与size
    [4] 解析求交反射球、光球和地面，选最近材质与深度
    先对相机到最近实体之间执行 f体积采样
    按材质叠加球体分形亮度、地面纹理/反射/遮光、光球或天空
    输出 径向压暗与幂校正后的颜色
```

### 逻辑梳理

1. Buffer A 通道 0 自反馈、通道 1 键盘；Image 通道 0 读取当前 A，通道 1/2 是 repeat 的地面纹理。
2. A 的第 0 行是状态表：槽 0 速度、1 位置、2 旋转、3 鼠标基准；更右侧纹素只是原样保留上一帧值。
3. 各状态纹素并行更新，因此位置读取的是上一帧速度，旋转读取的是上一帧鼠标基准，跨槽依赖天然延迟一帧。
4. Image 用状态构造相机射线；`traceScene` 解析测试球、光球和地面，最近深度限制主视线体积积分区间。
5. `raymarch` 固定执行 128 个样本且没有提前停止；每个样本的 `map` 固定做 3 次反演、折叠与指数密度累积。
6. 命中球体时加局部分形亮度，命中地面时采两张纹理、扰动反射并再次 `traceScene`，命中光球直接置白，未命中则显示方向分形天空。
7. `camVel` 被 Image 读取到全局变量但随后未使用，鼠标槽也不被 Image 消费；它们只服务 Buffer A 的状态推进。

### 关键算法

**1. 四纹素状态表定义飞行控制器。** 本例对应[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)：槽 0-3 的 RGBA 初值在 `iFrame==0` 写入，后续以精确中心附近采样解码。状态表与全屏渲染分离，Image 每片元固定读取位置、速度、旋转各一次，但速度是死读。

**2. 输入、限速与摩擦按帧推进。** 速度槽每帧读取 D/A/右/左、Space/Shift、W/S/上/下共 10 次键盘纹理，局部加速度乘 16 和 `iTimeDelta` 后按偏航旋转；速度上限 4，未超限时线性减去 `8*dt`，低于该阈值则清零。该闭环符合[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，没有分辨率重置。

**3. 体积循环是固定样本数的加法积分。** 每条主射线严格调用 `map` 128 次，每次 `map` 又循环 3 次；没有 alpha、透射率、收敛阈值或越界停止。推进量随 `t^2` 增长、随上一密度 `exp(-c^2)` 缩小，因此最终 `t` 可能超过传入终点，`tminmax` 只决定基础 `dt`。

**4. 解析实体决定体积截断与材质分支。** `traceScene` 分别算两球判别式与平面交点，返回位置、法线、`(depth,volume,material)`。源码在确认判别式前直接 `sqrt`，负判别式会产生 NaN，但后续 `hs>0`/`hl>0` 通常令该候选保持远值；这是依赖比较语义的脆弱写法。

### 难点效果怎样形成

- 极光丝带来自三次反演折叠场的尖锐指数响应，再按位置分量分配 RGB；它是加法发光体，不是物理吸收散射。
- 地面和两个球提供稳定深度参照，主体积在最近实体处截断，避免高饱和场完全抹平空间关系。
- 运动手感来自加速度、限速、摩擦与一帧跨槽延迟共同作用，鼠标则保存释放时旋转作为下一次拖动基准。
- 删除地面分支后彩色体积、球与自由飞行仍存在，但反射和尺度参照显著减弱；把 128 次体积循环减半会近似降低密度与细节，且因最终只乘固定 0.007 不会自动能量补偿。

## 其他信息

### 可复用技巧

- 四个固定纹素可实现带惯性、限速和鼠标旋转的飞行相机。
- 解析实体深度可以作为体积积分的名义上限和尺度参照。
- 分形场与实体材质分支分开，便于独立调试密度和碰撞。

### 局限

- 体积循环无早停且可能推进过名义终点，不是物理 alpha 合成。
- Image 读取未使用的速度，球判别式也在负值保护前执行平方根。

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

### 既有其他信息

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
