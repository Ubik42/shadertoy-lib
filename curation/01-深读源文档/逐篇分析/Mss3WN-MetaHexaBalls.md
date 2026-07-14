# MetaHexaBalls

```yaml
id: Mss3WN
name: MetaHexaBalls
author: mu6k
source_url: https://www.shadertoy.com/view/Mss3WN
local_folder: assets/love-top-1000/000182-Mss3WN-MetaHexaBalls
render_sample: artifacts/render-samples/Mss3WN-MetaHexaBalls.png
deep_status: reviewed_visual_and_code
```

## 简介

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

## 视觉理解

截图是蓝灰背景中的一组三团粉红/紫红色 glossy blobs，像许多圆润球体融在一起形成的 metaball 雕塑。背景有柔和高光带，物体表面带反射、遮蔽和轻微噪声。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::距离场方向可见度步进
函数 f场景距离(世界点, 九个运动偏移):
    合并距离 = 1024
    对 每个运动偏移，共 9 个:
        局部点 = 世界点 + 运动偏移
        盒形距离 = f最大分量(f绝对值(局部点)) - 1
        球形距离 = f长度(局部点) - 1
        [1] 候选距离 = 2 * 球形距离 - 盒形距离
        [2] 合并权重 = f平滑阶跃(-1, 1, 合并距离 - 候选距离)
        合并距离 = f插值(合并距离, 候选距离, 合并权重)
    返回 合并距离
函数 f主图像(像素坐标):
    对 对象编号 从 0 到 8:
        运动偏移[对象编号] = 1.3 * f三频正弦轨迹(时间, 对象编号)
    屏幕坐标 = f长宽比归一化(像素坐标)
    相机位置, 射线方向 = f按鼠标旋转并加入镜头畸变(屏幕坐标)
    当前位置 = 相机位置
    [3] 最多循环 33 次:
        表面距离 = f场景距离(当前位置, 运动偏移)
        当前位置 += 0.7 * 表面距离 * 射线方向
        如果 表面距离 < 0.04 或 表面距离 > 4: 结束循环
    如果 表面距离 < 0.5:
        法线 = f四次距离查询法线(当前位置, 0.1)
        反射方向 = f反射(射线方向, 法线)
        [4] 三向可见度 = f分别四步查询遮蔽(当前位置, 法线, 灯向, 反射方向)
        颜色 = f合成环境漫反射与背景反射(法线, 反射方向, 三向可见度)
    否则: 颜色 = f程序背景(射线方向, 时间)
    颜色 = f对比度颗粒暗角与综合色调(颜色, 屏幕坐标)
    返回 (颜色, 1)
