# Noise - value - 2D

```yaml
id: lsf3WH
name: Noise - value - 2D
author: iq
source_url: https://www.shadertoy.com/view/lsf3WH
local_folder: assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D
thumbnail: assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D/thumbnail.jpg
render_sample: artifacts/render-samples/lsf3WH-Noise_-_value_-_2D.png
deep_status: reviewed_visual_and_code_mit
```

## 简介

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

## 视觉理解

本地截图确认这是一个教学型 2D value noise 对比 shader，而不是复杂分形场景。画面被竖线分成左右两块：左侧直接显示高频 value noise，能看到明显的块状晶格插值痕迹；右侧把同一个 `noise` 函数做 4 octave fBM 叠加，块状感被多尺度信号遮住，变成更自然的灰度云状纹理。

它适合放在 Procedural Noise / fBM、Shader 基础与坐标系统两个主题下，用来解释 hash、晶格随机值、平滑插值和 octave 叠加之间的关系。原始标签是 procedural、2d、noise、perlin，但它演示的是 value noise，文档里需要避免误写成 Perlin/gradient noise。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::格点噪声平滑重建
函数 f整数格哈希(格点):
    [1] 一维编号 = 格点.x * 3 + 格点.y * 113
    混合编号 = (一维编号 左移 13) 异或 一维编号
    混合编号 = 混合编号 * (混合编号² * 15731 + 789221) + 1376312589
    返回 -1 + 2 * (混合编号 与 0x0fffffff) / 0x0fffffff

函数 f二维值噪声(采样坐标):
    整数格 = f向下取整(采样坐标)
    局部坐标 = f取小数(采样坐标)
    [2] 插值权重 = 局部坐标² * (3 - 2 * 局部坐标)
    [3] 四角值 = f整数格哈希(整数格 + 四个角偏移)
    返回 f双线性插值(四角值, 插值权重)

函数 f图像输出(像素坐标):
    屏幕坐标 = 像素坐标 / 画布尺寸
    采样坐标 = 屏幕坐标 * (画布宽度 / 画布高度, 1) + 时间 * 0.25
    如果 屏幕坐标.x < 0.6:
        [4] 信号 = f二维值噪声(32 * 采样坐标)
    否则:
        [5] 信号 = f多频信号叠加(8 * 采样坐标, 0, 4, f二维值噪声, f旋转并倍频)
    灰度 = 0.5 + 0.5 * 信号
    [6] 灰度 *= f平滑阶跃(0, 0.005, f绝对值(屏幕坐标.x - 0.6))
    输出颜色 = (灰度, 灰度, 灰度, 1)
