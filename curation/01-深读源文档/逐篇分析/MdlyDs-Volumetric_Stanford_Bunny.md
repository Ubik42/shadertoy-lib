# Volumetric Stanford Bunny

```yaml
id: MdlyDs
name: Volumetric Stanford Bunny
author: SebH
source_url: https://www.shadertoy.com/view/MdlyDs
local_folder: assets/love-top-1000/000175-MdlyDs-Volumetric_Stanford_Bunny
render_sample: artifacts/render-samples/MdlyDs-Volumetric_Stanford_Bunny.png
deep_status: reviewed_visual_and_code
```

## 简介

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

## 视觉理解

截图是在黑色背景和粗糙地面上方的一团半透明 Stanford Bunny 体积。兔子不是实体网格，而像被噪声侵蚀后的白蓝橙色烟雾/云团，底部在地面上留下暖色散射和阴影。

画面重点是“把一个离散体素模型当 participating media 渲染”，而不是传统 SDF 表面。

## 代码理解与教学拆解

### 整体流程伪代码

```text
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标位置：二维位置，像素空间，Y分量控制侵蚀强度
    地面纹理：二维采样器，通道0；RGB为底色，G还用于高度差分法线
    压缩兔数组：只读配置，1024个uint编码32x32x32占据体，每项32位对应Y列
输出
    最终颜色：RGBA，显示空间，A=1
核心数据
    世界射线：记录，世界空间起点与单位方向
    体坐标：三维位置，单位盒纹理空间，范围约0..1
    介质密度：非负标量，压缩占据经FBM侵蚀后的参与介质密度
    视线透射：权重，范围0..1，沿主射线逐步衰减
    光线透射：RGB权重，沿光方向固定距离积分得到
    散射亮度：线性RGB，沿主射线累积
    地面颜色：线性RGB，带纹理法线、点光衰减和体积阴影

函数 f采样压缩兔体占据（源码 sampleBunny）(体坐标: 三维位置<单位盒纹理空间>) -> 标量<插值占据>:
    体素坐标 = clamp(32 * 体坐标, 0, 31)
    下层整数坐标 = f转整数(体素坐标)
    上层整数坐标 = min(下层整数坐标 + 1, 31)
    [1] 四个压缩字 = f读取四条XZ体素列(压缩兔数组, 下层整数坐标, 上层整数坐标)
    八角占据值 = f提取上下Y位(四个压缩字, 下层整数坐标.y, 上层整数坐标.y)
    返回 f沿Y再X再Z三线性插值(八角占据值, fract(体素坐标))

函数 f查询侵蚀兔体密度（源码 getDensity）(体坐标: 三维位置<单位盒纹理空间>, 时间: 标量<秒>, 侵蚀强度: 标量) -> 标量<非负密度>:
    占据值 = f采样压缩兔体占据(体坐标)
    如果 占据值 == 0: 返回 0
    [2] 四层噪声 = f线性随机FBM(12 * 体坐标 + 时间横向偏移)
    返回 占据值 * max(0, 5 * 侵蚀强度 * 四层噪声 - 2)

函数 f沿光线积分体积透射（源码 getShadowTransmittance）(体坐标: 三维位置<单位盒纹理空间>, 采样距离: 距离<体积空间>, 阴影步长: 距离<体积空间>) -> 权重<RGB>:
    光方向 = normalize(光位置 - 体坐标)
    阴影透射 = 1
    [3] 循环 阴影距离 = 0; 阴影距离 < 采样距离; 阴影距离 += 阴影步长:
        阴影密度 = f查询侵蚀兔体密度(体坐标 + 阴影距离 * 光方向, 时间, 侵蚀强度)
        阴影透射 *= exp(-阴影密度 * 消光系数 * 阴影步长)
    返回 阴影透射

顶层流程
    [4] 世界射线, 光位置, 侵蚀强度 = f由相机时间与鼠标建立状态(当前像素, 屏幕尺寸, 时间, 鼠标位置)
    地面点, 地面坐标, 地面底色 = f计算地面采样点并读取通道0(世界射线)
    [5] 如果 世界射线.方向.y < 0: 场景颜色 = f由地面底色与四点差分法线并乘40步体积阴影(地面点)
    体积起点 = f世界位置转单位盒坐标(世界射线.起点)
    [6] 进入距离, 离开距离 = f射线盒六平面求交(体积起点, 世界射线.方向)
    如果 进入距离 < 离开距离 且 离开距离 > 0:
        散射亮度 = 0; 视线透射 = 1
        [7] 循环 距离 = 进入距离; 距离 < 离开距离; 距离 += 0.01:
            当前体坐标 = 体积起点 + 距离 * 世界射线.方向 + 0.5; 当前密度 = f查询侵蚀兔体密度(当前体坐标, 时间, 侵蚀强度)
            光线透射 = f沿光线积分体积透射(当前体坐标, 1.0, 0.1)
            [8] 单步散射 = f解析积分入射散射(当前密度, 光线透射, 光衰减, 步长=0.01)
            散射亮度 += 视线透射 * 单步散射
            视线透射 *= exp(-max(1e-10, 当前密度 * 消光系数) * 0.01)
        [9] 场景颜色 = 视线透射 * 场景颜色 + 散射亮度
    输出颜色 = f线性转伽马(场景颜色), alpha = 1
```

