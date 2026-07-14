# Fractured Orb

```yaml
id: ttycWW
name: Fractured Orb
author: tdhooper
source_url: https://www.shadertoy.com/view/ttycWW
local_folder: assets/love-top-1000/000268-ttycWW-Fractured_Orb
render_sample: artifacts/render-samples/ttycWW-Fractured_Orb.png
deep_status: reviewed_visual_and_code
```

## 简介

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

## 视觉理解

截图是一枚浅色背景上的透明碎裂球体。球体表面由五边形、六边形或类似足球壳片的碎片组成，边缘有青紫色折射色散和轻微噪点，像玻璃球在爆裂前后的一帧。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::符号翻转的SDF介质内部出射追踪
引用 公共逻辑::多波长方向采样与显示颜色重建
函数 f缓冲区A(像素坐标):
    屏幕坐标 = (2 * 像素坐标 - 分辨率) / 分辨率高度
    相机射线 = f构造世界空间相机射线(屏幕坐标)
    [1] 首次命中 = f步进碎裂壳(相机射线, 外部符号=1, 最大300步, 最大距离15, 步长倍率0.8)
    累计颜色 = 0
    对 波长编号 = 0 .. 波长样本数 - 1:
        [2] 波长 = 波长编号 / 波长样本数 + f蓝噪声抖动(iChannel0)
        当前射线 = 相机射线; 内外符号 = 1; 波长辐射 = 0; 内部距离 = 0
        对 反弹编号 = 0 .. 最大反弹数 - 1:
            命中 = 反弹编号 == 0 ? 首次命中 : f步进碎裂壳(当前射线, 内外符号, 最大300步, 最大距离7.5, 步长倍率1)
            如果 命中.未命中: 结束反弹循环
            如果 内外符号 < 0: 内部距离 += 命中.段长
            法线 = 内外符号 * f四点场法线(命中点)
            波长辐射 = f累计面光与掠射亮边(波长辐射, 命中点, 当前射线, 法线)
            [3] 下一方向 = f按波长折射或全反射(当前射线.方向, 法线, 内外符号, 波长)
            当前射线 = f偏移并更新射线(命中点, 下一方向)
            内外符号 = -内外符号
        [4] 累计颜色 += 波长辐射 * f光谱显示权重(波长)
        如果 首个波长没有记录到后续反弹: 结束波长循环
    输出颜色 = 累计颜色 / 波长样本数
    输出深度 = f范围映射(首次命中.距离, 4, 12)
    缓冲输出 = (输出颜色, 输出深度)
    返回 缓冲输出

函数 f图像输出(像素坐标):
    纹理坐标 = 像素坐标 / 分辨率
    [5] 景深颜色 = f黄金角景深采样(当前帧缓冲区A, 纹理坐标, 中心加49个邻点)
    返回 f曝光幂次与胶片映射(景深颜色)
