# GM Shaders: CRT

```yaml
id: DtscRf
name: GM Shaders: CRT
author: Xor
source_url: https://www.shadertoy.com/view/DtscRf
local_folder: assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT
thumbnail: assets/love-top-1000/000128-DtscRf-GM_Shaders_CRT/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_crt_multipass_tutorial
```

## 简介

一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。

## 视觉理解

画面是 CRT 显示器效果教程：底图是彩色发光旋涡/弧线，经过屏幕曲率、RGB 子像素 mask、色差、暗角、横向 pulse 和 bloom 后，呈现近距离拍摄老式屏幕的点阵质感。

原始标签包括：crt, demo, tut。描述只给出 GM Shaders Mini CRT 文章链接。

## 代码理解与教学拆解

### 当前代码阅读

这是三段管线：Buffer A 生成原始发光图案，Buffer B 做 CRT 屏幕模拟，Image 做 bloom。Image pass 的 `iChannel0` 读取 Buffer B；它还声明了 Buffer A 输入在 channel 1，但当前 `image.glsl` 实际没有使用。

Buffer A 是 color pass，基于 Cosmic 一类极简循环写法：循环 10 次生成旋转弧线，按距离和角度衰减累加颜色，并 clamp 到 0..1。它只是教程中的源图像，不是 CRT 逻辑本身。

Buffer B 是 CRT pass。它先把 uv 从 -1 到 1 映射，按 `SCREEN_CURVATURE` 做桶形弯曲，再用 `pow(edge.x * edge.y, SCREEN_VIGNETTE)` 做边缘暗角。`MASK_SIZE` 控制像素 cell 尺寸，`subcoord = coord * vec2(3,1)` 把一个 cell 切成 RGB 三个子像素，用 `mod(floor(subcoord.x), 3.0)` 生成红/绿/蓝 mask。色差通过左右偏移采样，绿色通道反向偏移。最后叠加横向 pulsing。

Image pass 是 bloom：以 golden-angle 旋转采样 32 个点，半径 `BLOOM_RADIUS`，按 `1-i/BLOOM_SAMPLES` 衰减，再加回 base sample。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer `/media/previz/buffer01.png`<br>1:buffer `/media/previz/buffer00.png` | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer `/media/previz/buffer00.png` | 0:XsXGR8 |

### 教学拆解建议

- 前端可把它作为后处理专题样本，展示三 pass 中间结果。
- 增加 `crt`, `rgb-mask`, `bloom`, `chromatic-aberration` 检索标签。
- 对比其它 CRT/VCR 条目，区分像素 mask、扫描线和模拟故障三类技术。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。

学习说明：

一个结构清楚的 CRT 后处理教程。它把“源图”“屏幕模拟”“bloom”拆成三个 pass，适合学习 CRT 效果的组成部分，也适合作为 GameMaker/2D 游戏画面后处理的参考。

学习要点：
- CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。
- 子像素 mask 可以用 floor(subcoord.x) mod 3 生成，不需要贴图。
- 色差可只对 RGB 某些通道做偏移采样，成本低且观感明显。
- Bloom 放在 CRT pass 后，可以让 mask 和色差后的亮部继续扩散。

练习方向：
- 先把 Buffer A 换成一张高对比测试图，逐层开关曲面畸变、vignette、scanline、RGB mask、色差和 bloom。CRT 是多个后期模块组合，不是一个神秘滤镜；每层开关都应能独立展示贡献。
- 用 `floor(subcoord.x) mod 3` 复现子像素 RGB mask，并分别观察横向分辨率、mask 强度和 gamma 处理对可读性的影响。子像素 mask 能模拟显示器采样结构，但强度过高会让文字和细线变脏，尤其在低分辨率下。
- 单独实现一次 RGB 通道偏移采样，比较只偏移红蓝通道、三通道不同半径、以及叠加曲面 UV 后的视觉差异。色差很便宜但很显眼，和屏幕曲率叠加后边缘会更明显；调试时要避免中心区域也被过度污染。
- 把 bloom 放在 CRT pass 前后各做一次，记录亮部扩散、扫描线保留程度和 mask 清晰度的变化。bloom 放前面会更像源画面发光，放后面会让 CRT mask 和色差后的亮部一起扩散；两者语义不同。
- 做一版参数面板，把曲率、scanline 频率、pulse 速度、色差半径拆成独立控制，训练“CRT 是多个后期模块组合”的拆解思路。这个条目适合作为显示器模拟 pipeline，而不是 VCR 故障或普通 bloom 教程。
- 增加内容适配测试。用像素游戏、细文字 UI、高对比矢量图和视频画面四种源图测试 CRT 参数，记录哪类内容能承受强 mask/scanline，哪类需要弱化。
- 做显示器类型 preset。电视 CRT、街机 CRT、监控器绿屏、轻量复古滤镜四档分别调曲率、mask、scanline、bloom 和色差，形成可复用后处理配置。
- 写工程顺序说明。明确色彩空间、源分辨率、渲染目标尺寸和后处理顺序会影响最终观感，不能把参数从 Shadertoy 直接搬进任何引擎。

