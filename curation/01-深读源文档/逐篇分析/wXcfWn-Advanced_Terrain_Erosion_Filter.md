# Advanced Terrain Erosion Filter

```yaml
id: wXcfWn
name: Advanced Terrain Erosion Filter
author: runevision
source_url: https://www.shadertoy.com/view/wXcfWn
local_folder: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter
thumbnail: assets/love-top-1000/000144-wXcfWn-Advanced_Terrain_Erosion_Filter/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_terrain_erosion_filter
```

## 简介

Advanced Terrain Erosion Filter 是一个程序地形侵蚀滤镜。它先用基础 FBM 高度场生成山体，再用 `ErosionFilter()` 叠加多层沿坡向组织的 faded gullies，输出高度偏移、坡度变化、侵蚀强度和 ridge map。Image pass 读取这些 packed 数据做高度场 ray marching、树木/排水纹理、天空雾化和材质光照。它适合放入“地形生成 / 侵蚀地貌 / 高度场渲染”的核心教材，而不是水面或 path tracing 样本。

## 视觉理解

缩略图是一块被切开的程序地形：山脉、峡谷、排水沟、岩壁层理、植被色块和远处雾化山体都很明确。它不是海面、水体、星云或抽象图案；视觉主体是高度场地形经过沟蚀滤镜后的地貌结构。

原始标签包括：terrain, landscape, erosion。

原始描述线索：Advanced terrain erosion filter based on stacked faded gullies, with controls for erosion strength, detail, ridge and crease rounding, and with a ridge map for e.g. water drainage. https://blog.runevision.com/2026/03/fast-and-gorgeous-erosion-filter.html

本地目前没有 本地样张，因此前端只能用 thumbnail 和源码说明作为视觉证据。缩略图与源码一致：Buffer A 生成侵蚀后的高度图、ridge map 和树木/调试数据，Image pass 以高度场 ray marching 渲染山体剖面和光照。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加
引用 公共逻辑::二维标量场差分法线与曲率

函数 f生成基础高度与坡度(地图坐标):
    [1] 值与二维导数 = f三层梯度噪声叠加(地图坐标, 频率3, 增益0.1)
    返回 0.5 * 值与二维导数 + (0.5, 0, 0)

函数 f侵蚀滤镜(地图坐标, 高度与坡度, 淡化目标):
    [2] 沟壑方向 = f混合真实坡向与假定坡度(高度与坡度.yz)
    组合掩码 = f由初始坡度计算起效范围()
    最多循环 5 个 octave:
        相位波与导数 = f采样Phacelle四乘四邻域(地图坐标, 沟壑方向)
        沟壑方向 += f更新后续层方向(相位波与导数)
        淡化沟壑 = f按组合掩码混合(淡化目标, 相位波)
        高度与坡度 += 淡化沟壑 * 当前强度
        更新 淡化目标、组合掩码、ridgeMap掩码
        当前强度 *= 0.5
        当前频率 *= 2
    返回 高度坡度增量、累计幅度、ridgeMap、debug

函数 f写BufferA(像素, 键盘):
    基础 = f生成基础高度与坡度(地图坐标)
    侵蚀增量 = f侵蚀滤镜(地图坐标, 基础, 淡化目标)
    如果 Enter切换开启: 清零侵蚀增量
    高度 = 基础.x + 侵蚀增量.x + f高度偏置(侵蚀累计幅度)
    树权重 = f根据高度坡度侵蚀与ridge生成树分布()
    [3] packed = f打包四个8位量(侵蚀偏移, ridgeMap, 树权重, debug)
    返回 (高度, 0, 0, packed)

函数 f写BufferB(像素):
    [4] 值与导数 = f八层梯度噪声叠加(地图坐标)
    返回 (值与导数, 1)

