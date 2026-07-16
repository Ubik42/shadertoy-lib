# Swiss Alps

```yaml
id: ttcSD8
name: Swiss Alps
author: piyushslayer
source_url: https://www.shadertoy.com/view/ttcSD8
local_folder: assets/love-top-1000/000229-ttcSD8-Swiss_Alps
render_sample: artifacts/render-samples/ttcSD8-Swiss_Alps.png
deep_status: reviewed_visual_and_code
```

## 简介

一个多 pass 阿尔卑斯山体与体积云 shader。它用 fBm 高度场渲染山脉，用 Perlin/Worley 噪声和光照积分生成可昼夜变化的厚云层，再通过时间稳定、镜头光晕和 tone mapping 合成夜空或日照山景。

## 视觉理解

截图是夜色下的山脉和厚云层。前景山体很暗，只能看到雪峰轮廓；天空有星点、深色体积云和一点绿色极光/天光。截图不像白天阿尔卑斯，而是自动昼夜或当前时间下的夜间山景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::反馈状态生命周期
输入
    当前像素：二维位置，像素空间
    画面尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：标识，当前帧整数序号
    鼠标位置：二维位置，像素空间
    地形噪声纹理：采样器，重复 256 纹理，RG 用于相邻 z 层 value noise
    蓝噪声纹理：采样器，重复纹理，用于体积步进起点抖动
输出
    最终颜色：RGBA，显示空间，A=1
核心数据
    云噪声缓存：状态，Buffer A 读取上一帧自身并写回；RGB=Perlin-Worley/Worley/反相 Worley
    地形缓存：状态，Buffer B 读取上一帧自身并稀疏写回；RGB=地形或天空线性颜色，A=命中距离
    原始云缓存：状态，Buffer C 读取上一帧自身并稀疏写回；RGB=散射，A=透射率
    稳定云缓存：状态，Buffer D 读取上一帧自身并写回；RGBA=历史裁剪后的云散射与透射
    地形高度差：带符号近似距离，世界空间 y 高度减地形高度，非欧氏 SDF
    云积分记录：记录，RGB=累计散射，A=剩余透射率，线性空间

Pass/模块依赖
    Common -> 全部 Pass：共享相机、太阳、球壳、Bayer 与噪声函数
    Buffer A(上一帧 A, Buffer B) -> 当前帧云噪声缓存
    Buffer B(地形噪声纹理, 上一帧 B) -> 当前帧地形缓存
    Buffer C(当前帧 B, 上一帧 C, 当前帧 A, 蓝噪声纹理) -> 当前帧原始云缓存
    Buffer D(当前帧 C, 上一帧 D) -> 当前帧稳定云缓存
    Image(当前帧 B, 当前帧 D) -> 最终颜色

函数 f叠加带导数地形高度(
    世界平面点: 二维位置<世界空间 xz>,
    层数: 标量<整数>,
    地形噪声纹理: 采样器
) -> 标量<世界空间高度>

函数 f沿射线追踪高度场(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>,
    地形噪声纹理: 采样器
) -> 距离<沿射线的非负世界距离>

函数 f积分球壳体积云(
    射线起点: 三维位置<世界空间>,
    射线方向: 单位方向<世界空间>,
    云噪声缓存: 采样器,
    蓝噪声纹理: 采样器
) -> 记录<线性 RGB 散射、0..1 透射率>

