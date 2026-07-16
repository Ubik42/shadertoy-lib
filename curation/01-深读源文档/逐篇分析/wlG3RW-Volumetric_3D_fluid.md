# Volumetric 3D fluid

```yaml
id: wlG3RW
name: Volumetric 3D fluid
author: tmst
source_url: https://www.shadertoy.com/view/wlG3RW
local_folder: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid
thumbnail: assets/love-top-1000/000141-wlG3RW-Volumetric_3D_fluid/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_3d_fluid_cubemap
manual_focus: cubemap_voxel_fluid_volume_rendering
```

## 简介

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

## 视觉理解

缩略图显示一个半透明体素盒中的橙紫色烟火/流体体积，底部有亮白热源或注入区域，外侧能隐约看到室内环境背景。视觉主体是 128^3 体素流体的密度/速度/涡量体渲染，不是行星、星云或建筑场景。

原始标签包括：fire, fluid, volumetric, vorticity。

原始描述线索：- Single pass fluid simulation on 128x128x128 voxels (references: see top of "Cube A") - Hit space to clear the density, mouse drag to change viewing position - Not perfect, but I guess it's interesting as is!

当前没有本地样张，视觉判断以缩略图、metadata 和源码为准。后续应补一组默认体渲染截图和 Space 清空后的对比图。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::立方体贴图中的三维体数据分页
引用 公共逻辑::多维状态纹理的线性化与分段寻址
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：四维交互量，xy=像素位置，z 控制自动/交互相机
    键盘纹理：二维采样器；Space 键当前状态位于 texel(32,0).x
    环境立方体贴图：RGB 采样器，世界方向索引

输出
    最终颜色：RGBA，体颜色与 0.2 倍环境颜色合成，alpha 固定为 1

核心数据
    体素地址：三维位置，整数体素空间，范围按每轴 mod 128 环绕
    页1状态：Cube A 当前帧/上一帧的一对 ±X 面；RGB=速度<体素/子步，模长<=10>，A=密度<0.5..3>
    页2状态：Cube A 当前帧/上一帧的一对 ±Y 面；RGB=curl 向量，A=1
    页3内容：Cube A 的 ±Z 面；Pass 对其 discard，且后续不读取，内容由宿主保留规则决定
    体积累计颜色：RGBA，前向 alpha 合成的瞬时 Image 产物

Pass/模块依赖
    Cube A：读取整张 Cube A 上一帧与键盘；同一 Pass 分别写当前页1和页2，当前页之间互不可见
    Image：读取当前帧 Cube A 与外部环境 Cubemap，逐体素合成最终颜色
    Cube A 没有 iFrame 初始化；只有按住 Space 才明确重置页1，页2同帧仍由上一帧页1计算

函数 f把体素地址编码为Cubemap方向(页编号, 体素地址<整数体素空间>) -> 采样方向:
    [1] x切片 = mod(floor(体素地址.x), 128)
    图块 = (mod(x切片,8), mod(floor(x切片/8),8))
    面内纹素 = 128*图块 + mod(floor(体素地址.yz),128) + 0.5
    页1/页2/页3分别选择 X/Y/Z 主轴；x切片0..63写正面，64..127写反面
    返回 f由主轴与面内纹素构造方向(页编号, 面内纹素, x切片)

函数 f更新速度密度页(上一帧CubeA, 体素地址, 键盘, 时间) -> RGBA页1状态:
    如果 Space 按下：返回 (0,0,0,0.5)
    上一速度密度中心与六邻 = f读取页1中心与六邻(上一帧CubeA, 体素地址)
    上一curl中心与六邻 = f读取页2中心与六邻(上一帧CubeA, 体素地址)
    [2] 密度梯度、速度散度、速度Laplacian、curl模长梯度 = f计算六邻差分量(两组邻域)
    新密度 = mix(旧密度, 六邻密度均值, 0.2) - 0.1*(dot(密度梯度,旧速度)+速度散度*旧密度)
    新速度 = f八点三线性读取页1(上一帧CubeA, 体素地址-0.1*旧速度).xyz
    如果 curl模长梯度非零：涡量力 = cross(normalize(curl模长梯度), 上一curl中心)
    否则：涡量力 = (0,0,0)
    新速度 += 0.1*(0.15*速度Laplacian + 涡量力) - 0.3*密度梯度
    [3] 新速度, 新密度 = f注入两个球形速度密度源(体素地址, 时间, 新速度, 新密度)
    新密度 = clamp(新密度, 0.5, 3)
    如果 length(新速度)>10：新速度 = normalize(新速度)*10
    在六个边界分别把对应法向速度分量乘 0，保留切向分量
    返回 (新速度, 新密度)

