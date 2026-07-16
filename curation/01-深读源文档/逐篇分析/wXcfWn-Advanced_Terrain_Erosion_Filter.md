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

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：四维输入，像素空间按钮状态与位置
    键盘纹理：二维采样器，Buffer A iChannel1；Enter toggle 可关闭侵蚀
    抖动纹理：二维采样器，Image 源码 iChannel2；shader.json 未绑定，分辨率可能为0

输出
    最终颜色：RGBA，显示空间，alpha=1

核心数据
    地形缓存：当前帧 Buffer A，R=最终高度，G/B=0，A=四个8位量打包后的浮点位模式
    打包地形属性：四标量，侵蚀偏移、ridge map、树权重、debug，解码后约为0..1
    细节缓存：当前帧 Buffer B，RGB=八层梯度噪声值与二维导数，A=1
    高度差：带符号标量，世界单位；射线点 y 减缓存高度，用于高度场交叉而非三维 SDF
    追踪结果：记录，包含近似射线距离、材质标识和阴影近似量
    材质标识：0类地面、剖面侧壁或水面，具体常量由 Common 定义

Pass/模块依赖
    Common -> Buffer A、Buffer B、Image：侵蚀参数、相机、材质、BRDF与大气函数
    键盘 -> Buffer A 当前帧地形缓存；Buffer A 不读取历史
    Buffer B 独立生成当前帧细节缓存；不读取历史
    Buffer A + Buffer B + 未绑定抖动纹理 -> Image 最终颜色

函数 f生成带导数基础高度(地图坐标: 二维位置<地图空间>) -> 向量<高度与二维坡度>
函数 f叠加淡化沟壑侵蚀(地图坐标: 二维位置<地图空间>, 基础场: 向量<高度与坡度>) -> 记录<高度坡度增量与属性>
函数 f追踪缓存高度场(起点: 三维位置<世界空间>, 方向: 单位方向<世界空间>) -> 记录<距离、材质、阴影近似>
函数 f解码缓存并着色表面(命中位置: 三维位置<世界空间>, 材质: 标识) -> 颜色<线性RGB>

顶层流程
    Buffer A：
        [1] 基础高度与坡度 = 三层梯度噪声的值和解析二维导数，缩放后抬到0.5基准高度
        [2] 从真实坡向与假定坡度建立沟壑方向，最多5层调用4×4 Phacelle邻域；每层用值与导数更新后续方向、淡化目标、作用掩码与ridge map
        如果键盘 Enter toggle 开启：清零侵蚀增量，但仍保留基础高度
        最终高度 = 基础高度 + 侵蚀增量 + 侵蚀累计幅度产生的偏置
        由高度、坡度、侵蚀与ridge计算树权重
        [3] 把侵蚀偏移、ridge、树权重、debug各量化为8位并打包进A通道浮点位模式
        地形缓存 = (最终高度, 0, 0, 打包属性)

    Buffer B：
        [4] 对地图坐标叠加八层梯度噪声，输出值与解析二维导数
        细节缓存 = (噪声值, x导数, y导数, 1)

    Image：
        由当前像素、时间与鼠标建立世界空间轨道相机射线，并与有限地形盒求进入/离开距离
        [5] 从进入距离+0.01开始，最多96次比较射线点与缓存高度：高度差为负就把步长倍率减半并回退，否则按高度差前进
        首步穿入侧壁时按高度决定剖面命中或底部未命中；水面解析盒更近时改成水材质；越过地形盒则未命中
        如果未命中：以天空和雾着色
        否则：
            [6] 原样读取 Buffer A 四邻纹素，分别解包A通道后再双线性插值属性；用中心、+x、+y高度构造真实高度场几何法线
            读取 Buffer B 细节，按地面、剖面或水面计算材质与BRDF
            太阳阴影和环境反射可各再调用一次最多96步的高度场追踪
        [7] 沿相机段固定16步累计低空 Rayleigh/Mie 散射，并与表面或天空颜色合成
        施加ACES和1/2.2幂
        按 iChannel2 分辨率平铺读取抖动；该通道未绑定时源码的取模与除法语义无有效资源保证
        最终颜色 = (显示RGB, 1)
```

### 逻辑梳理

一句话心智模型：先把带坡度的基础噪声过滤成沟壑地形并缓存属性，再追踪这个二维高度场，最后按解码出的侵蚀、山脊与细节完成材质和大气。

1. **生成可导的基础地形。** Buffer A 从地图坐标取得三层梯度噪声的高度和解析坡度，产出基础高度场。坡度会直接进入侵蚀方向计算，解析导数避免额外差分采样，是后续沟壑稳定沿坡发展的前提。
2. **让沟壑逐层沿坡传播。** 已有高度与坡度后，侵蚀滤镜最多叠5层淡化沟壑；每层查询4×4共16个 Phacelle cell，并把值与导数反馈成下一层方向。产出高度坡度增量、ridge与调试属性；成本约随5层邻域固定增长，方向反馈决定可见排水纹理。
3. **压缩地形及辅助属性。** 上一步的侵蚀结果与基础高度合成最终高度，再生成树分布；四项辅助数据各量化为8位并打包进 Buffer A 的A通道。产出的 R 高度供追踪快速读取，打包属性只在命中后解码，减少 Buffer 通道占用。
4. **独立准备微观细节。** Buffer B 不依赖地形缓存，直接生成八层梯度噪声及导数，产出当前帧细节纹理。Image 后续用它打散地面材质并扰动水面法线；两个 Buffer 每帧重算，没有跨帧收敛等待。
5. **追踪二维高度场交叉。** Image 已拿到缓存高度与相机射线，在有限盒内比较射线点 y 和地形高度，负值时回退减半、正值时前进，产出地面、侧壁、水或未命中记录。这是高度场交点搜索，不是严格SDF球面追踪；最多96轮和盒边界限制成本与可见范围。
6. **只在命中点恢复完整材质。** 已有命中位置后，本步读取四邻原始纹素，先分别解包再插值侵蚀、ridge、树与debug，并从邻近高度构造几何法线，产出地面/剖面/水面颜色。阴影和反射可再次追踪高度场，最坏主线加两条辅助线各96步，是主要渲染成本。
7. **合成空气并暴露资源缺口。** 表面或天空色沿观察段叠加固定16步低空散射，再经过ACES、gamma和抖动成为最终颜色。源码读取 `iChannel2` 抖动纹理，但 shader.json 只绑定两个 Buffer；缺失资源时分辨率为0相关计算没有可靠语义，可能出现无效值而非稳定的“无抖动”结果。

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
