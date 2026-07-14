# Metaballs - Quintic

```yaml
id: ld2GRz
name: Metaballs - Quintic
author: iq
source_url: https://www.shadertoy.com/view/ld2GRz
local_folder: assets/love-top-1000/000171-ld2GRz-Metaballs_-_Quintic
render_sample: artifacts/render-samples/ld2GRz-Metaballs_-_Quintic.png
deep_status: reviewed_visual_and_code
```

## 简介

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

## 视觉理解

截图是一个带景深感的 metaballs 场景，绿色、白色和黄色软球相互融合，背景是模糊的森林/环境贴图。球体表面光滑，融合处没有明显硬边。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f五次软球场(位置) -> 距离估计:
    场值 = 0; 有效球数 = 0; 空域最近距离 = 极大值; 距离缩放 = 1
    对 8 个软球:
        球心距离 = f长度(位置 - 球心)
        如果 球心距离 < 影响半径:
            归一距离 = 球心距离 / 影响半径
            [1] 场值 += 1 - f五次平滑多项式(归一距离)
            有效球数 += 1
            距离缩放 = f最大值(距离缩放, 0.5333 * 影响半径)
        否则: 空域最近距离 = f最小值(空域最近距离, 球心距离 - 影响半径)
    [2] 返回 有效球数 > 0 ? 距离缩放 * (0.2 - 场值) : 空域最近距离 + 0.1
函数 f解析场法线(位置) -> 法线:
    梯度 = (0, 0.0001, 0)
    对 8 个软球: 梯度 += f软球五次导数贡献(位置, 软球)
    [3] 返回 f归一化(梯度)
函数 f主图像(像素坐标) -> 输出颜色:
    软球数组 = f按哈希与时间更新8个球心和半径(像素样本)
    相机射线 = f轨道相机射线(像素坐标, 鼠标)
    背景颜色 = f立方体贴图(相机射线)
    [4] 命中 = f最多75轮距离步进(相机射线, f五次软球场, 阈值0.01, 最远10)
    如果 命中:
        法线 = f解析场法线(命中点)
        [5] 材质颜色 = f按8个软球的三次贡献加权(命中点)
        输出颜色 = f环境反射与菲涅耳照明(材质颜色, 法线, 立方体贴图)
    否则: 输出颜色 = 背景颜色
    输出颜色 = f伽马与暗角(输出颜色)
