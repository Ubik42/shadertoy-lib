# Stormy Torus [527]

```yaml
id: tcccRl
name: Stormy Torus [527]
author: Jaenam
source_url: https://www.shadertoy.com/view/tcccRl
local_folder: assets/love-top-1000/000130-tcccRl-Stormy_Torus_527_
thumbnail: assets/love-top-1000/000130-tcccRl-Stormy_Torus_527_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_stormy_torus_golf_cc_by_nc_sa
```

## 简介

一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。

## 视觉理解

画面是透明玻璃质感的环面，内部像有风暴云团和电流在旋转。背景黑色，环面边缘带蓝白高光和虹彩，整体是“storm in a donut”的紧凑程序视觉。

原始标签包括：3d, raymarch, torus, clouds, volumetric, turbulence, donut, iridescence, short, golf。原始描述说明作者在尽量短的代码里混合多种技术。源码内写明 CC BY-NC-SA 4.0。

## 代码理解与教学拆解

### 当前代码阅读

这是单 Image pass，无外部输入。所有逻辑都在 `mainImage()` 内，并提供一份 “Not so golfed version” 注释，便于理解。

主循环最多 100 步，用 `d` 表示沿视线累积距离，`k = vec3((I+I-r.xy)/r.y*d, d-10.)` 生成当前采样点。`k.xz` 随时间旋转；当 `k.y < -6.3` 时做一次折返并降低最终亮度 `m`，形成镜面/下半部变化。

内层循环用 `p.yz += cos(...) - abs(dot(sin(...), ...))` 迭代扰动点位，制造风暴湍流。距离估计混合两类形态：`sin(length(ceil(4.*k.z)+k))` 的格状/云状纹理，以及 `sin(length(p)-1.)` 的球形扰动，再与 torus 距离 `sqrt(dot(k,k)+16.-8.*length(k.xy))-1.5` 做 `max()`。颜色每步用 `1.3/w * sin(vec4(1,2,3,1)+i*.5)` 累积，最后 `tanh(O*O/1e6)*m` tone map。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 前端主题补充 `code-golf`, `storm-torus`, `volumetric-turbulence`, `cc-by-nc-sa`。
- 与其它 compact volumetric 和 torus raymarch 条目建立交叉引用。
- 可把注释里的非 golf 版本转成伪代码，方便 AI 解释。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：云、雾、烟与体积积分、SDF 基元、布尔组合与 Raymarching。难度 3，定位：案例样本。

学习说明：

一个 code golf 风格的体积环面风暴样本。它适合学习如何用极少变量把 torus 距离、湍流扰动、体积累积和色相变化压在一个 march 循环里。

学习要点：
- 对 torus 距离和噪声形态取 `max()`，可以把云状纹理限制在环面结构附近，形成“体积风暴被关在环里”的效果。
- 内层 `p.yz` 扭动和 `sin(length(...))` 云状项负责风暴感，torus 只负责外部约束。
- `tanh()` 是 compact shader 常用 tone mapping，能压住高亮累积并保留蓝白边缘光。
- 注释中的未压缩版本可作为理解 golfed 主体的桥梁，学习时应先还原 ray setup、torus constraint、turbulence、accumulation、tone map 五段。

练习方向：
- 第一阶段先读未压缩版本。把采样点 `k`、扰动点 `p`、距离/密度 `w`、步数相位和输出颜色分开命名，写一份注释版伪代码与 golfed 代码对照。
- 第二阶段只保留 torus 约束。用普通 torus 距离做一个空心环，输出距离、法线和 ray steps；先看几何约束，不看风暴体积。
- 第三阶段加入云状密度。用 `max(torus, noiseShape)` 或等价组合把云密度限制在环面附近，比较无限云、torus-only、torus-constrained cloud 三种版本。
- 第四阶段加入内部湍流。逐步打开 `p.yz` 正弦扭动、`sin(length(...))` 云状项和时间旋转，观察风暴纹理如何从平滑环面中出现并沿环面卷动。
- 第五阶段做体积累积。按步数相位变化累积 RGB，调密度阈值、步长和颜色相位，输出每步贡献热力图；理解它是 compact volumetric accumulation，不是表面 shading。
- 第六阶段比较 tone mapping。用 clamp、线性曝光、ACES、`tanh(O*O/...)` 压高光，比较蓝白边缘、云雾底色和过曝范围。
- 第七阶段重新压缩一轮。把展开版按变量复用和表达式合并压短，记录哪些结构最难读，训练 code-golf 还原能力而不是直接照搬。
- 最后标注 CC BY-NC-SA 4.0；本例适合 compact volumetric/storm torus 阅读训练，不适合作工程模板。

## 其他信息

### 可复用技巧

- 对 torus 距离和噪声形态取 `max()`，可以把云状纹理限制在环面结构附近。
- `tanh()` 是 compact shader 常用 tone mapping，能压住高亮累积。
- 注释中的未压缩版本可作为理解 golfed 主体的桥梁。

### 局限

- 代码高度压缩，变量复用多，不适合直接作为工程模板。
- 距离场和体积密度都是经验混合，不能按严格 SDF 或物理体积解释。
- 源码为 CC BY-NC-SA 4.0，复用或改写时需要保留授权约束。

### 二次复查记录

### 学习定位

这个条目应放在“compact volumetric / code golf”章节，而不是常规 SDF 教程。它的价值是展示少量表达式如何把环面边界、体积湍流、颜色累积和 tone map 压进一个循环。

### 源码确认

源码标注 CC BY-NC-SA 4.0，并保留了未压缩解释版。主循环最多 100 次，采样点 `k` 从屏幕射线构造，`k.xz` 随时间旋转；距离/密度项把 torus 距离与两类 `sin(length(...))` 云状扰动混合，内部循环反复扭动 `p.yz` 生成风暴感。颜色按步数用正弦色相累积，最终 `tanh(O*O/1e6)*m` 压缩高亮。

### 和相邻案例的区别

它和 `CURIOUS CRYSTAL` 都有内部云雾感，但晶体条目是显式折射介质加体积积分，本条目是经验化的 volumetric torus 累积。它适合讲“读 code golf 要借助未压缩版本还原意图”。

### 学习建议

学习时先读注释中的非 golf 版本，提取四个变量：射线点、torus 约束、湍流扰动、累积颜色。练习可以只保留 torus 距离，再逐步加入 `p.yz` 扰动和 `tanh`，避免被压缩变量名干扰。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的 compact volumetric torus / code-golf 案例，应放在 composition.performance-codegolf / compact volumetric object 节点。它不是常规 SDF 教程，而是把环面约束、内部湍流、颜色累积和 tone mapping 压到极短表达式中。

教学拆解应先读未压缩注释版：主循环从屏幕 ray 构造采样点 `k`，`k.xz` 随时间旋转；torus 距离提供外部约束，`sin(length(...))` 与内层 `p.yz` 扭动提供云状风暴密度；每步按步数相位累积 RGB，最终用 `tanh(O*O/1e6)` 压高光。读者应把它拆成 ray setup、torus constraint、turbulence field、volumetric accumulation、tone map 五段。

质量边界：距离和体积都是经验混合，变量复用多，不适合直接当生产模板。手册中应把它用于训练 code-golf 还原能力，并保留非商业相同方式共享授权。
