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

### 整体流程伪代码

```text
引用 公共逻辑::多频信号叠加

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    蓝噪声纹理 iChannel0：采样器，repeat+mipmap、垂直翻转、非 sRGB；绑定记录存在但本地 PNG 缺失

输出
    最终颜色：RGBA，不透明显示用颜色

核心数据
    连续屏幕坐标：二维位置，以屏幕高度归一化，跨越多个正方形格子
    格内坐标：二维位置，单格局部空间，范围约 -0.5..0.5
    蓝噪声样本：RGB 纹理数据，x=差分跨度与形状软边，y=背景扰动，z 未使用
    生命周期：记录，含当前 3 秒周期内阶段与整数周期号，无帧间状态
    Gyroid 基础场：非负标量，八层反馈叠加的程序形状值
    拟法线：单位方向代理，由两次偏移采样和常量 z 分量构造，不是严格梯度
    形状权重：遮罩，意图为软圆范围；反向 smoothstep 使可移植性未定义

顶层流程
    [1] Gyroid 多频函数 = f叠加八层反馈Gyroid，负责把三维参数位置映射为非负形状值
    [2] 连续屏幕坐标 = (2 * 当前像素 - 屏幕尺寸) / 屏幕尺寸.y
    蓝噪声样本 = texture(iChannel0, 当前像素 / 1024).rgb
    如果 当前像素.x <= 屏幕尺寸.x / 2：蓝噪声样本.x = 1
    背景颜色 = smoothstep(3, -2, length(连续屏幕坐标) - 0.02 * 蓝噪声样本.y)
    格子编号 = f查询二维格子哈希(floor(连续屏幕坐标))
    格内坐标 = fract(连续屏幕坐标) - 0.5

    [3] 周期时间 = 时间 / 3 + 格子编号
    生命周期.阶段 = fract(周期时间)
    生命周期.周期号 = floor(周期时间)
    生长 = pow(生命周期.阶段, 0.2)
    淡出 = 1 - pow(生命周期.阶段, 9)
    尺度 = 生命周期.阶段
    燃烧阈值 = 1 - pow(生命周期.阶段, 0.4)
    上升速度 = pow(生命周期.阶段, 0.4)

    程序方向 = normalize((格内坐标, 0.01 + 尺度))
    程序方向.z += 上升速度 + 生命周期.周期号 + 格子编号 * 196.128
    Gyroid 基础场 = Gyroid 多频函数(程序方向)
    差分偏移 = (0.1 * 蓝噪声样本.x * 屏幕尺寸.x / 屏幕尺寸.y,
                 0.1 * 蓝噪声样本.x, 0)
    [4] 拟法线 = normalize(Gyroid 基础场 - (
        Gyroid 多频函数(程序方向 + 差分偏移.xzz),
        Gyroid 多频函数(程序方向 + 差分偏移.zyz),
        1
    ))
    [5] 火焰颜色 = 0.2 + cos((1,2,3) * 5.5 + 拟法线.y)
    烟值 = Gyroid 基础场 - 2 * 燃烧阈值
    明暗 = 0.5 * 拟法线.y + 0.5
    爆炸颜色 = mix(火焰颜色, (烟值 * 明暗).xxx, smoothstep(0, 0.1, 烟值))
    半径 = 0.3 * Gyroid 基础场 * 生长
    形状权重 = smoothstep(0.05 * 蓝噪声样本.x, 0, length(格内坐标) - 半径)
    [6] 最终 RGB = mix(背景颜色, 爆炸颜色, 形状权重 * 淡出)
    最终颜色 = (最终 RGB, 1)

关键子过程
    函数 f叠加八层反馈Gyroid(
        参数位置: 三维位置<程序参数空间>
    ) -> 标量<非负形状值>
        累计值 = 0
        振幅尺度 = 0.5
        固定循环 8 次：
            参数位置.z += 0.1 * 累计值
            Gyroid 值 = dot(cos(参数位置 / 振幅尺度), sin((参数位置 / 振幅尺度).yzx))
            累计值 += abs(Gyroid 值 * 振幅尺度)
            振幅尺度 /= 1.7
        返回 累计值
```

### 逻辑梳理

一句话心智模型：先把屏幕切成独立循环的爆炸格，再用反馈 Gyroid 生成每格形状，以近似方向完成火焰到烟雾的调色和软遮罩合成。

1. **读取蓝噪声依赖。** 单 Image Pass 按每 1024 像素尺度读取 `iChannel0`，得到控制差分、软边和背景扰动的 RGB 样本；元数据记录媒体绑定且标成存在，但当前报告目录实际缺少该 PNG。左半屏只把 x 强制为 1，y 仍依赖纹理，因此资源缺失会影响两侧背景，且右侧形状与拟法线也无法忠实复现。
2. **切分连续 Atlas 格子。** 像素按画面高度归一后，`floor` 产出二维格子坐标并哈希成相位，`fract-0.5` 产出单格局部坐标。下一步为每格建立错开的三秒生命周期；画面纵向约两格，横向格数随宽高比变化。
3. **生成无状态生命周期。** 时间除以 3 并加格子哈希后，分数部分产出生长、淡出、燃烧与速度，整数部分选择新的 Gyroid z 切片。下一步消费这些参数形成爆炸阶段；周期通过 `fract` 瞬间重启，没有 Buffer、上一帧状态或粒子存续。
4. **查询反馈 Gyroid 形状。** 格内二维坐标与阶段尺度组成归一化三维程序方向，八层 Gyroid 以频率倍率 1.7 叠加，并让已累计结果反馈到后续层 z。产出的非负基础场供半径、烟阈值和方向估计使用；每层固定执行，属于程序参数场而非相机射线或 raymarch。
5. **构造调色用拟法线。** 基础场再以 x、y 两个偏移各查询一次，与常量 z 分量一起归一化，产出方向代理。下一步只读取其 y 控制色带和明暗；每像素总计 3 次 fBM、24 次 Gyroid，且这不是 xyz 完整差分得到的真实表面法线。
6. **让火焰过渡到烟。** 拟法线 y 驱动余弦火色，基础场减去生命周期燃烧阈值得到烟值，再在窄区间内混向灰色，产出爆炸颜色。该颜色供形状合成，视觉上形成由彩焰到烟团的阶段变化，但不模拟温度、照明或 Alpha 烟雾。
7. **用软圆遮罩封口。** 基础场与生长量决定每格半径，形状权重乘淡出后把爆炸颜色插值到背景并输出 Alpha 1。源码两处反向 `smoothstep` 在 GLSL 规范下结果未定义，稳定性依赖常见驱动；最终只是二维不透明合成，不是体积积分或后处理 Bloom。

