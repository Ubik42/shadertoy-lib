# Asteroid Debris

```yaml
id: tsGXWm
name: Asteroid Debris
author: Shane
source_url: https://www.shadertoy.com/view/tsGXWm
local_folder: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris
thumbnail: assets/love-top-1000/000129-tsGXWm-Asteroid_Debris/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_texture_input
```

## 简介

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

## 视觉理解

本地缩略图是蓝紫色空间隧道中的小行星碎石带：大量岩石沿镜头方向分布，近处岩石有坑洼表面和粉红/蓝色边缘光，远处以雾化方式汇聚到亮点。它应归入 asteroid field、space tunnel、cubemap-packed distance fields、raymarched debris，而不是生物或抽象图案。

原始标签包括：3d, volume, raymarch, cube, space, map, field, rock, asteroid。

原始描述线索明确说明：用一个 cubemap face 存几种 3D distance field，再实时读取并 raymarch 小行星场。这个数据打包技巧是本条的核心。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::立方体贴图中的三维体数据分页

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    体场缓存：Cubemap A 自身上一帧，RGB=程序体场，A=初始化分辨率哨兵
    岩石纹理：二维采样器，仅命中后用于三向材质

输出
    最终颜色：RGBA，显示空间

核心数据
    程序体场：100x100x100 三维标量场，分页存入 Cubemap A 的 RGB
    连续体场样本：RGB 向量，由八体素三线性插值得到
    场距离：带符号近似距离，世界空间
    沿程发光和：非负蓝色发光标量

Pass/模块依赖
    Cube A：读取自身上一帧；哨兵失配时生成体场，匹配时复用缓存
    Image：读取当前 Cube A 与岩石纹理，追踪弯曲碎石隧道

顶层流程
    [1] 如果 abs(体场缓存_上一帧.a - Cubemap分辨率) > 0.001：
        程序体场_当前帧 = f生成分页三维噪声与细胞场(体素尺寸=100^3, 输出范围=-1..1)
    否则：
        程序体场_当前帧 = 体场缓存_上一帧.rgb
    程序体场_当前帧.a = Cubemap分辨率

    相机位置, 相机射线, 光源位置 = f建立弯曲隧道相机(当前像素, 屏幕尺寸, 时间)
    [2] 连续体查询 = f定义八角三线性体场读取(程序体场_当前帧, 体素尺寸=100^3)
    [3] 场景距离查询 = f用低高频体场雕刻岩群和隧道(连续体查询, 弯曲路径)
    [4] 命中距离, 沿程发光和 = f保守追踪并累计体场发光(
        相机位置, 相机射线, 光源位置, 场景距离查询,
        最多步数=128, 命中阈值=0.001*(0.1*距离+1), 最远距离=6, 步长倍率=0.7
    )
    [5] 追踪结果 = (命中距离, 沿程发光和)
    如果 命中距离 < 6：
        [6] 表面颜色 = f着色体场岩石表面(命中点, 程序体场_当前帧, 岩石纹理, 几何法线查询=6, 凹凸体场查询=4, AO查询=5)
    否则：
        表面颜色 = (0,0,0)
    [7] 线性颜色 = f合成距离雾太阳散射与蓝色沿程发光(表面颜色, 命中距离, 沿程发光和)
    最终颜色 = (sqrt(max(线性颜色, 0)), 1)

关键子过程
    函数 f定义八角三线性体场读取(
        程序体场: 当前帧Cubemap缓存<RGB>,
        体素尺寸: 三维整数尺寸
    ) -> 连续体查询过程
        把连续坐标拆成整数格点基址与小数权重
        从 Cubemap 分页地址读取八个相邻体素
        返回三线性插值 RGB
