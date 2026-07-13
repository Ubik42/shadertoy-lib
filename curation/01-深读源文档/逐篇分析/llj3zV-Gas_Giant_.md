# Gas Giant!

```yaml
id: llj3zV
name: "Gas Giant!"
author: HamzaHutchinson
source_url: https://www.shadertoy.com/view/llj3zV
local_folder: assets/love-top-1000/000170-llj3zV-Gas_Giant_
render_sample: artifacts/render-samples/llj3zV-Gas_Giant_.png
deep_status: reviewed_visual_and_code
```

## 简介

一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。

## 视觉理解

截图是星空中的暗色气态巨行星，边缘有一圈背光辉光，行星表面有横向条带和涡旋纹理。整体是低照度太空镜头，星点和 lens flare 负责补光。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，输入一张纹理作为条带色源。相机由 `doCamera` 构造 look-at 矩阵，默认绕单位球缓慢旋转，也可由鼠标控制。`doCastSphere` 做解析 ray-sphere 求交，命中单位球后用法线位置生成球面 UV：`atan(pos.x,pos.z)` 和 `asin(pos.y)`。

行星材质在 `doMaterial` 中完成。`map` 把球面 UV 拉成横向条带，`field` 用 3D noise 的有限差分生成类似流场的二维位移，`distort` 多次沿流场迭代扰动坐标，再采样纹理颜色并乘以 fbm，得到流动的大气带。`doLighting` 使用星光方向做 diffuse，并在背光边缘叠加类似 forward scattering 的高光。背景用方向向量投影到近似 cubemap 平面，再多轮旋转/噪声生成星点；主星和 lens flare 由屏幕空间距离函数补上。

### 教学拆解建议

- 标签建议：解析球体、gas giant、球面 UV、flow field distortion、星空背景、lens flare。
- 手册中应对比 sphere analytic hit 与 SDF raymarch 的取舍。
- 可与体积云行星区分：本条主线是表面纹理扭曲和经验边缘光。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 星空、星云、行星与宇宙尺度。辅助关联：相机射线与解析几何求交、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 3，定位：核心样本。

学习说明：

一个解析球体加程序化大气条带的 gas giant shader。它不用 raymarch 场景，只用球面求交、流场扰动纹理、星空背景和 lens flare 组合出太空行星镜头。

学习要点：
- 这是解析球体 + 程序纹理扭曲的行星镜头，不是 raymarch 体积大气。
- `doCastSphere` 直接解单位球交点，命中后用 `atan/asin` 得到球面 UV，规则行星应优先考虑这种解析路线。
- `field()` 用 3D noise 有限差分生成二维流场，`distort` 迭代扭动 UV，让普通色带变成气态巨行星横向风带。
- 背光边缘、星点背景、主星和 lens flare 是经验镜头层，负责太空画面可信度而非物理散射。
- 行星色彩依赖输入纹理，学习时要区分“流场扭曲机制”和“纹理资源外观”。

练习方向：
- 写一个解析 ray-sphere hit，输出命中 `t`、命中点、法线和球面 UV 调试图。先确认球体边缘、背面剔除和相机 look-at 都正确，再进入云带材质，否则后续纹理问题很难定位。
- 用一张简单横向色带贴到球面上，专门检查 `atan/asin` 产生的经纬 UV、极点拉伸和 seam 位置。把 seam 用红线标出，有助于理解气态巨行星条带为什么适合沿经度方向横向组织。
- 实现 noise finite-difference flow field：先显示二维向量场，再让色带沿该向量迭代扭曲。逐步增加 `distort` 次数，观察普通色带如何变成风带、涡旋和不稳定的大气纹理。
- 单独开关 diffuse、背光边缘、星点背景、主星和 lens flare，每次记录画面变化。目标是把“行星材质本体”和“太空镜头可信度包装”分开，不把屏幕空间 lens flare 当作大气物理。
- 与一个 SDF sphere marching 版本对照，记录步数、边缘稳定性、法线质量和可扩展性。结论应写清楚：规则行星优先解析求交，只有需要复杂切割、云层体积或地形起伏时才考虑 marching。
- 替换输入纹理或改成纯程序色带，测试色相、对比和噪声尺度对最终行星性格的影响。练习中要把“流场扭曲机制”与“纹理资源带来的具体外观”分开记录。
- 做 UV seam 与极点测试：旋转行星让 seam 穿过可见面，放大极点附近条带，记录纹理拉伸、断裂和流场扭曲是否暴露。球面 UV 是行星 shader 的常见风险。
- 建立 flow iteration 表：0、1、3、5、8 次 distortion 对比风带弯曲、涡旋数量、纹理过度拉伸和性能。气态巨行星的性格很大程度由扭曲次数决定。
- 拆背景镜头层：星点、主星、flare、行星遮挡、边缘辉光分别单独开关，检查 flare 是否穿过行星、背光是否只出现在轮廓附近。太空镜头可信度也需要遮挡逻辑。
- 与体积大气版本对照：本篇是表面纹理和经验边缘光；如果需要厚大气、云层高度、透射和散射，应另写 shell/volume pass。分类上不要把它和真实体积行星混在一起。
- 前端学习页建议提供球面 UV、flow field、扭曲后纹理和最终镜头四种视图，让学习者先看材质，再看镜头包装。