### 关键算法

**1. 带反馈的 gyroid 多频叠加。** 本例匹配[多频信号叠加](../公共逻辑/多频信号叠加.md)，但单层信号是 `abs(gyroid(p/a)*a)`，频率倍率 1.7、振幅衰减 `1/1.7`，且每层先执行 `p.z += result*0.1`，让已有低频结果反馈扭曲后续层。循环固定 8 次，无提前终止；每次 `fbm` 读取 8 个 gyroid octave。

**2. Atlas 坐标和纹理职责。** `uv=(2*fragCoord-resolution)/resolution.y` 保持格子为正方形，`floor(uv)` 的二维整数经 `hash12` 产生格子相位。通道 0 每像素只采样一次：`blu.y` 轻扰背景边界，`blu.x` 控制差分跨度和形状软边；`blu.z` 未使用，且左半屏强制 `blu.x=1`，形成有意的左右对照分支。

**3. 每格生命周期。** `anim.x=fract(iTime/3+id)` 永远在 `[0,1)`：`growth=x^0.2` 很快长大，`fade=1-x^9` 只在末期迅速消失，`burn=1-x^0.4` 从 1 降到 0，`speed=x^0.4` 上升。循环只靠 `fract` 瞬时回到初态，没有跨帧反馈或状态纹理。

**4. 三次 fBM 与拟法线。** 基础场后，宏 `T` 只展开为 `fbm(ray+e.xzz)` 和 `fbm(ray+e.zyz)` 两次，因此总数是 3 次 fBM、24 次 gyroid，不是对 xyz 各做完整中心差分。z 分量直接使用常量 1，表达式 `normalize(noise-vec3(...))` 也不是严格梯度，只是用于调色的方向代理。

**5. 火焰到烟雾的调色。** 余弦色带只读取 `normal.y`；`smoke=noise-2*burn` 随生命周期增长并通过 `smoothstep(0,0.1,smoke)` 从彩色火焰混到灰度 `smoke*shade`。这里没有温度守恒、光照或 Alpha 烟雾，颜色只是程序阶段映射。

**6. 反向平滑 mask 与合成。** 预期形状是 `smoothstep(0.05*blu.x,0,length(uv)-radius)` 的内亮外暗软圆，背景也使用 `smoothstep(3,-2,...)`。GLSL 规范在 `edge0>=edge1` 时结果未定义；Shadertoy 常见实现会呈反向 ramp，但可移植版本应改写为 `1-smoothstep(0, edge, x)`。最终 `mix(back,color,shape*fade)` 只做不透明颜色插值。

### 难点效果怎样形成

爆炸的体积错觉来自三个层次：屏幕格内的归一化 3D 方向让中心到边缘采到不同 gyroid 结构；八层绝对值 gyroid 与 z 反馈生成团块和褶皱；同一场的两个偏移样本构成拟法线，使余弦色带和烟雾明暗随褶皱变化。生命周期再把快速生长、后段烟化和末尾淡出压进 3 秒周期，而周期号切换 z 切片避免每轮完全重复。

删除两次偏移 `fbm`、固定拟法线后，噪声半径、生长和烟化仍在，但团块表面的彩色明暗会塌成近似平涂。关闭 `smoke` 混合后，形状仍膨胀和淡出，却不会从火色过渡到灰烟。若把 `anim.y` 从 z 偏移中移除，每次生命周期仍循环，但相同格子会更明显地重复同一内部纹理。

## 其他信息

### 可复用技巧

- `floor` 取格 ID、`fract-0.5` 取局部坐标，是生成程序 VFX atlas 的紧凑分格方式。
- 用周期整数切换噪声切片，可在无状态循环中减少每轮完全重复的观感。
- 少量偏移场样本足以构造调色方向代理，但应明确它不等于严格法线。

### 局限

- 反向 `smoothstep` 依赖未定义行为，跨驱动复现前应改成显式 `1-smoothstep`。
- 没有真实体积、Alpha、遮挡或光照，输出是完全不透明的 2D sprite atlas。
- 外部纹理文件未随当前目录列出，且其 x 通道在左半屏被强制覆盖。

### 旧版代码阅读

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

### 历史整理

### 历史可复用技巧

- 制作 VFX 图集时，per-cell id 比单个时间轴更适合同时预览多个阶段。
- gyroid fbm 很适合爆炸、烟雾、火焰这类卷曲结构。
- 爆炸生命周期不要只靠线性时间，应拆成增长、燃烧、消散等独立曲线。
- 2D sprite 可以借 3D 噪声坐标获得“体积感”，不一定要真正 raymarch。
- 用外部蓝噪声/纹理调边缘，可减少程序图案过于干净的问题。

### 历史局限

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