```

### 逻辑梳理

1. 这是无输入通道、无反馈的单 Image Pass；每帧先用三组不同频率与对象相位的正弦，为 9 个隐式体写入全局 `bpos`。
2. 每个候选体同时计算无圆角盒距离和球距离，但并非在两者之间普通插值，而是外推成 `2*sphere-box`，得到轴面较平、角部鼓起的 hexa-ball。
3. 九个候选按代码顺序用 `smoothstep(-1,1,d-nd)` 折叠进当前距离，使相邻体在约 2 个距离单位的过渡带内软化融合，形成三团葡萄状轮廓。
4. 鼠标旋转相机，射线 z 分量还减去半个自身长度形成广角畸变；随后以 0.7 倍距离最多推进 33 次，降低非严格距离场跨过表面的风险。
5. 命中后用中心加三个正轴偏移重建法线，并沿法线、灯向和反射方向各执行 4 次距离查询，分别调制环境、漫反射和反射可见度。
6. 蓝色程序背景既服务未命中像素，也沿反射方向映入粉红物体；综合色调、颗粒和暗角最后把简单距离体处理成早期 demoscene 的 glossy 质感。

### 关键算法

**1. hexa-ball 候选不是球盒中间值。** `shape0=max(abs(np))-1` 是盒形距离，`shape1=length(np)-1` 是球距离，而源码 `shape0+(shape1-shape0)*2` 化简为 \(d_h=2d_{sphere}-d_{box}\)。系数 2 已越过球端，是外推而非 `mix` 区间内插值：轴附近两者接近，斜向上球距离增长更快，减去盒距离后形成鼓起而仍带平面的轮廓。`np=p+bpos[i]` 表示实际中心位于 `-bpos[i]`。把系数降到 1 会退成球，降到 0 会退成无圆角盒；继续增大则距离更不保守，步进更易漏交。

**2. 顺序折叠的平滑选择。** 每轮权重为 \(w=smoothstep(-1,1,d-d_h)\)，再做 `d=mix(d,d_h,w)`。新候选明显更近时 `w` 接近 1，明显更远时接近 0，差值落在 `[-1,1]` 时两者平滑过渡。这不是标准多项式 smooth-min，也不是传统 metaball 势函数等值面；结果会受九个候选的折叠顺序影响，且没有同步传播对象 ID。一次 `dist` 固定评估 9 个候选，平滑带扩大时融合更软，但团块体积与局部凹陷更难控制。

**3. 低预算非严格距离步进。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)的骨架，本例最多 33 次 `dist`，每次步长为 `0.7*dd`；以 `dd<0.04` 视为接近表面，或以 `dd>4` 提前判远，耗尽步数后也离开循环。着色条件却放宽到最终 `dd<0.5`，所以某些未达到 0.04 的近表面样本仍会被着色。0.7 缩步适应前述外推与顺序混合的非保守性，代价是需要更多步数；增加对象数会按“步数 × 对象数”线性增成本。

**4. 三个方向共用四步遮蔽。** 本例是[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)的固定样本变体。`normal` 先查中心距离，再查 x/y/z 三个正偏移，总计 4 次 `dist`。命中后 `occlusion` 分别以法线、固定灯向、反射方向调用，每次先跨出 1 个方向单位，再固定查询 4 次且没有距离上限或提前停止，共 12 次 `dist`；因此一个命中像素在主步进之外再做 16 次距离查询，最坏总计 49 次 `dist`、441 次 hexa-ball 候选评估。三份结果分别进入 ambient、diffuse 和 reflection 项；反射亮度 `pow(dot(d,r)*.5+.5,2)` 只是视角权重，并非物理 Fresnel。

### 难点效果怎样形成

葡萄般团块由“九条正弦轨迹 + 外推 hexa-ball + 顺序平滑折叠”决定；圆润 glossy 读感再由较粗的差分法线、三向遮蔽和蓝色背景反射建立。背景中的亮带是 `noise` 与 `pow(qq,32)` 生成的程序环境，被反射到物体上后才显得像真实环境照明；没有屏幕空间 Bloom，也没有传统 metaball 势场求等值面。

可验证删层是把 `background(r)*os*reflectance*.7` 从 `object_material` 删除：九体运动、融合轮廓、粉红底色、环境遮蔽和漫反射都保留，但表面的蓝白长条高光消失，体积感明显变钝。若进一步把平滑权重替换为硬 `min(d,nd)`，单体 hexa-ball 形状仍在，相邻体的软连接会退化成清晰交线，葡萄团块不再像连续融化体。

## 其他信息

### 可复用技巧

- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

### 局限

- License 是 CC BY-NC-SA 3.0，后续商用/再分发要过滤。
- `dist` 的混合方式是视觉近似，不是严格物理 metaball field。
- 固定 9 个对象和 33 步 marching，扩展性有限。

### 当前代码阅读（旧）

单 Image pass。代码声明 `object_count = 9`，每帧用不同频率的 sin 把 9 个 metaball 位置写入 `bpos`。`dist` 对每个位置同时计算近似 box 形和 sphere 形，使用 `smoothstep(-1, 1, d-nd)` 在候选距离之间平滑混合，得到介于 hexa/cube 和 ball 之间的 MetaHexaBalls。

渲染是 33 步 raymarch。命中后 `normal` 差分法线，`object_material` 计算环境、漫反射和反射：`occlusion` 沿法线、光线和反射方向各走几步估计可见度，背景函数提供蓝色条带反射。鼠标可旋转相机。

### 教学拆解建议

- 标签建议：metaball-like、smooth distance blending、hexa ball、raymarch、directional occlusion、NC-SA。
- 可与传统势场 metaballs 对比，说明这里的混合是距离层面的视觉近似。
- 手册中应指出 `occlusion(p,n/light/r)` 分别服务环境、阴影和反射。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / SDF 基元、布尔组合与 Raymarching。辅助关联：法线、阴影、AO 与基础光照、相机射线与解析几何求交。难度 3，定位：核心样本。

学习说明：

一个早期 metaball/hexa-ball raymarch demo。它让 9 个介于圆球和方盒之间的隐式体随时间运动，并用简化 AO、漫反射和环境反射做出 glossy 团块。

学习要点：
- metaball 不一定要用传统势场，也可以对多个距离形状做 smooth min / smoothstep 混合。
- 低步数 AO 可以分别用于 ambient、diffuse shadow 和 reflection occlusion。
- 背景色函数参与反射，能让简单物体看起来更有环境。
- 鼠标旋转相机是检查隐式体三维结构的低成本交互。

练习方向：
- 第一阶段研究单个 hexa-ball。用一个静止点同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，调混合/外推参数，显示距离切片和 silhouette。先明确它是方盒与圆球之间的距离近似，不是传统势场 metaball。
- 第二阶段扩展到多个运动体。加入 9 个由不同频率 sin 驱动的位置，分别显示每个候选距离、当前最小距离和对象 id。观察运动团块何时接近、分离和融合，确认融合顺序不是由全局势能场控制。
- 第三阶段比较混合方法。用 `smoothstep(-1,1,d-nd)` 在当前最小距离和新候选距离之间平滑切换，并与传统势场 metaball、smooth min、硬 min 三种版本对照。记录轮廓连续性、体积守恒错觉和局部凹陷差异。
- 第四阶段补基础材质。命中后加入差分法线、背景反射、Lambert 漫反射和简单高光，先得到可读 glossy blob。再让背景色函数参与反射，观察简单隐式体如何因为环境反射显得更有体积。
- 第五阶段拆 occlusion。分别沿法线、光线和反射方向做低步数 `occlusion()`，输出 ambient visibility、diffuse shadow、reflection visibility 三张图。练习重点是理解同一近似遮蔽函数在不同方向上服务不同材质项。
- 第六阶段写复用边界。固定 9 个对象、33 步 march 和近似遮蔽适合 compact demoscene 教学；若要大量 metaballs、可控造型或生产材质，应换成更清晰的 field blending、smooth-min 结构或空间加速。
- 增加 primitive blend inspector。单个 object 的 box-like 距离、sphere 距离、hexa-ball 候选距离、当前最小距离和 `smoothstep` 混合权重逐项显示。
- 做 metaball 方法对照。硬 min、smooth min、传统势场等值面、本文距离平滑切换四版比较轮廓融合和局部凹陷。
- 建九体运动轨迹面板。显示 9 个 `bpos` 的正弦频率、当前位置、候选距离贡献和当前主导 object id。
- 做三方向 occlusion 查看器。normal、light、reflection 三个方向的步进遮蔽分别输出，解释 ambient、diffuse shadow、reflection visibility 的来源。
- 前端展示建议：提供 hexa-ball blend inspector、metaball-method compare、object-motion scrubber、occlusion-direction tabs、CC BY-NC-SA badge 和“视觉近似非传统势场 metaball”提示。

### 二次复查记录

这条应放进“隐式体混合与早期 demoscene raymarch”章节。它并不是经典 metaball 势函数求等值面，而是对 9 个运动 primitive 的距离做视觉混合：每个物体同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再把两者外推成介于 hexa/cube 和 ball 之间的形状，最后用 `smoothstep(-1,1,d-nd)` 把当前最小距离平滑切到新候选距离。

渲染链路很紧凑。`bpos` 用不同频率的 sin 生成 9 个点的位置；raymarch 只有 33 步，步长乘 0.7 提高稳定性；命中后 `normal` 用差分估计，`occlusion` 沿法线、灯光和反射方向分别少量步进，提供 ambient、diffuse shadow 和 reflection occlusion 三种可见度。

教学中应强调这是“用距离混合得到 metaball 观感”的工程化小技巧。背景函数参与反射，因此简单粉色团块会显得 glossy。源码为 CC BY-NC-SA 3.0，知识库中保留学习分析和来源即可，不作为自由复用模板。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA distance-field blending / metaball-like hexa primitives / compact demoscene raymarch material。它不是传统势场 metaballs，而是距离函数层面的视觉平滑切换。

教学手册中建议把 `dist` 作为核心：9 个 `bpos` 用不同频率正弦运动；每个点同时计算 box-like `max(abs(np))-1` 和 sphere `length(np)-1`，再外推成介于方盒和圆球之间的 hexa-ball 候选距离。当前最小距离与新候选距离通过 `smoothstep(-1,1,d-nd)` 混合，所以 blobs 看起来能融合，但数学上不是同一个连续势函数等值面。命中后 `occlusion(p,n)`、`occlusion(p,light)`、`occlusion(p,r)` 分别控制环境、漫反射阴影和反射可见度。

质量边界：源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。固定 9 个对象、33 步 marching 和近似 occlusion 适合早期 raymarch 教学；扩展到大量物体或可控造型时应改用更清晰的 smooth-min、field blending 或空间加速结构。