### 逻辑梳理

一句话心智模型：把压缩体素兔解码成可查询密度，只在射线穿过单位盒的区间内累积吸收和散射，再让剩余透射率显出后方地面。

1. **建立体积相机与全局介质状态。** Image Pass 已拿到像素、时间和鼠标，本步生成世界空间射线，把起点缩放平移到单位盒坐标，并更新盒空间光源与侵蚀强度。后续地面和体积查询共享这些状态；源码只缩放起点而不缩放方向，因此盒空间步长对应更大的世界距离。
2. **从压缩位列恢复兔体占据。** 已有单位盒体坐标，本步以 X/Z 选择 `packedBunny[1024]` 中四条 Y 列，从每个 `uint` 提取上下两个 bit，再三线性插值得到连续占据。该值交给密度函数；默认每次四次数组读取，近邻编译档可降为一次并改善部分驱动兼容性。
3. **用噪声把占据变成侵蚀密度。** 已有插值占据和侵蚀强度，本步让空占据立即返回，其余位置用四层随机 FBM 门控为非负介质密度。视线和光线积分都消费同一密度，所以侵蚀会同步改变兔子轮廓、内部透明度与阴影；空体素虽省去噪声，主循环仍不会跳过空段。
4. **先完成地面着色与体积投影。** 已有世界射线和地面纹理，本步求地面交点，向下视线用四个 G 通道高度样本估计法线，并沿光方向固定 40 步查询兔体密度。产出带点光衰减和体积阴影的地面颜色，作为主积分后的透射背景；未钳制负点积可能把负色送入最终 `pow`。
5. **用单位盒裁出有效积分区间。** 已有盒空间射线，本步通过三个轴的 slab 交集得到 near/far，仅在 `near<far && far>0` 时继续。输出连续参数区间给体积循环，而不是兔子表面、法线或 voxel 命中；相机位于盒内时负 near 未钳到零，是现有边界风险。
6. **为每个主样本估算入射光。** 已进入盒内区间，本步以 `0.01` 推进，每个位置查询一次视线密度，再沿光方向固定 10 步连乘 Beer-Lambert 透射。所得光线透射交给单步散射；采样长度固定为 1 而非真实光距，也没有透射率阈值早停，嵌套密度查询构成主要成本。
7. **累积散射并闭合背景透射。** 已有当前密度、光线透射和历史视线透射，本步用常系数区间的解析积分累加散射，同时衰减视线透射，直到 `t>=far`。最终以“视线透射乘地面颜色 + 散射亮度”合成并做 1/2.2 幂；不透明 RGBA 显示的是半透明参与介质兔，而非实体表面。

### 关键算法

**1. 1024 个整数保存了完整的 `32^3` 占据体。** X/Z 通过 `arrayCoord=x+32z` 定位 32x32 条列，Y 用 `word & (1u<<y)` 取位。默认三线性路径读取四个相邻 XZ 列的 `uint`，从每列取下、上两个 Y 位，共得到八角占据值，再按 Y、X、Z 插值；它是四次数组读取和八次位测试，不是八次 3D 纹理采样。`VOLUME_FILTERING_NEAREST=1` 时退化为一次整数读取，可绕过部分驱动无法编译大常量数组的问题。

