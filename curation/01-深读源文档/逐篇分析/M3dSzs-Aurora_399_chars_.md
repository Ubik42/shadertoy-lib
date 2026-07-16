# Aurora [399 chars]

```yaml
id: M3dSzs
name: Aurora [399 chars]
author: kishimisu
source_url: https://www.shadertoy.com/view/M3dSzs
local_folder: assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_
thumbnail: assets/love-top-1000/000133-M3dSzs-Aurora_399_chars_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_aurora_blue_noise_cc_by_nc_sa
```

## 简介

一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。

## 视觉理解

画面是强中心光源向四周发散的彩色极光/棱镜光束：中心近白，外围是蓝、橙、紫等光带，带有轻微随机颗粒和体积光感。它是极短代码的视觉实验，重点是 raymarch 近似体积光和 blue noise 抖动。

原始标签包括：raymarching, light, volumetric, prism, rainbow, neon, godray。原始描述说明作者在尝试用 blue noise 和 raymarching 近似 volumetric lights。源码内写明 CC BY-NC-SA 4.0。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：三维向量，xy为像素尺寸
    时间：标量，单位=秒
    蓝噪纹理：采样器，iChannel3，linear+repeat；shader.json声明1024坐标采样，案例目录无PNG副本
输出
    最终颜色：RGBA，44层未归一化加法累积；无独立tone mapping或钳制
核心数据
    射线方向：单位方向，相机/程序空间
    行进距离R：标量，沿射线累计参数；源码未显式初始化
    步长o：标量，由当前半径与每像素固定蓝噪值共同限制
    采样点p：三维位置，先在射线空间构造，再归一到程序纹理空间
    密度形状：标量权重，三角条带与中心填充的混合；可能因未钳制mix权重外插
    累计颜色O：RGBA加法状态，当前像素调用内跨44轮累加；源码未显式初始化

关键子过程
引用 公共逻辑::压缩GLSL中的未初始化状态与循环求值顺序
引用 公共逻辑::固定深度层程序场累积
函数 f构造中心射线(像素: 二维位置, 屏幕尺寸: 二维尺寸) -> 单位方向:
    返回 normalize((2*像素-屏幕尺寸.x, 2*像素.y-屏幕尺寸.y, 屏幕尺寸.y))
函数 f计算程序光束样本(采样点: 三维位置, 半径: 标量, 行进距离: 标量, 时间: 标量) -> RGBA贡献:
    条带 = smoothstep(0.5,0.7, 两组三角函数乘积)
    密度形状 = mix(条带, 1, 0.15/(半径*半径))；权重不钳制，中心附近会外插
    距离渐隐 = smoothstep(5,0,半径)；反向边界按GLSL规范结果未定义
    相位颜色 = 1 + cos(3*行进距离 + (0,1,2,0))
    返回 密度形状*距离渐隐*相位颜色

顶层流程
    [1] 源码直接读取未初始化的O、循环计数u与行进距离R；仅在目标环境把它们视作0时，后续协议才等价于显式清零
    射线方向 = f构造中心射线(当前像素, 屏幕尺寸)
    [2] 在u从0后置递增到44的假设下，固定执行44轮:
        采样点 = R*射线方向；采样点.z -= 2
        半径 = length(采样点)；采样点 /= 0.1*半径
        采样点.xz *= 由cos(0.2*时间+(0,33,11,0))压缩构造的2×2矩阵
        蓝噪值 = texture(iChannel3, 当前像素/1024).r；每轮重复读取同一纹素
        步长 = min(半径-0.3, 0.1*蓝噪值) + 0.1
        R += 步长
        [3] O += 0.05/(0.4+步长) * f计算程序光束样本(采样点, 半径, R, 时间)
    [4] 直接输出O；不按步长或样本数归一，不计算吸收、alpha透射或提前停止
