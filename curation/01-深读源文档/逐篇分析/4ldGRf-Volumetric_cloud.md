# Volumetric cloud

```yaml
id: 4ldGRf
name: Volumetric cloud
author: Duke
source_url: https://www.shadertoy.com/view/4ldGRf
local_folder: assets/love-top-1000/000121-4ldGRf-Volumetric_cloud
thumbnail: assets/love-top-1000/000121-4ldGRf-Volumetric_cloud/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_volumetric_cloud_keyboard
```

## 简介

一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。

## 视觉理解

画面是蓝天背景中的一团高密度白色体积云，边缘有卷曲和撕裂形态，内部通过散射呈现柔软的明暗层次。它不是云海/天气系统，而是一个孤立球形云团的体积渲染实验。

原始标签包括：clouds, volumetric, scattering, twisted。源码注释说明参考了 Above the clouds、Horizon Zero Dawn cloudscape 和多个 Shadertoy 云/噪声样本，并标明 CC BY-NC-SA 3.0。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积 Alpha 合成

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标位置：二维位置，像素空间；仅 x 控制相机绕转
    iChannel0：采样器，256 纹理噪声，repeat + linear，外部资源缺失时云场形状不成立
    iChannel1：采样器，键盘状态纹理；采样键 1/2/3 的按下值
    iChannel2：采样器，步长抖动纹理，repeat + linear，外部资源缺失时条带抑制与边缘扰动不成立
运行条件
    TWISTED、DENSE、DITHERING 均启用

输出
    最终颜色：RGBA，显示空间近似，Alpha 固定为 1

核心数据
    相机位置：三维位置，世界空间
    观察射线：单位方向，世界空间
    云场值：带符号经验场标量；负值偏向云内，但不是严格 SDF
    行进距离：非负距离，沿观察射线的世界单位近似值
    累计云色与 Alpha：预乘 RGBA，当前像素内前到后累积
    累计密度：经验饱和标量，不等同于累计 Alpha 或物理光学深度

函数 f查询卷曲云经验场(
    样本点：三维位置<世界空间>,
    噪声纹理：采样器
) -> 云场值：带符号经验场标量
    缩放点 = 样本点 / 0.5
    球场 = length(缩放点) - 4
    纹理调制 = f采样三维纹理噪声(缩放点 * 0.5, 噪声纹理)
    [1] 卷曲扰动 = f叠加八层旋转升频的脊状正弦信号(缩放点.zxy * 0.3132 * 纹理调制 + 333)
    返回 0.5 * (球场 + 3.25 * 卷曲扰动)

函数 f着色单个云样本(
    样本点：三维位置<世界空间>,
    观察射线：单位方向<世界空间>,
    太阳方向：单位方向<世界空间>,
    云场值：带符号经验场标量
) -> 样本颜色：预乘 RGBA
    局部密度, 样本Alpha = f把云场值经验映射到云层权重(云场值, 阈值=0.225)
    [2] 单步光照差分 = f比较当前点与太阳偏移点的云场(样本点, 太阳方向, 偏移=0.2)
    相位权重 = f混合前向与后向HG相位(dot(观察射线, 太阳方向))
    样本RGB = f组合云底顶色与经验光照(局部密度, 单步光照差分, 相位权重)
    样本Alpha *= 0.185
    返回 (样本RGB * 样本Alpha, 样本Alpha)

顶层流程
    相机位置, 观察射线 = f由像素键盘和鼠标建立相机(当前像素, 屏幕尺寸, iChannel1, 鼠标位置)
    天空颜色 = f由射线俯仰与太阳夹角生成天空(观察射线)
    命中, 包围球入口, 包围球出口 = f求射线与代理球区间(相机位置, 观察射线, 半径=sqrt(26))
    如果 未命中: 输出 (天空颜色, 1)

    行进距离 = max(随机首样本偏移, 包围球入口)
    累计云色与Alpha = (0, 0, 0, 0)
    累计密度 = 0
    上一步云场值 = 1
    最多循环 64 次:
        [3] 如果 累计密度>0.9875 或 累计Alpha>0.99 或 上一步云场值<0.0006*行进距离 或 行进距离>12 或 行进距离>包围球出口: 结束循环
        样本点 = 相机位置 + 行进距离 * 观察射线
        云场值 = f查询卷曲云经验场(样本点, iChannel0)
        如果 云场值 < 0.225:
            样本颜色 = f着色单个云样本(样本点, 观察射线, 太阳方向, 云场值)
            [4] 累计云色与Alpha += 样本颜色 * (1 - 累计Alpha)
        累计密度 = f更新经验密度饱和值(累计密度, 云场值)
        [5] 步长 = f由经验场和纹理抖动选择步长(云场值, iChannel2, 当前像素, 时间, 最小值=0.02)
        行进距离 += 步长
        上一步云场值 = 云场值

    [6] 合成颜色 = f用剩余Alpha合成天空(天空颜色, 累计云色与Alpha)
    输出 (f做经验亮度与三次平滑调整(合成颜色), 1)
