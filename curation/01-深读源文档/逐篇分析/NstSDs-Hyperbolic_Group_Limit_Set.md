# Hyperbolic Group Limit Set

```yaml
id: NstSDs
name: Hyperbolic Group Limit Set
author: neozhaoliang
source_url: https://www.shadertoy.com/view/NstSDs
local_folder: assets/love-top-1000/000181-NstSDs-Hyperbolic_Group_Limit_Set
render_sample: artifacts/render-samples/NstSDs-Hyperbolic_Group_Limit_Set.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

## 视觉理解

截图是一个发光红色圆盘与球体，上面覆盖密集的双曲圆孔/三角铺砌图案，背景和球顶有深蓝灰几何纹理。画面像把 hyperbolic tiling / Coxeter group limit set 投影到球和地面上，再用金属高光照亮。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::Poincare圆盘反演基本域折叠
函数 f初始化四镜群(阶数组合):
    [1] 二面角余弦 = f余弦(圆周率 / 阶数组合)
    平面镜A = (0, 0, 1); 平面镜B = (0, f正弦二面角, -二面角余弦.p); 平面镜D = (1, 0, 0)
    反演球C = f由正交约束构造反演球(二面角余弦.q, 二面角余弦.r)
    返回 四镜记录{A: 平面镜A, B: 平面镜B, C: 反演球C, D: 平面镜D}
函数 f折回球面基本域(球面点, 四镜群):
    反射次数 = 0; 轨道尺度 = 1
    最多重复 500 轮:
        [2] 域内A, 球面点, 反射次数 = f尝试平面反射(球面点, 平面镜A, 反射次数)
        域内B, 球面点, 反射次数 = f尝试平面反射(球面点, 平面镜B, 反射次数)
        [3] 域内C, 球面点, 反射次数, 轨道尺度 = f尝试球反演(球面点, 反演球C, 反射次数, 轨道尺度)
        域内D, 球面点, 反射次数 = f尝试平面反射(球面点, 平面镜D, 反射次数)
        球面点 = f归一化(球面点)
        如果 域内A 且 域内B 且 域内C 且 域内D: 返回 归域记录{成功: 真, 球面点: 球面点, 反射次数: 反射次数, 轨道尺度: 轨道尺度}
    返回 归域记录{成功: 假, 球面点: 球面点, 反射次数: 反射次数, 轨道尺度: 轨道尺度}
函数 f主图像(输出颜色, 像素坐标):
    四镜群 = f初始化四镜群((3, 3, 7)); 相机与灯光 = f构造环绕相机(时间)
    鼠标旋转 = f球面旋转矩阵(鼠标 / 分辨率); 累积色 = (0, 0, 0)
    [4] 对 2 乘 2 个子像素:
        相机射线 = f子像素相机射线(像素坐标, 子像素编号, 相机与灯光)
        [5] 命中 = f光线步进命中(相机位置, 相机射线, f球和平面距离, 100, 距离 < 0.0001 * 行进距离, 100)
        如果 命中.编号 == 球: 表面点 = 命中点 * 鼠标旋转; 法线 = 命中点
        否则如果 命中.编号 == 平面: 表面点 = f逆立体投影(命中点.xz) * 鼠标旋转; 法线 = (0, 1, 0)
        如果 命中.编号 属于 {球, 平面}:
            [6] 归域结果 = f折回球面基本域(表面点, 四镜群)
            基色 = f按归域状态次数与尺度选色(归域结果); 镜边距离 = f到四镜最小距离(归域结果.球面点)
            [7] 子像素颜色 = f球面或平面光照(命中点, 法线, 基色, 5次遮蔽, 12步阴影)
        否则: 子像素颜色, 镜边距离 = 未初始化值
        子像素颜色 = f镜边暗弧与距离雾(子像素颜色, 镜边距离, 命中.距离)
        累积色 += 子像素颜色
    [8] 输出颜色 = (f平方根(f曝光混合(累积色 / 4, 0.35)), 1)
```

### 逻辑梳理

