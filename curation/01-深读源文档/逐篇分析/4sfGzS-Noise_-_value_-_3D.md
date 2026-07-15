# Noise - value - 3D

```yaml
id: 4sfGzS
name: Noise - value - 3D
author: iq
source_url: https://www.shadertoy.com/view/4sfGzS
local_folder: assets/love-top-1000/000227-4sfGzS-Noise_-_value_-_3D
render_sample: artifacts/render-samples/4sfGzS-Noise_-_value_-_3D.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。

## 视觉理解

截图是一个灰度球体和地面噪声对照，中间有清晰竖线。左侧噪声颗粒更块状，右侧更平滑、像多层 fBm 累积后的材质。它是教学/算法对比图，不是艺术场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::格点噪声平滑重建

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
输出
    最终颜色：RGBA，单层值噪声与四层分形噪声对照
核心数据
    观察射线：单位方向，世界空间
    命中点：三维位置，世界空间
    遮蔽：权重，地面或球面的简化明暗

顶层流程
关键子过程定义
函数 f生成整数格哈希(整数格: 三维整数位置) -> 随机值<标量，范围0..1>
    压缩整数 = 3 * 整数格.x + 113 * 整数格.y + 311 * 整数格.z
    [1] 返回 f整数扰动并掩码归一化(压缩整数)

函数 f采样三维值噪声(空间坐标: 三维位置<噪声空间>) -> 噪声值<标量>
    当前格 = floor(空间坐标)
    格内坐标 = fract(空间坐标)
    平滑权重 = 格内坐标² * (3 - 2 * 格内坐标)
    对 立方体八个角偏移:
        角值[角偏移] = f生成整数格哈希(当前格 + 角偏移)
    [2] 返回 f三线性插值(八个角值, 平滑权重)

函数 f查询地面与球最近交点(射线起点: 三维位置<世界空间>, 射线方向: 单位方向<世界空间>) -> 交距<距离>, 命中点<三维位置>, 遮蔽<权重>
    最近距离 = 10000
    如果 射线与地面正向相交: 更新最近距离、命中点、地面遮蔽
    [3] 如果 射线与单位球相交 且 球交距 < 最近距离: 更新最近距离、球面遮蔽
    返回 最近距离, 命中点, 遮蔽

主流程
    屏幕坐标 = (-屏幕尺寸 + 2 * 当前像素) / 屏幕尺寸.y
    相机位置 = (2.5 * cos(0.5 * 时间), 1, 2.5 * sin(0.5 * 时间))
    观察射线 = f构造归一化相机射线(屏幕坐标, 相机位置, 目标=(0,1,0))
    交距, 命中点, 遮蔽 = f查询地面与球最近交点(相机位置, 观察射线)
    颜色 = (0.9, 0.9, 0.9)
    如果 交距 < 100:
        如果 屏幕坐标.x < 0:
            噪声值 = f采样三维值噪声(16 * 命中点)
        否则:
            [4] 噪声值 = f叠加四层旋转值噪声(8 * 命中点, 权重=(0.5,0.25,0.125,0.0625), 每层约2倍频)
        [5] 颜色 = f雾化(1.2 * 噪声值 * 遮蔽, 交距, 雾色=0.9)
    颜色 = sqrt(颜色)
    颜色 *= smoothstep(0.006, 0.008, abs(屏幕坐标.x))
    最终颜色 = (颜色, 1)
```

### 逻辑梳理

一句话心智模型：先解析求交得到球面或地面采样点，再在左半屏查询单层三维值噪声、右半屏叠加四层噪声，用同一几何直接比较尺度结构。

1. **建立观察射线。** 当前像素与绕目标旋转的相机产出世界空间单位射线，为地面和球体提供同一观察条件。
2. **解析选择命中点。** 射线分别与地面和单位球求交并保留更近正向距离，产出世界空间命中点与简化遮蔽，无需raymarch循环。
3. **重建值噪声。** 命中点落入一个三维整数格，八个角的整数哈希经平滑三线性插值，产出连续标量噪声。
4. **形成左右对照。** 左半屏在 `16*pos` 查询一次噪声；右半屏从 `8*pos` 开始旋转并约2倍升频，产出四层加权分形信号。
5. **加入表面明暗。** 所选噪声乘地面或球面的遮蔽权重，产出既显示纹理又保留几何体积感的灰度。
6. **雾化并分隔。** 灰度按交距混入浅灰雾色、做平方根校正，再在屏幕中心乘出黑线，最终输出单层与多层噪声的并排RGBA图。

### 关键算法

**1. 当前随机源与未使用通道。** `METHOD 0` 的 `hash(ivec3 p)` 用 `3、113、311` 压缩格坐标，经 Hugo Elias 风格整数扰动后取低 28 位并归一化到 `[0,1]`。整数 hash 避免浮点高频 alias 在平台间产生不同结果，但源码也明确标注它并非 production ready，压缩系数和位溢出都可能造成相关性。`METHOD 1` 的浮点 hash 与 `METHOD 2` 的 LUT 是互斥编译分支；当前声明的线性过滤、repeat 包裹 `iChannel0` 纹理只供 `METHOD 2`，当前实际采样次数为 0。

