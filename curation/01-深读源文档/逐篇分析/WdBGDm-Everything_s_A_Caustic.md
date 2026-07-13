# Everything's A Caustic

```yaml
id: WdBGDm
name: Everything's A Caustic
author: wyatt
source_url: https://www.shadertoy.com/view/WdBGDm
local_folder: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic
thumbnail: assets/love-top-1000/000137-WdBGDm-Everything_s_A_Caustic/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_simulation
```

## 简介

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

## 视觉理解

Everything's A Caustic 是一个水面焦散/折射光纹效果：画面像从水下看见漂浮剪影，周围是随流体坡度变化的亮色网状 caustics。缩略图中的主体不是海面几何，而是由模拟场驱动的折射亮纹和中心暗影。

原始标签包括：physics, caustic。

原始描述线索：As I gaze upon the splendor around me, I realize that I can only see the songs of electrons as they dance in imperfect harmony.

这篇同时包含 Sound pass。视觉和声音都完全程序生成，音频不是外部 musicstream，而是 shader 内用随机音符与调制振荡器生成的合成音乐。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为四个 feedback buffer + Image + Sound，复杂度为 high。Buffer A/B 维护流体与折射坡度，Buffer C 把坡度转换成多波长焦散强度，Buffer D 记录鼠标拖动，Image 做中心辐射式合成，Sound 生成随机和弦/旋律。

主要技术归类为：fluid feedback、caustic approximation、slope-to-normal refraction、multi-buffer simulation、mouse force injection、temporal accumulation、radial blur composition、procedural sound synthesis。

- GLSL 行数：194
- GLSL 字节数：5383
- 主要函数名：`A`, `B`, `C`, `I`, `S`, `T`, `X`, `dI`, `hash31`, `ln`, `mainImage`, `mainSound`

- bufferReads: 0
- textureSamples: 12
- loops: 6
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>3:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Sound | sound | `sound.glsl` | - | - |

核心链路：

- Buffer A 是流体状态更新。`T(U)=A(B(U).xy)` 通过 Buffer B 里的回溯坐标采样上一帧状态，然后用上下左右邻域更新速度、压力/高度和旋度类分量。
- Buffer D 保存鼠标当前位置和上一位置；Buffer A 用线段距离 `ln(U, mo.xy, mo.zw)` 在鼠标拖动路径附近注入速度扰动。
- Buffer B 从 Buffer A 的速度场做两步反向追踪，输出 `C.xy=U` 作为下一帧回溯坐标，同时把 `A.z` 的梯度写入 `C.zw`，供焦散法线使用。
- Buffer C 把 `B(U).zw` 解释成折射法线坡度，对多个 `mu` 值计算从水面到观察点/光源的线段距离衰减，形成 RGB 分离的 caustic intensity；大分辨率下还会和上一帧 C 混合做积累。
- Image 以鼠标或屏幕中心为中心，对 Buffer C 做 9 次沿径向偏移采样，叠加出“从中心向外散开的水下亮纹”。
- Sound 里 `X` 是带包络的调制振荡器，`hash31` 决定每秒根音、细分节奏和音符，`mainSound` 循环 15 个声部生成双声道合成音。

### 教学拆解建议

- 本地 viewer 可给这篇标注“sound + simulation”，并在详情中展示 Sound pass 入口。
- 适合和水面 caustics、fluid solver、audio shader 三类专题交叉索引。
- 如果后续录制样本，应同时输出几秒视频和音频波形，静态图不足以表达反馈演化。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：水体与海面、多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、反射、折射、Fresnel 与玻璃/水/晶体。难度 5，定位：参考样本。

学习说明：

Everything's A Caustic 是一个“流体场驱动焦散”的多 pass shader。它没有真实追踪光线穿过水面，而是把流体梯度当作折射法线，用局部线段距离和多波长加权近似 caustic，然后通过反馈和径向合成增强水下观感。Sound pass 让它成为完整的 audiovis 样本。

学习要点：
- 用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。
- 焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。
- 多个折射率参数分别映射到 RGB，可以低成本产生色散感。
- 鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。