1. Image Pass 没有纹理、Buffer 或反馈；每个片元先由 `PQR=(3,3,7)` 初始化三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`。
2. 场景几何只有原点单位球与 `y=-1` 平面；2x2 子像素射线最多各走 100 步，并返回更近表面的编号。
3. 球面命中点直接旋转后进入群作用；平面命中点先经逆立体投影映到单位球，再走完全相同的群作用，因此两种表面显示的是同一套数学图案。
4. 每个球面点最多做 500 轮 A、B、C、D 顺序测试：越出平面基本半空间就反射，落入反演球内就做球反演，每轮末尾重新归一化到单位球。
5. 若某一整轮四个测试都已在域内，就认为成功进入基本域；500 轮仍未成功则被当作 limit set 的有限预算近似，而不是解析证明。
6. 成功状态、反射次数奇偶、是否超过 300 次以及反演累计尺度 `orb` 共同决定基础颜色；折回点到四面镜的最小距离再画出黑色边弧。
7. 每个子样本最后执行 5 点 AO、最多 12 步软阴影、漫反射、高光、Fresnel 和距离衰减，2x2 平均后再做曝光混合与平方根输出。

### 关键算法

**1. `(3,3,7)` 先定义群的镜面数据。** `dihedral(x)=cos(PI/x)` 把 Coxeter 链的阶数转成相邻镜面的二面角余弦；`A=(0,0,1)`、`D=(1,0,0)`，`B=(0,sp,-cp)`，其中 `sp=sqrt(1-cp²)`。`C` 的中心与半径先由 `r=1/cr`、`k=r*cq/sp` 构造，再整体除以 `sqrt(dot(cen,cen)-r²)`，满足反演球与单位球边界正交。改变 P/Q/R 会同时改基本域和 limit set 密度，不是普通调色参数。

**2. 三个平面镜使用半空间反射。** 若 `dot(p,n)<0`，源码执行 `p-=2*dot(p,n)*n` 并增加 `count`；否则该镜返回“已在域内”。这是保持长度的欧氏反射。A、B、D 在每轮中按固定顺序立即改写同一个点，因此后续镜面看到的是更新后坐标；四个布尔值必须在同一轮都为真才停止，早先镜面在后续变换后是否再次越界要到下一轮才复查。

**3. C 镜是非等距球反演，并通过全局 `orb` 记录尺度。** 对 `q=p-center`，`k=r²/dot(q,q)`；`dot(q,q)==0` 或 `k<1` 时不变，否则 `p=center+k*q`、`count++`、`orb*=k`。条件使用严格小于，因此精确落在 `k==1` 的反演球面上也会计作一次反演而非“已在域内”。每轮末尾 `normalize(p)` 抵消浮点漂移并把点放回单位球。它与[Poincare 圆盘反演基本域折叠](../公共逻辑/Poincare圆盘反演基本域折叠.md)共享“反演归域、成功停止、预算耗尽”协议，但本例在三维球面顺序测试四个镜，不按二维极角选择单个边圆；`orb` 只用于颜色，不用于距离补偿。

**4. 2x2 超采样支付四份完整数学成本。** `AA=2` 产生偏移为格心的四条子像素射线，所有 raymarch、群迭代和光照都独立执行，最后除以 4。全局 `A/B/C/D` 每片元初始化一次，副作用变量 `orb` 则在每个子样本归域前重置为 1；`count` 是局部状态。提高 AA 会近似线性增加成本，但能稳定 0.005 宽的密集镜边弧。

**5. 球和平面的几何追踪与群迭代彼此分离。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的最近命中骨架：从 `t=0.1` 开始，最多 100 次，以 `h.x<0.0001*t` 命中、`t>100` 退出。`map` 只是单位球与 `y=-1` 平面的 `min`，无纹理采样；`sdSphere` 的 `radius` 与 `sdPlane` 的 `offset` 形参都未使用，但当前调用值恰好与硬编码表面一致。球法线直接用单位球位置，平面法线固定，定义但未调用的 `getNormal` 不产生成本。`raymarch` 未命中返回 `vec2(-1)`，主流程却没有未命中分支，随后会读取未初始化的 `col/edist`；当前向下观察通常撞到无限平面，但这是明确的健壮性边界。

**6. 有限预算把“未归域”近似成 limit set。** `iterateSpherePoint` 最多 500 轮，每轮固定尝试四镜，故每子样本上限是 2000 次镜面测试，实际 `count` 也可能超过 500。成功且 `count==0` 会立即返回 `FUNDCOL`；其余成功点在 300 次以下用奇偶 checker，更高次数或失败点先用 `MATERIAL`，再由 `count/500` 与 `smoothstep(log(orb)/32)` 控制向 `MATERIAL*24` 的高亮混合。因为混合权重没有钳制，`count>500` 且反演尺度较大时还可能发生外插。`MAX_REFLECTIONS` 增大时误判区域收窄但成本上升，过小则把尚可归域的大片区域涂成粗糙 limit set。

**7. 镜边、材质与光照是三层独立信息。** `distABCD(q)` 在归域后的点上取三平面距离和反演球面距离的最小值，`smoothstep(0,0.005,edist)` 把接近镜面的区域最多压黑 85%；这画出基本域边弧，不是几何沟槽。每子样本的着色最多再查询场 5 次 AO、12 次阴影，加主追踪 100 次共 117 次 `map`；四子样本上限为 468 次场查询和 8000 次镜面测试。高光、Fresnel 与红色高亮只是材质包装，不参与 limit set 判断。

**8. 后处理把高动态颜色压回显示范围。** 每个子样本先按 `1-exp(-0.01*t²)` 向黑色混合，远处平面逐渐消失；平均后再在原值与 `1-exp(-color)` 之间以 0.35 混合，最后 `sqrt(max(color,0))` 提亮暗部。`MATERIAL=(10,0.3,0.2)`、`FUNDCOL=(0.3,1,8)` 本身远超 1，正是依赖这段非线性压缩形成发光红蓝金属观感。

### 难点效果怎样形成

密集双曲图案不在几何距离场里：球和平面始终光滑，复杂度来自命中点映射到单位球后进行的四镜 Coxeter 群归域。平面通过逆立体投影复用球面入口，反射次数与有限预算失败区提供大尺度 checker/limit-set 分区，归域后到镜面的距离提供细黑弧；2x2 超采样稳定这些窄线。最后的 AO、阴影、金属高光、Fresnel 和高动态压缩只让数学结果像发光金属表面，不能把有限迭代近似变成精确 limit set。

可验证的删层结果是：保留球、平面和全部光照，但让 `chooseColor` 返回常色并跳过 `iterateSpherePoint` 后，圆球与地面、明暗和高光仍完整存在，所有双曲 checker、limit-set 红区和镜边弧消失；保留归域颜色而删掉 `distABCD` 的黑弧混合，大尺度群分区仍在，只丢失清晰的基本域边界。把 `MAX_REFLECTIONS` 从 500 降到 50 不会改变球和平面轮廓，却会扩大被判作“未归域”的粗红区域并显著减少最坏镜面测试成本。

## 其他信息

### 可复用技巧

- 数学可视化可以把复杂图案放在 shading 阶段，几何保持简单球/平面。
- 反射次数 `count` 是很好的可视化变量，可用于 checker、亮度和 limit set 强调。
- 平面图案可通过 inverse stereographic projection 复用球面上的同一套群作用。
- 复杂数学 shader 文档应先解释数据对象：镜面、反演球、基本域、limit set。

### 局限

- Limit set 判断是有限迭代近似，阈值和 `MAX_REFLECTIONS` 会影响可见细节。
- 代码面向特定 `PQR` 和 Coxeter group，可参数化但不是通用双曲几何库。
- 图案高度依赖数学背景，普通视觉复用需要先抽象出 tiling/reflect 模块。

### 教学拆解建议

- 标签建议：hyperbolic geometry、Coxeter group、limit set、sphere inversion、reflection group、数学可视化。
- 手册中应单独解释 `MAX_REFLECTIONS` 对 limit set 可见性的影响。
- 可与 Mandelbrot distance 类条目并列为“数学结构驱动视觉”，但公式体系完全不同。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：读 ShaderToy 工程、拆函数与调试、PBR、BRDF、粗糙度与金属度。难度 4，定位：进阶样本。

学习说明：

一个把 hyperbolic Coxeter group limit set 可视化到球面和平面上的 shader。它 raymarch 简单球/平面几何，再把命中点映射到单位球，通过反复平面反射和球面反演判断所属基本域或 limit set，最后用金属材质和暗弧线显示群结构。

学习要点：
- 几何只有单位球和平面，复杂度发生在 shading：命中点被映射到单位球后进入 Coxeter group 反射/反演迭代。
- `PQR=vec3(3,3,7)` 先定义二面角，再初始化三个平面镜 `A/B/D` 和一个正交反演球 `C`；这些数学对象比最终颜色更重要。
- `try_reflect` 同时覆盖平面镜面反射和球面 inversion，`iterateSpherePoint` 用有限步判断点是否进入基本域或接近 limit set。
- `count`、`orb` 和是否超出 `MAX_REFLECTIONS` 都是可视化变量，可分别驱动 checker、亮度、边界高亮和金属材质变化。
- 平面图案通过 `planeToSphere` 复用球面同一套群作用，因此它不是两套纹理，而是同一数学结构在不同表面上的投影。

练习方向：
- 第一阶段只画单位球和平面。把球面命中点的坐标输出成颜色，并让平面点通过 `planeToSphere` 反投影到同一单位球入口，确认球面图案和平面图案确实复用同一套数学结构。
- 第二阶段从一个平面反射镜开始。实现单镜面反射，输出反射前后的点和镜面距离；再加入第二、第三个镜面，显示每一步迭代后的点、反射次数和 fundamental domain mask，观察基本域如何逐步缩小。
- 第三阶段单独实现反演球 `C`。用颜色显示反演前后的半径、方向变化、是否越过球面镜，以及 `orb` 缩放如何变化。这个练习要把球面 inversion 与普通平面反射区分开。
- 第四阶段实现完整 `iterateSpherePoint`。反复尝试平面镜和反演球，输出 `count`、`orb`、是否进入基本域、是否达到 `MAX_REFLECTIONS` 的 limit-set mask，再合并到 checker/fundamental coloring 中。
- 第五阶段把数学结果和 shading 包装分离。先只用伪色显示 count/orb/limit set，再逐步加入金属材质、暗弧线、高光和环境反射，明确哪些视觉来自 Coxeter 群迭代，哪些只是材质美化。
- 最后改变 `PQR`、`MAX_REFLECTIONS`、基本域阈值和浮点容差，记录图案密度、稳定性、性能和有限迭代近似 limit set 的边界。它应作为数学群作用可视化案例，不是普通噪声纹理或 SDF 分形。
- 增加 Coxeter 数据对象面板。显示 `PQR`、二面角、平面镜 `A/B/D`、反演球 `C`、基本域边界和单位球入口点。
- 做 reflection/inversion stepper。每轮显示平面反射候选、球面 inversion 候选、实际选中镜面、点位置、`count`、`orb` 和是否进入 fundamental domain。
- 建 limit-set 近似调试。`MAX_REFLECTIONS`、阈值、未收敛 mask、count heatmap、orb heatmap 和最终高亮边界并排。
- 做球面/平面投影对照。球面命中点、`planeToSphere` 反投影点、同一群作用结果和两种表面上的材质包装分开显示。
- 前端展示建议：提供 Coxeter-object diagram、reflection-orbit stepper、limit-set convergence heatmap、sphere-plane projection compare、PQR/MAX_REFLECTIONS controls 和“数学群作用非普通纹理”提示。

### 二次复查记录

这条应归入“数学群作用可视化”章节。场景几何本身很简单，主要是单位球和 y=-1 平面；复杂图案发生在 shading：命中球面点或把平面点经 `planeToSphere` 反投影到球面后，都送入同一套 Coxeter group 反射迭代。

`PQR=vec3(3,3,7)` 决定二面角，初始化出三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`。`try_reflect` 对平面做镜面反射，对球做 inversion，并累计 `count` 和 `orb` 缩放；`iterateSpherePoint` 反复尝试四个镜面，若在 `MAX_REFLECTIONS` 内进入基本域就用于 checker/fundamental color，否则作为接近 limit set 的点高亮。

