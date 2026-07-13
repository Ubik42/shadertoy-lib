# tripney spears

```yaml
id: 4ssBWS
name: tripney spears
author: flockaroo
source_url: https://www.shadertoy.com/view/4ssBWS
local_folder: assets/love-top-1000/000145-4ssBWS-tripney_spears
thumbnail: assets/love-top-1000/000145-4ssBWS-tripney_spears/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3_media
```

## 简介

tripney spears 是“视频亮度高度图 + 程序版画纹理”的样本。它的算法价值在于把动态视频帧先平滑、再量化、再用 Truchet/halftone 距离场和伪 AO 重绘；具体人像素材和作品名则应作为权利敏感内容处理。

## 视觉理解

tripney spears 是一个视频帧驱动的 halftone / Truchet 浮雕实验。缩略图中能看到人物肖像被分解成等高线、螺旋线、分层浮雕和金属反射边缘；它不是纯抽象图案，而是把外部视频帧当亮度高度源，再用程序纹理重绘成版画式视觉。

原始标签包括：halftone, truchet, crosshatch, outlines, layers。

原始描述线索：trippy halftone experiment + outlines + shading towards the edges。

源码头部声明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。由于主题和输入素材明显带流行文化/视频肖像属性，复用时应把程序技法和具体素材分开处理。

## 代码理解与教学拆解

### 当前代码阅读

代码结构为 Video -> Buffer A 横向模糊 -> Buffer B 纵向模糊 -> Image 风格化重绘，复杂度为 medium。Image 同时使用随机纹理、cubemap reflection、两个 buffer 结果，把视频亮度量化成层级，再叠加三角 Truchet 线、伪 AO、轮廓线和反射。

主要技术归类为：video-driven stylization、separable blur、brightness quantization、Truchet/halftone pattern、screen-space AO approximation、normal-from-quantized-gradient、cubemap reflection、outline enhancement。

- GLSL 行数：342
- GLSL 字节数：10015
- 主要函数名：`TC`, `dist`, `gauss`, `getCol`, `getRand`, `getRandN`, `getReflection`, `getTri`, `getVal`, `htPattern`, `mainImage`, `quantize`, `sFloor`, `squantize`, `tr`, `tr_i`

- bufferReads: 0
- textureSamples: 7
- loops: 3
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 0
- lightingMentions: 6
- derivativeMentions: 3

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:cubemap /media/a/0681c014f6c88c356cf9c0394ffe015acc94ec1474924855f45d22c3e70b5785.png<br>1:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>2:buffer /media/previz/buffer00.png<br>0:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buf A | buffer | `buffer_a.glsl` | 0:video /media/a/e81e818ac76a8983d746784b423178ee9f6cdcdf7f8e8d719341a6fe2d2ab303.webm | 0:4dXGR8 |
| Buf B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- Buffer A 用 `TC` 把视频分辨率按屏幕尺寸居中缩放到画面里，并在 X 方向做 5 tap 平滑。像素 `(0,0)` 还写入原视频分辨率，供后续 pass 使用。
- Buffer B 从 Buffer A 读取 `(0,0)` 得到视频尺寸，再在 Y 方向做 5 tap 平滑。A+B 组成 separable blur，用来减少视频边缘噪声。
- Image 的 `getVal(pos)` 从模糊后的人像亮度取灰度；`quantize` / `squantize` 把亮度切成离散层，形成浮雕高度级。
- `sFloor` 使用 `fwidth` 和幂函数做可微平滑量化边缘，这样后续根据 `bsgrad` 算 normal 时不会出现过硬断裂。
- `getTri` / `dist` 在三角晶格中随机旋转端点，生成类似 Truchet 的螺旋距离场；`htPattern` 用亮度层级控制图案尺寸和阈值。
- 主循环用随机纹理在 24 个方向附近采样亮度层级，统计比当前层更高的邻域，得到两组伪 ambient occlusion / side lighting。
- `bsgrad` 生成的法线和 `htPattern` 生成的图案法线相加，再在 `REFLECTION` 分支中采样 cubemap，得到轻微 chrome 反射。
- 最终颜色由双向彩色 AO、亮度层级、halftone pattern、diffuse、vignetting 和 `outline=exp(-s*s)` 组合，强化量化层边界。