```

### 逻辑梳理

1. Image 先把像素归一化，用宽高比校正 x 轴，再给两个坐标分量都加 `iTime*0.25`，所以整张噪声沿对角方向缓慢平移。
2. 当前 `METHOD=0`，格点坐标走整数 hash：二维整数先压成一维编号，再经移位、异或和整数多项式映射到 `[-1,1]`。
3. `noise` 找到采样点所在格子的四个角，对格内坐标使用当前 `INTERPOLANT=0` 的 cubic 权重，并完成两次 x 插值和一次 y 插值。
4. 左侧 `p.x<0.6` 的 60% 画宽只调用一次 `noise(32*uv)`，直接暴露单层 value noise 的格块结构。
5. 右侧先把坐标放大 8 倍，再以 0.5、0.25、0.125、0.0625 权重叠加 4 次 noise；每层矩阵同时旋转约 36.9 度并把尺度放大 2 倍。
6. 两侧信号都从 `[-1,1]` 重映射为灰度，最后在 `x=0.6` 附近乘窄 `smoothstep` 压成黑色分隔线；单 Pass 无纹理输入、反馈或其它资源。

### 关键算法

**1. 二维整数格压缩与伪随机混合。** 当前 `hash(ivec2 p)` 先用 `n=p.x*3+p.y*113` 把二维格编号压到一维，再执行 Hugo Elias 风格的移位异或与整数多项式，最后保留低 28 位并映射到 `[-1,1]`。`p` 是离散格点，3 和 113 是两个轴的步长，掩码控制输出位宽。源码已注明该 hash 不适合生产；它足以教学，但坐标碰撞和低位质量需要更强 hash 才能改善。

**2. cubic 插值权重。** 当前 `INTERPOLANT=0` 选择 `u=f*f*(3-2*f)`，其中 `f=fract(p)` 是格内二维位置，`u.x/u.y` 分别控制横纵混合。该曲线在格边两端的一阶导数为零，所以相邻格的值连续且过渡比线性插值柔和。切到 quintic 会进一步让二阶导数在边界连续，但不会消除 value noise 的格点来源。

**3. 每次 noise 固定四次格点 hash。** 本例复用[格点噪声平滑重建](../公共逻辑/格点噪声平滑重建.md)。有效路径计算 `(0,0)、(1,0)、(0,1)、(1,1)` 四角值，再执行 `mix(mix(a,b,u.x),mix(c,d,u.x),u.y)`。四个随机标量是被插值的数据，`u` 只是权重；这正是 value noise 与 gradient/Perlin noise 的边界，后者插值的是格点梯度对位移的贡献。

**4. 左侧单层采样。** 左侧每像素只调用 1 次 `noise`，因此总计 4 次 hash；`32*uv` 决定较密的格子频率，时间偏移只搬动采样域，不改变随机场本身。提高 32 会让格块更小并增加走样风险，但单次 noise 的算术调用数不变。

**5. 右侧手工展开的 4 层 fBM。** 本例可归入[多频信号叠加](../公共逻辑/多频信号叠加.md)，源码没有循环，而是显式写出 4 次 noise。矩阵 `mat2(1.6,1.2,-1.2,1.6)` 等价于每层放大 2 倍并旋转约 36.9 度，四层振幅依次减半，总权重为 0.9375；因此右侧每像素共调用 4 次 noise、16 次 hash。旋转降低 octave 间的轴向重合，振幅衰减让低频继续控制大形。

**6. 灰度重映射和分隔线。** `0.5+0.5*f` 把理论上的负正信号移到可显示灰度；右侧因四层权重和为 0.9375，其理论范围约为 `[0.03125,0.96875]`。`smoothstep(0,0.005,abs(p.x-0.6))` 在分界中心为零、离开 0.005 后恢复为一，只生成窄黑线，不参与噪声计算。

### 难点效果怎样形成

右侧的云状感不是另一种 noise：底层仍是与左侧相同的四角 value noise，只是“低频主形 + 三层逐渐减弱的高频 + octave 间旋转”共同遮住了单层格块。cubic 插值负责每个格内的柔和连接，fBM 负责跨尺度复杂度；它仍不是 gradient/Perlin noise，也没有域扭曲、滤波、法线或光照。

可验证地把右侧后三个 `noise` 累加项删掉：左右分区、对角平移和黑色分隔线都保留，右侧仍有平滑随机灰度，但会退化为单一尺度并重新显露块状晶格。若保留四层却把 `m` 改为纯 `2.0` 缩放，细节数量仍在，但多个 octave 更容易轴向对齐；若只删最后的分隔线乘法，两种噪声均完全不变，只失去 60% 位置的黑色视觉标尺。

## 其他信息

### 可复用技巧

- 用 `floor` / `fract` 把连续 UV 分解成格点坐标和单元内局部坐标。
- 对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重。
- fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。
- 对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。
- 教学型 shader 可以用左右分屏直接展示“基础信号”和“组合结果”的差异。

### 局限

- 这是灰度噪声教学，不包含材质、法线、光照或完整场景构图。
- 左侧单层 value noise 有明显块状感，直接用于自然材质时通常需要 fBM、domain warp 或后续滤波。
- `hash` 注释里也提示它不是生产级随机函数，移植到严肃内容时应换成更稳定的 hash。
- 本条目已完成源码与本地截图复核；动态行为只是整体平移，不需要复杂时序分析。

### 教学拆解建议

- 补图说明格点四角 hash、局部坐标和插值曲线。
- 在术语表中明确 value noise、gradient noise、Perlin noise、fBM 的差别。
- 可考虑做一个本地改写版本，把 cubic/quintic、octave 数量变成滑条。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 1，定位：教程样本。

学习说明：

这是一个 2D value noise 教学 shader：左边展示单层 value noise 的块状插值结果，右边展示相同噪声函数经过 4 层 fBM 后的自然纹理效果。代码短、依赖少，特别适合学习程序噪声从格点 hash 到平滑插值再到多尺度叠加的完整路径。

学习要点：
- 用 `floor/fract` 把连续 UV 分解成格点坐标和单元内局部坐标，这是所有 lattice noise 的第一步。
- 对四个格点 hash 值做双线性混合，再用 cubic/quintic 曲线平滑插值权重，得到连续 value noise。
- fBM 不一定需要高质量 gradient noise，value noise 多层叠加后也能快速得到可用的自然纹理。
- 对 octave 坐标使用旋转缩放矩阵，能减少重复方向感和格子纹理感。
- 术语要写准：这是 value noise，不是 Perlin/gradient noise。

练习方向：
- 先做一个“单 cell 放大镜”：把一个 lattice cell 放到全屏，标出四角 hash 值、当前像素的 `fract(p)` 局部坐标，以及 x/y 两次 `mix` 的插值权重。这个练习要让学习者能从一格理解整张噪声图的生成。
- 分别实现 linear、cubic、quintic 三种插值曲线，并把曲线值、噪声图和边界导数并排显示。重点比较格子边界的连续性：linear 容易有折线感，cubic/quintic 会更平滑，但不会改变 value noise 的格点随机本质。
- 复刻原 shader 的左右分屏：左半屏显示单层 `noise(32.0*uv)`，右半屏叠 4 octave fBM，中间保留竖线分隔。然后把 octave 数从 1 增到 6，观察块状晶格感如何被多尺度信号逐步掩盖。
- 给每层 octave 的坐标加入旋转缩放矩阵，做“有旋转/无旋转”的开关比较。记录无旋转时容易出现的轴向重复、斜向条纹和格子对齐感，理解为什么 fBM 常常会在 octave 之间变换坐标系。
- 把同一份 value noise 分别接到三种用途：灰度颜色、阈值 mask、简单 bump normal。每个用途都保留单层和 fBM 版本，帮助区分“基础随机信号”与“材质、形状、法线”等后续语义之间的关系。
- 写一页术语对照笔记：value noise、gradient noise、Perlin noise、simplex noise、fBM 分别是什么，这篇源码属于哪一种。这个练习的目标是避免以后看到标签里的 Perlin 就把所有 lattice noise 都混称为 Perlin。
- 增加 single-cell microscope。放大单个 lattice cell，显示四角 hash、`floor(p)`、`fract(p)`、x/y 两次 `mix`、插值曲线和最终灰度值。
- 做插值曲线对照。linear、cubic、quintic 的曲线、导数、边界连续性、噪声图和格子边界 artifact 并排显示。
- 建 octave/fBM mixer。1-6 octave、每层权重、旋转缩放矩阵、有/无旋转、单层贡献和总和结果分通道查看。
- 做术语与用途面板。value/gradient/Perlin/simplex/fBM 对照，灰度、mask、bump normal 三种下游用途分别展示单层和 fBM 版本。
- 前端展示建议：提供 lattice-noise cell microscope、interpolant switcher、octave stack viewer、term glossary card、usage-output tabs 和 MIT license badge。

### 复核证据

- 本地截图：`artifacts/render-samples/lsf3WH-Noise_-_value_-_2D.png`
- 本地源码：`assets/love-top-1000/000151-lsf3WH-Noise_-_value_-_2D/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇应该作为“程序噪声第一课”的核心样本。它的目标不是做漂亮画面，而是让学习者看到 value noise 的完整链条：`floor` 找到格点，`fract` 得到单元内坐标，`hash` 给四个角随机值，插值曲线平滑权重，再用 `mix` 做二维插值。左侧单层噪声故意保留块状晶格感，正好说明基础信号的局限。

