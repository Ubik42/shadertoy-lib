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
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标位置：二维位置，归一化后控制相机旋转
输出
    最终颜色：RGBA，显示空间
核心数据
    九个运动偏移：三维位置数组，世界空间；每帧由解析正弦轨迹重建
    相机射线：起点为三维位置、方向为单位方向，世界空间
    合并距离：非严格有符号距离近似，世界单位
    当前采样点：三维位置，世界空间
    三向可见度：三个非负权重，分别调制环境光、直射光和反射

关键子过程
    函数 f查询九体平滑合并距离(世界点: 三维位置<世界空间>, 运动偏移: 三维位置数组<世界空间>) -> 距离<非严格有符号近似>:
        合并距离 = 1024
        对 每个运动偏移，共 9 个:
            局部点 = 世界点 + 运动偏移
            盒形距离 = max(abs(局部点).x, abs(局部点).y, abs(局部点).z) - 1
            球形距离 = length(局部点) - 1
            [1] 候选距离 = 2 * 球形距离 - 盒形距离
            [2] 合并权重 = smoothstep(-1, 1, 合并距离 - 候选距离)
            合并距离 = f按权重折叠候选距离(合并距离, 候选距离, 合并权重)
        返回 合并距离

顶层流程
    对 对象编号 从 0 到 8:
        九个运动偏移[对象编号] = f计算对象三频正弦偏移(时间, 对象编号, 振幅=1.3)
    屏幕坐标 = f把像素转为长宽比校正坐标(当前像素, 屏幕尺寸)
    相机射线 = f建立鼠标旋转与广角畸变射线(屏幕坐标, 鼠标位置)
    当前采样点 = 相机射线.起点
    [3] 最多循环 33 次:
        表面距离 = f查询九体平滑合并距离(当前采样点, 九个运动偏移)
        当前采样点 += 0.7 * 表面距离 * 相机射线.方向
        如果 表面距离 < 0.04 或 表面距离 > 4: 结束循环
    如果 表面距离 < 0.5:
        表面法线 = f用四次场查询估计前向差分法线(当前采样点, 间距=0.1)
        反射方向 = reflect(相机射线.方向, 表面法线)
        [4] 三向可见度 = f分别沿法线灯向和反射方向做四步遮蔽(当前采样点, 表面法线, 固定灯向, 反射方向)
        场景颜色 = f合成环境漫反射与背景反射(表面法线, 反射方向, 三向可见度, 时间)
    否则:
        场景颜色 = f生成方向性噪声背景(相机射线.方向, 时间)
    最终颜色 = f应用对比度颗粒暗角与综合色调(场景颜色, 屏幕坐标)
    输出 (最终颜色, 1)
```

### 逻辑梳理

一句话心智模型：先让九个球盒混合体沿正弦轨迹运动并软融合，再用低预算射线步进找到团块表面，最后用三向遮蔽和背景反射塑造光泽。

1. **重建九个运动中心。** 时间和对象编号经过三组不同频率与相位的正弦，产出九个世界空间运动偏移；它们每帧解析生成，不读取纹理或上一帧。下一步用同一组偏移查询所有候选体，动画成本和对象数线性相关。
2. **生成单个 hexa-ball 距离。** 每次场查询拿到世界点和一个运动偏移，同时计算盒形距离与球形距离，再外推为 `2*sphere-box`，产出轴面较平、斜向鼓起的非严格距离近似。这个形状是后续软融合的基本单元，也说明步进不能完全信任其距离幅值。
3. **顺序软合并九个候选。** 当前合并距离与新候选的差值经过 `smoothstep(-1,1,...)`，产出选择权重并按代码顺序折叠为单个场景距离。相邻体由此连成葡萄状团块，但结果会受顺序影响且没有材质标识。
4. **建立相机并欠步进。** 像素和鼠标产出旋转后的世界空间射线，射线 z 分量先加入广角畸变；随后以 `0.7` 倍场景距离推进，产出最终采样点和末次距离。循环在距离小于 `0.04`、大于 `4` 或完成 33 步时结束，缩步提高稳定性但增加查询次数。
5. **估计表面方向与三向可见度。** 末次距离小于宽松阈值 `0.5` 时，当前点经中心和三个正轴查询产出法线，再沿法线、灯向、反射方向各做 4 次遮蔽步进，产出三份可见度。它们分别控制环境、漫反射和反射，命中像素因此额外执行 16 次距离查询。
6. **合成 glossy 团块与背景。** 表面法线、三向可见度和反射方向共同产出粉红物体色，反射项复用方向性蓝色程序背景；未命中像素直接使用该背景。最后的对比度、颗粒、暗角和综合色调产出显示颜色，使简单隐式体呈现早期 demoscene 光泽。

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
