# Everflow

```yaml
id: ttBcWm
name: Everflow
author: michael0884
source_url: https://www.shadertoy.com/view/ttBcWm
local_folder: assets/love-top-1000/000133-ttBcWm-Everflow
thumbnail: assets/love-top-1000/000133-ttBcWm-Everflow/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_conservative_sph_like_fluid_musicstream_metadata
```

## 简介

Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 `pack/unpack`、`encode/decode` 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 density 梯度、cubemap 高光和颜色场渲染蓝橙液体。它适合学习 GLSL 中的状态编码、质量守恒和多 pass 流体管线。

## 视觉理解

这是一个保守粒子重积分 / SPH-like 流体案例，蓝橙液体带来自多 buffer 粒子质量、速度、density 场和 cubemap 高光。它应作为“GLSL 中做保守 advection / 粒子流体状态编码”的系统案例学习，不是普通海面、太空背景或体积云。

原始标签包括：particles, ca。

原始描述线索：Water flowing infinitely inside a looped space without gravity I think this shows the fully conservative nature of the algorithm quite well

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::像素粒子的邻域汇聚再积分

输入
    当前像素：二维位置，像素空间，也是粒子单元格坐标
    屏幕尺寸：二维尺寸，单位=像素
    帧号、时间与鼠标：首帧初始化；鼠标xy=当前位置、zw=按下起点
    上一帧Buffer B：RGBA打包粒子状态，线性绑定但以texelFetch整数读取
    cubemap：环境颜色采样器，Image用于高光
    musicstream：绑定到Image通道3，源码未采样
输出
    最终颜色：RGB显示结果；Image未给alpha赋值，alpha未定义
核心数据
    粒子位置：二维位置，像素空间；保存时仅打包相对本格的[-0.5,0.5]
    粒子速度：二维向量，像素/帧的近似量；限制长度不超过1
    粒子属性：二维向量，x=质量，y=染料；存于状态BA
    打包状态：RGBA状态；R=位置位模式，G=速度位模式，B=质量，A=染料
    密度场C：当前帧瞬时Pass产物；RG=中心速度加权值，B=中心质量加权值，A=中心染料加权值

Pass/模块依赖
    Buffer A：上一帧B -> 当前A重积分状态；首帧最终由初始化覆盖
    Buffer B：当前A -> 当前B受力状态，供下一帧A
    Buffer C：当前A -> 当前C近似密度场；刻意没有读取当前B
    Image：当前C + cubemap -> 最终RGB；当前B仅用于死的边界中间量，musicstream未使用

顶层流程
    当前A粒子 = f从邻域汇聚再积分(当前像素, 上一帧Buffer B)
    如果 帧号 < 1: 当前A粒子 = f初始化稀疏随机流(当前像素, 屏幕尺寸)
    当前A = f编码粒子状态(当前A粒子, 当前像素)
    当前B粒子 = f解码粒子状态(f整数回卷读取(当前A, 当前像素), 当前像素)
    如果 当前B粒子.质量 != 0: 当前B粒子 = f计算压力与边界响应(当前B粒子, 当前像素, 当前A, 鼠标)
    当前B = f编码粒子状态(当前B粒子, 当前像素)
    当前C = f按邻粒子覆盖错误累加中心属性(当前像素, 当前A, 邻域=5x5)
    最终颜色 = f用密度梯度与环境高光着色(当前像素, 当前C, cubemap)

函数 f编码粒子状态(
    粒子: 记录<位置、速度、质量、染料>,
    当前格: 二维位置<像素空间>
) -> RGBA状态:
    局部位置 = clamp(粒子.位置 - 当前格, -0.5, 0.5)
    [1] R = f把双分量量化整数转为浮点位模式(局部位置, 量化范围=[-1,1], 级数=65535)
    G = f把双分量量化整数转为浮点位模式(粒子.速度, 量化范围=[-1,1], 级数=65535)
    返回 (R, G, 粒子.质量, 粒子.染料)

