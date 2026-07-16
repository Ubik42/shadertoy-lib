# Tileable Perlin-Worley 3D

```yaml
id: 3dVXDc
name: Tileable Perlin-Worley 3D
author: piyushslayer
source_url: https://www.shadertoy.com/view/3dVXDc
local_folder: assets/love-top-1000/000180-3dVXDc-Tileable_Perlin-Worley_3D
render_sample: artifacts/render-samples/3dVXDc-Tileable_Perlin-Worley_3D.png
deep_status: reviewed_visual_and_code
```

## 简介

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

## 视觉理解

截图是一个噪声诊断面板，被蓝色竖线分成五列。左侧是 Perlin-Worley，后面三列是不同频率的 Worley FBM，最右列是通过重映射得到的云形状遮罩。它不是完整云景，而是体积云纹理生成流程的可视化。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
输入
    当前像素：二维位置，像素空间；Buffer A 与 Image 各自接收
    屏幕尺寸：二维尺寸，单位=像素
    鼠标：二维位置与按键状态，像素空间，仅纵坐标选择三维切片
    时间：标量，单位=秒，仅 Image 预览平移使用
输出
    最终颜色：RGBA，五栏噪声诊断显示，alpha=1
核心数据
    切片位置：三维位置，周期噪声空间，z 从128个离散层中选择
    Buffer A纹理：当前帧瞬时 Pass 产物；R=Perlin-Worley，GBA=低中高频Worley fBM
    Worley侵蚀量：标量，Image 中由 GBA 加权得到，未显式钳制
    云遮罩：标量，诊断用密度代理，不包含体积积分或光照

Pass/模块依赖
    Common：提供可平铺三维梯度噪声、Worley、fBM 与重映射函数
    Buffer A：读取当前像素与鼠标，生成当前帧 RGBA 噪声纹理；不读上一帧
    Image：以 repeat、linear 方式读取当前帧 Buffer A，输出五栏诊断图

顶层流程
    Buffer A:
        平面坐标 = 当前像素 / 屏幕尺寸
        [1] 切片z = floor((鼠标.y / 屏幕尺寸.y) * 128) / 128
        切片位置 = (平面坐标, 切片z)
        [2] 梯度分形 = f叠加七层可平铺三维梯度噪声(切片位置, 初始频率4, 每层倍频2, 振幅乘2^-0.85)
        云团基形 = abs(mix(1, 梯度分形, 0.5) * 2 - 1)
        [3] 低频Worley, 中频Worley, 高频Worley = f分别生成三层可平铺Worley分形(切片位置, 初始频率4、8、16)
        [4] PerlinWorley = f把云团基形从范围0..1重映射到下界低频Worley和上界1
        Buffer A纹理 = (PerlinWorley, 低频Worley, 中频Worley, 高频Worley)
    Image:
        栏坐标 = (当前像素.x / 屏幕尺寸.x) * 5
        预览坐标 = 当前像素 / 屏幕尺寸.y - 0.02 * 时间
        [5] PerlinWorley = f重复线性采样当前帧缓冲(Buffer A纹理, 0.5 * 预览坐标).r
        Worley三档 = f重复线性采样当前帧缓冲(Buffer A纹理, 预览坐标).gba
        Worley侵蚀量 = 0.625*Worley三档.x + 0.125*Worley三档.y + 0.25*Worley三档.z
        云遮罩 = f连续重映射云密度(PerlinWorley, 下界=Worley侵蚀量-1, 覆盖阈值0.85)
        灰度 = f按五栏选择PerlinWorley三档Worley或云遮罩(栏坐标)
        最终颜色 = (mix((灰度,灰度,灰度), (0,0,0.866), f生成四条栏分隔线(栏坐标)), 1)
