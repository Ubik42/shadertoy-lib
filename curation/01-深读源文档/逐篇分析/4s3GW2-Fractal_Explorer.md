# Fractal Explorer

```yaml
id: 4s3GW2
name: Fractal Explorer
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4s3GW2
local_folder: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer
thumbnail: assets/love-top-1000/000141-4s3GW2-Fractal_Explorer/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_interactive_fractal_explorer_preview_gap
```

## 简介

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

## 视觉理解

这不是普通太空/星云 shader，而是一个可漫游的分形洞穴世界。缩略图显示大量球形孔洞、反复嵌套的圆洞结构、金属/岩壁质感和强烈的透光层次，像是在 Apollonian / Kleinian fold 生成的空间里向前观察。画面重点不是天体，而是“由距离场折叠生成的可进入三维结构”。

原始标签包括：3d, fractal, kleinian, apollonian, multipass, fractalexplorer。

原始描述线索：MOUSE click to turn. WASD (or cursor keys) to move. SPACE/SHIFT for speed up. Camera movement is click and drag.

本地当前没有稳定 本地样张，知识库应优先引用缩略图和源码判断。它的学习价值在“交互相机 + feedback 状态 + 分形距离估计 + 材质采样 + 后处理”的组合，而不是单张静态图。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::折叠反演分形距离估计与尺度补偿
函数 f缓冲区A(像素坐标):
    上帧点击值 = f读取上一帧缓冲区A(通道0, 状态像素4_0)
    [1] 点击脉冲 = f鼠标按下且上帧值为零(鼠标, 上帧点击值, 帧号)
    f写状态像素(像素坐标, 状态像素4_0, 点击脉冲)
函数 f缓冲区B(像素坐标):
    上帧状态 = f读取上一帧缓冲区B(通道1, 相机位置, 旋转, 拖动起点, 上帧时间)
    如果 帧号为零: 上帧状态 = f初始相机状态()
    [2] 旋转 = f按当前缓冲区A点击脉冲和鼠标拖动更新(通道0, 上帧状态)
    帧间隔 = 当前时间 - 上帧状态.时间
    相机位置 = f按通道2键盘和旋转移动(上帧状态.位置, 帧间隔 * 0.4)
    f写稀疏状态像素(像素坐标, 相机位置, 旋转, 拖动起点, 当前时间)
函数 f分形距离(世界点):
    迭代点 = f换轴(世界点); 累计尺度 = 1
    重复 12 次:
        折叠点 = 2 * f钳制(迭代点, -单元尺寸, 单元尺寸) - 迭代点
        反演尺度 = f取大值(2 / f点积(折叠点, 折叠点), 0.027)
        迭代点 = 折叠点 * 反演尺度
        累计尺度 *= 反演尺度
    [3] 返回 f裁切环柱距离(迭代点) / f绝对值(累计尺度)
函数 f图像输出(像素坐标):
    相机位置, 旋转 = f读取当前缓冲区B(通道0)
    射线方向 = f构造畸变相机射线(像素坐标, 旋转)
    [4] 捕获栈 = f像素锥距离步进(相机位置, 射线方向, f分形距离, 最多120步, 最多8层, 最远14)
    阴影 = f方向可见度步进(捕获栈.最远层位置, 灯方向, 15步)
    对 捕获栈 从近到远:
        [5] 法线 = f六次中心差分法线(捕获层.位置, 捕获层.像素锥半径)
        材质 = f三向纹理投影(通道1, 捕获层.位置, 法线) * f折叠纹理(通道3, 捕获层.位置)
        颜色 += f光照雾化(材质, 法线, 阴影) * f前向透明度(捕获层)
    输出颜色 = f后处理(颜色 + 剩余透明度 * 雾色)
