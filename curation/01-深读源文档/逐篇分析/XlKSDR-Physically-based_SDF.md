# Physically-based SDF

```yaml
id: XlKSDR
name: Physically-based SDF
author: romainguy
source_url: https://www.shadertoy.com/view/XlKSDR
local_folder: assets/love-top-1000/000217-XlKSDR-Physically-based_SDF
render_sample: artifacts/render-samples/XlKSDR-Physically-based_SDF.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

## 视觉理解

截图是棋盘地面上的红褐色高光球体，地面有软阴影、反射斑和薄雾。几何很简单，但材质和光照写得像 PBR 教材：它用最少的 SDF 场景展示一整套物理着色管线。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::实时微表面直接光的DFV分项与金属度分流
引用 公共逻辑::Split-sum镜面IBL的预过滤环境与DFG查找
函数 f场景(世界点): 返回 f并集((f平面距离(世界点), 1), (f球距离(世界点 - 球心), 12))
函数 f追踪(射线起点, 射线方向):
    行进距离 = 0.02; 材质编号 = -1
    最多循环 1000 次:
        表面距离, 当前材质 = f场景(射线起点 + 行进距离 * 射线方向)
        如果 表面距离 < 0.002 或 行进距离 > 20: 结束循环
        行进距离 += 表面距离; 材质编号 = 当前材质
    如果 行进距离 > 20: 材质编号 = -1
    返回 (行进距离, 材质编号)
函数 f着色(射线起点, 射线方向):
    天空颜色 = (0.65, 0.85, 1) + 射线方向.y * 0.72
    [1] 命中 = f追踪(射线起点, 射线方向)
    如果 命中.材质编号 <= 0: 返回 (天空颜色, 命中.行进距离)
    命中点 = 射线起点 + 命中.行进距离 * 射线方向
    [2] 法线 = f六点差分法线(命中点); 阴影 = f软阴影追踪(命中点, 灯光方向, 1000, 2.5)
    基色, 粗糙度, 金属度 = f按材质取参数(命中点, 命中.材质编号)
    线性粗糙度 = 粗糙度 * 粗糙度; 漫反射色 = (1 - 金属度) * 基色
    [3] 分布项, 可见性项, 菲涅耳项 = f计算微表面直接光分项(法线, 视线, 灯光方向, 线性粗糙度)
    直接光 = (漫反射色 * f迪士尼漫反射(...) + 分布项 * 可见性项 * 菲涅耳项) * 2 * 阴影 * f点积正部(法线, 灯光方向)
    反射方向 = f归一化(f反射(射线方向, 法线))
    [4] 反射命中 = f追踪(命中点, 反射方向)
    间接漫反射 = 漫反射色 * f球谐辐照度(法线) / 圆周率
    间接镜面色 = f按反射命中或天空取纯色(反射命中, 反射方向)
    分裂和系数 = f移动端分裂和系数近似(粗糙度, f视法线夹角(法线, 视线))
    线性颜色 = 直接光 + 0.64 * (间接漫反射 + 间接镜面色 * (基础反射率 * 分裂和系数.x + 分裂和系数.y))
    返回 (线性颜色, 命中.行进距离)
函数 f主图像(像素坐标):
    射线起点, 射线方向 = f环绕相机射线(像素坐标, 时间)
    线性颜色, 距离 = f着色(射线起点, 射线方向)
    [5] 映射颜色 = f电影色调曲线(线性颜色); 雾后颜色 = f混合(映射颜色, 雾色, 1 - f指数2(-0.011 * 距离 * 距离))
    输出颜色 = (f幂(雾后颜色, 1 / 2.2), 1)
```

### 逻辑梳理

1. Image 是唯一 Pass，没有外部纹理和上一帧反馈；像素先变成保持宽高比的相机平面坐标，环绕相机再把它旋到世界空间射线。
2. 主射线在“世界空间平面 + 半径 0.4 的球”组成的 SDF 中推进，距离场同时返回地面编号 1 或球编号 12；未命中就直接使用方向渐变天空。
3. 命中后用六次距离场查询重建世界空间法线，并从命中点朝固定方向执行第二条 SDF 软阴影射线。
4. 地面和球分别取得棋盘/暗红基色与 0.1/0.2 粗糙度，再进入 GGX 分布、Smith 相关可见性、Schlick Fresnel 和 Burley 漫反射组成的直接光。
5. 理想镜面方向还会追踪一次场景：命中物体时只取其基色，未命中时取天空渐变；这条结果和球谐漫反射一起组成近似间接光。
6. Karis 的二维 DFG 解析近似把基础反射率和粗糙度接到间接镜面色，但并没有真的按粗糙度过滤反射方向。
7. 最终先过 ACES 近似曲线，再按主射线距离混入雾色，最后做 `pow(1/2.2)` 显示压缩，形成柔和高光、棋盘反射斑和远景蓝雾。

### 关键算法

