# Copper / Flesh

```yaml
id: WljSWz
name: Copper / Flesh
author: tdhooper
source_url: https://www.shadertoy.com/view/WljSWz
local_folder: assets/love-top-1000/000223-WljSWz-Copper_Flesh
render_sample: artifacts/render-samples/WljSWz-Copper_Flesh.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

## 视觉理解

截图呈现为一大片柔和的铜色、肉色和青绿色云纹表面，没有明显头部轮廓。根据源码功能，这可能是当前视角/模式下的 close material view 或体位移表面局部，而不是完整头像展示。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::立方体贴图中的三维体数据分页
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进

函数 f生成位移纹理(像素坐标, 噪声纹理, 键盘状态):
    平面点 = f归一化并校正宽高比(像素坐标)
    a = (f九层分形噪声(平面点), f九层分形噪声(平面点 + 1))
    b = (f九层分形噪声(平面点 + 4 * a), f九层分形噪声(平面点))
    [1] c = f按L键选择周期域扭曲或平移域扭曲(平面点, b, 时间)
    标量 = f九层分形噪声(平面点 + b + c)
    输出 f把标量和c映射为紫橙蓝位移纹理(标量, c)

函数 f烘焙头部体距离(立方体面方向, 像素坐标, 上一帧缓存):
    面编号 = f由方向选择立方体面(立方体面方向)
    上帧值 = f采样上一帧同方向(上一帧缓存)
    如果 当前帧编号 > 2 且 上帧值.r != 0: 输出 上帧值
    [2] 四个体坐标 = f把当前面与8乘2图块地址映射到四个RGBA切片(面编号, 像素坐标)
    对 四个体坐标分别计算 f程序头部距离场()
    输出 四个距离到RGBA

函数 f读取头部体距离(模型点):
    镜像点 = f把模型点折到负x半边并变换到缓存空间(模型点)
    如果 主追踪模式 且 镜像点在缓存包围盒外: 返回 包围盒距离
    [3] 下切片地址, 上切片地址, 插值权重 = f三维点编码到立方体面图块通道(镜像点)
    下值 = f采样立方体贴图(下切片地址.方向)[下切片地址.通道]
    上值 = f采样立方体贴图(上切片地址.方向)[上切片地址.通道]
    返回 f线性混合(下值, 上值, 插值权重)

函数 f查询位移头部(世界点, 是否主追踪):
    模型点 = f应用时间和鼠标旋转并下移(世界点)
    基础距离 = f读取头部体距离(模型点)
    如果 基础距离 < 0.1 且 不在缓存包围盒外:
        位移 = f球面聚焦投影采样BufferA(模型点)
        如果 是否主追踪: 更新全局位移值
        [4] 基础距离 += (f绝对值(位移 - 0.1) - 0.1) * 0.03
    返回 基础距离

函数 f渲染像素(像素坐标):
    肉质模式 = f读取键盘F键(); 射线 = f生成正视相机射线(像素坐标, 鼠标缩放)
    行进距离 = 0; 上次距离 = 0; 背景 = 否; 开启主追踪模式
    最多循环 600 次:
        行进距离 += 上次距离 * 0.5
        采样点 = 射线.起点 + 行进距离 * 射线.方向
        上次距离 = f查询位移头部(采样点, 是)
        如果 f绝对值(上次距离) < 0.0001: 结束循环
        如果 行进距离 > 5: 背景 = 是; 结束循环
    关闭主追踪模式
    如果 不是背景:
        法线 = f六次位移距离差分(采样点)
        遮蔽 = f五次法线方向采样(采样点, 法线)
        [5] 阴影 = f最多32步灯向软阴影(采样点, 灯方向, 0.01, 0.5)
        如果 肉质模式: 材质 = f按全局位移值混合肉色暗红孔洞色()
        否则: 材质 = f采样外部环境立方体贴图并叠铜绿(反射方向, 全局位移值)
        颜色 = f组合材质漫反射环境光背光菲涅耳和高光(材质, 遮蔽, 阴影)
    [6] 输出 f叠暗角并做幂次伽马校正(颜色)
```

### 逻辑梳理

