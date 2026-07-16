# Isosurface with SSS

```yaml
id: WdjfDG
name: Isosurface with SSS
author: tmst
source_url: https://www.shadertoy.com/view/WdjfDG
local_folder: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS
thumbnail: assets/love-top-1000/000119-WdjfDG-Isosurface_with_SSS/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_isosurface_sss_cubemap
```

## 简介

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

## 视觉理解

画面是半透明的青绿色 Mandelbulb/体积等值面，像被内部光照穿透的烟雾雕塑。表面不是硬质实体，而是带 subsurface scattering 的 level surface：背光处会透出内部吸收后的颜色，边缘有轻微景深/模糊感。

原始描述明确说明：第一 pass 计算光穿透到每个 voxel，第二 pass 命中 level surface 并发射那部分光。输入键包括 A/S/D/F，用于 SSS debug、禁用 SSS、法线 debug、深度 debug。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧号：标量，当前帧索引
    鼠标状态：状态，控制相机轨道
    键盘纹理：采样器，A/S/D/F 键控制调试输出
    上一帧 Cube A：立方体采样器，页1=密度，页2绿色通道=向光透射率
    环境立方体贴图：采样器，世界方向映射天空颜色
    当前帧 Buffer A 与 Buffer B：采样器，供后续同帧 Pass 读取

输出
    最终颜色：RGBA，Image 输出的暗角显示颜色

核心数据
    体素坐标：三维位置，128³ 体素索引空间
    密度：标量，解析 Mandelbulb 密度，等值面阈值=0.5
    透射率：权重，范围=0..1，页2绿色通道保存从体素向光积分后的剩余光量
    表面命中：记录，含世界空间位置、体素坐标与沿射线距离
    景深权重：权重，范围=0..1，Buffer A Alpha 驱动最终模糊混合

Pass 依赖
    Common 提供体素分页、密度、表面追踪与着色函数
    Cube A 读取上一帧自身，当前帧写页1密度与页2透射率
    Buffer A 读取当前 Cube A、键盘与环境贴图，输出颜色和景深权重
    Buffer B 当前帧读取 Buffer A 做纵向七点模糊
    Image 当前帧读取 Buffer A、Buffer B、Cube A 与环境贴图；正常帧做横向模糊混合，前三帧重跑表面渲染

引用 公共逻辑::立方体贴图中的三维体数据分页
函数 f生成当前立方体数据页(立方体方向: 单位方向<立方体面空间>, 帧号: 标量) -> RGBA页值:
    [1] 页号, 体素坐标 = f从立方体方向反解分页切片(立方体方向, 体素边长=128, 图块布局=8×8)
    若 页号 == 1: 输出 = (f计算曼德球解析密度(体素坐标, 时间), 1, 1, 1)
    若 页号 == 2:
        世界位置 = 将体素坐标映射到 [-1,1]³ 世界空间
        [2] 透射率 = f沿光线积分体积吸收(世界位置, 光源位置, 帧号, 最多150步, 步长=0.04, 下限=0.01)
        输出 = (1, 透射率, 1, 1)
    其他页不输出有效数据

函数 f沿光线积分体积吸收(
    起点: 三维位置<世界空间>,
    光源位置: 三维位置<世界空间>,
    帧号: 标量,
    最多步数: 标量,
    步长: 距离<世界单位>,
    透射率下限: 权重<0..1>
) -> 透射率<0..1>:
    透射率 = 1；射线方向 = normalize(光源位置 - 起点)
    射线区间 = f求射线与体积包围盒交段(起点, 射线方向)
    循环 步号 = 0 到 步数-1 且 距离 <= 区间终点 且 透射率 >= 下限:
        [3] 密度 = 帧号 < 3 ? f计算曼德球解析密度(当前位置对应体素坐标, 时间) : 读取上一帧 Cube A 页1密度
        透射率 *= 1 - clamp(密度 * 8 * 步长, 0, 1)；距离 += 步长
    返回 透射率

