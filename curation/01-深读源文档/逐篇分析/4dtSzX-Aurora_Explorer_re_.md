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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间与帧间隔：标量，单位=秒
    帧号：标量，当前帧编号
    鼠标状态：四维输入，像素位置及按压起点
    键盘纹理：采样器，Buffer A 的 iChannel1，10 个键位
    相机状态纹理：采样器，Buffer A 自反馈时读上一帧，Image 时读当前帧 Buffer A
    地面纹理1与2：2D采样器，Image 的 iChannel1/iChannel2，repeat；本地目录未包含 shader.json 引用的外部图片

输出
    Buffer A 状态表：RGBA 纹理，第0行槽0..3有效，其余首行纹素沿用上一帧
    最终颜色：RGBA，显示空间

核心数据
    相机状态：跨帧状态，槽0=世界速度、槽1=世界位置、槽2=俯仰/偏航、槽3=鼠标旋转基准
    相机位置：三维位置，世界空间，Image 从当前帧槽1读取
    观察射线：单位方向，世界空间
    实体记录：瞬时记录，世界空间命中点、单位法线、非负深度、体积参数、材质编号
    体积颜色：线性 RGB，沿主射线固定次数加法累计，不维护透射率

Pass/模块依赖
    Buffer A 当前帧：读取 Buffer A 上一帧与键盘/鼠标，写当前帧四槽相机状态
    Image 当前帧：读取当前帧 Buffer A、两张外部地面纹理，输出最终颜色
    跨槽更新并行发生：位置槽读取上一帧速度，旋转槽读取上一帧鼠标基准，因此依赖延迟一帧

顶层流程
    Buffer A：f更新四槽探索相机状态(当前像素, 上一帧状态, 键盘纹理, 鼠标状态, 帧间隔, 帧号)
    Image：
        相机位置 = 当前帧状态槽1；相机旋转 = 当前帧状态槽2；同时读取但不使用速度槽
        屏幕坐标 = f转换非标准中心坐标(当前像素, 屏幕尺寸)
        观察射线 = f按俯仰偏航旋转观察方向(屏幕坐标, 相机旋转)
        更新移动光球和分形参数
        实体记录 = f解析选择最近球体光球或地面(相机位置, 观察射线)
        体积颜色 = f固定采样探索极光(相机位置, 观察射线, 0, min(20, 实体记录.深度))
        按实体记录.材质叠加反射球、地面、光球或分形天空颜色
        最终颜色 = f应用径向压暗与位置相关幂校正(体积颜色与表面颜色)

函数 f更新四槽探索相机状态(
    当前像素: 二维位置<像素空间>,
    上一帧状态: 采样器<Buffer A上一帧RGBA>,
    键盘纹理: 采样器<键位按下值>,
    鼠标状态: 四维输入,
    帧间隔: 标量<秒>,
    帧号: 当前帧编号
) -> 当前帧RGBA状态槽或丢弃:
    如果当前像素不在第0行：丢弃
    先读取同槽上一帧值
    [1] 如果帧号为0：槽0初始化速度、槽1初始化位置、槽2初始化旋转、槽3初始化鼠标基准
    旋转槽在鼠标按下时由本帧鼠标与上一帧基准更新；鼠标槽在释放时保存上一帧旋转
    [2] 速度槽读取10个键位形成局部加速度，按上一帧偏航转到世界空间，积分后限速4并施加每秒8的摩擦
    位置槽读取上一帧速度积分位置，并把 y 限制为不低于 -10.99
    写回当前槽；首行槽4以后保持其上一帧值

函数 f固定采样探索极光(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>,
    起止距离: 二维非负射线参数
) -> 线性RGB:
    行进距离 = 起点；基础间隔 = (终点 - 起点) / 128；上一场值 = 0；累计颜色 = 0
    [3] 固定循环128次：
        行进距离 += (0.6 + 0.01 * 行进距离^2) * 基础间隔 * exp(-上一场值^2)
        上一场值 = f查询三轮反演折叠分形场((射线起点 + 行进距离 * 射线方向) * size)
        累计颜色 += 上一场值^2 * normalize(abs(采样点.zyx))
    返回 0.007 * 累计颜色；没有透射率、alpha、越界或提前收敛

函数 f解析选择最近球体光球或地面(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>
) -> 实体记录:
    分别计算反射球、光球的解析球交与地面解析平面交
    [4] 选择最近正向深度并返回命中点、法线、深度、体积参数和材质编号
    球交在确认判别式前执行 sqrt；负判别式会产生 NaN，候选筛选依赖后续比较语义
    如果都未命中：返回深度100和由方向分形场生成的天空记录
```

### 逻辑梳理

一句话心智模型：Buffer A 用四个纹素逐帧推进可交互相机，Image 再用该相机先截取实体前方的固定次数极光加法采样，最后叠加解析球体与地面材质。

1. **把反馈纹理当相机寄存器。** Buffer A 从上一帧自身、键盘和鼠标得到输入，只在第0行槽0..3保存速度、位置、旋转和鼠标基准；首帧写固定初值。该阶段产出当前帧状态表给 Image，槽4以后只是复制上一帧；它不是全屏图像历史。
2. **按上一帧状态推进控制器。** 速度槽读取10个键位，按偏航旋转加速度，执行限速与摩擦；位置槽再用上一帧速度积分，旋转槽也读取上一帧鼠标基准。产出的世界位置与角度供本帧 Image 建相机，一帧延迟是并行纹素更新协议的一部分。
3. **建立当前帧探索射线。** Image 从当前 Buffer A 读取位置、旋转和速度，实际只消费位置与旋转；它们把像素方向变成世界空间单位射线。该射线交给解析实体和体积模块，两张 repeat 地面纹理仅在地面命中时使用，本地资产目录没有这些外部图片，离线宿主必须另行提供。
4. **先用解析实体限制可见区间。** 世界射线分别测试反射球、光球和地面，最近记录产出材质编号与深度，深度把主视线极光区间截到 `min(20, 实体深度)`。球体判别式未经检查就开方，负值会生成 NaN，候选有效性依赖后续比较行为。
5. **固定采样极光介质。** 截断区间被分成基础 128 份，但实际步进还随距离平方增大、随上一场值减小；每个样本的场函数固定做3轮反演与折叠。累计值直接加到 RGB，没有吸收、透射率、alpha 或越界早停，因此这是艺术化固定次数加法采样，不是带消光的物理体积积分。
6. **按材质补表面与天空。** 极光颜色之后，球体添加局部分形亮度；地面采两张纹理、扰动反射并再次解析查询；光球直接置白；未命中则加入方向分形天空。该阶段产出线性场景色，地面二次查询只处理解析实体，不会递归采样体积。
7. **完成显示并保留死状态事实。** 场景色经钳制、径向压暗和位置相关幂校正输出；Image 读取的速度 `camVel` 后续未使用，鼠标槽也不被 Image 读取。它们仍是 Buffer A 控制闭环的状态，不能误写成直接影响当前像素着色。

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
