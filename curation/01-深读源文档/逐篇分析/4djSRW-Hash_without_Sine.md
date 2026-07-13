# Hash without Sine

```yaml
id: 4djSRW
name: Hash without Sine
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4djSRW
local_folder: assets/love-top-1000/000746-4djSRW-Hash_without_Sine
render_sample: artifacts/render-samples/4djSRW-Hash_without_Sine.png
deep_status: reviewed_visual_and_code_mit_hash_reference_with_cc_sound_quality
```

## 简介

一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。

## 视觉理解

截图是左右对照的噪声测试图，中间红线分隔。左边是新的无 sine hash，右边是传统 sine hash。它是算法验证图，不是艺术场景。

## 代码理解与教学拆解

### 当前代码阅读

有 Common、Image、Sound。Common 中定义了完整 hash 函数族：

- `hash11` 到 `hash44`
- 命名规则是输出维度 + 输入维度，例如 `hash12` 表示 float from vec2。

Image pass 把新 hash 和旧 sine hash 并排可视化。Sound pass 也用 hash 生成音频噪声，说明这些函数不仅用于图像，也可用于程序音频。

作者动机是避免不同 GPU/驱动上 `sin()` hash 精度差异造成不一致。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试、纹理、Cubemap、视频与外部媒体。难度 2，定位：参考样本。

学习说明：

一个跨平台 hash 函数工具 shader。它提供不依赖三角函数的 hash11 到 hash44 函数族，并用左右分屏对比新 hash 与传统 sine hash 的噪声分布。它的主要价值是可复用工具函数：为噪声、随机采样、程序纹理和 sound shader 提供更稳定的伪随机数。

学习要点：
- Hash 是 noise/fBM/粒子抖动/采样 jitter 的底层随机基元，学习顺序应放在连续噪声之前。
- `hash[Out][In]` 的命名规则很重要：`hash12` 表示 vec2 到 float，`hash33` 表示 vec3 到 vec3；读工具库时先读签名。
- 无 sine hash 用 `fract`、乘法、加法、`dot` 和 swizzle 混合替代 `fract(sin(dot())*m)`，目标是减少不同 GPU 的三角函数精度差异。
- Hash 负责离散坐标到伪随机值，noise 负责插值成连续场；把两者混在一起会影响后续学习判断。
- Image pass 的左右分屏只是验证界面，Common tab 的函数族和授权边界才是知识库重点。

练习方向：
- 先实现 `hash11/hash12/hash22` 三个最常用签名，用固定整数格坐标检查输出是否稳定。`hash11` 适合一维序列，`hash12` 适合二维格点到随机标量，`hash22` 适合二维格点到二维随机偏移。练习时把输入坐标打印成格子调试色，确认相同输入每帧返回相同结果。
- 把同一组格点分别接入 sine hash 和无 sine hash，做左右分屏对比，观察分布差异和平台稳定性问题。传统 `fract(sin(dot(p,c))*m)` 简短但依赖三角函数精度；无 sine 版本用 `fract`、乘法、加法、`dot` 和 swizzle 混合，目标是更可移植、更适合工具库。
- 用 `hash12` 写一个 value noise：先对四个整数格点做 hash，再对局部坐标做双线性或 smoothstep 插值。这个练习要明确层级关系：hash 只负责离散伪随机值，noise 才负责连续场。若直接把 hash 当 noise 使用，画面会是颗粒格点而不是平滑纹理。
- 把 hash 用在粒子 seed、采样 jitter 和简单 sound noise 三个场景，训练“同一随机基元可跨用途复用”的意识。粒子 seed 看重每个实例稳定不同，采样 jitter 看重空间分布不出条纹，sound noise 看重时间序列不要明显重复。三个场景能暴露同一个 hash 在不同维度输入下的优缺点。
- 记录授权边界：Common 的 MIT 工具函数和 Sound pass 的 CC BY-NC-SA 逻辑要分开处理。知识库中应优先沉淀 Common 的 `hash[Out][In]` 命名规则与实现方法，把音频 pass 当作使用案例，而不是把整份 shader 混成同一授权的可复制模板。
- 增加 hash signature browser。`hash11` 到 `hash44` 按输入/输出维度矩阵展示，并给每个函数附最常见用途：seed、jitter、value noise、vector random。
- 做 sine vs no-sine 稳定性面板。相同坐标、放大坐标、不同精度模拟、Sound 时间序列四组对比，说明作者为什么避免 `sin(dot())`。
- 建 hash/noise 层级图。离散 hash 点、插值 value noise、fBM 叠加三层逐步显示，防止学习者把 hash 直接当连续噪声。
- 做授权拆分卡。Common MIT 函数、Image 测试界面、Sound CC BY-NC-SA 使用案例分别标记，方便前端复用时不混淆。
- 前端展示建议：提供 hash function matrix、distribution compare、value-noise builder、sound-noise example、license split badges 和“底层工具函数”标签。

