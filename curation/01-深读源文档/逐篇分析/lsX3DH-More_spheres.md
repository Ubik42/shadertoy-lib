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
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    当前时间：标量，单位=秒

输出
    最终颜色：RGBA；RGB 为先开方后平均的近似显示空间颜色，alpha=1

核心数据
    样本时间：标量，单位=秒；8 个确定性时间层从当前时刻向未来展开
    全局随机对 rv2：二维随机状态；样本内被相机、半球采样和反弹哈希依次覆盖
    当前射线：起点与单位方向，世界空间
    路径颜色：RGB 乘积；依次乘地面、球体或天空颜色
    命中记录：世界位置、单位法线、距离、材质标识；0=背景、1=地面、2=球

顶层流程
    屏幕坐标 = f把像素转换为纵横比校正坐标(当前像素, 屏幕尺寸)
    像素颜色 = (0, 0, 0)
    标量种子 = 当前时间 + (屏幕坐标.x + 屏幕尺寸.x * 屏幕坐标.y) * 1.51269341231
    对 样本编号 = 0..7：
        [1] 样本时间 = 当前时间 + 样本编号 / (8 * 60)
        全局随机对 = f由样本时间像素与编号生成随机对(样本时间, 标量种子, 样本编号)
        抖动坐标 = 屏幕坐标 + 全局随机对 / (0.5 * 屏幕尺寸)
        当前射线 = f建立运动相机景深射线(抖动坐标, 全局随机对, 样本时间, 孔径=0.25, 焦距=17)
        全局随机对 = f更新路径随机对(全局随机对, 样本时间)
        [2] 路径颜色, 命中记录 = f查询网格球场景(当前射线, 样本时间, 最大网格步数=20)
        对 反弹编号 = 0..2：
            如果 命中记录.材质 != 背景：
                [3] 下一方向 = f按全局随机对采样余弦半球(命中记录.法线, 全局随机对)
                当前射线 = (命中记录.位置 + 0.001 * 下一方向, 下一方向)
                全局随机对 = f更新反弹随机对(全局随机对, 样本时间, 反弹编号)
                段颜色, 命中记录 = f查询网格球场景(当前射线, 样本时间, 最大网格步数=2)
                路径颜色 *= 段颜色
            否则：只跳过本次反弹体；后续循环继续判断同一背景材质
        [4] 如果 最终命中记录.材质 == 背景：
            像素颜色 += sqrt(clamp(路径颜色, 0, 1))
        否则：丢弃这条固定深度内未逃逸的路径
    [5] 最终颜色 = (像素颜色 / 8, 1)

函数 f查询网格球场景(
    射线：起点与单位方向<世界空间>,
    样本时间：标量<秒>,
    最大网格步数：正整数
) -> 段颜色<RGB>, 命中记录：
    先解析求交 y=0 地面，并以 180 世界单位作为背景上限
    [6] 初始化 8 世界单位网格的近似 XZ DDA；实现还同步推进不参与球布局的 y 分量
    重复最多 最大网格步数 次：
        如果 已命中任意球 或 当前网格水平距离 > 最近距离 + 8：停止遍历
        单元偏移 = f由XZ单元生成稳定偏移(当前单元.xz)
        [7] 运动球候选 = f求交只接受近根的单位球(射线, f计算弹跳球心(当前单元.xz, -单元偏移, 样本时间))
        静态球候选 = f求交只接受近根的单位球(射线, f计算地面球心(当前单元.xz, 单元偏移))
        用更小正距离更新最近球；球命中后要到下一轮循环开头才停止
        按实现的 mm=step(dis.xyz, dis.zyx) 推进网格状态
    如果 没有地面或球命中：返回随射线高度变化的天空色与背景材质
    否则：返回命中表面色、世界位置、法线、距离与材质
```

### 逻辑梳理

一句话心智模型：八条带景深和确定性时间层的路径在地面与网格球之间最多散射三次，只有最终逃到天空的颜色乘积才会进入像素。

1. **建立无历史的单帧预算。** Image 不读取纹理或 Buffer，每帧只使用像素、分辨率和时间独立计算八条路径；`iFrame` 出现在 `SAMPLES+min(0,iFrame)`，合法非负帧号下仍恒为 8。该预算不会随帧数收敛。
2. **为每条路径分配镜头和时间样本。** 第 j 条样本使用 `iTime+j/(8×60)`，首末相差约 14.58 ms，属于向未来偏置的确定性快门层；同一个全局随机对同时参与像素抖动和镜头偏移。输出是带抗锯齿、景深和球体运动模糊的世界空间相机射线。
3. **先用较长预算寻找首个表面。** 场景查询先求地面，再沿 8 单位网格最多检查 20 个 cell，每格测试一个弹跳球和一个静态球，输出最近颜色与命中记录。遍历近似为 XZ DDA，但实现也推进无关 y 分量，且球函数只接受近根；从球内发射时不会采用远根。
4. **用短预算继续三次漫反射。** 若上一步命中地面或球，全局随机对生成余弦半球方向，射线从命中点沿新方向偏移 0.001；每个后续段只遍历两个 cell。场景一旦返回背景，剩余循环仍执行材质判断但不再查询，最终得到最多四段颜色的乘积。
5. **只接纳逃逸路径。** 路径颜色逐段相乘，三次反弹后只有材质为背景的样本才加入像素；仍停在表面的样本被整体丢弃，没有 Russian roulette、终端发光或深度补偿。这使难逃逸路径产生系统性变暗，而不是单纯增加噪声。
6. **在样本平均前完成显示变换。** 每条接纳路径先钳到 0..1 再开方，之后八条相加并除以 8；这不等于线性辐亮度平均后统一 gamma。彩球、间接染色、景深与运动模糊由前述数据链形成，固定低样本与近似遍历则保留可见噪点和偏差。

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
