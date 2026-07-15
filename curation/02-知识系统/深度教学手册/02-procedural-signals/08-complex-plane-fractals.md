# 2.8 复平面迭代、Mandelbrot 与 Julia 集

[返回教学手册目录](../说明.md)

所属阶段：02 随机信号与程序纹理

理解逃逸时间、平滑迭代值、导数和二维轨道着色。

## 学习定位

### 要掌握的概念

- 复平面迭代、Mandelbrot 与 Julia 集
- 理解逃逸时间、平滑迭代值、导数和二维轨道着色。

### 练习目标

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

### 读法

先看最终画面和 `mainImage`，再找坐标变换、距离/遮罩和信号函数。先把单像素的数据流讲清楚，再比较频率、层数和抗锯齿。

## 导学路线

### 先读代表案例

优先从这些条目进入本章。它们要么已经深读，要么在当前章节里优先级最高，适合建立本章的基本判断。

| Shader | 质量 | 为什么先读 | 文档 |
|---|---|---|---|
| #478 Escher's prentententoonstelling / Escher Droste 画廊 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_4） | 一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。 | [doc](../../../01-深读源文档/逐篇分析/Mdf3zM-Escher_s_prentententoonstelling.md) |
| #412 Mandelbrot - distance / Mandelbrot distance estimation 示例 | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 /z///z'/ * log/z/ 估算到集合边界的距离，并以连续灰阶显示边界细节。 | [doc](../../../01-深读源文档/逐篇分析/lsX3W4-Mandelbrot_-_distance.md) |
| #52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader | 已深读，已有二次复查记录（reviewed_visual_and_code_mandelbrot_smooth_iteration_deep） | 一个用于讲解 Mandelbrot 平滑迭代计数的基础 shader。它先用 cardioid/bulb 测试跳过必然在集合内部的像素，再执行复数二次迭代判断逃逸；普通模式用整数迭代次数着色，平滑模式用逃逸半径修正出连续迭代值，并通过时间… | [doc](../../../01-深读源文档/逐篇分析/4df3Rn-Mandelbrot_-_smooth.md) |
| #649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi... | 已深读，已有二次复查记录（reviewed_visual_and_code） | 一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit s… | [doc](../../../01-深读源文档/逐篇分析/NstSDs-Hyperbolic_Group_Limit_Set.md) |
| #717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 已深读，已有二次复查记录（reviewed_visual_and_code_mandelbrot_derivative_pattern_uv_quality） | 一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 z 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。 | [doc](../../../01-深读源文档/逐篇分析/ttscWn-Mandelbrot_Pattern_Decoration.md) |

### 横向比较顺序

- 空间折叠与分形距离估计：3 个。先读 #412 Mandelbrot - distance / Mandelbrot distance estimation 示例、#717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...，比较坐标折叠、重复域、反演/迭代停止条件、距离估计和雾如何制造无限空间感。
- SDF 表面查询与光线步进：1 个。先读 #478 Escher's prentententoonstelling / Escher Droste 画廊 shader，比较 `map` 返回结构、march loop、法线/阴影/AO、材质 ID 和几何复杂度的组织方式。
- 坐标、时间与直接着色：1 个。先读 #52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader，比较主函数路径、数据流、视觉目标和可迁移技巧，避免只按画面相似度归类。

本章学习目标：理解逃逸时间、平滑迭代值、导数和二维轨道着色。

## 本章技术分布

- Shader 数量：5
- 难度范围：2-5
- 角色结构：进阶 3，教程 2
- 预览能力：完整可预览 5
- 整理质量：初次深读 5，二次复查 5，二次审计候选 1

高频辅助技术：

| 辅助章节 | 数量 |
|---|---:|
| Mandelbox、Mandelbulb 与分形距离估计 | 4 |
| 包围代理、分层查询与混合加速 | 1 |
| 光学界面、折射、Fresnel 与全反射 | 1 |
| 轨道陷阱、迭代统计与分形材质 | 1 |
| 距离场重复、格元实例化与局部坐标 | 1 |
| 扭曲、弯曲、位移与非严格距离场 | 1 |
| 平铺、极坐标、对称与重复图案 | 1 |
| IFS、KIFS 与固定轮数仿射折叠 | 1 |

