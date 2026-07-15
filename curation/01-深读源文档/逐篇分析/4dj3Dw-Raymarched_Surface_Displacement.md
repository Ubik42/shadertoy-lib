# Raymarched Surface Displacement

```yaml
id: 4dj3Dw
name: Raymarched Surface Displacement
author: Hamneggs
source_url: https://www.shadertoy.com/view/4dj3Dw
local_folder: assets/love-top-1000/000114-4dj3Dw-Raymarched_Surface_Displacement
thumbnail: assets/love-top-1000/000114-4dj3Dw-Raymarched_Surface_Displacement/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_raymarch_texture_displacement_deep
```

## 简介

一个 raymarched 纹理位移表面示例。它把 box/sphere 等基础距离函数和 triplanar 纹理采样结合起来，用纹理红色通道给距离值增加小幅高度偏移；raymarch 命中、有限差分法线、环境遮蔽和软阴影都会受到这个扰动影响。最终简单几何呈现出粗糙、刻蚀、带细节的材质表面。

在学习地图里，它是“从光滑 SDF 到材质化 SDF”的基础案例。重点不是复杂模型，而是看懂纹理高度如何进入距离函数，并影响几何、法线和阴影。

## 视觉理解

缩略图是灰白色的 raymarched 方块和地面。几何体本身很简单：一个立方体立在大平面/大盒体上；视觉复杂度主要来自表面粗糙凹凸，像木纹、混凝土或被噪声刮过的材质。黑色背景、单一动态点光、软阴影和环境遮蔽让它看起来像一个材质实验台。

这个 shader 的重点不是普通 bump mapping，而是把纹理高度直接加进距离函数。也就是说，纹理不仅影响法线和明暗，还会影响 raymarch 的命中位置。它适合放在“raymarch 表面位移”章节，用来解释 SDF 几何怎样从光滑 primitive 变成粗糙表面。

它依赖一张外部纹理 `iChannel0`。源码描述也明确说核心是 distance functions are transformed by a texture image。这里的 displacement 幅度很小，偏演示性质，但非常适合理解“材质纹理如何进入距离场”。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进

函数 f三向采样高度(模型点, 近似法线):
    x投影 = f采样纹理(iChannel0, 模型点.yz)
    y投影 = f采样纹理(iChannel0, 模型点.xz)
    z投影 = f采样纹理(iChannel0, 模型点.xy)
    [1] 返回 x投影 * f绝对值(近似法线.x) + y投影 * f绝对值(近似法线.y) + z投影 * f绝对值(近似法线.z)

函数 f带纹理位移盒距离(采样点, 盒中心, 盒半尺寸):
    基础距离 = f有符号盒距离(采样点 - 盒中心, 盒半尺寸)
    位移 = 0
    如果 f长度(采样点 - 盒中心) < f长度(盒半尺寸):
        近似法线 = f归一化(采样点 - 盒中心)
        [2] 位移 = f三向采样高度(采样点 * 0.4, 近似法线).r * 0.03
    返回 基础距离 + 位移

函数 f查询场景距离(采样点):
    中心盒 = f带纹理位移盒距离(采样点, (0,0,0), (1,1,1))
    地面盒 = f带纹理位移盒距离(采样点, (0,-5,0), (4,4,4))
    [3] 返回 f最小值(中心盒, 地面盒)

函数 f追踪主射线(射线起点, 射线方向):
    当前位置 = 射线起点
    最多循环 100 次:
        距离 = f查询场景距离(当前位置)
        如果 距离 < 0.0001 或 f长度(当前位置 - 射线起点) > 9.9999: 结束循环
        [4] 当前位置 += 射线方向 * 距离
    返回 当前位置

函数 f计算命中光照(命中点, 相机点, 灯光):
    中心距离 = f查询场景距离(命中点)
    法线 = f由中心与正x正y正z四次距离查询作前向差分(命中点, 中心距离)
    遮蔽 = f沿法线累计8次距离查询(命中点, 法线)
    [5] 阴影 = f最多64步灯向软阴影(命中点, 灯光)
    返回 f组合Phong高光漫反射环境项衰减遮蔽和阴影(法线, 遮蔽, 阴影)

