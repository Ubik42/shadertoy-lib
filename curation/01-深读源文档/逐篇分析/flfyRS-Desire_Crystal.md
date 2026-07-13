# Desire Crystal

```yaml
id: flfyRS
name: Desire Crystal
author: Hyeve
source_url: https://www.shadertoy.com/view/flfyRS
local_folder: assets/love-top-1000/000176-flfyRS-Desire_Crystal
render_sample: artifacts/render-samples/flfyRS-Desire_Crystal.png
deep_status: reviewed_visual_and_code
```

## 简介

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

## 视觉理解

截图是粉色背景中的透明晶体团，许多粉紫、蓝色碎片和圆润透明瓣片叠在一起，像折射玻璃花或水晶簇。它的重点是简单形体、多次折射和半透明叠色。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，但变量压缩得很强。`lattice` 反复旋转、取绝对值和偏移，把空间折成重复晶格；`mp` 里把 lattice 后的点组合成 cylinder、box 和 shatter plane，`sd = abs(sd)-0.001` 变成薄壳。命中薄壳时设置 object color `oc`、折射率 `io=1.1`、opacity `oa` 和雾/体积参数 `vb`。

`render` 从相机 `ro=(0,0,-15)` 发 ray，最多 20 次界面交互。每次 `tr` 做最多 512 步 tracing，`nm` 求法线，随后在折射和反射之间切换：`refract(rd, cn, i%2==0 ? 1/io : io)`，全反射时改用 reflect。`px` 根据法线、ray、fresnel、AO 近似和背景 glow 算颜色，最后用前向 alpha compositing 累积。

### 教学拆解建议

- 标签建议：晶体薄壳、空间折叠、透明前向合成、多界面折射、全反射、短代码 shader。
- 手册中可将 `abs(sd)-thickness` 作为独立技巧讲，并对比实体 SDF。
- 需要保留“可读性差但结构清晰”的说明，避免把压缩变量当作学习范式。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：空间重复、镜像、折叠与分形距离估计、半透明、次表面散射与有机材质。难度 4，定位：案例样本。

学习说明：

一个短代码透明晶体 raymarcher。它用折叠 lattice 和薄壳 SDF 生成碎裂晶体形体，通过多次折射/全反射和 alpha 叠加，把简单几何渲染成粉紫色玻璃水晶团。

学习要点：
- 这条是薄壳透明晶体案例，核心不是复杂形体，而是空间折叠、薄壳 SDF 和多界面折射合成。
- `lattice` 通过反复旋转、取绝对值和偏移折叠空间，快速生成碎裂晶体/水晶簇分布。
- `abs(sd)-thickness` 能把实体距离场变成极薄界面，适合玻璃片、晶体壳和透明膜。
- `render` 循环最多处理 20 次界面交互，在空气/介质之间切换 `refract`，全反射时转为 `reflect`。
- 前向 alpha compositing 逐层叠加粉紫/蓝色壳层，让短代码也能形成透明厚度感。

练习方向：
- 先写一个实体 box/cylinder SDF，再改成 `abs(d)-thickness` 薄壳并观察命中行为。实体 SDF 是封闭体，薄壳 SDF 会在界面附近形成两侧命中带，特别适合玻璃片、晶体壳和透明膜。
- 实现一个简单空间折叠 lattice，输出折叠前后坐标或 fragment ID 调试色。先只做旋转、`abs` 和偏移，再逐步加入重复，让学习者看到碎裂晶体分布来自空间折叠，而不是手工摆放晶片。
- 写 3 到 5 次界面折射循环，分别处理进入、出射和全反射分支。每次命中后都要更新 ray origin、ray direction 和介质状态，理解透明材质为什么比一次表面着色更像“路径过程”。
- 用前向 alpha 叠加多个薄壳命中点，比较一次表面着色和多层透明合成的差别。把每一次命中的颜色和 alpha 单独输出，可以看到粉紫/蓝色厚度感是逐层堆出来的。
- 将背景 glow、壳层颜色、opacity 和折射率做成参数，寻找透明水晶从清透到浑浊的边界。opacity 过高会变成塑料片，折射率过高会造成夸张扭曲，glow 过强会吞掉薄壳结构。
- 最后把变量名压缩版改写成可读版：`sd/io/oa/vb/oc` 分别对应距离、折射率、透明度、体积/雾参数和对象颜色。这个练习对理解短代码透明材质尤其重要。
- 做界面交互日志：每次命中记录是进入还是出射、折射方向、是否全反射、alpha 贡献和累计透明度。多界面水晶如果没有日志，很难判断颜色层是从哪里叠出来的。
- 对比薄壳厚度：0.0005、0.001、0.005、0.02 四档观察可见边、漏检、浑浊和塑料感。`abs(d)-thickness` 的厚度是这类短代码晶体的核心参数。
- 建立可读重写版本的大纲：lattice、thinShellMap、traceInterface、shadeShell、composite 五个模块。教学手册可以沿这个大纲解释，不必沿压缩变量顺序硬读。