## 技术簇与合并阅读

同一技术簇内的 shader 不需要孤立阅读。先读优先级最高的代表案例，再横向比较它们在几何、材质、状态或后处理上的差异。

### 空间折叠与分形距离估计（3）

合并读法：这一组的核心不是单个物体，而是坐标被反复折叠、重复或反演后形成的空间规则。读的时候先画坐标变换，再看材质和雾。 共享技术主要是 Mandelbox、Mandelbulb 与分形距离估计、光学界面、折射、Fresnel 与全反射、轨道陷阱、迭代统计与分形材质。 本章目标仍然是：理解逃逸时间、平滑迭代值、导数和二维轨道着色。

| 代表 Shader | 难度 | 角色 | 差异看点 |
|---|---:|---|---|
| #412 Mandelbrot - distance / Mandelbrot distance estimation 示例 | 3 | 教程 | 分形距离估计要同时迭代值和导数，不能只保留 escape iteration。；连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。；黑白距离图比彩色 iteration 更… |
| #717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh... | 4 | 进阶 | Mandelbrot/Julia 不只能按迭代次数上色，也可以把最终 z 当作 pattern UV。；同步计算导数可以提供距离估计，让边界羽化和图案抗锯齿更稳定。；bailou… |
| #649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi... | 4 | 进阶 | 数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。；反射次数 count 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。；… |

## 案例详解

### #478 Escher's prentententoonstelling / Escher Droste 画廊 shader

- 原站：https://www.shadertoy.com/view/Mdf3zM
- 深读：[doc](../../../01-深读源文档/逐篇分析/Mdf3zM-Escher_s_prentententoonstelling.md)
- 学习位置：02 随机信号与程序纹理 / 复平面迭代、Mandelbrot 与 Julia 集
- 难度与角色：5 / 进阶，优先级 93
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_cc_by_nc_sa_4）
- 技术标签：包围代理、分层查询与混合加速、扭曲、弯曲、位移与非严格距离场、平铺、极坐标、对称与重复图案、距离场重复、格元实例化与局部坐标
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Escher Droste 画廊 shader。它先用 SDF 搭出画廊建筑，再把屏幕 uv 经过复平面旋转缩放变形和 256 倍 Droste 折返，并在击中画中画区域时继续放大 uv，制造画廊嵌套自身的视觉循环。

**做法拆解**

### 当前代码阅读 单 Image pass，主题是把 SDF 建出来的画廊模型投到 Escher 的 de prentententoonstelling 复变换中。开头 escherDeformation(uv) 实现论文里的变形公式 h(w)=w^((2*pi*i+log(scale))/(2*pi*i))，用 log(length(uv))、角度 atan 和 deformationScale 把平面坐标扭成旋转缩放空间。drosteTransformation 再把坐标折回 [1/256,1] 的尺度范围，形成 Droste 缩放循环。 场景几何是常规 SDF CSG。objPrentenTentoonstelling 用 box、cylinder、triangular prism 和 repeat/mod 搭出主建筑、画廊、窗框、拱门、屋顶；objB1/objB2 是背景建筑。map 把地面、墙面、画框、主建筑和多组背景建筑合并，并给材质 id。 为了判断变形后的 uv 是否击中画廊中的“画面”，源码提供 fastMap/fastCastRay，只测试画框和 picture plane。mainImage 在变形和 Droste 后调用 hitDrostePicture(uv)；若当前 ray 真的打到画中画区域，就把 uv 再乘 256，最多做两次，显式进入更深一层画面。 trace 用 SDF raymarch 渲染变形后的 uv 对应视角，材质主要是浅灰建筑、蓝色地面/天空和白色画面区域。init 用 48 秒周期控制 deformationScale 与 zoom 的起伏，WOBBLE 让相机有…

**独特亮点**

复杂 2D 画中画递归可以通过 uv 域变形实现，不一定要递归渲染 3D 场景。；用简化 SDF fast pass 判断特殊区域，可避免完整 raymarch 被重复调用。；Droste 缩放可用固定尺度折返，把过大/过小 uv 拉回可渲染范围。；论文公式适合先转成 log-polar 变量，再还原到笛卡尔坐标。

**学习动作**

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...、#52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader、#412 Mandelbrot - distance / Mandelbrot distance estimation 示例