```

### 逻辑梳理

1. Buffer A 先把像素变成按屏幕高度归一化的相机射线；`map()` 内部再把世界点除以 `2.5` 并随时间绕 y 轴旋转，进入碎裂壳的物体空间。
2. `icosahedronVertex()` 与 `dodecahedronVertex()` 找最近的两类多面体方向，再旋出另外两个邻接方向；`map()` 每次只检查这四个候选片区，并给每片施加稳定的展开、回缩和 wobble 位移。
3. Buffer A 先共享一次外部首次步进，然后按默认 3 个、`HW_PERFORMANCE==1` 时 5 个波长追踪；每个波长只从静态 blue-noise `iChannel0` 读取一次抖动，没有跨帧颜色累计。
4. 每条波长路径默认最多 4 次、高性能分支最多 10 次界面事件。外部与内部通过 `invert` 翻转场值和法线，命中后加入解析矩形面光、掠射亮边，再按该波长的折射率选择折射或反射方向。
5. 各波长辐射乘 `spectrum()` 的 RGB 权重后相加；Buffer A 的 RGB 保存线性主渲染，alpha 保存由首次命中距离 `4..12` 映射的景深值。
6. Image pass 读取同一当前帧的 Buffer A，中心采样后沿黄金角螺旋再读 49 个邻点，依据中心和邻点 alpha 的景深圈大小混合。
7. 最后执行幂次增亮、固定曝光和 filmic tonemap，得到浅背景、透明碎片、青紫色散与摄影散焦；两个 pass 都不读取上一帧。

### 关键算法

**1. 四候选多面体片区构成会开合的薄球壳。** `object()` 先用 `max(length(p)-OUTER, -d-(OUTER-INNER))` 得到外半径 `0.35`、内半径 `0.24` 的壳；每个候选片再以三条邻接平面的最大值形成边界，并与壳做平滑交。`march()` 最多 300 步，以 `dist<0.001` 命中、`len>=maxDist` 逃逸；首次用 `understep=0.8`，后续用 `1.0`。一次 `map()` 会跑固定 4 次碎片候选循环，所以“场函数调用数”和“候选片评估数”不是同一数量级。

**2. 波长抖动让有限色散样本不固定成整齐色带。** 对照[多波长方向采样与显示颜色重建](../公共逻辑/多波长方向采样与显示颜色重建.md)，本例用 `wavelength=disperse/MAX_DISPERSE` 再加入半个波长桶宽内的 blue-noise 抖动，折射率按 `mix(1.2,1.8,wavelength)` 变化。每像素 Buffer A 最多读取 blue-noise 3 次或 5 次；样本增加会细化彩边，但同时线性增加后续路径成本。

**3. 符号翻转追踪被有意改成了非物理版本。** 标准边界见[符号翻转的 SDF 介质内部出射追踪](../公共逻辑/符号翻转的SDF介质内部出射追踪.md)：内部应以负 SDF 推进，且只有成功折射才切换介质。源码确实用 `candidate.x*invert` 和 `normal(p)*invert` 统一内外语义，也在 `refract` 返回零向量时走 `reflect`，却随后无条件执行 `invert*=-1`；注释明确承认这“不正确但更有趣”。默认最坏是 `1+3*(4-1)=10` 次 `march()`、每次至多 300 次 `map()`，另有最多 `3*4` 个命中法线、每个法线 4 次 `map()`，总上界 3048 次 `map()`；高性能分支对应 `1+5*9=46` 次 `march()` 和最多 50 个法线，总上界 14000 次 `map()`。提前 miss 会显著降低实际值。

**4. `spectrum()` 是经验显示权重，吸收路径实际关闭。** 每条波长最终乘余弦调色板 `spectrum(-wavelength+0.25)`，再除以固定 `MAX_DISPERSE`；这是一组经验 RGB 权重，不是标准色彩匹配函数。`extinctionDist` 虽累计内部段长，但消光系数写成 `vec3(.5)*.0`，所以 `extinction` 恒为 1，当前画面没有 Beer 吸收。另一个边界是 `bounceCount` 在编号 0 的界面后仍为 0，若下一段立即 miss，外层会按“没有反弹”提前终止色散；`animT`、`refracted` 和 `focal` 也不参与输出。

**5. 黄金角景深每像素固定读取 Buffer A 50 次。** `radius` 从 1 开始，每轮加 `1/radius`，到 `radius>=10` 停止，实际为中心 1 次加邻域 49 次。邻点 alpha 经 `getBlurSize()` 转成散焦半径，后景样本还会受中心圈大小限制，避免远处颜色过度压到焦内前景。这个 pass 读取的是当前帧 Buffer A，不是上一帧反馈；关闭编译宏 `DISABLE_DOF` 后只剩中心 1 次采样，几何与色散仍然存在。

### 难点效果怎样形成

碎裂玻璃观感不是一个“破碎噪声”层，而是四层互锁：多面体邻接关系给稳定片区，时间位移让片区整体开合，波长相关折射让同一片边缘分离成颜色，Image pass 的景深和 filmic 映射把高亮与噪点包装成摄影质感。壳厚和片区边界属于几何，色散属于方向采样，景深只处理已经渲染好的颜色与深度，三者不能互相替代。

可验证删层是把 Buffer A 外层波长循环替换为单个固定 `wavelength=0.5`，并把最终权重改为白色。碎裂壳的轮廓、开合动画、界面反射亮边、Buffer A 深度和 Image 景深都会保留，青紫彩边与波长间路径差异会消失。若只关闭 Image 的 `depthOfField()` 邻域循环，彩边和碎片仍在，只会失去焦外扩散与一部分摄影柔化。

## 其他信息

### 可复用技巧

- 多面体碎片可从“最近顶点/最近面”的几何关系推导，而不是手写碎片列表。
- 色散可以用多次不同 IOR 的波长采样近似。
- 折射体适合把主 raymarch 和 DOF 后期拆成两个 pass。
- golden-angle blur 是实现单 pass 景深的好办法。

### 局限

- 折射/色散采样成本高，且画面噪点明显。
- 几何围绕球形多面体设计，不是通用破碎系统。
- 透明效果依赖启发式 bounce 和色散权重，不是严格物理玻璃。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / 反射、折射、Fresnel 与玻璃/水/晶体。辅助关联：SDF 基元、布尔组合与 Raymarching、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 5，定位：进阶样本。

学习说明：

一个碎裂透明球体 shader。它用二十面体/十二面体顶点关系生成 buckyball 式碎片壳，再对不同波长做多次反射折射追踪，最后用景深和 tonemap 放大玻璃色散与摄影感。

学习要点：
- 这条结合了多面体碎片壳、透明 bounce、波长色散和后期景深，不是通用破碎仿真。
- `icosahedronVertex` 与 `dodecahedronVertex` 的最近顶点/面关系生成 buckyball 式碎片壳，避免手写碎片列表。
- 每个 wavelength 使用不同 IOR，在多次 reflect/refract/march 中累积，再由 `spectrum` 混合出青紫色散边缘。
- 透明路径中的翻转、反射和折射是视觉启发式，目标是玻璃碎片观感而不是严格能量守恒。
- Image pass 的 golden-angle DOF、曝光和 filmic tonemap 会显著放大摄影感与采样噪声。

练习方向：
- 第一阶段用二十面体/十二面体关系生成球面碎片分区，只输出 fragment ID 调试色。先确认 buckyball 式片区拓扑稳定，再开始做透明材质。
- 第二阶段给碎片壳加入偏移和动画，观察表面如何产生裂开、错位或爆散感。偏移要跟 fragment id 绑定，保证每个碎片有稳定运动，而不是表面噪声在滑动。
- 第三阶段实现三段 wavelength 或 RGB IOR 采样，对比无色散、弱色散、强色散边缘。色散的学习重点是“同一几何用不同折射率采样多次”，不是简单给边缘加彩色描边。
- 第四阶段将透明 bounce 次数从 1、2、4 逐级增加，记录玻璃层次、穿透路径和噪点成本。bounce 越多越有内部层次，但采样噪声和性能会快速上升。
- 第五阶段在 Buffer A 中单独输出第一命中距离、法线、fragment id、wavelength 色散贡献四类调试图，帮助拆开几何、法线和光学路径。
- 第六阶段比较启发式透明路径和简单单次 refract 的结果。这个对照能说明本例追求破碎玻璃观感，而不是严格能量守恒。
- 第七阶段单独打开/关闭 golden-angle DOF、曝光和 filmic tonemap，区分几何/光学主体与摄影后期贡献。DOF 能显著提升成片感，也会放大采样噪点。
- 第八阶段写边界说明：它是色散近似、透明 bounce 和多面体碎片壳组合，不是通用破碎仿真或严格光谱玻璃模拟。
- 增加多面体碎片拓扑面板。显示最近 icosahedron vertex、dodecahedron vertex、fragment id、片区边界和偏移动画，解释碎片壳来自几何关系而不是手写碎片表。
- 做 wavelength path inspector。每个 wavelength 显示 IOR、反射/折射方向、bounce 次数、贡献颜色和 `spectrum` 权重，帮助读者理解色散不是简单彩边后期。
- 建透明路径成本表。比较 `MAX_DISPERSE` 与 bounce 数对采样成本、噪点、内部层次和色散强度的影响。
- 做后期贡献剥离。Buffer A 原始透明球、DOF、曝光、filmic tonemap、最终图和噪点差值并排显示，区分玻璃主体和摄影感包装。
- 前端展示建议：提供 fragment topology、dispersion wavelength table、bounce path view、DOF toggle、noise/settle warning 和“非通用破碎仿真”提示。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把多面体碎片、色散采样和 DOF 后期分开记录。
- Pass / 状态结构：Buffer A 读取 blue-noise texture，执行透明碎裂球体主渲染；Image 读取 Buffer A，做 golden-angle depth of field、曝光和 filmic 输出。没有模型、视频、musicstream、sound、volume 或 keyboard。
- 核心算法：`icosahedronVertex()` 与 `dodecahedronVertex()` 找最近顶点/面关系，`map()` 由 spherical pentakis dodecahedron / buckyball 片段关系生成碎裂壳。`march()` 命中后，对 `MAX_DISPERSE` 个 wavelength 分层采样，IOR 由 `mix(1.2,1.8,wavelength)` 变化，多次反射/折射并用 `spectrum()` 合成色散边缘。
- 资源判断：blue-noise texture 只服务随机/抗噪；几何与材质是程序生成。没有真实破碎模型或玻璃物理仿真。
- 当前预览状态：静态截图能表达主效果，但色散和 DOF 都有采样噪声；高质量截图需要更长 settle 或更多采样。
- 知识库用途：适合作为“polyhedral fractured shell”“wavelength dispersion approximation”“transparent bounce heuristic”“golden-angle DOF 后期”的案例。

### 质量审计记录

审计结论：这篇应归入透明折射/色散与多面体碎片壳的高级案例。截图里透明球壳、足球状碎片、青紫边缘和噪点，分别对应多面体顶点关系建壳、多 wavelength 采样、启发式反射/折射 bounce 和后期 DOF。

教学手册里建议拆成两条线：几何线由 `icosahedronVertex`、`dodecahedronVertex` 和最近面片关系生成 buckyball/fractured shell，不需要手工碎片列表；光学线在 `MAX_DISPERSE` 个 wavelength 上改变 IOR，反复 `march`、`reflect`、`refract`，再用 `spectrum` 混合出色散。Image pass 的 golden-angle DOF 和 filmic tonemap 则负责摄影质感。

质量边界：它不是严格物理玻璃模拟，`invert *= -1` 这类处理是视觉启发式；采样少时噪点明显，截图质量依赖 settle。作为教学案例非常适合讲“色散近似 + 透明 bounce + DOF 后期”的组合，但不应被描述成通用破碎仿真。