**2. 占据值经未钳制 FBM 门控后才成为介质密度。** `linearRandFBM` 调四层 `linearRand`，权重为 32、16、8、4 后只除以 32，再做 `0.5c+0.5`，理论值可越出 `[0,1]`。默认密度因子是 `max(0,5*erosionStrength*noise-2)`；侵蚀强度为 1 时噪声低于 0.4 的位置被切空。每次非空密度查询执行 4 次三线性随机噪声，每次噪声又取 8 个格角，共 32 次 `rand`；空占据则跳过这些噪声成本。

**3. 体积阴影是固定距离的 Beer-Lambert 连乘。** `shadow*=exp(-density*(absorption+scattering)*ds)`。地面调用参数 `(2.0,0.05)`，固定 40 步；每个主体积样本调用 `(1.0,0.1)`，固定 10 步。它只朝 `normalize(Lpos-p)` 前进，却没有把采样距离设成真实光源距离，也没有透射阈值早停，因此可能在光源前停止或越过光源继续吸收。

**4. 世界空间与体积空间使用同一条射线的不同参数化。** `worldPosTocubePos(p)=0.15p+(0,-0.5,0)`，但方向不乘 0.15；均匀缩放不改变射线轨迹，只让盒空间步长 0.01 对应约 0.0667 世界单位。源码注释称盒的世界尺寸为 4，而按 0.15 缩放和 `[-0.5,0.5]` 边界实际约为 6.67，这是注释与行为冲突。全局 `Lpos` 和鼠标改写的 `erosionStrength` 都在进入采样循环前更新。

**5. 地面既接收纹理细节，也接收体积阴影。** 通道 0 的主颜色采样在视线方向判断之前就执行一次；向下射线再读取四个绿色高度样本，以两条斜向量叉积构造法线，所以最多五次外部纹理采样。地面颜色乘点光距离衰减、彩色入射亮度、`dot(N,L)` 和 40 步阴影；点积未钳制为非负，负颜色进入最终 `pow` 存在 NaN 风险。

**6. slab 求交只裁剪体积区间，不命中兔子表面。** 对三个轴分别计算到 `-0.5/+0.5` 平面的参数，`near=max(tmin)`、`far=min(tmax)`；条件仅为 `near<far && far>0`，没有把相机位于盒内时的负 `near` 钳到 0。后续每个位置仍要读密度，盒相交不提供 voxel、法线或材质 ID，所以不能归为 DDA 或解析兔子表面求交。

**7. 主循环预算由盒内长度决定，没有固定整数上限或空空间跳过。** 步长是 0.01，唯一停止条件是 `t>=far`。当前射线长度位于 `[0.9,1]`，单位盒最长弦为 `sqrt(3)`，因此单像素理论最多约 `ceil(sqrt(3)/(0.9*0.01))=193` 个主样本。每步 1 次视线密度加 10 次阴影密度，最多 2123 次；若再走地面 40 步阴影，总计最多 2163 次密度查询。

**8. 单步散射使用常系数区间的解析积分。** 入射源项 `S=L*attenuation*shadow*density*scattering`，消光 `sigma=max(1e-10,density*(absorption+scattering))`，区间积分为 `Sint=S*(1-exp(-sigma*dt))/sigma`。这比直接用 `S*dt` 在高密度下稳定，但没有相函数，光源方向性只通过阴影与距离衰减表达。最坏全占据路径按默认三线性与 FBM 计算，可达 8652 次压缩整数读取和 69216 次 `rand`，说明主要成本来自嵌套光线密度查询。

**9. 合成保留的是背景透射，不是表面 alpha。** `color=transmittance*ground+scatteredLuminance` 让地面从低密度兔体后方透出，最后只做 `pow(color,1/2.2)` 并把 alpha 固定为 1。`distanceAttenuation` 使用 `linAtt^2/distance^2`，距离为零时没有 epsilon；主循环里声明的 `stepSizeShadow` 未被调用使用，实际参数是字面量 0.1，入口开头写入的测试 `fragColor` 也会被最终结果完全覆盖。

### 难点效果怎样形成