函数 f渲染密度等值面(
    当前像素: 二维位置<像素空间>,
    调试开关,
    当前帧CubeA,
    环境立方体贴图
) -> RGBA:
    相机位置, 观察射线 = f用鼠标或自动轨道建立相机(当前像素, 屏幕尺寸, 时间, 鼠标状态)
    [4] 表面命中 = f按固定步长寻找密度首越界(相机位置, 观察射线, 阈值=0.5, 最多150步, 步长=0.0125, 二分次数=4)
    若 未命中: 颜色 = 采样环境立方体贴图(观察射线)
    否则:
        [5] 法线 = f用六点解析密度梯度估计法线(表面命中.体素坐标, 偏移=0.1)
        透射率 = f从当前CubeA页2八点三线性读取透射率(表面命中.体素坐标)
        [6] 颜色 = f合成透射调色板天空反射与高光(透射率, 法线, 观察射线, 环境立方体贴图, 调试开关)
    返回 (颜色, f由命中距离计算景深权重(表面命中.沿射线距离, 调试开关))

顶层流程
    Cube A:
        当前页值 = f生成当前立方体数据页(当前立方体方向, 帧号)
        将当前页值写入当前帧 Cube A
    Buffer A:
        调试开关 = 从键盘纹理读取 A/S/D/F
        Buffer A = f渲染密度等值面(当前像素, 调试开关, 当前帧CubeA, 环境立方体贴图)
    Buffer B:
        [7] Buffer B = (对当前帧 Buffer A RGB 做纵向七点模糊, 1)
    Image:
        如果 帧号 < 3: 场景颜色 = f渲染密度等值面(当前像素, 调试开关, 当前帧CubeA, 环境立方体贴图).RGB
        否则:
            清晰颜色与景深权重 = 读取当前帧 Buffer A
            模糊颜色 = 对当前帧 Buffer B RGB 做横向七点模糊
            场景颜色 = mix(清晰颜色, 模糊颜色, 景深权重)
        最终颜色 = f为显示颜色添加暗角(场景颜色, 当前像素, 屏幕尺寸)