**2. 八角值的三次平滑三线性插值。** 复用[格点噪声平滑重建](../公共逻辑/格点噪声平滑重建.md)。`i=floor(x)` 是立方格编号，`f=fract(x)` 是格内位置，`f=f*f*(3-2*f)` 把每轴权重的端点斜率压到 0。八个 `hash(i+corner)` 是角标量，嵌套 `mix` 先沿 x、再沿 y、最后沿 z 重建连续值。每次 `noise` 在 `METHOD 0` 下固定执行 8 次 hash；它插值的是随机值，不像 gradient noise 那样计算方向与位移的点积。三次权重保证值和一阶导连续，但高阶导与高频过滤仍未处理。

**3. 球与平面的解析最近交点。** 平面交距是 `h=(0-ro.y)/rd.y`，仅接受 `h>0`；单位球以 `ce=ro-sc`、`b=dot(rd,ce)`、`c=dot(ce,ce)-1` 得到判别式 `b²-c`，近根为 `-b-sqrt(b²-c)`。`ro` 是射线起点，`rd` 已归一化，`sc=(0,1,0)` 是球心。球根只有小于当前平面距离时才覆盖结果，所以地面不会透过前景球。解析式成本恒定、没有停止条件，适合让教程把注意力放在噪声而非步进误差上。

**4. 左右不同的采样预算。** 左侧一次 `noise(16*pos)` 对应 8 次整数 hash；右侧固定 4 个 octave，对应 4 次 noise、32 次 hash。复用[多频信号叠加](../公共逻辑/多频信号叠加.md)：右侧振幅依次减半，坐标先乘近似正交矩阵 `m`，再分别乘 `2.01、2.02、2.03` 等略大于 2 的尺度，既分离频率又避免各层格轴完全重合。四层完全展开，没有提前停止；增加 octave 会按每层 8 次 hash 线性增费。第四次采样后的最后一次 `q=m*q*2.01` 没有后续读取，对当前颜色无影响。

**5. 遮蔽、距离雾与显示校正。** 地面遮蔽由球心方向和距离平方构造，球面遮蔽为 `0.5+0.5*nor.y`，二者都只是教学用明暗因子，不是完整环境光遮蔽。`mix(col,0.9,1-exp(-0.003*t²))` 中 `t` 是交距，距离越远越接近浅灰；随后 `sqrt(col)` 近似 gamma 提亮。中心 `smoothstep` 只画分隔线，不参与求交或噪声。

### 难点效果怎样形成

截图的左右差异由采样频谱而非两套几何造成：同一世界空间值噪声在左侧以高频单层显示，暴露立方格重建的块状颗粒；右侧用四个旋转且逐层加密的 octave 叠出低频轮廓和高频细节。解析球和平面保证命中稳定，世界空间 `pos` 采样让球面纹理不需要 UV，因此没有经纬接缝。声明的 LUT 纹理不是当前观感来源。

删层验证：删除右侧后三个累加项后，球和平面、遮蔽、雾和中心分隔线全部保留，右半也仍是连续的 3D value noise，但云状多尺度细节会退化为单层块状纹理；若保留四层却把 `m*q` 改为只乘标量，细节数量仍在，轴向格感和 octave 重合会更明显。

## 其他信息

### 可复用技巧

- 3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。
- 用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。
- integer hash 或 LUT 比早期 float hash 更跨平台稳定。
- 简单 sphere/plane raytrace 足以做材质噪声验证。

### 局限

- 源码标注 MIT License，需要保留版权和许可声明。
- 这是基础噪声算法，不是最终材质或场景。
- 分类时应作为 procedural noise reference / value noise 3D。

### 教学拆解建议

- 教学书中作为 value noise 基础页，链接到 lava、cloud、terrain 等使用噪声的条目。
- 可补 8 角点插值和 fBm 分层的基础示意。
- 前端标签建议补 value-noise-3d、integer-hash-vs-lut、fbm-comparison、mit-license。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：相机射线与解析几何求交。难度 2，定位：教程样本。

学习说明：

一个 MIT 许可的 3D value noise 教程 shader。它实现 integer hash、float hash 和 texture LUT 三种取随机 lattice 值的方法，并在球体和平面上对比单层 3D value noise 与多层 fBm 的颗粒和平滑效果。

学习要点：
- 3D value noise 的核心是八角点随机值加 smoothstep 三线性插值。
- 用一半屏显示单层、一半屏显示 fBm，是很好的噪声教学可视化。
- integer hash 或 LUT 比早期 float hash 更跨平台稳定。
- 简单 sphere/plane raytrace 足以做材质噪声验证。
- 这篇应和 2D value noise 成对学习：2D 是四角插值，3D 扩展为八角插值和三线性混合。
- `METHOD` 不只是实现细节，还反映 WebGL 旧时代 float hash 跨平台不稳定的问题。