### 教学拆解建议

- 本地 viewer 应在详情里清楚展示 video/cubemap/texture 输入，并保留 Shadertoy URL 方便追溯。
- 如果做 shader 改写实验，应换成自有视频素材，再复用同样的 halftone 流程。
- 可放入 texture-media、postprocessing、visual-composition、rights-sensitive 样本集合。
- 教学书中可和 `watercolor` 形成一组：一个偏量化浮雕/版画，一个偏梯度扩散/纸面水彩。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：纹理、Cubemap、视频与外部媒体、2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 4，定位：核心样本。

学习说明：

tripney spears 是“视频亮度高度图 + 程序版画纹理”的样本。它的算法价值在于把动态视频帧先平滑、再量化、再用 Truchet/halftone 距离场和伪 AO 重绘；具体人像素材和作品名则应作为权利敏感内容处理。

学习要点：
- 对视频输入先做 separable blur，可显著降低边缘噪声，让后续量化和法线估计更稳定。
- 亮度量化不仅能做 posterize，还能当作高度层，继续派生 AO、轮廓和法线。
- fwidth 参与的平滑 floor/quantize 能保留层级感，同时避免法线断裂。
- 用程序 Truchet/halftone 填充量化层，可把照片/视频转换成可控的线稿版画风格。

练习方向：
- 用一张自有灰度照片或视频替换原输入，先做 X/Y separable blur，分别输出原始亮度、横向 blur、纵向 blur；比较预处理前后量化边缘、法线估计和细节噪声的稳定性。
- 将亮度用 `quantize` 切成离散层，把层级当作高度图显示，再用差分法线观察 posterize 如何变成浮雕；建议同时显示高度层编号和屏幕法线，避免把颜色分层误认为真正几何。
- 复现 `sFloor` 的 `fwidth` 平滑量化边缘，对比硬 floor 在法线、AO 和轮廓上产生的断裂；重点理解 `fwidth` 在这里是抗锯齿和稳定导数的工具，不只是让边缘变软。
- 单独实现三角晶格 Truchet/halftone 图案，用亮度层控制图案尺寸、方向和阈值；先在静态渐变上测试图案，再接回视频亮度，确保图案规则本身可控。
- 把伪 AO/side lighting 独立输出：随机方向采样高度差、形成暗边或浮雕阴影，再与轮廓线叠加。这样能看出版画质感不只来自 halftone，也来自高度层产生的局部遮蔽。
- 加入 cubemap chrome 反射前后各输出一张图，确认反射只是材质强化，核心流程仍是“视频亮度 -> blur -> 量化高度 -> 程序图案重绘 -> 伪 AO/轮廓”。
- 做一条安全改写路径：自有素材、低分辨率预览、禁用具体肖像引用、只保留算法管线。这个案例的技术可学，但原具体人像和作品名需要作为权利敏感内容处理。
- 最后把它写入媒体风格化章节：它不是普通滤镜叠加，而是把视频帧变成高度场，再用程序版画纹理重新绘制；适合学习“媒体输入如何被结构化再生成”。
- 增加 media-pass graph。显示 Video 输入、Buffer A 横向 blur、Buffer B 纵向 blur、Image 风格化重绘、随机纹理和 cubemap 反射的依赖关系。
- 做 brightness-height pipeline。分别展示原始视频亮度、分离模糊、`quantize/squantize/sFloor` 层级、`bsgrad` 法线和浮雕高度调试图。
- 建 Truchet/halftone 面板。显示三角晶格、随机旋转端点、距离场、亮度层控制尺寸/阈值和程序线稿填纹。
- 做伪 AO/反射分层。输出 24 方向高度采样、side lighting、outline、cubemap chrome、vignette 和最终版画合成。
- 前端展示建议：提供 video-to-height pass graph、blur/quantize/normal split、Truchet halftone pattern viewer、pseudo-AO sampling visualizer、safe-own-media rewrite preset、CC BY-NC-SA/rights-sensitive badge 和“媒体亮度高度场重绘非可复用肖像素材”提示。

