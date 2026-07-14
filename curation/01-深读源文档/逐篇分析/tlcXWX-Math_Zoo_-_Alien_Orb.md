# Math Zoo - Alien Orb

```yaml
id: tlcXWX
name: Math Zoo - Alien Orb
author: BigWIngs
source_url: https://www.shadertoy.com/view/tlcXWX
local_folder: assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb
thumbnail: assets/love-top-1000/000133-tlcXWX-Math_Zoo_-_Alien_Orb/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_alien_orb_cc_by_nc_sa
```

## 简介

一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。

## 视觉理解

画面中心是一个黑白花纹的镂空球体，内部有红色发光核心，周围有径向光束和地面闪点。它像“外星生物/机械球”的数学雕塑展示，重点是 gyroid 结构、次表面红光和体积星芒。

原始标签包括：sss, volumetric, gyroid, artofcode, mathzoo。源码注释来自 Martijn Steinrucken / BigWings / The Art of Code，写明 Creative Commons Attribution-NonCommercial-ShareAlike 3.0 Unported License，并用故事化文字描述这个 alien plasma tumbler。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
函数 f旋转陀螺场(空间点, 时间):
    缩放点 = 10 * 空间点; 缩放点.xy = f旋转(0.1*时间) * 缩放点.xy
    返回 (f绝对值(f点积(f正弦(缩放点), f余弦(缩放点.zxy))) - 0.4) / 10
函数 f场景距离(空间点, 时间):
    薄球壳 = f绝对值(f长度(空间点)-1) - 0.03
    [1] 镂空壳 = f负参数平滑交(薄球壳, 0.7*f旋转陀螺场(空间点, 时间), 参数=-0.03)
    尾迹权重 = f平滑阶跃(0.4, 0, f绝对值(空间点.z)) * f平滑阶跃(0, -1, 空间点.x)
    地面 = 空间点.y + 1 + f壳体压痕(镂空壳) + f移动地面陀螺纹(空间点, 尾迹权重, 时间)
    返回 f最小值(镂空壳, 0.5*地面)
函数 f光线步进带最小距离(射线起点, 射线方向, 时间):
    行进距离 = 0; 沿途最小距离 = 30
    最多循环 300 次:
        采样点 = 射线起点 + 行进距离*射线方向
        场距离 = f场景距离(采样点, 时间)
        沿途最小距离 = f最小值(沿途最小距离, 场距离)
        行进距离 += 场距离
        [2] 如果 行进距离 > 30 或 f绝对值(场距离) < 0.001: 结束循环
    返回 (行进距离, 沿途最小距离)
函数 f主图像(像素坐标, 分辨率, 时间, 鼠标):
    相机位置 = f构造绕行相机(鼠标, 时间); 累积颜色 = 黑色
    对 2*2 个子像素循环:
        相机射线 = f构造相机射线(子像素坐标, 相机位置, 原点)
        主记录 = f光线步进带最小距离(相机位置, 相机射线, 时间)
        命中点 = 相机位置 + 主记录.行进距离*相机射线
        如果 主记录.行进距离 < 30:
            [3] 法线 = f四次场查询重建法线(命中点, 时间)
            [4] 灯心记录 = f光线步进带最小距离(原点, f单位化(原点-命中点), 时间)
            表面光 = f半兰伯特(法线, 原点-命中点) * f最小距离阴影(灯心记录, 命中点)
            如果 命中点.y < -0.9: 表面光 += f三层地面闪点(命中点.xz, 时间)
        [5] 包装光 = f中心红光() + f单次平面陀螺星芒() + f屏幕前侧静脉遮罩(命中点)
        累积颜色 += 表面光 + 包装光
    累积颜色 = f平均子像素(累积颜色, 4)
    输出 (f色调映射(f暗角(f脉冲调制(累积颜色, 时间))), 1)