**边界与注意**

- 递归层数在源码中手动限制为两次命中放大。
- 画廊模型为低多边形/SDF 近似，服务变形效果而非建筑细节。
- 作者注释里说源码较乱，后续维护成本偏高。

### #412 Mandelbrot - distance / Mandelbrot distance estimation 示例

- 原站：https://www.shadertoy.com/view/lsX3W4
- 深读：[doc](../../../01-深读源文档/逐篇分析/lsX3W4-Mandelbrot_-_distance.md)
- 学习位置：02 随机信号与程序纹理 / 复平面迭代、Mandelbrot 与 Julia 集
- 难度与角色：3 / 教程，优先级 92
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：轨道陷阱、迭代统计与分形材质、Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 |z|/|z'| * log|z| 估算到集合边界的距离，并以连续灰阶显示边界细节。

**做法拆解**

### 当前代码阅读 单 Image pass，无外部资源。distanceToMandelbrot 迭代 z = z*z + c，同时维护导数 dz，最多 300 次。逃逸后使用公式 0.5*sqrt(dot(z,z)/dot(dz,dz))*log(dot(z,z)) 估算点到 Mandelbrot 集合的距离。 mainImage 将像素映射到复平面，调用距离估计后用灰度曲线可视化。源码注释直接指出它来自 IQ 的 distance fractals 思路。 ### 教学拆解建议 - 标签建议：Mandelbrot、distance estimation、复导数、Hubbard-Douady potential、分形距离场、版权受限学习材料。 - 手册中应给出复数形式和 vec2 GLSL 形式的对应关系。 - 可与 iteration count 彩色 Mandelbrot 对比，说明连续距离为何更适合几何化处理。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿。难度 3，定位：教程样本。 学习说明： 一个 Mandelbrot distance estimation 示例。它在迭代复数轨道的同时传播导数，逃逸后用 |z|/|z'| * log|z| 估算到集合边界的距离，并以连续灰阶显示边界细节。 学习要点： - 这篇是 Mandelbrot distance estimation 的数学入口，不是 escape-time 彩色调色案例。 - z = z*z + c 迭代的同时必须传播…

**独特亮点**

分形距离估计要同时迭代值和导数，不能只保留 escape iteration。；连续距离场适合做抗锯齿、轮廓、阴影和后续 SDF 混合。；黑白距离图比彩色 iteration 更适合解释公式。；该条目可作为 2D fractal distance field 的基础模板。

**学习动作**

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader、#649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...、#478 Escher's prentententoonstelling / Escher Droste 画廊 shader

**边界与注意**

- 只处理 Mandelbrot，Julia 或其他复映射要重写导数递推。
- 高迭代数在深 zoom 时仍有性能和精度压力。
- 权利标记含再分发限制，训练/公开数据集应过滤。

### #52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader

- 原站：https://www.shadertoy.com/view/4df3Rn
- 深读：[doc](../../../01-深读源文档/逐篇分析/4df3Rn-Mandelbrot_-_smooth.md)
- 学习位置：02 随机信号与程序纹理 / 复平面迭代、Mandelbrot 与 Julia 集
- 难度与角色：2 / 教程，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mandelbrot_smooth_iteration_deep）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、IFS、KIFS 与固定轮数仿射折叠
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个用于讲解 Mandelbrot 平滑迭代计数的基础 shader。它先用 cardioid/bulb 测试跳过必然在集合内部的像素，再执行复数二次迭代判断逃逸；普通模式用整数迭代次数着色，平滑模式用逃逸半径修正出连续迭代值，并通过时间在两者之间切换。画面中的蓝色连续外场和发光边界展示了平滑着色如何减少 banding。 在学习地图里，它是“分形为什么需要平滑着色”的标准入口。读完它以后，再看 Mandelbox、Kali set、IFS 或三维 fractal raymarch，会更容易理解“迭代次数不是只能当离散整数使用”。

**做法拆解**

