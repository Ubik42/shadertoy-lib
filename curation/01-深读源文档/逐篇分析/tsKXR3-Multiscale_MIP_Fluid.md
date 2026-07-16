# Multiscale MIP Fluid

```yaml
id: tsKXR3
name: Multiscale MIP Fluid
author: cornusammonis
source_url: https://www.shadertoy.com/view/tsKXR3
local_folder: assets/love-top-1000/000698-tsKXR3-Multiscale_MIP_Fluid
thumbnail: assets/love-top-1000/000698-tsKXR3-Multiscale_MIP_Fluid/thumbnail.jpg
render_sample: artifacts/render-samples/tsKXR3-Multiscale_MIP_Fluid.png
deep_status: reviewed_visual_and_code_multiscale_mip_fluid_quality_audited
```

## 简介

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

## 视觉理解

缩略图是一个青绿、蓝紫、灰白混合的粘稠流体表面。中间有深蓝到紫色的竖向流束，周围是被卷入的绿色和灰色液体，表面有类似塑料/凝胶的高光和凹凸遮蔽。它不是单纯的颜色平流，也不是普通 blur；画面里的大涡、小涡、边缘卷曲和表面高度感都指向一个多尺度 feedback simulation。

本地自动截图是灰屏，说明本地链路没有正确形成多 buffer + mipmap 状态。这个 shader 强依赖 buffer mipmap、`textureLod`、feedback 顺序和持续 pump / mouse 交互。没有这些，Image pass 读不到有意义的压力/速度场。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
引用 公共逻辑::当前帧派生场与下一帧主求解闭环

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间与帧号：标量；时间单位=秒，首帧号=0
    鼠标：二维按下位置与按下起点，像素空间
    A/B/C/D 历史纹理：上一帧反馈状态，周期回卷采样
输出
    最终颜色：RGBA，显示空间
核心数据
    A 状态：反馈状态，xy=速度向量，zw=反向平流偏移，均为纹理像素尺度；A 当前帧写回供下一帧读取
    B 派生场：当前帧状态，xy=多尺度湍流向量，w=有符号旋度；由当前 A 产生
    C 派生场：当前帧状态，xy=多尺度涡量约束向量；由当前 B 产生
    D 压力代理：反馈标量场，x/rgb/rgba 同值；当前帧读取当前 A 与上一帧 D
    mip 链：采样器尺度空间，LOD i 对应步长 2^i；是 B/C/D 与 Image 的算法输入

Pass/模块依赖
    Buffer A 当前帧 <- A/B/C/D 上一帧
    Buffer B 当前帧 <- A 当前帧 mip 链
    Buffer C 当前帧 <- B 当前帧 mip 链
    Buffer D 当前帧 <- A 当前帧 mip 链 + D 上一帧 mip 链
    Image 当前帧 <- A 与 D 当前帧；B/C 虽绑定，但默认显示分支不读取

顶层流程
    当前A = f用三子步推进速度场(A上一帧, B上一帧, C上一帧, D上一帧, 时间, 鼠标, 帧号)
    当前B = f从十一层速度尺度提取湍流与旋度(A当前帧的mip链)
    当前C = f从十一层旋度构造涡量约束(B当前帧的mip链)
    当前D = f从十一层速度与旧压力构造压力代理(A当前帧的mip链, D上一帧的mip链)
    f生成模拟状态Mip链(A当前帧, B当前帧, C当前帧, D当前帧)
    最终颜色 = f把压力代理着色为液面(A当前帧, D当前帧的mip链, 时间)

