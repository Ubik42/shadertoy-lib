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

### 整体流程伪代码

```text
引用 公共逻辑::屏幕导数阈值抗锯齿
引用 公共逻辑::Truchet重复格局部朝向协议
函数 f缓冲区A(输出横向平滑帧, 像素坐标):
    [1] 视频坐标 = f等比居中映射(像素坐标, 屏幕分辨率, 视频分辨率, 0.95)
    横向和 = 0
    对 横向偏移 从 -2 到 2: 横向和 += f采样当前视频帧并向边界灰过渡(视频坐标 + 横向偏移)
    输出横向平滑帧 = 横向和 / 5
    如果 像素坐标.x < 1 且 像素坐标.y < 1: 输出横向平滑帧.rg = 视频分辨率

函数 f缓冲区B(输出二维平滑帧, 像素坐标):
    视频分辨率 = f采样当前帧缓冲区A((0.5,0.5)).rg
    [2] 纵向和 = 0
    对 纵向偏移 从 -2 到 2: 纵向和 += f采样当前帧缓冲区A(像素坐标 + 纵向偏移 * 屏幕宽度 / 视频宽度)
    输出二维平滑帧 = 纵向和 / 5

函数 f图像输出(输出颜色, 像素坐标):
    量化级数 = 3 + f转整数(f平方根(屏幕宽度 / 1920) * 10)
    [3] 硬高度, 平滑高度 = f量化亮度(f采样缓冲区B亮度(像素坐标), 量化级数, f平滑下取整)
    [4] 高度梯度 = f四点中心差分(f缓冲区B亮度, 像素坐标, 2.7 * f平方根(屏幕高度 / 1080))
    层法线 = f归一化((-1.5 * 高度梯度, 1))
    [5] 对 样本号 从 0 到 23:
        随机方向 = f采样重复随机纹理(像素坐标, 样本号)
        两个邻域高度 = f量化两个偏置方向的缓冲区B亮度(随机方向, 7 * f平方根(屏幕宽度 / 600))
        如果 邻域高度高于硬高度: 累加对应方向遮蔽
    [6] 版画图案 = fTruchet场(像素坐标, 三角格, 随机纹理朝向, 硬高度控制的格尺寸与线宽)
    反射色 = f采样旋转Cubemap(f由层法线构造反射方向(层法线, iTime * 0.5))
    [7] 输出颜色 = f合成双色方向遮蔽(反射色, 硬高度, 版画图案)
    输出颜色 *= f层法线漫反射(层法线) * f暗角(像素坐标)
    输出颜色.rgb *= 1 - 0.4 * f量化层轮廓(缓冲区B亮度, 量化级数)
```

### 逻辑梳理

1. Buffer A 把当前视频帧等比缩放到屏幕中央，对每个输出像素横向读取 5 次并等权平均；屏幕边缘在 5% 过渡区混向中灰，像素 `(0,0)` 的 RG 另作视频分辨率载荷。
2. Buffer B 从同一帧 Buffer A 的首像素取回视频尺寸，再纵向读取 5 个位置并等权平均。A/B 合起来是当前帧 `5x5` 可分离盒式平滑，不读取上一帧，也不是反馈模拟。
3. Image 只从 Buffer B 的 RGB 算平均亮度，把它同时变成硬量化高度和平滑量化高度；层数随屏幕宽度变化，1920 宽时为 13 层。
4. 四个邻域的平滑高度差形成屏幕空间坡度，再与 Z 分量 1 组合成浅浮雕法线；亮度没有改变几何位置，只作为二维高度信号。
5. 固定 24 轮各读取一条随机方向，并在两个偏置方向各查一次量化高度；高于中心层的样本分别累积成两组彩色侧向遮蔽。
6. 三角晶格用随机纹理稳定选择端点次序，螺旋式距离经阈值变成 halftone/Truchet 线面；格尺寸和线宽由当前亮度层控制。
7. 最后把两组遮蔽、亮度层、图案、层法线漫反射、Cubemap 金属反射、暗角和量化边界暗线相乘，得到视频内容可辨但被重画成彩色金属版画的画面。

### 关键算法

**1. Buffer A 是五点盒式平滑并夹带分辨率协议。** `TC` 取 `min(Res/Res0)*0.95`，把视频完整放进屏幕；每个 tap 最终都以 video ch0 的 linear+clamp 采样当前视频帧。循环 `i=-2..2` 固定 5 次，且 `fact=1.-0.0*...` 恒为 1，所以它不是高斯核。正常 RGBA 是五次视频颜色平均，只有 `(0,0)` 的 RG 被覆盖为 `Res0`。边缘代码先算圆角距离 `d=length(...)`，下一行又用 `d=max(s.x,s.y)` 覆盖它，实际是矩形淡出；`sstep` 中第二个 `return` 永远不可达。每个 Buffer A 像素源码级固定 5 次视频纹理读取。

