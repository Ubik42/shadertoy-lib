# Cloudy crystal

```yaml
id: fdlSDl
name: Cloudy crystal
author: mrange
source_url: https://www.shadertoy.com/view/fdlSDl
local_folder: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal
thumbnail: assets/love-top-1000/000146-fdlSDl-Cloudy_crystal/thumbnail.jpg
render_sample: artifacts/render-samples/fdlSDl-Cloudy_crystal.png
deep_status: reviewed_visual_and_code_cc0_crystal
```

## 简介

CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。

## 视觉理解

本地截图是一个圆角立方晶体，内部充满青蓝和洋红色的云状分形结构。晶体外壳像黑色玻璃/高折射材质，边缘有高光和反射，内部彩色云团像被封在透明固体中的星云或烟雾。地面是浅灰网格平面，整体是“透明晶体 + 内部体积云/分形”的视觉。

原始描述明确写 License CC0，并说明它受到 `Playing marble` 启发。

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass。核心是一个四次超球体/rounded crystal 的解析求交，加上内部 marble fractal 的体积 marching。

关键路径：

- `raySphere4()` 解析求四次球体外表面交点；`iraySphere4()` 通过反向外交点求内部离开点。
- `sphere4Normal(pos)` 用 `pos^3` 得到四次球体法线，使外形呈圆角立方而非普通球。
- `skyColor()` 提供天空、太阳高光、地面网格和假软阴影，是反射/折射的环境来源。
- `marble_df(p)` 来自 marble fractal 思路：反复做 `scale*abs(p)/dot(p,p)-scale`、复数平方和轴轮换，积累内部密度。
- `marble_march(ro,rd,tminmax)` 在晶体内部区间积分 `marble_df`，把密度转成青蓝/洋红/亮点颜色。
- `render()` 先求外壳交点，计算法线、折射 ray 和反射 ray；内部颜色来自 `render1(pos,refr)`，外壳高光来自 Fresnel、sky reflection 和 specular。
- `postProcess()` 做 gamma、对比度、轻微去饱和反向混合和暗角。

这个样本适合学习“解析壳体 + 内部体积/分形”的组合：外表面负责玻璃形状和 Fresnel，内部 marching 负责云状内容。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 和 `Playing marble`、`Desire Crystal`、`a study of glass` 做玻璃/晶体专题。
- 抽出“解析外壳 + 内部 marching”模板，用于液态玻璃、宝石、能量核心。
- 给 CC0/宽松授权样本建立可优先复用清单。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：云、雾、烟与体积积分、相机射线与解析几何求交、空间重复、镜像、折叠与分形距离估计。难度 4，定位：核心样本。

学习说明：

CC0 云晶体 shader。它用四次球体解析求交生成圆角玻璃晶体外壳，用折射 ray 在内部 marble fractal 密度场中 marching 出青蓝/洋红云团，再叠加 sky reflection、Fresnel、高光和后处理。

学习要点：
- 四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。
- 外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。
- 透明晶体的观感来自 Fresnel reflection、内部发光密度、地面/天空环境三者叠加。
- CC0 样本适合提炼成内部知识库的基础代码参考。

练习方向：
- 第一阶段实现解析外壳。写 `raySphere4/iraySphere4` 四次曲面求交，并用法线色、入射/出射距离和 `sphere4Normal` 确认外壳稳定。
- 第二阶段比较外形候选。将普通 sphere、rounded box、quartic sphere 并排，观察轮廓、圆角、法线连续性和解析求交限制。
- 第三阶段拆透明外层。先只显示 sky reflection + Fresnel 外壳，再加入折射 ray、specular 高光和环境色，确认晶体感不依赖内部体积也能成立。
- 第四阶段加入折射路径调试。输出入射点、出射点、折射方向、Fresnel 权重和环境采样方向，确保内外壳体交界可解释。
- 第五阶段加入内部体积。单独可视化 `marble_df` 密度、累计颜色、步数和 early exit，理解青蓝/洋红云团来自沿折射 ray 的体积积分。
- 第六阶段替换内部内容。把内部体积换成简单 noise、星云、烟雾或能量核，保留解析外壳，验证壳体与内容分离的可复用性。
- 第七阶段做材质版本矩阵。比较清澈晶体、浑浊云晶体、发光能量核和冰蓝玻璃四种参数组合，观察 Fresnel、内部吸收和体积亮度的权重。
- 第八阶段写物理边界。记录它是风格化折射晶体，`refrIndex` 服务视觉，内部体积没有真实阴影或多次散射；CC0 源码仍建议保留灵感来源说明。
- 增加外壳求交调试。显示 `raySphere4` 的入口 t、`iraySphere4` 的出口 t、壳体厚度、交点法线和失败区域，帮助验证四次曲面解析求交的稳定性。
- 做外壳/内部职责分离实验。只开 Fresnel 外壳、只开内部 marching、二者合成、再加环境反射四版，明确晶体读感来自壳体边界和内部内容共同作用。
- 做折射率视觉矩阵。调整折射方向、Fresnel 强度、内部采样长度和 sky reflection 权重，记录透明、浑浊、能量核、黑玻璃四种观感的参数区间。
- 做内部密度路径剖面。沿一条折射 ray 记录每步 `marble_df`、累积颜色、透射率和高亮贡献，解释云团不是贴在表面上，而是在壳体内部积分。
- 前端学习页建议提供 “shell intersections / Fresnel shell / internal density / refracted path / final crystal” 五个视图，并标注 CC0 可优先学习复用。

