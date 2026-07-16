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

### 整体流程伪代码

```text
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    Buffer B.iChannel0：采样器，当前帧 Buffer A 的 RGBA 源图，linear+clamp
    Image.iChannel0：采样器，当前帧 Buffer B 的 RGBA CRT 图，linear+clamp
    Image.iChannel1：采样器，当前帧 Buffer A；源码未读取的死绑定
输出
    最终颜色：RGBA，经验显示空间；RGB 与 alpha 都可能大于 1
核心数据
    源图_当前帧：RGBA，Buffer A 解析生成，范围被钳到 0..1
    CRT图_当前帧：RGBA，Buffer B 写入；RGB 经过屏幕模拟，alpha 沿用左侧源样本
    弯曲坐标：二维位置，中心化屏幕空间，约为 -1..1，越界仍会采样
    累计模糊：RGBA，加权和，未按权重归一化

Pass/模块依赖
    Buffer A：当前帧无输入 -> 源图_当前帧
    Buffer B：读取源图_当前帧 -> CRT图_当前帧
    Image：读取 CRT图_当前帧；声明但不读取源图_当前帧 -> 最终颜色
    三个 Pass 均无上一帧反馈；执行顺序为 Buffer A -> Buffer B -> Image

顶层流程
    Buffer A:
        [1] 投影坐标 = (当前像素 - 屏幕尺寸 * (0.53, 0.58)) * 二维变换矩阵
        源图_当前帧 = 未定义输出值 * 0
        对 弧层 从 1 到 10，固定执行 10 次且无提前停止:
            [2] 极坐标 = 投影坐标 / (屏幕尺寸 + 屏幕尺寸 - 投影坐标).y
            角相位 = atan(极坐标.y, 极坐标.x) * ceil(弧层 * 0.2) + 时间相位
            源图_当前帧 += f计算短弧颜色(极坐标, 角相位, 弧层, 屏幕尺寸)
        源图_当前帧 = clamp(源图_当前帧, 0, 1)

    Buffer B:
        有符号坐标 = 当前像素 / 屏幕尺寸 * 2 - 1
        [3] 弯曲坐标 = 有符号坐标 * (1 + (dot(有符号坐标, 有符号坐标) - 1) * 0.08)
        像素坐标_弯曲 = (弯曲坐标 * 0.5 + 0.5) * 屏幕尺寸
        暗角权重 = pow(max(1 - 弯曲坐标.x², 0) * max(1 - 弯曲坐标.y², 0), 0.4)
        [4] 掩模格坐标 = 像素坐标_弯曲 / 12
        交错偏移 = (0, fract(floor(掩模格坐标.x) * 0.5))
        量化采样点 = floor(掩模格坐标 + 交错偏移) * 12
        偏色样本 = f采样源图左右位置并替换绿色通道(源图_当前帧, 量化采样点, 偏移=2像素)
        [5] 子像素编号 = mod(floor(掩模格坐标.x * 3), 3)
        CRT图_当前帧 = f应用RGB子像素软边框(偏色样本, 子像素编号, 掩模格坐标, 交错偏移)
        CRT图_当前帧.rgb *= 暗角权重 * (1 + 0.03 * cos(像素坐标_弯曲.x / 60 + 时间 * 20))

    Image:
        累计模糊 = (0, 0, 0, 0)
        采样向量 = (16 / sqrt(32), 0)，单位=像素
        [6] 对 样本号 从 0 到 31，固定执行 32 次且无提前停止:
            采样向量 = f按黄金角旋转向量(采样向量)
            采样坐标 = (当前像素 + 采样向量 * sqrt(样本号)) / 屏幕尺寸
            累计模糊 += f采样当前帧CRT图(采样坐标) * (1 - 样本号 / 32)
        [7] 最终颜色 = 累计模糊 * (3 / 32) + f采样当前帧CRT图(当前像素 / 屏幕尺寸) * 0.5

函数 f计算短弧颜色(
    极坐标: 二维位置<程序图案空间>,
    角相位: 标量<弧度>,
    弧层: 标量<1..10>,
    屏幕尺寸: 二维尺寸<像素>
) -> RGBA颜色<经验工作空间>
    返回 反比环半径衰减 * clamp(cos(角相位), 0, 0.1) * 四通道余弦色
```

### 逻辑梳理