```

### 逻辑梳理

一句话心智模型：先把昂贵三维噪声烘进 Cubemap 缓存，再用连续体场雕刻碎石隧道，并在追踪过程中顺手累计蓝色发光。

1. **初始化三维缓存。** Cube A 检查上一帧 Alpha 分辨率哨兵，失配时把 `100^3` 体素分页到 Cubemap 地址并生成 RGB 三场，产出可复用缓存；匹配时直接回读。
2. **解释缓存通道。** R 保存低中频梯度噪声，G 保存细胞边界与高频噪声混合，B 保存大尺度细胞边界遮罩，产出三种可组合的形态信号。Alpha 只记录初始化分辨率。
3. **恢复连续体场。** Image 每次查询读取八个相邻体素并做三线性插值，产出连续 RGB 场。岩石二维纹理只在表面命中后参与三向材质。
4. **雕刻弯曲岩群。** 低频 R 建立岩群基底，高频 B 控制聚集，高频 R 扰动表面，再减去沿弯曲路径的隧道，产出场景近似距离。
5. **追踪并收集发光。** 主射线最多推进 128 步，以 0.7 倍场距离保守前进，在动态命中阈值或 6 单位最远距离处停止，产出命中距离与沿程蓝色发光和。
6. **重建岩石表面。** 命中后六次场差分产出几何法线，四次体场查询产出凹凸，五次距离查询产出 AO，再结合三向纹理得到表面颜色。
7. **合成隧道画面。** 漫反射、镜面、Fresnel、距离雾、太阳散射和沿程发光合成线性颜色，平方根显示转换产出蓝紫碎石隧道。

### 关键算法

**1. 三字段体页的初始化协议。** 本例接入[立方体贴图中的三维体数据分页](../公共逻辑/立方体贴图中的三维体数据分页.md)。`convertCoord` 把 1024² 像素先换成整数地址，再用
\[
z=\lfloor x/100\rfloor+10\lfloor y/100\rfloor,\qquad p=(x\bmod100,\ y\bmod100,\ z)/100
\]
还原 100³ 坐标。有效图集主要占前 1000×1000 区域，边缘 24 像素属于布局余量。Cube A 忽略 `rayDir`，所以六个 face 实际写入相同结果，而读取函数固定使用 +Z face；这不是环境 cubemap。R/G/B 是构造距离函数的三个标量信号，并非三个都满足单位 Lipschitz 的精确 SDF。每个初始化纹素包含两次 `Voronoi`，每次执行 125 次最近点候选和 343 次边界候选，合计 936 次候选遍历，另有四次梯度噪声。

**2. 一次连续场查询固定读取八个 cubemap 纹素。** `texMapSmooth` 将 \(p\cdot100\) 分成 `ip=floor(p)` 与 `fract(p)`，把 z 切片铺进 10×10 图块，再读取八个角做三线性混合。本例直接复用公共逻辑的八角重建，但通道不是 RGBA 地址：每个纹素的 RGB 同时返回三种字段。改用注释中的 `tMap` 最近邻版只需一次读取，却会把连续等值面变成 100³ 台阶。

**3. 预计算字段在实时阶段重新组合成非严格距离场。** 低频查询 `p/3` 的 R 建立基底；高频查询 `p*2` 的 B 经 `smax` 决定岩块聚集区，R 再添加小尺度凹凸。路径半径 `tun` 被取负后与岩群做平滑最大值，相当于从实体中挖出连续隧道。第二次查询还写全局 `glow3`，所以 `map` 除返回距离外有副作用；法线和 AO 的额外 `map` 调用也会覆盖它，但只有主追踪循环读取并累计发光。

**4. 步进、停止和最坏成本。** `trace` 使用 `t += 0.7*d`，因为插值场、平滑布尔和噪声并非严格 SDF。命中阈值随深度变为 \(0.001(0.1t+1)\)，另以 `t>6` 或 128 次预算停止。函数末尾只返回 `min(t,6)`，没有独立命中标志；若预算耗尽时 \(t<6\)，Image 会把它误当命中。主追踪最坏 128 次 `map`，每次两次连续体场查询、每次八个 cubemap 纹素，即 2048 次 cubemap 读取。

**5. 弯曲路径相机与场使用同一坐标。** 相机和灯光沿 `path(z)` 取位置，视图矩阵用相邻路径点差分作为前向方向。`map` 对同一 `path(p.z)` 求中心和切向缩放，保证隧道跟随相机弯曲而岩石本身不被整段坐标扭曲。屏幕坐标还先做轻微桶形畸变，因此边缘射线比中心更外扩。

**6. 命中路径将缓存读取放大到 2272 次。** 除 128 次主追踪外，六次法线和五次 AO 共再调用 11 次 `map`：139 次 `map` × 16 次 cubemap 读取为 2224 次。四次凹凸查询、一次凹凸明暗和一次缓存假阴影各做八角读取，再加 48 次，最坏共 2272 次 cubemap 读取；外部通道 1 的三向岩石材质另取三次二维纹理。源码中的完整软阴影函数被注释，实际 `sh=tx3D.x`。

**7. 远景颜色来自表面与空气两条路径。** 命中表面使用三向纹理、凹凸法线、AO、漫反射、镜面和 Fresnel；未命中先得到雾色。随后两者都按 `smoothstep(t/6)` 混入距离雾，再加灯光方向散射和 `min(glow,1)` 的蓝色发光，最后平方根近似 gamma。因而蓝色隧道感不是 Bloom 后处理，而是主追踪期间显式累计的场载荷。

### 难点效果怎样形成

- **连续岩块来自“缓存离散、读取连续”：** Cube A 只保存 100³ 格点，但 Image 每次读八角并插值，法线才不会直接暴露体素边。把 `texMapSmooth` 换成最近邻后，岩群的大体分布和隧道仍在，球状碎石表面会出现立方台阶，差分法线与高光产生明显跳变。
- **碎石带不是单一 Voronoi 等值面：** R 的梯度噪声给出承载体，B 决定哪里形成岩团，隧道负场再清出镜头通路。删除 `smax(main, -(tx3D.z+.05)/6., .17)` 后，噪声主体和通道仍保留，但离散聚团/碎石孔隙退化为更连续的噪声壳。
- **蓝色纵深由雾和沿程载荷共同产生：** 距离雾负责远处融入背景，`glow` 负责每步增加冷色。删除发光累积后岩石、材质、雾和太阳散射都还在，但靠近高 R 区域的蓝色亮带消失；删除雾则亮带仍在，远处碎石不再柔和汇聚。

## 其他信息

### 可复用技巧

- 用 cubemap face 当 2D atlas 存 3D voxel field，可在 Shadertoy 中绕开没有 3D texture 的限制。
- RGB 三通道可一次 texel read 取回多个场：低频密度、坑洼/中频 Voronoi、结构 mask 等。
- 昂贵 Voronoi/gradient noise 可在 Cube pass 初始化时预计算，Image pass 只做插值读取和组合。
- 用路径函数切出飞行隧道，既保证相机不撞岩石，又保留周围密集碎石。
- 体数据读取出来后仍可叠加三平面纹理和函数 bump，让低分辨率 voxel field 看起来更细。

### 局限

- 当前只使用一个 cubemap face 的一部分容量，作者也提到还有更高效的 packing 空间。
- `texMapSmooth` 每次 8 次 texel read，距离函数里重复调用会有成本；扩大体分辨率或增加场数量需要重新权衡。
- cubemap 预计算依赖初始化标记和上一帧内容，本地渲染器需要确认 cubemap feedback 行为与 Shadertoy 一致。
- 物理和光照是视觉近似，真正值得复用的是数据打包和预计算机制。

### 教学拆解与改写

- 本地渲染时单独检查 Cube A 初始化后的 cubemap face 是否写入稳定。
- 画一张 `3D coord -> 100³ atlas -> cubemap face uv -> texMapSmooth` 的示意图，方便人类学习。
- 如果后续扩展为通用 volume cache，评估 3D texture/texture array 替代 cubemap face 的工程实现。

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、星空、星云、行星与宇宙尺度、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

Asteroid Debris 是一个用 cubemap face 预计算 3D 距离场，再实时 raymarch 小行星碎石带的 shader。它把 100³ 体数据铺进 1024² face，RGB 三通道存三种不同场，Image pass 再通过 8 邻域插值读回并合成岩石距离场。知识库中它适合作为“GPU texture/cubemap 作为体数据缓存”“程序小行星场”“实时 raymarch 预计算距离场”的重点案例。

学习要点：
- 核心是 GPU 数据布局：Cube A 把 100^3 体数据按 Z 切片铺进 1024^2 cubemap face，Image pass 像读 3D texture 一样查询它。
- RGB 三通道分别保存不同距离/密度场，一次 texel read 可取回低频密度、中频 Voronoi 坑洼和结构 mask 等信息。
- `convertCoord` 和 `texMapSmooth` 负责 3D 坐标到 atlas UV 的映射与 8 邻域三线性插值，是学习价值最高的代码路径。
- `map` 组合 packed fields 后，再用 `smax` 沿 `path(z)` 切出飞行隧道，既保留碎石密度又避免相机直接撞进岩石。
- 视觉层的 bump、tri-planar 岩石纹理、AO、fog 和 glow 都建立在体数据读取稳定的前提上。

练习方向：
- 先画 `3D voxel -> Z slice atlas -> cubemap face -> texMapSmooth` 数据流图，并标明 100^3 体素、10x10 切片铺排、RGB 三通道和 1024^2 face 的对应关系。
- 只写入/读取一个通道的球形密度场，输出 Z slice、atlas UV、还原后的 3D 坐标和三线性插值误差，确认 cubemap 初始化、分辨率标记和坐标映射都稳定。
- 扩展到 RGB 三个 packed field，分别预览低频密度、中频 Voronoi 坑洼和结构 mask；在 `map` 里逐个打开通道，观察它们如何组合出小行星主体、孔洞和表面破碎。
- 关闭 bump、tri-planar 岩石纹理、fog 和 glow，只看体场 raymarch 的基础碎石分布；再逐层加入 `smax` 路径切隧道、AO/soft shadow 和全局 glow，区分数据层与着色层。
- 将 cubemap atlas 方案改写为真实 3D texture/texture array 伪代码，比较 Shadertoy workaround、引擎实现、采样次数、缓存局部性和可扩展分辨率。
- 教学手册中把它作为“GPU 体数据打包与预计算”案例，而不是普通小行星材质案例；重点讲数据布局、预计算 pass、插值读取和飞行隧道切削。
- 增加 cubemap 初始化审计页。显示 alpha 分辨率标记、当前 frame 是否完成初始化、Cube A 三通道缩略图和 Image pass 读取状态，帮助排查本地渲染器读空数据的问题。
- 做 atlas 坐标反查工具。输入一个 3D 坐标时显示对应 Z slice、tile 行列、cubemap face UV、8 邻域 texel 坐标和三线性权重，把 `convertCoord/texMapSmooth` 变成可验证流程。
- 做通道组合矩阵。分别启用 R/G/B、RG、RB、GB、RGB 七种组合，观察低频骨架、坑洼细节、结构 mask 和最终碎石密度的贡献。
- 做路径切削可视化。显示原始体场、小行星场、`path(z)` 中心线、被 `smax` 切出的飞行隧道和相机安全距离，说明隧道是从体场中切出来的可飞空间。
- 前端学习页建议把它放在 GPU 数据布局章节，优先展示数据流、cubemap face、通道预览和体场读取；最终小行星画面只是这个机制的应用结果。

### 二次复查记录

### 学习定位

这是 1000 个样本里很重要的“GPU 数据布局”案例。它的学习重点不是小行星长得多像，而是如何把昂贵的 3D 噪声/距离信息预计算到 cubemap face，再让 Image pass 像读体纹理一样快速查询。

### 源码确认

`common.glsl` 明确用 `size=vec3(100)` 和 `cubeMapRes=vec2(1024)` 把 100^3 体素铺到一个 2D face 上，`convertCoord` 完成 3D 坐标到 atlas uv 的映射。`cubemap.glsl` 负责初始化/写入体场，RGB 三通道分别保存三套距离或密度信息。Image pass 的 `texMapSmooth` 做 8 邻域插值，`map` 再组合这些场，并叠加路径、bump、glow 和飞行空间。

### 和相邻案例的区别

和常规 raymarch 场景相比，它把距离函数的一部分从实时公式迁移成 texture lookup；和普通 buffer feedback 相比，它不是历史模拟，而是把 cubemap 当只读体数据缓存。它也不同于真正 3D texture 工程实现，因为 Shadertoy 环境下用 cubemap face 规避了资源类型限制。

### 学习建议

建议先画出 `3D voxel -> 2D atlas -> cubemap face -> texMapSmooth` 的数据流，再读视觉渲染。复现时先只读一个通道、关闭 bump 和 glow，确认体数据坐标稳定；本地渲染器要重点检查 cubemap 初始化和 feedback 行为，否则 Image pass 会读到空数据或上一帧残留。

### 质量审计记录

审计结论：这是 cubemap face 预计算 3D distance/volume field 的重要工程案例，应放在 geometry.voxel-grid / packed 3d field atlas 节点。它的核心不是小行星题材，而是在 Shadertoy 缺少 3D texture 的限制下，用 cubemap face 当 2D atlas 存储 100^3 体数据。

教学拆解应先讲数据布局：`common.glsl` 用 Z 切片把 3D voxel cube 铺到 1024x1024 face，RGB 三通道保存不同场；`convertCoord` 和 `texMapSmooth` 在 Image pass 中把 3D 坐标映回 atlas，并做 8 邻域三线性插值。Cube A 负责预计算昂贵的 gradient/Voronoi 场，Image pass 再组合这些场、切出沿 `path(z)` 的飞行隧道，并叠加 bump、tri-planar 岩石纹理、AO、雾和 glow。

质量边界：cubemap 初始化和 feedback 行为对本地渲染器要求较高，读到空数据时视觉会整体失效；`texMapSmooth` 的多次采样也有成本。手册中应优先画数据流图，把它作为 GPU 数据缓存/体纹理替代方案讲。
