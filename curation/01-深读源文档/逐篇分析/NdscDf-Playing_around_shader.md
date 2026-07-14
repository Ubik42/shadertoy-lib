# Playing around shader

```yaml
id: NdscDf
name: Playing around shader
author: MinimilisticBits
source_url: https://www.shadertoy.com/view/NdscDf
local_folder: assets/love-top-1000/000183-NdscDf-Playing_around_shader
render_sample: artifacts/render-samples/NdscDf-Playing_around_shader.png
deep_status: reviewed_visual_and_code
```

## 简介

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

## 视觉理解

截图是黑底上的高亮粒子、射线、圆环和强烈 RGB 色散，中心白色爆点向四周放射，左右还有类似眼睛或分形环的结构。它更像实验性 feedback/postprocess 作品，而不是命名清晰的单一几何场景。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::当前帧屏幕空间加权邻域Bloom
引用 公共逻辑::屏幕空间径向加权回采样
函数 f局部光斑(局部位置, 轨道位置, 随机状态):
    颜色 = f指数(-20 * f长度(轨道位置 - 局部位置)) + f指数(-20 * f长度(-0.5 * 轨道位置 * f随机数(随机状态) - 局部位置))
    [1] 颜色 += f环距离光斑(局部位置, 轨道位置) * f正弦(f纹理采样(外部噪声, f单位化(局部位置 * f随机数(随机状态))).r)
    [2] 循环 环号 = 0 到 4: 颜色 += f环光斑(局部位置, 轨道位置, 环号)
    颜色 *= f余弦调色板(局部距离)
    颜色 += f盒光斑(局部位置, 轨道位置)
    [3] 分形距离, 逃逸量 = f十七轮折叠反演(2 * 局部位置, 0.4 * 当前时间)
    颜色 = (颜色 + f指数(-1000 * 分形距离)) * f余弦调色板(逃逸量)
    [4] 最近点距离 = f九邻格Voronoi(局部位置, 未绑定通道1)
    返回 (颜色 + f指数(-200 * 最近点距离)) * f余弦调色板(逃逸量)
函数 f缓冲区A(像素坐标):
    局部位置 = f变换到拉伸程序空间(像素坐标 / 分辨率)
    颜色 = 0
    [5] 循环 实例号 = 0 到 14:
        偏移 = f随机数(实例号 + 1)
        颜色 += 0.4 * 偏移 * f局部光斑(f旋转(局部位置 * 随机尺度, 偏移 * 当前时间), f单位圆轨道(偏移, 当前时间), 随机状态)
    输出缓冲 = (颜色.r, 颜色.g, 颜色.b, 1)
函数 f图像输出(像素坐标):
    纹理坐标 = 像素坐标 / 分辨率
    [6] 邻域色 = f当前帧邻域Bloom(当前缓冲区A, 纹理坐标, 150点黄金角核, 无阈值且仅输出分通道高亮加权平均)
    径向向量 = 像素坐标 - 0.5 * 分辨率
    [7] 径向色 = f径向加权回采样(当前缓冲区A, 纹理坐标, 屏幕中心, 向外20步且RGB各自偏移)
    径向色 /= 16
    [8] 颜色 = fACES(f幂(f逻辑曲线(f指数曝光(f钳制(邻域色 + 0.8 * 径向色, 0, 1))), 1.5) * 1.8)
    输出颜色 = (f幂(颜色, 1 / 2.2), 1)
