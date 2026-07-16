# Refractive Index

```yaml
id: fljGWV
name: Refractive Index
author: NuSan
source_url: https://www.shadertoy.com/view/fljGWV
local_folder: assets/love-top-1000/000142-fljGWV-Refractive_Index
thumbnail: assets/love-top-1000/000142-fljGWV-Refractive_Index/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_feedback_refraction
```

## 简介

Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。

## 视觉理解

Refractive Index 是一个折射/色散 laser shader。缩略图中有一个旋转的透明 SDF 物体，内部穿过一条强光激光，画面呈现 RGB 分离、颗粒噪声和反馈拖尾，像玻璃晶体中被折射的彩色光束。

原始标签包括：translucency, laser, live, chromab。

原始描述线索：现场 live coding 后整理，代码里也保留了 livecode.demozoo release party 和 Twitch 来源说明。

画面完全程序生成，不依赖外部媒体；Buffer A 自读上一帧做降噪和残影，Image 只负责 tone/gamma 后处理。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场步进中的发光邻近度累积
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    Buffer A 上一帧：采样器/状态，RGB=上一帧反馈颜色，A=1；Buffer A 当前帧读取并写回

输出
    Image 最终颜色：RGBA，当前帧 Buffer A 经阈值拉伸和 gamma 后，alpha=1

核心数据
    Pass 时序：Buffer A 读取上一帧自身并写当前帧；Image 随后读取当前帧 Buffer A
    场景编号：标识，0=旋转盒减球，1=三轮折叠球/盒；每 10 秒切换
    随机折射扰动：标量，每像素、随时间变化，范围约 -0.5..0.5
    光路点数组：瞬时 Pass 产物，每个像素独立生成，最多形成 9 条胶囊线段
    激光方向、相机方向：单位方向，世界空间；界面事件后折射或反射
    内外符号：状态，分别属于激光追踪和相机追踪，界面事件后翻转
    大气亮度：非归一化标量，沿相机步进累加光束邻近贡献
    反馈颜色：线性 RGB，当前颜色占 0.3、上一帧占 0.7，无重投影

Pass/模块依赖
    Buffer A 当前帧 <- 上一帧 Buffer A + 当前像素临时激光/相机追踪
    Image 当前帧 <- 当前帧 Buffer A
    无外部媒体；源码没有首帧初始化、历史有效性检查或场景切换重置

顶层流程
    Buffer A:
        屏幕坐标 = f把像素转换为纵横比校正坐标(当前像素, 屏幕尺寸)
        场景编号 = floor(时间 / 10) mod 2
        随机折射扰动 = f生成每像素时变折射扰动(屏幕坐标, 时间)
        RGB色彩权重 = f把单个折射扰动映射为颜色权重(随机折射扰动)

        [1] 光路点数组 = f追踪折射几何中的像素局部激光路径(场景编号, 随机折射扰动, 时间, 最多60步, 最多8个记录碰撞)
        光束段数 = 相邻光路点形成的胶囊数量，范围=1..9
        [2] 大气亮度, 最终相机方向 = f沿复合场追踪相机并累加光束邻近亮度(屏幕坐标, 光路点数组, 光束段数, 场景编号, 最多90步)
        [3] 相机界面事件使用折射几何法线更新方向与内外符号；胶囊命中也错误复用此法线和状态机
        当前颜色 = RGB色彩权重 * 大气亮度
        [4] 反馈颜色 = 0.3 * 当前颜色 + 0.7 * 采样(Buffer A 上一帧, 当前像素 / 屏幕尺寸)
        写 Buffer A 当前帧 = (反馈颜色, 1)

    Image:
        反馈颜色 = 采样(Buffer A 当前帧, 当前像素 / 屏幕尺寸)
        [5] 最终颜色 = pow(smoothstep(0.01, 0.9, 反馈颜色), 0.4545)
        输出 (最终颜色, 1)

