# Buffer pass bloom

```yaml
id: lsBfRc
name: Buffer pass bloom
author: robobo1221
source_url: https://www.shadertoy.com/view/lsBfRc
local_folder: assets/love-top-1000/000154-lsBfRc-Buffer_pass_bloom
render_sample: artifacts/render-samples/lsBfRc-Buffer_pass_bloom.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

## 视觉理解

截图是黑色背景上的三个高亮几何体：左侧橙色圆、中央绿色三角、右侧蓝色方块。每个形状周围都有明显的彩色 bloom，蓝色方块的扩散半径最大。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
输入
    当前像素：二维位置，像素空间，单位=像素
    屏幕尺寸：二维尺寸，单位=像素
    Buffer A.iChannel0：外部纹理，nearest+clamp；只被死函数引用，实际不读取
    Buffer B.iChannel0：采样器，当前帧 Buffer A，linear+clamp，byte 内部格式
    Image.iChannel0：采样器，当前帧 Buffer A，linear+clamp
    Image.iChannel1：采样器，当前帧 Buffer B 模糊图集，linear+clamp
输出
    最终颜色：RGBA，经验显示空间，经 Jodie Reinhard 映射，alpha=1
核心数据
    高亮源图_当前帧：RGBA，Buffer A 中以经验 gamma 与除以 24 编码，alpha=1
    模糊图集_当前帧：RGBA，五个缩小图块共享一张 Buffer B，alpha=1
    图块坐标：二维位置，归一化图集空间；固定 offset 与 `2^-lod` 尺寸
    多尺度模糊：RGB，五个图块按 1..2.2 加权回采样后的当前帧结果

Pass/模块依赖
    Buffer A：解析生成三个高亮形状 -> 高亮源图_当前帧
    Buffer B：五个图块都直接读取高亮源图_当前帧 -> 模糊图集_当前帧
    Image：读取高亮源图_当前帧与模糊图集_当前帧 -> 最终颜色
    无上一帧反馈；五个模糊尺度之间也没有逐级依赖

顶层流程
    Buffer A:
        归一化坐标 = 当前像素 / 屏幕尺寸
        [1] 高动态颜色 = f生成方形遮罩(归一化坐标) * 蓝色强度
        高动态颜色 += f生成圆形遮罩(归一化坐标) * 橙色强度
        高动态颜色 += f生成三角遮罩(归一化坐标) * 绿色强度
        高亮源图_当前帧 = (pow(高动态颜色, 1 / 2.2) / 24, 1)

    函数 f制作单个模糊图块(
        高亮源图: 采样器<当前帧 Buffer A>,
        lod: 标量<2..6>,
        offset: 二维位置<归一化图集空间>,
        图集坐标: 二维位置<归一化图集空间>
    ) -> RGB颜色<近似线性模糊值或零>
        [2] 层级倍率 = pow(2, lod)
        源图坐标 = (图集坐标 - offset - 1 / 屏幕尺寸) * 层级倍率
        [3] 如果 源图坐标 位于该图块扩展边界之外: 返回 (0, 0, 0)
        累计颜色 = (0, 0, 0)；累计权重 = 0
        [4] 对 核坐标.x 从 -5 到 4、核坐标.y 从 -5 到 4，固定 100 轮:
            权重 = pow(1 - length(核坐标) * 0.125, 6)
            样本坐标 = 源图坐标 + 核坐标 * 层级倍率 / 屏幕尺寸 + 层级倍率 / 屏幕尺寸
            样本 = pow(f带正mip偏置采样源图(高亮源图, 样本坐标, lod).rgb, 2.2)
            累计颜色 += 样本 * 权重；累计权重 += 权重
        返回 累计颜色 / 累计权重

    Buffer B:
        图集坐标 = 当前像素 / 屏幕尺寸
        [5] 模糊和 = f制作单个模糊图块(高亮源图_当前帧, lod=2, offset=(0.0, 0.0), 图集坐标)
        模糊和 += f制作单个模糊图块(高亮源图_当前帧, lod=3, offset=(0.3, 0.0), 图集坐标)
        模糊和 += f制作单个模糊图块(高亮源图_当前帧, lod=4, offset=(0.0, 0.3), 图集坐标)
        模糊和 += f制作单个模糊图块(高亮源图_当前帧, lod=5, offset=(0.1, 0.3), 图集坐标)
        模糊和 += f制作单个模糊图块(高亮源图_当前帧, lod=6, offset=(0.2, 0.3), 图集坐标)
        模糊图集_当前帧 = (pow(模糊和, 1 / 2.2), 1)

    Image:
        归一化坐标 = 当前像素 / 屏幕尺寸
        [6] 多尺度模糊 = f按尺度取回五个图块(模糊图集_当前帧, 归一化坐标, 权重=(1, 1.3, 1.6, 1.9, 2.2)) * 24
        [7] 源颜色 = pow(pow(f采样当前帧高亮源图(归一化坐标).rgb * 24, 2.2), 2.2)
        合成颜色 = 源颜色 + pow(多尺度模糊, 2.2)
        显示域颜色 = pow(合成颜色, 1 / 2.2)
        [8] 最终颜色 = (f执行JodieReinhard映射(显示域颜色), 1)
```