```

### 逻辑梳理

1. 实际协议是 Buffer A 先生成本帧 RGBA，再由 Image 读取当前帧 Buffer A；JSON 虽把 Image 列在数组前面，通道关系仍是上游 Buffer 到 Image，没有上一帧自反馈。
2. Buffer A 的 iChannel0 是 256×256 黑白噪声纹理，mipmap 过滤、repeat 寻址、vflip=true、srgb=false、byte 存储；源码的 iChannel1 没有通道声明，却被 Voronoi 以 LOD 0 读取。
3. Buffer 坐标先从 0..1 中心化到 -1..1，再依次令 x 乘 1.3、y 除 1.3、整体乘 3.5；每个 lens 在这套拉伸程序空间叠加点光斑、5 个环、盒形、17 轮折叠反演和 3×3 Voronoi，全局 escape 由 jb3 写入。
4. Buffer A 对 15 组旋转尺度和单位圆轨道执行 lens，写 RGB 程序光斑与恒定 alpha 1；按元数据该 Buffer 以 byte 格式交给 Image。
5. Image 对当前 Buffer A 做 150 点黄金角空间 gather，再做 20 轮、每轮 RGB 三次的径向回采样；前者扩散邻域高亮，后者沿中心径向拉出分色射线。
6. 两路结果相加后经过钳制、指数曝光、非标准 mix/smoothstep、平方根、logistic、幂、ACES 和 gamma，最终高能爆发感主要由空间后期塑形，而不是帧间积累。

### 关键算法

**1. 外部噪声只调制一条 ring，不是反馈纹理。** Buffer A 的声明输入 iChannel0 是静态噪声图，texture(iChannel0,normalize(p*rndf(k))) 每次 lens 读取一次红通道，再先取正弦后乘到环光斑。15 个实例因此有 15 次真实外部纹理读取。坐标由 normalize 压到单位圆附近，repeat 寻址负责环绕，隐式 LOD 使用 mipmap；向量恰为零时 normalize(0) 未定义，源码没有保护。它从未绑定 Buffer A 自身，所以不存在上一帧反馈。

**2. 解析光斑层负责可辨认的点、环和盒。** 每个 lens 先加两个指数点核，再加一个噪声调制环、固定 5 轮细环和一个盒形指数项；15 次 lens 共执行 75 次五环循环。ring 内也调用 normalize(p)，中心同样存在零向量风险。颜色在这些层之间反复乘余弦 palette，后加层会绕过前一次乘色，因此组合不是可交换的简单加法。

**3. 当前主路径只调用 jb3，每像素执行 255 轮折叠反演。** jb3 每次固定 17 轮，无提前退出；15 个实例合计 255 轮。它返回近似距离，同时把文件级全局变量 escape 清零并沿轨道累加；紧随其后的两次 pal(escape) 都读取这份副作用。首步比例 3/min(dot(p,p),50) 没有下限保护，位置和时间同时落到原点时会除零。jb、DEmine、sphere_fold/DEeerr、de22、newde、fractal、fractal_de46、jb2 都不在 mainImage 到 lens 的调用链中，是实验残留而非运行成本。

**4. Voronoi 发起 135 次未绑定采样。** 每次 lens 调一次 voronoi，固定检查 3×3 九邻格，hash2 每格执行 textureLod(iChannel1,...,0)；全 Buffer 共 15×9=135 次源码级采样请求。但 shader.json 没有 Buffer A 通道 1，因而这里不是可靠随机纹理协议：宿主若把未绑定 sampler 读成零，偏移会退化为固定 (0.5,0.5)；其他宿主行为不能保证。主路径只使用最近平方距离 .x。

**5. 十五实例循环决定发生器总成本。** 每轮在 mainImage 先调用 2 次 rndf，进入 lens 后再调用 5 次，共 105 次 Wang hash；此外有 15 次外部噪声读取、135 次未绑定读取、255 次 jb3 迭代和 75 次环循环。rot 与 ring 都会单位化二维向量，中心零向量同样没有保护。由 iFrame 构造的局部种子 r 和由 iMouse 算出的 mouse 都未参与输出，所以实际动画只由 iTime 驱动。Buffer 写 (col,1)，没有初始化分支、耗散、历史读取或停止条件。

**6. 150 点核是空间高亮加权 gather。** 复用[当前帧屏幕空间加权邻域 Bloom](../公共逻辑/当前帧屏幕空间加权邻域Bloom.md)的邻域读取骨架，但本例没有 bright-pass、没有中心回加，权重为逐通道 bok=c^4，输出为 sum(c^5)/sum(c^4)。采样半径 m=i*0.01、角度 2π*0.61803398875*i，再乘 dist=length((2uv-1)*5)；固定 150 次，无提前退出，最外点约离中心 10.5 像素，中心则 150 次读同一 texel。Image 采样器是 linear+clamp、无 mipmap。源码 vec3 s 未初始化，某通道全黑时 div 又为 0，结果可能是未定义值或 NaN。

**7. 径向层每像素执行 60 次 Buffer 读取。** 复用[屏幕空间径向加权回采样](../公共逻辑/屏幕空间径向加权回采样.md)，但本例在像素空间从当前点向屏幕外侧取样，20 轮每轮分别读取 R/G/B，共 60 次纹理调用；红蓝另沿径向偏移正负 3.4%，拖影与色差同时产生。越出 0..1 的 UV 由 clamp 固定到边缘 texel。累计值除以 16 而非 20，常量输入会放大 1.25 倍。vec3 rad 也未初始化。另有一次 alpha 读取到死变量 off，故 Image 总计 150+60+1=211 次 Buffer 读取，其中 210 次影响设计意图。

**8. 显示链掩盖数值问题并主动改写曝光。** 邻域与径向结果先钳制，再做 1-exp(-1.3*col)；a=vec3(-0.1,-0.1,0) 使 mix 对 R/G 外插，不是常规 0 到 1 混合。随后平方根、logistic、pow(1.5)*1.8、ACES 和 gamma 压缩高光。未调用的 blur 虽有 10×10=100 tap，但无运行成本。按同分辨率统计，全链为 Buffer 的 150 次请求加 Image 的 211 次读取，共 361 次源码级纹理操作，其中 135 次指向未绑定通道。

### 难点效果怎样形成

最终观感分四层：Buffer A 的点/环/盒给出骨架，jb3 与 Voronoi 加细碎结构，150 点高亮 gather 把亮点变成软斑，60 次径向 RGB 回采样再把它拉成中心爆发；多段非线性曲线压住过曝。它看起来像“反馈分形持续积累”，实际没有历史状态，Buffer A 每帧从头计算，Image 只消费当前帧。

删掉 blur2 后，Buffer 的环、分形点和径向 RGB 射线仍在，但大面积柔软光斑与高亮占优的散景消失；保留 blur2 而删掉 20 轮径向循环，彩色软斑仍在，贯穿中心的射线和强色分离明显退化。把这里的空间 gather 换成 The Eye 的时间超采样，只会平均发生器在不同时间的状态，不会把单帧亮点扩散到邻域；反向用空间卷积替代时间重算，也无法形成运动相位覆盖。

## 其他信息

### 可复用技巧

- 复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。
- 黄金角螺旋采样适合做高质量散布 blur/bokeh。
- 径向 RGB 偏移采样能快速做强烈 chromatic aberration。
- 保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

### 局限

- 原始描述和标签几乎无信息，语义分类只能依赖源码和截图。
- Buffer A 里大量函数是实验残留，可读性和可复用性较弱。
- 后处理非常重，150 次 blur 加 20 次径向采样成本高。

### 教学拆解建议

- 前端源码入口应标注当前主路径是 `lens` 和 Image 后期，避免读者误以为所有 DE 函数都参与主效果。
- 可作为“实验草稿型 shader 如何阅读”的案例：先找 main path，再判断未使用/弱使用函数。
- 教学书中可放到 postprocess/color grading 章节，而不是纯分形章节。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：空间重复、镜像、折叠与分形距离估计、多 Pass 管线、反馈 Buffer 与时间累积、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：案例样本。

学习说明：

一个实验性 buffer 光斑/分形后处理 shader。Buffer A 混合随机 lens、ring、Voronoi 和分形距离项生成高能图案；Image pass 再用大半径 bokeh blur、径向 RGB 分离和 ACES tonemap 做成彩色爆发效果。

学习要点：
- 复杂抽象图可以把“图案发生器”和“镜头后期”拆成两个 pass。
- 黄金角螺旋采样适合做高质量散布 blur/bokeh。
- 径向 RGB 偏移采样能快速做强烈 chromatic aberration。
- 保留多个未使用 DE 函数时，文档要标出当前主路径，避免误判代码重点。

练习方向：
- 第一阶段做 shader archaeology：从 `mainImage` 真实调用链出发，标出当前真正参与画面的主路径，把未使用或弱使用的 DE、fold、Voronoi 函数临时折叠或注释到阅读笔记里。目标是训练实验草稿型 shader 的阅读方法。
- 第二阶段只保留 Buffer A 的图案发生器。关闭 Image pass 的大半径 blur、径向色差和 tone mapping，只输出干净的 lens/ring/Voronoi/分形光斑底图，确认底层抽象图案本身的结构。
- 第三阶段逐步加回 Image 后期。先加普通 blur，再加黄金角螺旋散布 bokeh，再加径向能量扩散，最后加 RGB 分离和色调映射。每加一层都保存中间截图，区分图案发生器和镜头后期的贡献。
- 第四阶段实现黄金角螺旋采样的散布 blur。比较 32、80、150 次采样的质量、噪点、采样花纹和性能；再调采样半径，观察能量扩散如何从轻微柔化变成强烈爆发。
- 第五阶段拆径向 RGB 偏移。把红、绿、蓝三个通道沿中心方向使用不同偏移单独采样，调试偏移半径、方向和权重，观察它如何从轻微镜头色差变成迷幻后期。随后加入曝光、sigmoid、ACESFilm 和 gamma，控制高亮不过曝。
- 最后把它归入 postprocess/color grading 与实验图案发生器章节，而不是纯分形或完整几何场景。学习卡应明确主路径、重后期成本和残留函数状态，避免读者被复杂命名误导。
- 增加调用链审计面板。从 Buffer A `mainImage` 到 `lens`，再到 Image pass 的 `blur2`、径向 RGB 采样、tonemap，列出真实执行路径和未进入主路径的残留函数。
- 做后期剥离图。Raw Buffer A、普通 blur、黄金角 bokeh、径向 RGB split、曝光/sigmoid、ACES/gamma 六栏并排，说明最终观感主要由镜头后期塑形。
- 建采样成本仪表。150 点 blur、20 次径向采样、AA/随机 offset 分别统计采样次数和视觉收益，帮助判断可否移植到实时前端。
- 做残留函数分类。DE/fold/Voronoi/ring 旧函数按“主路径、辅助路径、实验残留、未知”标记，形成 shader archaeology 阅读笔记。
- 前端展示建议：提供 callgraph browser、postprocess layer peel、sample-count profiler、residual-function tags、color-grading toggles 和“实验草稿型 shader”标签。

### 二次复查记录

Playing around shader 应放在“实验性图案发生器 + 强镜头后期”的分支。它不像命名清楚的场景 shader，有大量分形 DE、fold、Voronoi 和 ring 函数残留；当前有效主线是 Buffer A 生成高能 lens/ring/分形光斑，Image pass 用大半径 blur 和径向色散把它压成彩色爆发。

Buffer A 的 `lens` 是学习重点：它把 ring、box、分形项、Voronoi 点亮和纹理反馈混在一个局部图案函数里。`mainImage` 对 15 个随机 offset 做旋转和 lens 累加，因此中心和周边会出现像眼睛、光环、粒子喷发的结构。那些更复杂的 DE 函数虽然存在，但不是当前视觉路径的唯一核心。

Image pass 才真正决定最终观感。`blur2` 用 150 次近似黄金角散布采样做 bokeh/能量扩散；随后 20 次沿中心方向采样，并对 RGB 使用不同偏移，制造强烈 chromatic aberration。最后指数曝光、smoothstep、sigmoid、ACESFilm 和 gamma 把亮度压进屏幕范围。教学上它适合说明“后期可以把普通抽象图案变成强镜头效果”，但也要指出成本很高。

### 质量审计记录

审计结论：这篇应归入 experimental generator-plus-postprocess / bokeh blur and chromatic aberration / shader archaeology reading case。它不是干净的分形章节核心样例，而是“草稿型抽象图案如何被镜头后期塑形”的案例。

教学手册中建议分两 pass 讲：Buffer A 虽然保留大量 DE、fold、Voronoi 函数，但当前视觉主路径是 `lens` 与 15 个随机 offset 的旋转累加，生成 ring、box、分形光斑和高能粒子；Image pass 才决定成片风格，`blur2` 用 150 次散布采样做大半径能量扩散，随后 20 次中心径向 RGB 分离制造强 chromatic aberration，再经曝光、sigmoid、ACESFilm 和 gamma 压进屏幕。

质量边界：源码未见明确许可证，原描述与标签信息弱。文档应明确哪些函数是主路径、哪些更像实验残留；它的后期成本很重，不适合作为轻量实时模板。学习价值在阅读方法：先追 `mainImage` 真实调用链，再判断命名复杂的函数是否真的参与最终画面。