## 其他信息

### 可复用技巧

- 对工具 shader，要把函数签名和命名规则写清楚。
- 避免 `sin(dot())` 类 hash 可以减少跨平台差异。
- 同一套 hash 可用于图像和音频生成。

### 局限

- 视觉输出只是验证图，不适合作为艺术效果库条目。
- 需要后续单独评估统计质量和性能，而不只看截图。

### 二次复查记录

这个条目应该放在程序纹理学习路线的底层：它不是为了直接产生好看的画面，而是解决“GPU 上如何稳定地从整数格坐标得到伪随机数”。传统 `fract(sin(dot(p,k))*m)` 写法很短，但当输入变大、平台不同或精度实现不同，`sin()` 的微小差异会被大乘数放大，导致同一个 shader 在不同设备上出现噪声形态差异。作者用无三角函数的 `fract`、乘法、加法和 `dot` 混合来规避这个问题。

Common tab 的价值在函数族完整性。命名规则 `hash[Out][In]` 很适合教学和复用：`hash12` 是 vec2 输入到 float 输出，`hash33` 是 vec3 输入到 vec3 输出，直到 `hash44`。单个函数的模式也稳定：先把输入乘以一组小常数并取 `fract`，再通过 `dot(p, p.yzx + 33.33)` 或类似 swizzle 做通道交叉混合，最后用乘法和 `fract` 输出伪随机值。这个结构比截图更重要，因为后续 value noise、fbm、路径追踪采样、粒子抖动都会依赖这种“可重复随机”。

Image pass 用左右分屏比较新 hash 和旧 sine hash，中间红线只是验证边界；Sound pass 把 `hash22(iSampleRate * vec2(...))` 作为音频噪声源，说明 hash 的输入最好落在整数步进尺度上。这一点对学习者很关键：hash 负责离散随机点，noise 负责把离散随机点插值成连续场，二者不是同一个层级。

它的独特亮点是工程稳定性而不是统计完美。学习时应把它记为“GLSL/WebGL 环境里可移植的轻量随机基元”，适合视觉随机、采样扰动和教学 noise；如果要做严肃采样质量评估、蓝噪声、加密随机或低差异序列，还需要另外的统计工具和采样策略。

### 质量审计记录

这篇应作为“基础/哈希随机噪声”的参考条目，不应按截图归类为抽象噪声艺术。它的输出图只是测试界面：左侧无 sine hash，右侧旧 `sin(dot())` hash，中间红线用于对比；真正价值在 Common tab 的函数族。

索引时要把授权拆清楚：Common 中 `hash11` 到 `hash44` 是 MIT 许可，适合收为工具函数参考；Sound pass 顶部是 CC BY-NC-SA，用 `hash22` 生成音频噪声，不能和 Common 的 MIT 函数混作同一授权。手册中应优先讲 Common 的命名规则 `hash[Out][In]`、`fract` 乘法混合和 swizzle 交叉扰动。

学习路径上它应该排在 value noise/fbm 之前，因为很多 noise、粒子抖动、采样 jitter、程序纹理和 sound shader 都依赖可重复随机基元。它的限制也要写清：这是轻量可移植 hash，不等于蓝噪声、低差异序列或加密随机。
