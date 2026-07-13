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

### 当前代码阅读

shader 用 `sdf` raymarch 一个被噪声扰动的泡状体，`calcNormal` 求法线。光学部分把可见光分成两组 wavelength sample，`iorCurve` 用波长变化模拟 chromatic dispersion，`attenuation` 用膜厚和入射角的 cosine 计算薄膜干涉强弱。膜厚来自 `fancyCube(iChannel1, normal, THICKNESS_CUBEMAP_SCALE, 0.0)`，所以表面色彩随法线和纹理变化。

命中后先计算 `fresnel` 反射，`sampleCubeMap` 对反射方向采样；再分别对 RGB 的折射方向 `refract(rd, normal, ior)` 采样背景，`resampleColor` 把不同波长/方向重采样回 RGB。最后用 `contrast` 增强颜色。注释里还保留 `REFLECTANCE_ONLY` 用于只看反射分量。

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

## 其他信息

### 可复用技巧

- 彩虹泡泡不要只调 hue，应显式建模膜厚、波长、入射角和 Fresnel。
- 按不同波长算折射方向，再重采样 RGB，可以得到比简单色偏更可信的色散。
- `REFLECTANCE_ONLY` 这种调试开关适合复杂光学 shader。

### 局限

- 依赖 cubemap 和膜厚纹理。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应作为“光学材质近似 / 薄膜干涉”的重点教学案例。它的彩虹不是后期 hue shift，而是把可见光离散成 6 个 wavelength sample：`wavelengths0 = 1.0, 0.8, 0.6` 与 `wavelengths1 = 0.4, 0.2, 0.0`，分别计算波长相关 IOR、反射强度、折射方向，最后重采样回 RGB。这个结构能让读者理解为什么薄膜彩色会随视角、法线和背景变化。

不过它也是性能优先的近似。`iorCurve` 当前只是 identity，`attenuation` 用膜厚、波长和 `dot(normal, rd)` 的 cosine 生成干涉条纹，并不是完整物理相位公式。泡泡形体也只是半径 3.5 的球加少量 3D noise warp，膜厚来自 `fancyCube(iChannel1, normal, ...)` 的法线方向纹理采样。也就是说，视觉可信度主要来自“多波长采样 + cubemap 背景 + 膜厚纹理”，不是复杂几何。

教学手册里应把它放在 Fresnel/refraction 之后。先学会反射和折射方向，再看这条如何把 RGB 拆成多个光谱样本，并用 `resampleColor` 折回显示器 RGB。`REFLECTANCE_ONLY` 开关也值得强调，它是调试复杂材质时隔离反射/透射贡献的好习惯。

### 质量审计记录

审计结论：这篇应归入 fast thin-film interference / spectral sampling approximation / Fresnel refraction material。它不是彩虹后期滤镜，而是把薄膜厚度、视角、Fresnel、色散和 cubemap 环境采样组织成实时近似材质。

教学手册中建议按光路拆解：先用 `sdf` 得到轻微噪声扰动的泡泡表面，再由 `fancyCube(iChannel1, normal, THICKNESS_CUBEMAP_SCALE, 0.0)` 取膜厚；`wavelengths0/1` 给 6 个波长样本，`IOR + iorCurve(wavelengths) * DISPERSION` 产生波长相关折射率，`attenuation` 用膜厚和 `dot(normal, rd)` 的 cosine 生成干涉条纹。命中后同时算反射 `reflect` 和 6 条折射 `refract`，最后用 `resampleColor` 折回 RGB。

质量边界：源码未见明确许可证，且依赖 cubemap 与膜厚纹理。它是性能优先的视觉近似：`iorCurve` 很简化，`attenuation` 也不是完整物理相位推导；教学书中应把它标成实时薄膜干涉近似，而不是严谨光学模拟。
