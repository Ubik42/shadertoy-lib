# Fractal Explorer DOF

```yaml
id: MdyGRW
name: Fractal Explorer DOF
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/MdyGRW
local_folder: assets/love-top-1000/000179-MdyGRW-Fractal_Explorer_DOF
render_sample: artifacts/render-samples/MdyGRW-Fractal_Explorer_DOF.png
deep_status: reviewed_visual_and_code
```

## 简介

一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到可飞行探索的有机分形场景。

## 视觉理解

截图是一个复杂的有机分形洞穴/外星地形，画面中心清晰、远近有明显景深模糊。材质有紫、棕、蓝绿混合的纹理，边缘有 barrel distortion、fog 和高对比后期，整体像可飞行浏览的 Mandelbox/box-folding fractal explorer。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定纹素结构化反馈状态表
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::CoC载荷驱动的屏幕空间景深
函数 f分形距离(世界点):
    点 = 世界点.xzy; 累计尺度=1.1
    [1] 循环8次: 点=2*clamp(点,-(1,1.7,1),(1,1.7,1))-点; k=max(2/dot(点,点),0.5); 点*=k; 累计尺度*=k
    返回 max(length(点.xy)-1, length(点.xy)*点.z/8) / abs(累计尺度)
函数 f更新相机状态(状态纹素, 上一帧A, 键盘, 鼠标):
    [2] 仅第0行x=0..4写入位置、旋转、鼠标基准、速度、上一时间
    x0: 用上一速度乘帧时间和Shift/Space倍率，逐轴尝试移动; 每轴若分形距离<0.002则回退
    x1/x2: 鼠标按下时相对基准更新旋转，按下沿写基准
    x3: 由WASD/方向键沿旋转后的前向与右向加速度，乘0.85并限速0.02
    x4: 写当前时间; 第0帧写固定初始位置与旋转
函数 f渲染颜色深度(像素坐标, 当前A, 纹理1, 纹理3):
    由A的位置/旋转生成带桶形畸变与轻微roll的射线
    [3] t=0.05*hash(像素); 最多180步: de=f分形距离(位置+t*方向); 若t>24或abs(de)<f像素球半径(t)停止; t+=0.8*de
    若 t<24:
        [4] 用6次距离查询求中心差分法线; 用12步无提前停止阴影查询
        对纹理1做三向投影3次采样; 运行5轮折叠后采样纹理3一次得到分形颜色
        合成日光、镜面、环境与距离雾
    否则输出雾色与太阳
    输出B=(后期颜色, t)
函数 f景深输出(像素坐标, 当前B):
    [5] 中心深度=采样B.alpha; 初始离焦半径=(abs(中心深度-1)*0.1)^2
    中心颜色=再次采样B.rgb; 角向量=(0,离焦半径+1e-10); 径向变量=1
    [6] 循环40次: 径向变量+=1/径向变量; 角向量乘黄金角旋转; 采样B(uv+像素尺度*(径向变量-1)*角向量)
    若邻居深度>=中心深度-2则累计邻居色，否则累计中心色
    输出40样本平均色
