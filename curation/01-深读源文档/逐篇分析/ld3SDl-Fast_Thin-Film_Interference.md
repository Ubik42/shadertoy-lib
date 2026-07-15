# Fast Thin-Film Interference

```yaml
id: ld3SDl
name: Fast Thin-Film Interference
author: cornusammonis
source_url: https://www.shadertoy.com/view/ld3SDl
local_folder: assets/love-top-1000/000214-ld3SDl-Fast_Thin-Film_Interference
render_sample: artifacts/render-samples/ld3SDl-Fast_Thin-Film_Interference.png
deep_status: reviewed_visual_and_code
```

## 简介

一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。

## 视觉理解

截图是一个透明球泡，表面出现强烈的彩虹薄膜干涉，背景 cubemap 被反射/折射到球内。彩色条纹不只是色相滤镜，而是由膜厚、波长和 Fresnel/折射方向共同驱动。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::多波长方向采样与显示颜色重建
函数 f图像输出(像素坐标):
    屏幕坐标 = (-分辨率 + 2 * 像素坐标) / 分辨率高度
    相机起点, 相机目标 = f时间或鼠标绕球相机(iTime, iMouse)
    相机方向 = f归一化(f观察矩阵(相机起点, 相机目标) * (屏幕坐标, 1.5))
    波长组0, 波长组1 = (1, 0.8, 0.6), (0.4, 0.2, 0)
    折射率组0, 折射率组1 = 1 + 0.05 * 波长组0, 1 + 0.05 * 波长组1
    最多循环1个抗锯齿样本:
        [1] 命中 = f边界约束光线步进(相机起点, 相机方向, f噪声球场, 20, 0.01, 立方边界6, 步长系数0.9)
        如果 未命中:
            累计颜色 += f两组方向相同的光谱环境重建(iChannel0, 相机方向, 波长组0, 波长组1)
        否则:
            法线 = f四面体差分法线(命中.位置, f噪声球场, 0.01)
            [2] 膜厚 = f三向二维纹理采样(iChannel1, 法线, 0.1, 层级0).红 + 0.1
            [3] 干涉组 = f余弦干涉(膜厚, 两组波长, 法线, 相机方向, 厚度尺度32)
            菲涅耳组 = 0.3 + 0.7 * f逐波长菲涅耳(相机方向, 法线, 1 / 两组折射率)
            反射方向 = f反射(相机方向, 法线)
            反射光谱 = f采样两组反射环境(iChannel0, 反射方向, 干涉组, 菲涅耳组)
            [4] 六条透射方向 = f逐波长折射(相机方向, 法线, 两组折射率)
            透射光谱 = f分别采样六条环境方向(iChannel0, 六条透射方向)
            [5] 累计颜色 += f六波长加权重建RGB(反射光谱 + 透射光谱, 两组波长)
    平均颜色 = 累计颜色 / 1
    返回 (f逻辑斯谛对比度(平均颜色, 8), 1)