```

### 逻辑梳理

1. Buffer A 从自身 `iChannel0` 读取上一帧 `(4,0)`，把鼠标按下且旧值为零编码成一个稀疏点击脉冲；其余像素写零。
2. Buffer B 从当前 Buffer A 的 `iChannel0` 读脉冲，从自身上一帧 `iChannel1` 读相机状态，并从 `iChannel2` 读键盘；WASD/方向键移动，Space 或 Shift 把速度加倍，鼠标拖动更新旋转。
3. Image 从当前 Buffer B 的 `iChannel0` 读取相机位置和旋转，构造带 barrel distortion 的射线；Image 声明的键盘 `iChannel2` 未被源码读取。
4. 每次 `Map` 固定做 12 轮盒折叠、球反演和尺度累计，再用裁切环柱的局部距离除以累计尺度，得到可推进的分形距离估计。
5. `Scene` 不是只找一个表面：它用随深度扩大的像素锥半径，最多走 120 步并保存最多 8 个近表面覆盖层，随后按近到远做透明度合成。
6. 每层用距离场中心差分求法线，`iChannel1` 提供三向表面纹理，`iChannel3` 在另一套 5 轮折叠坐标上提供颜色变化；阴影和雾建立洞内纵深。
7. Gamma、对比度、饱和度、亮度和暗角得到缩略图中的多孔金属/岩壁空间。`musicstream` 只出现在 Buffer B 元数据的 `iChannel3`，源码完全未采样；两个外部纹理文件当前也不在本地工作区，视觉证据因此以缩略图为准。

### 关键算法

**1. Buffer A 的点击状态并非永久锁存。** 这属于[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的稀疏状态纹理：首帧强制旧值为 0，当前鼠标按下且旧值为 0 时写 1，否则写 0。由于它每帧覆盖该像素，持续按住鼠标会产生 `1,0,1,0...` 的交替脉冲，而不是注释所称“只记录第一次点击”；这个脉冲供当前帧后续 Buffer B 重置拖动起点。每像素固定读取一次上一帧 A，没有耗散、邻域或模拟方程。

**2. Buffer B 的稀疏相机反馈协议。** 三个 Pass 的有效时序是 Buffer A -> Buffer B -> Image：B 读取当前帧 A 和上一帧自身，Image 再读取当前帧 B。该状态更新复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但状态只占 `(0,0)` 相机 XYZ、`(1,0)` 旋转 XY、`(3,0)` 拖动起点和 `(6,0)` 时间。首帧位置为 `(-13,-1.2,2.5)`、旋转为 `(0.2,0)`；之后以 `dt=iTime-上帧时间` 更新，速度为 `0.4dt`，Space/Shift 任一按下乘 2。每个片元在非首帧最多读 5 次状态纹理，并因短路逻辑最多读 10 次键盘纹理；`musicstream iChannel3`、`mouseStore`、`loadValue4/storeValue4` 未使用。`loadValue1` 从通道1采样却用通道0分辨率作分母，当前同尺寸 Buffer 下才等价。

**3. 12 轮盒折叠、反演与距离补偿。** 复用[折叠反演分形距离估计与尺度补偿](../公共逻辑/折叠反演分形距离估计与尺度补偿.md)。`Map` 先交换 Y/Z，然后固定 12 轮执行 `p=2*clamp(p,-CSize,CSize)-p`，它把盒内坐标保留并把盒外坐标镜回；再算 `r2=dot(p,p)`、`k=max(2/r2,0.027)`、`p*=k`、`scale*=k`。本例的差异是给反演尺度设置 `0.027` 下限，并用 `max(length(p.xy)-4,-length(p.xy)*p.z/4)` 作为圆管式终端形状；世界距离为该值除以 `abs(scale)`。循环没有逃逸、收敛或动态终止，`r2=0` 也没有上界保护。这里没有 orbit trap；`eStack/dStack` 记录的是不同射线深度的覆盖层，不是分形轨道最小值。

**4. 像素锥捕获、循环终止与最坏查询量。** `Scene` 从 `0.05*Hash(fragCoord)` 起步，每轮算 `de=Map(ro+t*rd)`；像素锥半径为 `(0.01*t*400/iResolution.y)^2+0.005`，当 `de<sphereR` 时把 `de-0.001` 和深度压入 8 槽栈，仍执行 `t+=de`。达到 8 层、`t>14` 或 120 轮时停止，所以这是覆盖率采样，不是严格的首命中 sphere tracing。随后 `Shadow` 固定 15 次 `Map`，没有提前退出；源码注释说找“first hit”，但扫描后用于阴影的 `d` 实际是最后赋值的最远捕获层。最多 8 层各用 6 次 `Map` 求法线，因此 Image 每像素最坏 `120+15+48=183` 次 `Map`，即 2196 轮 12 次分形迭代。

**5. 法线、材质、透明合成与资源成本。** `GetNormal` 以 `sphereR*0.5` 做三轴中心差分，共 6 次 `Map`；差分尺度随深度像素锥增大，远处法线更平滑。三向材质复用[无 UV 表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)，每层对通道1采 3 次；`Colour` 另做固定 5 轮折叠/反演后采通道3一次，其内部累加的 `col` 从未进入返回值，是死变量而非 orbit trap。8 层最多再做 40 轮颜色折叠和 32 次材质纹理采样；加上 Image 的 2 次相机状态读取，总纹理读取最多 34 次。透明度按 `(1-alphaAcc)*min((sphereR-de)/sphereR,1)` 从近到远累积，剩余部分填雾色；阴影复用[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)的固定预算变体。

### 难点效果怎样形成

- **交互层：** 两个 Buffer 把鼠标、键盘、相机和时间从渲染中拆开。把 Image 的相机读取替换为常量后，分形几何、材质和多层透明度全部保留，但无法连续漫游，画面变成固定视角展示。
- **几何层：** 盒折叠决定镜像基本域，球反演与累计尺度制造跨尺度孔洞，裁切环柱给出最终局部表面。删除 `scale*=k` 或最终 `/abs(scale)` 后局部迭代图案仍存在，世界步长失真，细孔会漏采样、穿透或产生不稳定层数。
- **覆盖层：** 深度增长的 `SphereRadius` 和 8 槽栈捕获亚像素薄层，透明合成让孔洞边缘既连续又能看见后层。若把 `Scene` 替换成单次首命中，主要大孔轮廓仍在，但远处细孔和层层透视会明显闪烁、断裂，画面更像实心壳。
- **材质层：** 通道1三向纹理、通道3折叠纹理、法线、阴影与后期共同提供岩石/金属可读性。删掉 `TexCube` 与 `Colour` 后多孔几何和雾深仍保留，表面退化为平滑单色；删掉 `PostEffects` 只会降低对比、饱和和暗角，不会改变孔洞拓扑。

## 其他信息

### 可复用技巧

- 把相机位置、旋转和交互状态写进 feedback buffer，可以让 Shadertoy 获得类似第一人称漫游的连续控制。
- 分形距离估计的核心是 `Map` 内部的重复 fold / inversion；视觉上的“洞中洞”和球形孔隙来自空间被反复折叠后的最短距离。
- `Scene` 用较高步数搜索命中，`Shadow` 和 `DoLighting` 再把距离场变成可读的体积深度、遮挡和高光。
- `TexCube` 把外部纹理按三平面/立方体方向混入材质，让抽象分形表面有岩石、金属或腐蚀感。
- Image pass 末端的 `PostEffects` 负责色调、暗角、gamma 和轻微屏幕畸变，应作为“让复杂 raymarch 画面可读”的后处理样本学习。

### 局限

- 本地预览需要正确处理 `musicstream` 通道；若源码未实际采样，应在文档中把它和核心视觉链路区分开。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、音频、鼠标、键盘与交互控制、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Fractal Explorer 是一个交互式分形空间漫游器。它用 Buffer A/B 保存鼠标初始状态、相机位置、旋转和时间，再由 Image pass 对 fold/inversion 分形距离场做 raymarch，叠加阴影、法线、纹理材质和后处理。它适合放入“可探索分形世界 / 交互相机 / 多 pass 状态持久化 / fractal distance estimation”章节，而不是归为普通太空背景。

学习要点：
- 这篇要同时按“分形距离场”和“交互探索器”读：Buffer A/B 保存鼠标、键盘、相机位置和旋转，Image pass 才负责分形渲染。
- `Map` 内部的重复 fold/inversion 把空间压回基本域，形成多层球形孔洞和可进入的分形结构。
- `Scene` 做高步数命中搜索，`GetNormal/Shadow/DoLighting/Albedo` 再把抽象距离场转换成有深度、遮挡和高光的空间。
- `TexCube` 用外部纹理给分形表面提供岩石/金属/腐蚀感，说明材质锚点能显著改善抽象几何的可读性。
- musicstream 不是主视觉必要条件；更关键的是 keyboard/mouse 与 feedback state 是否按 Shadertoy 语义工作。

练习方向：
- 冻结 Buffer B 相机状态，直接在 Image pass 写死 `ro/rd` 或读取固定 texel，先做一个固定视角版本。这样可以把学习焦点放在 `Map/Scene/GetNormal` 的分形几何上，而不是一开始被键鼠状态和反馈 buffer 干扰。
- 输出 `Map` 的距离、inside mask、迭代层级或孔洞强度调试图，观察 fold/inversion 如何把空间反复压回基本域。练习时记录几个参数变化前后的截图，帮助理解多层球形孔洞和可进入空间不是模型资源生成的。
- 分别关闭 `TexCube` 纹理、阴影、AO/遮挡感和 `PostEffects`，每次只恢复一层。目标是确认哪些代码负责材质锚点，哪些负责深度，哪些负责镜头色调和暗角，避免把所有可信度都误归因给分形公式。
- 单独写一个最小第一人称相机 feedback demo：Buffer 保存位置、朝向和时间，Image 只画简单网格或球体。等这个状态系统稳定后，再把它接回分形渲染，理解交互探索器的工程拆分。
- 做“固定视角版”和“交互漫游版”的学习对照：同一套 `Map` 参数下，一个像公式展示，一个像可探索场景。用文档说明反馈状态、键盘鼠标输入和相机速度如何改变 shader 的学习体验。
- 检查外部纹理和 musicstream 的实际视觉必要性，把核心链路拆成几何、材质、交互、后期四个模块。复刻时优先保证分形和相机状态，纹理资源可以换成本地自制材质图，音频只在确认被采样后再纳入视觉任务。
- 增加 feedback-camera state viewer。显示 Buffer A 鼠标锁存、Buffer B 相机位置、旋转、速度、时间、键盘输入和固定 texel 状态。
- 做 fractal-map inspector。展示 `Map` 的 fold/inversion 步骤、距离、inside mask、迭代层级、球形孔洞强度和固定视角切片。
- 建渲染链路分层。分别显示 Scene 命中、normal、shadow、lighting、Albedo、TexCube 材质、PostEffects、barrel distortion 和最终画面。
- 做固定视角/交互漫游对照。提供冻结相机、自动路径、键鼠漫游、状态重置、musicstream 无关性标记和纹理替换实验。
- 前端展示建议：提供 camera-feedback buffer viewer、fold/inversion map debugger、fixed-vs-interactive mode switch、material/postprocess layer toggles、input-state reset tools 和“可漫游分形世界非普通太空背景”提示。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是交互式 fractal explorer。Buffer A 用来锁存首次鼠标点击，Buffer B 负责持久化相机位置、旋转、起始点和时间状态，Image pass 读取 Buffer B 后渲染分形空间。
- 关键实现：Buffer B 通过 `isKeyPressed` 读取键盘输入，W/A/S/D、方向键、Space、Shift 控制相机位移，鼠标拖动控制旋转。Image pass 的 `Map` 通过重复 fold/inversion 形成分形距离估计，`Scene` 做最多 120 步命中搜索，`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects` 负责阴影、材质、立方体纹理采样和最终后处理。
- 资源与运行：metadata 中有 `musicstream`，但人工复查没有看到它成为主视觉路径的必要输入；更关键的运行条件是 keyboard/mouse 交互和多 pass feedback 状态。
- 学习价值：适合作为“可漫游分形世界”的工程模板。后续做固定视角版本时，可以跳过 Buffer B 的键鼠状态，把相机 texel 改成常量；做交互版时则保留这一套状态 buffer。

### 质量审计记录

本条应从“分形形体”和“交互探索器”两个角度同时归档。前端主分类如果只落在 interaction-demo，会丢失它作为分形距离场范例的价值；如果只落在 abstract fractal，又会丢失它的相机状态系统。学习书中建议主线放在“分形距离场与空间折叠”，邻接章节链接到“交互相机与 feedback 状态”。

源码路径清楚：Buffer A 锁存首次鼠标点击，Buffer B 读取 keyboard / mouse 并保存相机运动，Image pass 读取相机状态后执行 `Map`、`Scene`、`GetNormal`、`Shadow`、`DoLighting`、`Albedo`、`TexCube`、`PostEffects`。它不是靠模型资源构图，所有球洞和空间尺度感来自过程式距离场；外部纹理主要用于表面材质，musicstream 对主视觉不是必要条件。

教学拆解应重点解释：fold/inversion 如何把空间坐标反复压回一个基本域，为什么 raymarch 会看到多层球形孔洞，三平面/立方体纹理如何给抽象表面提供材质锚点，以及 feedback camera 为什么能把静态分形公式变成“可学习的场景”。这类 shader 很适合做固定视角改写练习：先冻结 Buffer B 相机，再调整 `Map` 参数观察结构变化。