### 逻辑梳理

一句话心智模型：把解析高亮形状编码进 Buffer A，再把五种采样跨度的模糊塞进同一张图集，最后逐尺度取回并用经验幂链与色调映射合成。

1. **写入高亮源图。** Buffer A 消费当前像素，解析生成蓝方形、橙圆形和绿三角形，产出 `pow(color,1/2.2)/24` 编码的当前帧源图。绑定的外部纹理只出现在未调用函数中，因此实际读取次数为零。
2. **划分五个图集区域。** Buffer B 消费当前帧源图和当前输出坐标，用固定 offset 与 `2^-lod` 尺寸判断像素属于哪个图块，产出共享 Buffer B 的布局位置。五个尺度都直接依赖 Buffer A，不读取彼此或上一帧。
3. **在有效图块内做宽核模糊。** 属于某个图块的像素固定执行 `10x10` 径向权重核；`lod` 同时扩大显式采样跨度并作为正 mip bias。元数据只声明 linear 过滤，因此 mip 偏置可能受平台限制，但显式坐标偏移仍会产生多尺度扩散。
4. **形成模糊图集。** 每个核按累计权重归一化，五个调用的结果相加并做 `pow(1/2.2)`，产出当前帧模糊图集。正常分辨率下图块互不重叠，一个 Buffer B 像素通常读取 0 或 100 次源图；极低分辨率可能因扩边而接近重叠。
5. **取回不同扩散半径。** Image 消费模糊图集，从五个固定区域各读取一次，并按 `1,1.3,1.6,1.9,2.2` 加权，产出大尺度权重更高的多尺度模糊。连同源图一次读取，Image 每像素共 6 次线性采样。
6. **合并源图与光晕。** 多尺度模糊和源图经过额外 `pow(2.2)` 后直接加色；源码没有 bright-pass，背景不发光只是因为源图背景为零。实际幂链不是严格的线性 RGB 解码与编码，负输入也会使分数幂未定义。
7. **收束到最终显示颜色。** 合成值先做 `pow(1/2.2)`，再进入 Jodie Reinhard 映射并以 alpha=1 输出。结果是当帧空间 Bloom，没有反馈、时间平均或运动模糊。

### 关键算法

**1. 解析高亮源与 24 倍存储缩放。** 三个几何函数都不采纹理：方形用两个 `step`，圆用半径阈值，三角形用三边极坐标距离。它们产生最高约 `60` 的 RGB 值，随后写成 `color^(1/2.2)/24`。这不是带曝光元数据的 HDR 格式，只是把大值压进 byte buffer 的经验编码；除以 24 发生在幂运算之后，因此不能通过“采样后乘 24 再平方 2.2”精确还原原值。

