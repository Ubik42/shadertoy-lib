# Fractal Explorer Multi-res.

```yaml
id: MdV3Wz
name: Fractal Explorer Multi-res.
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdV3Wz
local_folder: assets/love-top-1000/000165-MdV3Wz-Fractal_Explorer_Multi-res_
render_sample: artifacts/render-samples/MdV3Wz-Fractal_Explorer_Multi-res..png
deep_status: reviewed_visual_and_code
```

## 简介

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

## 视觉理解

截图是明亮的分形建筑/遗迹场景，近处有柱状结构，远处雾化成城市废墟般的空间。渲染效果完整，本地预览里交互相机停在默认位置，没有验证键鼠移动过程；musicstream 元数据没有参与画面生成。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::昂贵场查询的预计算加速层

函数 fMandalay距离(世界点):
    轨道最小值 = 正无穷；导数尺度 = 1
    [1] 固定循环6次:
        执行Mandelbox盒折叠、三轴DBFoldParallel、球折叠和4倍缩放平移
        把全局轨道最小值更新为(|x|,|y|,|z|,半径平方)的逐分量最小值
    返回包围球距离/导数尺度

函数 f更新相机状态A(状态纹素, 上一帧A, 键盘, 鼠标):
    仅第0行x=0..4承载状态，其余像素输出黑色
    [2] 若x=0: 首帧写位置(3,4.2,1.5)，否则按上一帧速度逐轴移动并用fMandalay距离做碰撞回退
    若x=1或2: 读取上一帧旋转与基准旋转，按鼠标按下边沿和拖拽更新
    若x=3: 按上一帧旋转把WASD/方向键变成世界速度，乘0.85并限制长度到0.01
    若x=4: 写当前时间
    返回当前A状态

函数 f生成四分之一分辨率粗距离B(像素, 当前A):
    若像素不在左下半宽半高区域: 丢弃
    将该区域坐标放大2倍，按当前A的位置和旋转构造全视场射线
    [3] 从0..0.05随机距离开始，最多80次调用fMandalay距离
        若距离超过7或|距离估计|<0.1: 停止
        否则行进距离 += 距离估计
    返回 max(行进距离,0.01) 到RGBA

函数 f精细命中(射线, 粗距离):
    行进距离 = 粗距离；上一距离 = 粗距离
    [4] 最多100次调用fMandalay距离
        若行进距离>7或|距离估计|<0.002: 停止
        否则上一距离=行进距离；行进距离 += 0.8*距离估计
    若行进距离<7: 在当前与上一距离之间固定二分4次
    返回行进距离

函数 f最终图像(像素, 当前A, 当前B, 噪声纹理):
    读取A的位置/旋转，并从B的xy*0.5读取同射线粗距离
    命中距离 = f精细命中(射线, 粗距离)
    天空 = f四层纹理噪声天空(射线, 时间)
    [5] 若命中:
        用6次距离查询求中心差分法线
        用5次距离查询求软阴影
        沿太阳方向用3次距离查询求代码实际AO
        用全局轨道最小值组合材质色，再叠直接光、背光、高光、雾和太阳散射
    否则输出天空与太阳散射
    返回平滑曲线、gamma、2倍曝光、暗角和2秒淡入后的颜色

[6] 每帧执行顺序:
    当前A = f更新相机状态A(上一帧A, 键盘, 鼠标)
    当前B = f生成四分之一分辨率粗距离B(当前A)
    Image = f最终图像(当前A, 当前B, 噪声纹理)