### 当前代码阅读 源码是单 Image pass。开头有作者的教育用途限制说明，并给出 smooth iteration count 的文章链接。核心函数 mandelbrot(c) 接收复平面坐标 c，返回一个用于着色的迭代值。 函数先做两个快速内部测试： - 256.0*c2*c2 - 96.0*c2 + 32.0*c.x - 3.0 < 0.0 跳过主 cardioid 内部。 - 16.0*(c2+2.0*c.x+1.0) - 1.0 < 0.0 跳过 period-2 bulb 内部。 这些点确定不会逃逸，所以直接返回 0，节省最多 512 次迭代。这个优化对 Mandelbrot 很典型：黑色集合内部区域很大，如果每个内部像素都跑满迭代，会浪费大量时间。 正式迭代是标准公式： 这里用 vec2 表示复数，z.x*z.x - z.y*z.y 是实部，2*z.x*z.y 是虚部。逃逸阈值使用 B=256，当 dot(z,z) > B*B 时停止。若跑满 512 次仍未逃逸，就认为在集合内部并返回 0。 普通着色会直接使用整数 n。平滑着色使用： 直观理解是：同样在第 n 次逃逸的像素，逃逸半径更大说明它其实“逃得更快”，应该在颜色上更接近前一个层级；逃逸半径更小则更接近后一个层级。log(log(|z|)) 把这个连续信息补回整数迭代之间。 al = smoothstep(-0.1, 0.0, sin(0.5*6.2831*iTime)) 会随时间在普通 n 和平滑 sn 之间切换。这个设计让作品本身成为对照实验：同一套 fractal，整数计数时会出现硬 band，平滑计数时颜色过渡更连续。 main…

**独特亮点**

Mandelbrot 内部可以先做 cardioid/bulb 快速测试，避免内部像素跑满迭代。；平滑迭代计数能把离散 escape time 转成连续颜色参数。；cosine palette 很适合分形，因为它能把一个标量连续映射成周期色带。；低倍超采样对分形边界特别有效，边界细节密集时比单点采样稳定。

**学习动作**

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#412 Mandelbrot - distance / Mandelbrot distance estimation 示例、#717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#478 Escher's prentententoonstelling / Escher Droste 画廊 shader、#649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...

**边界与注意**

- 作者源码声明为教育用途限制，不能当作可自由复用的商业/非商业代码素材。
- 这是 2D Mandelbrot 讲解案例，不涉及距离估计、orbit trap 或 3D fractal raymarch。
- 平滑计数改善的是外部逃逸颜色，不会改变集合本身的数学边界。

### #649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...

- 原站：https://www.shadertoy.com/view/NstSDs
- 深读：[doc](../../../01-深读源文档/逐篇分析/NstSDs-Hyperbolic_Group_Limit_Set.md)
- 学习位置：02 随机信号与程序纹理 / 复平面迭代、Mandelbrot 与 Julia 集
- 难度与角色：4 / 进阶，优先级 90
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计、光学界面、折射、Fresnel 与全反射
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

**做法拆解**

### 当前代码阅读 单 Image pass。开头注释说明目标是 rank 4 hyperbolic Coxeter group 的 limit set。A、B、D 是平面镜面，C 是与单位球正交的反演球；它们由 PQR 对应的二面角余弦 dihedral 初始化。 iterateSpherePoint 对单位球上的点反复尝试四个反射：平面镜面用 try_reflect(p, n)，球面镜面用 inversion 版本 try_reflect(p, C)，并累计反射次数和 orb 缩放。若在 MAX_REFLECTIONS 内进入基本域，则用于 checker/fundamental color；若失败则近似认为接近 limit set，用 MATERIAL 和高亮因子强调。场景几何本身只有单位球和 y=-1 平面，planeToSphere 把平面点反投影到球面后也参与同一套反射着色。 ### 教学拆解建议 - 标签建议：hyperbolic geometry、Coxeter group、limit set、sphere inversion、reflection group、数学可视化。 - 手册中应单独解释 MAX_REFLECTIONS 对 limit set 可见性的影响。 - 可与 Mandelbrot distance 类条目并列为“数学结构驱动视觉”，但公式体系完全不同。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：读 ShaderToy 工程、拆函数与调试、PBR、BRDF、粗糙度与金属度。难度 4，定位：进…

**独特亮点**

数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。；反射次数 count 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。；平面图案可通过 inverse stereographic projection 复用球面上的同一套群作用。；复杂数学 shader 文档应先解释数据对象：镜面、反演球、基本域、limit set。