函数 f渲染像素(像素坐标):
    射线起点, 射线方向 = f极坐标相机(像素坐标, 鼠标横坐标)
    灯光 = f生成绕场景旋转的点光(时间)
    命中点 = f追踪主射线(射线起点, 射线方向)
    如果 f长度(命中点 - 射线起点) > 9.9999: 颜色 = 黑色
    否则: 颜色 = f计算命中光照(命中点, 射线起点, 灯光)
    [6] 输出 颜色
```

### 逻辑梳理

1. 这是单 Image pass，唯一资源是 `iChannel0` 的重复 mipmap 二维纹理；场景实际只使用中心盒和位于 `(0,-5,0)`、半尺寸 4 的大盒，球距离函数及球常量没有进入 `getDist`。
2. 每个盒先求标准有符号距离，只在采样点落入盒中心的外接球内时，才以“中心指向采样点”的径向向量近似法线并执行三向纹理读取。
3. 三个投影颜色按 `abs(normal)` 直接相加，红通道乘 0.03 后加到基础距离。因为高度非负，零等值面向基础盒内部退缩；这与只改着色法线的 bump mapping 不同。
4. 主射线最多推进 100 次，以 `d<0.0001` 或离相机超过约 10 停止。纹理扰动使距离不再保守，代码没有缩短步长；一旦越过表面得到负距离也会直接终止。
5. 命中后用 1 次中心和 3 次正轴偏移的前向差分求法线，8 次法线方向查询估计 AO，最多 64 次灯向查询估计软阴影；这些查询都重新执行带位移的场景距离。
6. 最终是固定白材质的 Phong 式漫反射、高光和环境项，乘点光衰减、阴影与 AO。`Material.gloss` 没有参与计算，高光指数写死为 72。

### 关键算法

**1. 未归一化三向投影。** 本例借用 [无UV表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md) 的三平面取样，但 `tex3D` 没有把 `abs(normal)` 除以分量和。轴向法线权重和为 1，斜向法线可大于 1，因此同一纹理在角部产生更强位移。一次调用固定读取 `YZ/XZ/XY` 三次；本例也没有使用公共逻辑中的 12 采样差分凹凸，而是把结果直接写入几何距离。

**2. 径向代理法线驱动真实距离位移。** `distBox` 用 `normalize(samplePos-boxPos)` 选投影，它不是盒面法线：侧面会混入其他平面，边角权重也随中心方向变化。纹理红通道通常在 0..1，故 `baseDistance+bump=0` 对应 `baseDistance=-bump`，表面向盒内部退而不是向外凸出；轴向上限是 0.03，未归一化斜向权重的理论上限约为 `0.03√3≈0.052`。外接球条件让远离盒子的查询跳过三次纹理读取，但球内不等于靠近盒面。

**3. 两盒并集与死路径。** `getDist` 无条件比较两次 `distBox`；两者都满足外接球条件时一次场查询最多读取 6 次 `iChannel0`。`distSphere`、`SPHERE_POS/SPHERE_DIM` 当前未调用，`MAT_GLOSS` 和 `Material.gloss` 也不影响固定 72 次幂高光。把这些定义当作当前画面组成会误判真实成本和几何。

**4. 非保守距离的全步长追踪。** 主循环接入 [SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，上限 100、阈值 `1e-4`、最大深度 10，但每次仍推进完整 `dist`。正位移可让外部距离大于真实位移表面距离，存在跨过内缩表面的风险；负值又被 `dist<EPSILON` 当命中。100 步耗尽且深度未超限也会进入着色，因为函数不返回命中标记。

**5. 位移后的法线、AO 与软阴影。** `getNormal` 固定 4 次 `getDist`，所以最多 24 次纹理读取。`calcShadow` 接入 [距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)：起点沿灯向偏移 `0.0315`，最多 64 步，遇 `d<1e-4` 返回全遮挡，超过灯距或深度 10 返回累计 `min(k*d/t)`；它也按完整非保守距离推进。AO 固定 8 次查询，但源码累加式为 `2^-i*(i/8)-d`，并非标准的 `2^-i*(hr-d)`，返回值也未钳制。

**6. 命中判定与固定材质输出。** `shade` 只检查最终点离相机是否超过 `MAX_DEPTH-EPSILON`，无法区分真实命中与 100 步耗尽。命中颜色把固定白灯和白材质乘到 `(specular+diffuse)*shadow*attenuation + ambient*occlusion`，最后直接输出，没有 gamma 或 tonemap。动态性只来自鼠标相机方位与绕行点光，纹理和几何本身静止。

### 难点效果怎样形成

光滑盒体提供稳定的大轮廓，三向纹理让无 UV 的各个朝向都能取得高度；红通道进入 `getDist` 后，主命中、差分法线、AO 和阴影共同看到同一组内缩刻蚀。径向代理法线与未归一化权重又让角部位移更混杂、更强，形成粗糙材料感。大盒顶部充当地面，旋转点光、软阴影和 AO 把小幅 0.03 位移放大为可见明暗层次。

把 `BUMP_FACTOR` 设为 0 后，中心盒和地面恢复光滑，位移法线与细碎遮蔽同时消失；只在 `getNormal` 中采纹理而不修改 `getDist`，表面明暗仍粗糙但轮廓、主命中和阴影保持光滑；把径向代理法线替换为解析盒面法线后，侧面投影更稳定、角部混色明显减少；将主步长替换为 `0.5*d` 会降低漏过内缩表面的风险，但需要更多步骤。

## 其他信息

### 可复用技巧

- Triplanar 纹理采样适合无 UV 的 raymarch/SDF 表面。
- 小幅纹理位移可以直接加入距离函数，让粗糙度影响几何轮廓。
- 有限差分法线会自然包含距离函数里的纹理扰动。
- 位移进入 SDF 后，阴影和 AO 也会响应表面细节，比纯 normal map 更整体。
- 位移幅度要小于主要几何尺度，否则 sphere tracing 的安全步长会被破坏。

### 局限

- 距离函数被纹理扰动后不再严格保守，位移过大可能导致穿透和漏采样。
- box 法线只是从中心指向采样点的粗略方向，不是真正面法线。
- 视觉强依赖外部纹理，本地渲染必须正确绑定 `iChannel0`。
- 源码未看到明确许可声明，复用前需要单独审查授权。

### 原有教学记录

相机使用 TEKF 风格的 `camPolar`，鼠标控制绕场景旋转。场景距离函数 `getDist` 只组合两个 box：一个中心方块和一个下方大盒体/地面。

真正的关键在 `tex3D`：

```glsl
return texture(sampler, pos.yz) * abs(normal.x)
     + texture(sampler, pos.xz) * abs(normal.y)
     + texture(sampler, pos.xy) * abs(normal.z);
