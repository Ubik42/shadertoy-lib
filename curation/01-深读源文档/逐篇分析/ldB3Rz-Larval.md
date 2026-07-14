# Larval

```yaml
id: ldB3Rz
name: Larval
author: P_Malin
source_url: https://www.shadertoy.com/view/ldB3Rz
local_folder: assets/love-top-1000/000151-ldB3Rz-Larval
thumbnail: assets/love-top-1000/000151-ldB3Rz-Larval/thumbnail.jpg
render_sample: artifacts/render-samples/ldB3Rz-Larval.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_3
```

## 简介

Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow 和环境反射调色。

## 视觉理解

本地截图显示一个橙红色发光的外星分形体，形体像半透明膜片或幼虫组织，被大量细小亮点填满，外轮廓有强烈 bloom。背景来自蓝灰色 cubemap，给发光体提供环境反射和冷色对比。

它不是一般的火焰效果，也不是体积流体，而是 KIFS 分形折叠加 raymarch 的发光雕塑。适合归入 raymarching-sdf、fractal-folding、lighting-materials、texture-media、space-energy 和 visual-composition。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::分形迭代轨道统计驱动材质
函数 f场景距离(空间点):
    轨道最小值 = 30; 累计尺度 = 1
    [1] 重复恰好 16 次:
        空间点 = f绝对值(空间点) * 1.25
        累计尺度 *= 1.25
        空间点 = (空间点 + (-1, -2, -0.2)) * 全局旋转矩阵
        轨道最小值 = f最小值(轨道最小值, f长度(空间点) * 累计尺度)
    返回 (f长度(空间点) / 累计尺度 - 0.1, 轨道最小值)
函数 f射线追踪(起点, 方向):
    行进距离 = 0.01; 最近距离比 = 30
    [2] 最多重复 24 次:
        场记录 = f场景距离(起点 + 行进距离 * 方向)
        最近距离比 = f最小值(最近距离比, 场记录.距离 / 行进距离)
        如果 f绝对值(场记录.距离) < 0.0001: 结束循环
        行进距离 += 场记录.距离
        如果 行进距离 > 30: 行进距离 = 30; 结束循环
    返回 (行进距离, 场记录.距离, 场记录.轨道最小值, 最近距离比)
函数 f着色射线(起点, 方向):
    命中记录 = f射线追踪(起点, 方向); 命中点 = 起点 + 命中记录.行进距离 * 方向
    [3] 法线 = f四面体四次场查询法线(命中点, 0.000001)
    环境方向 = 方向; 轨道发光 = 0; 表面调制 = 1
    如果 命中记录.行进距离 < 30: 环境方向 = f反射(方向, 法线); 轨道发光 = f立方(f钳制(0.1 * 命中记录.轨道最小值, 0, 1)); 表面调制 = 轨道发光
    [4] 环境色 = f近似HDR展开(f采样立方体通道0(环境方向)) * (0.2, 1, 2)
    颜色 = 环境色 * (0.25 + 0.75 * 表面调制)
    如果 命中记录.行进距离 < 30: 颜色 += 橙色 * 10 * 轨道发光
    [5] 邻近量 = 1 - f钳制(0.5 * 命中记录.最近距离比, 0, 1)
    颜色 += 橙色 * (2 * f幂(邻近量, 20) * (0.5 + 0.5 * 表面调制) + 5 * f幂(邻近量, 200) * 表面调制)
    返回 颜色
函数 f主图像(输出颜色, 像素坐标):
    相机射线, 全局旋转矩阵 = f时间与鼠标相机(像素坐标, 时间, 鼠标)
    [6] 输出颜色 = (f暗角曝光伽马(f着色射线(相机射线.起点, 相机射线.方向), 像素坐标), 1)