### 学习拆解与前端展示补充

- 学习入口应是“解析球体上的流场纹理行星”。这篇不是体积云行星，而是把规则球体、球面 UV、横向色带、noise flow distortion 和镜头包装组合成气态巨行星。
- 前端应提供四视图：球面 UV、原始色带、flow field、扭曲后大气纹理，再加最终太空镜头。用户需要先看材质生成链，再看星点、边缘光和 flare 如何包装画面。
- 调试图建议包括 ray-sphere 命中 `t`、法线、经纬 UV、seam、极点拉伸、flow 向量、distort 迭代次数、diffuse、背光边缘、星点和 lens flare 遮挡。
- 可交互参数建议包括流场尺度、distort 次数、条带色源、fbm 强度、边缘辉光、主星位置、lens flare 强度、背景星点密度和相机/鼠标控制。需要提供“无镜头包装”的材质本体对照。
- 前端展示建议：详情页做“行星材质 / 太空镜头”分栏，左栏显示球面纹理管线，右栏显示 diffuse、rim glow、stars、flare 的叠加；固定标注它不是体积大气散射。

## 其他信息

### 可复用技巧

- 对规则球体优先用解析求交，性能和边缘稳定性都比 SDF marching 好。
- 用 noise 有限差分当作二维流场，可以把普通纹理扭成类似气体涡旋的条带。
- 背光边缘项 `pow(1-ndr,10)` 很适合给行星加薄大气轮廓。
- 背景星点可以从 ray direction 直接投影，避免额外 cubemap 资源。

### 局限

- 行星云带依赖输入纹理，换资源后色相和细节会显著变化。
- 球体没有真实体积大气，边缘辉光是经验项。
- lens flare 是屏幕空间装饰，遮挡关系只做了很粗略的判断。

### 二次复查记录

这条应放进“解析几何行星与程序大气纹理”章节。行星本体没有 raymarch：`doCastSphere` 做解析 ray-sphere 求交，命中单位球后用 `atan(pos.x,pos.z)` 和 `asin(pos.y)` 得到球面 UV。对规则球体，这种解析求交比 SDF marching 更快也更稳定。

大气条带来自 UV 纹理扭曲。`map(uv)` 把球面坐标拉成横向条带，`field(p)` 用噪声有限差分生成二维流场，`distort` 循环 5 次沿流场偏移，再采样 `iChannel0` 的一维色带并乘以 fBm。这样普通纹理被卷成气态巨行星的横向风带和涡旋。

光照层包含三个经验项：星光方向的 diffuse，`pow(1-ndr,10)` 一类背光边缘辉光，屏幕空间 lens flare 和星点背景。手册中应说明它是“太空镜头可信度”组合，不是真实体积大气散射。

### 质量审计记录

审计结论：这条应归入“解析球体 + 程序化大气纹理”，不是体积行星或 raymarch 场景。它用 ray-sphere 解析求交得到稳定球面，再用 2D flow field 扭曲贴图制造气态巨行星条带。

教学拆解建议先讲几何取舍。`doCastSphere` 直接解单位球交点，命中后 `atan(pos.x,pos.z)` 和 `asin(pos.y)` 生成球面 UV。对规则行星，解析求交比 SDF marching 更少步、更稳边缘，也方便做正常化法线 `normalize(pos)`。

材质层应写成“纹理被流场带动”。`field(p)` 用 3D noise 的有限差分得到二维向量，`distort` 迭代 5 次沿该向量移动坐标，再采样 `iChannel0` 的色带并乘以 fBm，形成横向云带和涡旋。背景星点、主星和 lens flare 都是屏幕/方向空间装饰，提供太空镜头感。

质量边界：源码引用多个参考 shader，但没有明确统一许可证；行星色彩依赖一张输入纹理。它适合学习解析球体、球面 UV、flow distortion 和镜头装饰组合，不应当成物理大气散射或可自由复用素材。
