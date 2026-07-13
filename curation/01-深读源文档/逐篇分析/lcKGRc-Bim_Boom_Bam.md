# Bim Boom Bam

```yaml
id: lcKGRc
name: Bim Boom Bam
author: leon
source_url: https://www.shadertoy.com/view/lcKGRc
local_folder: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam
thumbnail: assets/love-top-1000/000123-lcKGRc-Bim_Boom_Bam/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_explosion_atlas_gyroid_sprite_deep
```

## 简介

Bim Boom Bam 是一个程序爆炸 atlas generator。它把屏幕分成多个 cell，每个 cell 用 hash 得到独立时间偏移和随机种子；格子内部把 2D 坐标嵌入 3D gyroid fbm，按生命周期控制生长、燃烧、烟化和消散，最后输出火焰/烟尘贴片。它的学习价值在于展示 shader 不只做实时画面，也能作为 VFX 资产生成器使用。

## 视觉理解

画面是一张 2D 爆炸/烟尘图集：多个格子里分别显示爆炸初期火焰、膨胀烟团、燃烧核心、黑烟边缘和消散阶段。它不是单个电影式爆炸，而是“almost good enough explosion atlas generator”这种用于生成 sprite atlas 的 shader。

这个案例适合学习如何用程序噪声生成 VFX 贴片。它没有 raymarch 真体积，而是用每个 atlas cell 的局部坐标构造一个朝向相机的 2D 爆炸球，再用 gyroid fbm、阶段参数和颜色混合模拟火焰/烟雾。

原始标签包括：explosion, atlas。

原始描述线索：almost good enough explosion atlas generator

## 代码理解与教学拆解

### 当前代码阅读

这是 single image pass，采样一张外部纹理作为蓝噪声/调制输入。整体结构很清楚：全屏坐标先分格，每个格子得到独立 id 和时间阶段，再在格子内部生成一朵程序爆炸。

- GLSL 行数：84
- GLSL 字节数：2141
- 主要函数名：`fbm`, `gyroid`, `hash12`, `mainImage`
- 关键技术：atlas 分格、per-cell random id、gyroid fbm、sprite impostor、阶段化生长/燃烧/消散、噪声法线、火焰烟雾混色

### atlas 分格与 per-cell 时间

代码先用屏幕空间 `uv` 建立坐标，然后：

- `float id = hash12(floor(uv));`
- `uv = fract(uv)-.5;`

`floor(uv)` 给每个格子一个稳定 cell id，`fract(uv)-.5` 把坐标折回每个格子的中心。这样同一段代码可以在一个屏幕上并排生成多个爆炸样本，天然适合做图集预览。

时间不是全局统一播放，而是：

- `timeline = iTime/3. + id`
- `anim = vec2(fract(timeline), floor(timeline))`

每个 cell 由于 id 偏移，处在不同生命周期阶段。缩略图中不同烟团/火团的差异就是由这个时间错位产生的。

### gyroid fbm 爆炸核心

`gyroid(p)` 返回 `dot(cos(p), sin(p.yzx))`，`fbm` 叠加 8 层 `abs(gyroid(p/a)*a)`。这种噪声比普通 value noise 更容易生成卷曲、花瓣状、火焰状的体积纹理。

每个格子内部构造：

- `ray = normalize(vec3(uv,.01+scale))`
- `ray.z += speed + anim.y + id*196.128`

它不是从相机发射真实体积 ray，而是把 2D sprite 坐标嵌入一个 3D 噪声坐标中。`scale`、`speed`、`anim.y` 和 id 让不同阶段采到不同噪声切片。

### 阶段参数

`anim.x` 被拆成几个非线性阶段变量：

- `growth = pow(anim.x, .2)`：爆炸半径很快长大。
- `fade = 1.-pow(anim.x, 9.)`：后期才明显消散。
- `burn = 1.-pow(anim.x, .4)`：早期燃烧强，后期转烟。
- `speed = pow(anim.x, .4)`：噪声 z 推进速度随生命周期变化。

这些参数共同驱动半径、颜色、烟火混合和噪声采样位置。它的核心不是单个 noise，而是生命周期曲线。

### 颜色和形状

