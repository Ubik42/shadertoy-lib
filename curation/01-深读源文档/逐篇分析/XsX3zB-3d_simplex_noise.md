# 3d simplex noise

```yaml
id: XsX3zB
name: 3d simplex noise
author: nikat
source_url: https://www.shadertoy.com/view/XsX3zB
local_folder: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise
thumbnail: assets/love-top-1000/000147-XsX3zB-3d_simplex_noise/thumbnail.jpg
render_sample: artifacts/render-samples/XsX3zB-3d_simplex_noise.png
deep_status: reviewed_visual_and_code_mit_noise_reference
```

## 简介

MIT 许可的 3D simplex noise 教学 shader。它完整实现 `random3`、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。

## 视觉理解

本地截图是灰度噪声教学对照图：左侧约 60% 宽度显示高频 3D simplex noise 的颗粒纹理，右侧显示多 octave fractal simplex 的云雾状低频纹理，中间有一条黑色竖线分割。画面本身不追求艺术效果，而是把基础 simplex 与 fBM 版本并排展示。

源码顶部说明这是 3D Simplex Noise 的注释版实现，并列出多个相关噪声 shader 链接。它更适合作为“算法参考条目”，不是视觉成品条目。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

函数 f随机梯度(格顶点):
    相位 = 4096 * f正弦(f点积(格顶点, (17, 59.4, 15)))
    [1] 返回 f依次取小数分量(相位) - 0.5

函数 f三维单纯形(位置):
    [2] 倾斜格 = f向下取整(位置 + f点积(位置, (1/3, 1/3, 1/3)))
    局部点 = 位置 - 倾斜格 + f点积(倾斜格, (1/6, 1/6, 1/6))
    [3] 第一阶顶点, 第二阶顶点 = f按局部坐标排序(局部点)
    四个顶点 = (倾斜格, 倾斜格 + 第一阶顶点, 倾斜格 + 第二阶顶点, 倾斜格 + 1)
    四个局部向量 = f反倾斜到四顶点(局部点, 第一阶顶点, 第二阶顶点, 1/6)
    对 顶点号 = 0 到 3:
        距离平方 = f点积(四个局部向量[顶点号], 四个局部向量[顶点号])
        [4] 衰减[顶点号] = f幂(f最大值(0.6 - 距离平方, 0), 4)
        梯度投影[顶点号] = f点积(f随机梯度(四个顶点[顶点号]), 四个局部向量[顶点号])
    [5] 返回 52 * f求和(衰减 * 梯度投影)

函数 f四层分形(位置):
    [6] 返回 f多频信号叠加(位置, 4, f三维单纯形, f逐层旋转倍频)

函数 f主图像(输出颜色 O, 当前像素坐标 F):
    平面坐标 = F / iResolution.x
    三维坐标 = (平面坐标.x, 平面坐标.y, 0.025 * iTime)
    如果 平面坐标.x <= 0.6:
        噪声值 = f三维单纯形(32 * 三维坐标)
    否则:
        噪声值 = f四层分形(8 * 三维坐标 + 8)
    [7] 分隔遮罩 = f平滑阶跃(0, 0.005, f绝对值(0.6 - 平面坐标.x))
    灰度 = (0.5 + 0.5 * 噪声值) * 分隔遮罩
    O = (灰度, 灰度, 灰度, 1)
