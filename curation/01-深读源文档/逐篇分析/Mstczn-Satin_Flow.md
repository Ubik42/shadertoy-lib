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

## 其他信息

### 可复用技巧

- 曲率可以从邻域角度亏损近似得到，并直接反馈到流动速度里。
- 用独立 pass 解拉普拉斯/Poisson 场，能把模拟逻辑和最终材质 shading 分开。
- 对 bump normal 的 3x3 组合做加权平均，可以减少高频高度场在 specular 中的闪烁。

### 局限

- 多 buffer feedback 对 pass 顺序、mipmap 和 reset 通道依赖较强。
- 物理上更接近数值纹理实验，不是布料力学模拟。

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
