# [SH16B] Mach 1

```yaml
id: MttGz4
name: [SH16B] Mach 1
author: P_Malin
source_url: https://www.shadertoy.com/view/MttGz4
local_folder: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1
thumbnail: assets/love-top-1000/000114-MttGz4-_SH16B_Mach_1/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mach1_shortfilm_sound
```

## 简介

一个超音速车音画短片 shader。它用 cubemap、四个 buffer、image 后期和 Sound pass 组织 Thrust SSC 风格车辆、沙漠跑道、镜头时间轴、尾尘、景深、运动模糊、bloom 和程序合成音，展示 shader 内完成短片级音画工程的做法。

## 视觉理解

缩略图是一辆黑色 Thrust SSC 风格超音速车在沙漠跑道上高速掠过，背景有强烈运动模糊、日光雾化和低角度镜头。它不是水体、海面或建筑室内场景，而是 Shader Showdown 风格的高速车辆短片：车辆、沙漠、尾尘、镜头剪辑、景深、bloom 和程序音频共同构成完整音画系统。

前 8 秒还有蓝图/技术图纸式过场，之后进入沙漠高速段。视觉主题应理解为“超音速车演示短片”和“大型多 pass 场景工程”，而不是单一材质或单一后处理。

## 代码理解与教学拆解

### 当前代码阅读

这是一个 cubemap + 四个 buffer + image + sound 的大型 shader 工程，GLSL 总量约 4k 行。Cube A 先生成环境贴图；Buffer B 是主场景，`Scene_GetDistance`、`Scene_Trace`、`Scene_GetSurfaceInfo` 和 `Scene_GetColorAndDepth` 负责车辆、沙漠、天空、反射和尾尘；Buffer C 根据当前/上一帧相机状态做 reprojection、motion blur 和 CoC 景深；Buffer D 做低分辨率 bloom 并带历史衰减；Image pass 合成主画面、bloom、蓝图过场、tone map、暗角和轻微 RGB 偏移。

`GetSceneState` 是全片核心调度器。它用 `Sequence_Next` 把时间切成多个镜头段，`CarInt_Update`、`CarInt_GetDisplacement` 和 `CarInt_GetVelocity` 维护车辆位置与速度，再同步设置 `fThruster`、`fDustTrail`、相机位置、FOV、光圈和抖动。也就是说，车辆运动、镜头剪辑、尾尘和声音不是彼此独立的特效，而是由同一份时间轴状态驱动。

Sound pass 是程序音频。`GetMixerValues` 根据摄像机、声源和耳朵位置计算距离衰减、左右声道 pan 和每耳 Doppler offset；`GetSource0Sample` 用车速调制发动机噪声与锯齿波，`GetSource1Sample` 用推进器强度调制喷射噪声，`FBoom(time - 61.85)` 生成音爆。metadata 里有 music 输入槽，但当前 GLSL 没有把它作为视觉 FFT 驱动；实际要学习的是 Sound pass 合成与音画同步。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>3:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>0:buffer /media/previz/buffer00.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>3:cubemap /media/a//media/previz/cubemap00.png<br>0:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg<br>2:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer01.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 2:music /media/a/894a09f482fb9b2822c093630fc37f0ce6cfec02b652e4e341323e4b6e4a4543.mp3<br>0:buffer /media/previz/buffer02.png<br>1:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Sound | sound | `sound.glsl` | - | 0:XsfGRr |
| Cube A | cubemap | `cubemap.glsl` | 2:texture /media/a/cd4c518bc6ef165c39d4405b347b51ba40f8d7a065ab0e8d2e4f422cbc1e8a43.jpg<br>1:texture /media/a/fb918796edc3d2221218db0811e240e72e340350008338b0c07a52bd353666a6.jpg<br>3:texture /media/a/3871e838723dd6b166e490664eead8ec60aedd6b8d95bc8e2fe3f882f0fd90f0.jpg | 0:4dX3Rr |

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

一个超音速车音画短片 shader。它用 cubemap、四个 buffer、image 后期和 Sound pass 组织 Thrust SSC 风格车辆、沙漠跑道、镜头时间轴、尾尘、景深、运动模糊、bloom 和程序合成音，展示 shader 内完成短片级音画工程的做法。

学习要点：
- 用一份 SceneState 同步车辆动力、相机剪辑、尾尘强度和音频参数，能避免音画各自漂移。
- 把相机状态写进 buffer 的前几个像素，可让后续 pass 做 reprojection、motion blur 和景深。
- 高速感不只靠模型移动，还要叠加低 FOV 长焦、相机抖动、深度景深、尾尘和径向/时间模糊。
- Sound pass 可以直接复用视觉里的时间轴和物理量，生成与画面一致的发动机声、喷射声和音爆。

