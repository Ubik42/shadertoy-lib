# Horizon Clouds

```yaml
id: XtBXDw
name: Horizon Clouds
author: valentingalea
source_url: https://www.shadertoy.com/view/XtBXDw
local_folder: assets/love-top-1000/000156-XtBXDw-Horizon_Clouds
render_sample: artifacts/render-samples/XtBXDw-Horizon_Clouds.png
deep_status: reviewed_visual_and_code
```

## 简介

一个地平线体积云 raymarch shader。它把云层放在大气球面附近，用 fbm 噪声和 coverage 得到密度，沿视线固定步长累积 Beer-Lambert 透射、alpha 和假光照，再与蓝天太阳背景混合。

## 视觉理解

截图是地平线附近的体积云：蓝天、远处和头顶云团、明亮太阳透光，以及下方棋盘地面。云层比较蓬松，整体是 volumetric raymarching 学习示例。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::固定步长前到后体积Alpha合成
引用 公共逻辑::多频信号叠加

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标位置：二维位置，像素空间；控制相机绕 X/Y 轴观察
    噪声纹理 iChannel0：二维采样器，repeat + mipmap + 非 sRGB；当前路径固定读取 LOD 0

输出
    最终颜色：RGBA，sRGB 风格直接合成，Alpha 固定为 1

核心数据
    观察射线：记录<起点=三维位置, 方向=单位方向>，世界空间
    云壳起点：三维位置，世界空间；半径 500 内球的射线出口
    垂直步长：标量，固定为 0.6；用于消光但不等于斜射线的真实段长
    体积状态：记录<透射率, 累计灰度颜色, Alpha>，当前像素循环内读写
    云密度：标量，范围=0..1；由四层纹理噪声和 coverage 门生成

函数 f查询云壳密度(
    世界点: 三维位置<世界空间>,
    时间: 标量<秒>,
    噪声纹理: 二维采样器<repeat, LOD 0>
) -> 云密度<0..1>
    噪声坐标 = 世界点 * 0.0212242 + (0,0,-0.2*时间)
    [1] 多频值 = f叠加四层查表值噪声(噪声坐标, 频率倍率=2.76434, 权重约逐层减半)
    coverage门 = smoothstep(0.5, 0.55, 多频值)
    返回 clamp(多频值 * coverage门, 0, 1)

函数 f从内球出口累计云壳(
    观察射线: 世界空间射线,
    时间: 标量<秒>,
    噪声纹理: 二维采样器
) -> 云结果<灰度累计颜色, Alpha>
    [2] 云壳起点 = f求射线离开内大气球的位置(观察射线, 球心=(0,-450,0), 半径=500)
    垂直步长 = 15 / 25
    世界步进 = 观察射线.方向 / 观察射线.方向.y * 垂直步长
    体积状态 = (透射率=1, 累计颜色=0, Alpha=0)；采样位置 = 云壳起点
    最多循环 25 次:
        层高 = 轮次 / 25
        云密度 = f查询云壳密度(采样位置, 时间, 噪声纹理)
        [3] 本段透射率 = exp(-1.030725 * 云密度 * 垂直步长)
        体积状态.透射率 *= 本段透射率
        如果 体积状态.透射率 < 0.01: 立即结束循环
        [4] 假光照 = exp(层高) / 1.75
        体积状态.累计颜色 += 体积状态.透射率 * 假光照 * 云密度 * 垂直步长
        体积状态.Alpha += (1-本段透射率) * (1-体积状态.Alpha)
        采样位置 += 世界步进
        如果 length(采样位置) > 1000: 结束循环
    返回 (体积状态.累计颜色, 体积状态.Alpha)

顶层流程
    观察射线 = f建立鼠标控制的固定相机射线(当前像素, 屏幕尺寸, 鼠标位置)
    地面命中, 地面交点 = f求射线与零高度地面的交点(观察射线)
    如果 地面命中:
        显示颜色 = f生成棋盘格地面颜色(地面交点)
    否则:
        天空颜色 = f生成解析天空和太阳高光(观察射线.方向, 时间)
        云结果 = f从内球出口累计云壳(观察射线, 时间, 噪声纹理 iChannel0)
        [5] 显示颜色 = mix(天空颜色, 云结果.累计颜色/(0.000001+云结果.Alpha), 云结果.Alpha)
    最终颜色 = (显示颜色, 1)
