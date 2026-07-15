# Satin Flow

```yaml
id: Mstczn
name: Satin Flow
author: cornusammonis
source_url: https://www.shadertoy.com/view/Mstczn
local_folder: assets/love-top-1000/000161-Mstczn-Satin_Flow
render_sample: artifacts/render-samples/Mstczn-Satin_Flow.png
deep_status: reviewed_visual_and_code_satin_flow_curvature_advection
```

## 简介

一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。

## 视觉理解

截图是红色织物或缎面流动纹理。表面有密集细小的褶皱、旋纹和亮暗变化，整体像一张被持续搅动的红色绸缎。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::反馈场反向回采样与平流
函数 f曲率速度PassA(像素坐标, 上一帧A, 上一帧B, 键盘):
    B中心和八邻 = f按fract回卷采样三乘三(上一帧B)
    A中心和八邻 = f按fract回卷采样三乘三(上一帧A)
    十二个邻接向量 = f由正交邻居和对角插值构造()
    [1] 曲率 = 2π - f求和十二个相邻向量夹角()
    邻域修正 = f按非线性距离权重累加十二个邻接向量()
    第一次回采样 = f九点高斯回采样(上一帧A, 当前UV-A中心.xy*纹素尺寸)
    曲率位移 = 48*(2.87+10000*曲率)*(B中心-第一次回采样).xy
    [2] 第二次回采样 = f九点高斯回采样(上一帧A, 当前UV-曲率位移*纹素尺寸)
    新A = 第二次回采样 + 0.4*邻域修正 + f可选鼠标径向项()
    [3] 如果 帧号<10 或 键盘槽32>0.5: 返回 f三通道单纯形噪声初始化()
    新A -= 0.005*f长度(新A)^3*f安全归一化(新A)
    返回 (新A, 曲率)

函数 f位置场PassB(像素坐标, 当前A, 上一帧B):
    B模糊 = f九点高斯(上一帧B.xyz)
    A中心和模糊 = f九点高斯并保留中心(当前A)
    [4] 新B = B模糊 + 0.1*A中心.xyz
    如果 帧号<10 或 f未绑定重置通道()>0.5: 返回 f三通道单纯形噪声初始化()
    返回 (f立方软限制(新B), A模糊.a)

函数 f散度历史PassC(像素坐标, 当前A, 上一帧C):
    [5] 散度 = f九点加权一阶差分(当前A.x, 当前A.y)
    局部量 = f长度(当前A.za)
    历史量 = 0.9*f采样LOD(上一帧C.a,3.5) + 0.1*局部量
    返回 (-散度,0,0,历史量)

函数 f卷积恢复PassD(像素坐标, 当前C, 上一帧D):
    当前源和=0；历史和=0；历史权重和=0
    [6] 对偏移x=-5..5,y=-5..5:
        当前源和 += -a[偏移]*f采样当前C(偏移)
        历史和 += b[偏移]*f采样上一帧D(偏移)
        历史权重和 += b[偏移]
    如果 f未绑定重置通道()>0.5: 返回 0
    返回 当前源和 + 历史和/历史权重和

函数 f缎面图像(像素坐标, 当前D):
    高度中心和八邻 = f采样三乘三高度(当前D.r)
    [7] 法线 = f平均九种行列高度差法线()
    遮蔽 = f累加LOD1到10的中心高度差()
    高光 = fGGX(法线, 移动点光, 粗糙度=0.7, F0=0.3)
    返回 遮蔽*深红 + 2.5*高光*暖白