关键子过程
函数 f追踪折射几何中的像素局部激光路径(
    场景编号: 标识<0或1>,
    折射扰动: 标量<约-0.5..0.5>,
    时间: 标量<秒>,
    最多步数: 标量<60>,
    最多记录碰撞: 标量<8>
) -> 光路点数组<世界空间三维位置>:
    激光位置 = (10, 0, 0)；激光方向 = normalize((-1, 0.1 * sin(时间), 0))
    点数组 = [激光位置]；激光内外符号 = 1
    最多循环 60 次:
        步长 = abs(f查询当前折射几何近似距离(激光位置, 场景编号, 时间))
        如果 步长 < 0.001:
            追加碰撞点；如果点计数达到 9则结束循环
            法线 = f用三个偏移场样本估计折射几何法线(激光位置, 激光内外符号)
            候选方向 = refract(激光方向, 法线, 1 - 激光内外符号 * (0.3 + 0.1 * 折射扰动))
            如果 dot(候选方向, 候选方向) < 0.5: 候选方向 = reflect(激光方向, 法线)
            激光方向 = 候选方向；激光内外符号 = -激光内外符号；步长 = 0.1
        如果 步长 > 100: 结束循环
        激光位置 += 激光方向 * 步长
    追加 激光位置 + 1000 * 激光方向 作为远端点
    返回点数组