```

### 逻辑梳理

一句话心智模型：从屏幕中心发出射线，用每像素固定蓝噪扰动44个采样层，再把程序条带和RGB距离相位直接相加成彩色体积光。

1. **先承认短码初始化前提。** 单个Image Pass接收像素、时间和iChannel3蓝噪，但`O`、`u`、`R`在第一次读取前都未赋值。只有目标运行环境把这些寄存器视作零时，才得到稳定的44轮与零起点累积；按GLSL规范这是未定义行为，也是移植时首先要显式修复的状态协议。
2. **建立中心射线与固定抖动。** 屏幕坐标按分辨率高度构成单位射线，同一像素始终采样`F/1024`处的同一个蓝噪值。它产出跨像素不同、沿单条射线不变的步进扰动，能错开邻近像素的采样层；案例目录缺少shader.json所指PNG副本，本地运行需外部资源才能复现该效果。
3. **固定44层推进程序空间。** 已有射线、蓝噪和R后，每轮先在射线上构点，向z负方向平移2，再按当前半径缩放并做随时间变化的xz矩阵变换。半径与蓝噪共同给出步长并累加到R；循环没有命中、超距、不透明度或剩余透射率停止，成本固定为44次纹理采样与44次程序场计算。
4. **把条带与相位颜色直接累加。** 变换后的点生成三角条带，`0.15/r²`把中心混向实心，半径渐隐限制远端，`1+cos(3R+通道相位)`把同一强度拆成彩色棱镜。产出的每层RGBA直接加入O，既不乘步长也不递推吸收；中心mix权重未钳制且反向`smoothstep`边界未定义，画面亮度与可移植性都依赖当前实现。
5. **原样输出加法结果。** 44轮后的O没有按样本数归一，也没有tone mapping、最终钳制或独立alpha语义。步数和步长会同时改变曝光；蓝噪缺失时主条带公式仍在，但低步数采样层更容易对齐成径向banding。

### 关键算法

**1. Code-golf 零初始化假设决定循环是否成立。** 这是[压缩 GLSL 中的未初始化状态与循环求值顺序](../公共逻辑/压缩GLSL中的未初始化状态与循环求值顺序.md)的典型后置自增案例。`for(O*=u;u++<44.;)` 同时尝试清空输出并推进计数，`R` 也在首次构点前直接读取。只有假定 `O/u/R` 初始为零时，循环体才恰好执行 44 次；工程改写应写成 `O=0; R=0; for(int i=0;i<44;i++)`，否则结果属于未定义行为。

**2. 固定步数沿射线采样形成短程体积近似。** 它属于[固定深度层程序场累积](../公共逻辑/固定深度层程序场累积.md)的非均匀深度变体。每轮用 `p=R*rd` 构点，`R+=o` 推进。`o=min(r-.3,noise*.1)+.1` 通常落在约 0.1–0.2，但靠近半径边界时可更小；没有根据几何命中停止。蓝噪每像素固定、沿 ray 不变，它扰动的是不同像素的步进相位，不是每步独立随机数。

**3. 程序密度与相位色直接相加。** 两组正弦乘积经 `smoothstep(.5,.7,...)` 生成薄条带，`mix(...,1,.15/r^2)` 的权重未钳制，靠近中心时会外插并强烈放大；`smoothstep(5,0,r)` 在常见实现中形成远端反向渐隐，但 `edge0>edge1` 按 GLSL 规范结果未定义，可移植版应改写为 `1-smoothstep(0,5,r)`。`1+cos(3R+phase)` 将同一强度拆成彩色棱镜。颜色未按步长归一，修改步数或步长会同时改变曝光。

**4. 输出没有独立合成或显示阶段。** RGB 与 alpha 都在同一个 `vec4` 相位式中累加，没有 tone mapping 和最终钳制。把通道 3 替换为常量 0.5 后，主光束和颜色相位仍在，但所有像素采用同一采样相位，会出现更整齐的径向条带；把循环从 44 降到 12 则保留中心构图但显著降低光束连续性和总亮度。

### 难点效果怎样形成

- **中心爆发层**：屏幕射线围绕中心展开，采样点再按 `r*.1` 归一，使同一程序条带沿多条视线重复穿过中心区域。
- **彩色棱镜层**：三个 RGB 相位错开的余弦随累计距离变化，不依赖调色板纹理即可出现蓝、橙、紫交替。
- **低步数去带层**：蓝噪只提供每像素固定的步进偏移，邻近像素不再在相同深度采样，因此规则层带被换成细颗粒。
- **删层验证**：删除 blue-noise 采样并固定 `o` 后，条带密度和相位色公式不变，但低步数采样面在屏幕上对齐，体积光出现明显同心/径向 banding。

## 其他信息

### 可复用技巧

- Blue noise 可直接参与步进扰动，减少短循环体积光的条带感。
- 彩色光束可用距离相位 `cos(R*freq + channelPhase)` 生成，不一定需要调色板纹理。
- 代码 golf 风格适合展示紧凑思路，但改写时建议先拆出 ray setup、step、density 和 color。

### 局限

- 源码高度压缩，变量语义不明显，不适合作为教学模板直接复制。
- 体积光是视觉近似，没有真实散射、遮挡体或能量守恒。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

### 原代码阅读

这是单 Image pass，`iChannel3` 是 blue noise 纹理：`_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png`。源码刻意压缩成 399 字符风格，所有逻辑都在 `mainImage()` 中。

主循环执行 44 次。每步用当前距离 `R` 生成射线点 `p = R * normalize(vec3(F+F-A.xy, A.y))`，将 `p.z` 前移并按距离归一化，再对 `p.xz` 做随时间旋转。步进量 `o` 取 `min(r - .3, texture(iChannel3, F/1024.).r*.1) + .1`，blue noise 给步进和光束边缘提供抖动。

颜色累积来自三部分：`1/(.4+o)` 控制近亮远暗，三角函数组合的 `smoothstep()` 形成条带状体积结构，`1. + cos(R*3. + vec4(0,1,2,0))` 生成彩虹相位。`smoothstep(5., 0., r)` 把远处渐隐，最终得到中心爆发式光束。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 3:texture `_media/media/a/cb49c003b454385aa9975733aff4571c62182ccdda480aaba9a8d250014f00ec.png` | 0:4dfGRr |

### 教学拆解建议

- 前端主题补充 `blue-noise`, `godray`, `code-golf`, `cc-by-nc-sa`。
- 与其它 volumetric light 和 aurora 条目建立交叉引用。
- 可补一版去 golf 的伪代码，方便 AI 生成时引用。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：云、雾、烟与体积积分、火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体。难度 2，定位：案例样本。

学习说明：

一个极短 volumetric godray 参考。它用少量 raymarch 步进、blue noise 抖动和相位色彩函数，快速制造彩色棱镜极光。

学习要点：
- 这篇不是物理极光，而是 compact volumetric godray：低步数 raymarch、blue-noise step jitter、density mask 和相位调色。
- 主循环约 44 步，`R` 是累积距离，`p = R*normalize(...)` 每步构造朝向中心的采样点。
- `iChannel3` blue noise 直接参与步进量 `o`，在不增加大量步数的情况下打散体积条带。
- density 由三角函数和 `smoothstep` 共同组织，模拟棱镜/极光光束，而不是真实散射介质。
- `1.+cos(R*3.+vec4(0,1,2,0))` 让颜色随距离产生彩虹相位，不需要外部调色板。
- 中心亮度依赖 `1/(.4+o)` 类积累，远处由半径 smoothstep 渐隐。
- 源码 CC BY-NC-SA 4.0，教学中应保留授权约束和 blue-noise 输入依赖。

练习方向：
- 第一阶段写去 golf 版本。拆为 `setupRay`、`blueNoiseStep`、`densityMask`、`phaseColor`、`accumulateLight`，先把压缩变量语义还原清楚。
- 第二阶段关闭 blue noise。用固定步长渲染体积光，输出步进位置、density 和累计亮度调试图。
- 第三阶段打开 blue noise。对比 banding、颗粒感和低步数稳定性，说明 `iChannel3` 对紧凑体积光很关键。
- 第四阶段扫描步数。将步数设为 12、24、44、80，记录低步数体积光中 jitter、密度阈值和累积亮度的成本关系。
- 第五阶段拆相位调色。用不同 `cos(R*freq+phase)` 频率生成色带，分别做单色、双色、彩虹棱镜和过饱和版本。
- 第六阶段做无纹理 fallback。用 hash、interleaved gradient noise 或自制蓝噪近似替代 `iChannel3`，方便本地 viewer 缺资源时展示。
- 第七阶段和完整极光对照。把它与非 code-golf 的 `Auroras` 对照，说明一个是 compact volumetric godray，一个是远景薄层极光场景。
- 第八阶段写授权边界。标注它不是物理极光或真实散射；源码 CC BY-NC-SA 4.0 和 blue-noise 输入依赖需要保留。
- 增加去 golf 公式面板。把 399 字变量展开成 ray direction、march distance、step jitter、density、phase color、fade 六个命名阶段，前端可在原始短码和可读伪代码之间切换。
- 做 blue-noise 贡献对照。固定步数下并排显示固定步长、白噪 hash、blue noise 纹理三种结果，突出它对条带、颗粒和边缘稳定性的影响。
- 建单步累积视图。选择第 1/8/24/44 步显示采样点位置、`o` 步长、density、颜色相位和累计亮度，解释短循环如何堆出中心光束。
- 做色相相位实验。调整 `R*freq` 和 `vec4(0,1,2,0)` 相位偏移，记录棱镜、极光、霓虹、过饱和白光四种风格边界。
- 前端展示建议：提供原始短码、展开伪代码、blue-noise compare、step accumulation、phase palette 和 CC BY-NC-SA/纹理依赖提示。

### 二次复查记录

这条应放在“短代码体积光与 blue-noise 抖动”的章节。主循环只有 44 步，但每步都构造一个朝向中心的采样点 `p = R*normalize(...)`，推进距离 `R += o`，再用三角函数、半径衰减和彩色相位累积光。它不是真实极光模拟，而是短循环 godray/prism 视觉公式。

`iChannel3` 的 blue noise 是关键依赖。步进量 `o = min(r-.3, texture(iChannel3,F/1024.).r*.1)+.1` 把蓝噪声引入采样距离，能在短步数下打散体积条带和边缘硬感。对 code-golf 体积 shader 来说，这比增加大量步数更划算。

颜色由 `1.+cos(R*3.+vec4(0,1,2,0))` 做相位分离，`smoothstep(5.,0.,r)` 控制远处消失，中心则靠 `1/(.4+o)` 类项积亮。教学建议先还原为 ray setup、step jitter、density mask、phase color 四段，再讨论如何用 blue noise 优化低步数体积光。源码为 CC BY-NC-SA 4.0。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的短代码体积光/极光案例，应放在 composition.performance-codegolf / compact volumetric light 节点。它不是物理极光或真实体积散射，而是低步数 raymarch、blue-noise 抖动和相位调色的紧凑视觉公式。

教学拆解应先去 golf：主循环约 44 步，按屏幕中心构造采样 ray，`R` 累积前进距离，`o` 同时受半径和 blue-noise texture 控制以打散条带；density 由三角函数与 `smoothstep` 组织，颜色用 `cos(R*3.+channelPhase)` 做彩虹相位，中心亮度由 `1/(.4+o)` 积累。这样可把 399 字代码拆成 ray setup、jittered step、density mask、phase color 四段。

质量边界：强依赖 blue-noise 输入和高压缩变量语义，直接复制不利于教学。手册中应提供展开伪代码，并保留非商业相同方式共享授权约束。