```

### 逻辑梳理

1. 单 Image Pass 把像素变成以画面高度归一化的相机射线；无鼠标时相机绕原点球体缓慢运动，有鼠标时直接控制方位和高度，没有 Buffer 或帧间反馈。
2. 主射线在世界空间最多步进 20 次，每次取 `0.9*sdf(pos)`；距离低于 `0.01` 判命中，位置离开 `[-6,6]^3` 也立即停止。
3. `sdf` 是半径 3.5 的球加三通道 value-noise 位移，噪声相位使用 `iDate.w`；命中后再用四次 SDF 查询重建法线。
4. 法线方向在 `iChannel1` 这张 2D 纹理上做三向投影采样并混合，得到膜厚；它不是从 `iChannel0` cubemap 或真实几何厚度得到的。
5. 六个离散波长分别得到 `1.0~1.05` 的折射率、余弦干涉强度和 Fresnel 权重；同一反射方向分两组采环境，透射则沿六条不同方向采 cubemap。
6. 六个光谱强度通过二次 RGB 权重重建、filmic gamma 和逻辑斯谛对比度变成最终彩虹泡；未命中像素也走同一光谱重建，但两组都使用原相机方向。

### 关键算法

**1. 20 步噪声球求交。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的步长控制，但本例用立方边界而不是射线最大距离。循环停止条件是 `0.9*sdf(pos)<0.01`、位置离开边长 12 的包围盒，或耗尽 20 步；`DIST_SCALE=0.9` 为噪声扭曲留出保守余量。命中路径最多 20 次追踪 SDF 加 4 次法线 SDF，共 24 次；每次 SDF 调 3 次 value noise，每次 noise 展开 8 个 `hash`，所以上限是 72 次 noise、576 次标量 hash。AA 当前固定为 1，增大 `AA_SAMPLES` 会近似线性复制整条成本。

**2. 法线驱动的伪 cubemap 膜厚。** `fancyCube(iChannel1,normal,0.1,0)` 分别以 `d.yz/d.x`、`d.zx/d.y`、`d.xy/d.z` 形成三组 2D UV，采样 3 次，再按 `d*d` 的轴权重混合。输入 `iChannel1` 在元数据中是 mipmap 2D texture，不是 cubemap；输出红通道加 `0.1` 成膜厚。法线转动会滑动三组投影，所以彩纹贴着泡面变化。方向分量接近零时除法没有显式保护，是实现边界。

**3. 膜厚、波长与入射角的快速干涉。** 源码公式为 `A=0.5+0.5*cos((32*h/(lambda+1))*dot(n,rd))`。`h` 是纹理膜厚，`lambda` 是 0 到 1 的归一化波长样本，`dot(n,rd)` 表示视线相对表面的角度，32 控制条纹频率；膜厚或尺度增大都会让颜色带更密。Fresnel 先由 `r0=((1-n2)/(1+n2))^2` 和五次幂角度项生成，再以 `0.3+0.7F` 保留基础反射。该式能便宜地产生随厚度和视角移动的条纹，但没有真实光程差、相位反转和材料多层参数。

**4. 六条波长相关透射方向。** `iorCurve(x)` 当前就是 identity，所以 `ior=1+0.05*lambda`；六个样本依次是 1.05、1.04、1.03、1.02、1.01、1.00。源码直接把这些值作为 `refract` 的 eta，而 Fresnel 接收其倒数，也没有检查零折射方向、追踪背面出口或再次折射。因此它只用“单表面后向环境查找”制造色散，不是有厚度的泡膜光路；`iDate.w` 而非 `iTime` 驱动几何噪声，录制和跨午夜复现也需留意。

**5. 六波长重采样与真实纹理成本。** 复用[多波长方向采样与显示颜色重建](../公共逻辑/多波长方向采样与显示颜色重建.md)。反射方向相同，所以两组三波长各只需 1 次 `iChannel0` cubemap 读取，再把该 RGB 投影成三种光谱强度；透射方向各不相同，两组各需 3 次，共 6 次。默认命中像素因此读取 8 次 cubemap 加膜厚的 3 次 2D texture，总计 11 次纹理采样；未命中只读 2 次 cubemap。打开 `REFLECTANCE_ONLY` 后六次透射采样被编译掉，命中降为 2 次 cubemap 加 3 次膜厚纹理。`sampleWeights` 的红绿蓝二次权重将六个样本求和后除以 6，它是显示近似，不是标准 CIE 色匹配。

### 难点效果怎样形成

  彩虹泡的观感来自三层耦合：噪声球只提供轻微不规则轮廓和法线；三向 2D 纹理把空间变化变成膜厚；六波长干涉/Fresnel 与不同折射方向再读取高频 cubemap，最后才重建 RGB。几何并不复杂，真正的可读性来自膜厚条纹会随法线和视角移动，且环境反射/透射给透明区域提供内容。固定 20 步、1 个 AA 样本和按两组三通道组织环境读取控制了实时成本。

把 `fancyCube(...).x+0.1` 替换为常量膜厚后，噪声球轮廓、Fresnel 和环境反射折射仍然存在，但贴着法线流动的空间彩纹会收缩为主要随视角变化的统一干涉色；关闭透射分支（启用 `REFLECTANCE_ONLY`）则会保留表面彩色反射，同时删除六个分波长折射方向带来的透视内容。

可验证删层：把 `filmThickness` 固定为常数并令 `att0=att1=vec3(1)`，噪声球轮廓、Fresnel 边缘、六条折射方向和 cubemap 透明感仍保留；消失的是贴着表面流动的密集油膜条纹，画面退化为轻微色散玻璃球。若再令六个 `iors` 相同，反射/透射与透明球仍在，但不同颜色不再走不同方向，彩虹色散边缘也会消失。

## 其他信息

### 可复用技巧

- 彩虹泡泡不要只调 hue，应显式建模膜厚、波长、入射角和 Fresnel。
- 按不同波长算折射方向，再重采样 RGB，可以得到比简单色偏更可信的色散。
- `REFLECTANCE_ONLY` 这种调试开关适合复杂光学 shader。

### 局限

- 依赖 cubemap 和膜厚纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 教学拆解建议

- 标签建议：薄膜干涉、色散、Fresnel、cubemap 反射折射、多波长采样、膜厚纹理。
- 教学中应注明这是 fast approximation，适合实时 shader，不是完整光学模拟。
- 可与普通玻璃、彩虹油膜、soap bubble、chromatic aberration 案例互相索引。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：PBR、BRDF、粗糙度与金属度、纹理、Cubemap、视频与外部媒体。难度 5，定位：进阶样本。

学习说明：

一个快速薄膜干涉和色散模拟 shader。它 raymarch 一个透明泡状体，用膜厚纹理、波长相关 IOR、Fresnel、反射/折射 cubemap 采样和重采样，把肥皂泡式彩虹干涉做在实时 fragment shader 中。

学习要点：
- 彩虹泡泡不要只做 hue shift，应显式组织膜厚、波长、入射角、Fresnel、反射和折射采样。
- 膜厚来自按法线方向采样的纹理，`attenuation` 再结合膜厚、波长和 `dot(normal,rd)` 形成干涉条纹。
- shader 把可见光离散成 6 个 wavelength sample，分别计算折射率、反射强度和折射方向。
- 多波长折射/反射最终通过 `resampleColor` 折回 RGB，比简单 RGB 偏移更接近薄膜色散观感。
- `REFLECTANCE_ONLY` 能隔离反射贡献，是调试复杂光学材质时非常重要的开关。

练习方向：
- 第一阶段写 cubemap 玻璃球。反射、折射、Fresnel 三项分开调试，确认基础透明材质、法线方向和环境采样没有问题。
- 第二阶段加入单波长薄膜。使用单一膜厚参数和一个波长样本，观察入射角、法线、膜厚和 Fresnel 如何改变亮暗条纹，先输出 reflectance 标量。
- 第三阶段扩展到 6 个波长。分别计算 IOR、折射方向、attenuation 和反射权重，再通过 `resampleColor` 折回 RGB。
- 第四阶段和伪彩方法对照。把薄膜干涉与简单 RGB 偏移、hue shift、彩虹 gradient 做同屏对比，说明彩虹泡泡不应只靠后期色相偏移。
- 第五阶段加入膜厚纹理。用纹理或程序噪声驱动膜厚，并输出厚度图、波长贡献图、Fresnel debug、reflectance-only 和 transmission-only。
- 第六阶段扫描参数空间。扫描膜厚范围、视角、cubemap 内容和噪声尺度，记录哪些组合像肥皂泡、油膜、彩虹玻璃或普通色散。
- 第七阶段做资源替换测试。换不同 cubemap 和膜厚纹理，观察环境内容如何改变薄膜可读性，避免把材质误判成独立于环境的纯公式。
- 第八阶段写近似边界。标明这是实时薄膜干涉近似：`iorCurve`、相位/attenuation 和波长离散都简化；授权未明时只做学习索引，不作为严谨物理光学模板。
- 增加 spectral sampler panel。对 6 个 wavelength 分别显示 IOR、折射方向、attenuation、反射权重和重采样回 RGB 的贡献，避免把彩虹误解成后期渐变。
- 做膜厚来源可视化。分别输出法线方向、cubemap 膜厚采样、噪声扰动厚度和最终条纹相位，说明彩虹纹路为什么会贴着泡泡表面变化。
- 建光路分解视图。把 reflectance-only、transmission-only、Fresnel mix、contrast 后结果并排显示，学习复杂透明材质时先看分量再看最终画面。
- 做环境敏感度测试。换高对比、低对比、冷色、暖色 cubemap，记录同一薄膜参数下的可读性变化，说明这种材质强依赖环境内容。
- 前端展示建议：提供 thickness map、wavelength table、reflection/transmission split、environment compare 和 final render 五类视图，并显式标为 fast approximation。

### 二次复查记录

这条应作为“光学材质近似 / 薄膜干涉”的重点教学案例。它的彩虹不是后期 hue shift，而是把可见光离散成 6 个 wavelength sample：`wavelengths0 = 1.0, 0.8, 0.6` 与 `wavelengths1 = 0.4, 0.2, 0.0`，分别计算波长相关 IOR、反射强度、折射方向，最后重采样回 RGB。这个结构能让读者理解为什么薄膜彩色会随视角、法线和背景变化。

不过它也是性能优先的近似。`iorCurve` 当前只是 identity，`attenuation` 用膜厚、波长和 `dot(normal, rd)` 的 cosine 生成干涉条纹，并不是完整物理相位公式。泡泡形体也只是半径 3.5 的球加少量 3D noise warp，膜厚来自 `fancyCube(iChannel1, normal, ...)` 的法线方向纹理采样。也就是说，视觉可信度主要来自“多波长采样 + cubemap 背景 + 膜厚纹理”，不是复杂几何。

教学手册里应把它放在 Fresnel/refraction 之后。先学会反射和折射方向，再看这条如何把 RGB 拆成多个光谱样本，并用 `resampleColor` 折回显示器 RGB。`REFLECTANCE_ONLY` 开关也值得强调，它是调试复杂材质时隔离反射/透射贡献的好习惯。

### 质量审计记录

审计结论：这篇应归入 fast thin-film interference / spectral sampling approximation / Fresnel refraction material。它不是彩虹后期滤镜，而是把薄膜厚度、视角、Fresnel、色散和 cubemap 环境采样组织成实时近似材质。

教学手册中建议按光路拆解：先用 `sdf` 得到轻微噪声扰动的泡泡表面，再由 `fancyCube(iChannel1, normal, THICKNESS_CUBEMAP_SCALE, 0.0)` 取膜厚；`wavelengths0/1` 给 6 个波长样本，`IOR + iorCurve(wavelengths) * DISPERSION` 产生波长相关折射率，`attenuation` 用膜厚和 `dot(normal, rd)` 的 cosine 生成干涉条纹。命中后同时算反射 `reflect` 和 6 条折射 `refract`，最后用 `resampleColor` 折回 RGB。

质量边界：源码未见明确许可证，且依赖 cubemap 与膜厚纹理。它是性能优先的视觉近似：`iorCurve` 很简化，`attenuation` 也不是完整物理相位推导；教学书中应把它标成实时薄膜干涉近似，而不是严谨光学模拟。