**1. 两次共享同一 SDF 追踪器。** 主命中与理想反射命中都复用 [SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md) 的骨架，源码 `traceRay` 从 `t=0.02` 开始，最多查询 `scene` 1000 次，以 `hit.x<0.002` 或 `t>20` 停止。超出 20 才明确写成未命中；若第 1000 次预算耗尽但仍未超过 20，函数会保留最后一次推进前的材质编号，可能把未收敛误报为命中。`material` 又是在推进后才更新，因此命中时携带的是前一次查询的材质；本场只有相隔很远的球和平面，通常不会显露该滞后一拍问题。

**2. 几何法线和软阴影仍是距离场查询。** `normal` 对三个轴各做正负偏移，共调用 `scene` 6 次；`shadow` 最多再调用 1000 次，以 `h<0.001` 返回全遮挡、`t>=2.5` 离开，并用 `min(hit, 10h/t)` 保留半影。一个实际命中的像素最坏调用链是主追踪 1000 次、法线 6 次、阴影 1000 次、反射追踪 1000 次，共 3006 次 `scene`；任一追踪提前命中或越界都会降低实际成本。阴影循环若耗尽预算则直接返回当前 `hit`，没有独立的“预算失败”状态。

**3. 直接光确实有 D、V、F，但不是完整材质覆盖。** 对照[实时微表面直接光的 D/F/V 分项与金属度分流](../公共逻辑/实时微表面直接光的DFV分项与金属度分流.md)，源码令感知粗糙度为 \(r\)，传给微表面函数的是 \(\alpha=r^2\)。`D_GGX` 给法线分布 \(D\)，`V_SmithGGXCorrelated` 直接给已经包含分母的相关 Smith 可见性 \(V\)，`F_Schlick` 用 \(F=F_0+(1-F_0)(1-V\cdot H)^5\) 给 Fresnel，镜面项为 \(D V F\)。漫反射是 `baseColor * Fd_Burley`，最后整体乘灯强、阴影和 \(N\cdot L\)；本实现也把 \(r^2\) 而非常见的感知粗糙度 \(r\) 传入 Burley 的 `f90`。源码虽然声明 `metallic` 并按 `mix(0.04, baseColor, metallic)` 组织 \(F_0\)，但两个材质分支都没有把它改成 1，所以当前画面全部是金属度 0；同时漫反射没有乘 `(1-F)` 做严格能量分配。这里没有 BSDF 采样方向、PDF、路径 throughput 或 MIS，只是在一个确定灯光方向上直接求值 BRDF。

**4. 间接光是“球谐 + 锐利二次射线 + DFG 系数”的拼接。** 这是[Split-sum 镜面 IBL 的预过滤环境与 DFG 查找](../公共逻辑/Split-sum镜面IBL的预过滤环境与DFG查找.md)的边界变体。`Irradiance_SphericalHarmonics` 只保留常数项和法线 xyz 的一阶线性项，提供低频漫反射辐照度。镜面方向只追一条理想反射射线，命中后取棋盘或暗红纯色，未命中取天空；`PrefilteredDFG_Karis(roughness, NoV)` 返回 `(A,B)`，再计算 `indirectSpecular * (F0*A+B)`。名称中的 `Prefiltered` 只指 DFG 的拟合系数：场景颜色没有 cubemap、mip 预过滤或粗糙反射方向积分，因此粗糙度不会把二次反射本身展宽。二次射线也没有按法线另加偏移，只依赖追踪器内部固定的 `t=0.02` 起步，在更小尺度场景中存在自相交边界。

**5. 显示链的执行顺序会改变雾的物理含义。** `Tonemap_ACES` 是 Narkowicz 的有理式近似，随后才在已映射颜色与雾色间插值，最后执行 `pow(1/2.2)`。因此雾不是在线性 HDR 辐亮度里合成，`OECF_sRGBFast` 也只是幂律近似，不是分段 sRGB OETF。未命中时 `traceRay` 通常带回大于 20 的距离，所以天空同样会被强雾化；这正是画面统一偏柔和的来源之一。

### 难点效果怎样形成

球体的“PBR 感”来自四层同时成立：简单而稳定的球面法线提供连续 \(N\cdot H\)，GGX/Smith/Schlick 形成集中且有掠射变化的高光，软阴影把球压在地面上，低频球谐与二次反射又填回暗部。棋盘反射并非环境贴图或多反弹结果，而是理想反射方向第二次命中地面后直接读取棋盘基色；它清楚，但不随粗糙度模糊。

可验证地关闭 `Fr = (D*V)*F`：球和平面几何、Burley 漫反射、阴影、雾和棋盘格仍在，但紧致高光与掠射亮边消失；再关闭 `indirectSpecular`，直接高光仍保留，球上的棋盘/天空反射色才会消失。这个分层能证明画面的“亮斑”和“反射图案”来自两条不同代码路径。

## 其他信息

### 可复用技巧

- 复杂 PBR 可以先在最简单的 sphere/plane 场景里验证，不必一开始做复杂模型。
- BRDF 函数应拆成 D、V、F、diffuse、indirect、tone map，方便替换和调参。
- 对 AI 学习而言，这是“材质方程结构”比“画面图案”更重要的条目。

### 局限