```

### 逻辑梳理

一句话心智模型：先把一张三维可平铺云噪声切片打包进 Buffer A，再在 Image 中拆看四个通道，并把三档 Worley 合成第五栏侵蚀后的云遮罩。

1. **明确当前帧 Pass 接力。** Common 只提供函数，Buffer A 生成 RGBA 噪声纹理，Image 在同一帧读取它；没有上一帧采样或反馈。这个依赖决定四个通道是瞬时中间数据，而非随时间积累的模拟状态。
2. **选择一个离散三维切片。** Buffer A 把像素归一化为 xy，并用鼠标纵坐标从 128 个深度中选择 z，鼠标横坐标不参与计算。输出三维周期噪声位置，后续所有通道在同一切片上生成，便于逐项比较。
3. **生成低频 billowy 主形。** 已有切片位置后，七层可平铺梯度噪声以初始频率 4 叠加，绝对值再把正负起伏折叠。输出云团基形，负责大尺度体块；七层梯度查询是主形生成成本。
4. **生成三档胞状侵蚀数据。** 同一位置分别以初始频率 4、8、16 计算三份三层 Worley fBM，产出由粗到细的泡状信号。最粗一档还作为重映射下界塑造 Perlin-Worley 主体，四份结果随后打包为当前帧 `RGBA`。
5. **用不同尺度读取打包纹理。** Image 让预览坐标随时间平移，以半尺度读取 R，以全尺度一次读取 GBA，采样器使用 repeat 与 linear。输出 Perlin-Worley 和三档 Worley；尺度差让主体更大，侵蚀细节更密。
6. **合成第五栏云遮罩。** GBA 按 `0.625/0.125/0.25` 加权形成侵蚀量，它作为动态下界重映射 R，再用 `0.85` coverage 阈值压出稀疏云块。产出的只是密度代理，没有吸收、散射、阴影或沿射线积分。
7. **排成可比较的诊断图。** 前四栏依次显示 Buffer A 的 R/G/B/A，第五栏显示合成云遮罩，四条蓝色竖线分隔各阶段。最终画面直接暴露数据生产与消费关系，适合检查可平铺性和频率层级，而不是展示完整云景。

### 关键算法

**1. 鼠标选择离散深度切片。** `floor(m.y*128.0)/128.0` 把鼠标纵向位置量化为 128 档切片深度，随后与二维 `uv` 组成三维采样坐标；鼠标横坐标 `m.x` 被计算但未使用。Buffer A 的二维尺寸与 128 层并不绑定，因此这是逐帧重算一个深度平面的浏览协议，不是把 128 层同时存成实际 3D 纹理。

**2. 七层可平铺梯度 fBM。** 这里复用[多频信号叠加](../公共逻辑/多频信号叠加.md)：`perlinfbm(p, 4., 7)` 从频率 4 开始，每层频率乘 2、振幅乘 `G = exp2(-0.85) ≈ 0.555`。单次 `gradientNoise` 对立方体 8 个角各调用一次 `hash33`，所以每个 Buffer 像素共 7 次梯度噪声、56 次梯度哈希。每层都在哈希前执行 `mod(格点, freq)`，使原始 `p` 沿三个轴平移 1 后命中相同梯度；频率必须保持与格点周期一致，否则接缝会重新出现。

**3. 三档可平铺 Worley fBM。** `worleyNoise` 在当前格周围扫描 `3×3×3=27` 个候选点，比较平方距离并返回 `1-minDist`；不做平方根能降低成本，同时保留最近候选的排序。`worleyFbm` 以 `0.625/0.25/0.125` 混合三个倍频层，并对候选格编号执行周期 `mod`。Buffer A 调用该函数 3 次，即 9 次 Worley、243 次 `hash33`；连同梯度部分总计 299 次。初始频率从 4 增至 8 或 16 时，细胞更小，分别适合中、高频侵蚀，但成本不随频率变化。

**4. Perlin-Worley 主体重映射。** 源码中的 `abs(mix(1., perlinfbm, .5)*2.-1.)` 代数上等于 `abs(perlinfbm)`，把梯度噪声谷底也折成正的 billowy 团块。随后 `remap(pfbm, 0., 1., col.g, 1.)` 等价于 `低频沃利 + 云团基形*(1-低频沃利)`：低频 Worley 决定空洞底座，主形越高越靠近 1。`remap` 不钳制输入，若噪声越出预期范围就可能得到 `[0,1]` 外的值；实际 byte 缓冲和最终显示会限制可见范围。

**5. 两次纹理采样与最终 coverage。** Image 每像素只执行两次 `textureLod(..., 0.)`：`R` 使用 `uv*0.5`，`GBA` 使用 `uv`，因此主体比侵蚀层看起来更粗。最终侵蚀权重是 `0.625/0.125/0.25`，注意中高频次序与 `worleyFbm` 内部的 `0.625/0.25/0.125` 不同。第一次重映射把 `perlinWorley` 的区间 `[wfbm-1, 1]` 映射到 `[0,1]`，第二次把 `0.85` 以下压到不可见范围；阈值升高会减少云覆盖率，降低则会让第五栏更连成片。

### 难点效果怎样形成

可平铺来自“周期化格点编号”，不是在最终图像边缘做混合；云感则来自“七层梯度主形 + 绝对值折叠 + 低频 Worley 重映射 + 三档 Worley 二次侵蚀 + coverage 截断”。RGBA 只是把这些中间标量打包给 Image，并没有形成体积、光照或时间累积。

可以直接做两项删层验证。去掉 `gradientNoise` 和 `worleyNoise` 哈希前的 `mod(..., freq)` 后，五栏的局部纹理仍在，但把坐标平移一个周期或拼成重复块时会出现三轴接缝。保留 `R`、把第五栏的 `wfbm` 固定为 1 后，低频云团轮廓仍存在，但由中高频 Worley 切出的蜂窝空洞和破碎边缘会显著减少；反过来只看 `GBA`，会保留细胞纹理，却不再像有连续主体的云密度。

## 其他信息

### 可复用技巧

- 3D 噪声要可平铺，哈希取样点必须按频率周期 `mod`。
- 体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。
- 诊断 shader 应直接并排展示中间通道，方便调参。
- 鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

### 局限

- 这里展示的是噪声切片，不包含真实体积 raymarch 和光照。
- Shadertoy 只有 2D buffer，不能直接替代生产管线中的 3D texture asset。
- 频率、coverage 和 remap 阈值固定，作为云系统还需要天气图、高度剖面和光照模型。

### 教学拆解建议

- 标签建议：体积云资产、tileable 3D noise、Perlin-Worley、Worley erosion、RGBA 打包、切片诊断。
- 手册中应画出 `3D noise slice -> RGBA shape texture -> 预览列 -> 云体 raymarch 输入` 的资产链路。
- 应与完整云渲染区分：本条只负责密度纹理，不负责散射、阴影和高度天气模型。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：云、雾、烟与体积积分、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 4，定位：参考样本。

学习说明：

一个用于体积云的 tileable 3D Perlin-Worley noise 生成器和诊断视图。它把多个三维噪声通道打包到 2D buffer 的 RGBA 中，通过鼠标切换切片，展示 Perlin-Worley 主体形状和高频 Worley 侵蚀纹理如何组合成云体密度。

学习要点：
- 3D 噪声要可平铺，哈希取样点必须按频率周期 mod。
- 体积云 shape texture 可把低频 Perlin-Worley 和多频 Worley erosion 打包到 RGBA。
- 诊断 shader 应直接并排展示中间通道，方便调参。
- 鼠标切片浏览是检查 3D texture 连续性和 tile seam 的低成本方法。

练习方向：
- 先实现 tileable 3D gradient noise，专门把 hash 前的八个角点坐标按 `mod(..., freq)` 闭合；在 `z=0` 与 `z=freq` 附近做切片对比，确认边界不会跳变。
- 再实现 tileable Worley noise，对邻居 cell id 同样做周期 `mod`；把最近距离、第二近距离和 cell id 伪彩色分别显示，帮助区分“蜂窝结构”和“随机点分布”。
- 组合 Perlin fBm 与低频 Worley，做出 Perlin-Worley 主体云形；单独调 `remap` 的上下界，观察 Worley 如何把 billowy noise 挖出泡状空洞。
- 把 Perlin-Worley 主形写入 `R`，三档 Worley erosion 写入 `G/B/A`，Image pass 横向展开四个通道和最终 coverage mask，形成可调参的诊断面板。
- 做 tile seam 压力测试。分别检查 x/y/z 三个方向的首尾切片，以及 2x2x2 重复块中的连续性。3D 噪声可平铺必须三个轴都闭合，不能只看当前 z 切片。
- 用鼠标切换 128 层 z slice，重点检查 tile seam、切片连续性和 coverage 阈值；最后再把这张 shape texture 接到一个极简体积 raymarch 中，确认它只是云密度资产，不是完整云光照方案。
- 文档中记录生产化边界：Shadertoy 里用 2D buffer 模拟 3D texture，真实工程需要 3D texture、mip、weather map、高度剖面、散射和阴影。

- 增加 tileable hash inspector。显示 gradient noise 八角点、Worley 邻居 cell、`mod(..., freq)` 前后坐标、周期边界和随机点闭合情况，直接验证三轴平铺性。
- 做 3D slice browser。用鼠标/滑条切换 z slice，同时显示 x/y/z 首尾切片、2x2x2 重复块、seam 差值热力图和当前 layer index。
- 建 RGBA shape texture 面板。分别展示 Perlin fBM、低频 Worley、Perlin-Worley `R`、三档 Worley erosion `G/B/A`、coverage remap 和最终云密度 mask。
- 做云渲染边界对照。把本条生成的密度切片接到极简 raymarch 预览，同时标注缺少天气图、高度剖面、散射、阴影、mip 和真正 3D texture。
- 前端展示建议：提供 tileable-hash debugger、3D-slice/seam browser、RGBA-channel packing viewer、coverage-remap controls、minimal-cloud-density preview 和“体积云密度资产非完整云 renderer”提示。

### 二次复查记录

这条应放进“体积云形状纹理资产”章节。它的价值不是最终云景，而是把生产管线里常见的 3D cloud shape texture 拆成可观察的中间结果：Buffer A 把当前 z 切片的低频 Perlin-Worley 和三档 Worley FBM 打包到 RGBA，Image pass 再把这些通道横向展开成五列诊断视图。

可平铺性来自两个层面。`gradientNoise` 对八个角点 hash 前使用 `mod(p + offset, freq)`，`worleyNoise` 对 neighbor cell id 也使用 `mod(id + offset, freq)`，所以噪声在频率周期边界能闭合。`floor(m.y*slices)/slices` 让鼠标 y 选择 128 层中的离散 z 切片，便于检查整张 3D texture 在不同深度下是否连续。

教学上要强调 `col.r` 的生成方式：先把 Perlin fBm 变成 billowy noise，再用低频 Worley 作为重映射下界，得到内部有泡状空洞的主体云形。最后一列的 cloud mask 又用 Worley FBM 做 erosion，并用 `.85` coverage 阈值压出云团边界。它适合讲“云不是直接渲出来的，而是先设计密度场资产，再由体积 marcher 消费”。

### 质量审计记录

审计结论：这篇应归入 tileable 3D cloud-shape texture generation / Perlin-Worley RGBA packing / slice diagnostic view。它是体积云密度资产生成器，不是云体光照 renderer。

教学手册中建议强调可平铺性：`gradientNoise` 和 `worleyNoise` 都在 hash/neighbor cell 前对网格点做 `mod(..., freq)`，保证 3D 噪声在周期边界闭合；Buffer A 写当前 z slice，`r` 为 Perlin-Worley 主形，`g/b/a` 为三档 Worley FBM erosion。Image pass 横向展示 r/g/b/a 和最终 coverage mask，让读者看到云 shape texture 的每个通道如何参与。

质量边界：源码未见明确许可证。Shadertoy 里只是用 2D buffer 模拟 3D texture 切片，生产中仍需真正 3D texture、weather map、高度剖面、散射和阴影；这篇只负责密度场资产思路。
