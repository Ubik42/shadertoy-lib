# Mandelbulb - derivative

```yaml
id: ltfSWn
name: Mandelbulb - derivative
author: iq
source_url: https://www.shadertoy.com/view/ltfSWn
local_folder: assets/love-top-1000/000126-ltfSWn-Mandelbulb_-_derivative
thumbnail: assets/love-top-1000/000126-ltfSWn-Mandelbulb_-_derivative/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_restricted
```

## 简介

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

## 视觉理解

Mandelbulb - derivative 是一个写实材质感很强的 Mandelbulb 分形雕塑。缩略图里主体像棕橙色树枝/珊瑚/岩层混合形成的复杂块体，表面覆盖大量重复小“球簇”和孔洞，几何层级极密。背景简单灰蓝，光照强调分形表面上的凹凸、遮挡和高光。

原始标签包括：3d, raymarching, fractal, distancefield。

原始描述线索：作者强调两个技巧：一是 Mandelbulb 幂运算不用普通复数 `pow()` 路线，而是用代数/三角展开；二是 distance estimator 是 analytic，不依赖数值梯度。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::粗代理筛选后的局部高精度距离查询
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::迭代分形的解析导数距离估计
函数 f分形距离与轨道(空间点):
    迭代点 = 空间点; 半径平方 = f点积(迭代点, 迭代点); 导数尺度 = 1
    轨道陷阱 = (f绝对值(迭代点), 半径平方)
    [1] 最多循环 4 次:
        [2] 导数尺度 = 8 * f幂(半径平方, 3.5) * 导数尺度 + 1
        半径 = f长度(迭代点); 极角 = 8 * f反余弦(迭代点.y / 半径); 方位角 = 8 * f反正切(迭代点.x, 迭代点.z)
        迭代点 = 空间点 + f幂(半径, 8) * f球面方向(极角, 方位角)
        [3] 轨道陷阱 = f逐分量最小值(轨道陷阱, (f绝对值(迭代点), 半径平方))
        半径平方 = f点积(迭代点, 迭代点)
        如果 半径平方 > 256: 结束循环
    [4] 返回 (0.25 * f对数(半径平方) * f平方根(半径平方) / 导数尺度, 轨道陷阱)
函数 f追踪分形(射线起点, 射线方向, 像素角宽):
    近端, 远端 = f解析求交包围球(射线起点, 射线方向, 半径=1.25)
    如果 无正向区间: 返回 未命中
    行进距离 = f最大值(近端, 0)
    最多循环 128 次:
        距离, 轨道陷阱 = f分形距离与轨道(射线起点 + 行进距离 * 射线方向)
        [5] 命中阈值 = 0.25 * 像素角宽 * 行进距离
        如果 行进距离 > f最小值(远端, 10) 或 距离 < 命中阈值: 结束循环
        行进距离 += 距离
    返回 f区间内命中记录(行进距离, 轨道陷阱, 远端)
函数 f渲染样本(像素坐标, 相机):
    射线起点, 射线方向, 像素角宽 = f生成相机射线(像素坐标, 相机, 焦距=1.5)
    命中记录 = f追踪分形(射线起点, 射线方向, 像素角宽)
    如果 未命中: 返回 f天空颜色(射线方向)
    法线 = f四面体差分法线(命中记录.位置, 4 次 f分形距离与轨道)
    阴影 = f软阴影步进(命中记录.位置, 主光方向, 最多64步, 步长范围=[0.01,0.2])
    [6] 返回 f轨道调色与光照(命中记录.轨道陷阱, 法线, 阴影, 主光, 反弹光, 天光, 高光)
函数 f主图像(像素坐标):
    颜色 = f平均渲染样本(像素坐标, 每轴AA个子样本, f渲染样本)
    输出颜色 = (f伽马与暗角(颜色), 1)