兔子轮廓先由 bit-packed 占据资产决定，三线性过滤把台阶体素变成软密度，四层侵蚀噪声再挖出烟雾边缘；视线消光提供半透明厚度，逐样本体积阴影建立耳朵、躯干内部的明暗层次，彩色散射和纹理地面负责最终空间关系。这里没有兔子网格、SDF 命中或 voxel DDA，所有可见形体都来自沿盒区间的密度积分。

关闭 `getShadowTransmittance`、令光线透射恒为 1 后，兔子的硬编码轮廓、噪声侵蚀、视线透明度和地面仍保留，但内部朝背光方向的层次与地面上的兔形体积阴影消失，云体会变得均匀发亮。若只把三线性切为 nearest，整体兔形和散射流程保留，边界则恢复明显的 32 级体素台阶。

## 其他信息

### 可复用技巧

- 小体素资产可以用 bit-packed `uint` 数组直接塞进 shader，适合演示固定 volume。
- 体积 raymarch 先求包围盒 near/far，可以避免在空空间浪费步数。
- 密度采样、光源透射、视线透射要分层写，调参会清楚很多。
- 地面先渲染，再用 `transmittance * surface + scattered` 合成，是体积和实体场景混合的基础模式。

### 局限

- 巨大的常量数组对编译器和驱动都敏感，原作者也标注了平台兼容问题。
- 单 pass 同时做体积、阴影和地面，步数高，移动端风险较大。
- bunny 数据是固定资产，泛化到任意模型需要外部 3D texture 或预处理管线。

### 教学拆解建议

- 标签建议：bit-packed volume、Stanford Bunny、体素密度、体积阴影、包围盒裁剪、Frostbite 散射。
- 手册中应画出 `uint bit occupancy -> density sample -> shadow transmittance -> surface composite`。
- 可与 3D texture 管线对比：本条把固定小体素资产直接硬编码进 shader。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：云、雾、烟与体积积分、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个把 32 立方 Stanford Bunny 体素硬编码进 shader 的体积散射示例。它通过 bit-packed occupancy、噪声侵蚀、包围盒裁剪和体积阴影，在单 pass 中做出带地面投影的半透明兔子云。

学习要点：
- 这篇是 bit-packed voxel asset 作为 participating media 渲染，不是 mesh Stanford Bunny 或 SDF 表面。
- `packedBunny[1024]` 把 `32^3` occupancy 压进 32x32 个 `uint`，y 方向由同一个 uint 的 32 个 bit 表示。
- `sampleBunny` 在 bit occupancy 上做近邻或手写三线性过滤，把离散模型变成可采样密度。
- `getDensity` 把体素占据和 FBM 噪声侵蚀合成，让固定 bunny volume 具有烟雾/云团边缘。
- 主渲染先用 `cube` 求 ray-box near/far，只在体积盒内步进，避免空空间浪费。
- 每个 sample 既更新视线 transmittance，也调用 `getShadowTransmittance` 估算光源方向透射。
- 地面先按纹理和法线渲染，再用 `transmittance*surface + scatteredLuminance` 与体积合成。

练习方向：
- 第一阶段先用极小体素资产练手。定义一个 8^3 或 16^3 的 bit-packed occupancy 数组，写函数从 voxel 坐标计算一维 index、uint 下标和 bit 位；输出当前采样点的 voxel 坐标、bit index、occupancy，确认打包寻址没有错。
- 第二阶段复现 32^3 bunny 的数据思想。把 `packedBunny[1024]` 当作体素资产数据库来理解：x/z 决定 uint 位置，y 方向由一个 uint 的 32 个 bit 表示；画一组 2D slice 预览，让学习者先看到离散 bunny，而不是直接进入体积散射。
- 第三阶段比较 nearest 和手写 trilinear。nearest 会保留硬体素边，trilinear 会把 occupancy 变成软密度；再加入噪声侵蚀和高度/边缘 fade，观察固定模型如何被处理成云雾边界。
- 第四阶段实现 ray-box 裁剪。先用 `cube` 或 slab intersection 求 near/far，只在体积包围盒内步进；统计总步数、空空间步数和有效密度步数，理解体积渲染中裁剪比单纯减少 step size 更关键。
- 第五阶段拆体积积分。分离显示 density、view transmittance、light transmittance、scattered luminance 和最终 alpha；这样调参时能知道画面变暗是密度太高、视线吸收太强，还是光源方向阴影过重。
- 第六阶段加入体积阴影。对每个主 ray sample 沿光源方向调用 `getShadowTransmittance`，固定光照步数后比较无阴影、少步数阴影、高步数阴影；学习重点是体积对象的形体读感来自内部遮光，不只来自外轮廓。
- 第七阶段合成实体地面。先独立渲染纹理地面和法线，再用 `transmittance * surface + scatteredLuminance` 与体积结果合成；观察半透明兔子如何遮挡地面、投射体积阴影并保留背景可见性。
- 最后写迁移边界笔记：巨大常量数组、单 pass 高步数和固定 bunny 数据只适合教学样本；项目级任意模型体渲染应转向 3D texture、离线体素化、streaming 或 volume atlas。

