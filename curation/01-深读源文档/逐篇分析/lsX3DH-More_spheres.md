# More spheres

```yaml
id: lsX3DH
name: More spheres
author: reinder
source_url: https://www.shadertoy.com/view/lsX3DH
local_folder: assets/love-top-1000/000187-lsX3DH-More_spheres
render_sample: artifacts/render-samples/lsX3DH-More_spheres.png
deep_status: reviewed_visual_and_code
```

## 简介

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

## 视觉理解

截图是明亮白色空间里大量彩色球体散落和漂浮，近处球体有柔和阴影，远处有明显景深模糊和采样噪声。画面是 path tracing 教学风格：简单几何、多彩材质、运动模糊和 DOF 都清楚可见。

球的数量很多，但主体不是 SDF，而是显式球/平面求交和随机采样的 path tracer。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::解析射线基元求交与最近命中
引用 公共逻辑::规则网格DDA与体素边界遍历
引用 公共逻辑::固定反弹随机路径积分与吞吐量更新
函数 f主图像(像素坐标, 分辨率, 当前时间):
    屏幕坐标 = f换算到纵横比校正的负一到一坐标(像素坐标)
    像素颜色 = (0,0,0)
    循环 样本编号 = 0..7:
        [1] 样本时间 = 当前时间 + 样本编号 / (8 * 60)
        随机对 = f二维哈希(样本编号, 样本时间, 屏幕坐标)
        抖动坐标 = 屏幕坐标 + 随机对 / (0.5 * 分辨率)
        相机射线 = f构造运动相机射线(抖动坐标, 样本时间)
        相机射线 = f加入镜头孔径与焦距(相机射线, 随机对, 0.25, 17)
        [2] 路径颜色, 命中 = f场景求交(相机射线, 最大单元步数=20)
        反弹随机对 = f更新二维哈希(随机对, 样本时间)
        循环 3 次后续反弹:
            如果 命中.材质 != 背景:
                [3] 新方向 = f余弦加权半球方向(命中.法线, 反弹随机对)
                相机射线 = (命中.位置 + 0.001 * 新方向, 新方向)
                反弹随机对 = f更新反弹哈希(反弹随机对, 样本时间, 反弹编号)
                路径颜色 *= f场景求交(相机射线, 最大单元步数=2).颜色
        [4] 如果 最终材质 == 背景: 像素颜色 += f平方根(f钳制(路径颜色, 0, 1))
    [5] 输出颜色 = (像素颜色 / 8, 1)
    返回 输出颜色
函数 f场景求交(射线, 最大单元步数):
    最近命中 = f解析平面求交(射线, 高度=0, 最大距离=180)
    [6] DDA状态 = f初始化规则网格DDA(射线, 单元尺寸=8)
    最多循环 最大单元步数 次:
        如果 已命中球 或 f水平距离超出当前最近命中(DDA状态, 最近命中): 结束循环
        单元偏移 = f单元稳定哈希偏移(DDA状态.单元)
        [7] 候选甲 = f解析球体求交(射线, f运动球心(DDA状态.单元, -单元偏移, 样本时间), 半径=1)
        候选乙 = f解析球体求交(射线, f静态球心(DDA状态.单元, 单元偏移), 半径=1)
        最近命中 = f合并最近命中(最近命中, 候选甲, 候选乙)
        DDA状态 = f跨越最近网格面(DDA状态)
    返回 最近命中的颜色、位置、法线、距离与材质
