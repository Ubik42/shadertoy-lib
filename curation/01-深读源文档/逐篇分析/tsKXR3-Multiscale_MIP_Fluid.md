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

函数 f多尺度湍流与旋度(当前A的mip链):
    对 11 个LOD尺度:
        [1] 在步长2^LOD的3×3邻域读取9个速度样本
        累加各向异性二阶核得到湍流xy
        累加一阶核得到curl
    返回 B=(湍流xy,0,curl)

函数 f多尺度涡量约束(当前B的mip链):
    对 11 个LOD尺度:
        [2] 读取9个|curl|样本和中心curl
        计算|curl|梯度方向并乘有符号curl
    返回 C.xy

函数 f多尺度压力代理(当前A的mip链, 上一帧D的mip链):
    对 11 个LOD尺度:
        [3] 读取9个速度样本与9个旧压力样本
        累加速度散度核与压力高斯核
    返回 D=两项之和

函数 f推进速度场(上一帧A, 上一帧B/C/D):
    初始化偏移、速度增量和三次平流累计
    固定循环3个子步:
        读取湍流B、约束C、速度A
        [4] 按子步比例重算来源偏移
        在偏移前方读取D的9点梯度和A的9点Laplacian
        累加来源A与速度修正
    平均三次累计
    [5] 加入四边交替pump或中心pump，并与旧状态按UPDATE_SMOOTHING混合
    如果 鼠标按下: 按拖动方向注入局部速度
    如果 首帧: 写1e-6随机扰动
    返回 A=(新速度xy, 最终偏移zw)

函数 f每帧():
    当前A = f推进速度场(上一帧A/B/C/D)
    当前B = f多尺度湍流与旋度(当前A)
    当前C = f多尺度涡量约束(当前B)
    当前D = f多尺度压力代理(当前A, 上一帧D)
    [6] 硬件为A/B/C/D生成mip链，供下一帧与后续Pass的textureLod读取
    [7] Image跨10个LOD重建D的高度梯度与遮蔽，再叠GGX高光和速度配色
```

### 逻辑梳理

1. A 保存速度 xy 与最终平流偏移 zw；B 保存多尺度湍流 xy 和 curl w；C 保存涡量约束 xy；D 保存多尺度散度/压力代理标量。
2. A 最先执行，读取的 A/B/C/D 都是上一帧；B/C 随后读取当前 A、当前 B，D 读取当前 A 与上一帧自身。
3. B/C/D 各在 11 个 LOD 上以 2^LOD 步长采样 3×3 邻域，把全分辨率到粗尺度的信息压回每个像素。
4. A 开启 RECALCULATE_OFFSET，固定做 3 个回采样子步；每步重算来源偏移、D 梯度和 A Laplacian，再平均状态与速度增量。
5. 四个边缘 pump 交替注入水平/垂直速度；鼠标按下时按“按下起点减当前位置”的方向注入局部速度。
6. 所有模拟地址使用 fract，边界周期回卷；首帧给每个 Buffer 写 1e-6 随机扰动，没有后续重置键。
7. Image 把 D 当高度/遮蔽场，默认又以 A.xy 着色，因此最终液面同时显示速度颜色、压力起伏和 GGX 高光。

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
