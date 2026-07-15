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

函数 f解码粒子(纹素值, 纹素坐标):
    [1] 位置 = f解包float位模式(纹素值.x) + 纹素坐标
    速度 = f解包float位模式(纹素值.y)
    返回 (位置, 速度, 质量与染料=纹素值.zw)

函数 f保守重积分(上一帧B, 目标像素):
    累积粒子 = 零状态
    [2] 对 邻域偏移 属于 -2到2 的5x5:
        邻粒子 = f解码粒子(上一帧B, 目标像素+偏移)
        邻粒子位置 += 邻粒子速度 * 1.5
        重叠中心, 重叠比例 = f粒子扩散方块与目标像素AABB相交分布()
        按 邻质量*重叠比例 累加位置、速度、染料与质量
    如果总质量非零: 按总质量归一化位置、速度、染料
    返回 累积粒子

函数 f模拟单元(当前A粒子, 当前像素):
    [3] 对 邻域偏移 属于 -2到2 的5x5:
        邻粒子 = f读取当前A()
        按Gaussian距离与双方压力累积中心力，并累积平均速度
    鼠标按下时加入从点击起点到当前位置的拖动力
    速度 += 合力 * 1.5 / 质量
    [4] 用程序边界SDF法线消除向外速度；边界内部令速度为零；速度限长到1
    返回 粒子

函数 f每帧管线():
    当前A = f保守重积分(上一帧B)
    首帧时20%像素写质量1随机流，其他像素写1e-6质量
    当前B = f模拟单元(当前A)
    [5] 当前C在5x5邻域按邻粒子位置Gaussian覆盖累积速度、质量与染料
    [6] Image由当前C质量梯度构造法线，采样cubemap高光，并用C.w在橙蓝间调色
```

### 逻辑梳理

1. Common 把粒子相对位置和速度各量化为两个 16 位整数，再通过 `uintBitsToFloat` 压入 R/G；B/A 保存的 `zw` 是质量与染料标量。
2. Buffer A 读取上一帧 B，在 5x5 周期邻域中先积分每个来源粒子位置，再按方块重叠比例把质量、动量和染料重分配到当前像素。
3. Buffer B 读取当前 A，对每个非零质量粒子遍历 5x5 邻域，计算压力中心力、鼠标力和程序 SDF 边界响应，再把速度限制到 1。
4. `texel()` 对坐标取 `mod(p,R)`，A/B 的所有邻域访问都是环绕的；边界 SDF 另外在域内构造障碍与约束。
5. Buffer C 读取当前 A 而非 B，用 5x5 邻粒子位置决定 Gaussian 覆盖，但实际累加的是中心粒子 P 的速度、质量和染料。
6. Image 读取当前 C 与 cubemap；声明的当前 B 和 musicstream 通道不影响最终有效颜色，边界相关中间量也未进入输出。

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