### 学习拆解与前端展示补充

- 增加 shell-intersection debugger。显示 `raySphere4` 入口 t、`iraySphere4` 出口 t、壳体厚度、quartic normal、失败射线和普通 sphere/rounded box 对照。
- 做 refractive-shell split。分层输出 sky reflection、Fresnel、specular、折射方向、入射/出射点、内部采样线和无内部体积时的透明外壳。
- 建 internal-marble marcher。逐步显示 `marble_df` 密度、青蓝/洋红颜色映射、累计颜色、step count、路径剖面和只开内部体积图。
- 做 reusable-crystal matrix。比较清澈晶体、云晶体、发光能量核、黑玻璃、冰蓝玻璃五种参数组合，保持外壳不变只替换内部内容。
- 前端展示建议：提供 shell/Fresnel/internal/final tabs、quartic intersection overlay、refracted path probe、density path chart、CC0 priority badge、style-physical-boundary note 和“解析透明外壳 + 内部体积模板非物理级玻璃模拟”提示。

## 其他信息

### 可复用技巧

- 四次球体/超椭球能快速得到“圆角立方玻璃”外形，比 SDF marching 外壳更便宜。
- 外壳解析求交和内部体积 marching 可以分开写，结构清楚且易于替换内部内容。
- 透明晶体的观感来自 Fresnel reflection、内部发光密度、地面/天空环境三者叠加。
- CC0 样本适合提炼成内部知识库的基础代码参考。

### 局限

- 虽然源码声明 CC0，内部 marble fractal 灵感来自另一个 shader，复用时仍建议保留来源说明。
- 这是风格化折射，`refrIndex` 小于 1 的设定服务视觉，不是物理玻璃参数。
- 内部体积没有真实光传输或阴影，只是沿折射 ray 累积彩色密度。
- 解析四次球体求交公式较特殊，修改外形时要重新验证交点稳定性。

### 二次复查记录

这条应归入“解析外壳 + 内部体积”的透明材质课程。它的外形不是常见 sphere tracing SDF，而是用 `raySphere4`/`iraySphere4` 做四次曲面相交，得到一个介于圆角盒、晶体和厚玻璃之间的解析壳体。命中后通过 `sphere4Normal` 得到法线，再用反射、折射和 Fresnel 权重决定外部 sky 与内部云雾的混合。对学习者来说，它很好地说明：透明材质的第一步不是颜色，而是明确光线进入/离开壳体的边界。

内部质感来自 `marble_df` 和 `marble_march`。`marble_df` 通过迭代变换生成云雾/大理石式密度，`marble_march` 沿折射后的内部射线积分颜色，所以视觉上像晶体里封着一团云。`render` 负责把外壳命中、折射方向、反射 sky、内部 marching 和后期 `postProcess` 串起来。它的亮点不在几何复杂，而在光学层次清楚：解析壳体提供稳定轮廓，折射路径提供空间感，内部体积提供可看的内容。

如果用户要求“液态玻璃”“能量核心”“云晶体”一类效果，这条比普通玻璃球更有教学价值，因为它同时回答“透明壳里面看什么”。但它也不是完整物理玻璃：折射率、Fresnel、内部吸收都偏风格化，外部环境主要靠 procedural sky 支撑，没有焦散和真实多次反弹。可复用时建议保留三层结构：解析/近似外壳、法线与 Fresnel、内部体积纹理；形状和云雾函数可以分别替换。

### 质量审计记录

审计结论：这是 CC0 的“解析透明外壳 + 内部体积/分形 marching”案例，适合作为云晶体、液态玻璃、能量核心类效果的基础参考。它的关键不是普通玻璃高光，而是壳体边界、Fresnel 和内部内容的三层分离。

教学拆解应先讲 `raySphere4/iraySphere4`：四次曲面解析求交提供圆角晶体外壳与出入边界；`sphere4Normal` 给 Fresnel、反射和折射使用；`marble_df/marble_march` 沿折射后的内部 ray 积分彩色密度。`render` 再把 sky reflection、内部云雾和 specular 合成。

质量边界：折射率和内部吸收偏风格化，内部体积没有真实阴影或多次散射；四次曲面公式换形状要重新验证稳定性。手册中应保留“解析外壳可替换、内部体积可替换”的模板结构。