```

### 逻辑梳理

1. Common 的 `Map()` 每次固定执行 6 轮分形折叠；返回值用于步进。全局 `orbitTrap` 在单个像素调用链中从40000开始，对所有 `Map()` 查询持续累计最小坐标与半径平方。
2. Buffer A 只有首行 5 个纹素有协议：x0=`cameraPos`，x1=`camRot`，x2=`baseCamRot`，x3=`camVel`，x4=`iTime`。它的 `iChannel0` 是自身上一帧，`iChannel3` 是键盘。
3. x0 和 x1 有显式首帧值；x2、x3 没有显式初始化，只依赖运行环境把反馈纹理初值视作零。x4 被持续写入，但当前源码没有消费者。
4. Buffer B 读取当前帧 A，不读自身历史。它只写左下四分之一面积；Image 用 `xy*0.5` 恰好只访问这个有效区域，所以这里是同帧低分辨率预通行，不是跨帧缓存。
5. 粗 pass 以阈值 `0.1`、最多 80 步和完整距离步长快速接近表面；Image 从 `recDis` 继续以阈值 `0.002`、最多 100 步和 `0.8` 步长细化，再做 4 次二分。
6. 命中后才计算法线、阴影和 AO；天空固定调用 `Noise()` 4 次。默认关闭 `ANTIALIAS`，因此每像素只有一条主射线。
7. Image 的 `iChannel3` musicstream 从未采样；`loadValue*`、`TexCube`、`rot2D`、`m/gTime` 等也没有进入输出。视觉通道实际是当前 A、当前 B 与 `iChannel2` 噪声纹理。

### 关键算法

**1. 六轮折叠同时生成形体和轨道信号。** `Map()` 先做 Mandelbox box fold，再将绝对坐标送入 `DBFoldParallel()`，恢复符号后执行 `t=clamp(1/r²,1,4)` 的 sphere fold，最后乘 `Scale=4` 并加原点齐次项。每次 `Map()` 固定支付 6 轮；`orbitTrap=min(orbitTrap,abs(vec4(p,r²)))` 是全局副作用，不是返回结构体。

**2. 五纹素相机反馈协议。** 本例对应[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。位置按 x/y/z 分三次尝试移动，每次若 `Map(camPos)<0.002` 就只撤销该轴；一次移动最多额外调用 3 次 `Map()`。速度先加入朝向相关的前后/左右加速度，再乘 `0.85` 并限制到 `0.01`；Shift 与 Space 只在应用速度时把位移时间倍率从 1 提到 2 或 3。鼠标 alpha 保存按下状态，x2 保存拖拽基准。没有分辨率变化或显式重置路径。

**3. 同帧四分之一面积粗 march。** Buffer B 把半宽半高区域重新映射到完整 NDC，因此每个粗纹素代表一个 `2x2` 全分辨率像素块。起点用 `hash12(fragCoord)*0.05` 抖动，最多 80 次 `Map()`，以 `abs(de)<0.1` 或 `t>7` 停止。`SphereRadius()` 和 `binarySubdivision()` 存在但调用被注释，粗 pass 实际不使用随距离变化的命中半径。

**4. 以粗距离为起点的保守细化。** 参见[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)和[昂贵场查询的预计算加速层](../公共逻辑/昂贵场查询的预计算加速层.md)。Image 的 `Scene()` 最多 100 次 `Map()`，以 `0.8*de` 推进，命中后固定 4 次二分；粗值若越过真实首表面，细 pass 没有回到相机重新搜索，所以低分辨率误差的边界是穿透或错层。关闭 Buffer B、令 `recDis=0` 可保持同一几何目标，但主 march 步数显著增加，是直接可测的加速对照。

**5. 命中着色的真实调用预算与全局副作用。** 单个命中像素在主 march 之外，`GetNormal()` 6 次 `Map()`、`Shadow()` 5 次、`calcOcc()` 3 次；连同 4 次二分，Image 最坏为 `100+4+6+5+3=118` 次 `Map()`，即 708 轮分形折叠。代码把 `sunLight` 而非法线传给 `calcOcc(pos,sunLight)`；更关键的是这些后续查询都会继续对全局 `orbitTrap` 取最小值，材质读取发生在 AO 之后，因此实际材质轨道值是主march、二分、法线、阴影和AO全部采样点的累计最小值，不是单独保存的主命中轨道。这是源码实现事实。

**6. 当前帧与上一帧只在 A 中相交。** A 自反馈读取上一帧状态；B 在同帧读取当前 A；Image 再读取当前 A 和当前 B。B 没有自反馈，画面也没有随机积分历史。删除 A 的反馈会让相机每帧失去持续位置/速度；删除 B 只损失加速；断开 musicstream 不改变任何像素。

### 难点效果怎样形成

- **可探索的分形空间。** 六轮 box fold、定制三轴折叠、sphere fold 与包围球距离共同产生建筑般的自相似空腔。把 `DBFoldParallel()` 替换为原坐标后，raymarch 管线仍工作，但 Mandalay 式柱廊和拉伸结构会退化成更普通的 Mandelbox 形态。
- **多分辨率加速而非历史降噪。** 四分之一面积粗 pass 给每个 `2x2` 像素块一个起步距离，精细 pass 只负责末段。把 `recDis` 固定为 0 可验证最终结构仍在，但复杂区域的精细步数上升；把粗阈值继续放宽则会增加错层和穿面。
- **层次来自距离场后处理。** 6 查询法线、5 查询软阴影、3 查询 AO、距离雾和四层噪声天空共同把分形读成立体遗迹。删除阴影只会抬亮遮挡面；删除雾会让远处结构与天空失去深度分离。
- **材质带有实现偶然性。** `orbitTrap` 的四色权重把折叠轨迹映成绿褐色层次，但全局最小值还会吸收法线、阴影和AO查询的轨道。若在主命中后立即保存轨道值、随后用局部变量着色，几何不变，表面颜色会更稳定地绑定主射线路径；这是最有价值的修正实验。

## 其他信息

### 可复用技巧

- 复杂 raymarch 可以先在低分辨率 buffer 中估计距离，再在 Image pass 从该距离附近细化。
- 相机状态适合存到固定像素，键鼠输入、速度、碰撞和旋转都能在 shader 内维护。
- Orbit trap 不只可用于分形逃逸图，也可作为 3D 分形表面的材质调色信号。

### 局限

- 本地渲染只验证默认视角，键鼠浏览没有在截图里体现；musicstream 元数据未被源码采样。
- 这条素材在 Windows 下原索引把文件夹写成尾随点号，本批已修正为实际目录名 `_`。

### 原有代码阅读（归档）

四段结构：Common、Buffer A、Buffer B、Image。Common 定义 Mandalay/Mandelbox 变体距离估计。`Map` 先做 Mandelbox box fold，再用 `DBFoldParallel` 对三个轴应用定制折叠，随后进行 sphere fold、scale/shift，并把 `orbitTrap` 写成颜色依据。

Buffer A 是相机状态缓冲。它在第 0 行少量像素里保存 camera position、rotation、base rotation、velocity 和时间。键盘通道读取 WASD/方向键/Shift/Space，速度带衰减和最大速度限制；相机位移前用 `Map(camPos)<0.002` 做碰撞回退。鼠标拖拽更新旋转。

Buffer B 是多分辨率加速的关键。它只在屏幕左下 1/4 区域运行，把当前相机和 ray 对应的粗略距离写到 buffer，`SphereRadius(t)` 随分辨率调整命中半径。Image pass 读取 `iChannel1` 的低分辨率距离 `recDis`，把它作为精细 `Scene` 的起点继续 raymarch，从而减少全分辨率起步距离估计成本。

Image pass 负责最终光照：用 noise texture 生成雾状 sky，`Shadow` 做少步软阴影，`GetNormal` 用距离估计法线，`DoLighting` 混合太阳光、背光、specular 和 ambient。材质颜色由 `orbitTrap` 的 x/y/z/r2 四个分量加权组合，最后做雾化、太阳散射、gamma、vignette 和开场 fade。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、空间重复、镜像、折叠与分形距离估计、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个可交互的 Mandalay 分形浏览器。它把相机状态、低分辨率距离预计算和全分辨率着色拆成多 pass，用粗距离作为起点加速复杂分形 raymarch。

学习要点：
- 这是可交互 3D 分形浏览器，核心不是默认截图，而是相机状态、碰撞、低分辨率距离缓存和最终细化。
- Common 中的 Mandelbox/Mandalay 距离估计和 orbit trap 同时生成形体与材质信号。
- Buffer A 把相机位置、旋转、速度、时间写入固定 texel，并处理键盘移动、鼠标旋转和碰撞回退。
- Buffer B 在低分辨率区域预估当前 ray 的粗距离，Image pass 从 `recDis` 附近继续高分辨率 raymarch。
- Orbit trap 的 x/y/z/r2 分量被用于表面调色，说明分形迭代中间量可以直接变成材质特征。

练习方向：
- 第一阶段写相机状态寄存器。把 position、rotation、base rotation、velocity、time 存到前几个像素并跨帧读取，输出这些 texel 的调试图。先确认交互状态链路可靠。
- 第二阶段加入键鼠移动与碰撞回退。给普通 SDF 或简化分形场景接入 WASD/方向键/Shift/Space 和鼠标旋转，测试相机进入表面时如何回退或修正。
- 第三阶段实现低分辨率距离缓存。Buffer B 在低分辨率区域预估当前 ray 的粗距离，Image pass 从 `recDis` 附近继续 march。统计启用/禁用缓存的步数、错误缓存造成的穿透和画质损失。
- 第四阶段拆分形与材质。单独输出 Mandalay/Mandelbox 距离、orbit trap x/y/z/r2 通道，并把它们映射到颜色、粗糙度、发光或雾强度，理解分形迭代中间量的材质价值。
- 第五阶段录制运动采样。导出默认静态视角和 scripted camera path 两版，覆盖移动、碰撞和缓存稳定性。说明交互浏览器不能只靠静态截图代表完整体验。
- 第六阶段写资源边界。标明 musicstream 未被采样，视觉依赖 keyboard/mouse、状态 buffer、低分辨率距离缓存和噪声 texture；学习重点是 multi-res raymarch 加速与可探索空间。
- 增加状态 texel 映射表。列出 Buffer A 第 0 行每个 texel 存的 position、rotation、base rotation、velocity、time 和有效标记，并显示读写顺序。
- 做交互输入回放。用 scripted key/mouse 序列替代人工操作，记录速度衰减、碰撞回退、旋转更新和相机状态稳定性，让默认截图以外的浏览行为可验证。
- 做 multi-res 缓存误差热图。显示 Buffer B 的 `recDis`、Image 重新 march 的真实命中距离、二者差值、步数节省和错误缓存区域。
- 做 orbit trap 材质实验。分别用 x/y/z/r2 通道控制颜色、雾、specular 或 emission，展示分形中间量如何成为材质系统，而不是只做逃逸计数。
- 前端学习页建议把它作为“shader 内浏览器/状态系统”案例：状态寄存器、低分辨率缓存、分形折叠、orbit trap 材质、最终探索画面分开展示。

### 学习拆解与前端展示补充

- 这篇应作为 shader 内浏览器和 multi-res raymarch 加速案例。前端第一屏要显示 Common、Buffer A、Buffer B、Image 的职责图。
- Buffer A 状态寄存器必须可视化：第 0 行 texel 到 position、rotation、base rotation、velocity、time、有效标记的映射表和当前值。
- Buffer B 缓存要做误差热图：`recDis`、Image 重新 march 的命中距离、差值、节省步数、错误缓存区域和低分辨率采样格。
- 交互行为不能只靠默认截图：前端应提供 scripted key/mouse 回放，展示速度衰减、碰撞回退、旋转更新和缓存稳定性。
- 前端展示建议：做成“Fractal Explorer Multi-res 浏览器实验台”，包含状态 texel、输入回放、低分辨率距离缓存、缓存误差热图、orbit trap 材质通道、最终探索画面和 musicstream 未采样提示。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 音乐流缺口、键鼠交互、多 pass feedback、分形 raymarch 加速结构和默认视角未覆盖完整浏览行为。
- Pass / 状态结构：Common 定义 Mandalay/Mandelbox 变体距离估计，`DBFoldParallel`、sphere fold 和 orbit trap 共同决定形体与材质。Buffer A 在前几个 texel 保存 camera position、rotation、base rotation、velocity 和时间，读取 keyboard/mouse 更新 WASD/方向键/Shift/Space 移动、鼠标旋转和碰撞回退。Buffer B 读取相机状态，在低分辨率区域预估 `Scene` 距离；Image 读取 Buffer A 与 Buffer B 的 `recDis`，从粗距离附近继续精细 raymarch，再做 orbit-trap 材质、软阴影、雾、太阳散射、gamma 和 vignette。
- 资源判断：没有模型资源。Image ch3 声明了外部 musicstream，但源码没有采样 `iChannel3` 作为音频；Buffer A 的 ch3 是 keyboard。真正影响视觉的是噪声 texture、Buffer A 状态和 Buffer B 粗距离缓存。
- 预览边界：默认截图没有验证交互相机、碰撞回退和多分辨率加速在移动中的稳定性；音乐流缺口不应被视为视觉阻塞项。
- 调试建议：加 scripted camera path，导出低分辨率距离缓存可视化和最终 Image 对比；知识库拆“shader 相机状态寄存器”“low-res distance cache 加速 raymarch”“orbit trap 3D 分形材质”三个条目。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：这条应作为可交互 3D 分形浏览器与 multi-res raymarch 加速案例进入教学手册。缩略图里的巨型分形空间、逆光雾化和密集结构层次，比默认截图更能说明它的“可探索空间”价值。
- 技术定位：Common 负责 Mandalay/Mandelbox 距离估计和 orbit trap 材质信号；Buffer A 把相机位置、旋转、速度、时间写入固定 texel，并处理键鼠输入与碰撞回退；Buffer B 输出低分辨率距离缓存；Image 从 `recDis` 附近继续 march 并完成光照、雾化和后期。
- 运行依赖判断：Image ch3 的 musicstream 没有被采样，Buffer A ch3 实际是 keyboard。视觉依赖是噪声 texture、状态 buffer、低分辨率距离缓存和交互输入，没有模型资源。
- 学习拆解建议：把 Buffer A 的状态寄存器可视化出来，再对比启用/禁用 Buffer B `recDis` 的步数与画质；单独输出 `orbitTrap` 的各通道，可帮助理解分形折叠如何同时生成形体和材质。