顶层流程
    Buffer A：读取 Buffer B 左下角 R 中记录的宽度
    [1] 如果记录宽度 != 画面尺寸.x：重算 15 层 Perlin-Worley 大形与 3 层 Worley 细节，写入当前帧云噪声缓存
    否则：逐像素复制上一帧云噪声缓存

    Buffer B：上一帧地形像素 = 地形缓存_上一帧[当前像素]
    [2] 地形高度函数 = f叠加带导数地形高度(世界平面点, 追踪固定 7 层, 地形噪声纹理)
    [3] 地形命中距离 = f沿射线追踪高度场(相机位置, 观察射线, 地形噪声纹理)：最多 200 步，以 0.5 * 地形高度差推进，在 abs(高度差) < 0.002 * 行进距离或行进距离 > 200 时停止
    [4] 如果当前像素属于 mod(帧号, 16) 对应的 Bayer 槽位：着色地形或天空并写 (RGB, 地形命中距离)
    否则：复制上一帧地形像素
    左下角像素额外写入画面尺寸.x，供 Buffer A 检测分辨率变化

    Buffer C：读取当前帧地形命中距离
    如果当前像素不属于本帧 Bayer 槽位：复制原始云缓存_上一帧[当前像素]
    否则如果地形命中距离 <= 200：当前云积分 = (0, 0, 0, 0)
    否则：
        云层入口, 云层出口 = f求视线与两层行星球壳交段(观察射线, 半径 6381300 与 6382900)
        [5] 当前云积分 = f积分球壳体积云(相机位置, 观察射线, 当前帧云噪声缓存, 蓝噪声纹理)：主视线最多 18 步，每个有效密度点向光最多 6 步，透射率 < 0.05 时提前停止
        当前云积分 = mix(原始云缓存_上一帧[当前像素], 当前云积分, 0.5)

    Buffer D：当前云邻域 = 当前帧原始云缓存的中心与八邻域
    [6] 均值, 标准差 = f统计云邻域均值与标准差(当前云邻域)
    裁剪历史 = clamp(稳定云缓存_上一帧[当前像素], 均值 - 0.75 * 标准差, 均值 + 0.75 * 标准差)
    当前帧稳定云缓存[当前像素] = mix(当前帧原始云缓存[当前像素], 裁剪历史, 0.95)

    Image：地形颜色与距离 = 当前帧地形缓存[当前像素向下偏移 1 像素]
    [7] 云颜色与透射率 = f用九点高斯核模糊稳定云(当前帧稳定云缓存, 当前像素)
    合成颜色 = 云颜色 + 地形颜色 * f由云透射率和地形距离求遮挡权重(云透射率, 地形距离)
    合成颜色 += f沿太阳屏幕方向积累四十八步散射(当前帧稳定云缓存, 当前像素)
    合成颜色 += f生成太阳镜头光晕(太阳屏幕位置, 云透射率)
    最终颜色 = f做Reinhard伽马与微噪声输出(合成颜色)