### 学习拆解与前端展示补充

- 增加 thin-shell SDF panel。对比实体 SDF、`abs(d)-0.001` 薄壳、不同厚度、双面命中、漏检风险和透明膜读感。
- 做 lattice-fold debugger。显示折叠前坐标、旋转、`abs` 镜像、偏移、重复晶格 cell、shatter plane 和最终晶体簇分布。
- 建 interface-loop log。逐次记录 trace distance、进入/出射、法线、IOR 切换、全反射、alpha 贡献和累计透明度。
- 做 forward-compositing visualizer。把每次命中的 `cc*oa`、alpha、剩余透明度、粉紫/蓝色层和最终 `fc` 前向合成过程展开。
- 前端展示建议：提供 thin-shell thickness slider、lattice fold maps、interface bounce table、alpha layer stack、readable-module rewrite guide、license-unknown badge 和“短代码薄壳晶体 + 多界面合成非物理排序透明”提示。

## 其他信息

### 可复用技巧

- `abs(sd)-thickness` 是把实体 SDF 变成薄壳玻璃的快捷方法。
- 简单晶体可用空间折叠 lattice 生成，不必手工摆多个晶面。
- 多界面透明材质要把折射/全反射和前向 alpha 合成写成循环。
- 用长度/位置混合颜色可让透明对象内部出现渐变层次。

### 局限

- 变量名高度压缩，可读性较差。
- 折射率、opacity 和形体都硬编码，物理准确性有限。
- 没有真实环境贴图，背景 glow 和颜色主要是程序近似。

### 二次复查记录

这条应放进“透明薄壳晶体与前向合成”章节。源码高度压缩，但结构可以拆清：`lattice(p, 3)` 反复旋转、取绝对值和偏移，把空间折成碎裂晶体分布；`mp` 中把 cylinder、box、shatter plane 等距离混合后执行 `sd = abs(sd) - 0.001`，把实体距离场变成极薄的玻璃壳。

渲染循环是教学重点。`render` 最多处理 20 次界面交互，每次 `tr` 用 512 步找下一个薄壳命中点，`nm` 估法线，然后根据当前界面序号在 `refract(rd, cn, i%2==0 ? 1./io : io)` 中切换空气到介质或介质到空气。全反射时改用 `reflect`，否则继续沿折射方向前进。

颜色不是一次表面着色，而是前向 alpha compositing：`fc = fc + vec4(cc*oa, oa)*(1.-fc.a)`。因此多个晶体壳层可以逐步叠出粉紫和蓝色的玻璃厚度感。教学中应把它解释为“用薄壳和多界面循环模拟水晶团”，不是物理路径追踪，也不是单层透明排序。

### 质量审计记录

审计结论：这篇应归入 transparent thin-shell crystal / compact refraction loop。它没有外部纹理、模型或环境贴图，所有晶体形体与背景色都由折叠距离场和程序颜色生成。

教学手册中建议把“薄壳”和“多界面”分开讲。`lattice(p,3)` 负责重复折叠空间，`mp` 把 cylinder、box、shatter plane 混合后执行 `abs(sd)-0.001`，把实体变成极薄界面；`render` 最多循环 20 次，每次 `tr()` 做 512 步求界面，`nm()` 求法线，再在折射和反射之间切换。颜色通过 `fc = fc + vec4(cc*oa,oa)*(1.-fc.a)` 前向合成，不是一次性表面着色。

质量边界：源码未见明确许可证；变量压缩严重，不适合当代码风格模板。折射率、opacity、背景 glow 和全反射处理都是视觉近似，但它很适合作为“如何用少量代码写出玻璃水晶层叠感”的拆解样本。