函数 f更新Curl页(上一帧CubeA, 体素地址) -> RGBA页2状态:
    上一速度中心与六邻 = f读取页1中心与六邻(上一帧CubeA, 体素地址)
    [4] 当前curl = f用中心差分计算速度旋度(上一速度六邻)
    返回 (当前curl, 1)

顶层流程
    对 Cube A 当前输出方向：
        页编号, 体素地址 = f把Cubemap方向还原为体素地址(当前输出方向)
        如果 页编号=1：当前页1 = f更新速度密度页(上一帧CubeA, 体素地址, 键盘, 时间)
        如果 页编号=2：当前页2 = f更新Curl页(上一帧CubeA, 体素地址)
        如果 页编号=3：discard

    相机位置, 观察射线 = f建立环绕或鼠标控制相机(当前像素, 屏幕尺寸, 时间, 鼠标)
    体素盒交区间, 是否命中 = f求射线与立方体区间(相机位置, 观察射线, [-1,1]^3)
    如果 未命中：最终颜色 = (0.2 * f采样环境颜色(观察射线), 1)
    否则：
        [5] 体积累计颜色 = f逐体素合成涡量颜色(当前帧CubeA, 相机位置, 观察射线, 体素盒交区间, 最多800格)
        [6] 最终颜色 = (体积累计颜色.rgb + (1-体积累计颜色.a)*0.2*f采样环境颜色(观察射线), 1)

函数 f逐体素合成涡量颜色(当前CubeA, 射线起点<世界空间>, 射线方向<单位方向>, 总交区间, 最大格数) -> RGBA累计颜色:
    累计颜色 = (0,0,0,0)
    行进参数 = 总交区间入口
    循环 最多800次：
        当前体素 = floor(f把世界位置映射到128立方体素(射线起点+(行进参数+0.001)*射线方向))
        速度密度 = f读取页1(当前CubeA, 当前体素)
        curl = f读取页2(当前CubeA, 当前体素)
        单格RGB = fInferno颜色(clamp(sqrt(length(curl)),0,1))
        单格alpha = pow(sqrt(length(速度密度.xyz)/10),3)
        当前格交区间 = f求射线与当前体素盒区间(射线起点, 射线方向, 当前体素)
        单格RGBA *= clamp((当前格出口-当前格入口)*15,0,1)
        累计颜色 = f前向Alpha合成(累计颜色, 单格RGBA)
        行进参数 = 当前格出口
        如果 行进参数+0.001 > 总交区间出口 或 累计颜色.a>1：停止
    返回 累计颜色
