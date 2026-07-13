# mandelbulb_

```yaml
id: MdXSWn
name: mandelbulb_
author: EvilRyu
source_url: https://www.shadertoy.com/view/MdXSWn
local_folder: assets/love-top-1000/000281-MdXSWn-mandelbulb_
render_sample: artifacts/render-samples/MdXSWn-mandelbulb_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。

## 视觉理解

截图是一个对称的 Mandelbulb 分形雕塑，表面布满细小孔洞、鳞片和重复突起。主色是青蓝、米白和暗红紫，背景为绿色，整体像一尊复杂的程序生成神像或机械浮雕。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass。`mb` 实现 power=8 的 Mandelbulb 距离估计。每轮把点转为球坐标，角度乘以 power，半径取 `pow(r,power)`，再转回笛卡尔并加上原点 `p`；同时维护导数 `dr`，最终返回 `0.5 * log(r) * r / dr` 作为距离估计，`t0` 作为颜色/轨道陷阱信息。

`intersect` 不是最朴素的 sphere tracing。它跟踪 `max_error` 和 `pixel_size`，保存误差最小的 `res_t`，并用 overshoot 修正 `os = 0.4*d*d/pd`，当距离变差时回退一步。这是为分形薄细节和平台兼容做的更保守追踪。着色则用法线、soft shadow、sun/sky/back light、specular 和轨道陷阱颜色调制。

### 教学拆解建议

- 教学书中和 Mandelbulb、Fractal Explorer、Kleinian Seahorse 对照，整理“距离估计分形”的共性。
- 可补 `dr` 导数和 `0.5*log(r)*r/dr` 的概念解释。
- 前端标签建议增加 mandelbulb-DE、orbit-trap、noncommercial-license。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：法线、阴影、AO 与基础光照、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：核心样本。

学习说明：

一个经典 power-8 Mandelbulb shader。它用球坐标幂迭代和导数估计距离，用保守的 overshoot/误差追踪寻找分形表面，再通过轨道陷阱值、软阴影和多方向光照渲染出青蓝暗红的复杂分形雕塑。

学习要点：
- 这篇是 power-8 Mandelbulb distance estimation 核心样本，不是普通 SDF primitive 或 mesh 雕塑。
- `mb` 每轮把 `z` 转成球坐标，角度乘以 `power=8`，半径取幂，再转回笛卡尔并加原始点 `p`。
- `dr = pow(r,power-1)*dr*power + 1` 是导数累计，最终 `0.5*log(r)*r/dr` 才能估计到分形表面的距离。
- `t0=min(t0,r)` 是 orbit trap 信息，用于把迭代轨道历史映射成表面配色。
- `intersect` 保存最小屏幕误差的候选命中点，并用 overshoot/回退减少越过细节的问题。
- 分形表面薄而复杂，soft shadow、背光、specular 和多方向光照是让孔洞细节可读的必要层。
- 许可为 CC BY-NC-SA 3.0，学习书可以讲公式与来源，项目复用要遵守非商业相同方式共享。

练习方向：
- 第一阶段只实现 power-8 Mandelbulb DE。输出灰度距离、迭代次数和 escape 状态，不加 orbit trap、复杂光照或后期；先确认球坐标幂迭代能形成基本分形体。
- 第二阶段拆迭代公式。分别显示球坐标角度、半径 `r`、角度乘 power 后的方向和回到笛卡尔后的点位；理解 `z = z^8 + p` 的三维版本不是普通坐标缩放。
- 第三阶段可视化导数累计。单独输出 `dr`、`r`、`0.5*log(r)*r/dr`，比较关闭导数累计、错误导数和正确导数时的步长、穿透、过步进和细节安全性。
- 第四阶段加入 orbit trap。用 `t0=min(t0,r)` 或类似轨道信息做调色，比较无 trap、单色、轨道调色、过强调色四种表面读感；明确 trap 是迭代历史，不是额外纹理。
- 第五阶段比较追踪策略。实现普通 sphere tracing 和带最小误差/overshoot 回退的 `intersect`，对比细节漏检、薄结构抖动、相机运动稳定性和步数；分形 DE 不能完全按普通 SDF 心态处理。
- 第六阶段逐层加入光照。添加 soft shadow、背光、specular、多方向补光和环境暗部，记录光照如何把“公式雕塑”变成可读孔洞、褶皱和深度层级。
- 第七阶段做参数边界图。改变 power、迭代次数、bailout、相机距离、step scale 和 epsilon，记录从清晰分形到噪声、孔洞丢失、过暗和过慢的范围。
- 最后保留 CC BY-NC-SA 3.0 边界，并说明它是 Mandelbulb DE 核心样本，不是通用 fractal explorer、mesh 雕塑或可语义化建模工具。

### 学习拆解与前端展示补充

- 这篇应作为 Mandelbulb distance estimation 核心页。前端要明确它不是 mesh、不是普通 SDF primitive，而是迭代和导数共同给出距离估计。
- 公式拆解要可视化：每轮球坐标角度、power=8 后方向、半径幂、`dr` 导数累计、escape 状态和 `0.5*log(r)*r/dr` 距离值。
- 追踪策略要对照：普通 sphere tracing、最小屏幕误差保存、overshoot 回退、不同 epsilon/step scale 下的细节漏检和抖动。
- Orbit trap 和光照要分开：`t0` 通道调色、法线、soft shadow、背光、specular、多方向补光逐层开关，让孔洞和鳞片细节可读。
- 前端展示建议：做成“Mandelbulb DE 实验台”，包含迭代公式视图、`dr`/距离热图、追踪误差对照、orbit trap 材质、参数边界图和 CC BY-NC-SA 3.0 授权提示。

## 其他信息

### 可复用技巧

- Mandelbulb 距离估计要同时更新半径、角度和导数 `dr`。
- 保存最小屏幕误差的命中点，可以减少分形 raymarch 的错过和抖动。
- 轨道陷阱值 `t0` 很适合驱动分形表面配色。
- 分形材质通常需要 soft shadow 和背光，否则孔洞细节会糊成一团。

### 局限

- 源码为 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License。
- 代码只针对 Mandelbulb，不是通用 fractal explorer。
- 细节密度高，截图理解必须结合距离估计源码，否则很难区分真实结构和 shading。

### 二次复查记录

mandelbulb_ 是 Mandelbulb 距离估计和保守追踪的核心样本。它应该放在分形 raymarch 的基础章节，和普通 SDF primitive 明确区分：这里的距离不是几何公式直接给出，而是由迭代、导数 `dr` 和逃逸半径共同估算出来。

`mb` 每轮把 `z` 转成球坐标，角度乘以 `power=8`，半径取 `pow(r,power)`，再转回笛卡尔并加原始点 `p`。同时 `dr = pow(r,power-1.0)*dr*power + 1.0` 累积导数，最终用 `0.5*log(r)*r/dr` 得到距离估计。`t0=min(t0,r)` 是 orbit trap 信息，后续用于表面配色。

`intersect` 比普通 sphere tracing 更谨慎。它维护 `max_error`、`res_t` 和 `res_c`，保存屏幕误差最小的采样点；`os = 0.4*d*d/pd` 是 overshoot 估计，如果当前距离比 overshoot 小则回退。这类处理对 Mandelbulb 很重要，因为分形表面薄而复杂，过度相信 DE 容易越过细节。

着色层用法线差分、soft shadow、sun/sky/back light、specular 和 orbit trap 调色，把几何细节读出来。教学手册应提醒它的许可为 CC BY-NC-SA 3.0，适合学习和标注来源，不适合作为商业模板直接复制。

### 质量审计记录

审计结论：这篇是 Mandelbulb 距离估计的核心教学条目。截图中对称、孔洞密集、像程序雕塑的形态，来自 power=8 球坐标迭代、导数 `dr` 距离估计和 orbit trap 配色，而不是传统 mesh 或基础 SDF primitive。

学习手册中应把它放在分形 raymarch 基础，而不是一般重复折叠章节。`mb` 的关键是每轮把角度乘以 power、半径取幂并累积导数，最后用 `0.5*log(r)*r/dr` 估计到分形表面的距离；`intersect` 再通过最小屏幕误差、overshoot 和回退减少越过细节的问题。这个追踪器比普通 sphere tracing 更能说明分形 DE 的不稳定性。

质量边界：许可为 CC BY-NC-SA 3.0；代码只覆盖一个固定 Mandelbulb 作品，不是完整分形浏览器。教学中应优先讲 DE 公式、orbit trap、保守步进和多方向光照如何让细节可读。
