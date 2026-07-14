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
函数 f缓冲区A(输出源图, 像素坐标):
    [1] 投影坐标 = (像素坐标 - 分辨率 * (0.53, 0.58)) * 变换矩阵
    输出源图 = 零颜色
    [2] 对 弧层 从 1 到 10:
        极坐标 = 投影坐标 / (分辨率 + 分辨率 - 投影坐标).y
        角相位 = f极角(极坐标) * f向上取整(弧层 * 0.2) + 时间相位
        输出源图 += f弧线遮罩(角相位) * f环半径衰减(极坐标, 弧层) * f彩色余弦(角相位, 弧层)
    输出源图 = f钳制(输出源图, 0, 1)

函数 f缓冲区B(输出屏幕图, 像素坐标):
    有符号坐标 = 像素坐标 / 分辨率 * 2 - 1
    [3] 弯曲坐标 = 有符号坐标 * (1 + (f点积(有符号坐标, 有符号坐标) - 1) * 0.08)
    像素空间坐标 = (弯曲坐标 * 0.5 + 0.5) * 分辨率
    暗角 = f幂(f最大值(1 - 弯曲坐标.x², 0) * f最大值(1 - 弯曲坐标.y², 0), 0.4)
    [4] 掩模格坐标 = 像素空间坐标 / 12
    交错偏移 = (0, f小数部分(f向下取整(掩模格坐标.x) * 0.5))
    量化采样点 = f向下取整(掩模格坐标 + 交错偏移) * 12
    偏色样本 = f采样(当前帧缓冲区A, (量化采样点 - (2,0)) / 分辨率)
    偏色样本.g = f采样(当前帧缓冲区A, (量化采样点 + (2,0)) / 分辨率).g
    [5] 子像素编号 = f余数(f向下取整(掩模格坐标.x * 3), 3)
    屏幕图 = f应用三色子像素边框(偏色样本, 子像素编号, 掩模格坐标, 交错偏移)
    输出屏幕图 = 屏幕图 * 暗角 * (1 + 0.03 * f余弦(像素空间坐标.x / 60 + 时间 * 20))

函数 f图像输出(输出颜色, 像素坐标):
    累计模糊 = 零颜色; 采样向量 = (16 / f平方根(32), 0)
    [6] 对 样本号 从 0 到 31:
        采样向量 = f黄金角旋转(采样向量)
        采样坐标 = (像素坐标 + 采样向量 * f平方根(样本号)) / 分辨率
        累计模糊 += f采样(当前帧缓冲区B, 采样坐标) * (1 - 样本号 / 32)
    [7] 输出颜色 = 累计模糊 * (3 / 32) + f采样(当前帧缓冲区B, 像素坐标 / 分辨率) * 0.5
```

### 逻辑梳理

1. Buffer A 当前帧直接生成十层彩色弧线，不读通道或历史；它只是待处理源画面，不属于 CRT 显示器模型。
2. Buffer B 当前帧通道 0 读取 Buffer A，先把屏幕坐标弯成桶形，并从弯曲后的边界距离得到暗角。
3. 弯曲坐标转回像素空间后按 12 像素格量化，奇偶列垂直错半格；每个输出像素固定读取 Buffer A 两次，左右 2 texel 的不同采样组成低成本色差。
4. 每格在水平方向再划成 RGB 三个子像素，解析生成彩色掩模和软边框，然后乘暗角与横向时间脉冲，写入 Buffer B。
5. Image 当前帧通道 0 读取 Buffer B，用 32 个黄金角螺旋位置采集半径约 16 像素的邻域，再额外读取一次中心样本。
6. Image 声明的通道 1 是当前帧 Buffer A，但源码完全不读取；三 Pass 没有上一帧反馈、速度向量或多时刻采样。
7. 最终 Bloom 不做亮度阈值、颜色空间转换或归一化，CRT 后的全部 RGB 与 alpha 都一起扩散并加亮。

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