```

### 逻辑梳理

一句话心智模型：把 `128³` 速度、密度和旋度分页塞进一个自反馈 Cubemap，每帧推进一次近似流体，再沿观察射线逐格读取速度与旋度合成火焰体积。

1. **把体数据装入 Cubemap。** 地址函数把 128 个 x 切片铺到每面 `8×8` 个 `128²` 图块，一对相反面恰好容纳一个 `128³` 页；该映射产出页1速度密度和页2 curl 的稳定寻址，所有体素坐标通过 mod 128 环绕。
2. **读取上一帧邻域。** Cube A 更新页1时分别取得上一帧页1、页2的中心与六邻，产出密度梯度、速度散度、速度 Laplacian 和 curl 模长梯度；nearest 采样避免跨图块插值，手写八点插值只用于速度回溯。
3. **推进速度与密度。** 差分量驱动密度平滑/保守项、速度反向平流、粘性、涡量补偿与密度梯度压力近似，产出新页1；它没有独立压力 Poisson 投影，固定时间步也没有误差收敛条件。
4. **注入并约束状态。** 两个球源向新页1增加密度和定向速度，随后密度钳到 `0.5..3`、速度限模 10，并在边界清法向分量；Space 只把页1重置为静止且密度 0.5。源码没有首帧初始化，未主动重置时初值依赖宿主反馈纹理内容。
5. **生成延迟一帧的 curl。** 当前页2只从上一帧页1六邻计算旋度，而当前页1也只能消费上一帧页2，所以 curl 与速度之间有一帧延迟；页3被 discard 且无人读取，其内容没有定义但不进入后续数据流。
6. **逐体素穿行。** Image 先求射线与 `[-1,1]³` 的交区间，再在最多 800 次循环中跳到每个体素出口；每格当前 curl 产生 inferno RGB、速度模长产生 alpha，离开总体素盒时停止。`alpha>1` 在标准前向合成下通常不可达，因此不是可靠早停条件。
7. **合成最终视图。** 逐格颜色以前向 alpha 累积，剩余透射率再乘 0.2 混入外部环境 Cubemap，产出最终 RGBA；密度在当前编译分支参与模拟但不直接着色，鼠标只改变相机，自动模式则随时间环绕。

### 关键算法

**1. 两个 Cubemap 面精确容纳一个 128³ 页。** 复用[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)和[多维状态纹理的线性化与分段寻址](../公共逻辑/多维状态纹理的线性化与分段寻址.md)。每面 `1024²=(8*128)²`，两面纹素数恰为 `2*1024²=128³`；x 决定图块与面奇偶，yz 是图块内坐标，page 决定主轴。正反函数 `vcubeFromLMN/lmnFromVCube` 共享协议。所有 lmn 分量先 mod 128，邻居读取会环绕，离散状态因此必须使用 nearest，不能让硬件跨图块过滤。

**2. 页1是经验单 Pass 3D 流体更新。** 中心和六邻 7 次页1读取给出密度梯度、速度散度和 Laplacian；`getDataInterp(lmn-0.1*v)` 再用 8 次 nearest 手动三线性重建反向平流速度。密度先以 0.2 混向六邻平均，再减 `0.1*(dot(gradDensity,v)+div(v)*density)`；速度加粘性、涡量补偿并减 `0.3*gradDensity`。这不是带独立压力 Poisson 投影的 CFD 解算器，所谓 corrective pressure 直接使用密度梯度。

**3. 两个体源、钳制与分量式边界维持可见状态。** 两个半径 0.4 的平滑源分别位于归一化体坐标 `(0,-0.5,0.5)` 和 `(0,0,-0.5)`，每帧最多加 0.1 密度并沿时间向量注入模长 10 的速度。密度始终钳在 `[0.5,3]`，Space 也清到 0.5 而非 0；速度先限模，再按 x/y/z 边界分别清对应法向分量，切向分量可保留。启用涡量时页1每体素约读页1 15 次、页2 7 次。

**4. curl 页与速度页存在一帧字段延迟。** `doPage2` 从上一帧页1的中心和六邻共 7 次读取，按 `(∂y vz-∂z vy, ∂z vx-∂x vz, ∂x vy-∂y vx)` 写 curl。复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)中“同一 Buffer 新槽彼此不可见”的边界：页1本帧使用旧 curl，页2本帧生成的新 curl 要到下一帧才能参与涡量补偿。没有内部迭代或同步点，每帧各页只推进一次。

**5. 逐体素 DDA 与前向合成有明确停止条件。** `march` 先裁剪 `[-1,1]³`，循环内用当前 lmn 对应的小盒再次求出口 t，并直接跳到下一个体素，不是固定微小步长。每格各读取一次页1和页2，800 预算最坏 1600 次模拟 Cubemap 采样；穿过 128³ 立方体的普通射线实际最多跨约 384 个轴向格。停止条件是总体素盒出口、`color.a>1` 或预算耗尽；标准 alpha 公式通常不会让 alpha 严格大于 1，所以主要由出盒条件结束。

**6. 当前编译分支以涡量着色、速度控透明。** `VORTICITY_CONFINEMENT` 已定义，故 `cbase=colormapInferno(sqrt(|curl|))`，`calpha=(sqrt(|v|/10))³`；密度归一化只被计算但不进入该分支颜色。每格 alpha 还乘 `clamp(pathLength*15,0,1)`，再用 `C.rgb+=(1-C.a)*ci.rgb` 合成。最后环境 Cubemap 仅采样一次并乘 0.2，填充未被体积遮住的部分。

### 难点效果怎样形成

火焰状体积首先来自两个移动方向源和反向平流，粘性让速度扩散，涡量补偿持续放大卷曲；curl 的 inferno 色把涡核染成橙紫，速度立方 alpha 让快速区域形成厚亮体积。逐体素穿越保留 128³ 格点细节，暗室环境 Cubemap 则提供盒外空间参照。缩略图中的亮白底部不是直接显示密度峰，而是高速度/高 curl 区经色表和累积饱和后的结果。

删层验证：关闭 `VORTICITY_CONFINEMENT` 后，模拟仍有源、平流、粘性和密度梯度修正，渲染分支也会改为“速度着色、密度控 alpha”，卷曲火舌与当前橙紫层次都会显著改变；保留模拟而让 Image 只画单个 z 切片，源和涡旋状态仍在，却失去体素沿视线累积出的半透明火柱。删除环境 Cubemap 不影响流体，仅令未覆盖区域变黑并削弱空间参照。

## 其他信息

### 可复用技巧

- 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。
- 把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。
- vorticity confinement 对烟火/火焰体积的视觉活性很关键。
- 体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

### 局限

- 当前缺本地样张，必须补默认状态、清空状态和不同观察角度截图。
- cubemap page 映射和帧反馈耦合很强，移植到普通 renderer 时需要重写数据布局。
- 这是视觉流体实验，不是高精度 Navier-Stokes 工程解算器。

### 教学拆解建议

- 先讲存储：`vcubeFromLMN(page,lmn)` 把 `128^3` 体素切成 8x8 slice atlas，再分布到 cubemap face；`lmnFromVCube()` 是反向映射。理解这一步后，Cube A 才不是“神秘 cubemap”，而是一个 3D 数组。
- 再讲模拟页：page 1 的 `vec4` 存速度 `xyz` 和密度 `w`，page 2 存 curl。`doPage1()` 更新密度、速度、粘性、压力修正、vorticity confinement 和源注入；`doPage2()` 用中心差分从速度场计算 curl。
- 再讲交互：Space 直接清空密度，两个 `addSource()` 在体素盒中持续注入密度和速度，鼠标只改变 Image pass 的观察角度。
- 最后讲渲染：Image pass 用 `boxClip()` 找盒子入口出口，`march()` 逐 voxel 前进，读取 density/speed/curl，用 `colormapInferno()` 和前向 alpha 合成把模拟状态变成橙紫体积。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Volumetric 3D fluid 是一个用 cubemap 保存 128^3 体素场的 3D 流体模拟与体渲染案例。Cube A 在 cubemap page 中更新速度、密度和 curl，Image pass 在体素盒内 raymarch，并用 inferno 调色把涡量/速度可视化成火焰状体积流体。

学习要点：
- 3D 体素状态可以映射到 cubemap feedback，而不是依赖真实 3D texture。
- 把速度/密度和 curl 放在不同 page，能在同一个 cubemap 管线里组织模拟中间量。
- vorticity confinement 对烟火/火焰体积的视觉活性很关键。
- 体渲染调试时可切换显示速度、密度或 curl，而不只看最终颜色。

练习方向：
- 第一阶段复刻体素到 cubemap 映射。实现 `vcubeFromLMN/lmnFromVCube`，用调试颜色显示 page、slice、voxel 坐标、cubemap face 和 atlas 位置，确认 `128^3` 体素不是神秘纹理而是可寻址 3D 数组。
- 第二阶段只做 cubemap feedback 读写回环。Cube A 分开保存速度/密度 page 和 curl page，不做模拟，只写入坐标/测试图案并下一帧读回。先排除 page 错位、slice 反转和反馈顺序错误。
- 第三阶段逐项加入模拟。按源注入、密度平滑、对流、粘性、压力修正的顺序增加 `doPage1` 逻辑，每加一项都切到速度、密度和压力调试视图观察稳定性。
- 第四阶段计算 curl 与涡量补偿。实现 `doPage2` 中心差分 curl，再把 vorticity confinement 加回速度场，比较有无涡量补偿时烟火体积的卷曲、扩散和能量保持。
- 第五阶段构建体渲染。Image pass 用 `boxClip` 找体素盒入口出口，逐 voxel march，分别渲染 density、speed、curl 三种体积视图，再接 inferno 色表和前向 alpha 累积。
- 第六阶段记录交互与边界。测试 Space 清空、源注入位置、鼠标旋转和不同步长；文档中把它定位为“3D 体素状态塞进 cubemap feedback”的工程案例，不按星云或普通火焰贴图理解。
- 增加 cubemap voxel atlas inspector。显示 page、face、slice、lmn、uv 和回读值，帮助读者确认 `128^3` 体素如何塞进 cubemap feedback。
- 做模拟项剥离。source 注入、advection、viscosity、pressure correction、vorticity confinement、curl page 六版分别输出 density、velocity 和 curl。
- 建体渲染调试面板。boxClip 入口出口、march 步数、density、speed、curl、inferno colormap、alpha 累积逐项显示。
- 做交互状态对照。默认注入、Space 清空、鼠标旋转、不同步长和不同 colormap 的截图队列，补足当前缺本地样张的问题。
- 前端展示建议：提供 voxel-atlas viewer、simulation-term toggles、volume-raymarch inspector、clear/rotate replay、cubemap capability badge 和“视觉流体非工程 CFD”提示。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是用 cubemap 存 128x128x128 体素的 3D 流体模拟与体渲染。Cube A 是模拟 pass，Image pass 是体素 raymarch 渲染。
- 关键实现：Common 里 `vcubeFromLMN` / `lmnFromVCube` 把 128 个切片映射到 1024x1024 cubemap face，并把数据组织成多个 page。Cube A 的 page 1 存速度和密度，page 2 存 curl；`doPage1` 做密度平滑、对流、粘性、压力修正、vorticity confinement 和源注入，`doPage2` 用中心差分计算 curl。
- 渲染与交互：Image pass 用 `boxClip` 找体素盒入口，`march` 最多 800 步逐 voxel 前进，按速度/密度或 curl 选择 inferno colormap 并做前向 alpha 累积。Space 键清空密度，鼠标拖动改变观察角度。
- 学习价值：适合作为“把 3D 体素场塞进 cubemap feedback”的工程案例。后续研究 3D fluid、vorticity confinement、体素页映射、体渲染步进和交互相机时优先索引。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是体素盒中的橙紫色烟火/流体体积，不是行星或星云；早期自动摘要里的 space/planet 归类不应继续参与摘要。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或“体积火焰/流体”，学习主章节“流体、粒子、反应扩散与元胞自动机”正确。
- 源码证据：`vcubeFromLMN` / `lmnFromVCube` 映射 128^3 体素数据；`doPage1` 更新速度、密度、粘性、压力和 vorticity confinement；`doPage2` 计算 curl；Image 用 `boxClip` 和 `march` 做体素盒 raymarch，并用 `colormapInferno` 可视化速度/涡量。
- 运行能力：依赖 cubemap feedback、keyboard 和交互相机；当前缺本地样张，应补体素盒默认帧、Space 清空帧和旋转视角样张。
- 教学定位：放在“3D 体素状态如何塞进 2D/cubemap 资源”小节。它的重点是数据布局和反馈更新，不是星云、行星或普通屏幕空间火焰。
