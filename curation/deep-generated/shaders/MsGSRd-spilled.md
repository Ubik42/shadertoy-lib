# spilled

```yaml
id: MsGSRd
name: spilled
author: flockaroo
source_url: https://www.shadertoy.com/view/MsGSRd
local_folder: assets/love-top-1000/000623-MsGSRd-spilled
thumbnail: assets/love-top-1000/000623-MsGSRd-spilled/thumbnail.jpg
render_sample: artifacts/render-samples/MsGSRd-spilled.png
deep_status: reviewed_visual_and_code_rotational_feedback_fluid_init_limited
draft_source: curation/generated/shaders/MsGSRd-spilled.md
```

## 视觉判断

缩略图是一张非常像“透明黏稠液体覆盖在图像上”的画面：底层有淡绿色和紫褐色块面，表面被大量卷曲、拉丝、凸起的高光纹路扰动，像湿油漆、凝胶、玻璃胶或被搅动的厚流体。它的视觉重点不是颜色本身，而是液体表面的旋涡边缘、高光脊线和连续流动痕迹。

本地渲染样本接近纯深蓝，不能代表原作。源码和作者描述都说明它依赖反馈 buffer、初始纹理和 `i` 键初始化；批量预览如果没有正确初始化前几帧或没有给键盘通道，就会从空反馈开始，最终只显示无结构的高度场。

## 代码理解

这是 Buffer A + Image 的轻量反馈流体。它不是完整 Navier-Stokes 求解器，也没有显式 pressure projection、速度场/密度场分离或不可压缩约束。作者把它称为 single pass CFD 的快速版，本质是“多尺度局部旋度估计 + 反馈回采 + 高度场着色”。

Buffer A 保存反馈状态。`RotNum = 5` 表示每次围绕当前点取 5 个旋转方向采样，`m` 是一个旋转矩阵，`mh` 是半角旋转矩阵。`randS` 从噪声纹理取每帧变化的随机偏移，作者明确用它避免固定 texture caching 伪影。

核心函数是 `getRot(pos, b)`。它从当前点周围按 `RotNum` 个方向采样上一帧反馈纹理，把采样到的 xy 分量减去 0.5 后，与切向方向 `p.yx * vec2(1,-1)` 点乘，得到局部旋转趋势。最后除以采样数量和尺度平方，形成某个半径 `b` 上的平均旋度估计。

主循环把尺度 `b` 逐级翻倍，最多 20 层，直到超过画面尺度上限。每个尺度上又跑一圈 `RotNum` 采样，把局部旋转转换成速度累积 `v`。如果 `RotNum` 是奇数，代码走更快的分支；偶数版本则需要半角偏移避免对称误差。这个结构让大尺度涡旋和小尺度皱褶同时影响流动。

得到 `v` 后，Buffer A 不是向前写入粒子，而是用 `texture(iChannel0, fract((pos + v * vec2(-1,1) * 2.0) / Res.xy))` 回采上一帧。也就是典型 self-advection：当前像素从上一帧的偏移位置取值。接着中心区域加一点 “motor”，持续向场里注入微小旋转/扰动，防止流动过快停滞。

初始化也在 Buffer A：`if(iFrame<=4 || KEY_I>0.5)` 时直接从输入纹理 `iChannel2` 读取初始图像。这个条件解释了本地预览失败：如果前 5 帧、输入纹理、反馈尺寸或键盘纹理任何一环不对，后续反馈会在空状态上循环。

Image pass 很短，但决定了“液体表面”的观感。`getVal` 读取 Buffer A 颜色长度作为标量高度，`getGrad` 对这个标量做屏幕差分，构造 `vec3(grad, 150.0)` 伪法线。然后用一个固定方向光算 diffuse 和高指数 specular，把反馈图像乘上漫反射，再叠加强高光。缩略图里那些像塑料/凝胶的亮边，主要来自这个高度场法线和 specular。

## 重写简介

一个用反馈纹理做出的快速黏稠流体 shader。Buffer A 通过多尺度旋度采样估计局部旋转速度，再从上一帧偏移回采，实现不求解完整流体方程的 self-advection；Image pass 把颜色标量场的梯度当作高度法线，叠加漫反射和强高光，形成湿润、黏稠、被搅动的泼洒液体表面。适合学习轻量反馈模拟和“用 shading 放大模拟质感”。

## 教学拆解

建议按五层学习：