```

### 逻辑梳理

1. Buffer A 的通道0自反馈、通道3读键盘；它只定义第一行前5个纹素，其余像素写零。B 读取当前 A，并从通道1/3各读一张外部重复纹理；Image 只读当前 B。
2. Common 的 `Map` 同时服务 A 的逐轴相机碰撞、B 的主追踪、法线和阴影，是位置控制与视觉几何共享的世界接口。
3. A 的五个状态槽并行读取上一帧：位置槽看到上一速度和上一时间，速度槽看到上一旋转；当前帧槽间更新互不可见，因此控制链存在固定一帧的数据延迟。
4. B 最多180步欠推进分形距离，命中阈值随距离和分辨率增大；命中后才追加法线、固定12步阴影、三向纹理和程序折叠颜色。
5. B 把追踪参数 `dis` 原样写入 alpha：命中是小于24的距离，未命中通常是达到/超过24的值；Image 将它直接解释成无符号 CoC 载荷。
6. Image 的40点黄金角 gather 会拒绝比中心近超过2单位的邻居，但接收同深度和更远表面；最终每像素实际读取B共42次。

### 关键算法

**1. 八轮盒折叠与反比尺度形成距离估计。** 每轮先按 `CSize=(1,1.7,1)` 盒折叠，再用 `k=max(2/r²,0.5)` 缩放并累计 `scale`；终端是径向圆柱 `l-1` 与斜截项 `l*p.z/8` 的交，除累计尺度还原世界量级。循环固定8次，无逃逸；`r²=0` 没有显式除零保护，且终端/折叠使其只能作为近似距离。

**2. 五纹素相机表复用固定状态Schema。** 对应[固定纹素结构化反馈状态表](../公共逻辑/固定纹素结构化反馈状态表.md)：`(0,0)`位置、`(1,0)`当前旋转、`(2,0)`鼠标基准、`(3,0)`速度、`(4,0)`上一时间。位置更新把 `dt=(iTime-oldTime)*30` 乘进旧速度，并逐轴调用一次 `Map`，最多3次；按Shift或Space会把位移倍率从1提高到2或3。速度每帧乘0.85而非按秒衰减，帧率变化会改变手感。

**3. 主追踪有三个停止来源。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)：起步 `0.05*Hash(fragCoord)` 抑制条纹，最多180次；`t>24` 判远景，`abs(de)<SphereRadius(t)` 判命中，预算耗尽则返回当前t。步长是 `0.8*de`，阈值 `SphereRadius=t*0.001*(500/resY)+0.001` 随距离变宽。若预算耗尽时 `t<24`，源码仍把它当命中，没有最终收敛标记。

**4. 命中后的真实距离查询最多18次。** `GetNormal` 是x/y/z各正负一次，共6次 `Map`；`Shadow` 固定循环12次，没有 `t` 上限或命中提前退出，每轮 `t+=h+0.02`。因此命中像素最多 `180+6+12=198` 次 `Map`，每次8轮盒折叠，即最多1584轮；材质另有 `Colour` 的5轮折叠、通道1三次三向采样和通道3一次采样。

**5. alpha 是距离载荷，不是预计算的物理CoC。** 复用[CoC 载荷驱动的屏幕空间景深](../公共逻辑/CoC载荷驱动的屏幕空间景深.md)，本例 Image 计算 `radius=(0.1*abs(zed-1))²`，焦平面硬编码为距离1，前后景符号被绝对值丢掉，背景距离也会产生很大半径。`rad+=1e-10` 只保证焦点处初始角向量非零，随后局部 `rad=1` 让螺旋半径递推与CoC分离。

**6. 40点核的深度拒绝是不对称的。** 每轮先令 `rad+=1/rad`，再把角向量旋转2.399弧度，偏移为 `pixel*(rad-1)*angle`；角向量长度携带初始CoC。条件 `col.w >= zed-2` 接收更远或只近少量的样本，拒绝明显更近的前景并用中心色替代，而不是调整权重。外层先采一次深度，`dof` 内再采中心色一次及40邻居，因此固定42次B采样，权重和始终40，无零权重问题。

### 难点效果怎样形成

可飞行分形洞穴由四层连接：8轮折叠距离既约束相机又提供几何，状态纹素把键鼠变成惯性飞行，欠推进主追踪与分辨率相关阈值稳定细节，三向纹理/程序颜色/雾完成材质。最后距离 alpha 驱动黄金角散焦，让焦平面附近清楚、远近区域形成旋转均匀的软斑。

删层验证：Image 直接输出 `texture(iChannel0,uv).rgb` 后，分形几何、飞行、碰撞、光照、阴影与材质全部保留，只消失随距离1焦平面变化的景深；删除邻居深度条件后仍有40点模糊，但前景颜色会更容易泄漏到远背景。把 `Map` 的8轮降到2轮则相机碰撞和渲染同时失去细密重复结构，说明它不是纯后期纹理造成的复杂度。

## 其他信息

### 可复用技巧

- 相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。
- 主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。
- DOF 采样用 golden-angle spiral，可在固定样本数下减少方向性条纹。
- 复杂分形 explorer 文档应拆成 Map、camera buffer、main render、post pass 四层。

### 局限

- Buffer A 依赖 keyboard 输入，本地静态截图只能覆盖默认相机状态。
- 分形距离估计不是严格几何，碰撞和法线都只是视觉近似。
- 40 次 DOF 邻域采样加最多198次距离查询成本较高，低端环境容易掉帧。

### 原有代码阅读

四部分：Common 定义分形距离函数 `Map`；Buffer A 保存相机状态；Buffer B 渲染带深度的主画面；Image 根据深度做 DOF。

`Map` 对点做 8 次 box-fold/clamp 迭代，累计 scale 后返回一个管状/有机结构距离。Buffer A 用第 0 行几个 texel 存相机位置、旋转、鼠标基准、速度和上一帧时间；WASD/方向键移动，鼠标拖拽旋转，Shift/Space 加速，并用 `Map(camPos)` 防止穿进分形。Buffer B 读取相机状态，做 barrel distortion 后 sphere trace；`Scene` 最多 180 步，命中后用 `GetNormal`、`Shadow`、`Colour`/`TexCube`、`DoLighting`、fog 和 `PostEffects` 渲染，并把命中距离写进 alpha。Image pass 读取 alpha 作为 `zed`，用 golden-angle 旋转采样 40 次，根据深度差决定取邻域颜色还是 central color，形成景深。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：参考样本。

学习说明：

一个交互式分形浏览器。它把相机控制和碰撞放在反馈 Buffer A，把 box-folding fractal raymarch、材质、阴影和深度写到 Buffer B，最后用深度 alpha 做 40 sample DOF 后处理，得到可飞行探索的有机分形场景。

学习要点：
- `Map` 是整个分形世界接口：相机碰撞、sphere tracing、法线、阴影和材质都围绕同一个 box-fold 距离函数工作。
- Buffer A 把相机位置、旋转、鼠标基准、速度和时间写进第一行 texel，使 Shadertoy 能做连续 WASD 飞行。
- 相机碰撞不是物理系统，而是用 `Map(camPos)` 防止相机穿进分形表面，适合 distance-field explorer。
- Buffer B 主渲染把命中距离写入 alpha，Image pass 用这个深度做 DOF，不需要后处理重新 raymarch。
- 40 次 golden-angle spiral 景深采样配合深度比较，可以减少方向性条纹和前后景粗暴混合。

练习方向：
- 先只可视化 Common 的 `Map` 距离，用颜色显示 box-fold 分形空间。把迭代次数、fold/clamp 范围和 scale 单独调试，确认世界接口稳定后再做相机、材质和 DOF。
- 建一个最小相机状态 buffer，保存位置、旋转、速度和上一帧时间，并用 WASD/鼠标持续更新。练习时先把这些 texel 画成小条或数字色块，确认反馈 buffer 没有丢帧或初始化错误。
- 用 `Map(camPos)` 做简单碰撞：距离太小时沿法线、反方向或速度反向推开相机。这个碰撞只是 distance-field explorer 的防穿模保护，不是完整物理角色控制，要记录卡墙和穿透边界。
- 在 Buffer B 主渲染 alpha 写入命中距离，再让 Image pass 只显示深度灰度。先验证深度范围、远近关系和背景值，再把它交给景深采样。
- 实现 16/40 sample golden-angle DOF，对比样本数、深度比较和焦距对画面的影响。没有深度比较时前景/背景容易糊在一起；样本数太低会出现旋转花纹和颗粒。
- 最后把这套结构整理成四层模板：`Map` 世界接口、Buffer A 相机状态、Buffer B 主渲染颜色+深度、Image 后处理。以后交互探索类 shader 可以按这个骨架迁移。
- 做相机状态故障测试：初始 texel 未写入、时间 delta 异常、鼠标拖动中断、速度过大、碰撞距离过小五种情况分别记录表现。交互分形浏览器的稳定性取决于状态 buffer 初始化和更新。
- 输出 Map 相关调试：距离值、迭代逃逸/折叠次数、法线、材质色和 fog 深度分别可视化。复杂分形场景需要先把世界接口拆开，后期 DOF 才有意义。
- 做前端预览路线：默认静态截图、WASD 飞行 5 秒、鼠标旋转、关闭 DOF、只看深度五种模式。这个条目是交互探索器，单帧无法展示完整价值。

### 学习拆解与前端展示补充

- 这篇应作为“交互分形浏览器 + 深度后期”案例。前端第一屏要显示 Common、Buffer A、Buffer B、Image 四层结构，而不是只展示最终截图。
- Buffer A 状态要可读：position、rotation、mouse base、velocity、time、初始化状态和 delta time 都应有 texel 映射表。
- Buffer B 要拆世界接口：`Map` 距离、迭代/折叠调试、命中距离 alpha、法线、shadow、fog、材质色分别显示。
- DOF 后期要做样本对照：深度灰度、焦距、16/40 sample golden-angle、深度比较开关、前景/背景混合失败例。
- 前端展示建议：做成“Fractal Explorer DOF 状态管线页”，包含状态 texel、输入回放、碰撞故障测试、主渲染深度、DOF 采样花盘、关闭 DOF 对照和 CC BY-NC-SA 提示。

### 既有其他信息

### 可复用技巧

- 相机状态 texel 化后，Shadertoy 也能做连续 WASD 飞行和碰撞。
- 主渲染 pass 把线性/伪线性深度写 alpha，后续 DOF 就不需要重新 march。
- DOF 采样用 golden-angle spiral，可在固定样本数下减少方向性条纹。
- 复杂分形 explorer 文档应拆成 Map、camera buffer、main render、post pass 四层。

### 局限

- Buffer A 依赖 keyboard 输入，本地静态截图只能覆盖默认相机状态。
- 分形距离估计不是严格几何，碰撞和法线都只是视觉近似。
- 40 次 DOF 采样加 180 步 raymarch 成本较高，低端环境容易掉帧。

### 二次复查记录

这篇可以作为“可探索分形世界”的标准拆解样本。Common 里的 `Map` 不是单纯给画面上色的噪声函数，而是整个世界的统一接口：相机碰撞、sphere tracing、法线、阴影和材质都围绕它展开。它通过多轮 clamp/box-fold 与缩放累计形成复杂的有机管状空间，所以读代码时应先理解 `Map` 如何把一个普通 3D 点折叠进重复的分形结构，再看光照和后期。

Buffer A 是它区别于静态分形图的关键。相机位置、当前旋转、鼠标基准旋转、速度和时间都被存在第一行 texel 里，WASD/方向键/鼠标拖拽会持续改写这些状态；同时 `Map(camPos)` 被用来阻止相机穿进分形表面。也就是说，这里不是“相机绕物体转”，而是把分形距离场当作可飞行空间，做了一个简化的一人称浏览控制器。

景深实现也很适合教学：Buffer B 做主 raymarch 并把命中距离写入 alpha，Image pass 再读取这个深度，用 40 次 golden-angle 螺旋采样制造 DOF。采样时还会比较邻域深度和中心深度，避免前景/背景被粗暴糊在一起。它展示了一个清楚的高级后期管线：主 pass 产出颜色和深度，后期 pass 只消费深度，不重新求交。手册中应把它归入“分形距离场 + 交互相机 + 深度后期”的组合案例。

### 质量审计记录

审计结论：这篇应归入 interactive fractal explorer / feedback camera controller / depth-of-field postprocess。它不是单张静态分形图，而是把距离场、第一人称相机、碰撞和 DOF 串成了完整 shader app。

教学手册中建议按四层展开：Common 的 `Map` 是统一世界接口；Buffer A 把相机位置、旋转、鼠标基准、速度和时间存在第一行 texel；Buffer B 用该状态做 180 步以内的分形 raymarch，并把距离写入 alpha；Image 用 40 次 golden-angle spiral 根据 alpha 做景深。这个结构非常适合讲“多 pass shader 如何把模拟状态、主渲染和后处理解耦”。

质量边界：源码标注 CC BY-NC-SA 3.0；依赖 keyboard、self-buffer、两张纹理以及鼠标交互。Image 注释里提到 missing sound track，但 `shader.json` 没有音频输入，不能按音频 shader 归类。本地静态预览只能代表默认相机状态，学习时需要强调它的核心价值在交互状态和深度管线。