**学习动作**

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...、#412 Mandelbrot - distance / Mandelbrot distance estimation 示例、#478 Escher's prentententoonstelling / Escher Droste 画廊 shader、#52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader

**边界与注意**

- Limit set 判断是有限迭代近似，阈值和 MAX_REFLECTIONS 会影响可见细节。
- 代码面向特定 PQR 和 Coxeter group，可参数化但不是通用双曲几何库。
- 图案高度依赖数学背景，普通视觉复用需要先抽象出 tiling/reflect 模块。

### #717 Mandelbrot Pattern Decoration / 把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 sh...

- 原站：https://www.shadertoy.com/view/ttscWn
- 深读：[doc](../../../01-深读源文档/逐篇分析/ttscWn-Mandelbrot_Pattern_Decoration.md)
- 学习位置：02 随机信号与程序纹理 / 复平面迭代、Mandelbrot 与 Julia 集
- 难度与角色：4 / 进阶，优先级 88
- 整理质量：已深读，已有二次复查记录（reviewed_visual_and_code_mandelbrot_derivative_pattern_uv_quality）
- 技术标签：Mandelbox、Mandelbulb 与分形距离估计
- Pass/Input：pass image 1；input 无外部输入；预览 完整可预览

**为什么读它**

一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 z 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。

**做法拆解**

### 当前代码阅读 单 Image pass。主循环把屏幕点映射到复平面，做标准 z = z*z + c Mandelbrot 迭代，同时维护导数 dz = 2*z*dz + 1。当 dot(z,z) 超出阈值时记录 bailout iteration，用迭代层数、导数长度和距离估计计算边缘羽化、层深和明暗。 装饰图案来自迭代后的 z 坐标：代码把它缩放、旋转、取 mod 重复，再用圆形距离和方格边界生成点阵/网格 pattern。相邻 bailout 层用奇偶方向切换颜色和图案正反，最后叠加假反射高光、深色边缘、雾化和暗角，让分形层看起来像有厚度的饰面。 ### 学习拆解与改写 主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：2D 形状函数、mask 与抗锯齿、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：进阶样本。 学习说明： 一个把 Mandelbrot 迭代结果用作装饰纹理坐标的分形 shader。它在标准复数迭代中同步计算导数和 bailout 层数，再按变换后的 z 坐标重复圆点/格线图案，并用层奇偶、距离估计、假高光和暗边做出彩色蕾丝般的分形装饰。 学习要点： - 这篇应按“逃逸分形坐标场生成装饰纹样”学习，不是普通 Mandelbrot 浏览器。 - z=z*z+c 迭代同步维护 dz=2*z*dz+1，导数用于距离估计、边缘羽化和小图案抗锯齿。 - 逃逸时的最终 z 不是废弃中间值，而是被当作可缩放、旋转、取模的 pattern UV。 - ik bailout layer 记录分形层级，奇偶层切换图案方向、颜色和…

**独特亮点**

Mandelbrot/Julia 不只能按迭代次数上色，也可以把最终 z 当作 pattern UV。；同步计算导数可以提供距离估计，让边界羽化和图案抗锯齿更稳定。；bailout 层的奇偶切换可用于交替图案方向、颜色和明暗。；“分形结构 + 重复圆点/格线”是生成复杂装饰纹样的高性价比组合。

**学习动作**

- 在源码中定位“复平面迭代、Mandelbrot 与 Julia 集”对应的核心函数、输入和输出。
- 保留主算法，删去场景装饰与调色，做一个最小可运行版本。
- 只改变一个关键参数，比较稳定性、性能和视觉结果。

**对照阅读**

#649 Hyperbolic Group Limit Set / 把 hyperbolic Coxeter group limi...、#478 Escher's prentententoonstelling / Escher Droste 画廊 shader、#412 Mandelbrot - distance / Mandelbrot distance estimation 示例、#52 Mandelbrot - smooth / 用于讲解 Mandelbrot 平滑迭代计数的基础 shader

**边界与注意**

- 画面依赖固定 zoom/中心点和时间旋转，不是通用 Mandelbrot 浏览器。
- 装饰光泽是美术假象，不是物理材质。
- 如果用于训练 AI 技能，应归入“分形装饰/复平面迭代/图案映射”，而不是普通距离场场景。
