# Noise 3D Fly Through

```yaml
id: 4ddXW4
name: Noise 3D Fly Through
author: revers
source_url: https://www.shadertoy.com/view/4ddXW4
local_folder: assets/love-top-1000/000128-4ddXW4-Noise_3D_Fly_Through
thumbnail: assets/love-top-1000/000128-4ddXW4-Noise_3D_Fly_Through/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_3d_noise_flythrough_cc_by_nc_sa_deep
```

## 简介

一个三维噪声等值面飞行 raymarch shader。它用三层 fbm 构造 blob 状隐式表面，用正弦路径构造弯曲 tunnel，并通过 smooth max 把噪声表面与隧道空间平滑结合；相机沿路径飞行，命中后用差分法线、AO、软阴影、Fresnel、双层 specular 和距离雾渲染出湿润青绿色洞穴团块。

在学习地图里，它是“噪声作为几何而不是贴图”的重点案例。读完它以后，再看云、岩洞、体积地形和有机 SDF，会更容易理解 noise field 如何参与 `map(p)`。

## 视觉理解

缩略图像在一条由青绿色半透明胶状团块组成的隧道中飞行。前景是光滑、湿润、带高光的 3D blob，远处有黑暗洞口和雾化深度。它不是 2D noise texture，而是把三维噪声等值面和弯曲隧道结合后 raymarch 出来的空间。

这个案例适合放在“3D 噪声等值面 + raymarch 飞行”章节。它展示了噪声不只可以做表面贴图，也可以作为隐式几何：`fbm(p) - isoline` 定义出三维体积中的 blob 表面，再和 tunnel 路径做 smooth max，形成可穿行空间。

它无外部纹理输入，视觉质量来自程序噪声、法线、AO、软阴影、Fresnel、specular 和距离雾。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::格点噪声平滑重建
引用 公共逻辑::多频信号叠加
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f主图像(像素坐标):
    屏幕坐标 = f建立宽高比坐标(像素坐标) * 0.4
    路径参数 = 时间 * 4.51 + 240
    [1] 射线起点 = (f隧道路径(路径参数), 路径参数)
    目标点 = (f隧道路径(路径参数 + 0.5), 路径参数 + 0.5)
    射线方向 = f建立滚转相机射线(射线起点, 目标点, 屏幕坐标, 时间)
    颜色 = f渲染场景(射线起点, 射线方向)
    输出颜色 = (颜色^0.4545, 1)
函数 f场景距离(空间点):
    [2] 噪声场 = (f三层三维Value噪声(空间点 / 2.998) - 0.319) * 2.998
    隧道距离 = f长度(空间点.xy - f隧道路径(空间点.z)) - 0.8566
    [3] 组合场 = f平滑最大值(噪声场, -隧道距离, 2.0)
    返回 组合场, 噪声材质
函数 f渲染场景(射线起点, 射线方向):
    [4] 命中 = f光线步进命中(射线起点, 射线方向, f场景距离, 128, 0.002, 38.925, 步长系数=0.7579)
    如果 未命中: 返回 黑色
    命中点 = 射线起点 + 命中.距离 * 射线方向
    [5] 法线 = f六点中心差分法线(命中点, f场景距离)
    遮蔽 = f五点法线遮蔽(命中点, 法线, f场景距离)
    阴影 = f十六步软阴影(命中点, -射线方向, f场景距离, 0.02, 2.5)
    基色 = f青色距离条纹与时间变化(命中.距离, 时间)
    [6] 光照 = f组合头灯漫反射双高光菲涅尔环境光(命中点, 法线, 射线方向, 遮蔽, 阴影)
    距离雾 = 1 - f指数(-0.005 * 命中.距离²)
    返回 f钳制(f线性插值(基色 * 光照, 黑色, 距离雾), 0, 1)
