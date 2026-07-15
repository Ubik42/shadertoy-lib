# My virtual slime molds

```yaml
id: WtBcDG
name: My virtual slime molds
author: michael0884
source_url: https://www.shadertoy.com/view/WtBcDG
local_folder: assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds
thumbnail: assets/love-top-1000/000133-WtBcDG-My_virtual_slime_molds/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_simulation
```

## 简介

My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。

## 视觉理解

My virtual slime molds 是一个黏菌/粒子群落模拟。缩略图中上方是黑色背景里的细长轨迹和洞状网络，下方是青绿色高密度区域，边界不断长出枝状、管状、空洞状结构。

原始标签包括：particles, ca。

原始描述线索：Virtual biological stuff, much slime, so wow *doge.png*

这篇不属于体积渲染或 SDF 场景；它是 packed particle + SPH-like pressure + sensor steering + pheromone/trail 的二维反馈模拟。Image pass 只是把粒子质量和 trail 信息转成颜色。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::像素粒子的邻域汇聚再积分

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    帧号：非负整数
    鼠标：当前位置、按下起点与按下状态，像素空间

输出
    最终颜色：RGBA，显示空间

核心数据
    粒子状态：每纹素一条记录，R=打包局部位置，G=打包速度，B=质量，A=轨迹
    再积分状态：当前帧 Buffer A，已搬运并沉积的位置、速度、质量与轨迹
    受力状态：Buffer B 跨帧状态，当前帧写速度供下一帧 A 搬运

Pass/模块依赖
    Buffer A：读取上一帧 Buffer B，做位置推进与质量再积分
    Buffer B：读取当前 Buffer A，更新压力、转向、重力、鼠标力和边界
    Image：读取当前 Buffer A；绑定的 Buffer B 通道与源码 V() 未参与活动路径

顶层流程
    [1] 历史粒子 = f读取周期打包粒子(受力状态_上一帧, 当前像素, 屏幕尺寸)
    再积分粒子 = f从五乘五邻域再积分质量(
        受力状态_上一帧, 当前像素, 屏幕尺寸, 时间步长=1.5, 扩散宽度=1.3
    )
    再积分粒子.轨迹 = 再积分粒子.质量
    [2] 如果 帧号 < 1：
        再积分粒子 = f在中心圆播种粒子(当前像素, 屏幕尺寸, 半径=0.1*屏幕宽度, 中心质量=2, 外部质量=1e-6)
    再积分状态_当前帧 = f打包粒子到当前纹素(再积分粒子, 当前像素)

    受力粒子 = f读取周期打包粒子(再积分状态_当前帧, 当前像素, 屏幕尺寸)
    如果 受力粒子.质量 != 0：
        [3] 压力 = f从五乘五质量邻域累计排斥(再积分状态_当前帧, 受力粒子)
        [4] 转向力 = f由左右前向轨迹传感器转向(再积分状态_当前帧, 受力粒子, 传感距离=2.5, 传感角=0.4)
        外力 = 压力 + 转向力 + 向下重力
        如果 鼠标按下：外力 += f按按下起点位移生成鼠标拖动力(鼠标, 受力粒子.位置)
        受力粒子.速度 += 外力 * 1.5 / 受力粒子.质量
        [5] 受力粒子.速度 = f处理盒边界并限制速度(受力粒子, 最大速度=1)
    受力状态_当前帧 = f打包粒子到当前纹素(受力粒子, 当前像素)

    可见粒子 = f读取周期打包粒子(再积分状态_当前帧, 当前像素, 屏幕尺寸)
    局部贡献 = f以高斯核重建粒子局部贡献(可见粒子, 当前像素, 尺度=0.75)
    [6] 最终颜色 = f用轨迹余弦色带显示质量网络(局部贡献, 强度压缩=tanh)

关键子过程
    函数 f从五乘五邻域再积分质量(
        历史状态: 上一帧粒子状态,
        目标像素: 二维位置<像素空间>,
        屏幕尺寸: 二维尺寸<像素>,
        时间步长: 标量,
        扩散宽度: 标量<像素>
    ) -> 粒子记录
        对目标像素周围 25 个历史粒子先执行 位置 += 速度 * 时间步长
        计算边长 1.3 方形与目标像素格的覆盖比例
        按沉积质量加权累加位置和速度，再以总质量归一化