```

### 逻辑梳理

1. `GetDist()` 先构造半径 1、厚度约 0.06 的薄球壳，再用旋转 gyroid 场与负参数平滑运算相交，得到球面上的镂空带状结构。
2. 同一个场函数还把 y=-1 附近的地面并入距离，并在球体移动方向后方加入受 `wake` 控制的 gyroid 凹凸尾迹。
3. 每个像素做 2x2 子像素采样；每条相机射线最多推进 300 次，记录命中距离和沿途最小场值，达到表面阈值、超出 30 或耗尽预算时停止。
4. 命中后用四次场查询重建法线；地面阴影再从灯心发起第二条最多 300 步的查询，并用其最小距离而非遮挡命中值调制亮度。
5. 表面半兰伯特光照之后，地面命中额外叠三层哈希闪点；中心红光、一次平面投影 gyroid 星芒和屏幕空间前侧静脉遮罩则对每个子样本继续累积。
6. 四个子样本平均后再做多频脉冲、暗角和有界色调映射，形成缩略图中的白黑镂空球、红色内核、径向星芒和闪点地面。

### 关键算法

**1. Gyroid 薄壳不是严格 SDF。** `Gyroid()` 计算

\[
g(p)=\frac{\left|\sin(10Rp)\cdot\cos((10Rp)_{zxy})\right|-0.4}{10},
\]

其中 `R` 只旋转 xy，时间为 `0.1*iTime`。薄壳为 `s=|length(p)-1|-0.03`。源码虽调用 `smin(s,0.7g,-0.03)`，但负 `k` 会把标准 smooth-min 反成近似 smooth-max，也就是平滑交，保留同时满足壳层与 gyroid 阈值的部分。`g` 只是缩放后的周期隐式场，不是保守距离；地面又叠加另一份 inline gyroid，因此后续 sphere tracing 没有严格不越界保证。

**2. 距离推进与停止。** `RayMarch()` 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的距离控制推进骨架，但扩展状态为 `(dO,dM)`：`dO+=dS`，`dM=min(dM,dS)`。停止条件是 `dO>30`、`abs(dS)<0.001` 或 300 步耗尽。没有步长缩放，非严格 gyroid 场可能漏过薄带；`dM` 是射线路径上的最小场值，不是分形 orbit trap，相机查询得到的 `dM` 实际被丢弃。

**3. 四次单边差分法线。** `GetNormal()` 先查中心距离 `d=GetDist(p)`，再查 `p-(eps,0,0)`、`p-(0,eps,0)`、`p-(0,0,eps)`，以 `normalize(d-vec3(dx,dy,dz))` 得到梯度方向，共四次场查询。`eps=0.001` 与命中阈值相同，能保住细带法线，但在非距离场和尖锐交界处只是数值梯度近似，不是解析导数。

**4. 最小距离阴影是启发式方向查询。** 命中后代码无条件执行 `RayMarch(lightPos,l)`，其中 `lightPos=(0,0,0)`、`l=normalize(lightPos-p)`，然后只对地面使用 `smoothstep(0.001,0.02,dM)*0.6+0.4`。这不是标准“从表面朝灯，遇遮挡则黑”的阴影，也不是体积积分，而是从灯心沿给定方向得到的邻近度代理。最坏每个子样本为主 march 300 次 + 灯心 march 300 次 + 法线 4 次，即 604 次 `GetDist()`；2x2 AA 最坏 2416 次。每次 `GetDist()` 又含一份 `Gyroid()` 和一份地面 inline gyroid，另有每子样本 3 次直接 `Gyroid()`，成本主要来自三角函数场查询。

**5. 三种包装光都不是额外几何 Pass。** 中心光用一次 `Gyroid(shadowPos)` 除以屏幕中心距离；星芒只把视线与朝向相机的平面求交后采一次 gyroid，并非沿射线积分的体积光；SSS 由 `max(0,1-25*dot(uv,uv))^2`、前侧距离门控和一次扰动 gyroid 静脉相乘，不是次表面传输。整个作品只有 Image Pass，零通道、零纹理、零反馈；`pulse` 变量算出后未使用，真正的脉冲来自后面的四个正弦频率和。

### 难点效果怎样形成

主体可拆成“gyroid 与薄球壳的平滑交 + 同场地面/尾迹 + 表面法线光照 + 红芯/静脉 + 单采样星芒 + 三层 glitter + 后期”。最容易误判的是后两组：星芒不是体积 marching，SSS 也不是材质内部散射；它们都是屏幕和单点场值构成的视觉近似。

可验证删层：删掉 `center light`、`volumetric starburst`、`SSS` 和地面 `GlitterLayer` 四段后，镂空球、地面、尾迹和基本明暗仍完整保留，但“内部有等离子生命”的红芯、径向光束和舞台闪点全部消失。进一步把 `d` 直接改为薄球壳距离，会保留球形轮廓与光照，却退化成连续薄壳，gyroid 孔洞和带状笼架消失；直接降低 `MAX_STEPS` 则先让掠射角细带漏交，而不是只降低包装光质量。

## 其他信息

### 可复用技巧

- Gyroid 可作为距离扰动，也可作为发光/星芒/vein mask 多处复用。
- Raymarch 过程中保留最小距离，能为阴影、体积近似和发光边缘提供额外信息。
- 地面闪点用多层 hash cell 和时间相位即可获得动态 glitter。
- 中心点光配合前侧 SSS mask，可以让镂空球体拥有内部生命感。

### 局限

- `MAX_STEPS=300` 且 `AA=2`，视觉质量高但成本偏重。
- 体积光和 SSS 是视觉近似，不是真实体积散射或材质传输。
- 源码为 CC BY-NC-SA 3.0，复用或改写时需要保留授权约束。

### 当前代码阅读（历史）

这是单 Image pass，无外部输入。`Gyroid(p)` 是核心形体函数：对缩放后的 `p` 做旋转，然后用 `abs(dot(sin(p2), cos(p2.zxy)))` 生成周期性 gyroid 花纹。`GetDist(p)` 把薄球壳 `abs(length(p)-1.)-.03` 与 gyroid 通过 `smin()` 组合，并把地面平面加入同一距离场；球体运动方向后方还会用 wake 参数改变地面 gyroid 痕迹。

`RayMarch(ro, rd)` 返回两个值：射线距离 `dO` 和过程中遇到的最小距离 `dM`，后者用于阴影、发光和近似体积效果。相机从 `ro = vec3(0,1,-1)*2` 出发，随鼠标和时间绕中心旋转，`AA=2` 做 2x2 supersampling。

着色在 `mainImage()` 内完成。表面命中后用中心点光源、`GetNormal()`、阴影和 falloff 生成黑白结构；地面命中时叠加 `GlitterLayer()` 多尺度闪点。即使没有命中，中心 gyroid 光、`RayPlane()` 近似的 volumetric starburst，以及前侧的 SSS 红色 vein 都会继续累积，最终经 vignette 和 tone mapping 输出。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | - | 0:4dfGRr |

### 教学拆解建议

- 与 gyroid、SSS、volumetric starburst 和 Art of Code 条目建立交叉引用。
- 前端主题补充 `gyroid`, `sss-approx`, `volumetric-starburst`, `cc-by-nc-sa`。
- 后续可对比同作者 Math Zoo 系列，整理 gyroid 的不同视觉用法。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：半透明、次表面散射与有机材质、火焰、极光、闪电、等离子与能量线、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个高质量 gyroid 形体展示样本。它把薄壳球、gyroid 花纹、中心点光、地面闪点、近似体积星芒和红色 SSS 结合在一个单 pass 中，适合学习“数学形体如何包装成强视觉对象”。

学习要点：
- 这篇的价值在于“数学形体包装成主视觉对象”：gyroid 薄壳只是基础，红芯、星芒、glitter 和后期共同完成主体感。
- `Gyroid(p)` 不只参与壳体距离，也被复用于发光、vein mask 和体积星芒组织。
- `GetDist` 把薄球壳、gyroid 花纹和地面合入同一距离场，形成镂空球体与环境关系。
- `RayMarch` 返回沿途最小距离 `dM`，为 glow、遮蔽、体积近似和边缘发光提供额外信号。
- 中心点光与前侧 SSS mask 让黑白镂空球体像内部有红色生命/等离子体。
- `GlitterLayer` 用地面 hash cell 与时间相位生成动态闪点，是主体展示的舞台包装层。
- `MAX_STEPS=300`、`AA=2` 表明作者优先保细节和星芒稳定，成本不是轻量级。

练习方向：
- 先关闭红芯、星芒、地面 `GlitterLayer`、vignette 和 tone mapping，只保留薄球壳与 gyroid 的距离关系。把命中表面输出成纯法线或深度图，确认主体是“薄壳球 + 周期 gyroid 镂空”，不是后期光效堆出来的形体。
- 输出 `RayMarch` 的命中距离 `dO` 和沿途最小距离 `dM`，做成左右分屏调试。观察 `dM` 在没有真正命中表面时如何仍然提供靠近感，并进一步驱动 glow、遮蔽、边缘发光和体积近似。
- 加回中心红光和前侧 SSS mask，比较普通黑白镂空球与“内部有生命/等离子体”的版本。练习时单独调节红光强度、前侧 mask 和 falloff，理解这里是视觉近似而不是真实次表面传输。
- 单独实现地面 `GlitterLayer`，用 hash cell 决定闪点位置，用大小、随机亮度和时间相位控制闪烁。把它与主体球隔离学习，避免把舞台包装层误认为 gyroid 几何的一部分。
- 逐层恢复星芒、vignette、tone mapping 和 supersampling，并记录每层对主体感的贡献。这个练习的目标是看到“数学对象 -> 展示物 -> 完整镜头”的包装过程。
- 做一个低成本改写版本：降低 `MAX_STEPS`、关闭 AA 或减少星芒采样，并与高质量版本对照。总结哪些细节最影响镂空稳定性，哪些只是锦上添花的展示效果。
- 增加 gyroid field inspector。显示原始薄球壳距离、`Gyroid(p)` 值、smooth 合并结果、镂空 mask 和地面距离，先把主体数学场从包装光效中剥离。
- 做最小距离 `dM` 面板。并排显示命中距离 `dO`、沿途最小距离 `dM`、由 `dM` 驱动的 glow/遮蔽/星芒贡献，说明 raymarch 过程中保留近场信息的价值。
- 建包装层堆栈。裸 gyroid、中心红芯、SSS vein、volumetric starburst、ground glitter、vignette/tone 六层逐项开关，让“数学对象 -> 展示物”的过程可复盘。
- 做质量/成本矩阵。比较 `MAX_STEPS`、AA、星芒采样、glitter 层数对镂空边缘稳定性和帧成本的影响，区分主体必需成本与展示包装成本。
- 前端展示建议：提供 gyroid field、dM debug、red core/SSS、starburst、glitter stage、quality slider 和 CC BY-NC-SA 授权提示。

### 二次复查记录

### 学习定位

这个案例适合放在“数学形体如何变成主视觉对象”的章节。它不是单纯展示 gyroid 公式，而是把 gyroid 同时用作壳体纹理、距离扰动、内部发光 mask 和星芒组织方式，让一个抽象数学表面获得接近生物/晶体装置的完整观感。

### 源码确认

源码中 `AA=2`、`MAX_STEPS=300`，说明作者优先保证镂空细节和星芒稳定性。`GetDist` 把薄壳球与 `Gyroid` 组合，`RayMarch` 不只返回命中距离，也保留沿途最小距离，用来支持近似体积光、边缘 glow 和遮挡感。`GlitterLayer` 通过地面 hash cell 生成动态闪点，中心红光与前侧 mask 构成近似 SSS，而不是物理材质传输。

### 和相邻案例的区别

它与普通 fractal/gyroid 例子的区别在于“包装层”更完整：地面、星芒、内部红芯、薄壳厚度和前后景深关系都服务于同一个球体主体。和真实透明材质案例相比，它没有折射路径追踪，视觉说服力主要来自 mask、glow、SSS 近似和构图。

### 学习建议

学习时先把发光、地面和 glitter 注释掉，只看 `GetDist` 中薄壳和 gyroid 的关系；然后恢复 `RayMarch` 的最小距离输出，观察它如何驱动 glow；最后再加回地面和中心红光。复用时优先迁移“同一个数学场多用途复用”的思路，授权上按 CC BY-NC-SA 3.0 处理。

### 质量审计记录

审计结论：这是 gyroid 薄壳、内部红光、近似 SSS、星芒和地面 glitter 共同包装出的数学主视觉案例，源码标注 CC BY-NC-SA 3.0。它应放在 geometry.space-repetition-folding / gyroid hero object 节点，并与 material.transparency-sss 交叉引用。

教学拆解应强调同一个数学场的多用途复用：`Gyroid` 不只定义镂空壳体，还参与发光、vein mask 和星芒组织；`GetDist` 把薄球壳、gyroid 与地面合并；`RayMarch` 返回沿途最小距离，为 glow、阴影和体积近似提供信号；中心红芯、前侧 SSS mask、地面 `GlitterLayer` 和 vignette 把抽象公式包装成有生命感的外星球体。

质量边界：SSS 和体积光都是视觉近似，不是真实材质传输；`MAX_STEPS=300` 与 AA 成本较高。手册中应先展示裸 gyroid 壳，再逐步加 glow、红芯、glitter 和后期。
