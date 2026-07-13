# Mycorrhizae [294]

```yaml
id: 33VGzW
name: Mycorrhizae [294]
author: diatribes
source_url: https://www.shadertoy.com/view/33VGzW
local_folder: assets/love-top-1000/000119-33VGzW-Mycorrhizae_294_
thumbnail: assets/love-top-1000/000119-33VGzW-Mycorrhizae_294_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_codegolf_fungal_tunnel_density_deep
```

## 简介

一个 code-golf 风格的菌丝隧道密度 shader。它沿视线做 100 次采样，把采样点随 z 旋转成螺旋空间，用 `sin(x+y)` 定义基础条纹，再叠加多尺度 cosine 扰动形成细丝；采样点越接近条纹，步长越短且亮度按 `1/s` 累积，最后用 tanh 和中心距离压出白色菌丝洞。

在学习地图里，它是“短代码体积感”的案例。它说明隧道、烟丝、菌丝不一定要显式 SDF 表面，也可以用接近度和亮度累积制造。

## 视觉理解

画面像进入一团菌丝、根网或烟雾状的有机隧道：中心有强白光，四周是大量灰白细丝旋转聚拢，边缘逐渐没入黑暗。它不是明确的实体表面 raymarch，而更像沿射线对“离菌丝结构有多近”进行亮度累积。

这个案例的价值在于极短代码里同时做了相机推进、扭曲、伪噪声细丝和中心发光。它没有函数拆分，变量名也被压缩，但核心其实清楚：每一步沿 z 方向前进，把 xy 随 z 旋转成螺旋空间，用 `sin(p.y+p.x)` 定义基础条纹，再用多 octave 的 cosine 扰动把条纹撕成菌丝，最后用 `1/s` 累积亮度。

它适合放在“code-golf 体积/隧道密度累积”章节。学习重点是把压缩写法还原成正常 shader 思路。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

主循环只有一个 `for`，但里面嵌套了一个噪声循环：

```glsl
for(o*=i; i++<1e2; d += s = .01 + abs(s)*.8, o += 1./s)
    for (p = vec3(u * d, d+t+t),
         p.xy *= mat2(cos(p.z*.2+vec4(0,33,11,0))),
         s = sin(p.y+p.x),
         n = 1.; n < 32.; n += n )
             s -= abs(dot(cos(.3*t+p*n), vec3(.3))) / n;
```

外层循环可以理解为 100 步 raymarch。`d` 是沿射线的总距离，`p = vec3(u*d, d+t+t)` 相当于从原点朝屏幕方向走到当前采样点，并让 z 随时间推进。`u*d` 让远处采样覆盖更大的 xy 范围，形成透视。

`p.xy *= mat2(cos(p.z*.2+vec4(0,33,11,0)))` 是压缩版旋转矩阵。正常写法近似于 `p.xy *= rot(p.z*.2)`，让 xy 平面随深度旋转，于是细丝被卷成隧道。

基础距离/密度来自：

```glsl
s = sin(p.y+p.x);
```

这是一组斜向周期条纹。内层循环 `n=1,2,4,8,16` 叠加多尺度扰动：

```glsl
s -= abs(dot(cos(.3*t+p*n), vec3(.3))) / n;
```

`cos(p*n)` 产生三维周期场，`/n` 让高频权重递减。它不是严格 noise，但效果类似 fBM，把直条纹扭成丝状、毛状结构。

步长和亮度都由 `s` 控制：

```glsl
d += s = .01 + abs(s)*.8;
o += 1./s;
```

离结构越近，`abs(s)` 越小，步长越短，同时 `1/s` 亮度越高。最后：

```glsl
o = tanh(o/2e4/length(u));
```

`tanh` 压缩高亮，`/length(u)` 让中心更亮，形成隧道中央的白光。

### 教学拆解

建议按五步读：

1. 先把 `p = vec3(u*d,d+t+t)` 还原成 ray position。
2. 再把 `mat2(cos(...))` 还原成 z 相关旋转。
3. 再看 `sin(p.y+p.x)`，理解基础斜向条纹。
4. 再看 `n*=2` 的 cosine 扰动，理解伪 fBM 细丝。
5. 最后看 `d += .01+abs(s)*.8` 和 `o += 1/s`，理解步长和亮度为什么共用一个量。