1. Common 把每个 cubemap face 切成 `8×2` 图块，并把 6 个面、4 个 RGBA 通道合成 `6×4×8×2=384` 个 z 切片；`texToSpace` 用于写入，`spaceToTex/mapTex` 用于读回。
2. Cube A 把当前 texel 的 RGBA 分别解释为四个不相邻 z 切片，对每个位置调用大型 `mHead` 程序 SDF。第 3 帧后只要回读红通道非零就复用整个 texel，形成静态头部体缓存。
3. Buffer A 从 `iChannel0` 噪声纹理生成域扭曲 fBm，`L` 键在周期循环与持续平移之间切换；其 RGB 同时驱动背景扰动、近表面位移和材质分区。
4. Image 的 `mHead` 先做 x 对称折叠和缓存空间变换；主追踪时先用盒距离跳过缓存范围外区域，盒内则读取相邻两个 z 切片，xy 方向依靠 cubemap 线性过滤，z 方向手动插值。
5. `map` 只在基础距离小于 0.1 时采 Buffer A，把投影纹理变成带孔边脊线的距离位移。主射线最多 600 步、每次只走上次距离的一半，以 `abs(d)<0.0001` 或距离超过 5 结束。
6. 命中后关闭主追踪模式，防止法线、AO、阴影查询改写 `g_disp`；六次差分重建位移法线，5 点 AO 和最多 32 步软阴影提供遮蔽，F 键再选择肉质调色或外部环境反射铜材质。

### 关键算法

**1. 高成本域扭曲位移页。** `pattern` 实际调用 7 次 `fbm`：`a` 两次、`b` 两次、`c` 两次、最终标量一次；其中 `b.y=fbm(st)` 与 `a.x` 数学相同却未复用。每次 `fbm` 固定 9 个 octave，每个 value noise 读取噪声纹理 4 次，因此 Buffer A 每像素最坏 252 次二维纹理采样。L 键只改变 `c` 的周期坐标，未改变这一预算。

**2. 384 切片的 cubemap 写入协议。** 本例完整接入 [立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)。`texToSpace` 按“face→channel→图块 y→图块 x”线性编号 z，`mainCubemap` 一次把四个 channel 对应的体坐标送入复杂 `mHead`。缓存条件是逐 texel 的 `lastFrame.x!=0 && iFrame>2`；合法 SDF 恰为 0 的 texel 可能继续重算，而且是否复用整个 RGBA 只由红通道决定。

**3. 两次 cubemap 读取重建连续场。** `spaceToTex` 把归一化三维点反解为 face、`8×2` 图块、图块内 xy 和 channel；`mapTex` 对 z 的 floor/ceil 各采一次并线性混合，所以一次盒内 `mHead` 固定 2 次 cubemap 读取，而不是公共三线性方案的 8 次。xy 连续性依赖输入 sampler 的 linear filter，图块边缘可能串页；`MIRROR` 只把 x 钳到 `[-.95,.95]` 缓解镜像切口出血。

