# Kleinian Seahorse

```yaml
id: Ns2fzy
name: Kleinian Seahorse
author: tdhooper
source_url: https://www.shadertoy.com/view/Ns2fzy
local_folder: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse
thumbnail: assets/love-top-1000/000123-Ns2fzy-Kleinian_Seahorse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kleinian_path_traced_feedback
```

## 简介

一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。

## 视觉理解

缩略图是粉紫色调的 Kleinian 分形卷曲体，外形像海马或螺旋珊瑚，背景有柔焦光斑。画面不是普通 SDF 物体，而是分形距离估计 + 景深 + 路径追踪积累后的摄影式结果。

视觉重点有三层：分形折叠产生的细密边界、偏粉紫的 orbit-trap 配色、以及大光圈背景虚化。它适合归入“分形形体”“路径追踪积累”“景深/后处理”参考。

## 代码理解与教学拆解

### 当前代码阅读

核心渲染在 Buffer A，Image pass 只负责把累积颜色除以采样权重后做 ACES tone map 和 gamma。Buffer A 自反馈读取上一帧，所以画面质量依赖多帧积累。

`JosKleinian` 是主距离估计函数，先做平移，再用 `wrap`、`TransA`、球反演和 80 次左右的 Kleinian group 迭代得到距离与 orbit trap。`shadeModel` 用 orbit trap 的分量驱动 `spectrum` 调色，形成粉紫到橙色的分形表面色带。

`draw` 是路径追踪主循环。相机固定在近距离位置，先做一次焦点命中估计，再用镜头采样扩散射线，最多 3 次 bounce。每次命中后计算法线、材质色、漫反射方向，并用 `sampleDirect` 对太阳方向做 cone sample 和阴影 march。背景来自 `env`，最终和上一帧 Buffer A 做累积。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer Buffer A self-feedback | 0:4dXGR8 |

### 教学拆解建议

- 本地运行多帧预览，确认积累收敛速度和截图中的柔焦程度。
- 分离 `JosKleinian` 的可调参数，整理出“分形形体调参表”。
- 检查是否真的需要 audio 标签；本轮源码里没有看到音频采样路径。
- 教学书中可和 Menger/KIFS 类分形对照：这里重点是 Kleinian wrap/transform 与 orbit trap，而不是 box fold。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：PBR、BRDF、粗糙度与金属度、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个带路径追踪积累的 Kleinian 分形海马。Buffer A 对分形距离场做多次采样、景深和直接光阴影，Image pass 再把累积结果 tone map 成柔焦的粉紫分形照片效果。

学习要点：
- 这篇是 Kleinian distance estimator 与摄影式 path tracing/DOF 积累的组合，不是手工海马模型。
- `JosKleinian` 通过平移、wrap、TransA、球反演和多次 Kleinian group 迭代得到距离估计。
- 同一迭代过程维护 `orbitTrap`，几何命中和粉紫 spectrum 材质共享折叠轨迹信息。
- Buffer A 自反馈把多帧采样累积起来，Image pass 只负责样本归一、ACES 和 gamma。
- `draw` 先估计焦点命中点，再做镜头圆盘抖动并重定向 ray，形成明显景深和柔焦背景。
- 路径循环最多 3 bounce，每次结合法线、材质、太阳 cone sample、阴影 march 和漫反射采样。
- 学习时要先固定渲染框架，再调 wrap/反演/orbit trap 参数，否则分形形体很容易失去可读轮廓。

练习方向：
- 第一阶段只看 `JosKleinian()`。关闭 path tracing、DOF 和反馈累积，只输出距离估计、迭代次数、orbit trap 调试色和基础法线；确认分形形体与材质分区来自同一折叠过程。
- 第二阶段拆 Kleinian 变换参数。分别调 wrap、TransA、球反演半径、迭代次数和 scale，记录哪一类参数改变大轮廓，哪一类参数只增加褶皱细节；避免一上来乱调导致海马轮廓消失。
- 第三阶段加入普通 raymarch 表面着色。只做单次命中、法线、太阳方向、阴影和 orbit trap spectrum 材质，确认粉紫材质分区和表面稳定性；这一步是进入摄影采样前的几何基线。
- 第四阶段实现焦点命中估计与 lens jitter。先估计焦点距离，再从镜头圆盘抖动重定向 ray；分屏比较无景深、有景深、错误焦点三种版本，并输出焦点距离调试值。
- 第五阶段接入自反馈 Buffer 累积。观察首帧噪声、多帧收敛速度、相机移动后的历史残留和截图所需帧数；前端预览应等待稳定帧，而不是拿首帧判断质量。
- 第六阶段加入 path tracing 采样层。逐步打开 direct light cone sample、阴影 march、最多 3 bounce 漫反射和材质随机采样，记录每一层对柔焦摄影感、噪声和收敛的贡献。
- 第七阶段做“海马联想”分析。固定分形参数，改变相机角度、焦距、景深和裁切，看哪些条件下轮廓像海马，哪些条件下只是抽象 Kleinian；这能避免把参数偶然性误认为手工模型。
- 最后回查算法组件来源并写边界：学习页重点讲 Kleinian wrap/transform、orbit trap、DOF 和多帧采样，不把混合代码直接当可复用模板。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 Kleinian 分形距离估计与摄影式路径追踪结合的参考样本，适合放在 orbit trap 和普通分形 raymarch 之后。
- 前端分层建议：显示 Kleinian distance、iteration/orbit trap、基础 raymarch、orbit trap 材质、直接光阴影、DOF、Buffer A 积累和 Image tone map。
- 关键对照：无 DOF、单帧噪声、多帧收敛、不同焦点距离四种模式最能说明摄影感不是来自几何本身。
- 运行边界：依赖自反馈多帧积累，前端预览应提供首帧/稳定帧对比，并标记算法组件来源需回查。
- 前端展示建议：做成“Kleinian Seahorse 摄影分形页”，用固定渲染框架下的分形参数表解释海马轮廓如何出现。