一句话心智模型：先生成彩色弧线源图，再把它离散成弯曲的 RGB 子像素屏幕，最后对整张当帧屏幕做不归一化圆盘扩散。

1. **生成待处理源图。** Buffer A 消费当前像素、分辨率和时间，把坐标投影后固定叠加 10 层短弧，产出被钳到 `[0,1]` 的当前帧 RGBA 源图。清零写成 `O *= 0`，因此严格平台上未定义的 `out` 初值仍可能污染后续结果。
2. **建立曲面屏幕坐标。** Buffer B 消费源图对应的输出像素位置，先把中心化坐标按半径平方弯曲，并由弯曲坐标到边界的余量产生暗角权重。弯曲坐标随后转回像素空间，供点阵采样使用。
3. **量化并制造通道错位。** 上一步的弯曲像素坐标被吸附到 12 像素格，奇偶列再错开半格；Buffer B 从格点左右各采一次源图，以左样本的红蓝和右样本的绿色组成偏色样本。该结果是廉价色差，不是物理色散。
4. **写出 CRT 点阵。** 偏色样本继续按水平三等分选择红、绿或蓝子像素，并乘解析软边、暗角和只随 x 变化的时间脉冲，产出当前帧 CRT 图。脉冲表现为移动竖向亮带，并非 y 向扫描线。
5. **扩散整张 CRT 图。** Image 消费当前帧 CRT 图，在约 16 像素圆盘内固定采 32 个黄金角位置，再读取一次中心样本，产出未归一化的 RGBA 加权和。声明的 Buffer A 通道 1 不参与这一步。
6. **形成最终显示结果。** 模糊和与中心样本直接相加，不做亮度阈值、颜色空间转换或能量归一化，所以点阵、暗部和 alpha 都会扩散并被整体放大。整个链只依赖同一帧，没有历史状态、速度向量或多时刻采样。

### 关键算法

**1. 极简源图投影。** Buffer A 把像素相对 `(0.53,0.58)` 分辨率位置平移，再乘 `mat2(1,-1,2,2)`。循环内部还使用 `p/(r+r-p).y` 的透视式分母形成弧线尺度变化。源图不采纹理，成本主要是 10 轮三角函数。`O *= 0` 试图清空 `out` 参数，但 `out` 参数进入函数时未初始化，零乘未定义值在严格平台上仍可能传播 NaN；可靠写法应显式 `O=vec4(0)`。

**2. 十层环衰减弧线。** `for(float i=0.,a; i++<1e1; O += ...)` 的循环体为空，真正累加发生在更新表达式，共执行 10 次；源码注释写“300 times”与实际常量 `1e1` 不符。每层用径向距离与层号之差作为反比衰减，用窄范围 `clamp(cos(a),0,.1)` 截出短弧，再用四通道余弦着色。变量 `a` 在同一长表达式中赋值后复用；GLSL 对复杂表达式操作数求值顺序的可移植性有限，这是 code-golf 写法的另一平台边界。末尾把 RGBA 全部钳到 `[0,1]`。

**3. 桶形曲率与解析暗角。** `uv *= 1+(dot(uv,uv)-1)*0.08` 让中心附近略收缩、角落因半径平方增大而外扩，再以 `edge=max(1-uv²,0)` 的 xy 乘积做 `pow(...,0.4)`。超出曲面边界时暗角为零，但 Buffer B 仍会执行纹理读取，采样器的 clamp 模式决定边界颜色。

**4. 12 像素量化采样与两次色差读取。** `floor(coord+cell_offset)*12` 把连续弯曲坐标吸附到掩模格角点，奇数列通过 y 偏移形成交错排列。第一次在 `mask_coord-(2,0)` 读取 RGBA，第二次在 `+(2,0)` 只替换绿色，所以红蓝来自左样本、绿色来自右样本。每像素固定 2 次当前帧 Buffer A 线性采样；它是通道错位，不是色散物理模型。alpha 沿用第一次样本，后续 RGB 掩模不修改 alpha。

**5. 解析 RGB 子像素与脉冲。** `mod(floor(subcoord.x),3)` 轮换 one-hot 的红、绿、蓝向量并乘 3 维持平均亮度，`1-cell_uv²*0.8` 给每个子像素软边。`MASK_INTENSITY=1` 时未选通道被乘到零。最后的余弦只依赖 `pixel.x` 和时间，形成竖向亮度带横向移动，并不是逐扫描线的 y 向 scanline，也不是 VCR 同步故障。

