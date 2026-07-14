# Robotic Arm Hunting Lights

```yaml
id: tlSSDV
name: Robotic Arm Hunting Lights
author: reinder
source_url: https://www.shadertoy.com/view/tlSSDV
local_folder: assets/love-top-1000/000127-tlSSDV-Robotic_Arm_Hunting_Lights
thumbnail: assets/love-top-1000/000127-tlSSDV-Robotic_Arm_Hunting_Lights/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raytracer_ik
```

## 简介

Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader 场景建模”和“在片元着色器中写解析求交库”的工程取舍。

## 视觉理解

Robotic Arm Hunting Lights 是一个黑暗场地中的程序化机器人臂追光场景。画面中心是一台多关节机械臂，周围地面有大量小球阵列和长阴影，亮点来自白色机械臂发光件和远处/近处的彩色发光球。整体对比度很高，像在暗场里用机器人追踪随机亮球。

原始标签包括：raytracer, ray, tracer, inverse, kinematics, inversekinematics。

原始描述线索：作者把它作为 proof of concept，验证能否不用常见 raymarching/SDF，而用 ray tracer 在单个 shader 中渲染非平凡的动画 3D 场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f初始化动力学(时间):
    [1] 当前目标格, 下一目标格 = f哈希选择相邻时间段的两个地面球(); 当前目标, 下一目标 = f计算抖动球心(目标格)
    水平关节角 = f跨圆周插值(f方位角(当前目标), f方位角(下一目标))
    目标骨架点 = f插值距离与下压高度(当前目标, 下一目标, 时间小数)
    [2] 关节0, 关节1 = f两段三角逆运动学(目标骨架点, 臂长约束); 关节2 = 目标骨架点
函数 f追踪地面球网格(射线, 距离区间, 最大步数):
    进入球体薄层并初始化当前格、跨格距离与步进方向
    循环 最多最大步数:
        如果离开高度范围或半径11边界: 停止
        [3] 如果当前格可放球: 用 f射线球体求交() 测试该格唯一球体
        如果命中: 更新最近距离与材质2; 停止
        沿最先到达的格面推进当前格
    返回 最近命中
函数 f场景求交(世界射线):
    候选 = f追踪地面球网格(世界射线, 最多10步)
    用 f最近命中() 合并地面、底座圆锥与中心圆柱
    [4] 局部射线 = f绕竖轴旋转(世界射线, 水平关节角); 如果 局部射线命中机械臂包围盒:
        合并两侧共12个连杆圆柱及其余圆柱、圆锥、盒子和关节球
        [5] 如果机械臂更近: 法线 = f旋回世界空间(局部法线)
    返回 (最近距离, 材质编号, 世界法线)
函数 f计算直接光(命中点, 法线):
    [6] 对当前发光球、末端灯与中心灯计算反平方漫反射
    每盏有效灯调用 f硬阴影(最多4格球体搜索 + 中心圆柱)
    返回 发光颜色加权结果
函数 f渲染(射线):
    路径权重 = 1; 累积发光 = 0
    循环 最多3次:
        命中 = f场景求交(射线)
        如果未命中: 停止并返回累积发光
        [7] 低编号材质累加 f自发光() 与 f计算直接光()，再乘菲涅尔; 高编号材质只把路径权重乘0.15
        射线方向 = f镜面反射(射线方向, 法线)
    返回 累积发光
函数 f主图像(像素坐标):
    f初始化动力学(时间); [8] 相机射线 = f鼠标环绕相机(像素坐标)
    输出 = f伽马校正(8 * f渲染(相机射线)) + f哈希抖动(像素坐标) / 64