**4. 近表面位移与欠步进。** Image 采用 [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的主骨架，但 `abs(disp-.1)-.1` 会产生高频凹槽，基础体缓存又分辨率有限，因此每步只推进 `0.5*d`。`calcDisplacement` 不是三向投影，而是围绕可见正面建立聚焦球面角坐标，每次近表面 `map` 采 1 次 Buffer A。600 步耗尽没有把 `bg` 设为真，故仍会把最后采样点当命中着色，这是明确边界。

**5. 灯向软阴影与全局状态隔离。** `softshadow` 接入 [距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)：从 `t=.01` 起最多 32 次更新 `min(res,10*h/t)`，按 `t+=h` 推进，在 `res<.0001` 或 `t>.5` 时停止。主 march 期间 `calcDisplacement` 更新 `g_disp`，随后 `isMapPass=false`，法线 6 次、AO 5 次和阴影最多 32 次 `map` 不再覆盖材质信号。最坏后处理新增 43 次场查询，每次在模型内含 2 次 cubemap 读取并可能再采一次 Buffer A。

**6. 铜与肉共享几何、分离材质。** 肉质模式完全由 `g_disp` 的区间混合浅肉色、暗红和孔洞黑，不读取外部环境；铜模式对 `reflect(rd,nor)` 采 `iChannel1`，再按同一位移信号加入青绿铜锈。两者共享 AO、软阴影、四项直接/环境光和高光。背景也采 Buffer A 的 rb 扭曲渐变，因此关闭位移页会同时改变表面和背景，而不只是微细节。

### 难点效果怎样形成

第一层是低分辨率但可连续读取的头部体 SDF，它承担稳定轮廓并把昂贵五官建模从每步计算搬到 Cube A。第二层是 Buffer A 的九层、双重域扭曲 fBm，经正面聚焦球面投影只在离表面 0.1 内改距离，形成肉孔、熔蚀和脊线。第三层重新以位移后的 `map` 求法线、AO 与阴影，让纹理不只改颜色，也进入轮廓附近和遮蔽。最后同一个 `g_disp` 分别驱动血肉色带或铜绿，并由外部环境 cubemap 给铜模式提供反射。

移除 `d += ds*.03` 后，缓存头部轮廓和基础光照仍在，但表面孔洞、脊线以及由它们引起的法线和阴影全部消失；只把 `NORMAL_STEPS` 从 6 降到 2 会让位移仍改轮廓，却出现方向偏置的法线；关闭 Cube A 缓存并在 Image 每次直接调用程序 `mHead`，结果语义接近但最多 600 步加法线/遮蔽的成本不可接受；把 `mapTex` 的 z 插值替换成最近邻会出现切片台阶和法线分层。

## 其他信息

### 可复用技巧

- cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。
- 体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。
- `mapTex` 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。
- 按键切换材质/纹理 loop 对材质研究很有价值。

### 局限

- 源码中未看到明确许可声明。
- 本地截图没有清晰显示完整头部，应补充其他相机/按键状态截图。
- 这个样本应归为 volume-SDF material experiment，而不是普通抽象纹理。

### 原有教学记录

这是一个“把 polymesh/SDF 烘成体数据再做体位移”的复杂实验。Cube A 用 `mHead` 在 cubemap 各面写入头部 SDF 体数据，Common 提供 cubemap face 与 3D 空间之间的 `texToSpace`、`spaceToTex` 和 `mapTex`。Image pass 再通过 `mHead` 从 cubemap 读取头部距离场。

`calcDisplacement` 用 fBm/纹理在模型可见区域制造细节位移，`map` 会在靠近头部表面时把位移叠回距离。`calcNormal` 多步采样位移后的距离场，`softshadow` 和 `calcAO` 增加光照层次。按描述可用 `f` 切换 flesh 版本，`l` 关闭 texture loop，鼠标点击 closeup。这个 shader 的重点是体数据 SDF 与表面位移材质，而不是截图中的抽象色块。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。

学习说明：

一个用 cubemap 存储 3D SDF 体数据的铜/肉质头像材质实验。它先在 Cube pass 中生成头部距离场，再在 Image pass 中读取体数据、叠加 fBm 表面位移、重算法线、AO 和软阴影，并支持铜质与 flesh 模式切换。

学习要点：
- cubemap 可以被当作简化 3D texture，用来存储可 raymarch 的 SDF 体数据。
- 体数据模型可在渲染时继续叠加程序位移，得到比原始 SDF 更丰富的表面。
- mapTex 需要处理 cubemap face 接缝和镜像裁剪，否则体数据会出血。
- 按键切换材质/纹理 loop 对材质研究很有价值。
- 完整管线是“程序 SDF 头部 -> cubemap 体缓存 -> 近表面位移 -> 重新求法线/遮蔽/材质”，不是单一抽象纹理。

练习方向：
- 第一阶段先画数据地址图。把 cubemap 的 6 个面、每个面的子块、RGBA 四个通道和 z slice 之间的关系画出来，标注 `texToSpace` 与 `spaceToTex` 的正反映射。这个图比直接看复杂头像 SDF 更重要，因为核心能力是把 cubemap 当伪 3D texture。
- 第二阶段做一个极小测试体缓存。先用球、圆角盒或简单 logo SDF，在 Cube pass 中写入低分辨率距离值，再在 Image pass 中读回并 raymarch。用切片调试图确认写入和读取坐标一致，再进入复杂模型。
- 第三阶段实现 `spaceToTex`/`mapTex` 读回流程。加入 z 向线性插值，专门检查 cubemap face seam、镜像方向、边界 clamp 和采样出血。可以用棋盘体数据或坐标色体数据测试映射错误，而不是直接用头像这种难判断的形体。
- 第四阶段把昂贵 procedural SDF 烘焙成体数据。先计算一次复杂形体距离，再复用上一帧或缓存数据，比较每帧重算与体缓存读回的成本差异。这个练习对应“程序 SDF -> 体数据缓存”的生产思路。
- 第五阶段在近表面叠加 fBM/domain-warp displacement。比较原始体缓存、位移后表面、重新计算法线、AO 和 soft shadow 的差异，记录位移对轮廓、孔洞、遮蔽和材质信号的影响。
- 第六阶段切换 copper/flesh 两套材质，并可视化 `g_disp`、厚度、遮蔽值或粗糙度来源。最终文档应把管线写成“程序 SDF 头部 -> cubemap 体缓存 -> 近表面位移 -> 重新求法线/遮蔽/材质”，而不是按抽象纹理来学。
- 增加 cubemap-as-volume atlas viewer。显示 6 个 face、子块布局、RGBA 通道、z slice、`texToSpace`/`spaceToTex` 正反映射和 seam 风险。
- 做 Cube pass baking 面板。复杂 `mHead` 程序 SDF、四切片 RGBA 写入、上一帧复用、体缓存距离值和单帧重算成本对照。
- 建 `mapTex` 读回调试。3D 点、cubemap 采样方向、通道选择、z 线性插值、face seam、mirror/clamp 和坐标色测试体逐项显示。
- 做 displacement/material pipeline。原始体 SDF、Buffer A fBM/domain-warp、近表面位移、重算法线/AO/soft shadow、copper/flesh 材质和 `g_disp` 信号逐层显示。
- 前端展示建议：提供 cubemap-volume layout diagram、baked-SDF slice viewer、mapTex sampler debugger、displacement-material layer peel、preview-limited badge 和“体数据管线非普通抽象纹理”提示。

### 二次复查记录

Copper / Flesh 的学习价值在于它绕过了 Shadertoy 没有 3D texture 写入的限制。Common 把 cubemap 的 6 个面、每个面的 8x2 子块、以及 RGBA 四个通道合起来，当成一个单通道体纹理来用。`texToSpace` 负责把 cubemap 像素和通道映射到 3D 体素坐标，`spaceToTex` 反向把 3D 点转换成 cubemap 采样方向和通道，`mapTex` 再做 z 向线性插值。

Cube pass 的职责是“烘焙模型”。源码里 `mHead` 用大量 ellipsoid、capsule、cone、box、smooth min/max 组合出头部、嘴唇、鼻子、眼睑、耳朵等 SDF 结构，然后 `mainCubemap` 把四个体素切片的距离值一次写到 RGBA。写入后如果上一帧已有非零值就复用，避免每帧重新计算复杂头部 SDF。这是把昂贵 procedural model 转成可缓存体数据的典型做法。

Image pass 再把这个体数据当作被 raymarch 的模型。`mHead` 从 cubemap 读取基础 SDF，靠 `calcDisplacement` 把 Buffer A 生成的 fbm/domain-warp 纹理投到可见表面附近，并把位移加回距离场。命中后重新采样法线、AO、soft shadow；铜模式用反射 cubemap 和青铜色混合，flesh 模式则根据全局位移量 `g_disp` 调肉色、暗红和孔洞边缘。

这个 shader 的独特亮点不是“头像长得像不像”，而是完整展示了“程序 SDF -> 体数据缓存 -> 体位移材质 -> 重新光照”的生产链。迁移时可以把 cubemap 体纹理工具单独抽出来，用来缓存任何昂贵 SDF、距离场 logo、扫描体素或低分辨率 collision field；材质层则可以换成岩石、腐蚀金属、皮肤、珊瑚或黏菌表面。

### 质量审计记录

审计结论：这篇应归入 volume-SDF cache / cubemap-as-3D-texture / displaced material pipeline。截图当前像纹理云图，但学习价值在于 Common、Cube A、Buffer A、Image 四段组成的体数据生产链。

教学手册中建议按数据流拆：Common 的 `texToSpace`/`spaceToTex`/`mapTex` 把 6 面 cubemap、子块和 RGBA 通道拼成可读写的伪 3D texture；Cube A 用复杂 `mHead` 程序 SDF 烘焙头部体距离，并通过上一帧复用避免重复计算；Buffer A 生成 fbm domain-warp 纹理；Image 从 cubemap 读取 `mHead`，在近表面用 `calcDisplacement` 叠位移，再重新求法线、AO、soft shadow 和铜/肉材质。

质量边界：源码未见明确许可证，且引用 Arnold volume displacement 文章、bp Turbulence、Morgan McGuire noise、IQ/其他 SDF 工具。前端截图应标注“当前预览不代表完整头部形态”，教学书中要把它放在系统管线章节，而不是按抽象纹理归类。