函数 f追踪高度场(射线):
    求射线与地形包围盒的进入和离开距离
    [5] 距离 = 进入距离 + 0.01
    步长倍率 = 0.5
    最多循环 96 次:
        高度差 = 射线点.y - f采样BufferA高度(f世界点转地图UV(射线点))
        更新 阴影近似量 = f最小值(阴影近似量, 高度差 / 距离)
        如果 高度差 < 0:
            如果 是首步且命中侧壁: 返回 侧壁命中或未命中底部
            步长倍率 *= 0.5
            距离 -= 上次步长 * 步长倍率
        否则:
            上次步长 = f绝对值(高度差) + f微小安全增量(高度差)
            距离 += 上次步长 * 步长倍率
    如果 水平面更近: 返回 水材质命中
    如果 距离越过包围盒: 返回 未命中
    返回 地形命中

函数 f解码并着色命中点(命中点, 材质):
    [6] 四邻纹素 = f读取BufferA四个原始纹素()
    高度 = f双线性插值(四邻高度)
    侵蚀、ridge、树、debug = f分别解包后双线性插值(四邻packed)
    法线 = f由中心高度和两个正向邻点构造()
    细节 = f采样BufferB(地图UV)
    返回 f按地面侧壁水面分层并计算BRDF(法线, 侵蚀, ridge, 树, 细节)

函数 f最终图像(像素):
    射线 = f构造轨道相机射线(像素)
    命中 = f追踪高度场(射线)
    颜色 = f解码并着色命中点(命中)
    颜色 += f阴影与反射再追踪(命中点)
    [7] 颜色 = f十六步大气散射(射线, 命中距离, 颜色)
    颜色 = fACES与伽马(颜色)
    如果 抖动纹理已绑定: 颜色 += f采样抖动纹理(像素) / 255
    返回 颜色
