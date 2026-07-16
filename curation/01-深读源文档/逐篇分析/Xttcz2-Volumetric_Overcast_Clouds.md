# Volumetric Overcast Clouds

```yaml
id: Xttcz2
name: Volumetric Overcast Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/Xttcz2
local_folder: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds
thumbnail: assets/love-top-1000/000130-Xttcz2-Volumetric_Overcast_Clouds/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_textureless_overcast_clouds
```

## 简介

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

## 视觉理解

画面是仰视厚云层：蓝天被大片灰白积云和层云遮住，太阳在云隙附近形成亮区。与单朵云 demo 不同，它表现的是 overcast sky 中大面积云层的透光和遮挡。

原始标签包括：clouds, sky, volumetric, atmosphere。原始描述称这是 Volumetric Clouds Experiment。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    输入通道：无；全部云噪声由源码内 simplex 计算

输出
    最终颜色：RGBA，经过 1/2.2 幂曲线的显示颜色，Alpha 固定为 1

核心数据
    观察射线：记录<起点=三维位置, 方向=单位方向>，世界空间
    投影方向：三维向量，世界空间；方向除以 Y 后每单位参数上升 1 个世界 Y
    垂直步长：标量，固定为 1.8；用于消光但不是低仰角射线的真实世界段长
    体积状态：当前像素状态<起点, 位置, 归一化高度, 透射率, 累计颜色, Alpha>
    云密度：非负标量，程序 simplex 场经 coverage 阈值塑形；不是几何距离

函数 f查询无纹理阴天云密度(
    世界点: 三维位置<世界空间>,
    时间: 标量<秒>
) -> 云密度<非负标量>
    风移坐标 = 世界点*0.001 + (0,0,-0.2*时间)
    [1] 多频值 = f叠加五层绝对值Simplex(风移坐标*2.032, 频率倍率=2.6434, 初始振幅=0.5, 振幅衰减=0.5)
    返回 多频值 * smoothstep(0.3125, 0.3475, 多频值)

函数 f把一个云样本写入体积状态(
    体积状态: 当前像素状态<读写>,
    云密度: 非负标量,
    垂直步长: 标量
) -> 体积状态<已更新>
    [2] 本段透射率 = exp(-体积状态.吸收系数*云密度*垂直步长)
    体积状态.透射率 *= 本段透射率
    高度光照 = exp(体积状态.归一化高度)/1.95
    体积状态.累计颜色 += 体积状态.透射率*高度光照*云密度*垂直步长
    体积状态.Alpha += (1-本段透射率)*(1-体积状态.Alpha)
    返回 体积状态

函数 f沿垂直参数累计云层(
    观察射线: 世界空间射线,
    时间: 标量<秒>
) -> 云结果<累计颜色, Alpha>
    垂直步长 = 90/50
    投影方向 = 观察射线.方向 / 观察射线.方向.y
    世界步进 = 投影方向*垂直步长
    [3] 体积状态 = f初始化垂直云层状态(起点=观察射线.起点+投影方向*100, 吸收系数=1)
    最多循环 50 次:
        体积状态.归一化高度 = (体积状态.位置-体积状态.起点).y/90
        云密度 = f查询无纹理阴天云密度(体积状态.位置, 时间)
        体积状态 = f把一个云样本写入体积状态(体积状态, 云密度, 垂直步长)
        体积状态.位置 += 世界步进
        [4] 如果 体积状态.Alpha > 0.999: 结束循环
    地平线权重 = smoothstep(0, 0.2, 观察射线.方向.y)
    返回 (体积状态.累计颜色, 体积状态.Alpha*地平线权重)

顶层流程
    观察射线 = f建立固定仰视相机射线(当前像素, 屏幕尺寸, 起点=(0,1,0), 目标=(0,1.6,-1))
    天空颜色 = f生成解析天空和太阳高光(观察射线.方向)
    如果 观察射线.方向.y < 0.05:
        合成颜色 = 天空颜色
    否则:
        云结果 = f沿垂直参数累计云层(观察射线, 时间)
        [5] 合成颜色 = mix(天空颜色, 云结果.累计颜色, 云结果.Alpha)
    最终颜色 = (pow(合成颜色, 1/2.2), 1)