关键子过程
    函数 f从十一层速度尺度提取湍流与旋度(A链: 采样器<mip状态>) -> B: 派生RGBA场
        湍流权重和 = 未初始化值；旋度权重和 = 0
        固定循环 LOD=0..10：
            以步长 2^LOD 读取 A.xy 的 3×3 邻域
            [1] 累加各向异性二阶湍流核与一阶旋度核
        B = (湍流累计/未定义权重和, 0, 旋度累计/旋度权重和)
        如果帧号=0：用 1e-6 随机值覆盖 B
        返回 B；严格 GLSL 下 xy 因未初始化累加器而未定义

    函数 f从十一层旋度构造涡量约束(B链: 采样器<mip状态>) -> C: 派生RGBA场
        固定循环 LOD=0..10：读取九个 abs(B.w) 与中心有符号 B.w
        [2] 每层把 abs(旋度) 梯度方向乘有符号旋度后累加
        返回 (平均约束xy, 0, 0)；零梯度返回零方向

    函数 f从十一层速度与旧压力构造压力代理(A链, D旧链) -> D新: 压力标量场<当前帧>
        [3] 固定循环 LOD=0..10：读取九个 A.xy 与九个 D旧.x，累加散度核和压力高斯核
        USE_PRESSURE_ADVECTION 未定义，因此不执行压力平流、Laplacian 更新或残差迭代
        返回 两项加权平均之和；首帧由 1e-6 随机值覆盖

    函数 f用三子步推进速度场(
        A旧: 反馈RGBA状态<上一帧>, B旧: 派生RGBA状态<上一帧>,
        C旧: 派生RGBA状态<上一帧>, D旧: 压力标量场<上一帧>,
        时间: 标量<秒>, 鼠标: 交互记录, 帧号: 整数
    ) -> A新: 反馈RGBA状态<当前帧>
        平流状态累计, 速度修正累计, 来源偏移 = 0
        固定循环 子步=1..3；没有稳定性或收敛提前停止:
            从旧 B/C/A 读取当前来源处的湍流、约束与速度
            [4] 来源偏移 = 子步/3 * -40 * (-0.05*速度 + 湍流 - 0.6*约束)
            在该偏移前方读取旧 D 的九点梯度与旧 A 的九点 Laplacian
            累加旧 A 来源状态与速度修正；湍流直接加速项系数为 0
        平均三次累计
        [5] 加入四边交替 pump；UPDATE_SMOOTHING=0，因此不混回中心旧状态
        如果鼠标按下：按“按下起点 - 当前按下位置”的单位方向局部注入速度
        A新 = (新速度xy, 最后一次来源偏移zw)
        如果帧号=0：用 1e-6 随机 RGBA 覆盖以上全部结果
        返回 A新

    函数 f生成模拟状态Mip链(A新, B新, C新, D新) -> 四组采样器<mip状态>
        [6] 由宿主生成各层纹理；若当前上游 mip 未及时可见，后续结果取决于宿主实现
        返回 A/B/C/D 的 mip 链

    函数 f把压力代理着色为液面(A新, D新链, 时间) -> RGBA<显示空间>
        遮蔽累计 = 未初始化值；压力梯度累计 = 0
        [7] 固定循环 LOD=0..9：累计九点压力梯度与粗细层压力差；没有提前停止
        用压力梯度生成凹凸反射方向与 GGX 高光，以 A.xy 生成默认漫反射色
        返回 对比度与遮蔽调制后的颜色；严格 GLSL 下遮蔽及最终明暗未定义
