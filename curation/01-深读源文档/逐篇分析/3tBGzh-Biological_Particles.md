# Biological Particles

```yaml
id: 3tBGzh
name: Biological Particles
author: wyatt
source_url: https://www.shadertoy.com/view/3tBGzh
local_folder: assets/love-top-1000/000140-3tBGzh-Biological_Particles
thumbnail: assets/love-top-1000/000140-3tBGzh-Biological_Particles/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simulation
```

## 简介

Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。

## 视觉理解

Biological Particles 是一个多缓冲生物粒子/化学扩散模拟：画面像显微镜下的彩色细胞群落，许多不规则区域不断扩张、挤压、吞并，黑色空洞和紫绿蓝等颜色块形成“自然选择”式竞争。

原始标签包括：fluid, particles, dynamics, naturalselection。

原始描述线索：From free particles emerged all things.

它不是传统烟雾流体，也不是单纯 Voronoi 贴图，而是“粒子随流场移动 + 粒子留下克隆轨迹 + 多种 hormone 扩散 + 按自身 hormone signature 受力”的小型生态模拟。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为四个 feedback buffer + Image，复杂度为 high。代码行数很短，但 pass 之间互相读取上一帧状态，实际行为来自迭代反馈。

主要技术归类为：multi-buffer simulation、fluid velocity field、particle nearest-site propagation、trail cloning、multi-channel hormone diffusion、two-pass Gaussian blur、reaction/competition visual、mouse reset/seed、no external media。

- GLSL 行数：149
- GLSL 字节数：4227
- 主要函数名：`T`, `hash`, `mainImage`, `swap`