**2. 图块尺度与正 mip 偏置共同决定模糊范围。** `lodFactor=exp2(lod)` 同时缩小图块覆盖范围并把核偏移放大到 4、8、16、32、64 倍。源码的三参数 `texture(sampler,coord,lod)` 在片元阶段第三项是 mip bias，不是 `textureLod` 的绝对层级；实际选层还取决于坐标导数、可用 mip 链和采样器限制。本地元数据把 Buffer A 设为 `filter: linear` 而非 `mipmap`，所以不能把它断言成固定读取 LOD 2 到 6，偏置可能被限制或忽略。无论平台 mip 行为如何，显式放大的 100 个坐标偏移仍形成多尺度核；每条 `texture` 是硬件线性读取，没有把两个手工 tap 合成一条指令。这里也没有先阈值后模糊。

**3. 图集范围提前返回。** 条件 `abs(coord-0.5) >= scale+0.5` 在不属于当前 tile 时直接返回零。五个 offset 和尺寸互不重叠，使每个 Buffer B 片元至多进入一个百采样核；边缘额外放宽约一个采样尺度以容纳边界。固定 offset 假设同一分辨率和布局，改动任一 tile 后必须重新检查重叠与越界串色。

**4. 非可分离 `10x10` 径向核。** 这里接入[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)的归一化核路线。两层循环固定执行 100 次，权重为 `w=(1-0.125*length(i,j))^6`，核角点仍为正权重，最后除以总权重。它不是横纵两 Pass 的高斯核，也没有利用硬件双线性合并相邻 tap；每个有效输出像素就是 100 条 shader 纹理指令。读取值先 `pow(2.2)` 再加权，尝试在近似线性域模糊，但前述 `/24` 令幅值关系并不严格可逆。

**5. 单缓冲图集模拟五级模糊链。** Buffer B 对五个 `makeBloom` 无条件发起调用，由各自范围判断决定哪个核真正运行，再把结果统一编码为 `pow(1/2.2)`。这不是逐级“上一层模糊再生成下一层”：五层都直接从 Buffer A 读取，只是使用不同坐标尺度与 mip 偏置，所以不存在层间串行卷积，也没有不同分辨率的独立 render target。

**6. 多尺度回采样。** `bloomTile` 用 `uv*2^-lod+offset` 把全屏坐标映射回小 tile。五次读取的权重随层级从 1 增至 2.2，因此大尺度模糊比小尺度获得更多能量，扩散半径明显。Image 的完整预算是 Buffer A 一次加 Buffer B 五次，共 6 次线性采样；alpha 都被丢弃，只使用 RGB。

**7. 源码真实颜色幂链。** 源路径实际为 `pow(pow(sampleA*24,2.2),2.2)`；Bloom 路径先在 `getBloom` 内对五个 tile 做 `pow(2.2)`，乘 24 后，主函数又做一次 `pow(2.2)`。因此两路并非简单“解 gamma -> 在线性 RGB 相加 -> 编码”，而是带额外高次对比增强的经验管线。该实现要求输入非负；负值做分数幂会未定义。把它迁移为标准 Bloom 时应重新定义存储编码，而不能照抄这些幂次。

**8. Jodie Reinhard 收束。** `l=dot(c,(0.2126,0.7152,0.0722))` 是亮度，`c/(l+1)` 保留色相的亮度压缩，`tc=c/(c+1)` 是逐通道 Reinhard；源码再以向量 `tc` 在两者间逐通道混合。这里映射的是已经 `pow(1/2.2)` 的值，不是严格线性 HDR。函数不会自动处理负数、曝光或白点。

### 难点效果怎样形成

真正的 Bloom 来自“高亮屏幕源 + 五种坐标尺度的空间卷积 + 不同图块回采样”，不是物体距离公式产生的解析 glow。近层保留紧贴轮廓的亮边，远层贡献宽光晕；固定 atlas 只是 Shadertoy 中承载这些尺度的资源布局。颜色幂链和 tone mapping 又进一步抬高亮部对比，但它们不等同于卷积本身。