```

这是一个 triplanar 采样思路：没有传统 UV 时，根据法线朝向在 yz、xz、xy 三个投影平面之间混合纹理。法线越接近 x 轴，就越多使用 yz 平面；越接近 y 轴，就越多使用 xz 平面。这能让盒子、球体、SDF 表面都采到相对连续的纹理。

`distSphere` 和 `distBox` 都会在接近表面时计算 bump：

```glsl
bump = tex3D(samplePos*TEX_SCALE_FACTOR, normal, iChannel0).r * BUMP_FACTOR;
return baseDistance + bump;
```

这一步把纹理红色通道当作高度，直接加到距离值上。对于 raymarch 来说，距离变大意味着射线会在稍远处命中，表面就像沿法线凸出来。`BUMP_FACTOR` 只有 `.03`，幅度不大，避免破坏 sphere tracing 的稳定性。

需要注意，box 的 `normal = normalize(samplePos-boxPos)` 只是近似，不是真正盒面法线。作者描述里也写了 sort of surface normal。这个近似让代码简单，但在立方体边角、侧面和凹凸方向上都不够准确。

raymarch 本身是标准 sphere tracing：

```glsl
dist = getDist(pos);
if(dist < EPSILON || length(pos-eye) > MAX_DEPTH-EPSILON) return;
pos += dir * dist;
```

因为距离函数已经被纹理扰动，它不再是严格 SDF，所以步进仍然可能漏过细节；这个 shader 通过小 displacement 和较多步数降低风险。

法线 `getNormal` 对被扰动后的 `getDist` 做有限差分，因此最终光照会同时反映大几何和纹理 displacement。`calcOcclusion` 使用沿法线多次采样距离的环境遮蔽近似；`calcShadow` 是 IQ 风格软阴影；`calcLighting` 则是 Phong 式 diffuse/specular/ambient 组合。

#### 教学拆解

建议按六步读：

1. 先读 `tex3D`。这是无 UV SDF 表面贴纹理的入口。
2. 再读 `distBox` 里的 `bump`。确认纹理不是只改颜色，而是加进距离值。
3. 再读 `marchThroughField`。理解 displaced distance 对 sphere tracing 步长的影响。
4. 再读 `getNormal`。有限差分会自动把 displacement 反映到光照法线里。
5. 再读 `calcOcclusion` 和 `calcShadow`。粗糙表面需要遮蔽和软阴影才有体积感。
6. 最后读 `camPolar` 和主函数。场景很简单，复杂度主要来自表面层。

练习时可以把 `BUMP_FACTOR` 改为 0，对比光滑方块；再逐步增大到 `.06`，观察 raymarch 是否开始出现破面或漏光；最后替换 `tex3D` 的纹理采样通道，理解不同高度图对几何的影响。

#### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 纹理、Cubemap、视频与外部媒体。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照、相机射线与解析几何求交。难度 3，定位：教程样本。

学习说明：

一个 raymarched 纹理位移表面示例。它把 box/sphere 等基础距离函数和 triplanar 纹理采样结合起来，用纹理红色通道给距离值增加小幅高度偏移；raymarch 命中、有限差分法线、环境遮蔽和软阴影都会受到这个扰动影响。最终简单几何呈现出粗糙、刻蚀、带细节的材质表面。

在学习地图里，它是“从光滑 SDF 到材质化 SDF”的基础案例。重点不是复杂模型，而是看懂纹理高度如何进入距离函数，并影响几何、法线和阴影。

学习要点：
- Triplanar 纹理采样适合无 UV 的 raymarch/SDF 表面。
- 小幅纹理位移可以直接加入距离函数，而不是只改法线或颜色；命中位置、轮廓和遮蔽都会改变。
- 有限差分法线会自然包含距离函数里的纹理扰动。
- 位移进入 SDF 后，阴影和 AO 也会响应表面细节，比纯 normal map 更整体。
- box 示例里的法线是近似方向，适合教学但不等于严格盒面法线；位移幅度越大，越需要关注 sphere tracing 的保守性。

练习方向：
- 第一阶段建立光滑基线。把 `BUMP_FACTOR` 设为 0，渲染光滑 box、sphere 或 ground，并保存命中轮廓、法线、AO 和软阴影调试图；然后恢复到 `.03`，用同样视角对比命中位置、轮廓和遮蔽如何变化。
- 第二阶段手写 `tex3D` triplanar 采样。分别采样 `yz`、`xz`、`xy` 三个投影面，用 `abs(normal)` 作为混合权重，单独显示三平面采样、权重和最终混合。把相机转到盒子边缘，观察接缝、拉伸和近似法线造成的投影错误。
- 第三阶段把纹理红通道写进距离函数。分别在 `distBox` 和 `distSphere` 中加入 `.01`、`.03`、`.06`、`.1` 的高度位移，记录何时出现破面、漏光、步进振荡或过度粗糙。这个表格能说明位移进入 SDF 后，安全步长不再天然保守。
- 第四阶段做 normal map 对照。一版只用纹理扰动 shading normal，不改变距离；另一版把纹理写进 distance，重新求交和法线。重点比较 silhouette、接触阴影、AO 和 soft shadow 是否跟着改变，理解“材质贴图”和“几何距离输入”的差别。
- 第五阶段重新计算被扰动距离场的有限差分 normal。把原始几何法线、近似 box 法线、位移后差分法线和最终 shading normal 并排输出，标出侧面、角点和接缝位置的误差来源。
- 最后记录工程边界：纹理位移很适合让简单 SDF 物体材质化，但需要控制位移幅度、法线质量、march 裕度、纹理过滤和资源授权。它不是普通 bump mapping，也不是无限制的真实 mesh displacement。

- 增加 triplanar texture inspector。显示 yz/xz/xy 三平面采样、`abs(normal)` 权重、混合结果、接缝、拉伸和盒面近似法线误差。
- 做距离位移拆层。比较 `BUMP_FACTOR=0` 光滑距离、纹理红通道高度、`.01/.03/.06/.1` 位移、命中轮廓、步进振荡和漏采样。
- 建 normal map vs distance displacement 对照。分别显示只扰动 shading normal、不改 distance、把纹理写进 distance 三版的 silhouette、AO、soft shadow 和接触阴影差异。
- 做有限差分法线调试。输出原始几何法线、近似 box 法线、位移后 `getDist` 差分法线、最终光照和错误区域。
- 前端展示建议：提供 triplanar projection viewer、distance-displacement strength sweep、normal-map-vs-geometry compare、march-stability table、external-texture dependency badge 和“纹理高度进入距离函数非普通 bump mapping”提示。

### 二次复查记录

这条应放在“纹理进入距离函数”的材质化章节。普通 bump/normal map 只影响光照法线，而这里 `distBox()` 和 `distSphere()` 把 `tex3D(...).r * BUMP_FACTOR` 直接加到基础距离上；raymarch 命中位置、有限差分 normal、AO 和 shadow 都会受到这张高度纹理影响。这是它和普通贴图材质的关键区别。

`tex3D` 是无 UV SDF 表面的实用入口。它按法线绝对值在 yz、xz、xy 三个投影面之间混合纹理，也就是 triplanar sampling。教学时可以先让 `BUMP_FACTOR=0` 看光滑盒体，再恢复到 `.03` 看表面变粗糙；随后增大位移幅度，观察 sphere tracing 开始不稳定。这能很好说明“距离位移越强，安全步长越难保证”。

这个案例也暴露了近似法线的风险。box 的采样法线使用 `normalize(samplePos-boxPos)`，更像从盒中心指向采样点的方向，不是真正立方体面法线，因此边角和侧面投影会有误差。教学结论应是：把纹理高度写进 SDF 很有表现力，但要同时管理位移幅度、法线质量、步进裕度和纹理授权。

### 质量审计记录

- 分类确认：当前 `systems.texture-media` 合理，教学书里应细分为“纹理高度进入距离函数 / raymarched surface displacement”。它不是普通 bump mapping。
- 技术可信度：现有分析准确抓住 `tex3D` triplanar 采样、`BUMP_FACTOR` 加入距离、有限差分法线、AO/shadow 响应位移以及 box 法线近似问题。需要持续提醒位移后距离不再严格保守。
- 学习价值：适合作为 SDF 材质化的基础案例。读者能清楚看到纹理从“颜色输入”升级为“几何距离输入”后，对命中位置、轮廓、阴影和法线都会产生影响。
- 对照关系：可和普通 normal map、procedural noise bump、真实 mesh displacement 对照。它补充的是在 raymarch 体系内用外部纹理塑造表面细节的做法。