```

### 逻辑梳理

1. Common 定义侵蚀演示动画、1080 上限的方形 Buffer 工作区、相机、材质、BRDF 和大气函数；Buffer A 的 ch1 是键盘，Enter 的 toggle texel 可关闭侵蚀。
2. Buffer A 每帧为工作区内像素重算 3 层带解析导数的基础高度，再运行 5 层侵蚀滤镜；它没有自身历史，参数和地图滚动随时间直接变化。
3. 每个侵蚀 octave 调用一次 PhacelleNoise，而每次 PhacelleNoise 固定遍历 4x4 共 16 个 cell，把坡向条纹的值和导数反馈到下一层沟壑方向。
4. Buffer A 的 R 保存最终高度，A 用 pack4 保存侵蚀偏移、ridge map、树权重和 debug；Buffer B 独立生成 8 层值/导数细节，Image 的 ch0/ch1 分别读取这两个 Buffer。
5. Image 先与有限地形盒求交，再以最多 96 次的前进/回退追踪高度场；水面和剖面侧壁是独立材质分支。
6. 命中后才解包完整数据并用三个高度点构造法线；主射线、太阳阴影和反射各会调用 march，最坏可达三次 96 步追踪。
7. 最终材质叠加固定 16 步低空 Rayleigh/Mie 散射、ACES、伽马和抖动；但 shader.json 的 Image 只绑定 ch0/ch1，源码读取的 iChannel2 抖动纹理没有通道协议。

### 关键算法

**1. 带解析导数的基础 fBM。** FractalNoise() 输入二维地图坐标并输出高度及坡度，默认 3 层，频率乘 2、振幅乘 0.1；每层导数还乘当前频率。它符合[多频信号叠加](../公共逻辑/多频信号叠加.md)骨架，但输出不只是标量，高度和坡向在后续侵蚀中必须保持同一坐标尺度。时间滚动拆成整数纹素偏移和小数 UV 偏移，Buffer 生成与 Image 采样由两部分共同对齐。

**2. 沿坡组织的多层 faded gullies。** ErosionFilter() 输入基础 height+slope、fadeTarget 和风格参数，输出 height/slope delta、累计幅度，并通过 out 参数给 ridgeMap/debug。每层 PhacelleNoise 在 16 个随机 cell 上加权正弦/余弦相位，导数决定条纹坡向；当前层再更新 gullySlope、组合起效掩码和下一层 fadeTarget。默认 5 层，所以每个 Buffer A 像素仅侵蚀核心就访问 80 个 cell。它是视觉滤镜，没有水量、泥沙或守恒时间步。

**3. 多语义量压入单通道。** Buffer A 只把最终高度放 R，其 A 通道通过 pack4 压入四个归一化 8 位量。Image 不能直接线性过滤 packed 标量，否则位段会互相污染；GetChannel0Data() 因而先 texelFetch 四邻纹素、分别 unpack4，再对四组数据做双线性插值。代价是一次完整数据读取含 4 次 Buffer A fetch，另加两个邻点高度采样构造法线。

**4. 独立的着色细节 Buffer。** Buffer B 没有输入和历史，每帧为同一工作区生成 8 层 noised() 累积，振幅仅乘 0.95 而频率乘 2，高频能量很强。它只在命中后提供 breakup 和水面法线扰动，不改变地形求交。删除 Buffer B 后山体轮廓、沟壑和 ridge 仍在，但草雪边界、水纹和局部颜色会更平滑。

**5. 有限盒内的前进/回退追踪。** march() 先取 AABB 区间，RAYMARCH_QUALITY=2 令上限为 96。高度差为正时按 abs(altitude)+微增量前进；一旦进入地面，步长倍率持续减半并回退，但没有误差阈值或命中 break，通常会耗尽循环预算。首步进入地形被解释为剖面侧壁，低于 0.35 的侧壁则当作开放底部。该策略是数值接触细化，不是标准 sphere tracing。

**6. 命中后再做高成本解释。** mapHeight() 在每个追踪步只采高度；map() 仅在主命中后解包侵蚀、ridge、树和 debug，并按 1/BUFFER_SIZE 的两个正向邻点构造法线。这对应[二维标量场差分法线与曲率](../公共逻辑/二维标量场差分法线与曲率.md)的前向差分边界：三次高度查询得到法线，采样间距固定在 Buffer 纹素尺度。地面材质再用 ridge 生成排水、用坡度/高度生成植被雪沙；阴影和反射各自重跑 march，但只需要便宜高度。

**7. 大气与未绑定抖动通道。** Image 在可见盒段上固定取 16 个中点，累计 Rayleigh/Mie optical depth 后以 color*transmittance+scattering 合成。随后执行 ACES 和伽马。源码最后访问 iChannel2 作为 1/255 抖动，但 shader.json 的 Image 输入只有 Buffer A、Buffer B；iChannel2Resolution 可能为零，mod 和采样结果依宿主而定。这是实际通道缺口，不应把抖动写成稳定可用功能。

### 难点效果怎样形成

- **沟蚀方向感**来自基础坡度、假定坡度、Phacelle 条纹导数和跨 octave 的 gullySlope 更新。把 ErosionFilter() 替换为普通 fBM，仍有山体，但沟线不再顺坡汇聚，ridge map 也失去排水语义。
- **脊与沟可控性**来自 ridge/crease rounding、onset、detail 和 fadeTarget 的分层掩码，而不是简单提高噪声对比度。关闭后续四层只留第一层，主沟仍可辨认但支流与细脊消失。
- **剖面模型可读性**由有限盒、侧壁 M_STRATA、水位和顶面材质共同形成。删除侧壁材质后高度场仍能渲染，但“切开的地形样本”会退化成悬浮顶面。
- **材质语义复用**依赖 packed 侵蚀/ridge/树数据：同一地貌分析同时驱动排水亮线、植被、遮蔽和调试。将 packed A 直接硬件线性过滤会产生位段串扰，应保留“先解包再插值”。
- **具体删层验证**：关闭 DETAIL_TEXTURE 或令 Buffer B 为零，求交、沟壑、脊线和剖面保持不变，只损失 breakup、水面扰动和细碎材质；关闭 ErosionFilter 则地形变回平滑 fBM，证明侵蚀 Buffer A 是结构层，Buffer B 是着色层。

## 其他信息

### 可复用技巧

- 用 Buffer A 预计算高度、侵蚀量、ridge map 和树木分布，再让 Image pass 专注渲染。
- 沿坡向叠加多 octave gullies，比单纯 height noise 更像真实侵蚀沟和排水纹。
- ridge map 可以同时服务排水、植被、材质分层和调试视图。
- 高度场 ray marching 只需要快速 `mapHeight()`，命中后再读取完整 packed 数据，可降低渲染成本。
- Enter 键对比开关和 `SHOW_RIDGEMAP` / `SHOW_BUFFER` / `SHOW_NORMALS` 宏适合做教学拆分。

### 局限

- 当前没有本地样张，前端预览应使用 thumbnail，并标记为 visual-only。
- 这是侵蚀近似滤镜，不是完整水力侵蚀模拟；没有水量、沉积物传输或迭代流场守恒。
- `FractalNoise`、`SkyColor`、`PhaseMie` 等函数名容易触发误分类，索引时应以 `ErosionFilter()` 和 `Heightmap()` 为主线。
- 参数很多，学习时应先固定一组默认值，再逐项观察 strength、gully weight、ridge rounding、crease rounding 和 cell scale。

### 二次复查记录

复查日期：2026-07-03

- 结构确认：这是地形侵蚀算法演示，不是水体或星云类效果。Buffer A 生成高度图和侵蚀数据，Buffer B 生成补充噪声/detail texture，Image pass 读取两者做高度场 raymarch、材质、树、排水/ridge map、水面和调试视图。
- 关键实现：`ErosionFilter` 是核心，基于 Phacelle Noise 叠加多层 faded gullies，并输出 height delta、slope delta、erosion magnitude 和 ridge map；`Heightmap` 把基础 FBM 高度场、侵蚀强度、gully weight、detail、ridge/crease rounding、onset、cell scale 等参数组合起来，最后用 `pack4` 把侵蚀偏移、ridge map、trees、debug 打包到 Buffer A。
- 交互与演示：Enter 键可关闭侵蚀对比，Common 里还保留 `SHOW_RIDGEMAP`、`SHOW_BUFFER`、`SHOW_NORMALS` 等调试宏；相机默认绕地形自动运动，鼠标按下可控制 orbit 角度。
- 学习价值：适合作为“程序地形后处理滤镜”的高价值样本。后续生成山谷、沟壑、排水纹、侵蚀地貌时，应优先索引它的多 octave gully、ridge map、packed data 和 height-field renderer 拆分。

### 质量审计记录

审计日期：2026-07-08

主分类应保持“自然与环境 / 地形 / 山脉_峡谷”。缩略图和源码都指向山体沟蚀、排水纹、地形剖面和植被分布，不应归入水体、太空、星云、抽象图案或后处理滤镜主类。

技术标签保留“高度场追踪”“程序噪声 / FBM”“法线_阴影_AO”“PBR_BRDF”“键盘交互”“多 Pass 管线”“仅视觉预览”。移除 path tracing、volumetric rendering、space-energy、fractal-folding 和 optimization-code-golf 误判：`march()` 是高度场 ray marching，不是 Monte Carlo path tracing；`PhaseRayleigh` / `PhaseMie` 只服务天空背景；`FractalNoise` 是多 octave 噪声名称，不是 fractal folding；源码体量大也不是 code golf。

教学定位：这是程序地形章节的高优先级案例。它最适合讲“从基础 heightmap 到侵蚀地貌”的中间层：不是物理水力侵蚀，而是用坡向、cellular/Phacelle noise、gully fade、ridge map 和 packed buffer 快速做出可控地貌。
