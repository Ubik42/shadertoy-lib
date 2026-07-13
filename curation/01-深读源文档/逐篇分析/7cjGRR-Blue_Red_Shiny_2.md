# Blue Red Shiny 2

```yaml
id: 7cjGRR
name: Blue Red Shiny 2
author: diatribes
source_url: https://www.shadertoy.com/view/7cjGRR
local_folder: assets/love-top-1000/000153-7cjGRR-Blue_Red_Shiny_2
render_sample: artifacts/render-samples/7cjGRR-Blue_Red_Shiny_2.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成强烈红蓝高光。

## 视觉理解

截图是蓝紫色金属隧道里缠绕的红蓝发光轨迹。画面中心有亮白高光，周围是重复盒状结构和反射造成的霓虹拖影。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`P(z)` 定义沿 z 方向前进的相机路径和隧道中心线，x/y 由多组 cos 组成。`map` 同时评估三类结构：`boxen` 生成周期盒状背景，`tun` 限制出隧道墙面，两条 `sin(p.z)` 变化的红/蓝曲线作为发光电缆。全局 `lights` 在距离红蓝线很近时累加强光。

主循环 march 100 步，按 `map(p)*.8` 前进，并把 `lights + 1/max(s,.01)` 加到输出中，形成强烈体积发光感。命中后用四面体差分算 normal，再按 `dot(n,-D)` 做视线方向漫反射。随后再沿反射方向 march 50 步，把第二轮发光叠回原色，制造高反射金属隧道效果。

最终用 `tanh` 和随距离增长的指数颜色权重压缩超高亮度，红通道和蓝通道被拉开，形成标题里的 blue/red shiny。

### 教学拆解建议

- 拆一个无副作用版本，把 distance 和 glow contribution 分开讲。
- 和 `Tunnel Cable` 对照：两者都是路径隧道，但一个重霓虹反射，一个重噪声洞壁和条带。
- 记录 `tanh` 曝光压缩和红蓝通道权重如何决定最终色彩。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 3，定位：核心样本。

学习说明：

一个极简霓虹隧道 raymarch shader。它沿弯曲路径飞行，在周期盒状隧道中放置两条发光曲线，用全局光累积和一次反射 march 生成强烈红蓝高光。

学习要点：
- `P(z)` 沿 z 定义弯曲路径，相机、隧道中心和红蓝发光曲线都围绕同一轨迹组织。
- `map` 同时返回场景距离并通过全局 `lights` 累积发光曲线贡献，是强效果但高副作用的 demoscene 写法。
- 主 march 每一步都把 `lights` 和 `1/max(s,.01)` 累加进颜色，体积辉光来自沿路积分而不只是命中点。
- 命中后沿反射方向再 march 一次，把同一套红蓝发光结构折进金属隧道表面。
- `tanh` 曝光压缩和红/蓝通道权重决定最终霓虹色，物理正确性让位于视觉冲击。

练习方向：
- 第一阶段实现共享路径。写 `P(z)` 弯曲路径，并让相机、look-at、隧道中心和发光曲线共享它；输出相机相对路径的偏移，确认前进时空间不会漂移或撞墙。
- 第二阶段重写无副作用 `map`。把 distance 和 glow contribution 分离，做一个教学版，避免法线差分、阴影采样和反射采样重复污染全局 `lights`。
- 第三阶段搭隧道与光线。加入周期盒状隧道墙和两条随 `sin(p.z)` 摆动的红蓝发光曲线，沿主 march 累积体积辉光。
- 第四阶段拆辉光来源。分别显示表面命中色、步进 glow、命中点 glow 和最终混合结果，理解体积辉光来自沿路积分而不只是命中点。
- 第五阶段加入反射 march。命中隧道表面后沿反射方向再 march 一轮，比较无反射、一次反射和低步数反射的金属霓虹差异，记录反射步数和发光累积成本。
- 第六阶段调曝光与色彩。调 `tanh` 曝光压缩、红蓝通道权重和暗部提升，记录视觉冲击来自经验式辉光、反射和曝光压缩，不代表物理守恒照明。
- 第七阶段做副作用排查。分别在法线差分、反射 march 和阴影查询时禁止 glow 累积，观察画面变化，帮助理解全局 `lights` 为什么容易让 debug 和扩展失控。
- 第八阶段做路径主题替换。保持 `P(z)` 和辉光积分类似，改成青色数据隧道、红色血管通道或金属电缆井，观察路径同步与步进辉光的通用性。
- 第九阶段做对照学习。和 Tunnel Cable、Neon World 对照：本例重点是路径同步、march 内辉光和全局副作用重构，适合拆出更干净的无副作用版本。

### 学习拆解与前端展示补充

- 增加 path-synchronized tunnel viewer。显示 `P(z)` 曲线、相机位置、隧道中心、红蓝发光线位置和相机相对路径偏移。
- 做 distance-glow separation panel。把教学版 `map` 拆成 distance、red/blue glow contribution、`lights` 副作用和 `1/max(s,.01)` 步进辉光四层。
- 建 reflection-march debugger。显示首次命中点、法线、反射方向、50 步反射 march、二次 glow 累积和无反射/一次反射对照。
- 做 side-effect audit。对法线差分、阴影查询、反射 march 分别开关 glow 累积，展示全局 `lights` 为什么会让扩展和调试变复杂。
- 前端展示建议：提供 P(z) path overlay、distance/glow split mode、red-blue cable debug、reflection raymarch trace、tanh exposure controls、global-side-effect warning、license-unknown badge 和“霓虹隧道经验式渲染非物理照明”提示。

## 其他信息

### 可复用技巧

- 沿 z 定义路径函数 `P(z)`，相机和场景中心可共享同一轨迹。
- 在 SDF 中根据到发光物的距离累加全局 light，可以快速做 volumetric glow。
- 反射方向再 march 一次，能用很少代码增加金属隧道质感。

### 局限

- `lights` 是全局副作用，法线采样和反射 march 会重复改写，扩展时要小心。
- 亮度主要靠经验公式和 `tanh`，不具备物理能量守恒。
- 隧道结构是视觉幻觉式的重复场，几何尺度和曝光绑定很紧。

### 二次复查记录

这篇适合放在“霓虹隧道/反射 raymarch”的小型 demoscene 单元。它的空间设计很典型：`P(z)` 定义一条随 z 前进的弯曲轨迹，相机、隧道中心和发光线都围绕这条路径组织。学习时应先看路径函数如何统一镜头和场景，再看重复盒结构与红蓝发光曲线如何叠出速度感。

最有教学价值的部分是 `lights` 的副作用式累积。`map(p)` 本来应该只返回距离，但这里在计算红蓝线距离时顺手把强光写进全局变量。主 march 每一步都把 `lights + 1/max(s,.01)` 加进颜色，因此即使射线没有命中发光线，也会沿途积累体积辉光。命中表面后，再沿反射方向做第二轮 march，把同样的发光结构折进金属表面，形成“低成本反射霓虹”的效果。

这类写法很适合讲 demoscene 中的经验式渲染：它并不物理正确，但把路径、距离、辉光、反射和 tonemap 绑得很紧，视觉冲击强。教学时要提醒副作用的风险：法线差分会多次调用 `map`，如果不重置或控制 `lights`，调试会变复杂。

### 质量审计记录

审计结论：这是霓虹路径隧道与经验式反射 raymarch 案例，源码没有明确统一许可证。它适合放在 demoscene 经验渲染单元，讲路径统一、体积辉光、副作用和反射二次 march。

教学拆解应先讲 `P(z)` 如何同时组织相机、隧道中心和红蓝发光线，再讲 `map` 在返回距离时顺手累计 `lights`，主 march 如何沿途吸收辉光，命中表面后反射方向再 march 一轮得到金属感。最后用 `tanh` 曝光压缩解释为何高亮不直接炸白。

质量边界：`lights` 全局副作用会被法线差分和反射采样重复触发，扩展时容易混乱；光照不守恒。手册中应提供一个 distance/glow 分离的教学版。
