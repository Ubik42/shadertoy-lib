# STELLAR CLOUDS

```yaml
id: DtdSz7
name: STELLAR CLOUDS
author: alro
source_url: https://www.shadertoy.com/view/DtdSz7
local_folder: assets/love-top-1000/000336-DtdSz7-STELLAR_CLOUDS
thumbnail: assets/love-top-1000/000336-DtdSz7-STELLAR_CLOUDS/thumbnail.jpg
render_sample: artifacts/render-samples/DtdSz7-STELLAR_CLOUDS.png
deep_status: reviewed_visual_and_code_volumetric_nebula_preview_issue
```

## 简介

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

## 视觉理解

缩略图是一个偏电影感的星云体积：画面中间有蓝白色透光云腔，周围被粉红、紫灰、暗红色厚云包围，局部还有细小星点。它的亮部不是普通贴图叠加，而像光从体积内部或边缘穿过云层后被散射出来；暗部也不是纯黑，而是随着密度和透射逐渐变厚。整体可以归为“有限盒体内的程序体积云/星云 raymarch”。

本地自动截图是白屏，这与源码中的分 tile 渲染、历史 buffer、blue noise 检测和预览低步数逻辑有关。白屏不代表 shader 视觉为空；源码与缩略图高度一致：它用 gyroid/fbm 生成云密度，在视线方向积分密度和散射，再沿太阳方向做次级积分估计透光和阴影。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::固定步长前到后体积Alpha合成

函数 f更新相机状态_BufferA(像素):
    仅处理 x=0 且 y=0..3 的四个状态 texel，读取 BufferA 上一帧
    [1] texel0 保存极角与鼠标位置；texel1 保存相机位置；texel2 保存分辨率变化标记；texel3 保存鼠标按下状态

函数 f星云密度(点):
    如果点不在 [-10,10]^3: 返回 0
    [2] 用 12 层旋转缩放 gyroid 叠加得到噪声
    结构 = 中心距离窗 * 噪声高阈值；薄雾 = 更宽距离窗 * 噪声低阈值
    返回 0.0003 + 0.5*薄雾 + 0.75*结构

函数 f太阳段光照(点, 太阳方向, 视光夹角, 低质量):
    求点沿太阳方向到 AABB 出口的长度
    样本数 = 低质量 ? 7 : 32；太阳步长 = 出口长度 / 样本数
    [3] 固定循环 样本数 次，累加 f星云密度(点 + 循环号*太阳步长*太阳方向)
    用 6 个消光尺度与双叶 HG 相函数近似多次散射
    返回 Beer 衰减与 powder 项的角度混合

函数 f主射线积分(相机, 方向, 太阳方向, 抖动, 低质量):
    用 slab 求射线与 AABB 的进入和退出距离；未命中返回黑色与透射率1
    样本数 = 低质量 ? 7 : 75；步长 = 盒内长度 / 样本数
    起点距离 += 抖动 * 步长；颜色=0；总透射率=(1,1,1)
    [4] 固定循环 样本数 次:
        密度 = f星云密度(当前点)
        计算四次 f空间星点(当前点的不同尺度与偏移)
        入射辐亮度 = 星点环境光 + 太阳功率 * HG相函数 * f太阳段光照(...)
        局部散射 = sigmaS*密度；局部消光 = sigmaE*密度
        [5] 段透射率 = exp(-局部消光*步长)
        颜色 += 总透射率 * (入射辐亮度*局部散射 - 入射辐亮度*局部散射*段透射率) / 局部消光
        总透射率 *= 段透射率
        如果 length(总透射率) <= 0.001: 返回颜色与零透射率
        当前点 += 步长*方向
    返回颜色与总透射率

函数 f渲染_BufferB(像素):
    从 BufferA 读相机、分辨率标记，从 BufferB 上一帧 texel0 读已完成 tile 数
    预览 = 分辨率变化 或 blue-noise尺寸不是1024 或 首帧 或 鼠标按下
    [6] 预览时全屏按7/7步重画并把tile计数清零；静止时每帧只按75/32步更新一个纵向tile，其余像素复制BufferB上一帧
    blue noise + 帧号黄金比例生成主射线首样本偏移
    体积颜色 = f主射线积分(...)；颜色 += 背景 * 剩余透射率
    输出 ACES + gamma；texel0 写下一帧 tile 计数

函数 f输出_Image(像素):
    [7] 从 iChannel1 读取 BufferB 当前结果并输出；Image 的 iChannel0 虽绑定 BufferA 但源码未使用