```

### 逻辑梳理

1. 这是单一 Image Pass，没有 Buffer、外部纹理或前后帧依赖；每帧独立计算 8 个样本并立刻平均。
2. 第 `j` 个样本使用 `iTime+j/(8×60)`，覆盖约 14.6 ms 的向前时间区间；同一随机对同时参与像素抖动和镜头孔径偏移，构成抗锯齿、景深和分层运动模糊。
3. 首段 `trace` 先求地面，再沿 8 单位规则网格最多走 20 个 cell；每个 cell 测一个下落球和一个静态球，返回世界空间交点、法线、材质和颜色。
4. 若命中地面或球体，路径最多再做 3 次余弦加权半球反弹；递归段每次只允许遍历 2 个 cell，起点沿新方向偏移 `0.001`。
5. 路径颜色是每段表面色/天空色的连乘。只有最终抵达背景的路径才加入像素和；仍停在表面的固定深度路径被丢弃，没有 Russian roulette 或终端补偿。
6. 每条路径先钳位再开方，8 条显示空间样本平均后直接输出，因此观众看到彩球、柔和间接色、景深和运动模糊，也会看到固定低样本噪声。

### 关键算法

下文第 2 至 4 项把[固定反弹随机路径积分与吞吐量更新](../公共逻辑/固定反弹随机路径积分与吞吐量更新.md)改成每帧 8 条、每条最多 4 次求交且只接纳最终逃逸路径的单帧版本；它没有跨帧历史。

本节事实核对自本地 [image.glsl](../../../assets/love-top-1000/000187-lsX3DH-More_spheres/image.glsl) 与 [shader.json](../../../assets/love-top-1000/000187-lsX3DH-More_spheres/shader.json)。

**1. 运动模糊是 8 个确定性时间层，不是随机快门采样。** `time=iTime+fj/(SAMPLES*TARGETFPS)`，其中 `SAMPLES=8`、`TARGETFPS=60`，首末样本相差 `7/480≈0.01458s`。`getMovingSpherePosition` 再用 `t=fract(14s+time/s*0.3)` 和 `y=s*MAXHEIGHT*abs(4t(1-t))` 生成周期下落/弹跳高度。增大时间跨度会拉长运动轨迹但更易重影；当前采样向未来偏置而非围绕快门中心对称。

**2. 首段与后续段使用不同的空间预算。** 第一次 `trace(...,RAYCASTSTEPS=20)` 负责找到可见表面，三次后续 `trace(...,RAYCASTSTEPSRECURSIVE=2)` 只检查很近的候选。每样本最多 4 次 `trace`，每像素固定 8 样本，因此是 **32 次场景求交调用**；路径遇到背景后，后续循环仍执行条件判断但不再调用 `trace`。

**3. 余弦加权方向与有限深度共同决定间接色。** `r=sqrt(u_y)`、`x=r cos(2πu_x)`、`y=r sin(2πu_x)`、`z=sqrt(1-u_y)`，再投到法线局部基得到半球方向；这让样本集中在 Lambert 权重大的法线附近。每次 bounce 都令 `colsample *= trace(...).color`，但没有显式 PDF、Russian roulette 或能量补偿。三次后仍未到背景时整条样本不计入；这会压暗难以逃逸的路径，是固定终止带来的偏差。

**4. 只累计逃逸路径，并在平均前做 gamma。** 可执行条件是 `if(material==0) col += sqrt(clamp(colsample,0,1))`。因此环境 miss 是唯一终端辐亮度，场景没有独立灯光、阴影、AO、曲率或纹理查询；平方根发生在 8 样本求和之前，不等于对线性辐亮度平均后再 gamma，会进一步改变 Monte Carlo 估计。删除该条件会把未完成路径的表面色乘积误当终端光。

**5. 单帧平均没有收敛历史。** `col/=float(SAMPLES)` 后直接写 `fragColor`，`iFrame` 只出现在 `SAMPLES+min(0,iFrame)` 中；合法帧号非负，所以表达式恒为 8。提高 `SAMPLES` 会线性增加场景求交成本并降低方差，但不会跨帧保留任何结果；相机运动也无需历史重置。

**6. 网格推进是 XZ DDA 候选枚举，不是 SDF raymarch。** `pos=floor(ro/8)*8`，`ri=1/rd`，`dis` 保存到下一网格面的射线参数；`mm=step(dis.xyz,dis.zyx)` 的 XZ 分量在 X、Z 两个边界中选择较近者，而 Y 分量恒为 1。球心和哈希只读取 `pos.xz`，所以每步同步改变的 `pos.y/dis.y` 不参与场景结果，实际等价于[规则网格DDA与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)的二维 XZ 版本。当前实现没有用严格的 `[tEnter,tExit]` 约束球根，并在某 cell 命中球后于下一轮立即停止；这是依赖 cell 顺序的近似筛选。每样本最多访问 `20+3×2=26` 个 cell，每像素最多 208 个。

**7. 每个 cell 做两个解析球测试，地面每次 `trace` 测一次。** `intersectUnitSphere` 使用[解析射线基元求交与最近命中](../公共逻辑/解析射线基元求交与最近命中.md)的判别式 `h=b²-c` 和近根 `t=-b-sqrt(h)`；它不接受内部出射远根。首段上限为 1 次平面 + 40 次球测试，三个递归段各为 1+4 次，总计每样本 **56 次解析求交**，每像素 **448 次**，其中球 416 次、平面 32 次。全局 `time` 和 `rv2` 会在样本/反弹间改写；`CUBEMAPSIZE`、`normalcheck` 以及背景函数的 `ro` 参数不进入结果。

### 难点效果怎样形成

大量球体并不是一次全场遍历出来的：哈希把每个规则 cell 稳定映射成静态球、运动球和颜色，DDA 只枚举射线穿过的 cell，解析二次方程再给出球面精确交点。景深来自镜头起点偏移和焦平面重瞄，运动模糊来自 8 个不同时间层；柔和间接色则来自最多 3 次余弦半球反弹后的颜色连乘。四者共享样本预算，但不是同一种模糊。

可执行删层验证：去掉 `getMovingSpherePosition` 那次球求交后，静态彩球、地面、DDA、景深和多次反弹都保留，只有空中下落球及其时间拖影消失；若把 `RAYCASTSTEPSRECURSIVE` 改为 0，首交几何和相机景深仍清楚，但所有首交命中都无法在后续抵达天空，按 `material==0` 门槛会让大部分表面路径直接丢失，画面显著变暗。

## 其他信息

### 可复用技巧

- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

### 局限

- 单 pass 没有跨帧累积，截图噪声明显。
- 场景几何简单，重点在采样算法而非复杂材质。
- 权利标记含 creative commons/commercial restriction，公开用途要过滤。

### 教学拆解建议

- 标签建议：path tracing、解析球求交、空间网格、DOF、motion blur、cosine hemisphere、NC-SA。
- 手册中应与 SDF raymarch 章节分开，突出“解析交点一次求准”和“距离场逐步逼近”的差异。
- 可补一张路径示意：camera ray、lens jitter、first hit、diffuse bounce、sky miss。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 法线、阴影、AO 与基础光照。辅助关联：相机射线与解析几何求交、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：核心样本。

学习说明：

一个简单但完整的彩球 path tracer。它用解析球/平面求交生成大量随机球体，结合 DOF、motion blur、余弦半球采样和多次反弹，展示 path tracing 基础效果。

学习要点：
- 对球和平面，解析求交比 raymarch 更简单也更准确。
- 网格分区可减少需要测试的球数量，是大量随机球体的基础优化。
- DOF 通过镜头孔径随机偏移射线实现，motion blur 通过时间随机采样实现。
- 余弦加权半球采样是 diffuse path tracing 的基础模板。

练习方向：
- 第一阶段先建立解析求交基线。实现 `intersectPlane` 与 `intersectUnitSphere`，只渲染一个地面和一个球，输出 hit distance、normal、albedo 和是否命中；这一步用于和 SDF raymarch 区分开：球和平面用解析公式更简单也更准确。
- 第二阶段加入随机球场。实现 `getSpherePosition` 和 `getMovingSpherePosition`，让每个 grid cell 里按 hash 生成球的位置、半径和颜色；先用 debug 视图显示 cell id 与球心，确认随机场是稳定的而不是每帧跳变。
- 第三阶段做网格候选遍历优化。让 ray 沿空间网格路径只测试附近 cell 的球，并和全量遍历比较求交次数；学习重点是大量解析物体可以靠空间分区降低成本，不必把一切改成距离场。
- 第四阶段分解相机随机采样。分别开启 per-pixel jitter、镜头孔径 jitter、焦平面重瞄和 per-sample time jitter，单独观察抗锯齿、景深和运动模糊各自从哪里来。
- 第五阶段实现 diffuse path tracing。将 path depth 设为 1、2、4，用 `cosWeightedRandomHemisphereDirection2` 生成半球反弹方向，并用 surface color 作为 throughput 连乘；比较间接光增强和噪声增长。
- 第六阶段测试采样成本。固定场景与 path depth，只改变 `SAMPLES`，记录单 pass 无跨帧累积时的噪声、细节、耗时和高光稳定性；这篇适合让学习者直观看到 Monte Carlo 采样的平方根收敛。
- 第七阶段加运动球体。用 per-sample time 采样运动球位置，对比静态球、整帧统一时间、每个 sample 随机时间三种版本；明确 motion blur 是时间域采样平均，不是后处理拖影。
- 最后把它整理成 analytic path tracing 入门模板：解析求交、空间网格裁剪、多样本相机、有限反弹、无跨帧累积五个模块都可以独立替换和教学演示。

### 学习拆解与前端展示补充

- 这篇要从 SDF 章节中明确区分出来：它用解析球/平面求交和 path tracing 采样，而不是 raymarch 距离场。前端分类和教学书都应把它归为 analytic intersection path tracer。
- 学习拆解建议沿着采样链路展示：相机 ray、pixel jitter、lens jitter、focus plane、first hit、diffuse bounce、sky miss、throughput 累乘。这样用户能从一条路径理解 DOF、motion blur 和多次反弹都是“对不同维度随机采样后求平均”。
- 空间网格优化值得可视化：当前 ray 经过哪些 grid cell、每个 cell 中的静态球/运动球候选、实际命中的最近球。这个视图能解释为什么大量球体不需要逐个全局测试。
- 噪声与成本应作为核心教学内容：`SAMPLES`、`PATHDEPTH`、DOF 半径和 motion blur 时间采样都会增加方差或成本。前端应能显示 1/2/4 bounce、不同 sample count 和有无跨帧累积的差异。
- 前端展示建议：做成“解析 path tracer 彩球实验台”，主视口旁放路径示意、grid traversal、采样参数、DOF/motion blur 开关和噪声对比；同时显示 NC-SA 授权边界，避免被误当作可自由商用模板。

### 二次复查记录

这条应放在“解析求交 path tracing 入门”章节，不能归成 SDF 球群。它用 `intersectPlane` 和 `intersectUnitSphere` 做精确几何求交，`trace` 在空间网格中遍历候选 cell，每个 cell 测一个静态球和一个随时间下落的运动球。这样大量球体不需要全量遍历，而是沿 ray 的网格路径逐格测试。

采样部分很完整。`SAMPLES=8` 控制每像素多次随机采样，`PATHDEPTH=4` 控制最多反弹次数；`MOTIONBLUR` 通过每个 sample 使用略微不同的 `time` 实现，`DEPTHOFFIELD` 通过镜头孔径随机偏移 ray origin 并重新瞄准焦平面实现。每次 diffuse bounce 用余弦加权半球采样更新方向，颜色以 throughput 形式连乘。

教学时应强调它展示的是 path tracing 的骨架：解析求交、空间加速、DOF、motion blur、随机半球反弹、有限 samples 带来的噪声。它没有跨帧累积，所以单帧会粗糙，但这恰好适合说明采样数和噪声的关系。源码为 Creative Commons Attribution-NonCommercial-ShareAlike 4.0，复用和发布要受 NC-SA 约束。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA analytic-intersection path tracer / DOF-motion-blur sampling / grid-pruned sphere field。它不是 SDF 球群，而是一个解析求交 path tracing 入门样本。

教学手册中建议按采样链路讲：`intersectPlane` 与 `intersectUnitSphere` 直接求精确交点；`trace` 沿空间网格路径只测试附近 cell 的静态球和运动球，避免全场遍历。`SAMPLES=8` 做每像素多样本，`PATHDEPTH=4` 做有限反弹；`MOTIONBLUR` 通过每个 sample 使用不同 `time`，`DEPTHOFFIELD` 通过随机镜头孔径偏移 ray origin 并重新瞄准焦平面。diffuse bounce 用 `cosWeightedRandomHemisphereDirection2`，颜色作为 throughput 连乘。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 4.0。它没有跨帧累积，单帧噪声明显；学习重点是随机采样、解析求交和有限 path depth 的关系，复用或公开发布要遵守 NC-SA。