练习时可以删掉内层 noise，只保留 `sin(p.y+p.x)`；再逐步打开 `n=1,2,4...`，观察直条纹如何变成菌丝。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、性能、压缩表达、Code Golf 与 Demoscene 技巧、Hash、随机、噪声与 fBM。难度 2，定位：案例样本。

学习说明：

一个 code-golf 风格的菌丝隧道密度 shader。它沿视线做 100 次采样，把采样点随 z 旋转成螺旋空间，用 `sin(x+y)` 定义基础条纹，再叠加多尺度 cosine 扰动形成细丝；采样点越接近条纹，步长越短且亮度按 `1/s` 累积，最后用 tanh 和中心距离压出白色菌丝洞。

在学习地图里，它是“短代码体积感”的案例。它说明隧道、烟丝、菌丝不一定要显式 SDF 表面，也可以用接近度和亮度累积制造。

学习要点：
- code-golf shader 要先还原变量职责：`d` 是 ray distance，`p` 是采样点，`s` 是接近度/步长，`o` 是累积亮度。
- `p.xy` 随 `p.z` 旋转，把普通斜向条纹卷成有中心吸入感的螺旋菌丝隧道。
- `sin(p.x+p.y)` 提供基础条纹，内层 `n=1,2,4,8,16` 的多尺度 cosine 扰动把条纹撕成毛状细丝。
- `s` 同时控制步长和亮度：越接近细丝走得越慢，`1/s` 累积越亮，这是空间感和发光感的核心。
- `tanh` 压缩强累积亮度，`/length(u)` 强化中心白光；它没有表面、法线或阴影，只有密度接近度积分。

练习方向：
- 第一阶段把 code-golf 循环展开。改写成 `rayDistance`、`samplePosition`、`density`、`stepSize`、`accumulatedLight` 等命名变量，保持视觉与原版一致。先让变量职责清楚，再讨论美术效果。
- 第二阶段只保留基础螺旋条纹。用 `sin(p.x+p.y)` 和 z 相关 xy 旋转得到干净隧道，输出采样点、旋转角度和密度值。确认空间吸入感来自深度旋转与透视采样。
- 第三阶段逐层加回 cosine octave。分别开启 `n=1,2,4,8,16` 的多尺度扰动，保存每层结果和最终合成，观察直条纹如何被撕成菌丝、烟丝或根网。
- 第四阶段比较亮度累积公式。测试 `1/s`、`exp(-s)`、`smoothstep`、clamp 和自定义 falloff，比较发光细丝硬度、中心过曝、背景噪点和层次感。这个阶段解释接近度积分如何替代 SDF 表面命中。
- 第五阶段调后期压缩与构图。调整 `tanh` 压缩、`length(u)` 中心增强、步数上限、步长下限和色彩曲线，观察 code-golf 体积感如何依赖强后期。
- 第六阶段写对照边界。和严格 SDF tunnel、真实体积云、reaction diffusion 做对照，标明本例没有表面、法线、阴影或真实菌丝模拟，只是短代码密度接近度累积。
- 增加变量还原对照表。左列放原始压缩变量 `d/p/s/o/n`，右列放展开命名、数据范围、视觉作用和调试输出，帮助学习者跨过 code-golf 可读性门槛。
- 做单 ray 采样剖面。沿中心和边缘各选一条射线，记录每步 distance、旋转后位置、density、stepSize、light contribution 和累计亮度，说明中心白光如何被堆出来。
- 做伪噪声规则性测试。改变 cosine octave 的频率、相位和权重，观察菌丝何时变成规则条纹、毛状根网或杂乱烟雾，区分廉价周期噪声与真实随机噪声。
- 做色彩迁移练习。保持密度场不变，分别调成白色菌丝、绿色菌根、红色能量隧道、蓝色星云，说明主题语义主要来自调色和后期，不来自真实生物模拟。
- 前端学习页建议提供“原始一行循环 / 展开伪代码 / 密度切片 / 单 ray 累积 / 最终图”五个视图，把它作为 code-golf 还原训练样本。

