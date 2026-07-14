# Mobius Object

```yaml
id: XldSDs
name: Mobius Object
author: Shane
source_url: https://www.shadertoy.com/view/XldSDs
local_folder: assets/love-top-1000/000156-XldSDs-Mobius_Object
render_sample: artifacts/render-samples/XldSDs-Mobius_Object.png
deep_status: reviewed_visual_and_code
```

## 简介

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

## 视觉理解

截图是暗色岩石地面上的莫比乌斯环状装置。主体像由四条轨道和一圈圈方形横梁组成的扭转圆环，表面带蓝紫高光，周围是粗糙抽象地形。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::距离场方向可见度步进
引用 公共逻辑::环路扫掠坐标与截面扭转
函数 f莫比乌斯装置距离(局部点):
    圆环角 = f反正切(局部点.z, 局部点.x); 格中心角 = f量化到圆周32格中心(圆环角)
    [1] 连续截面 = f圆环扫掠并扭转(局部点, 圆环角, 半径=1.25, 扭转圈数=1)
    轨道距离 = f四重镜像八边截面距离(连续截面, 偏移=0.25, 半径约0.07)
    [2] 离散截面 = f圆环扫掠并扭转(局部点, 格中心角, 扭转角=圆环角, 半径=1.25)
    横梁距离 = f薄方环距离(离散截面, 外半径=0.275, 内半径=0.2, 半厚=0.03)
    部件编号 = f阶跃(横梁距离, 轨道距离)
    返回 (f平滑最小值(横梁距离, 轨道距离, 0.07), 部件编号)
函数 f场景距离(世界点):
    装置记录 = f莫比乌斯装置距离(世界点 - (0, 0.4, 0))
    [3] 地形高度 = f两层三角折叠地形(世界点); 地面距离 = 世界点.y - 地形高度
    基座地面距离 = f平滑最大值(地面距离, f平坦基座约束(世界点), 0.5)
    对象编号 = f按较近距离选择(基座地面距离, 装置记录.距离)
    返回 (f最小值(基座地面距离, 装置记录.距离), 对象编号, 装置记录.部件编号)
函数 f主图像(像素坐标):
    射线起点, 射线方向, 灯位 = f生成绕场相机与随相机灯光(像素坐标, 时间, 视场=1.25)
    [4] 命中 = f光线步进命中(射线起点, 射线方向, f场景距离, 最大步数=96, 深度相关阈值, 最大距离=40, 步长系数=0.85)
    保存 命中末次查询的对象编号和部件编号
    如果 命中.距离 < 40:
        [5] 几何法线, 几何边缘 = f两尺度十三查询法线与边缘(命中.位置, f场景距离)
        [6] 着色法线 = f三向纹理差分凹凸(通道0锈蚀纹理, 命中.位置, 几何法线, 0.002)
        如果 对象编号是地形: 着色法线, 纹理边缘 = f七次Voronoi差分凹凸(命中.位置, 着色法线)
        阴影 = f方向可见度步进(命中.位置, f朝向灯位(命中.位置), 最多64步); 遮蔽 = f五样本环境遮蔽(命中.位置, 着色法线)
        材质色 = f按对象与部件三向采样着色(通道0锈蚀纹理, 命中.位置, 着色法线)
        [7] 颜色 = f组合漫反射高光Fresnel伪环境反射边缘暗化(材质色, 着色法线, 阴影, 遮蔽, 对象编号, 部件编号)
    否则: 颜色 = (0, 0, 0)
    颜色 = f按命中距离混入暗蓝背景(颜色, 命中.距离, 40)
    输出颜色 = (f平方根(f钳制(颜色, 0, 1)), 1)