**2. Buffer B 完成纵向五点平滑，但额外读取一次元数据。** `getVal(vec2(0.5))` 以 linear+clamp 读取 Buffer A 首像素中心，取得 RG 中的视频尺寸；随后 `i=-2..2` 做 5 次纵向读取，内部像素合计 6 次 Buffer A 采样，越界 tap 因函数提前返回中灰而可能少于 6 次。纵向步长仍写成 `Res.x/Res0.x`，没有使用 Y 尺寸比例。两级 Buffer 都只依赖当前视频帧与当前帧上游 Pass；RGBA 保留平滑视频颜色/alpha，首像素 RG 只是 A 到 B 的私有元数据，不是上一帧状态。

**3. 亮度量化同时提供离散层和可导层。** 本例亮度是 `dot(rgb,vec3(.3333))`，不是感知 luma。硬层 `floor(v*num+0.5)/num` 决定层编号；平滑层通过 `sFloor` 的 `fwidth` 感知过渡供法线使用。共同原理见 [屏幕导数阈值抗锯齿](../公共逻辑/屏幕导数阈值抗锯齿.md)，但本例采用 `pow(1-fract(x), 2/fwidth(x)/sm)` 的单侧幂过渡，并非公共文档里的分段平滑小数公式。`fwidth(x)=0` 时指数除零，后面的轮廓式也直接除以 `fwidth(bc)`，源码没有 epsilon；平坦区存在 Inf/未定义边界。`sFloorOld` 未被调用，`bs3` 的采样结果也未使用。

**4. 四点高度差只生成屏幕法线，不生成真实浮雕几何。** `bsgrad` 对 `pos±(delta,0)` 与 `pos±(0,delta)` 各调用一次平滑量化，高度差没有除以 `2*delta`，法线强度因而与分辨率相关。`delta=2.7*sqrt(height/1080)` 随屏幕高度放大，随后 `normalize(vec3(-1.5*bsgrad,1))` 把坡度变成面向观察者的伪法线。Image 中 Buffer B 的源码级读取共 57 次：中心硬高度 1、平滑高度 1、四点梯度 4、未使用的 `bs3` 1、AO 48、轮廓亮度 1、`htPattern` 1；编译器可以消掉 `bs3` 后降为 56 次，但报告成本按源码调用计。

**5. 24 轮双方向比较是高度邻域统计，不是真实 AO。** 每轮先从 random ch1 读取一个二维向量，再构造 `delta1=delta+(-0.5,0.3)*0.7` 与 `delta2=delta+(0.7,0.5)*0.7`，分别读取 Buffer B 并量化；只有邻层高于中心 `b` 时才累加 `2-length(delta)`。固定停止于 24 轮，因此是 24 次随机纹理读取和 48 次高度读取。它没有半球几何、深度、可见射线或距离衰减的物理单位，更准确地说是两组定向高层统计/侧光遮罩。

**6. 三角 Truchet 距离负责版画线面。** 通用“重复格身份 + 稳定局部朝向 + 基础单元”关系见 [Truchet 重复格局部朝向协议](../公共逻辑/Truchet重复格局部朝向协议.md)。本例的差异是 `tr/tr_i` 建立三角晶格，`getTri` 找包围点的三个顶点，`getRandN` 以三点质心量化坐标读取 random ch1，再用有限端点换位选择两条螺旋距离；它没有跨格端口连续性约束。`htPattern` 让亮层使用更大的格，`smoothstep` 把距离变成 `[-0.7,1]` 图案。random ch1 元数据是 linear+repeat；所谓“emulated nearest”只是先 `floor(p)`，分母却用 `iChannelResolution[0]` 而采样 `iChannel1`，并不保证落在随机纹理真实 texel 中心。`acos(dot(...))` 未 clamp，顶点处 `normalize(0)` 也可能未定义。

**7. 最终合成的真实读取总数与材质边界。** 默认宏只启用 `REFLECTION`：Image 额外在 `dist` 中读取 random ch1 1 次，并读取 mipmap Cubemap 1 次；`BRUSHED` 与 `ENGRAVE` 未启用，所以对应两次随机读取和图案法线不执行。Image 总计 57 次 Buffer B、25 次随机纹理、1 次 Cubemap，即源码级 83 次纹理调用；元数据声明的 ch2 Buffer A 完全未被源码读取。`getReflection` 计算了 `fres` 却未使用，因此反射是固定 40% 混合，不是 Fresnel 金属模型。Buffer B/ch0 为 linear+clamp，random/ch1 为 linear+repeat，Cubemap/ch3 为 mipmap；最终 alpha 也参与乘法合成，但没有后续载荷语义。