练习方向：
- 第一阶段做鼠标轨迹 buffer。Buffer D 保存当前和上一帧鼠标位置，Buffer A 用点到线段距离向速度/高度场注入连续扰动。快速拖动时检查扰动是连续笔触，而不是当前点脉冲。
- 第二阶段拆 Buffer A 状态。分别显示速度、压力/高度、旋度类量、阻尼后状态和自然演化，明确它是视觉流体近似，不是完整 Navier-Stokes。先让状态场可读，再进入焦散。
- 第三阶段拆 Buffer B 的回溯和坡度。把 `B(U).xy` 作为 advected coordinate 输出，把 `B(U).zw` 作为折射法线坡度输出，比较无回溯、一步回溯、两步回溯的稳定性和拖尾。
- 第四阶段构造焦散近似。Buffer C 使用多组 `mu` 代表不同折射率/波长，逐项显示单波长强度、高斯加权 RGB、上一帧积累和最终 caustic。说明它是坡度折射的工程近似，不是真实 photon tracing。
- 第五阶段做 Image 径向合成。沿鼠标或中心做多次径向采样，平方和指数衰减叠加水下亮纹。分层输出 raw caustic、radial composite、color grade 和 final，避免把 Image 后期误认为模拟本体。
- 第六阶段补 audiovis 边界。写一个最小 Sound pass 或导出声音波形，说明声音是并列 pass 生成的程序音乐，不是外部音频驱动画面。文档中保留 pass 状态图和“非物理焦散近似”的边界。
- 增加多 pass 状态图。Buffer D 鼠标轨迹、A 流体状态、B 回溯坐标/坡度、C caustic、Image 径向合成、Sound 程序音乐的读写关系一图展示。
- 做坡度到焦散链路。A.z 高度、B.zw 坡度、单 `mu` 折射法线、RGB 多波长强度、C feedback accumulation 五栏并排。
- 建鼠标力注入诊断。当前/上一帧鼠标、线段距离、注入力方向、注入强度和对 A 状态的差分输出，解释连续拖动为什么比点脉冲稳定。
- 做 Sound stem 面板。随机根音、15 个声部、包络、左右声道波形/频谱和视觉时间轴并列，强调它是并行程序音轨。
- 前端展示建议：提供 pass graph、slope-to-caustic debugger、mouse-force inspector、radial-composite layer peel、sound stem preview 和“非 photon tracing”提示。

## 其他信息

### 可复用技巧

- 用一个 buffer 存 advected coordinate，另一个 buffer 存物理状态，可以把半拉格朗日回溯和状态更新拆开。
- 焦散可以不做真实 photon tracing，先从水面坡度估计折射方向，再用局部距离衰减近似高亮线。
- 多个折射率参数分别映射到 RGB，可以低成本产生色散感。
- 鼠标拖动路径可通过线段距离注入力，比只在当前鼠标点注入更连续。
- Sound pass 可作为“纯时间函数生成音乐”的参考，不依赖外部音频资源。

### 局限

- 焦散是视觉近似，不是能量守恒的物理 caustics。
- 依赖多 pass feedback；本地预览器必须正确处理 Buffer A/B/C/D 的上一帧读取。
- Sound pass 需要 WebAudio/离线音频支持；静态截图只能验证视觉，不能验证合成音乐。
- 参数命名极短，教学时应按 pass 状态图解释，而不是直接让人读变量名。
- no external media dependency detected

### 二次复查记录

这篇是“多 buffer 反馈如何服务一个光学效果”的好案例。Buffer A 不是完整物理流体，但维护了速度、压力/高度和旋度类状态；`T(U)=A(B(U).xy)` 通过 Buffer B 的回溯坐标读取上一帧状态，相当于把 advection 和状态更新拆开。Buffer D 记录鼠标当前/上一位置，Buffer A 用点到鼠标线段的距离连续注入速度，避免只在单点打脉冲。

Buffer B 的职责很清楚：用 A 的速度场做两步反向追踪，把回溯后的坐标写进 `C.xy`，同时用 A.z 的上下左右差分写出坡度 `C.zw`。这些坡度到了 Buffer C 被解释为折射法线：`normalize(vec3(B(U).zw, mu))`，对多个 `mu` 值计算光线反射方向和观察线段距离衰减，再用不同 `mu` 的高斯权重映射到 RGB。它没有真实 photon tracing，但把“水面坡度集中光线”转成了局部距离高亮。

Image pass 又做了一层视觉合成：以鼠标或屏幕中心为中心，沿径向取 9 次 Buffer C，平方后指数衰减叠加，制造从中心散开的水下亮纹。Sound pass 则用 15 个随机声部合成音乐，使它成为完整 audiovis simulation。手册中应把它放在“流体反馈 -> 坡度法线 -> 焦散近似 -> 径向合成”的链路里，明确它是工程近似，不是物理正确焦散。

### 质量审计记录

审计结论：这是多 buffer 流体反馈、坡度折射焦散和程序 Sound pass 组合的 audiovis simulation 案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / caustic feedback 节点，并与 systems.audio-interaction 交叉引用。

教学拆解应按链路讲：Buffer A 保存速度/高度/旋度类状态并注入鼠标拖动力；Buffer B 根据速度生成回溯坐标和高度坡度；Buffer C 把坡度解释成折射法线，用多组 `mu` 参数近似不同波长的 caustic 强度；Image 沿径向采样 Buffer C 做水下亮纹合成；Sound pass 用随机声部和调制振荡器生成音乐。这样能说明声音、模拟和视觉是并列 pass，而不是外部音频驱动画面。

质量边界：焦散不是物理 photon tracing，也不保证能量守恒；效果依赖 feedback 顺序、精度和 WebAudio 支持。手册中应配 pass 状态图，并把它标为工程近似焦散与程序音乐案例。