```

### 逻辑梳理

1. 唯一的 Image Pass 读取 `iChannel0` cubemap；硬件档位决定每像素使用 1 个或 `2×2` 个子样本。
2. 每个子样本先更新 8 个软球：球心由不同哈希相位的正弦运动决定，半径固定在约 `0.8` 到 `2.6` 的随机值。
3. 场查询只在点落入某个影响球时累加五次衰减；完全位于影响域外时改用最近包围球距离快速跨过空域。
4. 以 `field=0.2` 为等值面构造距离估计，最多循环 75 轮；源码用 `continue` 冻结已命中或越界后的状态，而非提前 `break`。
5. 命中后用五次衰减的解析导数累加法线，再以另一组三次权重混合 8 个球各自的颜色。
6. cubemap 同时提供未命中背景和命中表面的反射光，最后做伽马、子样本平均与暗角。

### 关键算法

**1. 端点二阶连续的五次衰减。** `sdMetaBalls()` 使用 `q(x)=1-(6x^5-15x^4+10x^3)`，`x=db/r` 是点到球心距离除以影响半径。`q(0)=1`、`q(1)=0`，且在 0 和 1 处一阶、二阶导都为 0；球的影响在边界处平滑归零，不会给解析法线制造折痕。把它替换成硬截断后等值面仍存在，但经过影响半径边界时会出现法线和高光跳变。

**2. 有界隐式场转距离估计。** 有球贡献时返回 `d=h*(0.2-p)`：`p` 是总场值，0.2 是目标等值线，`h=max(1,0.5333*r_i)` 来自单球五次曲线最大斜率 `15/8` 的倒数尺度 `8r/15`。无球贡献时返回最近影响球表面距离再加 `0.1`。这比全空间势场快，但多个球的梯度会叠加，`d` 仍是为 march 服务的估计而非严格 SDF；一般停止协议见[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。

**3. 解析梯度法线。** `norMetaBalls()` 对每球计算 `x^2(30x^2-60x+30)/r`，再乘从球心指向采样点的单位向量并求和。这是五次场对空间位置的导数方向，归一化后直接得到等值面法线。当前启用 `ANALYTIC_NORMALS`，每个命中点只遍历 8 球一次；改用后备中心差分会额外做 6 次完整场查询，即最多检查 48 个球。

**4. 固定预算但逻辑冻结的 march。** `intersect()` 固定执行 75 次循环，每轮仅在 `h>=0.01` 且 `t<=10` 时执行一次 `map()`；达到命中阈值或最远距离后，后续轮次通过 `continue` 不再查询场。每个有效 `map()` 检查 8 个包围球，因此每个子样本最多 600 次球影响测试；`AA=2` 时每像素最多四倍。它不依赖反馈，也不读取深度 Buffer。

**5. 几何场与材质权重分离。** 命中材质遍历 8 球，以三次平滑权重 `1-x^2(3-2x)` 混合预设颜色，而几何用五次权重。两者都随归一球心距离连续变化，所以融合区颜色平滑，但权重并不严格相同；调五次阈值不会自动同步材质过渡宽度。每个样本固定读取 cubemap 一次作为背景，命中时再以反射方向读取一次。

### 难点效果怎样形成

- 柔软融合轮廓来自“8 个有限影响域 + 场值求和 + `0.2` 等值面”，不是球 SDF 的 smooth-min 布尔并集。删除场值求和、改成最近球距离后，球仍会运动，但相互接触处变成硬并集或彼此穿插。
- 稳定高光来自五次衰减和解析梯度共同作用。只保留五次几何、把 `[3]` 换成低精度差分，轮廓不变，融合区反射高光会更容易抖动。
- 画面空间感由环境背景、反射方向 cubemap、法线朝上渐变和菲涅耳项叠加。去掉反射采样后软球颜色仍在，森林环境与光滑湿润感会消失。

## 其他信息

### 可复用技巧

- metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。
- 对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。
- 材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。
- 解析 normals 对 implicit field 很有价值，能减少高光抖动。

### 局限

- 距离估计依赖 Lipschitz 近似和 threshold，参数改动过大可能破坏安全 marching。
- 场景只展示 metaballs，不含碰撞、流体或拓扑控制。
- 环境贴图对最终观感影响很大，缺失时会显得平。

### 教学拆解建议

- 标签建议：metaballs、quintic falloff、bounded field、Lipschitz distance、解析法线、field-based material。
- 手册中应画出半径内 field 与半径外 bounding distance 的双路径。
- 可与 smooth union 球体区分：本条是 thresholded implicit field。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个演示 quintic falloff 的 metaballs shader。它用有界影响半径加速 raymarch，用五次多项式保证 field 和法线平滑，并用解析梯度给融合软球提供稳定表面法线。

学习要点：
- metaballs 的 field 函数要关注导数连续性，quintic 比 cubic 更适合平滑法线。
- 对每个 blob 设置 bounding sphere，可在影响范围外直接返回保守距离。
- 材质颜色可以按各 blob 的 field 贡献加权，融合处自然过渡。
- 解析 normals 对 implicit field 很有价值，能减少高光抖动。

练习方向：
- 第一阶段实现 bounded metaball。每个 blob 在半径内累积 scalar field，半径外返回最近 bounding sphere 距离用于快速推进。显示“在影响半径内/外”的 mask，理解为什么有界 field 比全局 potential 更适合 sphere tracing。
- 第二阶段比较 falloff 函数。用硬阈值、cubic smoothstep 和 quintic falloff 在同一组 blob 上取等值面，观察表面连续性、法线平滑度和高光抖动。重点讲 quintic 在端点一阶、二阶导为 0 的意义。
- 第三阶段把 field 转成可 march 距离。显示 field、threshold-field、Lipschitz 近似距离和实际步长，调 threshold、radius、`h` 相关参数。这个阶段负责理解 metaball 不是天然 SDF，需要近似距离才能安全推进。
- 第四阶段写解析梯度法线。遍历所有 blob，用 falloff 导数累加梯度，并和差分法线对比高光稳定性。重点观察 blob 融合区域，那里最能体现解析 normal 的价值。
- 第五阶段让材质也按 field 贡献混合。命中后重新遍历 blob，按每个 blob 的 normalized distance 或 field 贡献混合绿色、白色、黄色等颜色。这样颜色过渡和几何融合共享同一套隐式场。
- 第六阶段和 smooth union SDF 对照。用同样球体做 smooth-min union 版本，比较形体控制、步进安全、材质混合和法线质量。文档中明确本例是 thresholded implicit field，不是 SDF 布尔组合。
- 增加 bounded field viewer。每个 blob 的影响半径、inside mask、bounding sphere 距离、field 贡献和当前最近空域推进距离逐项显示。
- 做 quintic falloff 曲线卡。硬阈值、cubic、quintic 的值、一阶导、二阶导曲线并排，解释端点导数连续性如何影响法线。
- 建 distance approximation panel。field、threshold-field、Lipschitz `h`、实际 march step、命中阈值和参数过激时的安全性风险同屏显示。
- 做解析 normal 对照。解析梯度、四点差分、融合区域高光、反射 cubemap 稳定性和差分噪声并排比较。
- 前端展示建议：提供 metaball-field debugger、falloff-derivative graph、distance-step safety view、analytic-normal compare、field-material contribution tabs 和 MIT license badge。

### 二次复查记录

这条应放进“implicit field 与可 march 的 metaballs”章节。普通 metaballs 常直接累加 potential field，但这里把每个 blob 限定在自身半径内，半径外使用 bounding sphere 距离推进，半径内才累加五次多项式 falloff。因此 ray 在空空间不会被全局势场拖慢。

五次多项式是教学重点。源码注释说明 `6x^5 - 15x^4 + 10x^3` 在端点一阶、二阶导为 0，`sdMetaBalls` 使用它的补函数累积 field，并跟踪 Lipschitz 相关的 `h` 来把 `threshold-field` 近似转成距离。命中表面后 `norMetaBalls` 解析求 field 梯度，比差分法线更稳定。

材质也利用 field 贡献：命中后再次遍历 8 个 blob，用当前点到每个 blob 的 normalized distance 得到贡献权重，再混合绿色、白色、黄色等颜色。融合区颜色自然过渡，和几何融合逻辑一致。手册中应把它与普通 smooth min SDF balls 区分开：这是 scalar field threshold，不是 SDF union。

### 质量审计记录

审计结论：这条是 metaballs 教学中的高质量核心条目。它讲的不是 smooth union SDF，而是 bounded implicit field：半径内累积 scalar field，半径外用 bounding sphere 距离推进，最后以 threshold 取等值面。

教学拆解应突出五次多项式。`1 - x*x*x*(x*(x*6.0-15.0)+10.0)` 是 quintic falloff 的补函数，一阶和二阶导在端点为 0，所以融合表面的法线和高光比 cubic smoothstep 更稳定。`h = max(h, 0.5333*radius)` 用来把 field 差值近似成可 march 距离，这是理解这条 shader 的数学核心。

解析法线也要单独写。`norMetaBalls` 遍历所有 blob，用 falloff 的导数 `x*x*(30*x*x-60*x+30)` 累加梯度，避免对 implicit field 做差分带来的噪声。材质颜色再按各 blob 当前贡献混合，让几何融合和颜色融合保持一致。

复用边界：源码是 MIT License，环境 cubemap 六面资源已在本地存在。它适合改写成学习实验；工程化时要提醒读者 threshold、blob radius 和 Lipschitz 近似一起调，过激参数会破坏 sphere tracing 的安全性。