### 学习拆解与前端展示补充

- 增加 postprocess-pipeline strip。横向展示 Buffer A source、Buffer B curvature/vignette、RGB subpixel mask、chromatic aberration、horizontal pulse、Image bloom 和最终图。
- 做 subpixel-mask inspector。放大单个 pixel cell，显示 `subcoord`、`floor mod 3`、RGB mask、mask strength、source sample 和最终通道权重。
- 建 bloom-order comparison。对比 bloom before CRT、bloom after CRT、only source glow、only mask/scanline 和完整 pipeline，说明不同顺序的语义差异。
- 做 content-fit test panel。用像素游戏、细文字 UI、高对比图形、视频源四种输入比较曲率、mask、scanline、色差和 bloom 对可读性的影响。
- 前端展示建议：提供 three-pass thumbnails、module toggle stack、subpixel zoom lens、CRT preset controls、source replacement input、unused-channel note、license-unknown badge 和“显示器采样结构模拟非 VCR 故障滤镜”提示。

## 其他信息

### 可复用技巧

- CRT 效果应拆成曲率、vignette、RGB mask、chromatic aberration、scan/pulse、bloom 几个独立模块。
- 子像素 mask 可以用 `floor(subcoord.x) mod 3` 生成，不需要贴图。
- 色差可只对 RGB 某些通道做偏移采样，成本低且观感明显。
- Bloom 放在 CRT pass 后，可以让 mask 和色差后的亮部继续扩散。

### 局限

- Buffer A 是演示图案，真实项目里应替换为游戏/视频源。
- Image pass 声明了 Buffer A 输入但不使用，后续可清理或在文档中标注为冗余输入。
- 当前本地源码未见明确开源许可证，知识库中按教程学习条目处理。

### 二次复查记录

这条应放在“后处理管线拆 pass 教学”的章节。Buffer A 只是源图案生成器，负责提供高亮彩色内容；Buffer B 才是 CRT 核心，负责曲率、暗角、子像素 mask、色差和横向 pulse；Image pass 最后做 bloom。三个 pass 的职责分离很适合前端展示中间结果。

Buffer B 的 CRT 逻辑可以拆成四块。第一，`uv *= 1+(dot(uv,uv)-1)*SCREEN_CURVATURE` 做桶形屏幕曲率；第二，`pow(edge.x*edge.y, SCREEN_VIGNETTE)` 压暗边缘；第三，`subcoord = coord*vec2(3,1)` 和 `mod(floor(subcoord.x),3)` 生成 RGB 子像素 mask；第四，左右偏移采样制造 chromatic aberration。

Image pass 的 bloom 用 golden-angle 旋转采样 32 个点，把 CRT 之后的亮部继续扩散。教学时要说明 Buffer A 可以替换为任意游戏/视频源，这条的可复用价值在 Buffer B 和 Image 的后处理结构，而不是源图案本身。当前 Image 声明了未使用的 Buffer A 输入，也应作为文档中的小瑕疵记录。

### 质量审计记录

审计结论：这是多 pass CRT 后处理教程，应放在 material.postprocess-color / crt display pipeline 节点。它的可复用价值在 Buffer B 的屏幕模拟和 Image 的 bloom，而不是 Buffer A 的演示图案。

教学拆解应按 pass 拆：Buffer A 只生成高亮彩色源图；Buffer B 先做桶形屏幕曲率和边缘暗角，再用 `subcoord = coord*vec2(3,1)` 与 `mod(floor(subcoord.x),3)` 生成 RGB 子像素 mask，并通过左右偏移采样制造 chromatic aberration，最后叠横向 pulse；Image pass 用 golden-angle 32 点采样做 bloom，让 CRT 之后的亮部继续扩散。这个结构适合展示“源画面 -> 显示器模拟 -> 发光扩散”的后处理管线。

质量边界：当前源码未见明确开源许可证，Image 还声明了未使用的 Buffer A 输入。手册中应把它和 VCR distortion 区分：CRT 偏显示器采样结构，VCR 偏模拟信号故障。