```

### 逻辑梳理

一句话心智模型：Buffer A 每个像素先独立追出一条折射激光并把它胶囊化，再让相机沿这些线段累计辉光，最后用上一帧反馈降噪，Image 只负责显示变换。

1. **明确两 Pass 反馈时序。** Buffer A 当前帧读取 `iChannel0` 的上一帧自身并写回，Image 随后读取当前帧 Buffer A；没有外部媒体。这个时序产出可持续反馈的 RGB 状态，但源码没有首帧初始化、重置、运动重投影或历史有效性检查，场景变化时会保留残影。
2. **选择并完整计算折射场。** 已有时间后，`scene` 每 10 秒在旋转盒减球与三轮折叠球/盒 KIFS 间切换，产出当前折射几何的近似距离。源码在选择前计算两支，因此场景 0 仍支付 KIFS 成本；这份场查询器随后同时服务激光和相机追踪。
3. **逐像素追踪临时激光路径。** 已有场景和每像素折射扰动后，本步从 `(10,0,0)` 向负 x 发射激光，最多按 `abs(map)` 推进 60 次；命中时记录点、用三个偏移样本估法线，并在折射候选过短时回退反射。它产出的点数组只属于当前像素本次 Buffer A 调用，不是全屏共享的光路几何。
4. **把碰撞点连接成光束。** 已有点数组后，碰撞计数达到 9 会立即停，再追加一个远端点，产出最多 9 条半径 `0.01` 的胶囊线段。第 8 个碰撞只记录而不更新方向，所以正常完成折射/反射更新的碰撞最多 7 个；数量上限会直接截断复杂光路。
5. **沿相机射线累加光束邻近亮度。** 已有折射场与胶囊段后，相机从 `(0,0,-10)` 最多推进 90 次，每次查询两类几何的最近距离，并把到每段光束的启发式贡献加到 `atm`。这一步产出发光空气亮度；贡献不乘步长、没有吸收或归一化，因此依赖步数、抖动和光束段数，不是物理体积散射。
6. **保留复合命中的法线缺陷。** 已有复合场距离后，任何近零结果都会触发折射/反射和内外状态翻转，但法线始终从折射几何 `map` 估计。于是相机直接命中胶囊光束时也会被误当作介质边界；这是当前实现真实存在的状态语义错误，而不是可省略的教学细节。
7. **反馈稳定并显示结果。** 已有 `RGB权重*atm` 当前色后，Buffer A 按当前 30%、上一帧 70% 混合并写回，Image 再执行 `smoothstep(0.01,0.9)` 与 `0.4545` 幂。最终得到彩色颗粒、折射激光和历史拖尾；单个随机 IOR 只给同一路径染色，三个 RGB 通道并未分别追踪，所以不是真正波长色散。

### 关键算法

**1. 先追光路再胶囊化。** 这条路径沿用公共 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的距离控制骨架，但不产出普通几何缓冲。激光段使用 `abs(map(p2))` 作为步长，最多 60 轮，在 `d<0.001`、第 8 个碰撞令 `pid>=9`，或 `d>100` 时停止。每个可继续的碰撞额外调用 3 次 `map` 估计法线，折射率比为 `1-side*(0.3+0.1*ior)`：进入约为 `0.65..0.75`，离开约为 `1.25..1.35`；`refract` 长度平方小于 `0.5` 就回退 `reflect`。相邻点由 `caps` 变成半径 `0.01` 的线段 SDF，使计算路径成为相机可见几何。

**2. 几何步进同时累加光束邻近亮度。** 对应公共 [距离场步进中的发光邻近度累积](../公共逻辑/距离场步进中的发光邻近度累积.md) 的 `f发光邻近度追踪`，`map2` 每次先调用一次 `map`，再遍历当前 1 到 9 条胶囊，返回 `min(abs(几何距离),胶囊距离)`，同时执行 `atm += 0.013/(0.05+abs(d3))*smoothstep(4,0.3,d3)`。该亮度没有乘实际步长、没有透射率，也不归一化，因而依赖 90 步采样密度和段数；它是启发式近场辉光，不是物理体积散射或后期 Bloom。

**3. 单一法线状态机的边界。** 相机循环对 `map2` 的任意近零结果都进入边界分支，但法线用中心距离 `d` 减 3 个 `map` 偏移样本构造，只描述折射物体，不描述胶囊。于是直接碰到激光胶囊时也会错误翻转 `side2` 并折射相机射线。控制流上，相机阶段最多 90 次 `map2`、90 次基础 `map`、命中时最多另加 270 次 `map`；激光阶段独立最多 81 次 `map`，所以宽松的总上界是 441 次 `map`。9 段时胶囊查询可达 `90*9=810` 次，但这要求第 8 个碰撞提前结束激光循环，此时激光阶段不会同时达到 81 次 `map`。

**4. 无重投影的指数历史混合。** 对应公共 [反馈状态生命周期](../公共逻辑/反馈状态生命周期.md) 的上一帧读取，但这里没有初始化、重置、运动向量或历史有效性检查：`col=mix(current,prev,0.7)` 等于当前帧 30% 加上一帧 70%。它能平滑逐像素随机 IOR 和步进抖动，却会在相机、几何和每 10 秒场景切换时产生残影。Buffer A 每像素采上一帧一次，Image 再采当前 Buffer A 一次，完整显示链共 2 次纹理读取。

**5. 颜色扰动不是真正 RGB 色散。** 同一个标量 `ior` 同时控制两阶段的单条折射路径，`diff=1.3-vec3(1+id,0.45+abs(id),1-id)` 只把该像素亮度染成不同 RGB 权重；三个颜色通道没有使用三个 IOR 分别追踪。因此 Image 的 `smoothstep(0.01,0.9)` 和 gamma 会强化彩色颗粒观感，但算法不是波长相关色散。

### 难点效果怎样形成

激光晶体观感由四层接线形成。折射几何先约束并弯折一条像素局部光路；碰撞点数组把路径离散成最多 9 段胶囊；相机步进对这些胶囊的邻近度沿程累加，使细线周围出现空气亮度；随机折射扰动、RGB 权重和 70% 历史反馈再把结果变成彩色颗粒与拖尾。Image 的阈值和 gamma 只增强显示对比，不创建光路。

可验证删层：删除 `map2` 内胶囊循环后，旋转折射几何、相机的折射/反射转向、反馈残影和 Image 后处理仍会执行，但 `d2` 保持远值、`atm` 不再增加，最终 `diff*atm` 变黑，激光线及其辉光一起消失；若只删除 `mix(col,prev,0.7)`，光束路径和 RGB 颗粒仍在，却会明显更噪、更闪且没有拖尾。把随机 `ior` 固定后，几何光路与胶囊仍保留，逐像素彩色颗粒和时间降噪需求显著减弱。

实现边界还包括：`map` 的未选几何分支仍执行；`pb` 是死变量；光路上限实际不是“10 次反弹”，而是最多 8 个记录碰撞、7 次完成的方向更新；`smoothstep(4,0.3,d3)` 使用反序边缘，按 GLSL 规范结果未定义；反馈无首帧清理。它适合讲“两阶段光路几何化”，不适合作为物理色散或稳健多介质追踪器。

## 其他信息

### 可复用技巧

- 把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。
- 每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromatic aberration / dispersion 方法。
- `refract` 失败时 fallback 到 `reflect`，能避免全反射导致路径中断。
- 对 noisy raymarch 结果与上一帧混合，是 live coding 场景中很实用的稳定办法。
- 将重计算留在 Buffer A，Image pass 只做 tone/gamma，结构简单清晰。

### 局限

- IOR 按像素随机，不是物理准确的材料色散；视觉上有效但不是严格光学模型。
- 激光最多记录 10 个点，复杂几何内的多次反射/折射会被截断。
- 反馈混合会造成拖影，适合风格化画面，不适合精准瞬态模拟。
- `scene` 是全局 int，在 shader 中按时间切换，作为教学时要说明两个 geometry 分支。
- no external media dependency detected

### 当前代码阅读

代码结构为 self-feedback Buffer A + Image，复杂度为 medium。Buffer A 先追踪激光在折射几何中的碰撞点和方向，再把激光线段加入场景 SDF 并从摄像机 raymarch，最后混合上一帧；Image 做 `smoothstep` 和 gamma。

主要技术归类为：SDF raymarching、refraction/reflection fallback、chromatic aberration by per-pixel IOR、laser path accumulation、capsule SDF light beams、temporal feedback denoising。

- GLSL 行数：208
- GLSL 字节数：5269
- 主要函数名：`box`, `caps`, `map`, `map2`, `rnd`, `rot`, `mainImage`

- bufferReads: 0
- textureSamples: 2
- loops: 4
- noiseMentions: 3
- raymarchMentions: 1
- sdfMentions: 15
- lightingMentions: 2
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png | 0:4dXGR8 |

核心链路：

- `map(p)` 定义折射物体。`scene` 每 10 秒切换一次：场景 0 是旋转 cube 和 sphere 的组合 `max(box(p2,vec3(3)),1.2-length(p))`；另一个分支是 KIFS 风格的反复旋转、abs、平移后混合球/盒。
- `caps(p,p1,p2,s)` 用 capsule SDF 表示激光在两个碰撞点之间的线段。
- 第一次 raymarch 从 `s2=vec3(10,0,0)` 发射激光，方向约为 `vec3(-1,sin(time)*0.1,0)`。碰到 `map` 表面时记录 `points[pid]`，用差分估计法线，调用 `refract` 计算下一段方向；全反射时 fallback 到 `reflect`。
- 每个像素的 `ior=(rnd(uv+fract(time*.1))-0.5)` 略有不同，`diff=1.3-vec3(1+id,0.45+abs(id),1-id)` 把折射率差异映射为 RGB 色散。
- `points` 最多存 10 个激光碰撞点，最后追加远端点形成出射线段。
- `map2(p)` 同时返回折射几何和激光 capsule 的距离，并在靠近激光线段时累加 `atm += 0.013/(0.05+abs(d3))*smoothstep(4,0.3,d3)`，产生体积光/辉光。
- 第二次 raymarch 从相机 `vec3(0,0,-10)` 出发，使用 `map2` 看到折射物体和激光。命中折射几何时复用同一个 IOR 算折射方向，继续 march。
- `mumu=mix(rnd(...),1,.9)` 是轻微 dither，用于减少 banding。
- 最终 `col=diff*atm`，再与上一帧 `prev` 按 `mix(col, prev, 0.7)` 混合，减少噪声并形成残影。
- Image pass 从 Buffer A 读取颜色，做 `smoothstep(0.01,0.9)` 和 `pow(...,0.4545)`。

### 教学拆解建议

- 本地预览需确保 self-feedback buffer 生效，否则噪声和亮度会与原作差异很大。
- 适合归入 raymarching-sdf、lighting-materials、postprocessing、multi-pass-feedback。
- 可作为“液态玻璃/折射光束/色散”的检索参考之一。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、火焰、极光、闪电、等离子与能量线、SDF 基元、布尔组合与 Raymarching。难度 4，定位：核心样本。

学习说明：

Refractive Index 是一个“先追激光路径，再从相机看折射场”的小型 multipass 折射样本。它用随机 IOR 近似色散，用 capsule SDF 表示激光线段，用上一帧反馈稳定噪声。适合作为折射、色散、体积光和 feedback denoise 的学习条目。

学习要点：
- 把激光路径的碰撞点存到数组，再把相邻点变成 capsule SDF，可以把 ray path 可视化到场景里。
- 每像素轻微扰动 IOR 并映射到 RGB，是低成本 chromatic aberration / dispersion 方法。
- refract 失败时 fallback 到 reflect，能避免全反射导致路径中断。
- 对 noisy raymarch 结果与上一帧混合，是 live coding 场景中很实用的稳定办法。

练习方向：
- 先实现第一阶段：从激光源发射 ray，命中折射 SDF 后记录最多 10 个碰撞点、表面法线、入射方向、`refract` 后方向和全反射 fallback 的 `reflect` 方向；把这些点和方向输出成调试线，确认光路计算独立于相机渲染成立。
- 将相邻碰撞点用 capsule SDF 变成可见激光线段，单独显示路径几何；逐步增加碰撞点数量，观察路径被截断时光束如何消失或变短，理解“先追路径，再把路径几何化”的两阶段结构。
- 在 `map2` 中同时合并折射物体和激光 capsule，并可视化 `atm` glow 累积：一张图只看物体距离，一张图只看 laser distance，一张图看靠近光束的体积光权重，避免把 glowing beam 误判成表面材质。
- 分别使用固定 IOR、per-pixel IOR 抖动、RGB IOR 偏移和完全随机 IOR 四版，对比物理性、噪声、色散观感和收敛速度；写清 per-pixel IOR 是风格化 chromatic aberration，不是严格材料色散。
- 打开/关闭上一帧 feedback 混合，比较降噪、残影、拖尾和瞬态响应；同时固定相机和时间做一组对照，确认 feedback 是稳定 noisy raymarch 的工程手段，而不是折射本身的一部分。
- 做光路表格：每次碰撞记录位置、法线、入射角、折射率、是否全反射、下一段长度。透明/激光类 shader 很适合用表格把抽象折射路径变成可检查数据。
- 测试路径数量上限：2、4、8、10 个碰撞点分别渲染，观察复杂晶体内光束何时被截断。这个限制决定了效果能否扩展到更复杂的液态玻璃或水晶。
- 将 Buffer A 和 Image pass 职责写成教学图：Buffer A 负责路径、激光 SDF、反馈稳定，Image 只负责 tone/gamma。这样能帮助前端索引正确展示 multipass 结构。

### 学习拆解与前端展示补充

- 增加 two-stage-lightpath diagram。先显示激光源、碰撞点数组、法线、折射/反射方向，再显示相邻点生成 capsule SDF 后被相机看到的光束几何。
- 做 collision-log table。逐点记录 position、normal、incoming dir、IOR、refract result、reflect fallback、segment length 和 point limit 截断状态。
- 建 dispersion-feedback lab。对比固定 IOR、RGB IOR 偏移、per-pixel IOR 抖动、无 feedback、0.7 feedback、过强 feedback 的色散噪声与残影。
- 做 `map2` contribution split。分别输出折射几何距离、laser capsule distance、`atm` glow、camera raymarch hit、Buffer A raw 和 Image tone/gamma。
- 前端展示建议：提供 BufferA/Image pass split、laser path point editor、capsule beam overlay、IOR/dispersion controls、feedback trail slider、livecoding context badge、license-unknown badge 和“先追光路再几何化激光束的风格化折射案例”提示。

### 二次复查记录

这条是折射专题中很有价值的“小型光路可视化”案例。它不是从相机直接看透明物体就结束，而是先从激光源发射一条射线，在 `map` 的折射几何中记录最多 10 个碰撞点；相邻碰撞点再由 `caps` 变成 capsule SDF，交给 `map2` 作为可见激光线段。也就是说，第一阶段生成“光的路径几何”，第二阶段才让相机看到这些路径。

色散和反馈都是风格化工程取舍。每像素 `ior` 用随机值轻微扰动，RGB 的 `diff` 根据 IOR 差异偏移，产生 chromatic aberration/dispersion；`refract` 失败时 fallback 到 `reflect`，避免全反射导致路径中断；`atm` 在靠近 laser capsule 时累积体积光；最后与上一帧 `mix(col, prev, 0.7)` 降噪并形成残影。Image pass 只做 tone/gamma。

教学手册里应把它放在“折射、色散、激光路径、feedback denoise”的交叉点。它适合启发液态玻璃、激光穿晶体、彩色折射光束等效果，但不能当作物理光学模型：IOR 是 per-pixel 随机，路径数量有限，feedback 有拖影。学习重点是两阶段思路：先追路径，再把路径变成可渲染几何。

### 质量审计记录

审计结论：这是折射几何中先追踪激光路径、再把路径变成可见 capsule 光束的 feedback raymarch 案例，源码没有明确统一许可证。它应放在折射/色散/激光路径可视化与 multipass-feedback 的交叉章节。

教学拆解应分两阶段：第一阶段从激光源发射 ray，命中 `map` 后记录碰撞点、估计法线、用 `refract` 得到下一段方向，全反射时 fallback 到 `reflect`；第二阶段用相邻 points 构造 `caps` 激光线段，并在 `map2` 中与折射几何一起被相机 raymarch 看到。per-pixel IOR 扰动和 RGB `diff` 提供风格化色散，`atm` 负责靠近光束的体积光，上一帧混合负责降噪/残影。

质量边界：IOR 随机并非物理材料色散，路径点数有限，feedback 会拖影。手册中应强调“先追光路，再把光路几何化”的两阶段思路。