- 未见明确授权条款，先作为个人理解和技术索引资料保留。
- 只有单 image pass，缺少真实环境贴图，间接光主要来自解析近似。

### 教学拆解建议

- 标签建议：PBR、SDF、GGX、Smith visibility、Schlick Fresnel、Burley diffuse、Karis DFG、ACES。
- 教学中应保留“场景简单但管线完整”的定位。
- 可补一个对照练习：把 roughness/metallic/baseColor 分别改动，观察 direct 与 indirect 项的变化。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / PBR、BRDF、粗糙度与金属度。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期。难度 4，定位：参考样本。

学习说明：

一个极简 SDF 场景上的 PBR 管线示例。shader 用球和地面验证 GGX、Smith visibility、Schlick Fresnel、Burley diffuse、spherical harmonics 间接光、Karis DFG、ACES tone mapping 和雾效。

学习要点：
- 这条的几何刻意简单，重点是让 sphere/plane SDF 命中点进入一套完整 PBR 着色链。
- `D_GGX`、`V_SmithGGXCorrelated`、`F_Schlick` 构成 Cook-Torrance specular 的 D/V/F 三件套。
- `Fd_Burley`、球谐环境光和 `PrefilteredDFG_Karis` 补齐 diffuse、间接光与移动端常见 DFG 近似。
- 材质参数按 baseColor、roughness、metallic 分支组织，但当前画面更像 PBR 骨架验证，不是复杂金属展示。
- ACES、sRGB 和指数雾说明 PBR 不是止步于 BRDF，最终显示映射同样影响可信度。

练习方向：
- 第一阶段建立 sphere/plane 骨架。只渲染球和平面，输出命中距离、normal、roughness、baseColor、metallic 和阴影，确认几何简单但稳定。
- 第二阶段拆 PBR 分量。分别输出 diffuse、specular、indirect、fog、normal 和 roughness 六个调试图，确认着色链完整。
- 第三阶段单独实现 D/V/F。固定两个项只调第三个，观察 GGX D 项、Smith visibility 和 Schlick Fresnel 对高光形状、视角和 F0 的影响。
- 第四阶段加入 diffuse 和间接光。接入 Burley diffuse、球谐环境光和 Karis DFG，比较只有直接光、加入间接漫反射、加入 DFG 近似三种版本。
- 第五阶段做参数网格。横向调 roughness，纵向调 metallic/baseColor，记录直接光、间接光、漫反射消失和金属反射色如何变化。
- 第六阶段测试显示映射。关闭 ACES 或改用 clamp/linear 输出，对比高光、地面反射斑和雾化后的显示差异，说明 tone mapping 是 PBR 可信度的一部分。
- 第七阶段复用到其它几何。把同一套 BRDF 接到另一个 SDF 物体、一个高度场和一个简单解析体上，验证方程结构能否脱离原始 sphere/plane。
- 第八阶段写骨架边界。把它作为材质方程骨架案例整理；缺少真实环境贴图和多光源验证时，结论只覆盖 BRDF 结构与显示映射。

### 二次复查记录

这条是“PBR 方程结构教学”的好入口。画面里只有球和棋盘地面，几何复杂度被刻意压低，目的是让读者把注意力放在 BRDF 组成：GGX 法线分布、Smith correlated visibility、Schlick Fresnel、Burley diffuse、球谐环境漫反射、Karis DFG 近似、ACES tone mapping 和 sRGB 输出。它适合用来解释从 SDF 命中点到最终颜色的完整管线。

需要补充一个容易误读的点：源码变量里虽然有 `metallic`，注释也提到 metallic objects，但当前分支里 `metallic` 基本保持为 0，红色球更像粗糙介质材质上的强高光示例，而不是完整金属案例。教学时应把它看成“PBR 框架骨架”，不要把画面本身当作复杂金属材质验证。

它和很多 Shadertoy 风景类 shader 的差别在于：这里每个函数都对应现代实时渲染里的明确概念。学习手册里可以把它作为术语索引中心，让后续的车漆、水面、皮肤、石头等材质案例都回连到 D/V/F、diffuse、IBL、tone mapping 这些基础模块。

### 质量审计记录

审计结论：这篇应归入 compact PBR BRDF skeleton / SDF sphere-plane validation / realtime shading terminology index。它不是复杂材质作品，而是用极简 SDF 场景承载完整 PBR 方程链。

教学手册中建议按函数对照现代实时渲染术语：`D_GGX` 是法线分布，`V_SmithGGXCorrelated` 是可见性/几何项，`F_Schlick` 是 Fresnel，`Fd_Burley` 是 Disney diffuse，`Irradiance_SphericalHarmonics` 给间接漫反射，`PrefilteredDFG_Karis` 近似 DFG，最后接 ACES tone mapping、sRGB 和雾。`traceRay`、`normal`、`shadow` 只是把 sphere/plane 的 SDF 命中点送进这套管线。

质量边界：源码未见明确许可证；当前画面里 `metallic` 基本不是复杂金属验证。教学书应强调“管线骨架完整、场景刻意简单”，并把它和 IBL/PBR 材质实验区分开。