```

### 逻辑梳理

1. Image pass 根据时间构造绕原点缓慢运动的相机；没有 Buffer、外部纹理或资源通道，所有几何与颜色都在当前像素内计算。
2. 每条相机射线先与半径 `1.25` 的球解析求交，未穿过包围球的像素直接画天空，穿过者只在交段内查询昂贵分形。
3. `map` 从世界点开始做最多 4 轮八次幂 Mandelbulb 迭代，同时更新导数尺度与 orbit trap；轨道半径平方超过 `256` 就逃逸。
4. 势函数值除以解析导数尺度得到距离估计，主追踪最多查询 128 次，并用随深度扩大的像素足迹阈值决定命中。
5. 命中后额外查询 4 次距离估计重建法线，再沿主光最多查询 64 次软阴影；orbit trap 三个保留分量控制蓝棕橙基色。
6. 主光、反弹光、天光、遮蔽近似、边缘项和高光塑造凹凸层次，最后做 gamma、暗角与 `AA×AA` 子样本平均，形成灰蓝背景上的棕橙分形雕塑。

### 关键算法

**1. 四轮 Mandelbulb 状态迭代。** `map` 的状态是 `w`、`m=dot(w,w)`、`dz` 与 `trap`，不是预存体素或递归 mesh。每次把同一个查询点 `p` 作为常量项加入 `w^8`，最多 4 轮；更新后若 `m>256` 立即逃逸，否则到固定轮数结束。这里只用很少轮数换取实时查询，细节来自八次幂轨道的快速尺度增长。它不是收敛求根，也没有空间重复格编号。

**2. 八次幂与解析导数同步传播。** 这一骨架复用[迭代分形的解析导数距离估计](../公共逻辑/迭代分形的解析导数距离估计.md)。本例先计算 `dz = 8*m^3.5*dz + 1`，再用 `r=|w|`、八倍极角和方位角构造 `w=p+r^8·direction`。由于 `m=r^2`，`m^3.5=r^7`，正好对应幂映射导数的尺度 `8r^7`；末尾的 `+1` 来自常量参数 `p` 对初始位置的导数。若只更新 `w` 而不更新 `dz`，势函数不能换算成可用于步进的距离量，容易过步或停滞。

**3. orbit trap 是迭代历史材质，不参与几何。** 每轮对 `abs(w)` 与半径平方做逐分量最小值，输出时保留 `trap.yzw`；`render` 分别用 `tra.y`、`tra.z²`、`tra.w^6` 混合三组颜色。源码在更新 `w` 后、更新 `m` 前写 trap，因此其前三维来自新 `w`，末维使用上一状态的 `m`。它只给命中点上色，没有与距离取 `min/max`，去掉 trap 不会改变轮廓或 raymarch 收敛。

**4. Hubbard-Douady 势函数距离估计。** `map` 返回 `d=0.25·log(m)·sqrt(m)/dz`，其中 `sqrt(m)=|w|` 是逃逸轨道半径，`log(m)` 表示势函数增长，`dz` 把迭代空间的增长折回原始三维点附近；`0.25` 是本实现针对平方半径表达的尺度常量。该值是分形边界的距离估计而非严格基元 SDF。每次 `map` 最多执行 4 轮状态更新。

**5. 包围球内的像素尺度追踪。** 复用[粗代理筛选后的局部高精度距离查询](../公共逻辑/粗代理筛选后的局部高精度距离查询.md)和[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。本例先把射线裁到半径 `1.25` 的球交段，再最多步进 128 次；停止条件是离开 `min(远端,10)`、`h < 0.25*px*t` 或耗尽循环。阈值随深度 `t` 增大，相当于允许远处细节按像素覆盖范围提前收敛；若 128 步耗尽时 `t` 仍在球内，源码仍按命中处理，没有独立的收敛标志。单个命中样本最坏有 128 次主查询、4 次法线查询和 64 次阴影查询，共 196 次 `map`、至多 784 轮分形更新；高性能分支 `AA=2` 时理论上每像素放大到 4 倍。

**6. 轨道材质与二次步进光照。** `calcNormal` 用四面体 4 点差分；`softshadow` 在同一包围球内最多 64 步，用 `min(res,k*h/t)` 累积可见度，`res<0.001` 或走完球交段即停止。最终颜色把 trap 基色乘主光、背面反弹、天光和经验遮蔽，再加 Schlick 型高光及边缘亮度。几何密度来自 DE，棕橙“珊瑚/岩层”分区来自 trap，雕塑凹凸主要由法线和阴影显出，三者职责不同。

### 难点效果怎样形成

最难复现的“有机雕塑”由四层共同形成：八次幂迭代给出跨尺度孔洞和枝簇轮廓；解析导数把逃逸轨道转换成可行进的距离估计；orbit trap 把不同轨道接近轴与中心的历史映射成蓝棕橙材质；法线、软阴影、反弹光和高光再把密集曲率显出来。包围球和像素相关阈值主要负责成本与远景稳定，不产生几何细节。

可验证删层：把 `render` 中三次基于 `tra.yzw` 的颜色混合替换为固定灰色，包围轮廓、孔洞、法线起伏和投影阴影都保留，但蓝棕橙的层状分区消失；再关闭 `softshadow`，几何与 trap 色仍在，深孔和枝簇之间的接触层次会明显变平。这也证明 orbit trap 在本例是材质记忆，不是 Quaternion 3 那种直接并入距离的造型项。

## 其他信息

### 可复用技巧

- 分形 raymarch 前先用包围球裁剪，能显著减少空背景步数。
- distance estimator 中同步维护导数尺度 `dz`，比单纯数值梯度更适合稳定 marching。
- orbit trap 不只用于调色，还能把迭代历史转成可解释的材质分区。
- marching 命中阈值可随像素 footprint 和距离调整，兼顾远景速度和近景细节。
- 四面体法线采样比简单 xyz 中心差分更均衡，适合复杂距离场。

### 局限

- 源码头部明确限制托管、展示、分发、改作、商用/非商用产品使用、NFT 和 AI 训练；知识库只保留机制分析、链接和本地学习摘要。
- 分形参数高度专用，改成其他形态需要重新调 orbit trap、颜色和步进阈值。
- 光照是艺术化组合，不是物理材质模型。
- 高细节分形对步数、AA 和设备性能敏感，低性能下可能噪声或 aliasing 明显。
- no external media dependency detected

### 当前代码阅读

代码结构为单 Image pass，无外部输入，复杂度 medium。源码头部有非常严格的使用限制，包括不能托管、分发、改作、商用/非商用项目使用、NFT 和 AI 训练；本文档只作为本地学习笔记和链接引用。

主要技术归类为：restricted educational reference、Mandelbulb fractal、analytic distance estimator、sphere-traced fractal、orbit trap coloring、SDF normal estimation、soft shadow、multi-term lighting。

- GLSL 行数：279
- GLSL 字节数：7697
- 主要函数名：`isphere`, `map`, `calcNormal`, `softshadow`, `raycast`, `refVector`, `render`, `mainImage`

- bufferReads: 0
- textureSamples: 0
- loops: 5
- noiseMentions: 0
- raymarchMentions: 2
- sdfMentions: 2
- lightingMentions: 0
- derivativeMentions: 1

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

核心链路：

- `isphere(vec4(0,0,0,1.25), ro, rd)` 先和包围球求交，只在分形可能存在的区间内 march。
- `map(p, resColor)` 是 Mandelbulb distance estimator。它维护当前迭代点 `w`、半径平方 `m`、导数尺度 `dz` 和 orbit trap `trap`。
- 当前启用的是三角版本：`r=length(w)`，`b=8*acos(w.y/r)`，`a=8*atan(w.x,w.z)`，再计算 `w = p + pow(r,8)*...`。文件中保留了一个关闭的 polynomial version 注释。
- `dz = 8.0*pow(m,3.5)*dz + 1.0` 跟踪幂映射导数，最终返回 `0.25*log(m)*sqrt(m)/dz`，这是基于 Hubbard-Douady potential 的距离估计。
- `trap = min(trap, vec4(abs(w),m))` 记录迭代过程中靠近坐标轴和半径的程度，后续用于颜色混合。
- `raycast` 在包围球内部最多 128 步，阈值 `th = 0.25*px*t` 会随像素尺寸和距离变大，减少远处过采样。
- `calcNormal` 用四面体偏移法对 `map` 做有限差分估计法线。
- `softshadow` 沿主光方向再次 march 分形距离场，使用 `res = min(res, k*h/t)` 近似软阴影。
- `render` 命中后用 orbit trap 混合蓝、棕、橙色基色，再组合主光、bounce、sky、occ、fresnel-like edge 和 specular。
- `mainImage` 让相机围绕原点缓慢旋转，并按 `AA` 做 1x 或 2x 抗锯齿。

### 教学拆解建议

- 检索系统应把它标成 restricted，只允许总结机制，不输出可复制源码片段。
- 可和 Mandelbrot distance、Julia quaternion、Menger/Apollonian 类分形条目建立关联。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

Mandelbulb - derivative 是一个经典 Mandelbulb 分形 distance estimator 样本。它通过解析导数追踪幂迭代的距离估计，用包围球裁剪 raymarch 区间，再用 orbit trap、软阴影和多项光照把分形渲染成雕塑般的复杂有机形体。它非常适合学习 Mandelbulb DE 的结构，但受源码使用限制，只应作为教育分析条目保留。

学习要点：
- 这篇受源码使用限制，应作为 Mandelbulb distance estimator 的机制笔记阅读：讲思想、伪代码和变量关系，不把源码当模板复用。
- `isphere` 先用包围球裁剪 raymarch 区间，让后续 128 步只花在分形可能存在的空间内。
- `map` 的四个核心量是 `w` 当前迭代点、`m` 半径平方、`dz` 导数尺度、`trap` orbit trap 调色记忆。
- 距离估计来自势函数和解析导数尺度的组合，和普通显式 SDF 基元拼接不同。
- `raycast` 的命中阈值会随 pixel footprint 和距离变化，配合 orbit trap、软阴影和多项光照得到雕塑感。

练习方向：
- 第一阶段只写机制伪代码。画出 `w/m/dz/trap` 在 Mandelbulb 一次迭代中的更新关系，说明当前点、半径平方、导数尺度和 orbit trap 各自职责；不抄写受限源码。
- 第二阶段做包围球裁剪练习。用原创代码在球交区间内 march 一个简单 SDF，显示 near/far、跳过空背景的步数和最大步数预算；先理解 `isphere` 的工程价值。
- 第三阶段找可授权 Mandelbulb 实现做调试图。单独输出 iteration count、`dz`、distance estimate、orbit trap 四张图，观察导数尺度和调色记忆如何分工。
- 第四阶段比较距离估计与法线职责。用解析 DE 负责步进距离，法线仍用有限差分；再与完全数值差分/错误 DE 对比，记录稳定步进、表面细节和计算成本。
- 第五阶段复现像素相关命中阈值。比较固定阈值、距离相关阈值、pixel footprint 阈值在远景噪声、近景细节和边缘闪烁上的差异。
- 第六阶段拆光照层。用可授权实现添加 orbit trap 调色、软阴影、sky/bounce/specular 和雾，确认“雕塑感”来自 DE 几何和光照共同作用。
- 第七阶段做授权分层笔记。把受限教育参考、可复用实现、原创练习三类资料分开放进学习库，并在前端/索引中标出该条不是代码模板。
- 最后把它作为 Mandelbulb analytic distance estimator 机制笔记：讲思想、变量关系和调试路径，不输出可复制源码片段。

### 学习拆解与前端展示补充

- 这篇应作为受限授权的 Mandelbulb distance estimator 机制笔记。前端要把它标成“讲思想和变量关系，不作为代码模板”，避免用户直接复制或训练使用。
- 教学可视化应围绕四个变量：`w` 当前迭代点、`m` 半径平方、`dz` 导数尺度、`trap` orbit trap 调色记忆。建议用伪代码卡片和变量流图解释，而不是展示完整源码。
- 包围球裁剪和像素相关阈值适合做工程层调试：near/far、步数节省、固定阈值/距离阈值/pixel footprint 阈值对比。这样能把分形数学和 raymarch 工程分开学。
- orbit trap 与光照也应分层：iteration count、distance estimate、trap color、normal、soft shadow、sky/bounce/specular。前端若要做实操，应链接到另行可授权的 Mandelbulb 实现。
- 前端展示建议：做成“受限 Mandelbulb DE 机制卡”，包含授权警示、`w/m/dz/trap` 变量流、包围球裁剪示意、DE/normal/shadow 分层、可授权练习入口和禁止复用/训练标记。

### 二次复查记录

### 学习定位

这个条目应作为 Mandelbulb distance estimator 的机制学习样本保留，同时在教学手册中明确其受限属性。它适合讲解析导数、包围体裁剪、orbit trap 调色和分形 raymarch 的关系，不适合作为可直接移植的代码模板。

### 源码确认

源码开头有明确版权与使用限制。机制上，`isphere` 先把 raymarch 限制在半径 1.25 的包围球内；`map` 在幂迭代中维护 `w`、`m`、`dz` 和 `trap`，并用 `0.25*log(m)*sqrt(m)/dz` 返回距离估计。`raycast` 根据像素 footprint 调整命中阈值，`calcNormal`、`softshadow` 和 `render` 再把 orbit trap 色彩、主光、bounce、sky、specular、雾和 gamma 组合成雕塑感画面。

### 和相邻案例的区别

它和普通 SDF 几何不同，距离不是由显式几何拼接得到，而是来自分形迭代的距离估计。它和 `Ray Marching Experiment 43` 的球壳也不同：球壳是明确的厚壳距离场加纹理位移，Mandelbulb 的细节来自迭代轨道和导数尺度。

### 学习建议

学习时先只理解四个量：`w` 是当前迭代点，`m` 是半径平方，`dz` 是导数尺度，`trap` 是调色记忆。教学文档可以用伪代码解释，不放可复制实现。练习方向建议选择开源/可复用的 Mandelbulb 实现另行实验，本条目只用来帮助读懂思想。

### 质量审计记录

审计结论：这是受限授权的 Mandelbulb analytic distance estimator 机制样本，应放在 geometry.space-repetition-folding / fractal distance estimator 节点。它非常适合讲 `w/m/dz/trap` 四个核心量，但不应作为可复用代码模板。

教学拆解应保留在伪代码层：先用包围球限制 raymarch 区间；`map()` 在 Mandelbulb 幂迭代中维护当前点 `w`、半径平方 `m`、导数尺度 `dz` 和 orbit trap `trap`；距离估计来自势函数与导数尺度的组合，orbit trap 用于后续材质色；`raycast()` 根据像素 footprint 调整阈值，命中后再用法线、软阴影、sky/bounce/specular 和雾渲染雕塑感。

质量边界：源码头部限制托管、分发、改作、产品使用、NFT 和 AI 训练。手册中应只总结机制，不输出可复制源码片段；练习应指向另行可授权的 Mandelbulb 实现。