```

### 逻辑梳理

1. 单 Image Pass 无外部通道和帧间反馈；相机沿 `path(z)` 前进，目标点取路径前方 0.5，缓慢旋转的 up 向量带来滚转。
2. 每次 `map` 先用三层 3D value noise 构造连续 fBM，再减 `NoiseIsoline` 得到噪声零等值面。
3. 同一点到正弦中心线的横截面圆距离给出弯曲隧道，`smax(噪声场,-隧道距离,2)` 把可飞行通道与噪声边界平滑接合。
4. 主射线最多推进 128 步，场值低于 0.002 或距离超过 38.925 时停止；由于场不是严格 SDF，每步只走估计值的 0.7579 倍。
5. 命中后用 6 次场采样估法线、5 次沿法线采样估 AO，并用最多 16 步的短 marcher 估计头灯软阴影。
6. 青色基色叠加沿深度和时间变化的条纹，再乘头灯漫反射、两套窄高光、Fresnel 与环境光，形成湿润胶状表面。
7. 二次距离雾把远处混向黑色，最后 gamma 校正；运动来自相机穿过三维场，而不是二维纹理滚动。

### 关键算法

**1. 相机与隧道共享同一条中心线。** `path(z)=(3.6231·sin(0.18003z), 2.4324·cos(0.25z))` 给出横向 x/y 偏移；相机位于 `(path(t),t)`，观察 `(path(t+0.5),t+0.5)`。因此镜头天然朝向通道前方，路径振幅决定弯曲跨度，频率决定转弯密度；up 向量再绕 z 缓慢旋转，避免画面像固定地平线上的平移。

**2. 3D value noise 每次固定重建八个格角。** `noise` 把坐标拆成 `floor/fract`，对格内位置使用三次权重 `f²(3-2f)`，再混合八个 hash 标量。这正是[格点噪声平滑重建](../公共逻辑/格点噪声平滑重建.md)的三维 value-noise 接线：平滑保证格边一阶导数归零，但不提供带限过滤。`fbm` 再以权重 `0.5/0.25/0.125`、坐标倍率 `2.01/2.02` 采三次，对应[多频信号叠加](../公共逻辑/多频信号叠加.md)；每次场查询因此包含 3 次 noise、24 次格角 hash。

**3. 平滑最大值组合的是两个隐式约束。** `noiseDist=(fbm(p/NoiseScale)-NoiseIsoline)·NoiseScale` 的零点是噪声等值面，`d2=length(p.xy-path(p.z))-TunnelRadius` 的零点是弯曲圆管；`smax(d,-d2,k)` 在 `k=2` 的带宽内平滑过渡。这里 `d` 只是距离样信号，不满足严格 Lipschitz 距离界，`k` 增大还会进一步扩宽、圆化交界，所以组合结果不能按精确 SDF 理解。

**4. 保守 marcher 以三个条件停止。** `castRay` 最多 128 轮；每轮若 `res.x<0.002` 视为命中，若累计距离 `t>38.925` 视为越界，否则执行 `t+=res.x*0.7579`。耗尽步数且未越界时源码会保留最近一次材质编号，这是一个偏宽松的失败判定。它复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，但小于 1 的 damping 是本例应对非严格噪声场的关键代价：更小更稳也更慢，更大则更容易跨过薄 blob。

**5. 命中像素最坏还会追加 27 次场查询。** 法线中心差分固定 6 次 `map`，AO 固定 5 次；软阴影最多 16 次，并在 `h<0.001` 或阴影距离超过 2.5 时提前停止。加上主 marcher 最多 128 次，命中像素最坏为 155 次 `map`，即 465 次基础 noise 和 3720 次格角 hash。AO 的采样半径从 0.01 增至 0.13；阴影步长钳在 0.02 到 0.10，二者都是着色近似而非额外几何 Pass。

**6. 湿润感由两套高光和视角项叠成。** 光方向直接取 `-rd`，相当于相机头灯；第一套 `pow(dot(ref,lig),100)` 产生紧窄高光。第二套先将法线改为 `normalize(nor-normalize(pos)*0.2)` 再算同样高光，增加错位亮斑；Fresnel `pow(1+dot(nor,rd),2)` 提亮掠射角，AO 只调环境光和 Fresnel。最后 `1-exp(-0.005t²)` 把远色混黑，它是距离雾，不是体积散射积分。

### 难点效果怎样形成

可穿行的湿润洞穴由“连续 3D value-noise fBM 等值面 + 沿同一路径定义的圆管约束 + 平滑最大值 + damping marcher + 差分法线/AO/软阴影 + 双高光/Fresnel + 黑色距离雾”共同形成。噪声在这里参与 `map` 并决定真实命中位置，不是命中后贴到表面的纹理；但它仍是非严格距离估计，也不是体积云密度积分。

把 `map` 中 `d=smax(d,-d2,TunnelSmoothFactor)` 临时替换为 `d=noiseDist(p)` 可做删层验证：三维 blob 表面、青色湿润材质和远雾仍然存在，但保证相机前方可通行的弯曲圆管约束消失，镜头会更容易进入实体、撞上近壁或看到无通道组织的噪声团。若只删除第二套法线扰动高光，洞穴几何与飞行运动保持，表面则明显少一层错位湿亮斑。

## 其他信息

### 可复用技巧

- 3D fbm 可以作为隐式几何场，而不只是颜色贴图。
- 非严格距离场 march 时使用 damping 能减少穿透风险。
- smooth max/min 适合融合噪声表面和基础几何。
- 头灯式光照适合隧道飞行，因为光源和视线方向一致。
- 额外 specular 法线扰动能给湿润有机表面增加亮点。

### 局限

- 许可为 CC BY-NC-SA 3.0，并包含多处社区参考来源，复用要保留约束和 attribution。
- `noiseDist` 不是严格 SDF，raymarch 参数需要经验调节。
- 没有真实体积散射，雾化主要是距离 fade。
- 单 pass 128 步 raymarch 加 AO/shadow，性能成本高于普通 2D 噪声。

### 教学拆解

建议按六步读：

1. 先读 `noise` 和 `fbm`。它们提供三维连续随机场。
2. 再读 `noiseDist`。噪声等值面如何变成可 march 的隐式表面。
3. 再读 `path` 和 `d2`。隧道是沿 z 变化的圆柱场。
4. 再读 `smax(d,-d2,...)`。平滑布尔组合决定 tunnel/blob 如何融合。
5. 再读 `castRay`、normal、AO、shadow。它是完整 raymarch 材质管线。
6. 最后读相机路径和 specular trick。飞行感和湿润高光来自这些细节。

练习时可以只显示 `noiseDist` 表面，关掉 tunnel；再只显示 tunnel；最后调 `TunnelSmoothFactor`，观察硬切和软融合的区别。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：SDF 基元、布尔组合与 Raymarching、大型场景组织、材质 ID、模块化与镜头。难度 3，定位：核心样本。

学习说明：

一个三维噪声等值面飞行 raymarch shader。它用三层 fbm 构造 blob 状隐式表面，用正弦路径构造弯曲 tunnel，并通过 smooth max 把噪声表面与隧道空间平滑结合；相机沿路径飞行，命中后用差分法线、AO、软阴影、Fresnel、双层 specular 和距离雾渲染出湿润青绿色洞穴团块。

在学习地图里，它是“噪声作为几何而不是贴图”的重点案例。读完它以后，再看云、岩洞、体积地形和有机 SDF，会更容易理解 noise field 如何参与 `map(p)`。

学习要点：
- 3D fbm 在这里不是贴在表面的纹理，而是通过 `fbm(p)-isoline` 变成可穿行的隐式体块边界。
- 弯曲通道由 `path(z)` 和圆柱距离场给出，再与噪声等值面做 smooth max，得到“噪声洞穴被开出通道”的空间结构。
- 这个场不是严格 SDF，raymarch 需要 damping 控制步长，法线、阴影和 AO 也要接受近似带来的柔软边界。
- 头灯式光照、边缘菲涅尔和相机沿路径前进共同制造飞越感，适合学习非严格距离场的稳定渲染。

练习方向：
- 第一阶段建立 field thinking。实现 3D value noise 与 3 层 fbm，用 xy/xz/yz 三个切片观察体密度，确认噪声是空间场而不是屏幕纹理。
- 第二阶段把噪声变成隐式表面。用 `fbm(p)-isoline` 作为可 march 的等值面，测试无 damping、轻度 damping、强 damping，观察非严格距离场何时穿透、变慢或变糊。
- 第三阶段加入弯曲通道。写 `path(z)` 中心线和圆柱 tunnel 距离场，先只显示干净通道，再用 smooth max 融合噪声体与通道空间，对比硬切与软融合。
- 第四阶段实现路径相机。相机位置和 lookAt 都沿 path 前进，up 向量随 z 轻微旋转，确认飞行感来自相机路径和空间几何，而不是纹理滚动。
- 第五阶段逐层做材质。加入差分法线、AO、soft shadow、Fresnel、双层 specular、头灯式光照和距离雾，每层单独开关，拆出湿润青绿色洞穴感的来源。
- 第六阶段加入剖面观察。固定 z 值输出 tunnel 与噪声等值面的 2D 切片，并把相机路径画在切片上，帮助理解飞行时看到的洞穴不是贴图滚动，而是穿过三维场。
- 第七阶段做稳定性表。记录 isoline、NoiseScale、TunnelRadius、SmoothFactor、march damping 和最大步数的组合，标出穿透、卡顿、表面变糊和过度收缩的临界区间。
- 第八阶段写边界。`noiseDist` 不是严格 SDF，性能与稳定性依赖经验步长；它适合作为“噪声作为几何”的核心案例，与 2D noise、体积云和 SDF primitive 对照学习。

- 增加 3D noise field inspector。显示 xy/xz/yz 切片、3 层 fBM、isoline、`noiseDist`、非严格距离值和隐式表面区域，把 noise 从纹理思维转成空间场思维。
- 做 tunnel/field 布尔拆层。分别展示 `path(z)`、弯曲圆柱距离 `d2`、纯噪声等值面、纯 tunnel、hard cut、smooth max 合并和 `TunnelSmoothFactor` 扫描。
- 建 raymarch 稳定性面板。比较无 damping、不同 `MarchDumping`、最大步数、穿透、漏步、表面变糊和性能，说明非 SDF field 需要保守推进。
- 做湿润洞穴材质拆层。显示差分法线、AO、soft shadow、头灯 diffuse、Fresnel、双层 specular、距离雾和最终青绿色调。
- 前端展示建议：提供 3D-field slice viewer、isoline-surface/tunnel fusion panel、damping stability table、path-camera overlay、lighting-layer toggles、CC BY-NC-SA badge 和“噪声作为几何场非贴图”提示。

### 二次复查记录

这条应放在“3D 噪声作为隐式几何”的核心章节。`fbm(p)` 不是用来给表面上色，而是通过 `noiseDist(p) = (fbm(p)-NoiseIsoline)*NoiseScale` 变成一个可 march 的等值面信号；当噪声场接近 isoline 时，空间里就出现湿润的 blob 表面。学习者要把 noise 从 texture thinking 转成 field thinking。

隧道来自另一层基础场：`path(z)` 给出中心线，`d2 = length(p.xy-path(p.z))-TunnelRadius` 给出弯曲圆柱；`smax(d, -d2, TunnelSmoothFactor)` 把噪声 blob 和 tunnel 空间平滑合并。这里的教学重点是布尔组合的语义：不是在噪声表面外面贴一个隧道，而是让 `map(p)` 同时描述“可飞行空间”和“有机边界”。

渲染管线是完整 raymarch 教材：`castRay` 对非严格距离场使用 `MarchDumping` 保守推进，命中后中心差分求 normal，沿法线采样 AO，沿光线采样 soft shadow，再叠 Fresnel 和两层 specular。它适合和 2D noise、纯体积云、严格 SDF primitive 对照，帮助学习者理解 noise field 在几何、材质和飞行相机中的不同角色。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 的 3D noise field 作为隐式几何的核心案例，应放在 foundation.hash-random-noise / noise as geometry field 节点。它把 `fbm(p)` 从颜色贴图提升为可 raymarch 的等值面信号，再与弯曲 tunnel 场平滑组合。

教学拆解应先转变观念：`noiseDist(p)=(fbm(p)-NoiseIsoline)*NoiseScale` 让噪声值接近 isoline 的区域成为 blob 表面；`path(z)` 和 `length(p.xy-path(p.z))-TunnelRadius` 定义飞行通道；`smax(d,-d2,TunnelSmoothFactor)` 把有机噪声边界和可穿行空间合并。渲染上，非严格距离场用 damping 推进，命中后通过差分 normal、AO、soft shadow、Fresnel、双层 specular 和距离雾建立湿润洞穴感。

质量边界：`noiseDist` 不是严格 SDF，步长和 damping 依赖经验；性能也高于普通 2D 噪声。手册中应把它和纯体积云、SDF primitive、2D noise 对照，强调 field thinking。