练习方向：
- 先画完整 pass 数据流：Cube A、Buffer B/C/D、Image、Sound 各自产生和消费哪些状态，标出相机历史、场景颜色、深度、bloom 和音频参数的路径。学习时不要从某个材质函数跳进去，先把它当成一条小型渲染管线。
- 从 `GetSceneState` 开始追踪时间轴，标出车辆位置、速度、喷射器、尘尾、相机、FOV、光圈、抖动和 cue 如何同步；做一张关键时间点表。这个表要写清每个镜头的主视觉目标，例如起跑、提速、追车、音爆、远景尘尾。
- 单独复刻车辆和沙漠跑道白模。先用简单 box/cylinder/轮廓 SDF 代替细节模型，输出材质 ID、法线和深度，确认机械主体、地面和天空的空间关系成立。大型短片 shader 的第一步是稳定场景组织，不是一次性追求最终后期。
- 把相机状态写入/读取 buffer 前几个像素的逻辑单独复刻，用它驱动 reprojection、motion blur 和 CoC 景深；分别输出 velocity、CoC、历史采样位置和 rejection mask。这里是多 pass 工程价值最高的部分，后处理依赖上一帧状态而不是纯当前帧颜色。
- 拆尾尘和高速感。分别输出尘尾密度、地面扬尘、径向模糊、时间模糊、长焦压缩和相机抖动，再做“关闭尾尘/关闭长焦/关闭后期”的对照。高速感来自多个线索叠加，模型位移只是其中之一。
- 拆 Sound pass：用车辆速度、喷射强度、摄像机/声源距离和 Doppler offset 做发动机、喷气、音爆和左右声道衰减；导出 10 秒 WAV 做听感验证。重点看 Sound pass 如何复用视觉时间轴，而不是额外塞一段背景音乐。
- 做质量档位实验。降低尾尘步数、关闭 bokeh、降低 motion blur 采样、简化 bloom 和去掉 Sound pass，记录画面损失与性能收益。这个练习能把大型 demo shader 转成可运行工程时的取舍讲清楚。
- 教学中把它归为大型 shader 短片工程 capstone，不按单一水体/流体/机械模型学习；metadata music 输入不等于音乐可视化。最终笔记应围绕时间轴、状态像素、多 pass 后期和 Sound pass 同步，而不是只摘某个局部函数。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 shader 内短片工程 capstone，学习入口应是时间轴、SceneState、多 pass 后期和 Sound pass，而不是单个车辆材质。
- 前端数据流建议：用一张管线图串起 Cube A、Buffer B 主渲染、Buffer C reprojection/motion blur/CoC、Buffer D bloom、Image 合成和 Sound pass。
- 关键运行展示：前 8 秒蓝图、沙漠高速段、音爆节点、尾尘段和远景镜头应做时间轴切片，让用户按镜头理解状态驱动。
- 音频边界：metadata 有 music 输入槽，但视觉不是 FFT 音乐可视化；声音来自 Sound pass 程序合成，并复用车辆速度/喷射器/相机距离。
- 前端展示建议：做成“Mach 1 短片工程页”，提供镜头时间表、状态像素查看、后期开关、Sound 波形和质量档位对照。

## 其他信息

### 可复用技巧

- 用一份 `SceneState` 同步车辆动力、相机剪辑、尾尘强度和音频参数，能避免音画各自漂移。
- 把相机状态写进 buffer 的前几个像素，可让后续 pass 做 reprojection、motion blur 和景深。
- 高速感不只靠模型移动，还要叠加低 FOV 长焦、相机抖动、深度景深、尾尘和径向/时间模糊。
- Sound pass 可以直接复用视觉里的时间轴和物理量，生成与画面一致的发动机声、喷射声和音爆。
- 蓝图过场、主渲染、bloom 和最终调色分 pass 组织，适合大型 shader 短片维护。

### 局限

- 工程体量很大，适合作为 capstone 读法，不适合初学者逐行照抄。
- 视觉预览即使可跑，也只能验证图像部分；Sound pass 需要单独导出或监听才能完整评估。
- metadata 中存在 music 输入槽，但当前代码没有把它作为视觉 FFT 采样，不能按音乐可视化案例来学。
- 车辆形体和物理是 demo 级可信近似，不是工程 CAD 或真实空气动力模拟。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是 Shader Showdown / demoscene 级完整工程，不是普通水体或单一场景。它包含 Cube A 环境渲染、Buffer A/B 场景渲染、Buffer C 景深/运动模糊、Buffer D bloom、Image 后处理和 Sound pass。
- 关键实现：`GetSceneState` 和 `CarInt_Update` 维护 Thrust SSC 的分段时间轴、车辆位移、速度、喷射器、尘尾和镜头；Buffer B 用 `Scene_Trace`、`Scene_GetSurfaceInfo`、`Scene_GetSurfaceLighting` 渲染沙漠、车辆、喷气、烟尘和反射，`FX_Apply`/`FX_ColDensity` 叠加速度尘雾。Buffer C 用前后相机状态做 reprojection、motion blur 和 CoC 景深，Buffer D 做低分辨率 bloom。
- 声音系统：Sound pass 不是简单背景音乐，而是程序化引擎声。`GetMixerValues` 根据摄像机和声源位置计算左右声道距离衰减与 Doppler offset；`GetSource0Sample` 用车辆速度调制噪声/锯齿发动机音，`GetSource1Sample` 用喷射器强度调制喷气音，`FBoom` 做音爆。
- 学习价值：适合作为“shader 内完整短片工程”的样本。后续研究多 pass 场景状态、程序镜头、车速物理、景深/运动模糊、bloom、程序音频和音画同步时优先索引。

### 质量审计记录

审计日期：2026-07-08

主分类应进入“材质与物体 / 机械_装置_显示设备”，更具体地说是高速车辆/机械短片；在学习地图中则应归入“大型场景组织”。它不是水体海面、流体模拟或建筑室内。沙漠、天空、尾尘和蓝图界面都是服务 Thrust SSC 高速演示的组成部分。

技术标签保留“多 Pass 管线”“反馈 Buffer”“Sound Pass 合成声音”“Cubemap”“Bloom_Glow”“Blur_Gaussian_Bokeh”“色调映射”“反射_折射_Fresnel”“fBM_多层噪声”“体积渲染/尾尘”。移除流体模拟误判：`fDustTrail` 和 `FX_SmokeDensity` 是尾尘密度效果，没有速度场、压力投影或 advection 求解。music 输入槽未实际采样或驱动画面；音频依赖来自 Sound pass 自身。

教学定位：这是“shader 内短片工程”的高价值 capstone。读法应从时间轴和状态像素开始，再看主场景、后处理、Sound pass，而不是从某一个材质函数切入。