教学时应先解释数据对象，再解释视觉：镜面、反演球、基本域、轨道、limit set。它不是普通纹理噪声，也不是 SDF 分形体；它是在简单几何表面上可视化双曲 Coxeter 群的有限迭代近似。

### 质量审计记录

审计结论：这篇应归入 hyperbolic Coxeter-group visualization / reflection-and-inversion orbit iteration / mathematical surface shading。它是群作用驱动的数学可视化，不是噪声纹理、普通 SDF 分形或几何洞洞球。

教学手册中建议先讲数据对象：`PQR=vec3(3,3,7)` 设定二面角，初始化三个平面镜 `A/B/D` 和一个与单位球正交的反演球 `C`；球面命中点或平面点经 `planeToSphere` 后进入 `iterateSpherePoint`，反复调用平面反射和球面 inversion。若有限步内进入基本域，就用反射次数 `count` 与 `orb` 做 checker/fundamental coloring；若到 `MAX_REFLECTIONS` 仍未稳定，则近似当作接近 limit set，并提高高亮。

质量边界：源码未见明确许可证。limit set 是有限迭代近似，细节受 `MAX_REFLECTIONS`、阈值和浮点精度影响；复用前应把数学参数、基本域判断和视觉材质拆开，不要把它当通用双曲纹理库。
