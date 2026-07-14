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
函数 f缓冲区A(像素坐标, 分辨率, 鼠标):
    平面坐标 = 像素坐标 / 分辨率.xy
    [1] 切片坐标 = f向下取整((鼠标.y / 分辨率.y) * 128) / 128
    三维坐标 = (平面坐标.x, 平面坐标.y, 切片坐标)
    [2] 梯度分形 = f多频信号叠加(三维坐标, 0, 7, f三维可平铺梯度噪声, f倍频衰减层变换)
    云团基形 = f绝对值(f线性插值(1, 梯度分形, 0.5) * 2 - 1)
    [3] 低频沃利 = f沃利三层叠加(三维坐标, 4)
    中频沃利 = f沃利三层叠加(三维坐标, 8)
    高频沃利 = f沃利三层叠加(三维坐标, 16)
    [4] 珀林沃利 = f重映射(云团基形, 0, 1, 低频沃利, 1)
    输出缓冲 = (珀林沃利, 低频沃利, 中频沃利, 高频沃利)

函数 f图像输出(像素坐标, 分辨率, 当前帧缓冲A, 时间):
    栏坐标 = (像素坐标 / 分辨率.xy).x * 5
    预览坐标 = 像素坐标 / 分辨率.y - (0.02 * 时间, 0.02 * 时间)
    [5] 珀林沃利 = f重复线性采样(当前帧缓冲A, 预览坐标 * 0.5).r
    沃利三档 = f重复线性采样(当前帧缓冲A, 预览坐标).gba
    侵蚀量 = 0.625 * 沃利三档.x + 0.125 * 沃利三档.y + 0.25 * 沃利三档.z
    云遮罩 = f重映射(珀林沃利, 侵蚀量 - 1, 1, 0, 1)
    云遮罩 = f重映射(云遮罩, 0.85, 1, 0, 1)
    灰度 = f按栏选择(栏坐标, 珀林沃利, 沃利三档, 云遮罩)
    分隔线 = f四条平滑竖线(栏坐标, 1, 2, 3, 4)
    输出颜色 = (f线性插值((灰度, 灰度, 灰度), (0, 0, 0.866), 分隔线), 1)
```

### 逻辑梳理

1. Buffer A 先把像素归一化为二维切片坐标，并用鼠标纵坐标从 128 个离散深度中选择一个 `z`；鼠标横坐标没有参与计算。
2. Common 中的可平铺梯度噪声叠加 7 个 octave，生成低频主形；绝对值把正负起伏折成 billowy 云团信号。
3. 同一三维坐标分别以初始频率 4、8、16 计算三份三层 Worley fBM，得到由粗到细的泡状侵蚀数据。
4. 最粗 Worley 作为重映射下界抬高或压低 billowy 信号，Buffer A 再把主体和三档侵蚀量打包进 `RGBA`。这是当前帧生成的数据，不读取上一帧，也没有反馈。
5. Image pass 对 `R` 在半尺度坐标采样一次，对 `GBA` 在全尺度坐标采样一次；输入缓冲使用线性过滤和重复寻址，时间只让预览坐标平移。
6. 前四栏分别显示 `R/G/B/A`，第五栏把三档 Worley 再加权后侵蚀 `R`，并用 `0.85` coverage 重映射压出稀疏云块。
7. 最后覆盖四条蓝色分隔线，因此画面是密度纹理诊断面板，而不是带散射、阴影和体积积分的云渲染器。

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