```

### 逻辑梳理

一句话心智模型：先把三维密度和向光透射率分页缓存到 Cube A，再追踪 `density=0.5` 等值面完成表面着色，最后用 Alpha 控制的可分离模糊形成柔软半透明外观。

1. **把三维数据装进立方体页。** Common 将 `[-1,1]³` 划为 `128³` 体素，并把每页的 128 个 x 切片分装到 cubemap 两个相反面上的 `8×8` 图块。方向反解后产出页号与体素坐标，页1占 x 主轴面保存密度，页2占 y 主轴面保存透射率；分页让后续 Pass 能用普通 cubemap 访问三维缓存。
2. **生成密度与向光透射率。** Cube A 对页1体素计算解析 Mandelbulb 密度；页2从对应世界点朝光方向最多走 150 个固定步，将每步密度转为吸收并累乘剩余透射率，低于 0.01 或离开盒子即停止。输出绿色通道的 0 到 1 透射率供表面着色使用，这只是单方向吸收预计算，不包含散射或到光源距离截断。
3. **处理初始化与上一帧依赖。** Cube A 的通道0读取上一帧自身；前三帧页2沿光线每次都重新计算解析密度，稳定后改读上一帧页1。当前透射率因此在正常帧有一帧时序差，但每体素最坏成本从 150 次分形密度查询降为 150 次 cubemap 读取，初始化阶段则可能达到 1200 轮分形迭代。
4. **沿相机射线寻找密度首越界。** Buffer A 从键盘取得 A/S/D/F 调试开关，用鼠标或自动轨道建立相机，并以 `0.0125` 固定步长寻找首个 `density>0.5` 的位置；命中后再做四次二分式细化。输出是等值面位置而非 SDF sphere tracing 交点，最多 154 次解析密度查询，起步哈希用于分散固定步长条带。
5. **把几何方向与缓存光量接上。** 命中体素在三个轴的正负偏移处查询六次解析密度，负梯度归一化后得到法线；同一点从页2八个邻近体素三线性读取平滑透射率。法线负责表面朝向，透射率负责内部亮度，两者产出互补数据供材质合成，命中像素最多调用 160 次密度函数。
6. **完成表面材质与景深权重。** 透射率在内外两套调色板间插值，并进入 Blinn 高光；法线和观察方向还控制受限 Schlick 反射与环境 cubemap 采样。Buffer A 的 RGB 保存表面或天空颜色，Alpha 单独保存景深权重，A/S/D/F 可切换透射、禁用 SSS、法线和景深调试视图。
7. **用当前帧缓存柔化显示。** Buffer B 对当前 Buffer A 做七点纵向模糊，正常帧的 Image 再对 Buffer B 做七点横向模糊，并以未模糊的 Buffer A Alpha 在清晰色和模糊色之间混合；前三帧 Image 会独立重跑一次表面渲染。最终暗角后的画面来自“缓存透光 + 密度等值面 + 表面反射高光 + 屏幕柔化”，初始化帧的表面追踪成本会实际发生两遍。

### 关键算法

**1. 本例的双面双页切片布局。** 复用[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)。`vcubeFromLMN()` 令 `l=round(lmn.x) mod 128`，以 `l mod 8` 和 `floor(l/8) mod 8` 选 `128×128` 小图块；前后 64 层分置相反 cubemap 面。与公共骨架相比，本例不用 LOD：页 1 绑定密度，页 2 绑定透射率，并用 x、y 两组主轴面隔离两类数据。源码 page 3 分支有重复赋值 `fv = fv = ...`，但 page 3 从未写出。

**2. 每体素向光透射预计算。** `march()` 先求射线在体盒内的区间，每步计算 `alpha=clamp(density·8·0.04,0,1)`，再更新 `T_{k+1}=T_k(1-alpha)`；`T` 是到该体素的剩余光量。最多 150 步，越过盒终点或 `T<0.01` 提前停止。它只有吸收，没有多方向散射，也没有按点到光源的实际距离截断。

**3. 初始化和上一帧密度的成本差。** `getPage1()` 在 `iFrame<3` 时直接执行 `doPage1()`，每个密度样本最多跑 8 轮 Mandelbulb；稳定后则采样上一帧 cubemap。页 2 的单体素最坏取 150 个密度样本，初始化时最多对应 1200 轮分形迭代，之后是 150 次 cubemap 读取；自反馈语义决定其不是当前帧页 1。

**4. 密度阈值首越过。** `hitSurface()` 以 `0.0125` 固定推进，最多取 150 个解析密度样本；命中条件是 `density>0.5`，不是距离小于 epsilon。首次越界后做 4 次二分式修正，所以命中路径最多调用 154 次 `fDensity()`；盒未相交、越界或预算耗尽均返回未命中。像素哈希只抖动起步位置，用来分散固定步长条带。

**5. 解析法线与缓存透光分工。** `getNormalInterp()` 在体素坐标三个轴的 `±0.1` 处做 6 次差分并取负梯度，因为密度向内部增大；命中像素合计最多 `154+6=160` 次密度函数，即最多 1280 轮 Mandelbulb。`getLightInterp()` 另读页 2 的 8 个整数邻点做三线性插值，只平滑光缓存，不决定几何命中。

**6. 表面材质合成。** `lightAmount` 在内外两套余弦调色板间插值，并乘到透光层和 Blinn 高光；Schlick 项 `mix(R0,1,(1-cosTheta)^5)` 被限制到 `[0.025,0.125]`，只补湿润边缘。命中另有 1 次天空 cubemap 反射采样，A/S/D/F 分别暴露透光、禁用 SSS、法线和景深权重。

**7. alpha 驱动的可分离模糊。** Buffer B 固定读 Buffer A 7 次；正常 Image 读 Buffer A 1 次、Buffer B 7 次。混合权来自未模糊的 Buffer A alpha，Buffer B 自己把 alpha 写为 1。前三帧 Image 与 Buffer A 各执行一次 `mainRender()`，因此表面追踪成本实际出现两遍。

### 难点效果怎样形成

- 雕塑轮廓来自连续 Mandelbulb 密度的 `0.5` 等值面，内部青白透光来自每体素向光吸收缓存；二者数据来源不同，亮部不是普通法线漫反射。
- 有机湿润感由透光调色板、受限 Fresnel 和窄 Blinn 高光叠加；景深 alpha 与两级模糊只柔化成片，不改变体内光。
- 删除页 2 的 `march()` 并把 `lightAmount` 固定为 `0.5` 后，Mandelbulb 轮廓、法线高光、天空反射和模糊都保留，但背光穿入内部的明暗结构消失，表面退化为均匀双色材质。
- 把阈值追踪替换成直接使用 `distanceEstimation()` 推进，仍可能保留近似分形外形，却不再求 `smoothstep` 密度场的同一等值面，阈值厚度与二分后的边界会改变。

## 其他信息

### 可复用技巧

- cubemap face 可被当作 3D voxel page 存储，适合在 Shadertoy 中实现体数据缓存。
- 先把密度和 light penetration 分 page 存储，再由最终渲染 pass 查询，可分摊复杂体积分。
- `density > threshold` 的 level surface 命中后用二分细化，能得到比固定步长更稳定的表面。
- 用键盘切换 only SSS / no SSS / normal / depth，是复杂材质调试的好模式。

### 局限

- 本地预览标记为 `visual-only`，因为 cubemap feedback、page packing、keyboard debug 和多 buffer blur 都需要样本级验证。
- 128^3 voxel + 150 步 light march 的成本较高，实时性依赖 Shadertoy 的 cubemap pass 行为。
- 目前密度函数写死为 Mandelbulb；替换成其他体数据需要同时考虑 density、normal 和 light page。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：半透明、次表面散射与有机材质、多 Pass 管线、反馈 Buffer 与时间累积、云、雾、烟与体积积分、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

一个把 128^3 密度场和光穿透结果打包进 cubemap page，再渲染 Mandelbulb 等值面的 SSS shader。它不是简单表面 shader，而是“预计算体光照 + 等值面命中 + 后处理 blur”的完整管线。

学习要点：
- Common 的 `BOX_N=128` 和 `vcubeFromLMN/lmnFromVCube` 定义了 3D volume 到 cubemap page 的映射，这是整篇的底层数据结构。
- Cube A page 1 存密度，page 2 存每个 voxel 朝光源积分得到的 light penetration；最终 SSS 不是屏幕空间假光，而是查询预计算体光照。
- Buffer A 的 `hitSurface()` 沿相机 ray 找 `density > D_SURF` 的等值面，并用二分细化命中点，再用密度梯度求法线。
- `getLightInterp()` 手写三线性采样 page 2，避免最近邻 voxel 光照造成格子感或闪烁。
- A/S/D/F debug 把 only SSS、no SSS、normal、depth/blur 暴露出来，是学习复杂材质管线时非常好的分层验证入口。

练习方向：
- 第一阶段画 cubemap page packing 图。标出 page 1 密度、page 2 光穿透分别落在哪些 face/切片，以及 `BOX_N=128` 的体素坐标如何通过 `vcubeFromLMN/lmnFromVCube` 映射。
- 第二阶段直接预览密度体。把 Cube A page 1 按切片显示出来，检查密度场初始化、Mandelbulb 密度范围、feedback 顺序、空 page fallback 和边界体素是否正确。
- 第三阶段替换简单密度。把 `fDensity()` 临时换成球体、盒体、噪声团三种密度，验证后续等值面命中和 SSS 管线不是只能服务 Mandelbulb。
- 第四阶段计算光穿透 page。单独显示 page 2 的 light penetration，比较无吸收、弱吸收、强吸收和不同光源方向下的体内亮度分布。
- 第五阶段验证三线性采样。对比最近邻、手写三线性、降低体素分辨率三种情况，观察格子感、闪烁和表面半透明亮度的变化。
- 第六阶段拆等值面命中。显示 `hitSurface()` 的步数、第一次越过 `D_SURF` 的位置、二分细化结果、密度梯度法线和失败射线，理解它不是普通 SDF march。
- 第七阶段整理 A/S/D/F debug。依次输出 only SSS、no SSS、normal、depth/blur，并把四种模式拼成教学图，用来说明预计算体光照和表面 shading 的分工。
- 第八阶段写迁移路线。真实引擎中把 cubemap page 改成 3D texture / volume texture，把 Shadertoy feedback 改成 compute 或离线 bake；本地 renderer 后续需要专项验证 cubemap feedback 与键盘 debug。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“把三维体数据塞进 Shadertoy cubemap，再在等值面上读取预计算光穿透”的高价值样本。它不是普通 Mandelbulb raymarch，也不是屏幕空间 SSS；真正独特的是 page packing、密度缓存、light penetration cache、level surface 命中和后处理 blur 串成了完整体材质管线。

教学拆解建议按数据流讲：

- Common 先定义三维体素坐标系统。`BOX_N = 128`，`vcubeFromLMN(page,lmn)` 把一个 128^3 volume page 映射到 cubemap 的两个 face，`lmnFromVCube()` 再从 cubemap rayDir 反推 page 和 voxel 坐标。
- Cube A 的 page 1 存密度。`fDensity()` 当前使用 Mandelbulb distance estimation，再通过 `smoothstep(0.1, -0.1, dRaw)` 转为密度场；替换它就能把同一套 SSS 管线用于其他 level surface。
- Cube A 的 page 2 存光穿透。`march(p, normalize(LIGHT_POS - p))` 从每个 voxel 朝光源走 150 步，根据 page 1 密度累计 alpha attenuation，得到该体素能收到多少内部透光。
- Buffer A 才是最终表面渲染。`hitSurface()` 沿相机 ray 找到 `density > D_SURF` 的等值面并用 4 次二分细化，`getNormalInterp()` 用密度梯度当法线，`getLightInterp()` 从 page 2 三线性采样光穿透值。
- Buffer B / Image 是 separable blur。Buffer A 的 alpha 存 blur amount，Image 在清晰结果和横向/纵向 blur 之间混合，形成柔化和景深感。

源码复核补充：

- page 1 第一帧用 `INITIALIZING ? doPage1(lmn) : texture(...)` 避免 page 2 在密度未写入时读空值，这是 cubemap feedback 初始化的关键。
- `getLightInterp()` 手写 8 点插值，避免 voxel 采样只有最近邻导致 SSS 闪烁或格子感。
- Schlick 反射被 clamp 到 0.025 到 0.125，说明视觉目标不是强玻璃反射，而是让湿润/半透明边缘保留一点高光。
- A/S/D/F debug 键分别把 only SSS、no SSS、normal、depth/blur 暴露出来，很适合教学时逐层解释“密度 -> 法线 -> 光穿透 -> 最终材质”。

学习定位：

- 适合放在“体素缓存与半透明材质”章节，和单纯屏幕空间 SSS、普通透明折射、表面 SDF 分开。
- 对 AI 检索很有价值的关键词是：cubemap volume packing、voxel page atlas、level surface hit、density threshold、light penetration cache、trilinear voxel lookup、subsurface scattering approximation。
- 迁移到真实引擎时应把 cubemap page 改成 3D texture / volume 纹理；保留“密度预计算 + 光穿透预计算 + 等值面渲染”的结构即可。

### 质量审计记录

- 分类确认：应归入体素网格/体数据缓存/半透明 SSS 材质章节。它不是普通 Mandelbulb 表面，而是密度场与光穿透缓存驱动的等值面渲染。
- 技术可信度：现有分析准确覆盖 128^3 cubemap page packing、密度 page、light penetration page、等值面命中、三线性采样、A/S/D/F debug 和 separable blur。需要把本地验证需求保留在后续计划里。
- 学习价值：适合讲“Shadertoy 中如何模拟体数据管线”。读者能理解 3D texture/volume cache 的思路，即使实现上用 cubemap page 绕过限制。
- 对照关系：可与 SSS 球体、体积云、voxel DDA、Mandelbulb 表面和真实引擎 3D texture 对照；本例代表体素缓存 SSS 的高级路线。
