# Enter The Matrix [399 chars]

```yaml
id: cl3XRX
name: Enter The Matrix [399 chars]
author: kishimisu
source_url: https://www.shadertoy.com/view/cl3XRX
local_folder: assets/love-top-1000/000164-cl3XRX-Enter_The_Matrix_399_chars_
render_sample: artifacts/render-samples/cl3XRX-Enter_The_Matrix_399_chars_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。

## 视觉理解

截图是绿色 Matrix 风格字符隧道。画面中心形成透视消失点，周围像发光的代码雨被折进一个管状空间，整体亮度靠近中心和字符边缘处增强。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是极短代码压缩。片元坐标先经旋转矩阵和时间驱动的正弦角度变换成射线方向，`p.z += T` 让采样空间持续向前推进，`p.y = abs(abs(p.y)-1.)` 把空间折叠成上下对称的通道。

主循环 `R++ < 66.` 负责沿射线累积颜色。每一步用 `ceil(p*4.)` 取得离散格点，再通过 `fract(dot(..., sin(...)) + X)` 构造伪随机值。`X.g += 4.` 把颜色压到绿色字符主题上。

字符形状来自纹理 alpha：`texture(iChannel0, (p.xz+ceil(T+X.x))/4.).a` 被 `smoothstep` 和高次幂放大成 glyph mask。变量 `M` 同时影响距离步进和亮度分母；当采样点靠近字符笔画时，`I += ... / M/M / exp(A*.1)` 会产生强烈的荧光累积。

原作注释里还保留了 499 字符的展开版，方便看出它是随机格点、纹理字符、指数雾化和短 raymarch 的组合，而不是复杂场景建模。

### 教学拆解建议

- 标签建议：code golf、Matrix tunnel、glyph texture、discrete grid、short raymarch、emissive accumulation。
- 手册中建议把 399 字符版和注释中的 499 字符展开版一起讲。
- 前端可标注“依赖 iChannel0 字符纹理”，用于解释本地预览差异。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体。难度 3，定位：案例样本。

学习说明：

一个 399 字符 Matrix 隧道。它把 3D 空间折叠成推进中的离散字符网格，用纹理 alpha 作为字形遮罩，再沿射线累积绿色发光字符。

学习要点：
- 这篇是短代码阅读训练：空间折叠、离散格点、字符纹理 alpha 和发光累积被压缩在 399 字符里。
- 射线空间随时间旋转和前进，`p.y = abs(abs(p.y)-1.)` 把上下区域折叠成对称字符通道。
- `ceil(p*4.)` 把连续 3D 空间离散为格点，hash 决定每格字符偏移、亮度和绿色主题色。
- `iChannel0` 的 alpha 提供 glyph mask，因此它不是 shader 内字体构造案例，而是字符纹理驱动的体积符号场。
- `M` 同时影响步进距离、遮罩和亮度分母；越接近字符笔画，累积亮度越强。
- `exp(A*.1)` 提供沿程衰减，让字符隧道有消失点和雾化深度。
- 变量复用是 code-golf 价值，不应照搬为工程代码。

练习方向：
- 第一阶段读展开版。先把注释里的展开版转写为 `raySetup`、`cellHash`、`glyphMask`、`accumulateGlow` 和 `fogFade`，给每个压缩变量恢复单一职责。
- 第二阶段建立纯色格点版本。用纯色格点替代 glyph texture，确认 `ceil(p*4.)` 离散空间、hash 字符偏移和 cell 亮度分配的作用。
- 第三阶段接回 glyph alpha。只输出 `iChannel0` 的 alpha 字形 mask，检查字符纹理缺失、alpha 通道错误或 sampler 坐标缩放不一致时的退化效果。
- 第四阶段拆空间运动。分别关闭空间折叠、沿程衰减、相机旋转和绿色相位色，观察对称通道、消失点深度、运动方向和主题色分别来自哪里。
- 第五阶段拆 `M` 的多职责。把 `M` 对步进距离、遮罩和亮度分母的作用拆成独立变量，说明 code golf 如何用变量复用压缩视觉逻辑。
- 第六阶段写非压缩教学版。保留同样画面但避免多职责变量，并在旁边保留 399 字符版，供短代码阅读训练对照。
- 第七阶段替换 glyph atlas。换成数字、片假名、ASCII、符号四套 atlas，观察视觉主题如何受字形资源影响。
- 第八阶段写工程边界。迁移时把 glyph atlas 作为显式资源配置；短代码技巧只用于理解视觉压缩，不作为可维护 shader 模板。
- 增加短码/展开版对照面板。左侧保留 399 字符原式，右侧按 `raySetup`、`spaceFold`、`cellHash`、`glyphMask`、`glowAccumulation` 展开，帮助读者逐行建立变量语义。
- 做离散格点调试图。显示 `ceil(p*4.)` 前后的连续坐标、cell id、hash 字符偏移、绿色通道偏置和当前 glyph atlas 坐标，解释 Matrix 字符场不是随机噪声。
- 建 glyph 资源诊断。输出 atlas alpha、采样 UV、缺纹理 fallback、字符尺寸和 mip/过滤状态，避免本地预览异常时把资源问题误判成算法问题。
- 做发光累积剥离。分别显示 glyph mask、`M` 步进距离、`1/M/M` 亮度、`exp(A*.1)` 衰减和最终绿色 fog，说明短 raymarch 如何把字符堆成体积隧道。
- 前端展示建议：提供原始短码、语义展开、cell grid、glyph atlas、glow accumulation、资源缺失 fallback 和 CC BY-NC-SA 授权提示。

## 其他信息

### 可复用技巧

- 短代码 shader 可以用 `ceil` 离散空间，再用 hash 为每个格点分配字符和颜色。
- 字体或符号类视觉可以直接复用纹理 alpha，不必在 shader 中手写字形。
- 把步进距离、遮罩和亮度绑定在同一个变量上，可以用很少代码得到“越靠近字符越亮”的体积感。

### 局限

- 可读性为压缩让路，变量复用较重，不适合作为工程代码模板。
- 字符细节依赖输入纹理，本地渲染如果缺少对应纹理会退化成抽象网格光效。

### 二次复查记录

这条应放进“短代码体积技巧：离散格点、纹理字形与发光累积”章节。它的目标是 399 字符压缩，不是可维护工程代码；但展开后能看出很清楚的链路：射线方向随时间旋转，采样空间向前推进，再通过折叠把上下区域变成对称通道。

主循环 `R++ < 66.` 相当于短步 raymarch。每步用 `ceil(p*4.)` 把连续空间离散成格点，`fract(dot(..., sin(...)) + X)` 给格点生成伪随机字符偏移和颜色，`texture(iChannel0, (p.xz+ceil(T+X.x))/4.).a` 取字形 alpha，再用 `smoothstep` 和高次幂把字符笔画变成发光 mask。

教学上它适合说明“体积感可以由离散符号场累积出来”。变量 `M` 同时控制步进距离和亮度分母，靠近字符笔画时亮度快速升高；`exp(A*.1)` 提供沿程衰减。手册中应保留它的技巧价值，但明确不要模仿其变量复用风格写生产代码。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的 code-golf Matrix 字符隧道案例。它的价值在于展示极短代码如何把离散格点、字符纹理 alpha、空间折叠和发光累积压缩在一起。

教学拆解应从注释中的 499 字符展开版入手，再对照 399 字符版：射线空间随时间推进，`ceil(p*4.)` 离散成格点，hash 决定字符偏移与亮度，`iChannel0` 的 alpha 提供 glyph mask，`M` 同时参与步进和亮度分母。这个变量复用是短代码视觉成立的核心。

质量边界：依赖字符纹理；变量复用严重，不适合作为工程写法。手册中应把它放在“短代码阅读训练”，而不是字体渲染或完整体积渲染章节。