- 增加 code-golf 变量还原面板。把 `d/p/s/o/n` 映射到 rayDistance、samplePosition、densityOrStep、accumulatedLight、octave，并显示每个变量的范围和视觉职责。
- 做螺旋条纹密度切片。分别显示 z 相关 xy 旋转前后坐标、`sin(p.x+p.y)` 基础条纹、每个 cosine octave 和最终 pseudo-fBM 细丝场，说明菌丝感来自条纹被多频扰动撕裂。
- 建单 ray 累积剖面。选中心 ray 与边缘 ray，记录 distance、rotated position、density、stepSize、light contribution、accumulated brightness 和最终 `tanh/length(u)` 压缩结果。
- 做非 SDF 边界提示。提供与严格 SDF tunnel 的并排对照，标出本例没有表面命中、法线、阴影或实体材质，学习对象是接近度密度积分。
- 前端展示建议：提供 compressed-loop/expanded-pseudocode split view、octave toggles、density slice viewer、single-ray accumulation graph、SDF-vs-density compare 和“code-golf 体积感训练样本”提示。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“code-golf 密度积分隧道”的入门到中阶案例。它不是 SDF 表面，也不是真实菌丝模拟，适合训练学习者把压缩变量还原成 ray distance、sample position、density 和 accumulated light。
- 前端分层建议：提供 compressed loop / expanded pseudocode 双栏，再拆成 z 相关旋转、基础 `sin(x+y)` 条纹、cosine octave 扰动、step/light 共用 density、tanh 中心压缩五层。
- 关键运行展示：显示只保留基础条纹、逐层开启 n=1/2/4/8/16 octave、中心 ray/边缘 ray 累积剖面、最终白色菌丝洞四个状态。这样能看清细丝来自多频周期扰动，而不是模型或纹理。
- 参数实验建议：调 octave 权重、频率、相位、步长下限、亮度 falloff、中心增强和 tonemap。重点记录直条纹、菌丝、烟雾、杂乱噪声之间如何切换。
- 前端展示建议：索引中标明 non-SDF density accumulation。相似案例应连接 Microraymarcher、Neon Tunnel、体积云和严格 SDF tunnel，让学习者比较“接近度积分”和“表面命中”的差别。

## 其他信息

### 可复用技巧

- code-golf shader 要先还原变量职责，再谈视觉。
- 旋转隧道可由 z 相关的 xy 旋转快速得到。
- `1/distance` 式亮度累积很适合发光细丝。
- 多尺度 cosine 可以当作廉价噪声使用。
- `tanh` 是压缩强累积亮度的好工具。

### 局限

- 这不是严格 SDF，不能得到可靠法线、阴影或实体表面。
- 细节来自周期 cosine，某些角度会显得规则。
- 代码高度压缩，可读性差，移植时应先展开成命名函数。
- 亮度依赖 `length(u)` 中心增强，画面构图比较固定。

### 二次复查记录

这条适合放在“code-golf 体积密度累积”的章节。源码几乎没有函数抽象，但主线很清楚：外层循环沿视线走约 100 次，`p = vec3(u*d, d+t+t)` 把屏幕坐标和深度组合成采样点，`p.xy *= mat2(cos(...))` 用压缩旋转矩阵让 xy 随 z 扭转，于是普通条纹被卷成隧道。

密度信号来自 `s = sin(p.y+p.x)` 和内层 `n=1,2,4,8,16` 的 cosine 扰动。这个内层不是标准 noise 函数，却起到了 fBM 式的多频撕裂作用：低频决定菌丝走向，高频把条纹打散成毛状细节。`s` 同时控制步长和亮度，`d += .01 + abs(s)*.8` 表示接近结构时走得更慢，`o += 1./s` 表示接近结构时累积更亮。

教学时要先把压缩变量还原成 `rayDistance`、`samplePosition`、`density`、`accumulatedLight`，再解释视觉。它很适合和严格 SDF raymarch 对照：这里没有表面、法线或阴影，只有“离细丝场越近越亮”的密度积分。改写练习可以先删掉内层扰动得到干净螺旋条纹，再逐层加回 cosine octave，学习短代码如何产生有机体积感。

### 质量审计记录

- 分类确认：应放在空间折叠/code-golf 体积密度案例。它不是 SDF 表面，也不是真实菌丝模拟，而是旋转条纹场的近场亮度累积。
- 技术可信度：已有分析准确拆出 ray distance、z 相关旋转、基础 sine 条纹、多 octave cosine 扰动、步长/亮度共用 `s` 和 tanh 压缩。需要强调无可靠法线/阴影。
- 学习价值：适合讲短代码如何做体积隧道感。读者能看到密度场不命中表面，也可以通过接近度积分产生强空间视觉。
- 对照关系：可与 Microraymarcher、Neon Tunnel、体积云和严格 SDF tunnel 对照；本例代表 code-golf 的有机密度路线。