右侧 fBM 是第二课：同一个 `noise` 函数用 0.5、0.25、0.125、0.0625 权重叠四层，每层坐标用矩阵旋转缩放，块状感被多尺度细节和方向变化掩盖。这里尤其要纠正术语：标签里可能写 Perlin，但源码是 value noise，不是 gradient noise。学习手册里应把它作为“value noise -> fBM”的标准解释页。

这篇的独特亮点是左右分屏教学设计。很多复杂 shader 里噪声只是材料的一部分，而这里直接可视化基础信号和组合结果，非常适合前端加入“教学模式”：显示 METHOD、INTERPOLANT、octave 数量的可调影响。

### 质量审计记录

审计结论：这是 2D value noise 到 fBM 的标准教学样本，源码为 MIT。它应作为程序噪声第一课，专门纠正 value noise 与 Perlin/gradient noise 的术语混用。

教学拆解应从单个 cell 开始：`floor` 得到格点，`fract` 得到局部坐标，`hash` 给四角随机值，cubic/quintic 插值权重平滑，再用二维 `mix` 生成连续噪声。右侧 fBM 则展示同一函数如何通过多 octave、递减权重和旋转缩放坐标变成自然纹理。

质量边界：这是灰度信号教程，不包含材质、法线或场景；hash 也非生产级随机。手册中应把它做成可交互基础课，优先提供四角插值示意和 octave 控制练习。