```

### 逻辑梳理

一句话心智模型：先用被卷曲噪声扰动的球形经验场圈出云体，再沿相机射线近似采样、局部估光并前到后合成到天空上。

1. **建立单 Pass 的观察条件。** Image Pass 拿到像素、时间、鼠标以及三路外部输入：`iChannel0` 提供云场噪声，`iChannel1` 提供键盘状态，`iChannel2` 提供步长抖动；它们不经过 Buffer，也没有跨帧状态。相机从这些输入产出世界空间观察射线，后续所有场查询都沿这条射线进行；三张外部纹理缺失时，对应形状、交互或抖动效果无法按源码复现。
2. **构造卷曲云场。** 上一步给出可查询的世界位置后，`f查询卷曲云经验场` 先计算球形基础场，再用纹理值调制八层旋转升频的脊状正弦信号。产出是一个带符号经验场值，下一步用它粗略判断云内外和推进距离；它经过强噪声扰动，不保证严格 SDF 的距离性质，画面中的扭曲云边主要在这里形成。
3. **限定射线采样区间。** 已有相机位置和观察射线后，代码先生成天空，再与半径 `sqrt(26)` 的代理球求交。未命中就直接输出天空，命中则得到入口和出口供主循环使用；这一步减少空场查询，但代理球只是宽松边界，仍另设 12 单位远限。
4. **沿经验场近似推进。** 从包围球入口与随机首偏移中较大者出发，主循环最多执行 64 次，并在累计密度、累计 Alpha、上一轮场值、远限或出口满足条件时提前结束。每轮产出当前样本点和云场值给下一步着色；由于近零判断读取的是上一轮场值，退出语义带一轮延迟，经验场步进也不能解释为严格球面追踪。
5. **用一次太阳偏移估计样本亮暗。** 当云场值小于 `0.225` 时，代码拿当前点和沿太阳方向偏移 `0.2` 的点各查场值，用差分近似局部透光，再混合 HG 相位、Beer 项和 powder 项。产出是预乘 RGBA 云样本，下一步直接合成；每个有效样本只增加一次云场查询，成本较低，但无法表达长距离厚云的真实光深。
6. **累积云层并扰动步长。** 已着色样本按 `样本 * (1-累计Alpha)` 前到后叠加，同时更新独立的经验密度饱和值；随后由场值决定基础步长，再用 `iChannel2` 扰动且保证至少 `0.02`。产出的新行进距离供下一轮使用，纹理抖动能减轻条带，但样本 Alpha 未按真实步长换算，因此结果是经验体积积分，改变步长会改变云的总厚度。
7. **把剩余天空补到云后。** 循环结束后，累计 Alpha 控制天空剩余量，云色与 `天空*(1-Alpha)` 相加，再经过亮度缩放和三次平滑曲线输出不透明颜色。该闭环让厚云遮住太阳和天空；最后使用的 `ld` 是末次局部密度，仍是源码保留的全图经验修正。

### 关键算法

**1. 卷曲云边来自八频确定性脊状信号。** `SpiralNoiseC` 每层累加 `-abs(sin+cos)/frequency`，随后在 xy/xz 平面旋转并把频率乘 `1.733733`，属于[多频信号叠加](../公共逻辑/多频信号叠加.md)。`TWISTED` 分支又用一次纹理 noise 调制输入坐标。因为该宏已启用，`fbm()` 在当前编译路径中是死函数。

**2. 自阴影是一次前向差分而非光线积分。** `map(pos+0.2*sundir)` 与当前局部密度比较得到 `fld`，每个有效云样本只多调用一次 `map`。之后 90% 后向 HG 与 10% 前向 HG、`exp(-fld*ld*0.75)` 和 powder 项塑造亮暗；成本低，但不能表达长距离厚云遮挡。

**3. 主循环是距离引导的体积遍历。** 包围球只给宽松区间，`map` 的符号/大小同时用于密度判定与步长。退出条件在本轮 `map` 之前检查，因此 `d<0.0006*t` 使用上一轮的 d；另外 `td` 是单独的密度饱和启发量，并非最终 `sum.a`。

**4. 云颜色使用标准的前到后预乘形式。** 这对应[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的合成部分：先 `col.rgb*=col.a`，再 `sum += col*(1-sum.a)`，并在 `sum.a>0.99` 时结束。样本 alpha 由经验 remap 后乘 `0.185`，没有根据真实空间步长换算，所以改变步长仍会改变总光学厚度。

**5. 抖动同时作用于首样本和每步距离。** 首个 t 由随时间 hash 偏移；循环内 iChannel2 又把已限制的 d 乘约 `0.8..0.88`，最后 `t+=max(d*0.19,0.02)`。`posd.x/y` 在循环内反复乘 `280/120`，依赖纹理 repeat wrap 产生快速变化，而不是稳定的世界空间蓝噪声序列。

**6. 背景合成使用累计 alpha。** `colSky*(1-sum.a)+sum.rgb` 会让厚云正确遮挡天空，随后 `ld` 参与整体颜色缩放。删除 `(1-sum.a)` 后云轮廓仍在，但太阳和天空会完整穿过厚云，失去实体厚度。

### 难点效果怎样形成

- 雕塑般翻卷轮廓主要由球距离与八层 SpiralNoise 共同形成。关闭 `TWISTED` 会切到 SpiralNoise+fBM 的另一种云形；只保留球距离则退化为规则软球。
- 柔和亮边不是单一 noise，而是局部太阳向差分、HG 角向项、Beer 衰减与 powder 增亮的乘积。删除 powder 后主体光向仍在，但背光边缘会更硬、更暗。
- 体积感依赖前到后 alpha 与剩余天空。把预乘合成替换为简单加色会让亮度随步数增长，并使后层穿过前层。
- 包围球半径明显大于基础云半径，给噪声扰动留出余量。缩到基础半径 2 左右会直接裁掉卷曲外缘，而不是单纯优化空区。

## 其他信息

### 可复用技巧

- 先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。
- Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。
- HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。
- 鼠标旋转与键盘相机偏移适合调试体积形态。

### 局限

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 太阳遮挡只有一次偏移差分，不是完整 light march。
- 1/2/3 三键的实现只累加同方向相机偏移，与源码“zoom in and zoom out”描述不一致。

### 原有代码阅读

单 Image pass 完成所有工作。`noise()` 采样 iChannel0 的噪声纹理，`fbm()` 叠加多尺度噪声；`SpiralNoiseC()` 通过不断旋转 sin/cos 波形生成卷曲的 ridged noise。`VolumetricCloud()` 以 `Sphere(p, 4.)` 为基础，再叠加 twisted spiral noise 得到云团密度边界。

主函数先读取 keyboard texture：按 1/2/3 会改变 `ro.z`，也就是 zoom；鼠标 x 轴控制绕云旋转。`RaySphereIntersect()` 先求射线与包围球的 near/far，避免在无云区域浪费步进。体积循环最多 64 步，遇到高 alpha、超过远端或走出体积会提前退出。

光照部分使用 `HGPhase()` 计算前向/后向 Henyey-Greenstein 相函数，`BeerLaw()` 做吸收，`PowderEff()` 模拟云边缘粉末感。最终用 front-to-back alpha blending 把云色混到解析天空里，并用 iChannel2 的噪声纹理做 dithering 降低条带。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture dithering/noise texture<br>0:texture iq noise texture<br>1:keyboard `/presets/tex00.jpg` | 0:4dfGRr |

### 教学拆解建议

- 抽检 1/2/3 键和鼠标旋转是否在本地 viewer 中生效。
- 与 Horizon-style 云层、overcast clouds、sky atmosphere 类条目做术语统一。
- 可补一张 density、phase、alpha accumulate 的流程图。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、Shader 内应用、小游戏、GUI 与文字系统、纹理、Cubemap、视频与外部媒体。难度 4，定位：进阶样本。

学习说明：

一个球形包围体内的体积云 raymarch shader。密度由 sphere SDF + spiral/ridged noise 生成，光照用 HG phase、Beer-Lambert 和 powder effect 组合出柔软云边。

学习要点：
- 先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。
- Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。
- HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。
- 键盘 1/2/3 调 zoom、鼠标旋转的交互简单但适合调试体积形态。

练习方向：
- 第一阶段只建立包围体。实现 `RaySphereIntersect()`，显示 near/far、步进区间长度、命中 mask 和常量密度球，确认屏幕空区域不会进入体积循环。
- 第二阶段塑造密度场。从 `Sphere(p,4.)` 的硬球开始，逐步加入普通 fBM、`SpiralNoiseC()`、twist 扰动和密度阈值，分别输出 density slice、边缘 mask 和最终云形。
- 第三阶段写 front-to-back 积分。用 16、32、64 步对比 alpha 累积、early exit 阈值和步长 dithering，观察固定步进 banding 如何转成可接受的细噪声。
- 第四阶段拆散射模型。分别显示 `HGPhase()` 相函数、`BeerLaw()` 透射率、`PowderEff()` 边缘亮度和最终颜色，理解柔软云边不是单独一个 noise 参数。
- 第五阶段加入调试交互。测试键盘 1/2/3 zoom、鼠标旋转、步数、密度倍率和 alpha 上限，把参数整理成“孤立球形云团”教学模板。
- 第六阶段做章节对照。把它放在复杂 cloudscape 前面，说明它只负责单体包围云团，不含天气层、地形关系或全局大气；复用时保留 CC BY-NC-SA 3.0 约束。
- 第七阶段做相函数角度表。固定云形，只改变太阳相对视线角度，截图前向散射、侧光、背光三种状态，理解 HG 参数对云边的作用。
- 第八阶段做体积边界测试。改变包围球半径、密度阈值和步长，观察空区浪费、边缘裁切和云团被包围体截断的问题。
- 第九阶段输出单体云模板。保存 density、alpha、light、final 四格，作为以后复杂云海和爆炸体积分析的对照基线。
- 增加 volume-interval inspector。显示 RaySphere near/far、步进区间、空区跳过、当前步位置、步数、early exit 和包围球裁切边界。
- 做 density field 分层。分别展示 Sphere 基础体、普通 fBM、SpiralNoiseC、twist 扰动、密度阈值、density slice 和最终云形。
- 建散射模型面板。显示 HG phase、BeerLaw 透射、PowderEff 边缘亮度、front-to-back alpha、dithering 噪声和最终云色。
- 做交互/质量档位。提供键盘 zoom、鼠标旋转、16/32/64 步、密度倍率、alpha 上限、dither 开关和太阳角度预设。
- 前端展示建议：提供 ray-sphere interval viewer、density/noise slice viewer、phase/Beer/Powder graphs、alpha accumulation timeline、quality/interaction controls、CC BY-NC-SA badge 和“孤立包围体云团非天气系统/云海”提示。

### 既有其他信息

#### 可复用技巧（原记录）

- 先用包围球求 ray interval，再进入体积步进，是云/雾 shader 的基础优化。
- Spiral noise 适合生成卷曲、翻涌的云团边缘，比普通 fbm 更有雕塑感。
- HG 前向/后向散射 + BeerLaw + Powder effect 是写实时云的可复用组合。
- 键盘 1/2/3 调 zoom、鼠标旋转的交互简单但适合调试体积形态。

#### 局限（原记录）

- 源码注释含 CC BY-NC-SA 3.0，复用时要注意署名和授权限制。
- 云团固定在球形包围体内，不包含真实天气层、高空风场或地形关系。
- 本地预览标记为 `visual-only`，键盘 zoom 和鼠标旋转需要人工抽检。
- 64 步体积积分对低端设备仍偏重，尤其在高分辨率下。

### 二次复查记录

这篇适合放在“单体体积云入门”的章节。它比大型 cloudscape 更适合学习体积云最小结构：一个包围球限制步进范围，一个 density 函数定义云形，一个前向 alpha 积分把局部密度和散射累积成图像。画面中的云团是独立物体，不承担天气系统或地形关系。

密度函数由 `VolumetricCloud()` 提供。基础形体是 `Sphere(p,4.)`，然后叠加 `SpiralNoiseC()` 形成卷曲、撕裂的边缘；`TWISTED` 分支会先采样噪声再对 `p.zxy` 做旋转式扰动，使云边看起来有翻卷结构。`map()` 只是缩放后调用这个密度场，因此几何层非常集中。

主循环先用 `RaySphereIntersect()` 得到 near/far，只有射线穿过包围球时才进入最多 64 步的体积积分。每步计算 `d = map(pos)`，当 `d < h` 时把距离映射成局部 density/alpha；`HGPhase()` 给前向/后向散射，`BeerLaw()` 做吸收，`PowderEff()` 增强云边缘柔软亮边；最终用 front-to-back blending 累积，alpha 足够高就提前退出。

这篇还展示了两个工程小技巧。第一，键盘 1/2/3 和鼠标旋转只影响相机位置/绕云角度，适合调试云形；第二，dithering 用噪声扰动步长，降低固定步进造成的 banding。它的成本仍不低，但结构比完整天气云层清晰得多。

手册中可把它放在 `Overcast Cloud` 前面。先理解包围体、密度场、HG phase、Beer 和 Powder，再看云海条目如何把这些概念扩展到大气层、云高度缓存、降采样合成和窗口镜头。

### 质量审计记录

- 分类确认：应归入自然体积/单体体积云教程。它是球形包围体中的云团，不是云海、天气系统或完整大气散射。
- 技术可信度：现有分析准确覆盖包围球 interval、SpiralNoise 密度、HG phase、BeerLaw、Powder effect、dithering 和 keyboard/mouse 调试。需保留 CC BY-NC-SA 3.0 许可提示。
- 学习价值：适合放在复杂云海之前，作为体积云最小结构：密度场、步进区间、散射函数、吸收和 alpha 累积。
- 对照关系：可与 `Sky001`、`Overcast Clouds`、爆炸体积和毛发壳层对照；本例负责“孤立云团包围体”的清晰模板。
