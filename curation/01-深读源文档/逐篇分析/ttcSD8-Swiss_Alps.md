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

函数 f生成云噪声缓存(像素, 当前分辨率, 上一帧云噪声, BufferB历史):
    [1] 如果 BufferB历史左下角记录的宽度 != 当前分辨率.x:
        红 = f组合15层Perlin与Worley(像素归一化坐标)
        绿 = f组合3层Worley(像素归一化坐标)
        返回 (红, 绿, 1 - 绿, 0)
    返回 上一帧云噪声[像素]

函数 f地形高度(世界xz, 层数, 噪声纹理):
    [2] 累积高度, 累积导数, 振幅 = 0, (0, 0), 1
    循环 层数 次:
        值与导数 = f采样带导数ValueNoise(世界xz)
        累积导数 += 值与导数.yz
        累积高度 += 振幅 * 值与导数.x / (1 + f点积(累积导数, 累积导数))
        世界xz = f旋转并放大(世界xz)
        振幅 *= 0.5
    返回 f重映射山高(累积高度)

函数 f追踪地形(射线):
    [3] 距离 = 近端距离
    最多循环 200 次:
        高度差 = 射线点.y - f地形高度(射线点.xz, 7, 噪声纹理)
        如果 f绝对值(高度差) < 距离 * 0.002 或 距离 > 200: 结束循环
        距离 += 高度差 * 0.5
    返回 距离

函数 f更新地形BufferB(像素, BufferB历史):
    [4] 如果 f属于本帧Bayer槽位(像素, 帧号):
        距离 = f追踪地形(f构造相机射线(像素))
        颜色 = f着色地形或天空(距离)
        返回 (颜色, 距离)
    返回 BufferB历史[像素]

函数 f积分云层(像素, 地形距离, 云噪声, BufferC历史, 蓝噪声):
    如果 地形距离 <= 200: 返回 (0, 0, 0, 0)
    求射线与半径 6381300、6382900 的两个球壳交点
    [5] 步长 = (云层出口 - 云层入口) / 18
    距离 = 云层入口 + 步长 * f蓝噪声偏移(像素, 帧号)
    散射透射 = (0, 0, 0, 1)
    最多循环 18 次:
        密度 = f云密度(射线点, 高度比例, 启用边缘细节)
        如果 密度 > 0:
            向光密度 = f六步锥形向光采样(射线点)
            散射透射 = f前向积分散射与透射(散射透射, 密度, 向光密度, 步长)
        如果 散射透射.a < 0.05: 结束循环
        距离 += 步长
    返回 f线性混合(BufferC历史[像素], 散射透射, 0.5)

函数 f稳定云历史(像素, 当前BufferC, BufferD历史):
    [6] 当前3x3均值与方差 = f统计九点邻域(当前BufferC, 像素)
    合法下界, 合法上界 = 均值 - 0.75 * 标准差, 均值 + 0.75 * 标准差
    裁剪历史 = f钳制(BufferD历史[像素], 合法下界, 合法上界)
    返回 f线性混合(当前BufferC[像素], 裁剪历史, 0.95)

函数 f最终合成(像素, 当前BufferB, 当前BufferD):
    [7] 地形 = 当前BufferB[像素向下偏移1像素]
    云 = f九点高斯模糊(当前BufferD, 像素)
    颜色 = 云.rgb + 地形.rgb * f云地形遮挡因子(云.a, 地形.a)
    颜色 += f四十八步屏幕光散射(当前BufferD.a, 太阳屏幕位置)
    颜色 += f镜头光晕(太阳屏幕位置, 当前BufferD.a)
    返回 fReinhard与伽马处理(颜色) + 微量哈希噪声
```

### 逻辑梳理

1. Common 统一地形、球壳云层、太阳、相机、Bayer 序列和噪声函数；鼠标位于底边时，getSun() 才切换为自动昼夜轨迹。
2. Buffer A 的 iChannel0 是自身上一帧，iChannel1 是 Buffer B；它借 Buffer B 左下角写入的分辨率宽度判断是否重建云噪声，否则逐像素原样保留缓存。
3. Buffer B 从外部噪声纹理读取带导数 value noise，用 7 层高度追踪、按距离变化的 5 至 12 层法线和最多 80 步阴影追踪生成山体；A 通道保存命中距离。
4. Buffer B 与 Buffer C 都用同一 4x4 Bayer 序列，每帧只更新 1/16 像素；未命中当前槽位的像素读取各自上一帧同坐标值，并没有速度矢量或坐标重投影。
5. Buffer C 只在 Buffer B 判定天空时进入云球壳，读取 Buffer A 的 RGB 云噪声和外部蓝噪声；主视线最多 18 步，每个有效密度点最多再做 6 步向光采样。
6. Buffer D 读取当前 Buffer C 和自身上一帧，以当前 3x3 邻域统计范围裁剪历史，再保留 95% 历史，压制稀疏更新和蓝噪声造成的闪烁。
7. Image 读取当前 Buffer B 与当前 Buffer D，依次做 9 点云模糊、48 步屏幕光散射、镜头光晕、Reinhard/伽马和微噪声，输出最终日夜山景。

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