```

### 逻辑梳理

1. Common 提供常量、`saturate()` 和阻止循环展开的 `ZERO`；Buffer A、Buffer B 都有反馈通道，Image 最后显示 Buffer B。
2. Buffer A 用四个 texel 跨帧保存鼠标极角、相机位置、分辨率变化和按键状态；同一 Pass 内 texel 互不可见，因此状态天然有一帧延迟。
3. Buffer B 先从相机生成世界射线，用 slab 区间把采样限制在 `[-10,10]^3`；相机位于盒内时入口钳为 `1e-4`。
4. `clouds()` 每次做 12 层 gyroid 叠加，再以中心距离和两个噪声阈值生成空腔、厚结构与基础 haze。
5. 每个主射线样本都做太阳段密度积分、四组空间星点和 Beer-Lambert 前到后合成；透射率耗尽可提前返回。
6. 交互或资源异常时使用 7/7 步全屏预览；静止且 blue noise 有效时，每帧只更新一个纵向 tile，直至覆盖全宽。
7. Buffer B 把剩余透射率乘背景后做 ACES 与 gamma；Image 只读取 Buffer B 的 `iChannel1`。

### 关键算法

**1. 四 texel 反馈是渲染状态协议。** Buffer A 的 `iChannel0` 指向自身上一帧：第 0 行存 `(polarAngles, mouse)`，第 1 行存相机位置，第 2 行存 `(resolutionChangeFlag, resolution)`，第 3 行存鼠标按下状态。Buffer B 的 `iChannel0` 读取这张状态表；Image 绑定 Buffer A 和 B，但只使用 `iChannel1`。首帧对第 0 texel 的初始化不会在同一 Buffer A 执行中立刻传到第 1 texel，因此相机初始化需要下一帧反馈稳定。

**2. 十二层 gyroid 是本例的多频密度源。** 它符合[多频信号叠加](../公共逻辑/多频信号叠加.md)：每层以矩阵 `m3*1.95` 变换坐标，振幅前四层乘 `0.9`、随后乘 `0.7`，gyroid 内部频率前三层乘 `0.65`、随后乘 `0.78`，最终除以权重和并钳制。距离窗让半径 3 内部趋空，半径外逐渐出现 haze 和高阈值结构；盒内恒加 `3e-4`，所以主循环中的 `density>0` 分支实际总会进入。

**3. 太阳段固定积分没有自身提前终止。** 全质量每个主样本固定查询 32 次 `clouds()`，低质量查询 7 次；`getCloudIntersection()` 给出的出口长度覆盖初始常量 `CLOUD_EXTENT*0.25`。累计的是未乘步长的密度和，随后 `multipleOctaves()` 用步长、6 个衰减尺度和双叶 HG 近似多重散射；参数 `org` 与 `phaseFunction` 在 `lightRay()` 内未使用。

**4. 满质量单像素成本由嵌套密度和星点查询主导。** 75 个主样本各有 1 次主密度和 32 次光线密度，共 `75*(1+32)=2475` 次 `clouds()`，即 29700 次 gyroid；另有 `75*4=300` 次 `getStars()`，每次遍历 27 个邻格并补 1 次 hash，共 8400 次 `hash()`。低质量对应 56 次 `clouds()`、672 次 gyroid、28 次 `getStars()` 和 784 次 hash。由于基础密度非零，这些是正常命中盒体时的确定上限，而不是只在“厚云”处发生。

**5. 向量透射率实现前到后体积积分。** 数据流符合[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的剩余透射骨架，但本例按 RGB 消光并使用解析段积分 `(L-L*T)/sigmaE`，不是标量 Alpha 混色。停止条件有三类：AABB 未命中直接返回、主样本预算耗尽、`length(totalTransmittance)<=0.001` 提前返回；太阳段只按固定预算结束。

**6. 分 tile 反馈定义静止画面的收敛条件。** `tileSize` 在宽度小于 2000 时为 256，否则为 128，所需静止帧数是 `ceil(width/tileSize)`。预览条件任一成立时全屏低质量重画并把计数清零；否则 Buffer B 每帧更新一个 x 区间，未覆盖区从自反馈 `iChannel1` 复制。blue-noise 分辨率不是精确 `1024×1024` 时会永久停留在预览路径，无法进入高质量 tile 收敛。

**7. Image 只是协议末端。** `texture(iChannel1, uv)` 读取 Buffer B 的线性 clamp 结果，完全不重算体积。最终颜色、tile 历史和位于 `(0,0)` 的计数 texel 都来自 Buffer B；Image 中绑定但未读取的 Buffer A 通道不会影响输出。

### 难点效果怎样形成

- AABB 与径向阈值先给出有限云盒、中心空腔和厚边；删除 AABB 裁剪会让基础 haze 延伸到整个空间并失去明确积分长度，成本和曝光都失控。
- 12 层 gyroid 负责卷曲多孔纹理，太阳段 32 步负责内部遮光。把 gyroid 替换为常量密度后仍有体积消光，却只剩均匀盒雾；保留 gyroid但删除 `lightRay()` 后轮廓仍在，亮边与暗腹会明显变平。
- 四组 3D cell 星点作为环境发光进入每个体积样本，并受相机段透射率遮挡；删除 `getStars()` 后云体仍完整，但嵌入云内的局部冷暖闪点消失。
- blue noise 只抖动首样本相位，tile 反馈只摊薄高质量成本。关闭 dithering 会出现更稳定的等距 marching 条带；关闭自反馈复制并仍按单 tile 绘制，则未更新区域没有历史结果，画面会只剩当前竖条。

## 其他信息

### 可复用技巧

- 有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。
- gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。
- 主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。
- Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。
- blue noise 起点抖动可以把 marching banding 变成可接受的细噪声。
- 高成本体积效果可做交互低步数、静止分 tile 高质量刷新。

### 局限

- 当前本地预览白屏，需要 renderer 支持足够 settle 帧、Buffer B 历史和 blue noise 输入检测。
- 密度和散射参数偏艺术化，不是严格天体物理模拟。
- 星点来自 hash glow，不是天文数据或粒子资产。
- 分 tile 历史策略对离线截图不友好，必须等完整 tile 更新后再评价最终画面。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：体积云/星云主线样本；自动截图白屏但源码完整，适合补充教学手册的体积积分章节。
- Pass / 状态结构：Buffer A 存相机与分辨率状态；Buffer B 执行 AABB 体积 raymarch、太阳次级光线、blue noise 抖动和分 tile 更新；Image 输出 Buffer B。
- 资源判断：没有模型资源；外部 2D 纹理是 blue noise 辅助输入，星云主体由程序密度生成。
- 预览边界：白屏与历史 buffer、分 tile settle、blue noise 尺寸检测有关，单帧截图不可信。
- 教学定位：放入“体积 raymarch / 星云云体 / 散射与透射 / 分帧高质量渲染”章节。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已完成视觉、源码与教学质量审计，可作为“有限 AABB 体积星云 + 散射积分 + 分 tile 累积”的高阶体积案例；本地预览白屏问题需继续保留在运行风险里。
- 视觉定位：源站缩略图是粉紫、蓝白、暗红混合的电影感星云云体，主体不是 2D 背景贴图，也不是粒子星场；星点由空间 hash 嵌入云体，云形来自 gyroid/fbm 密度。
- 技术定位：Buffer A 只存相机/分辨率/鼠标状态，Buffer B 才是主体渲染；`getCloudIntersection()` 限定 AABB，`clouds()` 构建密度，`mainRay()` 沿视线积分，`lightRay()` 沿太阳方向估计透光和阴影。
- 预览定位：当前本地样张是白屏，和源码视觉价值不一致；原因集中在 blue noise 尺寸检测、历史 Buffer B、分 tile settle 与首帧低质量路径。前端应优先展示源站缩略图并提示本地样本异常。
- 练习建议：先关闭分 tile 复用，强制全屏低步数输出确认相机与 AABB；再打开/关闭 blue noise offset 对比 banding；最后调 `STEPS_PRIMARY`、phase function 和 `sigmaE` 观察厚云透光。

### 旧版教学材料（迁移保留）

#### 教学拆解

##### 1. 为什么先求 AABB 交点

体积 raymarch 最怕在空空间里无意义步进。这里先把星云看成一个有限盒子，视线不穿过盒子时直接返回背景；穿过盒子时只在进入点到离开点之间采样。这个步骤很基础，但决定了体积效果是否可用。对学习者来说，AABB 交点是“有限体积云”和“无限雾场”的分界。

##### 2. gyroid/fbm 为什么适合星云

普通 value noise 容易像软糊纹理，perlin/fbm 容易形成云状块面；gyroid 的 sin/cos 结构天然带有卷曲洞穴感。多层旋转缩放后，它能产生类似星云、烟雾、珊瑚洞、能量云的连续结构。这个 shader 又用距离场 smoothstep 调整中心和外缘，使星云不是均匀填满盒子，而是有开口、厚边和透光腔。

##### 3. 主光线和太阳光线的区别

主光线回答“相机看到多少云”；太阳光线回答“这个云点被照亮多少”。如果只沿主光线累计密度，画面会像雾板，缺少内部阴影。这里每个采样点还沿 `sunDirection` 采样密度，密度越厚，太阳光越少，云团自然出现亮边、暗腹和透光层次。这是体积云教学里最重要的结构。

##### 4. phase function 如何控制观感

Henyey-Greenstein phase function 用视线和光线夹角 `mu` 决定散射强度。前向散射会让靠近太阳方向的云边很亮，后向散射能保留背光方向的细节。代码混合两个 lobes，而不是只用一个强前向项，因此缩略图里既有明亮透光边，也有暗部中的柔和体积。

##### 5. blue noise 与分帧渲染的作用

体积步数有限时，等距采样会出现条带。blue noise 抖动每个像素的起点，再用 frame index 和 golden ratio 改变 offset，可以把条带变成更自然的噪声。分 tile 渲染则把昂贵全质量积分分散到多帧：交互时先低步数预览，静止后逐块更新到高质量。这是 Shadertoy 体积大片常见的性能策略。

##### 6. 为什么它不是粒子星云

画面看起来像有星点和云团，但没有粒子系统、没有星云网格，也没有模型资源。所有云形来自程序密度函数，星点来自空间 hash。它适合学习体积积分和程序密度，不适合直接拿去做可编辑星云资产。

#### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：星空、星云、行星与宇宙尺度、多 Pass 管线、反馈 Buffer 与时间累积、Hash、随机、噪声与 fBM。难度 5，定位：进阶样本。

学习说明：

这是一个高质量体积星云 raymarch 案例。它把星云限制在 AABB 云盒中，用 gyroid/fbm 生成卷曲密度场，用主视线积分可见云层，用太阳方向次级光线估计体积内部的透光与遮挡，再通过 Beer-Lambert、phase function、blue noise 和分 tile 累积得到柔和、厚重、有星点嵌入感的宇宙云团。

学习要点：
- 有限体积先做 AABB/slab 交点，能显著减少 raymarch 空步。
- gyroid/fbm 适合生成卷曲、多孔、非规则的星云或厚烟结构。
- 主光线积分 + 光源方向次级积分，是体积云内部透光和阴影的核心。
- Beer-Lambert 透射和 phase function 比简单密度叠色更容易形成厚度。

练习方向：
- 先关闭分 tile 复用，强制全屏低步数输出 AABB `getCloudIntersection()`，确认相机 ray 进入和离开星云盒。这个案例的第一关是有限体积边界，AABB 交点错误会让后续密度、散射和 blue noise 全部看起来像白屏或空画面。
- 单独调试 `gyroid/fbm` 密度场，显示中心空腔、厚边和背景 haze，避免把白屏误判成无内容。星云形体来自卷曲密度场，先用灰度或热力图看密度，能区分“没有内容”和“曝光/透射参数失控”。
- 实现 `mainRay()` 视线积分和 `lightRay()` 太阳方向次级积分，分别调 `sigmaE`、透射率和前/后向 HG phase。主 ray 决定可见云体，light ray 决定内部透光和阴影；两者共同形成厚重星云，而不是简单密度叠色。
- 打开 `getStars(p)` 空间 hash 星点，观察星点如何嵌入密度场，而不是作为 2D 背景贴图叠上去。空间星点会被云体遮挡和包围，和后期叠星点的读感不同。
- 最后恢复 blue noise、golden-ratio offset、交互低步数和静止分 tile 高质量刷新，记录白屏/settle 帧数等预览风险。这个条目需要前端标注首帧/低质量路径可能异常，完整价值要看 settle 后结果。
- 做能量项拆图：密度、局部消光、光源透射、phase 权重、相机总透射和最终 radiance 分别输出。高质量体积星云必须让散射公式可视化，否则学习者只会看到一团颜色。
- 建立预览状态表：首帧、交互低步数、静止未 settle、完整 tile settle 四个状态分别截图。这个条目的白屏/白块问题应该作为前端预览能力的测试，不只是文档备注。
- 与简单星云对照：用单 pass 2D 噪声叠色、无 lightRay 体积积分、完整 mainRay+lightRay 三版比较，说明厚重云腔来自光路遮挡而不是调色。

#### 学习拆解与前端展示补充

- 增加 finite-volume entry view。显示 AABB 云盒、ray origin/direction、enter/exit distance、空射线剔除和主步进范围，先解决白屏/空画面定位。
- 做 density-field microscope。分层输出 gyroid、fbm octaves、center cavity mask、edge thickness、background haze、final density 和星点 hash 位置。
- 建 scattering-term debugger。分别显示 mainRay density integral、lightRay transmittance、Beer-Lambert extinction、HG phase forward/backward lobes、camera total transmittance 和 radiance accumulation。
- 做 settle-state gallery。对比首帧、交互低步数、静止未 settle、完整 tile settle、blue-noise on/off、golden-ratio offset on/off，记录本地预览白屏风险。
- 前端展示建议：提供 BufferA/BufferB/Image pass split、AABB intersection overlay、density/scattering debug channels、steps-primary/light sliders、blue-noise/tile-settle status、source-thumbnail fallback、preview-risk badge 和“高成本体积星云积分非粒子/贴图星云”提示。