- bufferReads: 0
- textureSamples: 6
- loops: 2
- noiseMentions: 7
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:4sXGR8 |
| Buffer D | buffer | `buffer_d.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png<br>2:buffer /media/previz/buffer02.png<br>3:buffer /media/previz/buffer03.png | 0:XdfGR8 |
| Common | common | `common.glsl` | - | - |

核心链路：

- `Common` 定义 `A/B/C/D(U)` 读取四张 buffer，`hash(b.w)` 把粒子 id 转成四通道 hormone signature。
- Buffer A 是流体/速度场。`T(U)` 读取被自身速度回溯的位置，随后用邻域差分更新速度/压力/旋度，并根据 Buffer D 的 hormone 梯度给粒子施加吸引或排斥。
- Buffer B 做空间排序/最近粒子传播。`swap` 比较 8 邻域中哪个粒子位置离当前像素更近，保留最近粒子；随后 `Q.xy += A(mix(U,Q.xy,0.7)).xy` 让粒子随流场移动并留下克隆轨迹。
- Buffer C 是横向 blur：遍历 `[-I, I]`，把附近粒子的 `hash(b.w)` 按多尺度高斯权重累加成 hormone 场第一阶段。
- Buffer D 是纵向 blur：继续对 C 做纵向扩散，并叠加上一帧 `0.5*D(U)`，形成带记忆的四通道 hormone 场。
- Image pass 读取 Buffer B 的最近粒子和 hash 颜色，用粒子到当前像素的距离 `smoothstep(2.,0.,length(b.xy-U))` 显色；调试时也可直接显示 `abs(D(U))`。
- 鼠标按下或首帧会把 Buffer B 重置为每个像素一个初始粒子，并用日期/坐标生成 id。

### 教学拆解建议

- 本地 viewer 应确认四个 buffer 都按上一帧读取并正确 ping-pong。
- 可为 AI 索引补充关键词：reaction-diffusion-like、Voronoi particles、hormone diffusion、natural selection。
- 适合录制短视频/帧序列，因为静态图无法展示模拟核心。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

Biological Particles 是一个高度压缩的多缓冲生态模拟。它通过 feedback buffer 把“速度场、粒子传播、激素扩散、受力反馈”串成闭环，因此视觉会从自由粒子演化出类似细胞群落的竞争边界。知识库里应把它标成 simulation，而不是普通粒子特效。

学习要点：
- 多 buffer 不一定需要长代码；只要每个 pass 保存清晰状态，就能形成复杂迭代系统。
- 用最近站点传播维护粒子归属区域，能自然得到 Voronoi-like 的细胞边界。
- 将粒子 id hash 成四通道 signature，再让扩散场反向影响速度，是模拟“个体差异/群落竞争”的简洁办法。
- 横向/纵向两 pass Gaussian blur 比单 pass 大核 blur 更适合 Shadertoy 反馈模拟。

练习方向：
- 画出 A/B/C/D 四个 buffer 的状态闭环：速度场、最近粒子/归属、横向 hormone blur、纵向带记忆 hormone 场；先按数据流理解系统，再读压缩代码。
- 用最近站点传播维护粒子归属区域，先显示 Voronoi-like cell 边界，再让粒子随速度场移动并留下 clone trail；把“最近粒子 id”和“距离边界”分成两张调试图。
- 把粒子 id hash 成四通道 signature，分别显示四个 hormone 通道，观察个体差异如何被扩散场保存；这一步能解释为什么群落看起来有不同颜色和竞争边界。
- 用横向/纵向两 pass Gaussian blur 扩散 hormone，再让扩散场梯度反过来推动 Buffer A 速度场；分别关闭横向 blur、纵向 blur、记忆累积和反馈力，观察闭环缺哪一环会退化。
- 做一个鼠标重置/重新播种按钮，并录制短帧序列，因为单张图无法展示吞并、扩散和群落竞争过程；教学页至少需要初始、扩散中、稳定/竞争后三个阶段。
- 检查 pass 顺序、ping-pong、精度和初始化帧：这类 shader 的行为高度依赖状态缓冲，如果前端只截第一帧或缓冲格式不对，会误判为算法失败。
- 把它和普通彩色 Voronoi、粒子 sprite、反应扩散各做一条对照：本例的核心是多 buffer feedback 闭环，不是静态图案或真实生物学模型。
- 文档中标注它是高级 feedback simulation 参考样本；学习目标是状态设计和 pass 依赖，而不是逐行模仿压缩实现。

- 增加四缓冲状态闭环图。显示 Buffer A velocity、Buffer B nearest particle/site、Buffer C horizontal hormone blur、Buffer D vertical/memory hormone field 和 Image 显示层的读写依赖。
- 做粒子归属传播 inspector。显示最近粒子 id、粒子位置、到当前像素距离、Voronoi-like 边界、clone trail 和鼠标重置/重新播种结果。
- 建 hormone signature 面板。把粒子 id hash 成四通道 signature，分别显示四个 hormone 通道、横向 blur、纵向 blur、上一帧记忆和梯度反馈力。
- 做闭环消融实验。分别关闭速度 advection、nearest-site propagation、横向/纵向 blur、记忆累积和 hormone feedback，展示系统如何退化为静态 Voronoi、普通粒子或噪声场。
- 前端展示建议：提供 A/B/C/D buffer state tabs、particle-site propagation view、hormone-channel heatmaps、feedback-ablation timeline、reset-seed control、frame-sequence preview 和“高级反馈模拟非真实生物模型”提示。

## 其他信息

### 可复用技巧

- 多 buffer 不一定需要长代码；只要每个 pass 保存清晰状态，就能形成复杂迭代系统。
- 用最近站点传播维护粒子归属区域，能自然得到 Voronoi-like 的细胞边界。
- 将粒子 id hash 成四通道 signature，再让扩散场反向影响速度，是模拟“个体差异/群落竞争”的简洁办法。
- 横向/纵向两 pass Gaussian blur 比单 pass 大核 blur 更适合 Shadertoy 反馈模拟。
- 鼠标重置 seed 对调试很有用，适合本地预览器暴露为“重新播种”按钮。

### 局限

- 对 feedback 顺序和 buffer 精度非常敏感；如果本地渲染器 pass 顺序或 ping-pong 处理不一致，效果会完全不同。
- 没有真实生物学模型，hormone/selection 是视觉和动力学隐喻。
- 图像可读性依赖时间演化；单张缩略图不能体现吞并、扩散和群落竞争过程。
- 代码极短但耦合密集，文档/前端最好按 pass 状态解释，而不是逐行阅读。
- no external media dependency detected

### 二次复查记录

这篇适合放在“反馈模拟 / 粒子群落与扩散场”的高级章节。它的代码行数不长，但系统复杂度来自四个 buffer 形成闭环：速度场推动粒子，粒子产生 hormone 场，hormone 梯度反过来推动速度场，最终形成类似细胞群落的竞争边界。

`Buffer A` 是速度/流体状态。`T(U)=A(U-A(U).xy)` 先按上一帧速度回溯采样，类似半拉格朗日 advection；随后用上下左右邻域更新速度和两个辅助通道。接着读取 `Buffer D` 的四通道 hormone 梯度，并用当前最近粒子的 `hash(b.w)` signature 加权，把不同个体对不同 hormone 的吸引/排斥写回 `Q.xy`。

`Buffer B` 是粒子归属传播。`swap()` 在 8 邻域中选择离当前像素最近的粒子站点，形成 Voronoi-like 的归属区域；然后 `Q.xy += A(mix(U,Q.xy,0.7)).xy` 让粒子随速度场移动，同时注释明确说明会留下 clone trail。鼠标或首帧会把局部像素重置成新粒子，并用坐标和日期生成 id。

`Buffer C/D` 是 hormone 扩散。C 沿 x 方向对附近粒子的 `hash(b.w)` 做多尺度高斯累加，D 再沿 y 方向 blur，并保留 `0.5*D(U)` 的上一帧记忆。四个通道扩散半径不同，所以不同粒子 signature 会形成不同作用范围和竞争图案。

Image pass 只显示结果：取 `B(U)` 的最近粒子，hash id 得到颜色，用粒子位置到当前像素的距离做 smooth mask。真正的“自然选择感”不在 Image，而在 A/B/C/D 的反馈闭环。手册中必须按 pass 状态图解释，否则读者会误以为这只是彩色 Voronoi。

### 质量审计记录

审计结论：这是四缓冲反馈驱动的粒子群落/扩散场模拟案例，应放在 systems.simulation-fluid-particles 的高级 feedback simulation 节点。它不是普通彩色 Voronoi、也不是真实生物学模型，学习重点在 pass 闭环。

教学拆解应按状态图讲：Buffer A 保存速度/流体状态并从 hormone 梯度获得反馈力；Buffer B 通过最近站点传播维护粒子归属区域并让粒子随速度场移动；Buffer C/D 对粒子 id hash 得到的四通道 signature 做横向、纵向 blur 与记忆累积，形成 hormone 场；Image 只负责把最近粒子 id 和距离转成颜色。真正的复杂行为来自 A/B/C/D 相互读写，而不是最终显示 pass。

质量边界：它对 pass 顺序、ping-pong、精度和初始重置非常敏感，单张截图也无法表达吞并和扩散过程。手册中应配短视频/帧序列和 buffer 状态图，避免逐行读短代码却看不懂系统行为。