代码用有限差分近似噪声 normal，再用 `normal.y` 进入余弦调色板，形成橙黄火焰和灰黑烟雾。`smoke = noise - 2.*burn` 控制从火焰到烟的过渡。

最终 shape 是：

- `radius = .3*noise*growth`
- `shape = smoothstep(.05*blu.x,.0,length(uv)-radius)`

也就是说爆炸边界不是圆，而是被噪声半径打碎的圆。外部纹理 `blu` 会影响背景和边缘软硬度，让 atlas 更接近实际贴片生成工具。

### 教学拆解

1. 先用 `floor/frac` 把屏幕切成 atlas cell。
2. 给每个 cell 一个 hash id，让样本阶段错开。
3. 用 2D sprite 坐标构造 3D 噪声采样方向。
4. 用 gyroid fbm 生成卷曲火焰/烟雾纹理。
5. 把生命周期拆成 growth、fade、burn、speed 等曲线。
6. 用噪声半径和 smoothstep 做贴片 alpha-like 边界。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 火焰、极光、闪电、等离子与能量线。辅助关联：Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 2，定位：案例样本。

学习说明：

Bim Boom Bam 是一个程序爆炸 atlas generator。它把屏幕分成多个 cell，每个 cell 用 hash 得到独立时间偏移和随机种子；格子内部把 2D 坐标嵌入 3D gyroid fbm，按生命周期控制生长、燃烧、烟化和消散，最后输出火焰/烟尘贴片。它的学习价值在于展示 shader 不只做实时画面，也能作为 VFX 资产生成器使用。

学习要点：
- 它是 VFX sprite atlas 生成器，不是实时 3D 爆炸；屏幕分格后每个 cell 生成一个不同阶段的爆炸 impostor。
- `floor(uv)` 给 cell id，`fract(uv)-.5` 回到单格局部坐标，`timeline=iTime/3.+id` 让阶段错开。
- 2D sprite 坐标嵌入 3D gyroid fBM 切片，借噪声卷曲结构模拟火焰/烟团体积感。
- `growth/fade/burn/speed` 四条生命周期曲线分别控制膨胀、消散、燃烧转烟和噪声推进。
- `radius=.3*noise*growth` 与 smoothstep 形成被噪声打碎的 alpha-like 边界；实际导出还需要 padding、alpha 和裁边。

练习方向：
- 第一阶段建立 atlas 坐标。用 `floor/fract` 做 4x4 atlas cell，并给每格显示不同 id 颜色、局部 UV 和安全边界，建立 sprite sheet 基础。
- 第二阶段错开生命周期。让每个 cell 的 `timeline` 加入 hash 偏移，同时显示不同爆炸生命周期阶段，观察 per-cell id 如何比单一时间轴更适合预览 VFX 图集。
- 第三阶段实现 gyroid fBM。把 gyroid 投射到 2D sprite 坐标里的伪 3D 噪声切片，比较普通 fBM 和 gyroid 在火焰/烟雾卷曲感上的差异。
- 第四阶段绘制生命周期曲线。分别显示 growth、burn、fade、speed 四条曲线，并观察它们对半径、颜色、燃烧转烟、消散速度和噪声推进的影响。
- 第五阶段拆颜色与 alpha。单独输出火焰色、烟尘色、alpha-like 边界和最终合成，确认贴片可用于后续合成而不是只适合黑底预览。
- 第六阶段补导出规范。增加 alpha 输出、padding、安全裁边和背景清除检查，整理成可导出 sprite sheet 的资产流程。
- 第七阶段写类型边界。它是 2D impostor atlas 生成器，不是真正 3D 爆炸体积；视角变化、热力流体和光照互动都需要额外方案。
- 做循环一致性检查：同一个 cell 在生命周期起点和终点的半径、alpha、烟色和噪声切片是否能自然衔接。VFX 图集常需要循环或可控消散，不只需要单帧好看。
- 增加预乘 alpha 和普通 alpha 两种输出测试，在黑底、灰底、亮底和游戏场景底色上合成，检查火焰边缘是否出现黑边或白边。资产生成器必须考虑引擎合成方式。
- 建立 seed 管理表：cell id、噪声 z 偏移、阶段偏移、蓝噪声采样分别记录，保证导出后每格可复现。VFX atlas 需要可重现随机，而不是每次导出都变。
- 与体积爆炸案例对照：本篇用于 billboard/sprite sheet，Anatomy/Volumetric explosion 用于体积 raymarch。一个服务资产生产，一个服务实时 3D 体积表现。
- 前端展示建议增加 atlas 导出预览：显示格线、安全边界、透明背景、padding 和单帧放大检查。这样它才真正像 VFX 资产生成流程，而不只是 shader 画面。