## 其他信息

### 可复用技巧

- Orbit trap 不只用于调色，也能让分形不同折叠区域产生稳定的材质分区。
- 自反馈 Buffer 可以把昂贵的路径追踪采样摊到多帧，适合静态相机或低速运动镜头。
- 先估计焦点命中点，再做镜头抖动，可以用较少代码得到明显景深。
- 直接光 cone sample 加阴影 march，是在分形场景里提高立体感的关键。

### 局限

- 依赖历史帧积累，首帧噪声和相机变化后的收敛都需要时间。
- 分形函数、采样函数和路径追踪结构混在一个 pass 内，改造时需要先拆清距离场、材质、采样三部分。
- 源码中引用了多个作者的算法组件，复用到公开项目时要回查页面和注释里的原始来源。

### 二次复查记录

Kleinian Seahorse 应放在“分形距离估计 + 摄影式路径追踪”的分支。它的视觉主体不是手工建模的海马，而是 Kleinian group 迭代后形成的卷曲边界；“海马感”来自分形在特定参数、相机距离和景深下呈现出的轮廓联想。

`JosKleinian` 是核心。它对点做平移、可选球反演、`wrap` 周期折叠、分离线判断、`TransA` 变换和最多 80 次迭代，同时维护 `DF` 作为距离估计缩放因子，并把迭代中最小位置写入 `orbitTrap`。距离返回值决定 raymarch 命中，orbit trap 则交给 `shadeModel` 转成 spectrum 色带。这样几何和材质共享同一个迭代过程，颜色不是贴上去的，而是折叠轨迹的副产品。

路径追踪部分给这个分形增加摄影感。`draw` 先做一次焦平面附近的 march，如果没命中就对相机原点做圆盘抖动，再重新指向焦点，形成背景柔焦。真正路径循环最多 3 bounce，每次计算法线、材质 albedo、太阳 cone sample 和阴影 march，再向法线半球采样漫反射方向。Buffer A 自反馈累积多帧，Image pass 只负责除以样本权重、ACES 和 gamma。

教学上它适合说明“分形 shader 不只是炫公式”。完整拆法应是：分形迭代产生距离和 orbit trap；raymarch 找表面；orbit trap 给材质分区；path tracing 和景深把数学结构变成照片。学习者如果只调 `JosKleinian` 参数，容易迷路；应先固定渲染框架，再观察 wrap、反演、迭代次数、orbit trap 对轮廓和颜色的影响。

### 质量审计记录

审计结论：这是 Kleinian fractal distance estimator 与路径追踪/景深积累结合的摄影式分形案例，应放在 geometry.space-repetition-folding / fractal distance estimator path tracing 节点。它的“海马”来自特定分形参数、相机距离和景深下的轮廓联想，而不是手工建模。

教学拆解应分四段：`JosKleinian()` 通过 wrap、TransA、球反演和多次 Kleinian group 迭代得到距离估计，同时维护 orbit trap；raymarch 用距离估计找表面，`shadeModel()` 用 orbit trap 转 spectrum 色带；`draw()` 先估计焦点命中，再用镜头圆盘抖动重定向 ray，形成明显 DOF；路径循环最多 3 bounce，每次做材质、太阳 cone sample、阴影 march 和漫反射采样。Buffer A 自反馈负责多帧积累，Image pass 做样本归一、ACES 和 gamma。

质量边界：依赖历史帧收敛，分形和路径追踪混在同一 pass，改造需先拆距离、材质、采样。手册中应把它作为“数学分形如何被摄影化”的案例。