### 学习拆解与前端展示补充

- 这篇应作为 bit-packed voxel asset 参与介质渲染案例。前端要明确它不是 mesh bunny，也不是 SDF 表面，而是 occupancy density 被体积积分。
- 资产页要显示 `packedBunny[1024]` 的寻址：x/z 到 uint 下标、y 到 bit 位、32x32x32 slice 预览、nearest 与 trilinear 采样对照。
- 渲染页要拆成 density、噪声侵蚀、ray-box near/far、view transmittance、light transmittance、scattered luminance、最终 alpha。体积调参必须看这些中间层。
- 阴影和地面合成要独立开关：无体积阴影/少步数/高步数阴影、纯地面、`transmittance*surface`、`surface + scattered` 四种对照都应可见。
- 前端展示建议：做成“Volumetric Bunny 体素介质实验台”，包含 bit occupancy 切片、采样过滤对照、包围盒裁剪、体积阴影、地面合成和巨大常量数组/平台兼容性提示。

### 二次复查记录

这条应放进“离散体素资产与参与介质渲染”章节。它的技术亮点是把 32 立方 Stanford Bunny 体素压进 `packedBunny[1024]`：x/z 定位到数组项，y 方向由同一个 `uint` 的 32 个 bit 表示。`sampleBunny` 再在这些 bit occupancy 上做近邻或手写三线性过滤，把离散模型变成可采样密度。

体积渲染路径很完整。主 pass 先用 `cube` 求 ray 与单位体积盒的 near/far，只在 bunny 包围盒内步进；每个 sample 通过 `getDensity` 把体素占据和噪声侵蚀结合起来，再调用 `getShadowTransmittance` 沿光源方向估算体积阴影。最后用视线 transmittance 混合地面颜色和 `scatteredLuminance`。

教学上应强调它和普通 mesh bunny 的差异：这里没有表面三角形，也没有 SDF 表面命中，而是把模型当作参与介质密度场。它适合接在基础云之后，说明体积渲染不仅能渲云，也能渲体素化物体，并引出“资产编码、包围盒裁剪、体积阴影、实体地面合成”四个工程问题。

### 质量审计记录

审计结论：这篇应归入 bit-packed voxel asset / participating-media object rendering。它是“体素模型作为密度场”案例，不是 mesh Stanford Bunny，也不是 SDF 表面。

教学手册中建议按资产、采样、积分三段讲：`packedBunny[1024]` 把 `32^3` bunny occupancy 压进 32x32 个 `uint`，y 方向由 bit 表示；`sampleBunny` 支持近邻或手写三线性过滤；`getDensity` 在占据体素上叠加 `linearRandFBM` 噪声侵蚀；主渲染先用 `cube` 求 ray-box near/far，只在体积盒内步进，并用 `getShadowTransmittance` 估算体积阴影。地面先按纹理渲染，最后用 `transmittance*surface + scatteredLuminance` 合成。

质量边界：依赖一张地面纹理；源码未见明确许可证。作者明确警告 packed `uint` 数组在部分平台/驱动上会编译失败，必要时要改 `VOLUME_FILTERING_NEAREST 1`。这篇适合教学固定小体素资产和体积散射流程，不适合泛化成任意模型导入方案，后者需要 3D texture 或离线体素化管线。