### 难点效果怎样形成

- **视频轮廓先稳定再被结构化**：当前帧 `5x5` 盒式平滑压低视频噪声，硬量化把连续灰度变成有限层，平滑量化只为法线和边缘提供连续坡度。三者缺一时，要么层级闪烁，要么浮雕法线断裂。
- **版画线条不是视频边缘检测**：Truchet/halftone 距离场按亮度层改变格尺寸和阈值，在层的内部也持续生成程序线面；`outline` 才是靠原视频亮度接近量化边界时压暗的等高线。两条数据路径视觉相似，但一个是填纹，一个是层界。
- **浮雕感由三种假光照叠加**：屏幕高度差法线控制漫反射和 Cubemap 方向，24 轮比较提供两色侧向暗化，量化轮廓再压暗层边；它们都以二维亮度为输入，没有真实表面位移、自遮挡或视差。
- **删层验证**：把 `htPattern` 固定为 1 后，视频分层、彩色侧向阴影、反射和暗轮廓仍在，但连续的三角螺旋版画纹理消失，画面退化成金属 posterize 浮雕；若再去掉 24 轮统计，只保留量化与图案，肖像和线纹仍可辨，但朝两侧压出的彩色厚度感明显消失。
- **输入与数值稳定性边界**：视频与 Buffer 使用 clamp，格外区域趋向中灰；随机纹理 repeat 保证图案可铺开。平坦视频区的 `fwidth=0`、三角顶点的零向量和未钳制 `acos` 都缺保护，移植到不同驱动或精度时可能出现 NaN。
- **视觉相似边界**：它可以像浮雕、雕刻或 AO 着色，但本质是“视频亮度二维高度 + 程序填纹”的媒体重绘。具体肖像素材不是算法的一部分，且源码/素材受 CC BY-NC-SA 与肖像权利边界约束。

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

### 二次复查记录

tripney spears 应放在“媒体输入风格化 -> 视频亮度高度场 -> 程序版画/浮雕重绘”的分支里。它的核心不是画某个具体人物，而是把视频帧转成可计算的高度层，再用 Truchet/halftone 图案、伪 AO 和 cubemap 反射把视频重绘成金属版画。教学时应把算法和肖像素材分开讲。

多 pass 设计很清楚：Buffer A 做横向 5 tap blur，Buffer B 做纵向 5 tap blur，Image 只处理已经平滑过的视频亮度。这个 separable blur 的目的不是纯粹柔化，而是为后续量化、梯度法线和轮廓检测提供更稳定的输入。未平滑的视频边缘会让 `squantize` 的层级闪烁，也会让法线估计产生破碎高光。

Image pass 的学习重点是把灰度当高度。`quantize` 把亮度切成离散浮雕层，`sFloor` 用 `fwidth` 平滑层边，`bsgrad` 从平滑量化结果求屏幕法线。随后 24 次随机方向采样统计邻域是否比当前层更高，得到两组从不同方向来的伪 AO/side lighting。`htPattern` 再在每一层里生成三角 Truchet 线纹，`REFLECTION` 让这些“高度层”有轻微金属反射。

复刻它的最小路径是：自有视频输入 -> 分离模糊 -> 灰度量化 -> 平滑层级梯度 -> 程序填纹 -> 伪 AO/轮廓 -> 可选反射。这样可以避开原视频素材权利风险，同时保留最有价值的风格化流程。

### 质量审计记录

审计结论：这是视频亮度高度场到 halftone/Truchet 浮雕重绘的媒体风格化案例，源码标注 CC BY-NC-SA 3.0，并且具体视频素材权利敏感。它应放在 texture-media/postprocess/rights-sensitive 集合。

教学拆解应按多 pass 流程讲：Buffer A 横向 5 tap blur，Buffer B 纵向 5 tap blur，为 Image 的量化和法线估计提供稳定灰度；Image 用 `quantize/squantize/sFloor` 把亮度切成平滑高度层，`bsgrad` 求屏幕法线，随机方向采样估计伪 AO/side lighting，`htPattern` 在层内生成 Truchet/halftone 线纹，cubemap 只负责轻微金属反射。

质量边界：算法可复用，具体肖像视频不宜复用；buffers 是视频预处理，不是物理模拟反馈。手册中应给出“自有视频 -> blur -> 量化 -> 程序填纹 -> 伪 AO/轮廓”的安全改写路径。