函数 f从邻域汇聚再积分(
    目标格: 二维位置<像素空间>,
    历史状态: RGBA状态<上一帧B>
) -> 粒子记录<当前A>:
    声明 累积粒子，但源码未把位置、速度、质量、染料初始化为0
    [2] 对 x偏移=-2..2、y偏移=-2..2，固定25次:
        来源格 = 目标格 + 偏移；整数读取坐标以mod回卷
        来源粒子 = f解码粒子状态(历史状态[来源格], 来源格)
        来源粒子.位置 += 1.5 * 来源粒子.速度
        扩散宽度 = 0.9 + 0.21*smoothstep(0, 0.5/3, 来源粒子.质量)
        重叠中心, 重叠比例 = f求扩散方块与目标格AABB重叠(来源粒子.位置, 扩散宽度)
        按 来源质量*重叠比例 对未初始化的累积字段执行+=
    如果 累积质量 != 0: 按累积质量归一化位置、速度和染料
    返回 累积粒子；首帧之后其严格结果受未定义初值污染

函数 f计算压力与边界响应(...) -> 粒子记录<当前B>:
    合力 = (0,0)；平均速度累积 = (0,0,0)
    [3] 对 当前A的5x5回卷邻域固定25次:
        解码邻粒子，按双方压力、Gaussian距离和相对位置累积中心力
        累积质量加权邻速度；随后计算平均速度
    合力 += 0 * 质量 * (平均速度 - 当前速度)；粘性项实际禁用
    如果 鼠标按下: 合力 += f按按下起点到当前位置施加鼠标力(鼠标, 粒子位置)
    速度 += 1.5 * 合力 / 质量
    [4] 速度 = f用程序边界SDF法线消除向外分量(位置, 速度)
    如果 边界带符号值 < 0: 速度 = (0,0)
    如果 length(速度) > 1: 速度 /= length(速度)
    返回 粒子

函数 f按邻粒子覆盖错误累加中心属性(...) -> RGBA密度场<当前C>:
    [5] 对当前A的5x5邻域读取邻粒子位置作为Gaussian权重，却累加中心粒子的速度、质量和染料
    返回 中心属性乘邻核覆盖和

函数 f用密度梯度与环境高光着色(...) -> RGB颜色:
    [6] 由当前C质量梯度构造法线，以cubemap高光和C.w橙蓝混色生成RGB
    alpha未赋值
    返回 最终RGB