## 其他信息

### 可复用技巧

- 制作 VFX 图集时，per-cell id 比单个时间轴更适合同时预览多个阶段。
- gyroid fbm 很适合爆炸、烟雾、火焰这类卷曲结构。
- 爆炸生命周期不要只靠线性时间，应拆成增长、燃烧、消散等独立曲线。
- 2D sprite 可以借 3D 噪声坐标获得“体积感”，不一定要真正 raymarch。
- 用外部蓝噪声/纹理调边缘，可减少程序图案过于干净的问题。

### 局限

- 输出是贴片 impostor，不是真正 3D 爆炸体积；视角变化能力有限。
- atlas cell 的边界和分辨率会影响资产可用性，实际导出仍需要 alpha/packing 流程。
- 火焰与烟雾混合是艺术近似，没有热力、流体或光照模拟。
- 依赖外部纹理调制，替换资源后边缘和背景观感会变化。

### 二次复查记录

### 学习定位

这个 shader 应该放在“VFX sprite atlas 生成 / 2D 爆炸 impostor”这一类。它不是实时 3D 爆炸，而是把 shader 当作资产生成器：一个屏幕上并排预览多个生命周期不同的爆炸贴片，方便后续导出成 sprite sheet。

### 源码确认

主函数先采 `iChannel0` 得到 `blu`，再用 `floor(uv)` 生成每个 atlas cell 的 hash id，随后 `uv = fract(uv) - .5` 回到单格局部坐标。`timeline = iTime/3. + id` 让不同 cell 的动画阶段错开，`anim.x` 负责生命周期内进度，`anim.y` 让不同周期采样不同噪声切片。

噪声核心是 `gyroid(p) = dot(cos(p), sin(p.yzx))` 和 8 层 `fbm`。格子里的 2D 坐标被构造成 `ray = normalize(vec3(uv, .01 + scale))`，再沿 z 加上 speed、周期和 id，借 3D 噪声制造体积错觉。`growth`、`fade`、`burn`、`speed` 分别控制膨胀、消散、燃烧转烟和噪声推进。最终 `radius = .3 * noise * growth`，`smoothstep` 形成被噪声打碎的圆形 alpha-like 边界。

### 和相邻案例的区别

它和 `Anatomy of an explosion` 的区别是后者沿射线积分球形体积，这里是 2D sprite impostor；和普通火焰噪声不同，它强调 atlas cell、生命周期错位和资产导出思维。它适合游戏 VFX 学习，不适合需要任意视角穿行的爆炸体积。

### 学习建议

读它时先把 cell 分格和 `timeline` 弄清楚，再读 gyroid fbm。要改成实际资产流程，下一步应补 alpha 输出、padding、安全裁边和导出脚本；shader 本身已经给出了阶段化爆炸形态的核心生成逻辑。

### 质量审计记录

审计结论：这是程序 VFX sprite atlas 生成器案例，应放在 natural.fire-energy / explosion sprite atlas generator 节点。它不是实时 3D 爆炸体积，而是把屏幕分格，每个 cell 生成一个不同生命周期阶段的爆炸 impostor 贴片。

教学拆解应先看 atlas 结构：`floor(uv)` 给 cell id，`fract(uv)-.5` 回到单格局部坐标，`timeline=iTime/3.+id` 让每格处在不同阶段；2D sprite 坐标被嵌入 `vec3(uv,z)` 去采 3D gyroid fbm，借噪声切片制造体积错觉。`growth/fade/burn/speed` 四条曲线分别控制膨胀、消散、燃烧转烟和噪声推进，`radius=.3*noise*growth` 与 smoothstep 形成被噪声打碎的圆形 alpha 边界。

质量边界：它输出的是 billboard/impostor 资产，不支持任意视角穿行；实际导出还需要 alpha、padding 和裁边流程。手册中应把它放入“shader 作为 VFX 资产生成器”的专题。