```

### 逻辑梳理

一句话心智模型：先用上一帧的多尺度力场搬运速度，再从新速度逐级重建湍流、涡量约束和压力代理，最后把速度配色与压力起伏解释成凝胶液面。

1. **确认跨帧主状态。** A 的 xy 是速度、zw 是最后一次回采样偏移，D 是会反馈到下一帧的压力代理；B 和 C 则是从当前上游重建的派生力场。这个通道契约决定后续每一步读到的是运动状态还是分析结果。
2. **先推进当前速度。** 当前 A 只能消费上一帧 A/B/C/D；它固定做三次来源位置重算，平均回采样状态和速度修正，产出当前速度场。三步没有误差停止条件，大位移稳定性来自固定细分而非收敛求解。
3. **补入持续外力。** 三子步结果再接收四边交替 pump 和鼠标拖动注入，首帧则被 1e-6 随机值完全覆盖。所有模拟采样用 `fract` 周期回卷，因此当前 A 是一个无实体墙面的环形速度域，交给 B 分析。
4. **从速度提取多尺度旋转。** B 在当前 A 的 11 层 mip 上重复 3×3 核，输出湍流 xy 和旋度 w；同一小核借助 LOD 同时看见细涡与大回流。源码的湍流权重和未初始化，所以严格语义下 B.xy 未定义，这个缺陷会继续传给 A 和 C。
5. **把旋度变成约束力。** C 消费当前 B，在每层用 `abs(curl)` 梯度找到涡核边缘，再乘中心有符号旋度，产出防止小涡过快耗散的约束向量。零梯度被安全地转成零方向，结果供下一帧 A 使用。
6. **递推压力代理。** D 同时消费当前 A 与上一帧 D，在 11 层上合成速度散度项和旧压力高斯项，产出当前压力代理；它没有 Jacobi 残差、收敛阈值或精确边界求解。当前 D 要到下一帧才能修正 A，而当前 Image 已可读取它。
7. **把状态材质化。** Image 固定跨 10 层 D 重建高度梯度与粗尺度遮蔽，以 A.xy 配色并叠加 GGX 高光，形成速度颜色、起伏和亮斑。遮蔽累计量同样未初始化，因此严格 GLSL 下最终明暗未定义；正确 mip 生成时序也是画面成立的运行条件。

### 关键算法

**1. 11尺度湍流与curl。** Buffer B 每尺度 textureLod 读取 9 个当前 A.xy 样本，步长与 LOD 同为 2^i，共 99 次。矩阵核分别近似二阶湍流项和一阶 curl；权重 TURB=1、CURL=1/(i+1)。源码只把 curl_wc 初始化为0，turb_wc 未初始化却参与累加和除法，严格 GLSL 下湍流结果未定义，不能假定局部变量自动为零。

**2. 多尺度涡量约束。** Buffer C 每尺度读取 9 个 |B.w| 邻居，再额外读取中心有符号 curl，共 10 次、11尺度合计110次。|curl|梯度归一化后乘 curl，PREMULTIPLY_CURL 令每尺度先相乘再平均；零梯度由 normz 返回零，避免 normalize(0)。

**3. 压力代理而非精确Poisson解。** Buffer D 每尺度读取当前 A.xy 的9邻域和上一帧 D.x 的9邻域，共198次，累加速度散度核与旧压力高斯项。USE_PRESSURE_ADVECTION 未定义，后面的压力平流和 laplacian_poisson 不执行；输出是快速多尺度递推近似，没有迭代到残差阈值或精确边界解。

**4. 三子步回采样与速度修正。** A 每步读取 B、C、A 各1次，D梯度9次、A Laplacian9次、来源A再1次，共21次；3步63次，加初始 A 一次约64次采样。偏移为 -40*(-0.05*vel+turb-0.6*confine)，每步按 (i+1)/3 缩放后更新；公共回采样方向见[反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)。

**5. pump、鼠标与状态写回。** 默认四边 pump 以周期0.2交替向内注入，PUMP_SCALE=0.001；A 最终写 mix(adv+(delta_v+pump),init,0)，即 UPDATE_SMOOTHING=0 时完全采用新值。鼠标半径0.001，注入方向 normz(mouse.zw-mouse.xy)；首帧随机覆盖所有更新。生命周期见[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，而 A 读取旧 B/C/D、当前 B/C/D 再从新 A 重建的关系接入[当前帧派生场与下一帧主求解闭环](../公共逻辑/当前帧派生场与下一帧主求解闭环.md)。

**6. mip链是算法输入。** B/C/D 明确使用 textureLod，LOD与采样步长同时增大；这不是只为显示生成 mipmap。非2次幂纹理、各向异性下采样和硬件 mip 过滤都会改变多尺度算子，且每个 Pass 是否能读取当前上游新生成的完整 mip 链取决于宿主实现。

**7. 十尺度高度着色。** Image 先读 D.w 一次，循环10层每层用9次梯度采样和1次遮蔽采样，默认再读 A.xy 一次，约102次。dxy 经多尺度平均后进入法线与 GGX，D 的粗层差用于遮蔽。源码的 occ 未初始化就累加，严格 GLSL 下最终明暗未定义，是与 Buffer B 相同的局部变量初始化缺陷。

### 难点效果怎样形成

- **大小涡同屏：** B/C/D 在11个mip尺度累积微分量。把尺度数改为1后模拟仍能动，但只剩局部卷曲，大范围回流与层级遮蔽消失。
- **涡核不被数值耗散抹平：** C 的约束沿 |curl| 梯度推回有符号涡量。删除 VELOCITY_CONFINEMENT 项后平流与pump仍在，细小旋涡更快被九点算子磨平。
- **稳定的长距离搬运：** 三子步重算 offset，避免一次跨40倍尺度直接取样。改成单步后成本下降，但大位移更容易跨过结构、产生折叠和闪烁。
- **液体起伏与高光：** 将 Image 替换为直接显示 A.xy 会保留速度色场，却失去 D 多尺度高度、遮蔽和 GGX 表面；将 D 替换为零则法线变平。

## 其他信息

### 可复用技巧

- `textureLod` + mipmap 可以把同一局部 kernel 扩展成多尺度分析。
- turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。
- vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。
- 近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。
- 大 advection scale 应拆成 substeps，必要时每步重算 offset。
- 渲染液体时可把 pressure 当 height，用多 mip 梯度做 bump 和 occlusion。

### 局限

- 强依赖 buffer mipmap 生成和 `textureLod`，本地 renderer 兼容性要求高。
- 它是实验性视觉流体，不是严格 Navier-Stokes 求解器。
- mipmap 会引入插值、各向异性和 NPOT 纹理问题，源码注释也列为主要缺点。
- 参数很多，`ADVECTION_SCALE`、confinement、pressure 和 pump 稍有不当就会爆炸或糊掉。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：mipmap scale-space 流体主线样本；本地灰屏但源码和作者注释完整。
- Pass / 状态结构：Buffer B 计算 turbulence/curl；Buffer C 计算 vorticity confinement；Buffer D 近似 Poisson pressure；Buffer A 执行 advection/velocity update；Image 做 bump/spec/occlusion。
- 资源判断：无外部模型、贴图或音频；核心依赖是多 buffer feedback 和 mipmap。
- 预览边界：需要正确生成 buffer mipmap、运行多帧 pump，并保持通道过滤/尺寸一致。
- 教学定位：放入“多尺度流体 / mipmap 尺度空间 / vorticity confinement / 近似压力投影 / 液体材质化”章节。

### 质量审计记录

这篇应作为“系统/流体模拟”的高级样本，而不是液体材质或普通 feedback shader。当前本地灰屏不是内容不可用，而是预览链路没有正确满足多 buffer、mipmap、`textureLod`、多帧 pump 和通道过滤顺序；分类和教学应以源码结构与作者注释为准。

学习价值在于把 mipmap 当作尺度空间：Buffer B 跨 `TURBULENCE_SCALES` 估计 turbulence/curl，Buffer C 跨 `VORTICITY_SCALES` 做 vorticity confinement，Buffer D 跨 `POISSON_SCALES` 做近似 pressure/Poisson，Buffer A 再用 `ADVECTION_STEPS` 和 pump/mouse 更新速度场。Image 只是把 pressure/height 与 velocity 渲染成凝胶液面。

授权要拆开标注：主 shader 注释为 CC BY-NC-SA，Common 中包含 MIT 工具片段和引用来源。手册中应明确它是实验性视觉流体，不是严格 Navier-Stokes 求解器；它适合讲多尺度近似、涡量补偿、压力梯度和材质化解释，不适合当入门流体第一课。

### 教学拆解（旧稿保留）

### 1. 为什么用 mipmap 做流体尺度空间

流体里的大涡和小涡同时存在。若直接在原分辨率上采很大邻域，成本很高；若只看局部 3x3，又看不到大尺度运动。mipmap 已经提供了逐级降采样的低频场，所以同样的 3x3 stencil 在 mip0 是小尺度，在 mip8 就是大尺度。这个 shader 把 mipmap 当成廉价尺度空间。

### 2. Buffer B 的 turbulence/curl 学习点

Buffer B 不直接更新速度，而是分析速度场。turbulence 向量来自速度二阶/混合差分核，curl 标量来自旋度核。每个 mip 层都算一次，再按权重累积。这里很适合教学“同一套局部 stencil 如何通过 textureLod 变成多尺度算子”。

### 3. vorticity confinement 为什么需要

数值平流和扩散会让涡旋越来越软，最后变成糊状。vorticity confinement 用涡量强度梯度找到涡旋边缘，再沿合适方向加力，把卷曲感补回来。缩略图里紫蓝流束边缘的卷曲、青绿色块被拉出舌状形，和 confinement 有直接关系。

### 4. 近似 Poisson 的取舍

完整不可压流体需要求解压力 Poisson 方程，把速度场投影到低散度空间。这里的 Buffer D 不做严格迭代解，而是用多尺度 stencil 快速得到 pressure-like 场，再让 Buffer A 用其梯度做 divergence minimization。视觉流体并不总需要物理精确，只要压力梯度足够抑制爆炸和整体膨胀，就能得到稳定观感。

### 5. Buffer A 为什么做多步 advection

`ADVECTION_SCALE=40` 很大，如果一步直接采，容易跳过细节或不稳定。Buffer A 用 3 个 substeps，并可在每步重新计算 offset。它把速度、turbulence、confinement 和 pressure gradient 混合成平流方向，再反向采样旧速度。这个结构比普通 `uv - velocity * dt` 更复杂，因为平流方向本身也被多尺度力场调制。

### 6. pump 和 mouse 的作用

系统需要持续能量。默认 pump 从屏幕边缘交替注入速度，形成不断卷动的流场；鼠标则在局部根据拖动方向添加速度。没有这些外力，数值扩散和 damping 会让画面趋于平静。对预览器来说，必须跑足够帧数让 pump 形成可见结构。

### 7. Image pass 如何把模拟变成“液体”

状态本身是速度和压力，不一定好看。Image 从压力/height mip 计算梯度，用 bump 和 GGX spec 做高光，用 mip 差分做 occlusion，再用 velocity 作为 diffuse 色。也就是说，最终液态表面感来自“模拟状态 + 材质化解释”，不是 simulation 数值直接等于颜色。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

这是一个实验性多尺度流体模拟。它把速度场的不同空间尺度交给 mipmap 表示：Buffer B 从 mip 金字塔估计 turbulence 和 curl，Buffer C 从 curl 构造 vorticity confinement，Buffer D 做近似 Poisson pressure，Buffer A 把这些力用于多步 advection 和速度更新，Image 再把压力/速度场渲染成有凹凸、高光和遮蔽的液体表面。

学习要点：
- textureLod + mipmap 可以把同一局部 kernel 扩展成多尺度分析。
- turbulence/curl/confinement/pressure 分 pass 计算，便于调参和调试。
- vorticity confinement 是恢复涡旋锐度的常用视觉流体技巧。
- 近似 pressure gradient 足以改善视觉稳定性，不一定要完整迭代 Poisson。

练习方向：
- 第一阶段做三层 mip 差分。 在 mip0/mip1/mip2 上用同一 3x3 stencil 估计速度差分，理解 `textureLod` 如何把局部核变成多尺度算子。
- 第二阶段显示尺度贡献。扩展到 turbulence/curl 多尺度累积，分别显示每个 mip 层贡献和最终总和，确认大涡和小涡都进入 Buffer B。
- 第三阶段做 vorticity confinement。用 Buffer C 从 curl 强度梯度构造 confinement 力，单独开关它，观察涡旋边缘是否从糊状恢复成卷曲结构。
- 第四阶段加入 pressure-like 近似。在 Buffer D 做 Poisson/pressure 近似，再把 pressure gradient、confinement、turbulence 和 pump 接回 Buffer A。
- 第五阶段拆 Buffer A 更新。把多步 advection、velocity update、mouse/pump 注入和边界处理分别开关，观察哪一项最影响稳定性。
- 第六阶段材质化显示。用 pressure/height 场做 bump normal、occlusion 和 GGX 高光，把“模拟可视化”和“液体表面渲染”拆成两个独立练习。
- 第七阶段写运行边界。它依赖 mipmap、`textureLod`、多帧反馈和通道过滤顺序，是实验性视觉流体，不是入门 Navier-Stokes 求解器。