```

### 逻辑梳理

一句话心智模型：把向上的视线按垂直高度重新参数化，在固定 90 单位厚度内累计无纹理云密度，再用艺术化 Alpha 把结果混到天空上。

1. **建立无外部资源的单 Pass 视线。** 唯一 `Image` Pass 只接收像素、屏幕尺寸和时间，`shader.json` 没有通道输入；固定相机从 `(0,1,0)` 朝 `(0,1.6,-1)` 生成世界射线。产出的射线先用于解析天空，低于 `direction.y=0.05` 时直接返回天空，以避免后续除以很小的 Y 分量。
2. **把射线改成垂直高度参数。** 对通过门限的射线，源码用 `direction/direction.y` 得到每单位参数上升 1 个 Y 的投影方向，从相机上方 100 个垂直单位开始，再覆盖 90 个垂直单位。该采样列交给体积循环；每轮 Y 固定增加 `1.8`，但低仰角的真实世界段长更大，消光仍使用 `dt=1.8`，所以不是按真实斜距积分。
3. **生成随风平流的程序云密度。** 每个采样点用五层 `abs(simplex)` 叠加非负多频值，coverage 平滑阈值继续压低稀疏区域，时间只沿 Z 平移噪声坐标。产出的非负密度用于遮挡与颜色累计；它是体积经验场而非几何距离，满 50 步最多计算 250 次 simplex。
4. **维护当前像素的体积状态。** `volume_sampler_t` 接收密度、归一化高度和固定垂直步长，先更新 Beer-Lambert 形式的透射率，再以更新后的透射率累计颜色，同时按剩余透明度累计 Alpha。输出状态供下一样本继续使用；颜色段贡献不是严格解析散射，大密度段会先衰减再发光。
5. **用高度而非太阳方向照亮云层。** 已有归一化高度后，`illuminate_volume()` 实际只返回 `exp(height)/1.95`，使云层上部更亮。它的视线、光线参数和固定太阳方向均未读取，产出的是垂直亮度梯度而非 shadow ray 或物理散射，成本因此保持每步一次密度查询。
6. **按 Alpha 饱和结束固定预算。** 每轮查询、积分并推进位置后才检查 `alpha>0.999`；浓云可早停，稀疏云最多走 50 步。没有世界距离、出界、未命中或帧历史条件，地平线 cutoff 只在循环结束后修改返回 Alpha，不能节省已经发生的采样成本。
7. **以风格化方式覆盖天空。** 云 Alpha 先乘 `smoothstep(0,0.2,direction.y)`，再通过 `mix(sky, cloud.C, alpha)` 对已按透射率累计的颜色再次使用 Alpha，最后做 `pow(1/2.2)`。这不是严格的 `C+T*sky` 合成；`coverage_map`、`h` 参数、`setup_scene()` 与多组几何工具也不影响当前调用链。

### 关键算法

**1. 五层绝对值 simplex fBM 生成无纹理云密度。** `fbm_clouds()` 由宏展开为 5 次 `abs(snoise(p))`，输入世界坐标的千分之一尺度、频率倍率 `2.6434`、初始/递减振幅 `0.5`。这对应[多频信号叠加](../公共逻辑/多频信号叠加.md)；每像素满 50 步时调用 250 次 simplex，coverage 的 `smoothstep` 只做阈值塑形，不减少噪声调用。

**2. Beer-Lambert 递推同时维护透射率和 Alpha。** `integrate_volume()` 计算 `T_i=exp(-density*1.8)`，令 `T*=T_i`，并以 `(1-T_i)*(1-alpha)` 累加不透明度。它与[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)共享固定样本数、指数消光和剩余透明度骨架，但颜色使用更新后的 `T` 再乘 `density*dt`，不是公共逻辑中的解析段贡献；大密度段会因此先衰减再发光。

**3. 除以 `direction.y` 把射线参数化为垂直云层高度。** `projection=dir/dir.y` 使起点固定在相机上方 100 个 Y 单位，每步也固定上升 `1.8` 个 Y 单位，因此 `height` 从 0 走向约 1。输入是观察射线，输出是穿过厚度 90 的斜向采样列。低仰角下 `length(projection)` 很大，但积分 `dt` 仍固定为 `1.8`，并未按真实世界段长增加消光，这是该艺术模型的重要边界。

**4. Alpha 饱和是唯一循环早停。** 循环最多 50 次，在位置推进后检查 `alpha>0.999`；已经执行当前密度查询和积分。稀疏云会走满预算，浓云才提前结束。地平线 cutoff 只修改返回 alpha，不参与积分，也不会减少已经发生的 50 步成本。

**5. 最终混合对累计颜色再次使用 Alpha。** `cloud.C` 已经由透射率加权累计，但 `render()` 又执行 `mix(sky,cld.rgb,cld.a)`；这不是严格的预乘公式 `C + T*sky`，而是风格化合成。删除 coverage 阈值后五层噪声仍存在，但低密度背景会填满整片天空；把最终混合改为严格透射率合成会改变整体曝光和云层厚度，需要同步重新标定颜色积分。

### 难点效果怎样形成

- **阴天的大面积覆盖**来自绝对值 simplex 的偏正分布与 `coverage=0.3125` 的阈值。提高 coverage 会留下更碎的孔洞；移除阈值则低密度雾填充整个 slab，云隙显著减少。
- **云层由暗到亮的垂直层次**主要来自 `exp(cloud.height)/1.95`，而非太阳方向。把该函数改成常量后云体仍有噪声遮挡，但上下层明暗梯度消失。
- **厚度与遮挡**来自 50 段 Beer-Lambert 递推和 alpha 饱和早停。删除剩余 alpha 因子后，不透明度会线性堆叠并更快夹到 1，采样数变化也更容易改变曝光。
- **地平线稳定性**依赖两道门：`direction.y<0.05` 直接返回天空，返回云 alpha 再乘 `smoothstep(0,0.2,cutoff)`。关闭后，低仰角会访问非常远的世界坐标并把云层硬贴到地平线。

## 其他信息

### 可复用技巧

- 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。
- 用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。
- `volume_sampler_t` 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。
- horizon cutoff 可以减少低角度 raymarch 的边界问题。

### 局限

- 单 pass 没有预计算 noise atlas，密度噪声每像素重复计算，成本集中在 Image pass。
- 光照是简化高度亮度，不像多 pass 体积云那样沿太阳方向采样 shadow。
- 相机和云层结构较固定，主要适合作为 overcast sky 背景案例。

### 教学拆解建议

- 与 `VOLUMETRIC CLOUD` 和 `Real time PBR Volumetric Clouds` 做三者对比：textureless overcast、单朵 atlas 云、云海大气。
- 记录 `cld_coverage`、`cld_thick`、`cld_march_steps` 对画面的影响。
- 如果做实时应用，可评估把噪声换成 atlas 或低分辨率体积 buffer。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 4，定位：进阶样本。

学习说明：

一个 textureless overcast volumetric cloud shader。它用内置 simplex/fbm 噪声生成大面积云层密度，在单 pass 中沿视线做 50 步 Beer-Lambert 积分，再和解析天空色混合，形成厚云遮天的效果。

学习要点：
- 体积云不一定需要 noise texture；内置 simplex/fbm 可直接生成密度。
- 用 coverage 阈值控制密度，可以快速从碎云切到阴天云层。
- volume_sampler_t 把 transmittance、color、alpha 封装起来，便于复用积分逻辑。
- horizon cutoff 可以减少低角度 raymarch 的边界问题。

练习方向：
- 第一阶段读 `volume_sampler_t`。把 origin、position、height、吸收系数、透过率 `T`、累积颜色和 alpha 逐项画成 debug，先理解体积积分器保存了哪些状态。
- 第二阶段单独实现 `density_func()`。用 textureless simplex/fbm、风向偏移、高度 remap 和 `cld_coverage` 控制厚云密度，输出噪声值、coverage mask 和最终 density。
- 第三阶段做云层 slab 积分。在 `render_clouds()` 中按 `cld_thick / cld_march_steps` 做 50 步采样，逐步调用 `integrate_volume()` 更新 Beer-Lambert 透过率，并记录每步 alpha 增量。
- 第四阶段拆光照近似。比较 `illuminate_volume()` 的高度亮度、太阳方向项、环境色和 horizon cutoff 对阴天云层厚度、明暗层次和边缘伪影的影响。
- 第五阶段整理参数表。系统调 `cld_coverage`、`cld_thick`、`cld_march_steps`、`cld_absorb_coeff`、风速和噪声尺度，整理碎云、厚云、阴天三档参数。
- 第六阶段和其它云案例对照。把它与有 noise texture 的云、单朵英雄云、生产级 sky LUT 云分开比较，明确本例优势是无纹理厚云层骨架，短板是缺少太阳方向 shadow ray 和高阶散射。
- 第七阶段做性能练习。把步数从 16、32、50、80 逐档调整，观察遮挡厚度、噪声、banding 和帧率变化，为前端预览准备质量档位建议。

### 二次复查记录

### 学习定位

这个 shader 应该放在“textureless 厚云层 / Overcast 体积积分”这一类。它比最小体积云案例更偏工程化：没有外部噪声纹理，直接在 shader 内构造 3D simplex/fbm；云也不是几朵漂浮物，而是一整片厚云覆盖天空。

### 源码确认

源码定义了 `volume_sampler_t`，里面保存 `origin`、当前位置、height、吸收系数、transmittance `T`、累积颜色 `C` 和 alpha。`integrate_volume` 使用 `exp(-coeff_absorb * density * dt)` 更新 Beer-Lambert 透过率，再把 `illuminate_volume` 的结果按密度和步长累积到颜色里。

云参数集中在 `cld_march_steps = 50`、`cld_coverage = .3125`、`cld_thick = 90.`、`cld_wind_dir` 和 `cld_sun_dir`。`density_func` 把世界坐标缩小后加风向漂移，用 `fbm_clouds` 生成密度，再用 coverage 的 smoothstep 把云从噪声里筛出来。`render_clouds` 从相机上方偏移的起点开始，按云厚度分 50 步积分，最后用视线朝上程度做 horizon cutoff。

### 和相邻案例的区别

它和 `Sky001` 的区别在于：`Sky001` 是固定 slab 加纹理噪声的最小管线，这里是 textureless 噪声、Beer-Lambert 采样器结构和 overcast 大面积云层。它也不像复杂 PBR 体积云那样沿太阳方向采 shadow ray，光照主要由高度函数 `exp(cloud.height)` 提供，是厚云视觉的简化模型。

### 学习建议

读它时先看 `volume_sampler_t` 和 `integrate_volume`，把体积积分的数据结构理解清楚，再读 `density_func` 和 coverage。改效果时优先调 `cld_coverage`、`cld_thick`、`cld_march_steps` 和 `cld_absorb_coeff`，这四个参数分别控制阴天程度、云层厚度、质量成本和吸收强度。

### 质量审计记录

审计结论：这是 textureless overcast 体积云的工程化样本，应放在 natural.clouds-fog-volume / overcast cloud slab integration 节点。它不是单朵云造型，而是用内置 simplex/fbm 密度和 Beer-Lambert 采样器渲染大面积阴天云层。

教学拆解应先讲数据结构：`volume_sampler_t` 保存起点、当前位置、高度、吸收、透过率 `T`、累积颜色和 alpha；`integrate_volume()` 用 `exp(-absorb*density*dt)` 更新透过率并累积光照。再讲密度：`density_func()` 把世界坐标缩放、随风偏移，用 fbm 得到云密度，并用 `cld_coverage` 把噪声筛成厚云。`render_clouds()` 按 `cld_thick/cld_march_steps` 走 50 步，最后与解析天空色和 horizon cutoff 混合。

质量边界：光照主要是高度函数近似，没有沿太阳方向的 shadow ray，也没有 noise atlas 加速。手册中应把它和单朵体积云、PBR 云海分开，定位为“无纹理厚云层积分骨架”。