```

### 逻辑梳理

一句话心智模型：把每个像素当作一个打包粒子单元，先从上一帧邻域汇聚质量，再施加压力和边界力，最后把当前A的近似密度梯度解释成有环境高光的彩色流体。

1. **解码跨帧粒子状态。** 上一帧B的R/G不是普通浮点数，而是位置和速度量化整数的浮点位模式，BA则直接保存质量与染料。Buffer A用整数`texelFetch`读取并解码这些字段，得到像素空间粒子记录；格式转换、过滤或NaN位型都可能破坏该协议。
2. **汇聚推进后的邻粒子。** A固定检查回卷5x5邻域，先把每个来源位置推进`1.5*速度`，再按扩散方块与目标格的重叠面积沉积质量、动量和染料。算法意图产出保守重积分状态，但源码局部粒子未清零就执行`+=`，所以首帧初始化覆盖之后，正常帧结果仍受未定义初值污染。
3. **建立首帧条件。** 第0帧在完整汇聚之后覆盖当前A：20%像素得到质量1、随机速度和染料，其余像素质量为`1e-6`且静止。该确定覆盖让首帧输出可用，却没有修复后续帧重积分局部变量的未初始化缺陷。
4. **计算压力与边界响应。** 当前A进入B后，非零质量粒子再遍历5x5邻域，以Gaussian压力中心力和鼠标力更新速度；粘性乘数固定为0，重力也被注释。随后程序SDF消除向外速度、在负侧清零，并把长度限制到1，产出供下一帧A读取的当前B。
5. **生成带实现错误的密度场。** C读取当前A，用邻粒子位置决定每个Gaussian权重，却把中心粒子的速度、质量和染料乘这些权重反复累加。产出的C因此是“中心属性乘邻核覆盖和”，不是邻域质量与动量的严格汇总；当前B的受力结果也要到下一帧才间接影响它。
6. **解释为可见颜色。** Image从当前C质量的x/y差分构造法线，cubemap产生高光，C.z控制可见度，C.w控制橙蓝混色。绑定的当前B只参与最终未使用的边界中间量，musicstream完全未采样，输出alpha也未赋值，因此有效闭环只到RGB。

### 关键算法

**1. 两向量位打包。** `pack()` 将 `[-1,1]` 量化到 `0..65534`，以基数 65535 合成 uint，再位转为 float；位置保存前先限制为相对当前 texel 的 `[-0.5,0.5]`，速度由模拟限长。该方案依赖浮点纹理原样保留位模式，NaN 位型、格式转换或过滤采样都可能破坏数据，因此状态读取使用 `texelFetch`。

**2. 5x5 保守重积分。** `Reintegration()` 固定检查 25 个来源单元，把每个移动后扩散方块与目标像素求 AABB 交集，以面积比例分配质量，再按质量归一化位置、速度和染料；公共 gather 骨架见[像素粒子的邻域汇聚再积分](../公共逻辑/像素粒子的邻域汇聚再积分.md)。A 读取上一帧 B、B 再读取当前 A 的闭环可对照[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。理论骨架守恒，但源码中的局部 `particle P;` 未先清零就执行 `+=`，严格 GLSL 下累积初值未定义；可靠实现必须初始化所有字段。

**3. SPH-like 压力中心力。** `Simulation()` 固定读取 25 个邻粒子，以 `Pf(M)` 计算密度相关压力，再乘 Gaussian 距离和相对位置累积力。平均速度虽被计算，粘性项系数却是 `0.*...`，因此当前版本没有实际粘性；所有像素首帧质量至少为 `1e-6`，都会进入模拟。

**4. 鼠标与 SDF 边界。** 鼠标力使用 `(iMouse.xy-iMouse.zw)/10`，即当前位置相对按下起点，不是上一帧拖动速度。`bN()` 四次采样边界 SDF 得法线与距离，靠边时消除指向外部的速度，`N.z<0` 时直接清零，最后限速。没有重力，作品的循环流主要来自初始速度和压力。

**5. 密度 Pass 的中心属性错误。** C 的循环正确读取邻粒子 `P0.X` 决定核权重，却累加 `vec4(P.V,P.M)`，其中 P 是中心粒子；若意图汇总邻居，应使用 `P0.V/P0.M`。因此当前 C 更像“中心属性乘邻核覆盖和”，不是严格的邻域质量/动量汇总。

**6. 密度梯度着色与死通道。** Image 从 C 的 z/w 差分构造 `grad`，仅用 `grad.xz` 即质量 z 的 x/y 梯度生成法线，cubemap 给高光；C.z 控制可见度，C.w 控制橙蓝混色。B 粒子只用于计算最终未使用的 `bord/specularb`，musicstream 完全未采样，输出 alpha 也未赋值。

### 难点效果怎样形成

- **连续流带：** A 把移动粒子的质量和动量按像素覆盖重积分，B 再施加压力，使状态不会像普通回采样颜色那样迅速丢失质量。
- **循环空间：** 所有粒子邻域读取按分辨率取模，流体可从一边回到另一边；程序边界只在内部局部改变速度。
- **蓝橙材质：** C.w 的染料标量决定 hue 混合，C.z 的质量决定透明感，高频质量梯度提供 cubemap 高光法线。
- **压缩状态：** 两个完整二维向量被塞进两个 float，给质量和染料留下 z/w 通道。
- **删层验证：** 删除系数为零的粘性表达式不会产生任何画面变化；把 C 中的中心 `P` 替换为邻居 `P0` 会改变密度、染料和速度聚合，说明该处是实现差异而非单纯调色。

## 其他信息

### 可复用技巧

- AABB 覆盖比例可把移动单元重新分配到规则格，并按质量归一化动量与属性。
- 位打包能扩展 RGBA 状态容量，但必须配合无过滤浮点存储和精确读取。
- 模拟、密度重建与最终材质分 Pass，便于分别检查守恒、压力和显示。

### 局限

- 重积分累积器未初始化，C 又使用中心粒子属性，结果依赖驱动容错且偏离预期守恒聚合。
- 粘性与重力系数均为零，Image alpha 未写，多个通道和边界中间量是死逻辑。
- musicstream 元数据存在但源码未采样；真正的外部视觉依赖只有本地 cubemap。

### 原有代码阅读

代码结构初判为 multi-buffer renderer，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；volumetric-rendering: volumetric rendering；lighting-materials: lighting / material shading；temporal-feedback: temporal feedback / accumulation；simulation: simulation / iterative state；audio-reactive: audio / sound reactive；texture-sampling: texture / media sampling。

- GLSL 行数：380
- GLSL 字节数：8941
- 主要函数名：`Dir`, `G`, `G0`, `Pf`, `Reintegration`, `Rot`, `Simulation`, `V`, `bN`, `border`, `decode`, `distribution`, `encode`, `hash32`, `hsv2rgb`, `mainImage`, `mixN`, `saveParticle`, `sdBox`, `unpack`

- bufferReads: 0
- textureSamples: 1
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:cubemap /media/a/550a8cce1bf403869fde66dddf6028dd171f1852f4a704a465e1b80d23955663.png<br>2:buffer /media/previz/buffer01.png<br>1:buffer /media/previz/buffer02.png<br>3:musicstream https://soundcloud.com/stellardrone/stellardrone-eternity | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |
| Buffer C | buffer | `buffer_c.glsl` | 0:buffer /media/previz/buffer00.png | 0:4sXGR8 |

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Everflow 是一个保守粒子重积分 / SPH-like 流体案例。Common 用 `pack/unpack`、`encode/decode` 把粒子局部位置和速度压进 float；Buffer A 做 reintegration，Buffer B 根据压力、边界和鼠标力更新速度，Buffer C 汇总 density，Image pass 根据 density 梯度、cubemap 高光和颜色场渲染蓝橙液体。它适合学习 GLSL 中的状态编码、质量守恒和多 pass 流体管线。

学习要点：
- `pack/unpack` 和 `encode/decode` 可把粒子局部位置、速度和质量压进普通 float buffer。
- Reintegration pass 先把邻域粒子沿速度推进再按 overlap distribution 重沉积，是保持质量连续性的核心。
- Simulation pass 中把压力、边界法线和鼠标力分开处理，便于单独调试流体行为。
- Density pass 单独汇总质量/速度，让最终渲染只关心密度梯度、法线和 cubemap 高光。

练习方向：
- 第一阶段实现最小状态编码。把粒子局部位置、速度和质量编码进 RGBA/float，先写 `pack/unpack`、`encode/decode` 调试视图，并循环 300 帧检查数值漂移、溢出和边界跳变。
- 第二阶段做初始化和重置规则。明确第一帧、分辨率变化、鼠标重置时状态如何生成，输出粒子分布、质量和速度三张图，避免后续流体问题其实来自初始化。
- 第三阶段单独实现 reintegration pass。把邻域粒子沿速度推进后按 overlap distribution 重新沉积，并显示每个像素的输入质量、输出质量和质量差，验证保守性来自重沉积。
- 第四阶段实现 simulation pass。分别加入压力项、邻域速度、边界 SDF 法线和鼠标力，每次只开一个力，用速度方向/长度调试图观察它对流场的贡献。
- 第五阶段建立边界与交互。用简单圆形或盒形 SDF 替代复杂边界，检查压力在边界附近的反弹、堆积和漏液，再加入鼠标力测试局部扰动。
- 第六阶段做 density 汇总。Buffer C 单独汇总邻域质量和速度，输出 density、gradient、速度方向和颜色标记；Image pass 只根据这些场算法线、折射感、cubemap 高光和蓝橙调色。
- 第七阶段测试反馈顺序。故意交换 Buffer A/B/C 顺序、减少反馈帧数、清空历史状态，观察流体断裂、质量丢失和高光不稳定，建立多 pass 状态依赖的直觉。
- 第八阶段做关闭项对照。无边界、无鼠标、无 cubemap、低帧数、低精度编码五种版本分别截图；结论写清 musicstream 元数据不是视觉依赖，关键是状态编码、反馈顺序、保守重积分和足够帧数。

### 原有其他信息

### 可复用技巧

- `pack/unpack` 和 `encode/decode` 可把粒子局部位置、速度和质量压进普通 float buffer。
- Reintegration pass 先把邻域粒子沿速度推进再按 overlap distribution 重沉积，是保持质量连续性的核心。
- Simulation pass 中把压力、边界法线和鼠标力分开处理，便于单独调试流体行为。
- Density pass 单独汇总质量/速度，让最终渲染只关心密度梯度、法线和 cubemap 高光。
- musicstream 声明没有进入源码采样，真正依赖的是多 buffer 顺序、足够帧数和 cubemap。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 二次复查记录

- 复查日期：2026-07-03
- 复查结论：这是一个保守粒子/流体模拟，不是普通水面 shading。它 fork 自 Paint streams，但核心更偏“粒子状态在 buffer 中重积分 + 压力/边界约束 + 密度渲染”。
- Pass 分工：Common 定义 `particle`，用 `pack/unpack`、`encode/decode` 把位置和速度压进 float；Buffer A 执行 `Reintegration()`，把上一阶段邻域粒子的分布重新沉积到当前像素；Buffer B 执行 `Simulation()`，根据 `Pf()`、邻域压力、速度和边界 SDF 更新粒子；Buffer C 汇总邻域质量/速度生成 density buffer；Image pass 从 density 计算法线、折射感和 cubemap 高光。
- 预览缺口：metadata 中有 musicstream，导致 资源缺口；当前源码未采样 `iChannel3` / `ch3`，主要依赖多 buffer 迭代稳定。真正的预览风险是帧数不足、buffer 顺序错误或分辨率变化导致粒子状态无法稳定循环。
- 可复用价值：适合作为“GLSL 中做保守 advection / SPH-like fluid”的教学案例。AI 复用时应保留 state encode/decode、reintegration/simulation/density 三阶段，而不是只拷贝最终 Image pass 的颜色混合。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为保守粒子重积分 / SPH-like 流体案例，不是普通水面、raymarch 场景或体积云。缩略图中的蓝橙液体带来自粒子质量/颜色场和 cubemap 高光，当前没有本地样张，需要用长帧反馈验证稳定循环。
- 技术定位：Common 用 `pack()` / `unpack()` / `encode()` / `decode()` 把粒子局部位置和速度压进 float；Buffer A 的 `Reintegration()` 把邻域粒子沿速度推进后按 overlap distribution 重新沉积，保持质量守恒；Buffer B 的 `Simulation()` 用 `Pf()`、邻域压力、边界法线和鼠标力更新速度；Buffer C 汇总邻域质量/速度生成 density；Image 根据 density 梯度算法线、采 cubemap 做反射高光，并用 `rho.w` 在橙/蓝之间着色。
- 运行依赖判断：shader.json 声明了 musicstream ch3，但源码没有采样 `iChannel3` / `ch3`；音乐不是模拟或渲染依赖。真正依赖的是 Buffer A/B/C 的反馈顺序、足够帧数和 cubemap 反射资源。
- 学习拆解建议：分别可视化 Buffer A reintegration 后的 `P.M.x` 质量、Buffer B 速度方向、Buffer C density 和 Image 最终高光；练习时先关闭边界 SDF 或鼠标力，观察保守重积分如何维持流体连续性。
