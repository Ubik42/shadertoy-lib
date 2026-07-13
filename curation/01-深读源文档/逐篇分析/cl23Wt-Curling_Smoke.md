# Curling Smoke

```yaml
id: cl23Wt
name: Curling Smoke
author: leon
source_url: https://www.shadertoy.com/view/cl23Wt
local_folder: assets/love-top-1000/000162-cl23Wt-Curling_Smoke
render_sample: artifacts/render-samples/cl23Wt-Curling_Smoke.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。

## 视觉理解

截图是横向铺开的彩色烟雾流场，蓝色、赭色和浅色烟团互相卷曲。整体像油墨或云雾被持续拉伸，细节集中在流线交界和旋涡边缘。

## 代码理解与教学拆解

### 当前代码阅读

两 pass。Buffer A 是反馈流场，Image pass 负责把反馈结果做简单法线式 shading。

Buffer A 用 `gyroid(p)=dot(sin(p),cos(p.yzx))` 构造三维噪声，`noise` 以 6 到 8 个 octave 叠加绝对值 gyroid。随后对噪声做有限差分：`x = noise(pos+e.yxy)-noise(pos-e.yxy)`，`y = noise(pos+e.xyy)-noise(pos-e.xyy)`，组合成 `curl = vec2(x,-y)`，得到无散度感的卷曲速度场。

除了 curl，代码还叠加一个从中心向外/向内振荡的径向力 `-normalize(p)*sin(iTime*2.-length(p)*6.)`。当前像素从上一帧 `iChannel0` 的偏移位置采样，形成持续 advection。边缘像素和首帧负责注入新颜色，颜色来自 IQ palette 风格的余弦调色。

Image pass 从 Buffer A 采样颜色，再用蓝噪声纹理扰动采样半径，比较邻近红通道生成近似 normal。`dot(normal, normalize(vec3(0,1,1)))` 给烟雾加了一层方向性明暗，所以输出不是单纯显示 buffer，而是带有浅浮雕感的流体纹理。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM、云、雾、烟与体积积分。难度 4，定位：核心样本。

学习说明：

一个 curl noise 反馈烟雾 shader。它用 gyroid 噪声的有限差分生成卷曲速度场，从上一帧反向采样 advect 颜色，并在最终 pass 中用邻域差分给烟雾加方向光。

学习要点：
- Buffer A 用 gyroid/fBM 标量场做有限差分，再将梯度旋转成二维 curl 速度，得到持续卷曲的视觉流场。
- 当前帧从上一帧沿 curl 和径向振荡力反向采样，相当于 feedback advection，不是完整 Navier-Stokes 求解。
- 边缘和首帧持续注入 palette 颜色，保证反馈系统长期保持活性，不会被拉伸衰减成空画面。
- Image pass 用邻域红通道差分构造假 normal，再加固定方向光，让颜色场出现浅浮雕体积感。
- 它位于 UV 扰动和完整流体 solver 之间，适合做风格化烟雾背景，不能等同压力投影流体。

练习方向：
- 第一阶段先生成 curl 速度场。用 gyroid/fBM 标量场做有限差分，把梯度旋转成二维 curl，输出速度方向、强度、旋度符号和流线调试图；确认流线不会快速塌缩。
- 第二阶段只做 feedback advection。Buffer A 从上一帧沿 curl 速度反向采样，暂时关闭径向力和边界注入；观察颜色场如何被卷曲拉伸。
- 第三阶段加入径向振荡力。分别关闭 curl、关闭径向力、两者都开，比较卷曲运动、呼吸运动和整体聚散；明确这不是 Navier-Stokes，而是视觉流场驱动。
- 第四阶段设计颜色注入。对比无注入、只首帧注入、边界持续注入、中心持续注入四种模式，观察反馈场如何衰减、爆亮或保持活性。
- 第五阶段做 Image pass 假法线。用邻域红通道差分构造 normal，再加固定方向光，比较只有颜色场、法线浮雕、带方向光版本的体积感差异。
- 第六阶段测试数值稳定性。改变反馈衰减、采样步长、curl 强度、分辨率和颜色 clamp，记录能量爆掉、拖尾断裂、纹理锁格和过度模糊的边界。
- 第七阶段与真实流体 solver 对照。把它和 pressure projection fluid、dry ice、slime mold feedback 放在一起比较状态量和约束；本例没有压力投影、不可压约束、质量守恒。
- 最后把它定位为低成本风格化烟雾背景：核心是 curl noise + feedback advection + 持续注入 + 假法线光照，不是严格流体模拟。

### 学习拆解与前端展示补充

- 增加 curl-field inspector。显示 gyroid 标量场、有限差分 x/y、旋转后的 curl 速度、速度方向、强度和流线调试图。
- 做 feedback-advection panel。展示上一帧采样坐标、curl 位移、径向振荡力、反向采样结果、feedback 衰减和当前颜色写入。
- 建 injection-mode comparison。对比无注入、首帧注入、边界持续注入、中心持续注入和不同 palette 对长期活性的影响。
- 做 fake-normal shading lab。输出 Buffer A 颜色场、邻域红通道差分、假 normal、固定方向光、蓝噪声扰动采样和最终浮雕烟雾。
- 前端展示建议：提供 velocity/curl debug tabs、feedback flow arrows、injection mode switches、radial-force toggle、normal-shading split、stability parameter matrix、license-unknown badge 和“curl noise 反馈烟雾非完整 Navier-Stokes 流体”提示。

## 其他信息

### 可复用技巧

- curl noise 可以由标量噪声的二维偏导组合得到，适合做不会快速塌缩的烟雾流线。
- 反馈 buffer 的边界持续注入颜色，可以让画面长期保持活性。
- 对流体标量场做邻域差分可快速得到假 normal，用很低成本增加体积感。

### 局限

- 这是视觉流场，不解 Navier-Stokes，也没有真实压力投影。
- 图案长期依赖 feedback，单帧截图只能代表当前累计状态。

### 二次复查记录

这篇应该放在“curl noise 反馈烟雾”的教学位置，处在单纯 UV 扰动和真正流体 solver 之间。它有很强的流体视觉，但技术核心是程序噪声生成速度场 + feedback advection，而不是压力投影。作为学习样本，它能帮助读者理解：很多烟雾 shader 的“流体感”并不是从完整物理方程来，而是来自一个持续卷曲、近似无散度的速度场。

最值得讲的是从标量噪声到 curl 速度的转换。代码先用 `gyroid(p)=dot(sin(p), cos(p.yzx))` 构造有空间周期感的三维标量场，再通过多个 octave 的绝对值叠加得到丰富细节。随后对这个标量场做有限差分，用 x/y 两个方向的差值组合出 `vec2(x,-y)`。这种旋转 90 度的梯度关系会天然产生绕行和卷曲感，画面不容易像普通噪声平移那样很快糊成一团。

Buffer A 的 feedback 是第二个关键。当前像素不是直接写新颜色，而是沿 curl 和径向振荡力偏移后，从上一帧采样颜色，相当于让颜色被速度场持续搬运。边缘和首帧持续注入新 palette 颜色，保证系统不会因为衰减和拉伸变成空画面。Image pass 又读取这个颜色场，用邻域红通道差分构造假 normal，再用一个固定方向光加明暗，所以烟雾表面有轻微浮雕和体积感。

手册里可以把它和 `XlsBDf Fluid solver`、`MdSczK Multistep Fluid Simulation` 三者连成一条学习线：`Curling Smoke` 是低成本视觉流场，适合做背景和风格化烟；`XlsBDf` 是把基础流体项压进一个 buffer 的近似 solver；`MdSczK` 则显式拆出压力投影。这样读者能避免把所有“会卷的图案”都误解成同一种流体技术。

### 质量审计记录

审计结论：这是一个 feedback advection + curl noise 烟雾案例，源码没有明确统一许可证。它处在普通 UV 扰动和真正流体 solver 之间，适合教“低成本流体感”的实现边界。

教学拆解应从 Buffer A 开始：`gyroid` 标量噪声叠 octave，有限差分得到二维 curl 速度，再叠加径向振荡力，从上一帧反向采样完成 advection。边缘/首帧注入 palette 颜色，Image pass 再用蓝噪声扰动采样并通过邻域红通道差分做假 normal 与方向光。

质量边界：没有压力投影、粘性求解或质量守恒；视觉长期依赖反馈历史。手册中应明确它是风格化烟雾背景技术，并与完整流体 solver 分层讲。