```

### 逻辑梳理

1. 单个 Image pass 把像素横纵坐标都除以屏幕宽度，保持噪声在两个屏幕方向上的尺度一致；工程没有纹理输入或反馈通道。
2. 时间乘 `0.025` 后作为第三维坐标缓慢推进，因此画面是连续穿过固定 3D 噪声体，而不是逐帧重新随机。
3. 每次 `simplex3d` 先把采样点倾斜到 simplex 格，定位所在四面体，并按局部坐标大小选出该四面体的四个顶点。
4. 四个顶点各生成一条伪随机梯度，梯度与顶点到采样点的局部向量点积，再乘紧支撑的四次衰减。
5. 左侧以 `32` 倍坐标只查询一次 simplex，显示细密的单尺度颗粒；每像素固定评估 4 个 surflet。
6. 右侧以 `8` 倍起始坐标叠加 4 个旋转 octave，实际调用 4 次 simplex、评估 16 个 surflet，得到低频主体叠高频细节的云雾。
7. `x=0.6` 附近的窄 smoothstep 遮罩把灰度压到黑色，明确分隔两种算法预览，最终只输出灰度和不透明 alpha。

### 关键算法

**1. 三维哈希梯度。** 伪代码中的 `[1]` 对应 `random3`。格顶点先投影到常量方向，再由正弦和连续缩放后的 `fract` 生成三个 `[0,1)` 分量，最后减 `0.5` 得到 `[-0.5,0.5)` 内的向量。这个向量是 surflet 的伪随机梯度，但源码没有把它归一化，所以方向和长度都会影响局部贡献；优点是便宜，边界是统计均匀性和大坐标精度有限。

**2. 倾斜与反倾斜定位格单元。** 伪代码中的 `[2]` 使用 `F3=1/3`、`G3=1/6`：

```glsl
vec3 s = floor(p + dot(p, vec3(F3)));
vec3 x = p - s + dot(s, vec3(G3));
```

`p` 是原始三维位置，`s` 是倾斜格中的整数单元，`x` 是反倾斜后相对单元原点的局部向量。倾斜变换把立方坐标中的比较问题改写成 simplex 晶格定位，使一个 3D 单元只需处理四面体的 4 个顶点，而不是规则立方体的 8 个角。

**3. 无分支确定四面体顶点顺序。** 伪代码中的 `[3]` 对应 `step` 与分量轮换：

```glsl
vec3 e  = step(vec3(0.0), x - x.yzx);
vec3 i1 = e*(1.0 - e.zxy);
vec3 i2 = 1.0 - e.zxy*(1.0 - e);
```

`x` 的三个分量表示采样点沿三轴越过四面体阶梯的先后关系；`i1` 与 `i2` 是从单元原点走向第二、第三个顶点的 0/1 偏移。这个排序替代六种显式分支，固定产出 `s`、`s+i1`、`s+i2`、`s+1` 四个顶点。

**4. 四次紧支撑衰减。** 伪代码中的 `[4]` 对四个局部向量分别计算：

```text
权重_i = max(0.6 - ||x_i||², 0)^4
```

`||x_i||²` 是采样点到第 `i` 个 simplex 顶点的距离平方，`0.6` 定义 surflet 的支撑范围。范围外权重严格为 0，范围内四次方让贡献在边缘平滑衰减并让近顶点区域主导。源码没有数据相关循环停止，四个 surflet 始终全部计算。

**5. 梯度投影合成单层噪声。** 伪代码中的 `[5]` 把每个随机梯度 `g_i` 与局部向量 `x_i` 点积，得到带正负方向的局部坡度，再计算 `52 * Σ(w_i * dot(g_i,x_i))`。`52` 是经验幅度缩放，使结果大致落入便于后续映射的范围；它不是概率归一化保证。单次 `simplex3d` 固定调用 `random3` 四次，最终值经过 `0.5+0.5*value` 映射到灰度显示区间。

**6. 旋转 octave 的四层分形。** 伪代码中的 `[6]` 复用[多频信号叠加](../公共逻辑/多频信号叠加.md)。本例不是循环，而是展开为四项：频率为 `1、2、4、8`，权重为 `0.5333333、0.2666667、0.1333333、0.0666667`，总和约为 1；前三层分别乘 `rot1/rot2/rot3`，第四层不旋转。倍频增加细节，减半权重保持低频主导，不同旋转则避免各 octave 的方向纹理反复对齐。

**7. 比较画面的分支与分隔线。** 伪代码中的 `[7]` 使用 `p.x<=0.6` 选择单层或四层分形，再把 `abs(0.6-p.x)` 送入宽度 `0.005` 的 smoothstep。距离分界正中为 0，离开约屏宽 0.5% 后恢复为 1，因此它不是额外几何 Pass，而是直接把两侧灰度乘出一条窄黑缝。左侧每像素 1 次 simplex，右侧 4 次；分支互斥，不会同时计算两边。

### 难点效果怎样形成

**连续动画来自 3D 切片。** 屏幕 `xy` 固定，时间只推进 `z`，相邻帧采样的是同一三维函数中相邻切片，所以斑块会连续形变。若把第三维改成逐帧哈希，空间纹理仍在，时间连续性会消失并产生闪烁。

**右侧的云感不是另一种噪声核。** 两侧都调用同一个 `simplex3d`；差别是右侧将四种尺度、方向和振幅相加。低频层给大块明暗，高频层补边缘细节，octave 旋转负责压低轴向重复。

**删层验证。** 把 `simplex3d_fractal` 只保留第一项后，右侧仍保留连续的 simplex 斑块和时间运动，但云雾的多尺度层次会退化成单一颗粒；保留四层却移除 `rot1/rot2/rot3` 后，频率层次仍在，多个 octave 的方向性更容易重合成轴向纹理。把 `w^4` 改成常量则会让远顶点贡献跨越支撑边界，原本平滑局部的 surflet 拼接被破坏。

**算法边界。** 这是一份无导数、非平铺、未带限的基础实现。右侧高频最高到起始坐标的 8 倍 octave，缩小显示或继续加层时会混叠；它也不是体积渲染，画面只是 3D 标量场的一张二维时间切片。

## 其他信息

### 可复用技巧

- 3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。
- 每个 octave 使用不同旋转矩阵，可以降低 fBM 中的轴向条纹。
- 将时间作为第三维输入，比直接平移 2D noise 更容易获得连续动画。
- 教学/库函数类 shader 应保留注释和测试画面，方便在后续项目中直接验证移植是否正确。

### 局限

- 这是算法参考，不含 band-limiting、derivative 输出、tileable 版本或 4D 扩展。
- 原文说明该 vec4 surflet 写法不能直接扩到 4D，因为 4D simplex 需要 5 个 surflet。
- 右侧 fBM 只是 4 octave 示例；实际地形/云需要按频率、振幅和 domain warp 重新调参。
- 源码为 MIT License，复用时保留版权与许可说明。

### 当前代码阅读

这是 single image pass 的 3D simplex noise reference，源码注释完整，已声明 MIT License。核心算法是把 3D 点 skew 到 simplex lattice，选择当前四面体的 4 个 surflet，计算梯度点积和衰减权重，最后求和。

关键路径：

- `random3(c)` 用 hash 生成落在 `[-0.5,+0.5]^3` 的伪随机梯度向量。
- 常量 `F3=1/3`、`G3=1/6` 是 3D simplex skew/unskew 参数。
- `simplex3d(p)` 先计算 skewed cell `s` 和局部坐标 `x`，再用 `step()` 决定四面体内的 `i1` / `i2` 顶点顺序。
- 四个 surflet 的相对坐标 `x/x1/x2/x3` 分别计算 `w=max(0.6-dot(x,x),0)`，再做四次方衰减。
- 每个 surflet 将 `random3(vertex)` 与局部向量 dot，乘以 `w^4` 后求和，最后乘 52 归一到可用范围。
- `simplex3d_fractal(m)` 叠加 4 个 octave，并对前三个 octave 使用不同旋转矩阵，降低方向性 artifact。
- `mainImage()` 左侧显示 `simplex3d(p3*32.0)`，右侧显示 `simplex3d_fractal(p3*8.0+8.0)`，`iTime` 作为 z 轴推进让纹理随时间流动。

这个样本适合学习“无纹理程序噪声函数”的可移植写法，尤其适合给地形、云、烟、材质扰动和 domain warp 当基础模块。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 和 `Noise - value - 2D`、`Noise - gradient - 2D`、`Noise Lab (3D)` 一起整理为程序噪声索引页。
- 增加一份“simplex vs value vs gradient vs voronoi”中文对照表。
- 在知识库里标记为可复用算法模块，而不是只按视觉主题归类。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：读 ShaderToy 工程、拆函数与调试。难度 2，定位：教程样本。

学习说明：

MIT 许可的 3D simplex noise 教学 shader。它完整实现 `random3`、skew/unskew、四面体 surflet 权重和 4 octave fractal simplex，对比展示基础 simplex 与旋转 octave fBM，是程序噪声模块的基础参考。

学习要点：
- 3D simplex 的关键是 skew 到 simplex lattice，再只评估 4 个 surflet，比规则网格梯度噪声更适合高维扩展。
- 每个 octave 使用不同旋转矩阵，可以降低 fBM 中的轴向条纹。
- 将时间作为第三维输入，比直接平移 2D noise 更容易获得连续动画。
- 教学/库函数类 shader 应保留注释和测试画面，方便在后续项目中直接验证移植是否正确。

练习方向：
- 第一阶段可视化 `random3`。显示三维梯度方向、长度分布、hash 重复周期和轴向偏差，确认随机梯度没有明显偏轴。这个函数是后续噪声质量的根。
- 第二阶段推导 skew/unskew。把 `F3/G3` 的坐标变换画出来，显示当前点所在 simplex 四面体、四个顶点、局部 offset 和顶点顺序。先理解 lattice 结构，再看公式。
- 第三阶段拆四个 surflet。分别显示每个 surflet 的 `w^4` 权重、梯度点积、贡献值和最终加权求和，理解 3D simplex 为什么只评估 4 个顶点，而不是规则网格的 8 个角。
- 第四阶段做时间维动画。把时间作为第三维 z 推进噪声，并和直接平移 2D noise、逐帧随机噪声做对比，观察连续性、速度感和形变稳定性。
- 第五阶段实现 fractal simplex。叠 4 octave，每层加入不同旋转矩阵和振幅衰减，输出单 octave、全部叠加、无旋转叠加和旋转叠加对照，观察轴向 artifact 如何降低。
- 第六阶段归档为算法模块。把它和 value noise、gradient noise、Voronoi、4D/simplex 扩展做对照表；标注当前 MIT 版本没有 derivative、tileable、band-limiting 或 4D 扩展，适合作为基础可复用节点。
- 增加 simplex 单元切片视图。在 2D 截面上画出 skew 后的格线、所在四面体投影、四个 surflet 顶点和当前点局部 offset，让公式有几何对应物。
- 做梯度质量统计。采样大量 `random3` 输出，显示长度分布、方向分布、均值偏移和重复周期，帮助判断 hash 梯度是否适合后续云、烟、材质扰动。
- 做 fBM 参数矩阵。横轴为 octave 数，纵轴为 lacunarity/gain，分别记录平滑云雾、颗粒噪声、条纹 artifact 和过度高频四类表现。
- 做下游用途测试。把同一 simplex 输出接入高度场、体积密度、domain warp 和颜色扰动四个小 demo，说明算法模块如何流入不同视觉类型。
- 前端学习页建议把它标为 MIT 可复用算法卡，提供“公式讲解 / surflet 分解 / fBM 对照 / 下游应用”四页，而不是只展示灰度噪声截图。

### 二次复查记录

这篇应放在“程序噪声算法模块”的核心位置。它不是展示某种材质，而是提供一个带注释的 3D simplex noise 实现：`random3` 生成梯度，`F3/G3` 做 skew/unskew，`simplex3d` 找到所在四面体，评估 4 个 surflet 的梯度点积与衰减权重。

与 2D value/gradient noise 相比，simplex 的教学重点是 lattice 结构变化。规则方格噪声在高维会采更多角点，而 3D simplex 只评估 4 个四面体顶点，结构更适合扩展到三维动画、体积和 domain warp。右侧 `simplex3d_fractal` 再展示了 octave 旋转如何降低方向性 artifact。

它还应该被前端标成“可复用算法参考”。很多 shader 的烟、云、墨迹、电弧都引用或改写 simplex noise；把这篇作为来源节点，有助于后续教学手册解释噪声函数如何流入各种视觉效果。

### 质量审计记录

审计结论：这是 MIT 许可的 3D simplex noise 算法参考条目，应作为程序噪声索引中的基础模块，而不是按灰度纹理缩略图归类。它是后续烟、云、墨迹、电弧和 domain warp 的可复用来源节点。

教学拆解应从 lattice 结构讲：`F3/G3` 将 3D 点 skew/unskew 到 simplex 四面体格，`step` 决定当前四面体的四个 surflet，`random3` 给顶点梯度，局部向量与梯度点积后乘 `w^4` 衰减求和。右侧 `simplex3d_fractal` 再展示 octave 旋转和 fBM 组合。

质量边界：这是无导数、非 tileable、非 band-limited 的教学实现；右侧 fBM 只是示例参数。手册中应与 value noise、gradient noise、Voronoi、4D/simplex 扩展建立对照表。