```

### 逻辑梳理

1. Image Pass 的 `iChannel0` 是线性采样、clamp 包裹的 6 面 512×512 城市庭院 cubemap；源码另有 `mainVR` 入口，但两种入口都调用同一套追踪和着色。
2. 每个像素先建立绕原点运动的相机射线，并由时间生成 KIFS 旋转轴；鼠标按下时改用鼠标位置重设旋转轴和角度。
3. `GetSceneDistance` 对查询点固定执行 16 轮 `abs -> 1.25 倍缩放 -> 偏移 -> 旋转`，用累计尺度还原终端球距离，同时保存迭代轨道统计。
4. `Raycast` 从 `t=0.01` 开始最多走 24 步，在距离绝对值小于 `1e-4` 时命中，超过 30 时远裁剪；每一步还记录 `d/t` 的最小值供外轮廓发光。
5. 追踪后无条件做 4 次额外场查询估算法线，再按是否小于远裁剪选择反射方向或原射线方向，只采样 cubemap 一次；轨道值控制表面环境权重和橙色内发光。
6. `d/t` 最近值经 20 次幂和 200 次幂形成宽窄两层橙色 halo，最后暗角、指数曝光和 2.2 gamma 把高动态颜色压到屏幕；这不是透明折射、物理体积或后处理 Bloom。

### 关键算法

**1. 固定 16 轮 KIFS 与两种输出。** 轨道载荷复用[分形迭代轨道统计驱动材质](../公共逻辑/分形迭代轨道统计驱动材质.md)。`GetSceneDistance` 每轮执行 `abs(vPos)`、乘 `fScale=1.25`、加 `vOffset=(-1,-2,-.2)`、再右乘旋转矩阵 `m`。终端 `length(vPos)/fTotalScale-.1` 把迭代空间中半径 0.1 的球边界近似还原到世界尺度；循环固定 16 轮，没有逃逸或收敛条件。`fTrap=min(fTrap,length(vPos)*fTotalScale)` 独立记录最小轨道量，不参与步长；着色却让数值越大越亮，并非“越接近 trap 越亮”的倒数关系。

**2. 最多 24 步的距离推进及其停止边界。** `Raycast` 符合[SDF 光线步进](../公共逻辑/SDF光线步进与几何缓冲.md)的基本流程，但返回 `(t,d.x,d.y,fClosest)` 四项。停止条件只有 `abs(d.x)<.0001`、`t>30` 或耗尽 24 步；代码没有独立命中布尔值。若预算耗尽时 `t<30`，后续 `TraceRay` 仍会把它当成命中并反射、加内发光，这是实际实现的分类漏洞。距离为负时 `t+=d.x` 还可能后退，`fClosest=min(d.x/t)` 也可能变成负值并把外发光推到最大。

**3. 每像素真实场查询成本与无条件法线。** 主追踪调用 `GetSceneDistance` 1 到 24 次，四面体法线固定再调用 4 次，即每像素总计 5 到 28 次场查询、80 到 448 轮 KIFS。`GetSceneNormal` 即使远裁剪也照常执行，所以 miss 并不会省掉法线成本；它使用 `1e-6` 偏移，在高频分形上对浮点精度较敏感。法线只影响 cubemap 反射，不改变内发光轮廓。

**4. 一次 cubemap 采样建立冷色空间。** 命中时用 `reflect(vDir,vHitNormal)`，未命中时沿原方向采样 `texture(iChannel0,vEnvDir)`，每像素固定 1 次 cubemap 查询。采样值先平方，再经 `-log2(1-min(vEnv,.99))` 展开亮部，最后乘 `(0.2,1,2)` 偏成蓝青色。它不是物理 HDR 解码，但能让橙色分形体显出冷暖对比和环境归属。

**5. 最近距离比生成宽窄双 halo。** 每个 march 样本更新 `fClosest=min(fClosest,d.x/t)`，着色时令 `f=1-clamp(.5*fClosest,0,1)`。`f^20` 形成较宽的外晕，`f^200` 形成贴近轮廓的亮核；两者都直接叠加橙色，没有屏幕邻域卷积，因此不是 Bloom。这个指标除以当前深度，能让不同远近的近表面程度大致可比，但负距离和预算耗尽会破坏其几何意义。

**6. 相机、旋转矩阵与显示压缩。** 主相机距离在 10 到 20 间缓慢变化，heading 与 elevation 建立观察标架。`SetRot(axis,angle)` 把 `sin(angle)`、`cos(angle)` 直接写进四元数，而常见轴角公式使用半角，因此这里的参数会产生约两倍旋转角。`ApplyPostFx` 依次做径向暗角、`1-exp(-0.1*color)` 曝光和 `pow(color,1/2.2)`；这些步骤只压缩已有高光，不会扩散 halo。

### 难点效果怎样形成

软膜状外星体由三层彼此独立的数据共同形成：16 轮 KIFS 决定轮廓和细密表面状态；轨道最小值经单调增大的三次曲线决定橙色内发光；march 过程的最小 `d/t` 决定命中外也可见的双层 halo。cubemap 反射提供冷蓝环境和可读法线，曝光则把很高的橙色能量压成发亮而不全白的球体。它看似半透明，实际没有折射、透射率或沿体积积分。

删层验证：去掉 cubemap 的一次采样后，KIFS 轮廓、橙色内发光和外 halo 都保留，但城市环境反射与冷蓝空间感消失，物体更像平面的发光公式图；令 `fGlow=0` 后，反射轮廓和宽层 `f^20` 的一部分仍在，表面橙色颗粒、窄层 `f^200` 和内发光消失；保留几何而删除 closest-ratio 两个幂项，硬轮廓与反射仍在，物体外缘的红橙空气晕完全消失。把 16 轮减到 4 轮则总体球状边界还在，细密膜纹和颗粒层级显著减少。

## 其他信息

### 可复用技巧

- KIFS 形体可以用 `abs -> scale -> offset -> rotate` 的短循环快速搭出复杂有机结构。
- orbit trap 不只用于分形上色，也可以当作发光密度或内部纹理。
- march 过程中记录 `distance / t` 的最小值，可以给未命中的边缘区域做外发光。
- cubemap 反射能用很少代码给抽象物体补环境感。
- 曝光和 gamma 放在最后，方便把高强度 glow 控制到可显示范围。

### 局限

- 形体主要来自固定 KIFS 参数，缺少明确可控的语义结构。
- 表面没有真实透明折射，亮点和内发光是视觉近似。
- 依赖 cubemap 输入，换环境贴图会显著改变冷暖关系。
- 源码标注为 CC BY-NC-SA 3.0，复用时需要保留署名、非商业和相同方式共享限制。
- 本条目已完成源码和本地截图复核。

### 当前代码阅读

单 Image pass，依赖一个 cubemap。`GetSceneDistance` 是核心：对位置做 `abs` 折叠、缩放、偏移和旋转，循环 16 次得到 KIFS 形体，同时用 orbit trap 风格的最小距离 `fTrap` 记录内部纹理亮度。最终距离是折叠后长度按累计缩放还原再减去常量半径。

`Raycast` 只 march 24 步，返回命中距离、当前距离、trap 值和 `d/t` 的最小值。`TraceRay` 用差分法线反射采样 cubemap，把环境贴图转成近似 HDR，再把 trap 值作为内部橙色发光强度。外轮廓 glow 来自 march 过程中记录的 closest ratio，因此即使没有真正命中表面，边缘附近也会形成红橙光晕。

`mainImage` 让相机绕原点缓慢旋转，鼠标按下时改为控制分形旋转轴。末端 `ApplyPostFx` 做暗角、曝光和 gamma。源码还提供 `mainVR`，说明这个单 pass 结构可以扩展到 VR 射线入口。

### 教学拆解建议

- 为 KIFS 章节补 `abs -> scale -> offset -> rotate` 的迭代示意。
- 把 orbit trap 上色和 closest-ratio 外发光分开讲，避免混成一个“bloom”概念。
- 在前端输入信息中标注 cubemap 对冷暖关系的重要性。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：火焰、极光、闪电、等离子与能量线、纹理、Cubemap、视频与外部媒体、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

Larval 是一个 KIFS 外星分形发光体。它用折叠迭代生成软膜状三维结构，用 orbit trap 值驱动内部橙色亮点和发光，再用 cubemap 反射制造冷色环境包围感。适合学习分形折叠、低步数 raymarch、轮廓 glow 和环境反射调色。

学习要点：
- `GetSceneDistance` 的 KIFS 循环要拆成 `abs` 折叠、缩放、偏移、旋转和累计缩放还原；软膜状形体不是噪声贴图，而是坐标空间反复折叠后的球面边界。
- orbit trap 的 `fTrap` 是内部橙色亮点和发光纹理来源，应和普通表面色、bloom 后期区分开讲。
- `Raycast` 记录 `distance / t` 的最小值，即使没有真正命中表面，也能在轮廓附近形成 closest-ratio glow。
- cubemap 反射负责冷色环境包围感，让抽象分形体从“公式图案”变成空间中的发光雕塑。
- 它的透明、半透明和内部发光都是视觉近似，不是物理折射体积；学习时应关注“分形几何 + trap 发光 + 环境反射”的组合。

练习方向：
- 先写一个只含 4 到 6 次 `abs -> scale -> offset -> rotate` 的 KIFS 球距离，并逐步增加到原作层数。每一轮折叠都会把空间拷贝、缩放和重新偏移，层数少时结构粗，层数多时才出现软膜状外星分形体。
- 输出 `fTrap` 灰度图，确认内部亮点来自迭代最小距离，而不是后期噪声。orbit trap 记录迭代过程中点靠近某些区域的程度，它可以驱动内部橙色亮点、发光纹理和色彩变化，和普通 surface color 要分开讲。
- 单独显示 `distance / t` closest ratio，把命中表面和未命中外发光分成两张调试图。`Raycast` 里记录的 closest ratio 能在未真正命中表面时产生轮廓 glow，这是它看起来半透明、发光、柔软的重要原因。
- 关闭 cubemap 反射后只看橙色内发光，再恢复 cubemap 对比冷暖关系，理解环境贴图对抽象体空间感的影响。没有 cubemap 时它更像公式发光图案；加入冷色环境反射后，分形体被放进一个更可信的空间中。
- 把材质改成不透明岩块版，比较同一 KIFS 形体在发光体和硬表面中的读法差异。不透明版会突出法线、阴影和轮廓，发光版会突出内部 trap 和 halo。这个对照能帮助区分几何结构和材质解释。
- 保留 CC BY-NC-SA 约束和 cubemap 依赖说明；它的透明和内发光是视觉近似，不是物理折射体积。复用时应学习 KIFS + orbit trap + closest-ratio glow 的组合，而不是当作真实透明材质模板。
- 增加 KIFS iteration inspector。逐轮显示 `abs` 折叠、scale、offset、rotate、累计缩放、折叠后半径和最终距离估计。
- 做 orbit-trap 发光面板。`fTrap`、内部亮点、橙色 emissive、普通 surface color 和 post bloom 分开显示，避免把 trap 发光误解成后期。
- 建 closest-ratio glow 调试。命中距离、`distance/t` 最小值、未命中外发光、轮廓 halo 和真实表面高光并排比较。
- 做 cubemap 环境影响对照。关闭 cubemap、只看反射、只看内发光、冷色环境+橙色发光、硬表面材质五版比较空间感。
- 前端展示建议：提供 KIFS-fold stepper、orbit-trap heatmap、closest-ratio glow viewer、cubemap reflection toggle、material-interpretation compare 和 CC BY-NC-SA badge。

### 复核证据

- 本地截图：`artifacts/render-samples/ldB3Rz-Larval.png`
- 本地源码：`assets/love-top-1000/000151-ldB3Rz-Larval/image.glsl`
- 输入资源：`cubemap` x1，本地 6 面资源已镜像。

### 二次复查记录

这篇应放在“KIFS 分形体 + orbit trap 发光”的重点案例。它的形体来自 16 次左右的折叠迭代：`abs` 把空间折到正象限，缩放和偏移让结构重复收缩，旋转打破轴向单调。最终距离按累计缩放还原，形成像有机膜片一样的三维分形雕塑。

真正让画面成立的是 orbit trap 和 closest ratio 的双重使用。`GetSceneDistance` 不只返回距离，还记录迭代过程中点离某些内部区域的最小距离 `fTrap`，这个值被拿来驱动橙色内部亮点和发光纹理；`Raycast` 同时记录 march 中 `distance/t` 的最小值，即使未命中也能在轮廓附近产生 glow。学习时应把它看成“分形几何 + 分形上色 + march 过程发光”三层结构。

Cubemap 反射提供冷色环境，是这篇区别于纯分形公式图案的地方。抽象物体一旦反射外部环境，就会更像在空间里存在。它适合和 Mandelbox/Menger 等硬边分形对比：Larval 更强调半透明、有机、发光的材质感。

### 质量审计记录

审计结论：这是 KIFS 分形折叠、orbit trap 发光和 cubemap 环境反射组合案例，源码标注 CC BY-NC-SA 3.0。它应作为分形材质章节的重点样本，区别于硬边 Menger/Mandelbox 类型。

教学拆解应分三层：`GetSceneDistance` 的 `abs -> scale -> offset -> rotate` 迭代生成有机形体；orbit trap `fTrap` 提供内部亮点和橙色发光；`Raycast` 记录 `distance/t` 最小值，为未命中的轮廓区域提供外发光。Cubemap 反射负责把抽象发光体放进冷色环境中。

质量边界：形体参数语义弱，透明与内发光都是近似，外观依赖 cubemap。手册中应把 orbit trap 上色和 march closest-ratio glow 分开讲，避免统称为 bloom。