## 其他信息

### 可复用技巧

- 对视频输入先做 separable blur，可显著降低边缘噪声，让后续量化和法线估计更稳定。
- 亮度量化不仅能做 posterize，还能当作高度层，继续派生 AO、轮廓和法线。
- `fwidth` 参与的平滑 floor/quantize 能保留层级感，同时避免法线断裂。
- 用程序 Truchet/halftone 填充量化层，可把照片/视频转换成可控的线稿版画风格。
- cubemap 反射可以低成本制造金属/浮雕观感，但不必改变核心图案算法。

### 局限

- 依赖本地 video、随机纹理和 cubemap；缺任一项都会让画面与原作差异明显。
- 权利上不宜复用具体视频肖像素材；推荐只复用“视频亮度 -> 量化层 -> 程序图案重绘”的流程。
- CC BY-NC-SA 3.0 要求署名、非商用和相同方式共享。
- Buffers 只是预处理视频，不是 simulation feedback；分类时应避免误标为物理模拟。
- 预览支持依赖本地视频输入

### 二次复查记录

tripney spears 应放在“媒体输入风格化 -> 视频亮度高度场 -> 程序版画/浮雕重绘”的分支里。它的核心不是画某个具体人物，而是把视频帧转成可计算的高度层，再用 Truchet/halftone 图案、伪 AO 和 cubemap 反射把视频重绘成金属版画。教学时应把算法和肖像素材分开讲。

多 pass 设计很清楚：Buffer A 做横向 5 tap blur，Buffer B 做纵向 5 tap blur，Image 只处理已经平滑过的视频亮度。这个 separable blur 的目的不是纯粹柔化，而是为后续量化、梯度法线和轮廓检测提供更稳定的输入。未平滑的视频边缘会让 `squantize` 的层级闪烁，也会让法线估计产生破碎高光。

Image pass 的学习重点是把灰度当高度。`quantize` 把亮度切成离散浮雕层，`sFloor` 用 `fwidth` 平滑层边，`bsgrad` 从平滑量化结果求屏幕法线。随后 24 次随机方向采样统计邻域是否比当前层更高，得到两组从不同方向来的伪 AO/side lighting。`htPattern` 再在每一层里生成三角 Truchet 线纹，`REFLECTION` 让这些“高度层”有轻微金属反射。

复刻它的最小路径是：自有视频输入 -> 分离模糊 -> 灰度量化 -> 平滑层级梯度 -> 程序填纹 -> 伪 AO/轮廓 -> 可选反射。这样可以避开原视频素材权利风险，同时保留最有价值的风格化流程。

### 质量审计记录

审计结论：这是视频亮度高度场到 halftone/Truchet 浮雕重绘的媒体风格化案例，源码标注 CC BY-NC-SA 3.0，并且具体视频素材权利敏感。它应放在 texture-media/postprocess/rights-sensitive 集合。

教学拆解应按多 pass 流程讲：Buffer A 横向 5 tap blur，Buffer B 纵向 5 tap blur，为 Image 的量化和法线估计提供稳定灰度；Image 用 `quantize/squantize/sFloor` 把亮度切成平滑高度层，`bsgrad` 求屏幕法线，随机方向采样估计伪 AO/side lighting，`htPattern` 在层内生成 Truchet/halftone 线纹，cubemap 只负责轻微金属反射。

质量边界：算法可复用，具体肖像视频不宜复用；buffers 是视频预处理，不是物理模拟反馈。手册中应给出“自有视频 -> blur -> 量化 -> 程序填纹 -> 伪 AO/轮廓”的安全改写路径。