```

### 逻辑梳理

1. A/B 构成跨帧双场反馈：当前 A 读取上一帧 A 与上一帧 B；随后当前 B 读取当前 A 和上一帧 B，因此 B 对 A 有一帧延迟，A 对 B 在同帧可见。
2. A 用 B 的三维邻接向量计算 12 段环角的角度亏损，再让该曲率放大第二次对上一帧 A 的回采样位移；邻域距离权重另提供局部修正。
3. A/B 前 10 帧输出三通道 simplex 噪声；A 可从键盘通道的 Space 槽重置，B 源码虽调用同一函数但它没有绑定通道 3。
4. C 从当前 A.xy 的九点一阶差分得到负散度，同时把 `length(A.za)` 与上一帧 C 的 LOD 3.5 alpha 混成低频历史。
5. D 每像素用固定 11x11 核同时卷积当前 C 和上一帧 D，把当前源项与归一化历史项相加并继续反馈。
6. Image 只读取当前 D.r；绑定的 A/B/C 其他通道没有被当前显示源码使用。
7. 九点高度形成抗锯齿 bump 法线，10 个 mip 层形成经验遮蔽，移动光的 GGX 高光和深红底色把抽象数值场解释成缎面，而非真实布料几何。

### 关键算法

**1. 十二向角度亏损曲率。** A 读取上一帧 B 的中心与八邻 9 次；四个正交向量直接构造，八个中间方向由 `diagH/diagV` 按 `sqrt(3)/2` 插值。相邻向量夹角固定做 12 次 `acos`，`gcurve=2π-sum(angle)`。它借用离散高斯曲率的角亏损形式，但输入是反馈生成的三维位置样向量，长度乘积没有 epsilon，退化邻边会产生 NaN。

**2. 两次九点反馈回采样。** 复用[反馈场反向回采样与平流](../公共逻辑/反馈场反向回采样与平流.md)。`advect` 每次在来源 UV 周围采上一帧 A 9 次并做高斯平均；第一次位移来自旧 A.xy，第二次位移来自 `48*(2.87+10000*gcurve)*(u-first).xy`。因此 A 每活动像素除两组基础邻域 18 次采样外，再做 18 次 advect 采样。它是曲率调制的反馈坐标搬运，不是有时间单位、守恒量和压力投影的流体平流。

**3. 初始化、重置与软限制。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。A 即使处于前 10 帧，也先完成全部邻域和回采样计算，最后才覆盖为 3 次 simplex 噪声；Space 键只在 A 的实际绑定通道 3 上可靠。B 与 D 的 `reset()` 读取未绑定的 `iChannel3`，通常不能形成同步清零。活动 A/B 都执行 `x-=0.005*|x|^3*normalize(x)`，大值会被强烈拉回，但系数过大时可能越过零而振荡。

**4. B 是位置样场，不是简单速度模糊。** B 对上一帧自身 xyz 做 9 点高斯，对当前 A 做另 9 次采样；更新使用 `u_blur+0.1*v_center.xyz`，并没有使用已计算的 `v_blur.xyz`，后者只贡献 alpha 曲率 `gc=v_blur.w`。这使状态推进取当前 A 中心，而曲率历史更平滑。删除 B 的自模糊会保留 A 驱动，却使位置邻接向量更噪、角亏损更不稳定。

**5. C 的函数名与真实算子不同。** `laplacian()` 实际返回 A.xy 的加权散度：x 分量做左右及对角 x 差，y 分量做上下及对角 y 差，最后相加；它不是对单个标量做二阶 Laplacian。每像素函数内采 A 9 次，外部计算 `length(A.za)` 又采 1 次，并采上一帧 C 的 LOD alpha 1 次。报告应称“散度源”，不能仅沿用注释写成拉普拉斯。

**6. 11x11 固定核反馈恢复。** D 的双层循环严格执行 121 次；每轮各采当前 C 和上一帧 D 一次，共 242 次纹理采样。`a` 是近指数衰减的当前源核，`b` 是大权重历史核但最终除以权重和；这是一帧一次的卷积递推，没有残差、误差阈值或帧内 Jacobi 停止条件。长期形态靠跨帧继续推进，不能声称单帧精确解出 Poisson 方程。

**7. 高度只进入法线和材质。** Image 基础层采 D 的中心与八邻 9 次，构造 3 组 x 差、3 组 y 差，再组合成 9 个法线后加权平均；随后对同一中心采 LOD 1..10 共 10 次，合计 19 次高度纹理采样。D.r 没有改变真实几何或轮廓，只做 bump、遮蔽和 GGX。删除 GGX 后流动高度与红色遮蔽仍在，但缎面的移动亮丝消失。

### 难点效果怎样形成

褶皱的动力来自 A/B 双场反馈和角亏损放大的二次回采样；可着色的低频高度来自 C 的散度/历史量与 D 的 11x11 跨帧卷积；细密而不剧烈闪烁的光泽来自九种高度差法线平均；红色遮蔽与 GGX 把它包装成“缎面”。这不是布料网格、弹性约束或真实纤维 BRDF，而是数值纹理到材质的分层映射。

删层验证：把 A 的第二次 `advect` 替换为第一次结果，B/A 反馈和局部邻域修正仍会演化，但 `gcurve` 不再控制大位移，卷曲褶皱显著减弱；保留 A/B/C、让 D 只输出当前 C.r，则主结构仍可见，但失去 11x11 历史平滑，bump 高光更碎更易闪；删除 GGX 项则剩深红高度遮蔽，不再像缎面亮丝。

## 其他信息

### 可复用技巧

- 曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。
- 用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。
- 对 bump normal 的 3x3 组合做加权平均，可以减少高频高度场在 specular 中的闪烁。

### 局限

- 多 buffer feedback 对 pass 顺序、mipmap 和 reset 通道依赖较强。
- 物理上更接近数值纹理实验，不是布料力学模拟。

### 当前代码阅读

多 pass。shader 描述写明这是用 surface curvature 控制 advection 的实验。Common 提供 IQ simplex noise 和 Noby Goo 中的 GGX 高光函数。

Buffer B 保存位置/状态场 `u`。它从 Buffer A 的速度场读取 `v`，做 3x3 gaussian blur 后用 `du = u_blur + TIMESTEP * v.xyz` 推进位置，并用软 clamping 防止向量长度爆掉。前 10 帧或 reset 时用 simplex noise 初始化。

Buffer A 保存速度/导数场。它读取 Buffer B 的当前位置 `u` 和上一轮速度 `v`，对 12 个邻接方向计算距离非线性权重 `di_*`，同时计算围绕当前点的角度和 `gcurve = TWO_PI - sum(angles)`，近似离散高斯曲率。随后把邻居偏移加权成 `ma`，再用两次 `advect` 进行反馈式平流，得到新的 `dv`。

Buffer C 计算输入场的散度/拉普拉斯相关量：`laplacian` 实际由 x/y 差分组合而成，输出 `-laplacian`，alpha 通道混合当前长度和旧 mip 值，用于后续低频信息。

Buffer D 是定制 Poisson solver kernel。它用 11x11 权重数组 `a` 和 `b` 卷积 Buffer C 与旧状态，相当于对拉普拉斯场做扩散/泊松式平滑求解，生成最终供 Image 使用的高度/密度场。

Image pass 把 Buffer D 的 x 通道当高度场。它读取 3x3 邻域构造多个 dx/dy 组合，对 bump normal 做抗锯齿平均，然后用 GGX 计算移动点光的缎面高光。另用 mipmap 层差做 cheap occlusion，最终混合深红底色和白金色 specular。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、PBR、BRDF、粗糙度与金属度、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

一个多 buffer 曲率驱动流动纹理。它在反馈场中估计离散曲率来控制 advection，再用拉普拉斯和 Poisson 卷积生成高度场，最终以抗锯齿 bump normal 和 GGX 高光渲染成红色缎面。

学习要点：
- 曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。
- 用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。
- 对 bump normal 的 3x3 组合做加权平均，可以减少高频高度场在 specular 中的闪烁。

练习方向：
- 第一阶段按 pass 拆调试。Buffer B 显示位置/状态场，Buffer A 显示曲率反馈速度，Buffer C 显示 laplacian，Buffer D 显示 Poisson 平滑高度场，Image 只做材质化；先确认数据链路。
- 第二阶段只做基础位置场。用 simplex noise 初始化 Buffer B，只开启 gaussian blur 和 `TIMESTEP` 推进，显示长度、方向和边界；确认状态不会因为向量长度爆掉而失控。
- 第三阶段实现曲率反馈。用 12 个邻域方向计算角度亏损 `gcurve`，把曲率反馈到 advection；分别显示无曲率、弱曲率、强曲率，观察普通烟雾如何转成缎面褶皱。
- 第四阶段拆拉普拉斯和 Poisson。单独调 Buffer C 的 laplacian，再调 Buffer D 的 11x11 Poisson kernel，比较未经平滑的高频场、过平滑场和可用于材质的高度场。
- 第五阶段做高度到材质的过渡。Image pass 对 Buffer D 做 3x3 bump normal 抗锯齿、mipmap occlusion、GGX 高光和红色缎面调色；比较只有高度场、只有法线、完整缎面材质三版。
- 第六阶段测试反馈稳定性。改变曲率权重、TIMESTEP、Poisson kernel、mipmap level 和 reset，记录爆白、黑场、纹理锁格、specular 闪烁和褶皱过密的边界。
- 第七阶段与其他反馈场对照。把 Satin Flow 和 Vein Melter、Curling Smoke、reaction-diffusion 对比，标出状态通道、邻域算子、反馈方式和最终材质化差异。
- 最后把它定位为曲率驱动流动纹理：PBR/GGX 是最终高光层，不是主分类；核心是反馈状态、曲率 advection、Poisson 高度和抗锯齿 bump。

### 学习拆解与前端展示补充

- 推荐学习定位：这是多 buffer 数值纹理和材质化结合的高级样本，应放在 feedback、邻域算子、laplacian/Poisson 和 bump normal 之后学习。
- 前端必须按 pass 展示：Buffer B 位置场、Buffer A 曲率反馈速度、Buffer C laplacian、Buffer D Poisson 高度、Image GGX 缎面高光。
- 技术亮点：它不是布料模拟，而是让数值场产生褶皱高度，再用 GGX 和抗锯齿 bump normal 伪装成缎面材质。
- 参数风险：TIMESTEP、曲率权重、Poisson kernel、mipmap 和 reset 状态都影响稳定性，页面应保留“稳定/爆白/锁格/闪烁”案例。
- 前端展示建议：做成“曲率流动纹理实验页”，用 pass tabs 和调试通道解释数据如何从反馈状态变成红色缎面高光。

### 二次复查记录

复查日期：2026-07-03

复查结论保持：这是曲率控制 advection 的多 buffer 数值纹理实验，最后用高度场 + GGX 高光伪装成红色缎面。它不是布料仿真，也不是普通流体烟雾。

补充源码依据：

- Common 提供 IQ simplex noise 和 GGX 高光函数。
- Buffer B 保存位置/状态场，从 Buffer A 读取速度，做 3x3 gaussian blur 后用 `du = u_blur + TIMESTEP * v.xyz` 推进。
- Buffer A 根据 12 个邻接方向的夹角亏损计算 `gcurve = TWO_PI - sum(angles)`，再把该曲率反馈到速度/导数场。
- Buffer C 的 `laplacian()` 计算 x/y 差分组合，输出给 Poisson 求解。
- Buffer D 用 11x11 自定义 Poisson solver kernel 卷积 Buffer C 与旧状态，生成更平滑的高度/密度场。
- Image pass 把 Buffer D 的 x 通道当高度，3x3 读取构造抗锯齿 bump normal，并用 `ggx()` 产生缎面高光。

学习价值：

- 适合索引为 curvature-driven advection、Poisson smoothing、procedural satin material。
- 这条说明“视觉材质”可以来自数值场，不一定来自真实物理模型。
- 若后续做本地 renderer 回归，必须保证多 buffer 顺序和 mipmap 采样一致。

### 质量审计记录

- 审计日期：2026-07-08
- 本地样张和源码一致：样张是红色缎面/流动褶皱纹理，亮暗来自高度场法线和 GGX 高光；它不是金属 PBR 材质球，也不是布料力学模拟。
- 分类结论：视觉主分类应是“抽象与图案 / 噪声纹理”或“程序流动纹理”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。PBR/BRDF 只出现在最终高光函数里，不应该成为主视觉分类。
- 源码证据：Buffer B 用 gaussian blur 和 `TIMESTEP` 推进位置场；Buffer A 通过 12 个邻域角度亏损得到 `gcurve`，再用 `advect()` 反馈到速度/导数场；Buffer C 输出拉普拉斯，Buffer D 用 Poisson solver kernel 平滑成高度/密度场；Image 从 Buffer D 做 3x3 bump normal、mipmap occlusion 和 `ggx()` 高光。
- 运行能力：依赖 keyboard 与多级反馈 buffer，对 pass 顺序、mipmap 和 reset 状态敏感；本地样张可代表视觉风格，但不能展示流动演化过程。
