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

函数 f云密度(世界点):
    风移坐标 = 世界点 * 0.001 + (0, 0, -0.2 * 时间)
    [1] 多频值 = f五层绝对值Simplex叠加(风移坐标 * 2.032, 频率倍率2.6434, 振幅衰减0.5)
    返回 多频值 * f平滑步进(0.3125, 0.3475, 多频值)

函数 f积分一个云样本(状态, 密度, dt):
    [2] 本段透射率 = f指数(-状态.吸收系数 * 密度 * dt)
    状态.透射率 *= 本段透射率
    高度光照 = f指数(状态.归一化高度) / 1.95
    状态.颜色 += 状态.透射率 * 高度光照 * 密度 * dt
    状态.Alpha += (1 - 本段透射率) * (1 - 状态.Alpha)

函数 f渲染云层(观察射线):
    步长 = 90 / 50
    投影方向 = 观察射线.方向 / 观察射线.方向.y
    世界步进 = 投影方向 * 步长
    [3] 状态 = f开始体积(观察射线.起点 + 投影方向 * 100, 吸收系数1)
    最多循环 50 次:
        状态.归一化高度 = (状态.位置.y - 状态.起点.y) / 90
        密度 = f云密度(状态.位置)
        f积分一个云样本(状态, 密度, 步长)
        状态.位置 += 世界步进
        [4] 如果 状态.Alpha > 0.999: 结束循环
    地平线权重 = f平滑步进(0, 0.2, 观察射线.方向.y)
    返回 (状态.颜色, 状态.Alpha * 地平线权重)

函数 f渲染(观察射线):
    天空 = f解析天空与太阳高光(观察射线.方向)
    如果 观察射线.方向.y < 0.05: 返回 天空
    云 = f渲染云层(观察射线)
    [5] 返回 f混合(天空, 云.rgb, 云.a)

函数 f主图像(像素):
    观察射线 = f固定相机射线(起点(0,1,0), 目标(0,1.6,-1), 像素)
    线性颜色 = f渲染(观察射线)
    输出 = (f线性转sRGB(线性颜色), 1)
```

### 逻辑梳理

1. `Image` 是唯一 Pass，`shader.json` 没有输入通道；源码中的跨 C++、HLSL、GLSL 包装和多组几何工具大多不进入 Shadertoy 的实际云渲染路径。
2. 相机处于世界点 `(0,1,0)`，朝 `(0,1.6,-1)`；低于 `direction.y=0.05` 的射线只画解析天空，避免近水平射线令 `direction/direction.y` 爆增。
3. 云层不是球壳求交，而是把射线方向除以 `y`，从沿该投影前进 100 个垂直单位的位置开始，再走 90 个垂直单位。这样每轮 Y 增量固定为 `1.8`，世界空间实际段长会随视线倾斜增大。
4. 每个位置用五层绝对值 simplex fBM 生成非负噪声，并用 coverage 平滑阈值再次压低稀疏区域；Z 方向时间偏移让云层平流。
5. `volume_sampler_t` 同时保存位置、归一化高度、透射率、颜色和 alpha。循环固定预算 50 步，alpha 超过 `0.999` 时早停，没有距离、出界或帧历史条件。
6. 光照函数只返回 `exp(height)/1.95`，参数 `V`、`L` 和固定太阳方向都未被使用；云顶随高度变亮，不存在太阳方向 shadow ray。
7. 循环结束后，alpha 乘近地平线 cutoff，再用 `mix(sky, cloud.C, alpha)` 合成并做 `pow(1/2.2)`。`coverage_map`、`h` 参数、`setup_scene()` 及多组相位/求交工具在当前调用链中无效。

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