1. 先读初始化。前几帧或按 `i` 键从纹理重置状态，这是所有反馈模拟成立的前提。
2. 再读 `getRot`。它不是计算真实速度，而是从环形邻域采样中估计局部旋转趋势；理解这个函数就理解了“旋涡从哪里来”。
3. 再读多尺度循环。`b *= 2.0` 让小纹理和大涡旋都参与速度累积；随机角度让每帧采样分布变化，时间上逼近平均。
4. 再读 self-advection。当前像素从上一帧偏移位置回采，反馈历史因此被不断卷曲、拉伸和折叠。
5. 最后读 Image pass。流体感很大一部分不是模拟本身，而是把标量梯度变成法线后打高光。

练习时可以先把 Image pass 改成直接显示 Buffer A，观察没有高光的反馈图案；再把 `RotNum` 改成 3、5、7 比较旋度精度和成本；然后关闭中心 motor，观察流动是否衰减；最后把 `vec3(grad,150.0)` 的 z 值调小，看看高光脊线如何变强。

## 可复用技巧

- 只估计旋度并做反馈回采，也能产生足够可信的视觉流体，不一定要完整流体求解。
- 多尺度采样能同时制造大涡旋和小皱褶，是这类流体纹理的关键。
- 每帧随机采样角度可以减轻固定采样伪影，用时间平均换视觉稳定。
- 初始纹理和重置键是反馈 shader 的重要交互设计，不应只当调试功能。
- 标量场梯度生成伪法线，再叠加 specular，是把 2D 模拟变成“有厚度表面”的便宜办法。

## 局限

- 它是视觉近似，不保证质量守恒、不可压缩或物理准确。
- 反馈历史、输入纹理、分辨率和初始化顺序都会显著影响结果；批量单帧截图容易失败。
- 缩略图的“黏稠质感”高度依赖 Image pass 的高光，直接复用 Buffer A 不会有同样的材质感。
- 源码注释为 CC BY-NC-SA 3.0，公开复用或商用前需要处理许可。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P1；它是 top 1000 中高人气的短代码反馈流体案例，适合补入“反馈模拟 / 旋度驱动 / 高度场法线着色”章节。
- 视觉复查：缩略图表现为湿润、厚重、带强高光的泼洒液体纹理；本地截图停在深蓝空状态，符合初始化失败风险。
- Pass / 状态结构：Buffer A 做反馈状态、旋度估计、多尺度 self-advection、中心 motor 和初始化；Image 从 Buffer A 生成标量梯度法线并做 diffuse/specular 着色。
- 源码关键点：`RotNum=5`、`getRot` 环形旋度采样、`randS` 每帧随机角、20 层尺度翻倍、`iFrame<=4 || KEY_I>0.5` 初始化、`getGrad` 伪法线。
- 资源判断：没有模型资源；外部纹理用于初始化/噪声，视觉主体来自反馈模拟和着色。
- 后续可扩展笔记：拆成“旋度驱动 self-advection”“反馈 shader 初始化策略”“标量场法线与湿润高光”三个教学条目。

## 质量审计记录

复查日期：2026-07-08

- 分类结论：归入“旋度驱动 feedback fluid / self-advection / 初始化纹理 / 高度场湿润高光”。不归入体积渲染或真实 Navier-Stokes；它是 2D 反馈场加表面着色，不是沿射线积分的 volume。
- 源码证据：Buffer A 的 `RotNum=5`、`getRot`、20 层尺度翻倍和 `randS` 随机角度构成旋度估计；`texture(iChannel0, fract((pos+v*vec2(-1,1)*2.0)/Res.xy))` 是反向回采 self-advection；`iFrame<=4 || KEY_I>0.5` 决定从 `iChannel2` 初始化状态。
- 着色证据：Image pass 的 `getVal/getGrad` 把 Buffer A 颜色长度当标量高度，再用 `vec3(getGrad(...),150.0)` 构造法线，最后叠加强 specular。缩略图中的黏稠玻璃胶质感主要来自这层高光。
- 预览状态：当前本地 render sample 是纯深蓝空状态，和缩略图差异很大，说明初始化或 settle 帧没有跑到位。因此保留 `init_limited` 状态；后续需要固定初始化帧、按 `I` 重置和长帧数序列。
- 教学拆法：先直接看 Buffer A 状态，再开启 Image 高光；这样能分清“反馈模拟负责卷曲纹理”，“梯度法线负责湿润材质”。这是反馈流体近似教学，不是物理流体课程。