```

### 逻辑梳理

1. Image Pass 每帧根据时间哈希出当前和下一颗目标球，插值目标方位与距离，再用解析三角关系重建机械臂三个关节点；没有 Buffer、纹理或历史状态。
2. 相机从鼠标控制的高位环绕位置发出世界空间射线。地面球阵列不做全量遍历，而是在射线经过的格子中最多推进 10 步，只测试当前候选格里的一个半径 `0.25` 球。
3. `worldhit` 把球阵列命中、地面、中心底座和机械臂 primitive 都编码为“距离 + 材质编号”，每次只保留最近正向命中。
4. 机械臂先用包围盒粗筛；通过后把射线转进随目标旋转的局部空间，用圆柱、圆锥、盒子和球拼出连杆与关节，再把最终局部法线旋回世界空间。
5. 低编号材质接收当前亮球、机械臂末端和中心灯的直接光；每盏灯最多只检查球格与中心圆柱遮挡，因此得到高对比硬阴影而不是完整场景可见性。
6. `render` 最多追踪 3 个镜面交点。低编号表面累加自发光和直接光，并由 Schlick Fresnel 保留反射权重；高编号机械零件只衰减反射权重，不计算局部漫反射。
7. 路径 miss 或完成三次反射后返回累计发光，最后乘亮度、做 `1/2.2` 伽马并加入像素哈希抖动，形成暗场中彩色目标、白色机械臂灯与锐利反射。

### 关键算法

**1. 无状态目标球调度。** `activeSphereGrid(t)` 对 `floor(t)` 哈希，在单位圆盘中生成方向，再放大到半径约 `8.5` 的整数格；`sphereCenter()` 为该格增加固定高度 `0.25` 和格子哈希偏移。`initDynamics()` 每帧同时计算 `time` 与 `time+1` 的目标，所以动画完全由时间重建，不依赖上一帧。初始化固定调用 `activeSphereGrid()` 2 次、`sphereCenter()` 2 次。

**2. 为已知臂长设计的解析 IK。** 目标先降到二维“径向距离-高度”平面。第一段长度为 `5`，辅助长度 `b0=min(11,4+2c0/11)`；第二段长度为 `4`，辅助长度 `b1=2`。两个关节角用 `asin` 给目标方向、再用余弦定理的 `acos` 给三角形夹角，最终把 `joints[2]` 直接设为目标。公式没有对 `acos` 输入显式 clamp，稳定性依赖目标生成器把距离保持在设计可达域；换用任意目标前必须处理不可达、零长度和圆周角跨越，源码只对方位角跨 `π` 做了解缠。

**3. 格子穿越缩小重复球求交集合。** `traceSphereGrid()` 计算射线到各下一格面的参数 `dis`，每轮选择最小轴并更新格坐标，最多主射线 10 步、阴影射线 4 步。只有 `2<length(cell.xz)<11` 且处在地面薄层的格子才调用 `iSphere()`，命中即停止。因每格最多一次球求交，单次主场景查询最多 10 次球测试，而不是遍历整个圆盘；它的边界是规则单位格和每格一个球，任意尺寸或跨格物体需要扩展候选范围。

**4. primitive 求根与局部坐标拼装。** 平面直接解一次方程；球、有限圆柱和圆锥先计算二次判别式，负值即 miss，再检查近根是否落入距离与轴向范围；盒子用 slab 的最近进入和最远离开距离。`iSphere()` 只接受近根，`iCone()` 只实现本场景需要的顶部端盖，`iBox()` 从盒内命中远面时没有写回法线，因此这些函数不是无条件通用库。单次 `worldhit()` 的最坏候选包括最多 10 个格子球、1 平面、2 圆锥、18 圆柱、2 盒和 1 个机械臂关节球；包围盒 miss 时会跳过其中 20 个机械臂精确测试。

**5. 最近距离和法线必须保持同一空间。** `opU()` 仅当新距离小于当前 `d.y` 时替换距离和材质；各求交函数通过 `inout normal` 同时写候选法线。机械臂求交前把 `ro/rd` 绕 Y 轴转入骨架平面，只有其距离小于进入机械臂前保存的 `dmax` 时才把法线以反角旋回世界空间。若遗漏这一步，轮廓仍正确，但光照会像机械臂没有转动一样固定在错误方向。

**6. 直接光和阴影是受控近似。** `getLightIntensity()` 计算 `max(0,n·l)/距离²`，超过阈值才从灯到命中点发阴影射线。每次 `getLighting()` 固定评估末端灯和中心灯，并在两个目标球中至多选一盏当前有效灯，因此最多触发 3 条阴影射线；每条阴影只检查最多 4 个球格和中心圆柱。机械臂自身、地面及其他 primitive 不参与阴影，代价可控但不是完整硬阴影。

**7. 三次镜面路径不是完整路径追踪。** `PATH_LENGTH=3` 使每像素最多调用 `worldhit()` 3 次。材质编号 `<3.5` 时，`getEmissive()+0.5*getLighting()` 作为当前顶点的确定性光照累加，Schlick 项 `F=F0+(1-F0)(1-n·v)^5` 控制继续反射的权重；其他材质只乘 `0.15` 后反射。没有随机半球采样、概率密度、折射或环境 miss 颜色，因此结果是固定深度的镜面递归 ray tracer，不是无偏 path tracer。

**8. 相机与采样配置。** `setCamera()` 生成正交基，默认 `AA=1`，所以每像素只调用一次 `render()`；源码保留的多重采样循环只有把宏改为大于 1 才编译。最终 `hash22(fragCoord)` 加入幅度约 `1/128` 的噪点以减轻暗部色带，它不改变几何抗锯齿，当前斜边仍是单样本。

### 难点效果怎样形成

- **机械臂追踪感 = 时间目标调度 + 方位角解缠 + 二维 IK + 局部几何。** 去掉 IK、固定关节数组后，球阵列和渲染仍在，但机械臂不再朝亮球伸展；只去掉方位角跨 `π` 修正会在目标越过角度断点时突然反向旋转。
- **复杂场景可运行 = DDA 候选缩减 + 机械臂包围盒 + 精确 primitive。** 取消 DDA 并暴力测试圆盘全部格子不会改变球形，却会让每条主射线和多条阴影射线的求交数急剧增长；取消机械臂包围盒则每次 `worldhit` 都执行 20 个内部 primitive 测试。
- **暗场空间感 = 少量自发光 + 反平方直接光 + 硬阴影。** 删除 `getLighting()` 后发光球和灯头自身仍亮，但地面与机器人不再承接彩色照明，空间关系明显变平；删除 `shadowhit()` 后亮度保留，球阵列和底座投下的锐利遮挡消失。
- **金属机械感 = 解析法线 + Fresnel + 最多三次镜面反射。** 把路径长度从 3 改为 1，主轮廓和直接光仍在，二次反射中的机械臂与亮球互映消失；若不把局部法线旋回世界空间，高光会随姿态错误滑动。
- **工程边界 = 不完整 primitive 内部情况 + 有限遮挡集合。** 本镜头从几何外部发射射线，避开了球内远根和盒内法线问题。把相机放进球或盒后，命中与法线可能失效；这不是解析 ray tracing 的固有限制，而是本例为场景裁剪后的实现边界。

## 其他信息

### 可复用技巧

- 圆柱、圆锥、盒子等解析求交可以替代 SDF，但场景组合会明显更冗长。
- 对重复网格物体，用 DDA 找候选 cell，再对单个 primitive 求交，能避免暴力遍历。
- 解析 IK 可以在 shader 中直接驱动机械臂，不必保存骨骼状态。
- 高反差暗场中，少量 emissive 光源和硬阴影也能建立强空间感。
- 多 bounce 不一定要完整 path tracing；固定几次镜面反射即可支持金属/镜面风格。

### 局限

- 作者源码头部标注 CC BY-NC-SA 4.0，公开复用和再分发需要遵守许可。
- 解析 ray tracer 建模很啰嗦，复杂场景比 SDF 难做对称复用和布尔形变。
- 没有软阴影、GI 或廉价 AO，作者也在注释中指出这是 ray tracing 相比 SDF raymarching 的成本劣势。
- 精度问题可能与 GPU 实现相关，源码中也明确提到过 unpredictable precision problems。
- no external media dependency detected

### 教学拆解建议

- 可作为 analytic primitive intersection、inverse kinematics、non-SDF ray tracer 三个主题的交叉样本。
- 如果后续做改写，适合替换目标选择和颜色逻辑，保留 IK + primitive intersection 框架。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 相机射线与解析几何求交。辅助关联：大型场景组织、材质 ID、模块化与镜头、法线、阴影、AO 与基础光照。难度 5，定位：参考样本。

学习说明：

Robotic Arm Hunting Lights 是一个解析 ray tracer 版的 Shadertoy 机械臂场景。它用显式 primitive intersection 拼出机器人、球阵列和底座，用解析 IK 让机械臂追踪随机亮球，再用少量反射 bounce、emissive 和硬阴影营造暗场追光效果。它适合学习“非 SDF 的 shader 场景建模”和“在片元着色器中写解析求交库”的工程取舍。

学习要点：
- 圆柱、圆锥、盒子等解析求交可以替代 SDF，但场景组合会明显更冗长。
- 对重复网格物体，用 DDA 找候选 cell，再对单个 primitive 求交，能避免暴力遍历。
- 解析 IK 可以在 shader 中直接驱动机械臂，不必保存骨骼状态。
- 高反差暗场中，少量 emissive 光源和硬阴影也能建立强空间感。

练习方向：
- 先单独实现 `iPlane/iSphere/iCylinder/iCone/iBox` 解析求交库，统一返回命中距离和世界法线。这个案例的核心是非 SDF 路线：每种 primitive 都有自己的闭式求交公式，场景组合靠“取最近命中”而不是距离场布尔。
- 用 `initDynamics()` 根据目标球位置求机械臂水平旋转和三段关节坐标，先只画骨架线验证 IK。机械臂是否可信，首先取决于关节位置和目标追踪是否正确；在接入几何之前，用线段骨架能快速看出长度、角度和运动范围问题。
- 把骨架局部坐标变换成圆柱、圆锥、盒子和球的组合，注意命中法线从局部旋回世界空间。解析 primitive 往往在局部坐标中求交和算法线，最终 shading 需要世界空间法线；这个坐标来回转换是解析 ray tracer 的常见复杂点。
- 对地面球阵列实现 `traceSphereGrid()` 的 DDA 候选 cell 穿越，只对可能命中的球调用 `iSphere()`。重复物体不能暴力遍历所有球，DDA 先找射线穿过哪些 cell，再对候选 primitive 求交，是解析几何路线里的重要加速结构。
- 最后接入 `getLighting/getEmissive/shadowhit` 和固定 3 次镜面反射，比较解析 ray tracer 与 SDF raymarch 在场景组织上的取舍。解析求交精确、步数少，但对象组合更啰嗦；SDF 布尔灵活，但每步都要评估场。这个案例适合放在“不是所有 Shadertoy 3D 都要 raymarch SDF”的章节。
- 增加 primitive intersection lab。平面、球、圆柱、圆锥、盒子分别显示命中 t、法线、miss 原因和局部/世界坐标转换，作为解析求交库索引。
- 做 IK 骨架时间轴。目标球、水平旋转、三段关节坐标、可达范围和末端误差逐帧显示，区分运动学正确性与几何渲染正确性。
- 建 sphere grid DDA 调试。当前 cell、候选球、跳过 cell、命中球和暴力遍历对比次数并排显示，突出重复 primitive 加速策略。
- 做渲染路径剥离。primary hit、emissive、direct lighting、hard shadow、reflection bounce 1-3 层逐项输出，说明暗场空间感由少量高反差光源组织。
- 前端展示建议：提供 primitive library browser、IK debugger、grid traversal view、reflection path stack、SDF-vs-analytic comparison 和 CC BY-NC-SA badge。

### 二次复查记录

### 学习定位

这个条目应放在“非 SDF 的 shader ray tracing”和“程序机械臂 IK”章节。它非常适合帮助学习者意识到 Shadertoy 3D 场景不只有 raymarch 一条路，解析 primitive intersection 也能搭出复杂动态场景。

### 源码确认

源码标注 CC BY-NC-SA 4.0，并在注释中说明这是 ray tracer proof of concept。前半部分是 `iPlane/iSphere/iCylinder/iCone/iBox` 解析求交库；`initDynamics` 通过目标球位置算水平旋转和三个关节坐标；`traceSphereGrid` 对地面球阵列做网格候选穿越；`worldhit` 组合地面、球、底座和机械臂 primitive；`render` 以 `PATH_LENGTH=3` 做固定次数镜面反射，`getLighting/getEmissive` 提供激活球和机械臂光源。

### 和相邻案例的区别

它和复杂 SDF 场景相比，primitive 命中精确且适合规则物体，但组合逻辑更冗长，缺少 smooth boolean 的灵活性。它和真实 path tracer 也不同，反射路径固定很短，光照是直接光与 emissive 近似。

### 学习建议

教学时先单独抽出求交库，画出每种 primitive 的输入和输出法线；再讲 IK 如何生成局部坐标。练习可以把机械臂保留、球阵列移除，先做单目标追踪，再恢复 `traceSphereGrid` 学习重复物体加速。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 的解析 primitive ray tracer 与机械臂 IK 案例，应放在 geometry.ray-setup-intersections / analytic ray tracing and IK 节点。它明确展示 Shadertoy 3D 不必都走 SDF raymarch，平面、球、圆柱、圆锥、盒子的解析求交也能组成动态场景。

教学拆解应按“求交库、加速、运动学、渲染”四层讲：前半部分 `iPlane/iSphere/iCylinder/iCone/iBox` 返回命中距离和法线；`traceSphereGrid()` 对地面球阵列做网格候选穿越，避免全量求交；`initDynamics()` 根据目标球位置用三角关系求机械臂关节和水平旋转；`worldhit()` 把 primitive 组合成底座、机械臂、球阵列和发光目标；`render()` 做固定 3 次镜面反射、emissive 和直接光硬阴影。

质量边界：解析建模比 SDF 布尔更啰嗦，也缺少软阴影/GI/AO；作者也提到精度问题。手册中应把它作为非 SDF 几何路线、IK 动画和重复 primitive 加速的交叉案例。