```

### 逻辑梳理

1. 唯一的 Image Pass 读取通道 0 的可重复锈蚀二维纹理；相机围绕原点运动，灯位固定在相机前上方，没有 Buffer 或帧间反馈。
2. `Mobius` 先以 XZ 圆周角把点搬到半径 1.25 的圆环截面，再按同一角度扭转 XY 截面；连续角坐标生成四条轨道。
3. 同一个圆周角又被量化到 32 个格中心，用量化角放置薄方环横梁，但扭转仍使用连续角；横梁与轨道以半径 0.07 平滑并集。
4. 场景查询同时计算两层三角折叠地形、平坦基座和装置，用最近距离决定对象编号；装置部件编号和对象编号通过全局变量带回主函数。
5. 主射线最多查询 96 次，按 `0.85*d` 前进，并在深度相关阈值、40 单位远限或预算耗尽时停止；命中后立刻保存末次查询的两个编号。
6. 命中点先用两组差分得到几何边缘和法线，再用通道纹理做三向差分 bump；地形额外叠加 7 次 Voronoi 高度查询形成碎石微法线。
7. 三向纹理颜色、横梁橙色偏染、软阴影、AO、漫反射、高光、Fresnel、程序环境反射、边缘压暗和距离雾共同形成暗色遗迹场景。

### 关键算法

**1. 连续圆环扫掠与一次截面扭转。** 复用[环路扫掠坐标与截面扭转](../公共逻辑/环路扫掠坐标与截面扭转.md)。`Mobius` 取 `a=atan(p.z,p.x)`，把世界点搬到主半径 `1.25` 的圆环局部截面，再以 `a*polRot` 旋转截面，且 `polRot=1`。本例随后用双重 `abs` 在截面 X/Y 各复制一对轨道，并以线性最大值近似八边截面；它是四轨装置的连续扭转，不是半角旋转、单一带面且可证明单侧的严格 Möbius 带。

**2. 32 格量化横梁共享连续扭转。** `ia=(floor(32*a/2π)+.5)/32*2π` 把放置角吸附到每格中心，避免横梁沿圆周滑动；重建横梁局部坐标时 XZ 使用 `ia`，XY 扭转仍使用连续 `a`。方环由外方框 `ring-.275`、Z 半厚 `.03` 和被减内方框 `.2` 的最大值组合。`mObjID=step(ring,rail)` 在横梁距离较小时为 1，材质据此把横梁染成更暖的橙色；`smin(...,.07)` 只平滑几何，离散编号没有同步混合。

**3. 三角折叠地形与平坦基座。** `terrain` 先对 `p*.3+tri(p.yzx*.15)` 做一层三角波折叠，再把坐标放大 1.57 并在 YZ、XZ 各旋转约 30 度，叠第二层较小权重，最后用 `smoothstep(.3,.95,n)` 压到 `[0,1]`。`map` 以 `p.y-terrain(p)` 作为地面，并用平滑最大值加入以场景中心为范围的平坦台地，再与装置硬并集。每次场查询无论最终命中哪一类对象，都同时计算完整装置和地形。

**4. 追踪终止、全局载荷和总场查询预算。** 主循环复用[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离控步骨架，最多 96 次，在 `abs(d)<.001*(.125*t+1)` 或 `t>40` 时停止，步长为 `.85*d`。若 96 步耗尽但 `t<40`，源码仍按命中着色。`map` 会写全局 `objID/mObjID`，主函数在任何法线、阴影查询之前保存它们，因此辅助查询不会改坏本次材质。命中像素最坏调用 `map` 178 次：追踪 96、法线/边缘 13、阴影 64、AO 5；每次都重算装置和地形。

**5. 十三次场查询同时提取边缘和法线。** `getNormal` 第一组以 `ef/iResolution.y` 为间距，在三轴正负方向调用 6 次 `map`，再查中心 1 次，用二阶差分和生成粗几何边缘；第二组以固定 `.002` 再查 6 次，生成更精确的中心差分法线，总计 13 次。增大 `ef` 会加宽装置边缘暗线但不改变法线精度；删除第一组 7 次查询仍可保留第二组法线，代价是几何折角的描边消失。

**6. 三向纹理凹凸的固定 15 次采样。** 这条链直接复用[无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)。`texBump` 在中心和三个负轴偏移各调用一次 `tex3D`，每次采 YZ/XZ/XY 三个投影，共 12 次二维纹理读取；随后材质色再调用一次 `tex3D`，增加 3 次，所以每个命中像素固定 15 次通道采样。输入是 512×512、可重复、mipmap、`vflip=true`、非 sRGB 的本地锈蚀纹理。地形的 `doBumpMap` 另做 7 次 `Voronoi(p.xz*6)`，每次搜索 3×3 邻格，即 63 个候选，但不增加纹理采样。

**7. 方向可见度与材质包装。** `softShadow` 属于[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)的软阴影变体：最多 64 次 `map`，步长钳在 `[.01,.25]`，遇到负距离或超过灯距停止；初始 `t=0` 却直接计算 `k*d/t`，首步依赖浮点无穷行为。AO 固定 5 次近法线查询。装置与地形共享锈蚀纹理，但地形降低环境反射、高光和 Fresnel，装置横梁按部件编号染橙；`envMap` 是 3 次程序值噪声，不是 cubemap 或反射射线。最后对象边缘或 Voronoi 边缘分别压暗，再乘 AO 与灯距衰减。

### 难点效果怎样形成

视觉主体可拆成“连续拓扑骨架、离散结构件、场景包装”三层：连续圆环坐标和一次截面扭转让四轨整体翻面，32 个量化横梁把抽象轨道变成机械装置；三角地形、平坦基座和绕场相机提供遗迹语境。锈蚀三向纹理、纹理 bump、地形 Voronoi bump、几何边缘、阴影和蓝紫程序环境反射负责粗粝完成度，它们都不会把该形体变成严格数学莫比乌斯带。

可验证删层：把 `map` 暂时改为只返回 `Mobius(p-vec3(0,.4,0))`，四条扭转轨道、32 个横梁及其橙色部件区分仍保留，岩石地形、平坦台地和接地阴影消失，主体会像悬浮白模。只删除 `texBump` 与地形 `doBumpMap` 时，装置轮廓、横梁、几何边缘、阴影和基础纹理颜色仍在，但锈蚀微高光与地面碎裂颗粒明显变平；这能验证拓扑骨架来自距离场，粗糙感来自着色法线。

## 其他信息

### 可复用技巧

- 莫比乌斯/环面变体可从 toroidal sweep 加 poloidal twist 推出。
- 连续 rail 与量化 ring 可共享同一局部坐标体系，只在角度是否 quantize 上区分。
- `objID` 和 `mObjID` 分层记录命中部件，方便同一 SDF 场景做不同材质。
- 地形与主体可以用 smooth max/min 做基座融合，而不需要额外模型。

### 局限

- 作者说明拓扑命名不严格，文档应按“Mobius-based object”理解。
- 大量纹理 bump、Voronoi bump、soft shadow 和 AO 让单 pass 成本偏高。
- 场景风格受输入纹理影响明显。

### 当前代码阅读

单 Image pass，主体由 `Mobius(q)` 构造。函数先把点投到 xz 平面求角度 `a=atan(p.z,p.x)`，再把点沿 toroidal radius 扫到局部坐标：`p.xz *= r2(a)`，`p.x -= toroidRadius`，接着 `p.xy *= r2(a*polRot)` 做 poloidal 方向扭转。这样相当于一个截面沿圆环路径扫掠，同时绕自身翻转。

Mobius 物体分两部分。rail section 对连续局部坐标做 `p=abs(abs(p)-.25)`，生成四条平行轨道，并用 makeshift octagon SDF 控制截面。repeat ring section 则把圆周角量化为 `ringNum=32` 个 cell，用 cell 中心角 `ia` 重新构造局部坐标，生成不连续的方形环横梁。`mObjID=step(ring,rail)` 保留 rail 与 ring 的材质区别，两者用 `smin` 轻微融合。

环境地形由 `terrain(p)` 生成。它用 Nimitz 风格 triangle function `tri(fract(x)-.5)` 多层折叠/旋转，得到锯齿岩石高度。`map` 将 Mobius 物体放到 `p.y - terrain(p)` 的地面上，并用 `smax` 做出一个平坦基座区域。

渲染部分是完整 SDF raymarch：`trace` 96 步，`getNormal` 同时计算几何 edge，terrain 额外使用 Voronoi `doBumpMap` 做凹凸，物体/地面都用 triplanar texture 和 `texBump`。光照包括 soft shadow、AO、diffuse、specular、fresnel、fake environment map、edge darkening 和距离雾。

### 教学拆解建议

- 标签建议：Mobius-like object、toroidal sweep、poloidal twist、quantized rings、terrain base、triplanar bump。
- 手册中建议画出连续 rail 与角度量化 ring 的同源坐标体系。
- 可与 Shaderdough/多面体 twist 对比：本条 twist 沿圆环参数，Shaderdough 沿多面体顶点轴。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、地形、山谷、沙漠与自然场景、纹理、Cubemap、视频与外部媒体。难度 4，定位：核心样本。

学习说明：

一个莫比乌斯拓扑装置的 SDF 场景。它把截面沿圆环路径扫掠并按角度扭转，生成连续轨道和 32 个量化横梁，再放在 triangle-noise 岩石地形上，用 triplanar texture、bump、AO 和环境反射渲染。

学习要点：
- 这篇应按 Mobius-inspired SDF 装置学习，不要当严格数学莫比乌斯带教程。
- `Mobius(q)` 先用圆环角把点转到 toroidal 截面，再用 `a*polRot` 做 poloidal twist。
- 连续 rail 和量化 ring 共用同一局部坐标体系，差别在于 ring 把角度量化成 `ringNum=32` 个 cell。
- rail 使用连续角度生成多条轨道，ring 用 cell 中心角重建局部坐标生成离散横梁。
- `mObjID` 区分 rail/ring，`objID` 区分主体和地形/基座，命中后可走不同材质。
- terrain 用 triangle function 多层折叠生成岩石地形，主体与地形通过 smooth max/min 做基座融合。
- triplanar texture、Voronoi bump、edge/curvature、Fresnel 和 fog 是场景包装层，成本也主要在这里。

练习方向：
- 先实现 toroidal sweep：把点转到圆环局部截面，只画普通 torus/环面截面。调试时输出圆环角 `a`、截面坐标和到中心半径的距离，确认局部坐标体系正确。
- 加入 `a*polRot` 扭转，观察截面如何沿圆环翻转。分别测试 0、0.5、1、2 倍扭转，记录它从普通环、半翻转带到更复杂装置的变化；这里学习的是 Mobius-like 形体，不是严格拓扑证明。
- 分别实现连续 rail 和角度量化 ring，并用调试色显示 `mObjID`。连续 rail 使用原始圆环角，量化 ring 使用 cell 中心角重建局部坐标，二者共用同一套 toroidal/poloidal 坐标。
- 给 ring 数量、rail 间距和截面 primitive 做参数面板，把横梁从 8、16、32 增加到 64，观察结构密度和 aliasing。角度量化越细，越接近连续装置，但横梁的分段感会下降。
- 加入岩石地形和基座 smooth blend，确认主体如何“坐”在地面上。主体 SDF 与地形的组合要单独输出距离/材质 ID，避免 smooth blend 把装置根部吞掉。
- 最后加 triplanar bump、soft shadow、edge darkening 和 fog，比较几何主体与场景包装的贡献。纹理和雾能显著提升完成度，但学习时要先把 twist 与 ring 结构拆清。
- 增加 toroidal/poloidal 坐标可视化。输出圆环角 `a`、局部截面坐标、扭转后坐标和半径距离，帮助读者理解它不是普通世界坐标里的盒子组合。
- 做连续 rail 与量化 ring 对照。用同一局部坐标分别显示连续角度版本和 `ringNum` cell 中心角版本，解释横梁为什么能稳定围绕扭转环排列。
- 建拓扑参数矩阵。比较 `polRot`、`ringNum`、rail 间距、截面八边形半径和 smooth blend 强度，观察哪些改变整体拓扑感，哪些只是装饰密度。
- 做场景包装分解。主体白模、主体材质、terrain、base blend、triplanar bump、fog/edge darkening 逐层切换，避免把地形纹理误认为 Mobius 几何本身。
- 前端展示建议：提供坐标变换图、rail/ring ID、参数矩阵、terrain blend debug、材质层开关和“Mobius-inspired 非严格数学”说明。

### 二次复查记录

这条应放进“拓扑启发 SDF：toroidal sweep、poloidal twist 与量化横梁”章节。`Mobius(q)` 先把点投到 xz 平面取得圆环角 `a`，再把坐标扫到 toroidal 局部截面：旋转到圆环半径、减去 `toroidRadius`，再按 `a*polRot` 对截面做扭转。这是 Mobius-like 形体的核心。

物体由连续 rail 和量化 ring 两层组成。rail 对连续局部坐标做 `abs(abs(p)-.25)`，生成多条平行轨道；ring 则把角度量化为 `ringNum=32` 个 cell，用 cell 中心角重新构造局部坐标，得到一圈离散横梁。`mObjID` 区分 rail/ring，材质阶段可以分别处理。

场景包装也值得讲：`terrain` 用 triangle function 多层折叠做岩石地形，`map` 用 smooth max/min 做基座融合；命中后 `getNormal` 同时估计 edge/curvature，terrain 和物体再叠 triplanar texture、Voronoi bump、soft shadow、AO、Fresnel 和雾。手册中应按“Mobius-inspired object”而非严格数学莫比乌斯带来介绍。

### 质量审计记录

审计结论：这是一个 Mobius-inspired SDF 装置场景，源码没有明确统一许可证。它的重点是 toroidal sweep 加 poloidal twist，以及连续 rail 与量化 ring 共用局部坐标体系。

教学拆解应先讲 `Mobius(q)` 的坐标变换：用圆环角把点转到 toroidal 截面，再用 `a*polRot` 扭转截面。rail 使用连续角度生成多条轨道，ring 使用 `ringNum=32` 的量化角度重新构造局部坐标生成横梁。地形、基座、triplanar bump 和光照是场景包装。

质量边界：作者也提示拓扑命名不严格，应按 Mobius-like object 理解；纹理/bump/阴影成本较高。手册中应避免把它当严格数学莫比乌斯带教程。