练习方向：
- 第一阶段实现 3D lattice 坐标。用 `floor(x)` 得 cell、`fract(x)` 得局部位置，显示 cell id、局部 xyz、格子边界和切片平面。先让 3D 噪声的空间格子可见。
- 第二阶段做八角点随机值。给 cell 的 8 个角点生成随机值，把每个角点值、局部位移和对应权重分别输出；画出 2D 四角插值到 3D 八角插值的扩展示意。
- 第三阶段实现三线性插值。用 cubic smooth 权重混合 8 个角点，分别显示 x、y、z 三个方向插值的中间结果。这样能让学习者看懂 value noise 不是简单随机，而是格点随机值的平滑重建。
- 第四阶段比较随机源 METHOD。用 integer hash、float hash、texture LUT 输出同一噪声图，检查稳定性、周期性、平台风险、LUT 依赖和跨浏览器一致性。这里也是 WebGL 旧时代 float hash 风险的教材。
- 第五阶段做 sphere/plane 验证场。在解析球和平面上左半显示单层 `noise(16*pos)`，右半显示 4 octave fBM，观察颗粒、平滑、材质尺度和空间连续性。球和平面只是噪声验证载体。
- 第六阶段加入 octave 旋转。给每层 fBM 加旋转/缩放矩阵，对比不旋转时的格子方向感、轴向伪影和旋转后的自然感。把每个 octave 单独输出，避免 fBM 变成黑箱。
- 第七阶段做应用小实验。把同一个 3D value noise 用于 lava、cloud density、terrain height、bump normal 和 domain warp 输入，观察同一基础算法在不同上下文中的参数尺度。
- 第八阶段写基础算法定位。把它作为 3D value noise 参考页，和 2D value noise、2D gradient noise、simplex noise 成组学习；源码 MIT，复用需保留版权和许可。
- 增加 3D lattice inspector。显示 cell id、局部 `fract(x)`、8 个 corner、corner 随机值、cubic smooth 权重和三线性插值中间结果。
- 做 hash-method comparison。切换 integer hash、float hash、texture LUT，展示稳定性、平台风险、周期性、LUT 依赖和 WebGL 版本差异。
- 建 single-vs-fBM 面板。左侧单层 `noise(16*pos)`、右侧 4 octave fBM，逐层显示 frequency、amplitude、rotation matrix 和累计值。
- 做应用尺度实验。把同一 3D value noise 接到云密度、熔岩、地形高度、bump normal 和 domain warp 输入，记录参数尺度差异。
- 前端展示建议：提供 lattice-8-corner interpolation viewer、hash-method switcher、single-vs-fBM split preview、octave stack inspector、application-scale presets、MIT license badge 和“基础 3D value noise 教材非最终材质作品”提示。

### 二次复查记录

Noise - value - 3D 是 IQ 的 3D value noise 教程 shader，源码 MIT 许可。它不是艺术场景，而是用球和平面把单层 value noise 与多层 fBm 摆在同一画面比较。教学时应放在 procedural noise reference / 3D value noise，适合作为其他复杂噪声条目的基础前置。

源码提供三种随机 lattice 取值方法：`METHOD==0` 是 WebGL 2 integer hash，`METHOD==1` 是旧式 float hash，`METHOD==2` 是 texture LUT。注释明确指出 float hash 在 WebGL 1 时代常用，但会因平台、浏览器、驱动和 GPU 组合产生不同 aliasing；integer hash 或 LUT 更稳定。这段历史解释对学习很重要，因为很多旧 shader 的噪声差异并不是公式写错，而是随机源不跨平台。

`noise(vec3 x)` 的主体是标准 3D value noise：`i=floor(x)` 找到 lattice cell，`f=fract(x)` 得到局部坐标，再用 `f*f*(3-2*f)` cubic smooth，最后对 8 个角点随机值做三线性插值。METHOD 2 的 LUT 版使用 `i.xy + vec2(37,17)*i.z` 把 3D lattice 映射到 2D texture，并利用 RG 通道减少采样。

画面构造也很适合教学。球和平面用解析 raytrace，不让 raymarch 复杂度干扰噪声观察；左半屏 `p.x<0` 显示单次 `noise(16*pos)`，颗粒和格点感更明显；右半屏把 `q=8*pos` 经矩阵 `m` 旋转后叠 4 层 fBm，权重从 0.5 到 0.0625，显示多频累积如何变成更自然的材质纹理。中间竖线由 `smoothstep(...abs(p.x))` 明确分割。

### 质量审计记录

审计结论：这篇应归入 foundational 3D value noise / hash method comparison。它是基础教程，不是最终材质作品；球和平面只是噪声比较载体。

教学手册中建议作为噪声章节前置页：`METHOD` 对比 integer hash、float hash 和 texture LUT；`noise(vec3)` 先取 cell 的 8 个 lattice corner，再用 `f=f*f*(3-2*f)` 做 cubic smooth 三线性插值。左半屏单次 `noise(16*pos)` 暴露格点颗粒，右半屏用矩阵旋转和 4 层 fBm 展示多频累积如何变自然。注释里关于 WebGL 1 float hash 平台差异的说明很重要，应保留。

质量边界：源码为 MIT License，复用需要保留版权和许可声明。前端标签应把它放入基础算法/教程，不要按灰球材质或场景作品排序。