```

### 逻辑梳理

一句话心智模型：先把昂贵的山体和云按 Bayer 槽位分帧计算，再用历史裁剪稳定稀疏结果，最后把地形、体积云和太阳光学效果合成山景。

1. **建立共享世界。** Common 接收时间、鼠标和画面尺寸，产出统一的行星球壳、相机、太阳、噪声与 Bayer 规则，供后续四个 Buffer 和 Image 使用。鼠标位于底边时太阳才走自动昼夜轨迹，这项全局输入直接改变最终光照。
2. **缓存静态云噪声。** Buffer A 已有上一帧自身和 Buffer B 左下角的宽度标记，分辨率变化时才重建 Perlin-Worley/Worley 数据，否则原样复制历史。产出的 RGB 云噪声会被 Buffer C 反复采样，把高成本生成从每帧工作变成初始化工作。
3. **生成地形缓存。** Buffer B 从外部噪声纹理叠加带导数的多频高度，再沿相机射线最多推进 200 步；命中后用距离相关的 5 至 12 层法线和最多 80 步阴影着色。产出 RGB 地形或天空与 A 通道距离，既供云判断遮挡，也供最终合成。
4. **把地形成本分到 16 帧。** 上一步具备完整地形着色方法，本步只对当前 4×4 Bayer 槽位重算，其余像素复制上一帧同坐标值。产出仍是一张完整地形缓存，但快速相机变化会留下最长约 16 帧的旧像素，因为这里没有运动矢量重投影。
5. **积分球壳体积云。** Buffer C 接收当前地形距离、当前云噪声和蓝噪声，只让天空像素进入云球壳；主视线最多 18 步，每个有密度的点再向太阳采样最多 6 步。产出的 RGB 散射和 A 透射率写入当前 Bayer 槽，并与旧值各混 50%，提前终止可减少浓云内部成本。
6. **裁剪并积累云历史。** Buffer D 接收当前原始云和上一帧稳定云，用当前 3×3 邻域求均值与标准差，把历史限制在 `均值±0.75σ` 后保留 95%。产出的稳定云供 Image 使用，能压住稀疏更新与蓝噪声闪烁，但仍不补偿快速运动造成的位置误差。
7. **闭合最终画面。** Image 接收当前地形与稳定云，先做 9 点云模糊，再按云透射率遮挡地形，并追加 48 步屏幕散射和镜头光晕。Reinhard、伽马与微噪声把线性合成结果变成最终日夜阿尔卑斯画面，后处理也帮助掩盖低采样云的颗粒感。

### 关键算法

**1. 分辨率驱动的静态云噪声生命周期。** Buffer A 的协议是 ch0=自身历史、ch1=Buffer B，输出 RGB 分别为 Perlin-Worley 大形、Worley 细节及其反相。resolutionChanged() 只比较 Buffer B 左下角 R 与当前宽度；Buffer B 每帧在该像素写宽度，因此稳定分辨率下 Buffer A 复制历史。首次执行和改分辨率时才承担 15 层 Perlin 及多组 Worley 的高成本。其骨架对应[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)，但缓存的是静态 LUT，不是流体演化。

**2. 带导数抑坡的多频高度。** terrainFbm() 输入世界 xz、层数和外部 256 纹理，输出标量山高。每层 valueNoiseDerivative() 返回值与二维导数，a += b*n.x/(1+dot(d,d)) 会压低持续陡坡上的后续能量；坐标每层旋转并放大 2 倍，振幅减半。追踪固定 7 层，法线层数随距离从约 12 降到 5。它是[多频信号叠加](../公共逻辑/多频信号叠加.md)的带解析导数变体。

**3. 非严格距离的高度场推进。** raymarchTerrain() 计算 h=p.y-terrainFbm(p.xz)，最多 200 次，以 0.5*h 前进；当 abs(h)<0.002*t 或 t>200 时停止。阴影另做最多 80 次 t+=h，在阴影低于 0.001 或 p.z>200 时退出。这里没有夹根区间，也不是严格 SDF；掠射角和高频山脊可能破坏保守推进。

**4. Bayer 稀疏更新与同像素历史复用。** writeToPixel() 用帧号选择 16 个 Bayer 槽之一，Buffer B/C 每帧只重算一个槽，理论上 16 帧覆盖全像素。其余像素读取自身历史同一 UV；Buffer C 的新结果还与旧值各 50% 混合。源码注释中的 “reprojected” 没有对应运动矢量实现，快速交互会产生最长约 16 帧的陈旧数据。

**5. 球壳体积云与嵌套向光积分。** 主循环最多 18 步，并以蓝噪声抖动起点。getCloudDensity() 先采 Buffer A 大形，仅在 0<d<0.3 的边缘调用三组非平铺 3D Worley 细节。每个有密度的主步调用 marchToLight()，最多 6 次密度查询，在高度比例大于 0.95 或累计密度大于 0.95 时停止；主循环在透射率小于 0.05 时停止。最坏是 18 次带细节主查询加 108 次无细节向光查询。

**6. 方差盒历史裁剪。** Buffer D 的 ch0 是当前 Buffer C，ch1 是自身历史。它用中心加八邻域求 RGBA 均值和方差，以均值±0.75σ裁剪历史，再输出 5% 当前 + 95% 历史。这一步不移动历史，只限制历史颜色落在当前邻域可信范围内。

**7. 后处理承担低采样遮掩与光学风格。** Image 的 ch0 是地形、ch1 是稳定云。云固定 9 次采样模糊；屏幕光散射沿太阳方向读取云 A 48 次；lens flare 由解析函数生成。地形采样故意向下偏移 1 像素，云 A 与地形距离共同控制合成。删除光散射和 flare 只损失逆光氛围；删除 Buffer D 会暴露 1/16 更新与蓝噪声闪烁。

### 难点效果怎样形成

- **山体可读性**来自低频山形、导数抑坡、距离相关法线预算、80 步软阴影和草/岩/雪海拔混合。把 terrainFbm() 替换成单层 noise 后，山脊尺度层次与雪线连续性会一起消失。
- **厚云轮廓**来自 Perlin-Worley 大形、球壳高度梯度、只在边缘启用的 3D Worley 刻蚀，以及视线/太阳双重积分。关闭 cloudDetail() 仍保留云团和光照，但边缘会变成平滑团块。
- **低步数仍稳定**依赖蓝噪声起点、16 相 Bayer 更新和 Buffer D 方差盒裁剪。只保留简单历史混合会拖影；只保留当前帧会看到稀疏网格和闪烁。
- **昼夜氛围**由 getSun() 同时驱动天空散射、星点显隐、山体光照、云相函数和雾色。删除 Image 的 flare/48 步光散射后构图仍成立，只少了太阳附近辉光。
- **具体删层验证**：让 Image 直接读取 Buffer C 并跳过 Buffer D，云形仍存在，但历史噪声、蓝噪声颗粒和 16 帧更新差异直接暴露；Buffer D 是稳定性结构层，flare 则可独立删除。

## 其他信息

### 可复用技巧

- 山体和云层分 buffer 渲染，能分别控制地形 march 和体积 march 成本。
- Perlin/Worley 组合适合做 Horizon Zero Dawn 式的云体密度。
- 云层 raymarch 中加入蓝噪声起点，可以减少固定步长 banding。
- 时间稳定/邻域裁剪对体积云非常关键，否则噪声在运动时会闪。

### 局限

- 源码中未看到明确许可声明。
- 截图处于较暗夜景状态，白天/黄昏效果需另取样本补充。
- 分类时应标为 volumetric clouds、terrain rendering、day-night sky、multi-pass postprocess。

### 二次复查记录

Swiss Alps 是“多 pass 山体 + 体积云 + 时间重投影后期”的完整案例。它比普通地形 shader 更像一个缩小版实时渲染管线：Common 放常量和共享噪声/相机/天空函数，Buffer A 生成云噪声 LUT，Buffer B 渲染地形，Buffer C 渲染云，Buffer D 做云的 temporal AA，Image 合成后期。教学时应作为 multi-pass environment renderer，而不是单纯山景截图。

Common 里定义了整套控制参数：`TERRAIN_FREQ/HEIGHT`、相机深度和 FOV、太阳速度、云层高度 `CLOUD_BOTTOM/TOP`、云覆盖率、风向、云步数、光照步数、Bayer 矩阵。`writeToPixel` 每帧只允许 4x4 Bayer 网格中的一个像素更新，这是性能设计的核心：昂贵地形和云体不是全分辨率每帧重算，而是跨帧填充和重投影。

Buffer A 只在分辨率变化时重建云噪声。红通道混合 Perlin fBm 和 Worley，绿/蓝通道保存 Worley 细节/反向细节，为 Buffer C 的云 base/detail density 服务。Buffer B 使用 IQ 风格 `terrainFbm`，value noise 导数会抑制过强细节，`raymarchTerrain` 追高度场，`raymarchShadow` 做地形阴影；着色用 rock/grass/snow 三色、太阳漫反射、sky ambient、backlight ambient、specular 和高度雾。Buffer B 的 alpha 存 terrain distance，后面用于判断天空/地形遮挡。

Buffer C 是云体核心。它在地球半径球壳之间求 ray-sphere 交点，用 `CLOUD_STEPS=18` 沿相机射线积分密度；`cloudBase` 从 Buffer A 的 Perlin-Worley 纹理采样，`cloudDetail` 再用 3D Worley fBm 刻蚀边缘；`marchToLight` 用 6 个 cone-sampling 偏移估计向太阳方向的透光。散射积分使用 Sébastien Hillaire 改进写法，维护 `intScatterTrans.rgb` 和 alpha transmittance。蓝噪声起点来自 iChannel3，减少固定步长 banding。

Buffer D 对云做 Marco Salvi/Chris Wyman 风格邻域裁剪：取当前像素和 8 邻域的均值/方差，生成 min/max box，把历史帧 clamp 进去，再以 0.95 混合历史。这一步专门解决体积云跨帧填充带来的噪声和 ghosting。Image pass 对云做 3x3 Gaussian blur，按云 alpha 与 terrain alpha 合成，添加 screen-space light scattering、lens flare、luminance Reinhard tone mapping 和少量噪声。独特亮点是它把“低采样体积云的性能、噪声和稳定性”完整串起来。

### 质量审计记录

审计结论：这篇应归入 multi-pass environment renderer / terrain heightfield / volumetric clouds with temporal reprojection。它比普通山景复杂得多，真正学习点是低采样体积云如何通过 Bayer 跨帧更新、reprojection 和 TXAA 稳定下来。

教学手册中建议按 buffer 数据流讲：Common 定义地形、太阳、云层高度、Perlin/Worley、Bayer 更新和相机；Buffer A 生成 Perlin-Worley/Worley 云噪声 LUT；Buffer B 用 `terrainFbm/raymarchTerrain/raymarchShadow` 渲染山体，并每帧只更新 4x4 Bayer 中的 1/16 像素；Buffer C 用 `cloudBase/getCloudDensity/marchToLight` 做球壳体积云积分，并用蓝噪声偏移起点；Buffer D 采用 Marco Salvi/Chris Wyman 邻域 min/max 夹取历史帧；Image 做云高斯模糊、light scattering、lens flare 和 Reinhard。

质量边界：源码未见明确许可证。本地样张处于夜间状态，不能代表全昼夜效果；前端应标为需要 settle 帧/历史反馈的体积云案例，教学书应把它作为环境渲染 capstone 处理。