```

### 逻辑梳理

一句话心智模型：先把上一帧带速度的粒子质量搬运回像素格，再计算压力和趋轨迹转向供下一帧使用，最后直接显示当前质量网络。

1. **解码每格粒子。** 上一帧 Buffer B 的每个纹素解码出局部位置、速度、质量和轨迹，产出可在像素空间计算的粒子记录。越界整数坐标按屏幕尺寸周期回卷。
2. **搬运并沉积质量。** Buffer A 遍历 `5x5` 邻域，把每个粒子按 `速度 * 1.5` 推进，再按边长 1.3 方形的覆盖比例沉积，产出质量守恒的当前位置和速度均值。
3. **建立初始团块。** 仅第 0 帧在屏幕中心半径 `0.1 * 宽度` 内写质量 2 和随机速度，产出初始粒子团；圆外保留 `1e-6` 微小质量。
4. **计算邻域压力。** Buffer B 读取当前 A 的 `5x5` 质量邻域，产出使高质量区域互相排斥的压力。源码同时计算平均速度，但活动更新没有消费它。
5. **沿轨迹转向。** 粒子在当前速度左右各采样一个前向轨迹值，产出偏向较强轨迹一侧的转向力。重力和鼠标拖动力随后并入同一个外力结果。
6. **约束下一帧速度。** 外力按质量积分到速度，再由复合盒距离边界反射、域外清零和最大速度 1 共同约束，产出当前 Buffer B。这个速度要到下一帧 A 才改变可见位置。
7. **显示青色网络。** Image 只读取当前 A，以高斯核重建局部质量和轨迹，再用余弦色带与 `tanh` 压缩产出最终颜色。当前 B 的通道绑定不参与显示。

### 关键算法

**1. 5x5 守恒式再积分。** `Reintegration` 对 25 个邻格各调用一次 `getParticle`，先推进位置，再由 `distribution` 求粒子方形与目标像素方形的重叠中心和面积比；这一 gather 骨架接入[像素粒子的邻域汇聚再积分](../公共逻辑/像素粒子的邻域汇聚再积分.md)。输入是上一帧 B 的打包粒子，输出是当前 A 的质量加权粒子。它比最近格搬运连续，但只近似守恒：位置保存前被夹到 `[-0.5,0.5]`，边界读取又按 `mod` 回卷。函数入口读取的中心旧粒子随后将位置、速度、质量清零，且 `trailing=0` 清掉旧轨迹，这次预读对正常更新没有贡献。

**2. 初始化属于反馈生命周期。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。初始化发生在已经执行完 25 次邻域再积分之后，条件严格为 `iFrame<1`；中心半径按屏幕宽度衡量，内部质量为 2，外部仍写 `1e-6` 而非真空。删除初始化后没有定义良好的种群初态；把条件扩大到多帧会反复覆盖演化结果。

**3. 压力核与未生效代码。** `Simulation` 再做 25 次整数纹素读取，以 `G(dx)=exp(-dot(dx,dx))` 和 `Pf(rho)=rho.x` 累计排斥力。`Pf` 中第二个“水压” `return` 永远不可达；`avgV` 虽累计并除法归一化，却从未进入速度更新。故真实输出只受质量压力影响，不能把本例描述为启用了水压状态方程或黏性平均。

**4. 双传感器转向。** 当前速度角两侧各偏 `0.4` 弧度、前探距离 2.5 像素，各做一次线性纹理采样读取 A 通道轨迹；两侧值分别沿左右法向以 0.1 系数加力。由于 A 中每帧把轨迹直接设成当前质量，传感器实际追随的是即时密度痕迹，并无长期信息素记忆。删除这一项后，压力、重力和边界仍能移动粒子，但枝条会失去沿既有高密度方向汇聚的偏置。

**5. 复合距离边界与速度稳定。** `border` 合并屏幕内边界、一个屏外旋转盒和退化点状 drain，`bN` 用 4 次距离查询估计法线及边界值；近边界时只消除/反射朝外法向速度，距离为负则速度清零。随后速度乘 `1.01` 并限制长度不超过 1。边界函数不是粒子碰撞的连续求交，高速下稳定性依赖最终限速。

**6. 显示层与状态层分离。** Image 每像素只整数读取一次当前 A，使用粒子位置到该像素的高斯权重缩放 `V/M`，再由质量遮罩和轨迹余弦生成颜色。这对应公共生命周期里的显示派生，但没有改变状态；Buffer B 虽绑定到 Image 的通道 2，源码没有消费它。去掉余弦轨迹色只会变成暗灰密度图，粒子网络及其动力学保持不变。

### 难点效果怎样形成

连续流动来自方形覆盖再分配，而不是一个粒子对应一个自由纹理点；网状自组织来自局部质量压力、左右密度传感和速度正反馈共同作用；容器读感来自距离边界修速；最终青绿“黏菌”外观则由 Image 的高斯局部密度、余弦色和 `tanh` 压缩完成。状态打包、A/B 时序和显示调色是三个独立层次。

删层验证：保留再积分和压力、把 `sense_force` 设为 0，粒子仍会从中心扩散并受边界限制，但不会稳定沿左右传感到的高密度路径转向，细长分支与回路明显减少；只把 Image 的余弦项删掉，则运动和网络拓扑不变，只剩质量驱动的灰色轮廓。把 `distribution` 换成最近像素写入会破坏连续覆盖，运动更容易跳格和断裂。

## 其他信息

### 可复用技巧

- 用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。
- Reintegration 先推进邻居粒子再分配质量，比简单 nearest-pixel 移动更平滑、也更守恒。
- 黏菌 steering 可用前方左右两个 sensor 读取 trail 强度，再施加侧向力。
- 将边界写成 SDF 并用数值法线反弹速度，可快速加入容器或障碍。
- Image pass 与模拟 pass 分离，方便替换渲染风格而不改动力学。

### 局限

- 这是视觉/动力学模拟，不是真实生物黏菌模型。
- 对 feedback 精度、pass 顺序和 float bit packing 支持敏感；部分移动端或降精度路径可能出错。
- 初始粒子只在中心区域播种，长时间形态依赖随机 seed、边界和 trail 参数。
- 代码大量依赖宏和短变量，建议通过状态图学习，不宜逐行照搬。
- no external media dependency detected

### 当前代码阅读

代码结构为 Common + Buffer A + Buffer B + Image，复杂度为 high。Buffer A 做粒子 reintegration/advection，Buffer B 做力和速度更新，Image 渲染当前粒子密度/轨迹。

主要技术归类为：slime mold simulation、packed particle state、conservative reintegration、SPH-like pressure force、pheromone/trail sensing、sensor steering、mouse force injection、border collision、feedback particle system。

- GLSL 行数：368
- GLSL 字节数：8381
- 主要函数名：`Dir`, `G`, `G0`, `Pf`, `Reintegration`, `Rot`, `Simulation`, `V`, `bN`, `border`, `decode`, `distribution`, `encode`, `hash32`, `hsv2rgb`, `mainImage`, `mixN`, `saveParticle`, `sdBox`, `unpack`

- bufferReads: 0
- textureSamples: 0
- loops: 2
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 4
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>2:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 0:buffer /media/previz/buffer00.png | 0:XsXGR8 |

核心链路：

- `Common` 定义粒子结构 `particle{X,V,M}`，其中位置 offset 和速度通过 `pack/unpack` 塞进 float，`M.x` 是质量，`M.y` 是 trail/pheromone。
- `getParticle`/`saveParticle` 在像素格坐标和局部粒子坐标之间转换，允许每个像素保存一份局部粒子状态。
- Buffer A 的 `Reintegration` 遍历周围 5x5 邻域，把邻居粒子按速度推进后用 `distribution` 分配回当前 cell，保持质量/速度的守恒式再积分；首帧在中心圆形区域播种粒子。
- Buffer B 的 `Simulation` 计算 SPH-like pressure force，读取左/右传感器方向的 trail `.w` 来转向，并叠加重力、鼠标拖动力和边界碰撞。
- `border` 用 box SDF 定义边界/障碍，`bN` 估计边界法线，粒子靠近或越界时速度被反射/压制。
- Image pass 从 Buffer A 取粒子，按 `G((pos-x0)/0.75)` 估算当前像素质量和 trail，使用余弦调色和 `tanh` 压缩出青绿色/黑色的黏菌纹理。
- 文件头说明它 fork 自作者自己的 Everflow 和 Paint streams，属于该作者反馈粒子实验链路的一部分。

### 教学拆解建议

- 可与 Biological Particles、Lattice Reaction、Fluid solver 共同整理成“反馈模拟专题”。
- 本地预览应观察动态演化；静态截图只能说明最终纹理，不能说明传感器转向过程。
- 如果做改写实验，优先暴露 `sense_ang`、`sense_dis`、`sense_force`、`border`、`trailing` 等参数。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：参考样本。

学习说明：

My virtual slime molds 是一个二维黏菌反馈系统：粒子被编码在像素中，通过 reintegration 保持连续移动，再通过 trail sensing 和压力/边界力产生自组织网络。它对 AI/人类学习的价值在于“如何把大量粒子状态打包进 texture，并用局部邻域完成稳定传播”。

学习要点：
- 用 float bit packing 存局部位置和速度，可以在 RGBA buffer 中放下较复杂的粒子状态。
- Reintegration 先推进邻居粒子再分配质量，比简单 nearest-pixel 移动更平滑、也更守恒。
- 黏菌 steering 可用前方左右两个 sensor 读取 trail 强度，再施加侧向力。
- 将边界写成 SDF 并用数值法线反弹速度，可快速加入容器或障碍。

练习方向：
- 第一阶段先画状态布局图。明确 RGBA 中哪些位存局部位置 `X`、速度 `V`、质量 `M.x` 和 trail `M.y`，再写 bit packing/解包 debug 视图，确认同一个像素在不同 pass 读写后数值没有明显精度漂移。
- 第二阶段只实现粒子初始化和静态显示。让每个 texel 代表一个局部粒子，输出位置偏移、速度方向和质量，不做移动；这一步用于建立“粒子状态打包在 texture 里”的基本心智模型。
- 第三阶段实现 Buffer A 的 5x5 reintegration。遍历邻域，把邻居粒子按速度推进后用 `distribution` 分配回当前 cell，分别显示质量增减、速度平均和 trail 沉积；重点观察连续移动和质量守恒为何比 nearest-pixel 跳格更稳定。
- 第四阶段加入 Buffer B 的压力和边界。先写 SPH-like pressure，让过密区域产生推开趋势；再把边界写成 SDF，通过数值法线反弹速度，确认粒子群能被容器或障碍约束。
- 第五阶段实现 trail sensing。用前方、左前、右前三个 sensor 读取 trail，计算 steering force；分别调 `sense_ang`、`sense_dis`、`sense_force`，观察系统从团块、树枝、网状管道到过度震荡的变化。
- 第六阶段补衰减和反馈稳定性。给 trail 加扩散/衰减，给速度加阻尼或速度上限，记录哪些参数会导致全部糊成一片，哪些会导致粒子断裂成噪点；这类系统的学习重点是反馈稳定区间。
- 第七阶段分离 Image pass 表现。把密度核、trail 场、速度方向、边界 SDF 和最终青绿色调做成开关，区分“真实模拟状态”“信息素记忆”和“美术渲染层”。
- 最后整理成多 pass 数据流图：Common 打包工具，Buffer A 再积分，Buffer B 模拟力，Image 展示。以后分析粒子反馈类 shader 时，先找状态存储和 pass 时序，再看颜色。

### 二次复查记录

这篇适合放在“packed particle feedback / 黏菌自组织”的高级模拟章节。它不是 cellular automata 的单格规则，也不是普通粒子 splat；它把局部粒子位置、速度、质量和 trail 都塞进 RGBA buffer，再通过 reintegration 和 sensor steering 形成连续流动的黏菌网络。学习它时最重要的是状态打包和两阶段更新。

Common 里定义了粒子状态：`particle{X,V,M}`，其中 `X` 是像素内局部位置，`V` 是速度，`M.x` 是质量，`M.y` 是 trail/pheromone。`encode/decode` 用 `floatBitsToUint/uintBitsToFloat` 把两个 [-1,1] 分量打包进一个 float，因此 RGBA 四通道可以保存比普通颜色更多的物理状态。这是它对工程最有启发的地方，但也解释了为什么它对精度和平台支持敏感。

Buffer A 的 `Reintegration()` 负责守恒式移动。它遍历周围 5x5 邻域，把邻居粒子按速度推进 `P0.X += P0.V*dt`，再用 `distribution()` 计算推进后的粒子覆盖当前 cell 的比例，把质量、位置和速度加权沉积回来。相比直接把粒子写到最近像素，这种再积分能减少断裂和质量跳变，让大群粒子连续流动。

Buffer B 的 `Simulation()` 负责力。它先用邻域质量和 `Pf()` 形成类似 SPH pressure 的排斥/压力力，再用左右传感器读取前方两侧 trail `.w`，通过 `sense_force` 施加转向；还叠加重力、鼠标拖动力和 SDF 边界反弹。边界来自 `border()` 的 box SDF，`bN()` 数值估算法线，所以可以比较方便地改容器或障碍形状。

Image pass 只是可视化当前密度和 trail：按核函数估算像素附近质量，再用青绿色调和 `tanh` 压缩成高对比纹理。手册中可把它和 `Interactive Fluid Simulation` 对照：流体样本是连续场的多通道反馈，本篇是打包粒子的守恒再分配和传感器转向。两者都能产生有机流动，但状态表达完全不同。

### 质量审计记录

审计结论：这是 packed particle feedback、守恒再分配和 sensor steering 组成的黏菌自组织案例，源码没有明确统一许可证。它应放在 systems.simulation-fluid-particles / packed slime mold simulation 节点，而不是普通 Voronoi 或贴图纹理。

教学拆解应分两阶段：Common 用 `floatBitsToUint/uintBitsToFloat` 把局部位置、速度、质量和 trail 打包进 RGBA；Buffer A 的 `Reintegration` 遍历 5x5 邻域，将邻居粒子按速度推进后通过 `distribution` 分配回当前 cell，保持连续移动和质量守恒；Buffer B 的 `Simulation` 再计算 SPH-like pressure、左右 sensor trail steering、鼠标力和 SDF 边界反弹。Image pass 只是把密度和 trail 映射成青绿色纹理。

质量边界：它是视觉/动力学模型，不是真实生物黏菌；对 buffer 精度、pass 顺序和 bit packing 支持敏感。手册中应配状态打包图和 A/B 两阶段更新图。