**6. 黄金角圆盘采样核。** 本例接入[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)的不归一化圆盘路线。Image 循环固定 32 轮，每轮将向量乘近似黄金角旋转矩阵，半径按 `16*sqrt(i/32)` 增长，使样本在圆盘面积上较均匀分布。权重 `1-i/32` 随半径降低；`i=0` 仍在中心采一次。每个像素 32 次 Buffer B 线性采样，没有硬件双线性 tap 合并、mip 层、前后景深度或时间积分。

**7. 未归一化 Bloom 与 alpha 语义。** 循环权重总和是 `16.5`，乘 `BLOOM_GLOW/32=3/32` 后为 `1.546875`，再加中心 `0.5`；常量输入最终放大到 `2.046875`，所以这不是保持能量的模糊平均。Bloom 对 `vec4` 累加，若 Buffer B alpha 恒为 1，最终 alpha 同样约为 `2.046875`，没有 clamp 或重置。Image 通道 1 的 Buffer A 是死绑定，完整管线每输出位置的 shader 采样预算为 Buffer B 的 2 次加 Image 的 33 次；Buffer A 为 0 次纹理读取。

### 难点效果怎样形成

CRT 观感来自“曲面坐标 + 大像素格量化 + RGB 子像素掩模 + 两点色差 + 暗角与脉冲”，Image 的圆盘卷积只在这些结构之后扩大亮部。它不同于 VCR：没有行同步撕裂、磁带噪声或反馈故障；也不同于运动模糊：32 个样本来自同一当前帧的空间邻域，没有时间维度。

若删除 Image 的 32 次邻域循环、只保留中心样本，曲率、RGB 点阵、色差、暗角和移动脉冲都会保持清楚，但亮部周围的软扩散消失。若反过来删除 Buffer B 的 `mask_color` 乘法，桶形屏幕、暗角、脉冲和 Bloom 仍在，最能识别 CRT 的三色子像素点阵会消失，画面更像普通曲面显示器后期。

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

### 二次复查记录

这条应放在“后处理管线拆 pass 教学”的章节。Buffer A 只是源图案生成器，负责提供高亮彩色内容；Buffer B 才是 CRT 核心，负责曲率、暗角、子像素 mask、色差和横向 pulse；Image pass 最后做 bloom。三个 pass 的职责分离很适合前端展示中间结果。

Buffer B 的 CRT 逻辑可以拆成四块。第一，`uv *= 1+(dot(uv,uv)-1)*SCREEN_CURVATURE` 做桶形屏幕曲率；第二，`pow(edge.x*edge.y, SCREEN_VIGNETTE)` 压暗边缘；第三，`subcoord = coord*vec2(3,1)` 和 `mod(floor(subcoord.x),3)` 生成 RGB 子像素 mask；第四，左右偏移采样制造 chromatic aberration。

Image pass 的 bloom 用 golden-angle 旋转采样 32 个点，把 CRT 之后的亮部继续扩散。教学时要说明 Buffer A 可以替换为任意游戏/视频源，这条的可复用价值在 Buffer B 和 Image 的后处理结构，而不是源图案本身。当前 Image 声明了未使用的 Buffer A 输入，也应作为文档中的小瑕疵记录。

### 质量审计记录

审计结论：这是多 pass CRT 后处理教程，应放在 material.postprocess-color / crt display pipeline 节点。它的可复用价值在 Buffer B 的屏幕模拟和 Image 的 bloom，而不是 Buffer A 的演示图案。

教学拆解应按 pass 拆：Buffer A 只生成高亮彩色源图；Buffer B 先做桶形屏幕曲率和边缘暗角，再用 `subcoord = coord*vec2(3,1)` 与 `mod(floor(subcoord.x),3)` 生成 RGB 子像素 mask，并通过左右偏移采样制造 chromatic aberration，最后叠横向 pulse；Image pass 用 golden-angle 32 点采样做 bloom，让 CRT 之后的亮部继续扩散。这个结构适合展示“源画面 -> 显示器模拟 -> 发光扩散”的后处理管线。

质量边界：当前源码未见明确开源许可证，Image 还声明了未使用的 Buffer A 输入。手册中应把它和 VCR distortion 区分：CRT 偏显示器采样结构，VCR 偏模拟信号故障。