若删除 Buffer B 的 LOD 5、6 图块及 Image 对应两次采样，原始三个形状和贴边亮晕仍在，宽范围彩色扩散会明显收缩。若把全部 100 次核采样替换成中心一次采样，atlas 和最终加色仍会执行，但只会复制缩小的硬边形状，不再产生真正的空间模糊。若只加入 bright-pass 而保持当前纯黑背景，画面变化很小；换成有中亮背景的真实场景后，阈值才决定哪些区域参与 Bloom。

## 其他信息

### 可复用技巧

- 把不同 lod 的 bloom 存进同一个 Buffer atlas，可以在 Shadertoy 限制下模拟多级模糊链。
- 源图用 `colorRange` 折叠 HDR，合成时再还原，是在 LDR buffer 中保留亮度范围的常见技巧。
- 远 lod 权重更高可扩大光晕半径，同时保留近处清晰边缘。

### 局限

- Tile offset 和 lod 权重都是硬编码，换分辨率或换布局需要同步修改。
- 这个 demo 的源形状非常干净；真实场景还需要亮部阈值、曝光和抗闪烁策略。
- gamma/linear 转换分散在多个 pass 中，移植时容易重复或漏做。

### 教学拆解建议

- 和 `3s3GDn` 做一页并列案例，标出“解析辉光”和“后处理 bloom”的流程差异。
- 拆出 bloom atlas 布局示意，解释每个 lod tile 的位置和权重。
- 复查是否能在本地查看器里展示 Buffer A、Buffer B、Final 三个阶段截图。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 3，定位：教程样本。

学习说明：

一个 buffer atlas 版 bloom pipeline：先生成高亮几何源图，再按多个 mip/lod 做模糊并存进 tile，最后把多尺度 bloom 与原图合成并 tonemap。

学习要点：
- 这条演示的是后处理 bloom 管线，不是解析距离 glow；发光来自已经画好的高亮源图扩散。
- Buffer A 用 `colorRange` 把超出 1 的 HDR 亮度折进 LDR buffer，合成时再还原线性强度。
- Buffer B 把不同 lod/mip 的 blur 结果手工摆进同一张 atlas，模拟多级模糊金字塔。
- Image pass 从 atlas 取回多个尺度的 bloom，小尺度保边缘，大尺度扩半径，再与原图线性相加。
- gamma/linear 转换和 tonemap 是 bloom 观感的一部分，忽略颜色空间会导致发灰或过曝。

练习方向：
- 第一阶段做最小三 pass bloom：Buffer A 生成 HDR 高亮源图，Buffer B 生成模糊 atlas，Image 合成原图与多尺度 bloom。分别保存三阶段截图，确认数据流不是单个解析 glow 公式。
- 第二阶段测试 `colorRange` 压缩/还原。用一个亮圆和一个亮方块设置 1、2、4、8 倍亮度，观察超过 1 的亮度如何在 LDR buffer 中保存、还原并影响扩散半径和能量感。
- 第三阶段设计 atlas 布局。用 3 到 5 个 tile 存不同 lod blur，画出 tile 位置、尺寸、采样 offset 和权重示意，并在 shader 中逐个采回检查，避免 tile 互相污染。
- 第四阶段比较单尺度 blur 和多尺度 blur。记录光晕半径、边缘清晰度、小高光保留、大范围扩散和性能差异，理解 bloom 金字塔为什么比单一大核更实用。
- 第五阶段补颜色空间与 tonemap。分别在 gamma 空间和 linear 空间做合成，再用 Jodie Reinhard 或其他 tonemap 收束亮度，观察发灰、过曝和脏边问题来自哪里。
- 最后与解析 `GLOW TUTORIAL` 做流程对照：公式光晕直接由距离函数发光，后处理 bloom 从屏幕高亮源扩散。迁移到真实场景时还需要亮部阈值、曝光稳定和抗闪烁策略。
- 增加 Buffer A/B/Image 数据检查器。分别显示 HDR 源强度、压缩到 buffer 后的值、每个 atlas tile 的 blur 结果、最终采样权重和 tonemap 前后亮度，建立完整后处理数据流。
- 做 atlas 污染测试。故意移动 tile offset、改变 lod 尺寸或采样边界，观察不同层级互相串色、边缘裁切和 ghost glow，帮助理解为什么手工 atlas 需要严格布局。
- 做阈值/曝光扩展实验。在干净几何源之外加入暗背景纹理和中亮物体，测试 bright-pass 阈值、曝光和 bloom 强度，说明真实场景不能简单对所有颜色模糊。
- 做颜色空间错误案例。故意在 gamma 空间 blur、重复 gamma、漏掉还原 `colorRange` 三种错误版本旁边放正确版本，让学习者能识别发灰、脏边和能量不对的问题。
- 前端学习页建议用流程图连接 Buffer A 源图、Buffer B atlas 和 Image 合成，并提供 tile overlay；这条应作为“后处理 bloom 工程约束”样本，而非普通发光图案。