```

### 逻辑梳理

一句话心智模型：先把非地面视线送到内大气球出口，再沿固定垂直厚度采样云密度和透射，最后把归一化云色覆盖到解析天空上。

1. **确定 Pass 输入和地面分支。** 唯一 `Image` Pass 拿到像素、时间、鼠标与 `iChannel0` 噪声纹理；纹理采用 repeat、mipmap、非 sRGB 配置，当前 value-noise 路径固定读 LOD 0。固定相机位于 `(0,1,0)`，鼠标旋转观察射线；向下命中 `y=0` 的射线直接产出棋盘地面，其余射线交给天空和云壳流程。
2. **从内球出口开始云采样。** 非地面射线已有世界空间起点和方向，而相机位于球心 `(0,-450,0)`、半径 500 的内球内部。`intersect_sphere()` 因近根为负而选择远根，产出射线离开内球的位置作为云壳起点；半径 550 的 `atmosphere_2` 未进入调用链，所以这里没有解析外球出口。
3. **把斜射线改写成垂直层步进。** 从云壳起点出发，`direction/direction.y*0.6` 让每轮世界 Y 恰好增加 `0.6`，25 步覆盖 15 个垂直单位。产出的采样列供密度积分使用；越接近地平线，真实世界段长越大，但消光仍用固定 `dt=0.6`，因此不是按真实路径长度积分。
4. **由纹理场生成稀疏云块。** 每个采样位置经过四层 value-noise fBM，再乘 coverage 平滑门得到 `0..1` 密度。该密度同时交给透射和颜色累计，低值区被压成云隙；满 25 步时执行 100 次纹理读取，云块细节成本集中在此。
5. **递推透射并用层高假光着色。** 已有密度和固定垂直步长后，源码先用指数式更新透射率；若新透射率低于 `0.01`，会在写入本轮 Alpha 与颜色前立即退出。否则按 `exp(height)/1.75` 累加灰度云色和 Alpha，产出当前体积状态；这会让云顶变亮，但不是太阳方向照明。
6. **按当前编译路径结束积分。** 云状态在透射率过低、采样位置距世界原点超过 1000，或 25 步用尽时停止。`FAKE_LIGHT` 已启用，八步太阳透射的 `SIMULATE_LIGHT` 分支调用次数为零；太阳方向只继续用于背景高光，因此性能与画面都应按假光路径理解。
7. **合成天空并保留死代码边界。** 累计云色除以 Alpha 后再以 Alpha 混入天空，代数上近似 `sky*(1-alpha)+C`，最终输出 Alpha 1。这里没有 tone mapping、gamma 或反馈；`density()` 的参数 `t`、Worley/Perlin 路径和外球对象均不影响当前像素。

### 关键算法

**1. 四层 value-noise fBM 与 coverage 形成云块。** `fbm()` 的四个权重约逐层减半，频率每层乘 `2.76434`，符合[多频信号叠加](../公共逻辑/多频信号叠加.md)。满 25 步时每像素读取纹理 100 次。`smoothstep(0.5,0.55,dens)` 再乘原值，把低噪声区域压成空洞；删除 coverage 后内球外侧会变成连续雾层而非离散云团。

**2. 解析内球只给出云壳的起始界面。** `intersect_sphere()` 输入世界射线，输出半径 500 球的远根命中点；固定 `THICKNESS=15` 再定义外向积分厚度，半径 550 的 `atmosphere_2` 只保留在注释中。相机若移到内球外，函数会选择近根并改变语义；若射线未命中，`hit.origin` 保持零，但当前非地面射线从球内出发必有出口。

**3. 透射率递推使用垂直步长而非真实射线段长。** `T_i=exp(-1.030725*density*0.6)`，`T*=T_i`，alpha 用 `(1-T_i)*(1-alpha)` 累积；这对应[固定步长前到后体积 Alpha 合成](../公共逻辑/固定步长前到后体积Alpha合成.md)的指数消光与剩余透明度骨架。颜色使用更新后的 `T`，且低仰角实际采样点相距更远却不增加消光，因此不是严格世界长度积分。

**4. 层高指数是假光照的全部来源。** 当前颜色贡献为 `T*exp(i/25)/1.75*density*0.6`，输入太阳方向并未参与。被关闭的 `light()` 才会沿 `SUN_DIR` 固定采 8 点；切换宏会把每个主样本从 4 次噪声读取增加到额外最多 32 次，但当前成本不包含它。

**5. Alpha 归一化把累计颜色转回云表面色再混合。** `mix(sky,C/(epsilon+A),A)` 在 `A` 非零时近似 `sky*(1-A)+C`，避免把已累计的 `C` 再乘一次 alpha。注意源码先更新 `T`，若新 `T<0.01` 就在更新 alpha 和 C 前 break，最后一个高密度段的透射损失不会同步写入返回 alpha。删除 `C/A` 的除法会再次用 alpha 缩暗云色。

### 难点效果怎样形成

- **地平线弯曲的云层起点**来自大球远根，而不是水平平面。改为固定 Y 平面后仍能渲染云，但远处入口不再随行星式曲率变化。
- **云块空洞**来自四层 fBM 后的窄 coverage 门。调高 `COVERAGE` 等价于降低阈值 `1-COVERAGE`，会增加覆盖；移除高频层则大块仍在，边缘细节减少。
- **云顶变亮**完全来自 `exp(h)/1.75`。改成常量后密度与遮挡保持，15 单位壳层的垂直明暗梯度会消失。
- **低成本来自 25 主步和关闭灯向采样**。启用 `SIMULATE_LIGHT` 后局部透光更有方向性，但每个主样本多 8 次密度查询；当前教学画面用假光换取稳定预算。

## 其他信息

### 可复用技巧

- 用大球面限定云层入口，适合地平线视角的低空/远景云。
- coverage 可通过 smoothstep 截断噪声，快速控制云量。
- 固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。
- 假光照按层内高度增强，成本远低于每步二级 shadow march。

### 局限

- 当前只启用 fake light，真实太阳穿透被编译开关关闭。
- 只有 25 个主步，云层细节依赖噪声和后续混合掩盖。
- 多平台宏让源码较长，核心云算法反而埋得较深。

### 当前代码阅读

单 Image pass，但源码写成 GLSL/HLSL/C++ 多平台宏风格。开头参数控制云层：`COVERAGE=.50`、`THICKNESS=15`、`ABSORPTION=1.030725`、`WIND=vec3(0,0,-u_time*.2)`、`STEPS=25`。噪声可在 value/Worley/Perlin 间切换，当前启用 value/fbm 组合。

场景用解析几何确定 ray 区间。相机在 `(0,1,0)` 看向 `(0,1.6,-1)`，地面是 y=0 平面，云层被看作一个大气球壳：`sphere_t atmosphere = (0,-450,0), radius=500`。`render_clouds` 先与 atmosphere sphere 求交，取命中点作为云层起点，再按 `THICKNESS/STEPS` 进行固定步长 march。

`density(pos, offset, t)` 将位置缩放到噪声域 `pos*.0212242 + WIND`，用 `get_noise` 的 fbm 输出作为密度。coverage 通过 `smoothstep(cov,cov+.05,dens)` 截断低密度区域。每步用 Beer-Lambert `T_i=exp(-ABSORPTION*dens*march_step)` 更新透射率 T，并按密度累积颜色和 alpha。

光照有两种模式：`SIMULATE_LIGHT` 会沿 `SUN_DIR` 再 march 8 步估算透光；当前启用 `FAKE_LIGHT`，直接用 `(exp(h)/1.75)` 根据层内高度增加亮度。天空颜色由 `render_sky_color` 混合蓝天和太阳高光。若 ray 命中地面则显示 checkerboard，否则混合 sky 与 `cld.rgb/cld.a`。

### 教学拆解建议

- 标签建议：horizon clouds、volume raymarch、atmosphere sphere、coverage、Beer-Lambert、fake light。
- 手册中建议把 `sphere entry -> density -> T_i -> color/alpha` 画成体积云流程。
- 可与基础 `Volume raycasting` 对比：本条多了云层边界和天空/地面混合。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 云、雾、烟与体积积分。辅助关联：Hash、随机、噪声与 fBM、法线、阴影、AO 与基础光照。难度 3，定位：教程样本。

学习说明：

一个地平线体积云 raymarch shader。它把云层放在大气球面附近，用 fbm 噪声和 coverage 得到密度，沿视线固定步长累积 Beer-Lambert 透射、alpha 和假光照，再与蓝天太阳背景混合。

学习要点：
- 用大球面限定云层入口，适合地平线视角的低空/远景云。
- coverage 可通过 smoothstep 截断噪声，快速控制云量。
- 固定步长体积 march 中同时累积 T、颜色和 alpha，是云渲染基础模板。
- 假光照按层内高度增强，成本远低于每步二级 shadow march。

练习方向：
- 第一阶段实现 `intersect_sphere()`。让 ray 与大气球或云层球壳相交，只从入口点到指定厚度范围内积分；把入口、出口、未命中和地平线附近的路径长度用颜色显示，理解为什么这种云适合低角度远景。
- 第二阶段单独显示 `density()`。把 value/fBM 噪声、`WIND` 时间偏移、世界坐标缩放和 `COVERAGE` smoothstep 截断分别输出，观察 coverage 如何快速控制云量和空洞边缘。
- 第三阶段实现固定步长体积 march。用 25 步或可调步数计算 `T_i = exp(-ABSORPTION * dens * step)`，同时累积 transmittance、color 和 alpha；输出每像素最终透射率、累计 alpha 和有效密度，建立 Beer-Lambert 基础链路。
- 第四阶段比较光照近似。启用 `FAKE_LIGHT` 的层内高度指数亮度，再尝试 `SIMULATE_LIGHT` 太阳方向二级 march，记录成本、亮边、体积厚度和阴影可信度差异。这里要明确默认版本是低成本教学设置。
- 第五阶段做完整场景合成。把云色与 `render_sky_color()`、太阳高光、远处雾化和地面 checker 混合，观察天空背景和地面参照如何帮助地平线云读出尺度。
- 最后把它与基础 Volume raycasting 和完整天气云对照：本例多了大气球入口、coverage 密度和场景合成，但步数少、fake light 强，不是物理多重散射云系统。
- 增加大气球入口调试器。显示 atmosphere sphere、ray 入口/出口、云层厚度、地平线路径长度、地面命中和未命中状态，解释为什么它适合低角度云。
- 做密度来源分层。world position scale、WIND 偏移、value/fBM 噪声、COVERAGE smoothstep、最终 density 和有效云 mask 逐项输出。
- 建 Beer-Lambert 累积图。每步 dens、`T_i`、累计 transmittance、alpha、颜色贡献和最终云色曲线同屏显示。
- 做 fake light / simulated light 对照。层内高度假光、太阳方向 8 步二级采样、关闭光照三版比较亮边、阴影感、成本和噪声。
- 前端展示建议：提供 sphere-entry viewer、density/coverage layer tabs、Beer-Lambert march graph、fake-vs-simulated light switch、sky/ground composition peel 和“低成本地平线云非多重散射天气系统”提示。

### 二次复查记录

这条应放进“地平线体积云：大气球交、coverage 密度与 Beer-Lambert 累积”章节。它不是全空间无界云，而是先把云层绑定到一个大气球壳附近：`intersect_sphere` 求 ray 与 `atmosphere` 的入口，`render_clouds` 从命中点开始按 `THICKNESS/STEPS` 做固定步长 march。

`density` 把世界位置缩放到噪声域，叠加 `WIND` 后调用 `get_noise`，再用 `smoothstep(cov,cov+.05,dens)` 按 `COVERAGE` 截断低密度区域。每步用 `T_i=exp(-ABSORPTION*dens*march_step)` 更新透射率，累积云色和 alpha；这条链路是体积云基础模板。

当前启用的是 `FAKE_LIGHT`，按层内高度指数增强亮度；`SIMULATE_LIGHT` 的二级光线采样被关闭。手册中应明确它是地平线视角的低成本云教程，优点是结构清楚、步数少，缺点是光照不是物理透射。

### 质量审计记录

审计结论：这是一个地平线体积云教程案例，源码没有明确统一许可证。它的核心是大气球入口、coverage 噪声密度、Beer-Lambert 透射和天空/地面合成。

教学拆解应按 `sphere entry -> fixed step -> density -> T_i -> color/alpha` 组织：`intersect_sphere` 给云层起点，`density` 用噪声和 `COVERAGE` 截断低密度，主 march 用 `exp(-ABSORPTION*dens*step)` 更新透射率。当前启用 `FAKE_LIGHT`，按层内高度增强亮度，二级 light march 被关闭。

质量边界：25 主步和 fake light 是低成本教学设置，不是物理云散射。手册中应与基础 Volume raycasting 对比，说明它额外加入了云层边界和场景合成。
