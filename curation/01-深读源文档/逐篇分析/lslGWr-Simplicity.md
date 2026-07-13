# Simplicity

```yaml
id: lslGWr
name: Simplicity
author: JoshP
source_url: https://www.shadertoy.com/view/lslGWr
local_folder: assets/love-top-1000/000240-lslGWr-Simplicity
render_sample: artifacts/render-samples/lslGWr-Simplicity.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。

## 视觉理解

截图是蓝色深空/云雾中爆出一团金白色分形光。左下最亮，向右逐渐变成暗蓝雾状卷曲，细节像电浆、云团和微小分形纹理混在一起。

## 代码理解与教学拆解

### 当前代码阅读

核心 `field(p)` 来自 fractalforums 的简单分形公式。它在 32 次循环里反复做 `p = abs(p) / dot(p,p) + offset`，也就是绝对值折叠加球面反演，再用当前半径平方 `mag` 与上一次 `prev` 的差值做指数权重累积。半径变化越接近某种稳定/周期状态，亮度贡献越强。

`mainImage` 只把屏幕坐标放进一个固定 3D 切片，并加一点慢速时间偏移；颜色由场值 `t` 的不同幂映射到 RGB：红通道用 `t^3`，绿通道用 `t^2`，蓝通道用 `t`，所以亮处偏金白，暗处偏蓝。边缘 vignette 让画面集中在中心区域。

### 教学拆解建议

- 教学书中和 Mandelbox、Fractal Land、Nebula 类条目区分“切片公式”和“raymarched fractal”。
- 可补“abs fold + sphere inversion + orbit trap brightness”的示意。
- 前端标签建议补 inversion-fractal-field、formula-texture、abstract-energy-cloud。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：云、雾、烟与体积积分、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 3，定位：案例样本。

学习说明：

一个极简分形场 shader。它用 abs 折叠和球面反演迭代 3D 点，再根据连续迭代半径变化的稳定程度累积亮度，最终把场值映射成金白到深蓝的电浆云雾。

学习要点：
- 这篇是单点公式场/分形纹理，不是体积 raymarch：每个像素只把屏幕坐标放入一个 3D 切片点。
- `abs(p)` 做镜像折叠，`/dot(p,p)` 做球面反演式放大，固定 offset 把轨道推入复杂吸引结构。
- 亮度不是距离，而是相邻两次半径平方 `mag` 与 `prev` 的变化稳定性；变化越小，指数权重越高。
- `w=exp(-i/7)` 让前几轮折叠贡献更大，避免深层噪声把整体结构打碎。
- `(t^3, t^2, t)` 式 RGB 幂映射用一个标量场生成金白高光和暗蓝雾底，是非常经济的热光调色。
- 微小三轴时间偏移只让切片慢漂，不改变公式本质；它适合背景能量云，不适合精确可控形体。

练习方向：
- 先实现 `field(p)` 并输出灰度 `t`，不要加颜色和 vignette，观察公式场本身。这个 shader 每个像素只评估一个 3D 切片点，灰度场就是核心；先看标量结果，才能理解后续热光调色只是包装。
- 分别关闭 `abs`、关闭 `/mag`、改变 offset，记录镜像折叠、球面反演和偏移各自的作用。`abs` 提供镜像对称，`/dot(p,p)` 提供靠近原点的反演放大，offset 把轨道推入复杂吸引区域。三者组合才形成密集分形云纹。
- 把亮度从 `abs(mag-prev)` 稳定性改成直接 `mag` 或迭代次数，比较分形云纹的柔和度。原版关注相邻两次半径平方变化较小的位置，类似 orbit stability/trap；如果直接用半径或迭代次数，纹理会更硬或更均匀。
- 单独调试 RGB 幂映射：`(t,t,t)`、`(t^2,t,t)`、`(t^3,t^2,t)` 三版并排看热光层次。同一个标量场通过不同幂次映射到 RGB，可以得到金白高光和深蓝雾底，这是非常经济的调色方法。
- 尝试沿视线采样多次 `field` 做简易体积积分，和原版单切片比较成本与空间可信度。多采样会更有穿行厚度，但成本和透明度控制复杂很多；原版优势是极简、稳定、适合背景纹理。
- 文档中标清它是单点公式场/3D 切片纹理，不是 raymarched fractal 或可控几何体；许可未明时只做学习记录。它适合讲公式场和分形纹理，不适合作为几何建模或真实体积渲染样本。
- 增加 fractal-iteration inspector。逐轮显示 `p`、`abs(p)`、`mag=dot(p,p)`、反演后位置、offset 后位置、`abs(mag-prev)` 和本轮亮度贡献。
- 做公式部件消融。关闭 `abs`、关闭 `/mag`、修改 offset、取消前几轮权重四版并排，解释镜像折叠、球面反演和偏移各自贡献。
- 建 orbit-stability 亮度面板。直接半径、迭代次数、`abs(mag-prev)` 稳定性三种亮度依据对比，说明原版为什么更像柔和电浆云。
- 做单切片/多采样对照。原版单点 3D 切片、沿 ray 8/16/32 次采样和简易 alpha 积分比较空间厚度与成本。
- 前端展示建议：提供 iteration-state table、formula-ablation toggles、orbit-stability graph、power-color mapping compare、slice-vs-volume experiment 和“公式场纹理非 raymarched fractal”提示。

## 其他信息

### 可复用技巧

- `abs(p)/dot(p,p)+offset` 是少量代码生成复杂分形云纹的高性价比公式。
- 用相邻迭代半径差的指数衰减做 density，比直接显示距离更柔和。
- RGB 使用不同幂次映射，可以用一个标量场得到自然的热光色。
- 微小时间偏移足够让静态分形产生缓慢漂移。

### 局限

- 未在源码中看到明确许可声明。
- 这是单个 3D 切片/场可视化，不是真正体积 raymarch。
- 语义偏抽象，适合做能量云、宇宙雾和背景纹理。

### 二次复查记录

Simplicity 是“极少代码的反演折叠分形场”样本。它没有 raymarch，也没有表面距离；每个像素只把屏幕坐标放进一个 3D 点，然后在 `field` 中迭代 32 次。教学时应放在 fractal field / formula texture，而不是体积渲染或 SDF。

公式核心是 `p = abs(p)/mag + vec3(-.5,-.4,-1.5)`，其中 `mag=dot(p,p)`。`abs(p)` 把空间折到第一象限，`/mag` 是球面反演式放大，常量 offset 再把点移回一个会产生复杂吸引结构的位置。每轮用 `w=exp(-i/7)` 让前几轮权重大，`exp(-strength*pow(abs(mag-prev),2.3))` 在当前半径平方和上次半径平方接近时增加亮度，因此画面像稳定轨道附近发光。

颜色非常经济。`field` 输出一个标量 `t`，主函数用 `(1.8*t^3, 1.4*t^2, t)` 映射 RGB：低值主要是蓝，强值迅速变成金白。`v` 是边缘 vignette，`p += .2*sin(time/...)` 只做非常慢的三轴漂移。整个效果说明：分形公式本身足够丰富时，调色和动画可以非常克制。

复用上，它适合背景能量云、宇宙雾、封面纹理和过场视觉。如果想转成真正可穿行的体积，需要沿视线多点采样 `field` 并做 alpha/光照积分；如果想做可控形体，则要放弃这种纯公式场或增加 domain mask。源码未见明确许可，公开复用前应确认。

### 质量审计记录

审计结论：这篇应归入 inversion fractal field / formula texture，而不是体积 raymarch 或 SDF fractal。每个像素只评估一个 3D 切片点，复杂纹理来自 32 次 `abs(p)/dot(p,p)+offset` 的折叠反演迭代。

教学手册中建议把它作为“公式场如何产生复杂云纹”的短课：`abs(p)` 做镜像折叠，`/mag` 做球面反演式放大，固定 offset 让轨道进入复杂吸引结构；亮度由 `exp(-strength*pow(abs(mag-prev),2.3))` 记录相邻半径平方变化较小的位置，接近 orbit-trap/稳定轨道可视化。RGB 的 `t^3/t^2/t` 映射则把同一个标量场分成金白高光和暗蓝雾。

质量边界：源码只标出 fractalforums 公式来源，未见明确许可证。它适合做背景、能量雾、封面纹理和公式讲解；若要可穿行体积，需要沿射线多次采样并重新做 alpha/散射积分。