### 学习拆解与前端展示补充

- 学习入口应是“Shadertoy 约束下的 bloom pipeline”。这篇最适合教 Buffer A HDR 源、Buffer B atlas blur、Image 多尺度合成与 tonemap，而不是教距离场发光公式。
- 前端应提供 Buffer atlas 视图：Buffer A 原始亮度、压缩后 LDR 值、Buffer B 每个 lod tile、tile overlay、最终采样权重和 Image 合成。用户需要看见 bloom 金字塔如何被塞进一张 buffer。
- 调试图建议包括 bright source、colorRange 压缩/还原、多尺度 blur、gamma-space 错误、linear-space 正确、tonemap 前后、Jodie Reinhard 曲线和最终光晕。
- 可交互参数建议包括 source HDR 强度、colorRange、blur radius、lod 权重、tile offset、bright-pass threshold、曝光、tonemap 类型和 gamma/linear 切换。要有 atlas 污染测试模式。
- 前端展示建议：详情页做“后处理数据流”面板，按 Buffer A -> Buffer B atlas -> Image 合成排列；点击任何 tile 显示它的 lod、offset、权重和被最终画面采样的位置。

### 二次复查记录

这个 shader 是学习 bloom 管线的好基准，因为它几乎把真实引擎里的 bloom 拆成了 Shadertoy 能承载的最小版本：HDR 源图、模糊金字塔、多尺度合成、tonemap。和 `GLOW TUTORIAL` 相比，它的发光不是解析距离函数，而是从已经画好的高亮几何体扩散出来。学习时应把它归在“屏幕后处理/多 pass 图像处理”，不是单纯的图案 shader。

Buffer A 的关键是用 `colorRange` 在 LDR buffer 中存下超出 1 的高亮信息。Buffer B 的关键是 atlas：不同 lod 的 blur 被摆在同一张 buffer 的不同区域里，避免 Shadertoy 没法自由创建多张 mip 链的限制。Image pass 再从这些 tile 采回多个尺度，并把小半径和大半径 glow 累加。这个设计很适合说明“工程限制会改变算法表达形式”，也就是在 Shadertoy 里用 atlas 手工模拟引擎资源。

这篇还可以用于讲颜色空间。源图和 bloom 合成都在做 gamma/linear 的来回转换，最后用 Jodie Reinhard tonemap 收束亮度。教学时需要提醒：如果只复制模糊核但忽略线性空间和曝光，bloom 往往会变脏、发灰或过曝。

### 质量审计记录

审计结论：这是一个 Shadertoy 约束下的多 pass bloom 管线样本，源码没有明确统一许可证。它适合紧接解析 glow 之后讲，让学习者看到从公式光晕到屏幕后处理扩散的工程差异。

教学拆解应按 Buffer A、Buffer B、Image 三层走：Buffer A 生成压缩进 LDR buffer 的 HDR 源图，Buffer B 用 atlas 存不同 lod 的模糊结果，Image pass 再采回多尺度 bloom、线性合成并 tonemap。重点不只是模糊核，而是资源布局、颜色空间和曝光收束。

质量边界：tile 位置、lod 权重和颜色范围都是 demo 级硬编码；真实项目还需要亮部阈值、稳定曝光和抗闪烁。手册中应补 atlas 示意图，并和 `3s3GDn` 做流程对照。
