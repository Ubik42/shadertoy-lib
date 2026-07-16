# Then and Before - PC4k by Altair

```yaml
id: 3ddGzn
name: Then and Before - PC4k by Altair
author: KK
source_url: https://www.shadertoy.com/view/3ddGzn
local_folder: assets/love-top-1000/000275-3ddGzn-Then_and_Before_-_PC4k_by_Altair
thumbnail: assets/love-top-1000/000275-3ddGzn-Then_and_Before_-_PC4k_by_Altair/thumbnail.jpg
render_sample: artifacts/render-samples/3ddGzn-Then_and_Before_-_PC4k_by_Altair.png
deep_status: reviewed_visual_and_code_pc4k_timeline_madtracing_deep
```

## 简介

一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 `map` 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demoscene 时间线压缩、多场景 SDF 复用、单 buffer 渐进渲染，以及“音乐时间线作品为什么不能只看一张随机截图”。

## 视觉理解

缩略图是黑白灰的 PC 4k intro 废墟城市：两侧破损高楼像被雾吞没，中央悬浮着黑色几何核心，天空有厚重云层，地面有水坑/破碎地貌，画面带上下遮幅。它不是一个静态城市 shader，而是 demo scene 的“时间线切片”：森林、城市、毁灭、水面、黑色核心等场景会按音乐推进切换。

本地截图偏暗，只能作为管线可运行证明。真正的视觉判断要结合缩略图和源码中的 `SCENES` 时间表，因为这个作品的亮度、构图和主体会随片段变化，单帧很容易落在暗场或过渡段。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::随机积分的跨帧累积与历史有效性
引用 公共逻辑::反馈状态生命周期

输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    帧间隔：标量，单位=秒
    Buffer A 历史：上一帧同像素 RGBA 状态，iChannel0 自反馈
    musicstream：iChannel1 外部音频输入，已配置但 GLSL 从未采样
输出
    Image 颜色：RGBA，当前帧 Buffer A 的原样显示结果
核心数据
    场景位掩码：16 位标识，各 bit 控制场景类型、相机、核心、水面、毁灭和转场
    段落进度：标量，范围=0..1，由绝对时间和当前 duration 得到
    场景记录：记录<距离估计, 材质或发光强度, 色偏>；距离是程序距离估计，不保证严格 SDF
    主射线距离、辅助距离、次级距离：非负预期的射线参数；源码没有最远距离或负步进保护
    Buffer A 状态：当前帧 RGBA 与上一帧同像素颜色的 EMA；没有重投影和历史有效性标识

Pass/模块依赖
    Common：提供场景表、位掩码解释、噪声和距离函数
    Buffer A：读取上一帧 Buffer A，生成当前随机渲染并做同像素反馈混合
    Image：读取当前帧 Buffer A，原样输出；不做 tone mapping、gamma 或样本归一化

函数 f查询位掩码场景距离与载荷（源码 map）(
    世界点: 三维位置<世界空间>,
    场景位掩码: 16 位标识,
    段落进度: 标量<0..1>
) -> 场景记录<距离估计, 材质或发光强度, 色偏>
    [1] 固定计算四层噪声、天空和地表候选，再按位选择森林藤蔓、城市 lattice、核心形体与水面
    以最近距离同步携带材质和色偏，并用四级嵌套 Voronoi 距离差按毁灭半径改写载荷

顶层流程
    Buffer A：
        [2] 按固定比例把时间换成导演时间，逐项减去 SCENES 的 duration，得到当前场景位掩码与段落进度
        保留源码死数据：SCENE 的 sceneId 分量和局部 istim 不参与输出；musicstream 也不参与导演状态
        由位掩码和段落进度计算相机距离、毁灭半径、光方向与逐像素随机种子
        如果像素位于 y<=0.11 或 y>=0.89 的遮幅区：当前 Buffer A = 黑色，不混合历史
        否则：
            主射线距离 = 随机首偏移；辅助距离 = 0；当前颜色 = 黑色
            [3] 最多 100 次主循环：
                主点 = 相机起点 + 主方向 * 主射线距离
                主记录 = f查询位掩码场景距离与载荷(主点, 场景位掩码, 段落进度)
                主射线距离 += 0.45 * 主记录.距离估计
                如果距离估计 < 0.005：按负色偏规则累加命中发光并停止
                否则沿每轮重新扰动的近光方向查询辅助记录，累加主点与辅助点发光载荷
            保留源码未命中语义：没有最远距离；100 次耗尽后仍使用最后主点和主记录继续着色
            主点法线 = 由主点和三个负轴偏移处的场景距离估计得到
            次级距离 = 1
            [4] 固定 50 次次级循环：每轮重新混合反射与随机半球方向，从同一主点按累计距离采样场景，只累加发光载荷且不检测命中
            当前颜色 = clamp(累计颜色, 0, 1)，再应用锐入、锐出和暗场位掩码
            历史权重 = pow(0.0001, 帧间隔)
            [5] 当前 Buffer A = mix(当前颜色.xyzz, 上一帧 Buffer A 同像素 RGBA, 历史权重)
            保留源码历史语义：首帧、跳播、分辨率变化和场景切换都没有重置，也没有运动重投影
    [6] Image 颜色 = 线性采样当前帧 Buffer A，并原样输出
```

### 逻辑梳理

一句话心智模型：绝对时间先从位掩码表选出一个导演段落，单像素再以主射线和随机次级采样收集程序发光，最后用无重投影的 Buffer A 自反馈压低闪烁并保留拖尾。

1. **建立反馈 Pass 协议。** Common 提供场景表和程序函数，Buffer A 读取上一帧同像素颜色并写当前帧，Image 再原样显示当前 A。该协议让随机采样可跨帧平滑；绑定的 musicstream 没有任何 GLSL 读取，因此声音和外部音频可用性都不影响画面。
2. **把绝对时间译成导演状态。** 时间按固定比例换算后依次消耗 duration，产出当前位掩码与 0..1 段落进度，下一步据此控制相机、场景类型、核心、水面、毁灭和转场。`SCENE` 的 sceneId 与局部 `istim` 是死数据，视觉只由 duration、bitmask 和绝对时间决定。
3. **让一次场景查询同时返回几何和载荷。** 已有位掩码后，`map()` 固定计算四层噪声与基础天空/地表，再按 bit 合并森林、城市、核心及毁灭效果，产出距离估计、材质或发光强度和色偏。最近距离与载荷同步替换，使后续主射线可以一边推进一边直接积累发光，但每次查询成本较高。
4. **沿主射线收集首层结果。** 相机射线从随机小偏移开始，最多 100 次按 `0.45*d` 推进；未命中轮次还沿每轮变化的近光方向做辅助查询，产出首层累计颜色和最终主点。辅助距离与变化方向不构成连续射线；主循环也没有最远距离，预算耗尽后仍继续使用最后样本，这是源码的未命中边界。
5. **围绕最终主点补次级发光。** 无论主循环是否真正命中，最终点都通过三次额外查询估算法线，再固定进行 50 次随机方向采样，产出额外发光。每轮方向都从同一主点重抽且没有命中停止，因此它是粗糙反射式邻域采样，不是多次反弹路径追踪；满预算单像素场景查询成本很高。
6. **用同像素历史稳定随机结果。** 当前累计色应用转场位后，以 `pow(0.0001, iTimeDelta)` 为旧帧权重和上一帧 Buffer A 混合，产出当前状态。它没有首帧、跳播、分辨率或场景切换重置，也没有运动重投影，所以能抑制噪声，同时会在快速镜头和转场中保留残影。
7. **原样显示当前状态。** Image 接收当前帧 Buffer A 并直接输出，不做 tone mapping、gamma、样本计数除法或额外合成。上下遮幅已在 Buffer A 写黑，最终画面的形状、发光和拖尾全部由前述导演、采样与反馈链共同决定。

### 关键算法

**1. `map()` 把距离与程序载荷绑定。** `dmin()` 只有在距离更近时才同步替换 `(materialOrLight,colorBias)`，使森林 `vines`、城市 `lattice`、核心和天空共享一个命中协议。四层 `noise()` 每次必算，毁灭的四级 `vcore()` 也不受分支跳过；压缩写法以固定高成本换取位掩码复用。色偏既参与 RGB 变换，也用负值标记主命中发光。

**2. Bitmask 场景表是确定性导演状态。** `stim≈0.23*iTime` 依次消耗 duration，`.y` 的 16 个 bit 同时控制相机距离、场景类型、核心、水面、毁灭、暗场和锐入锐出。musicstream 不参与状态求值，所以视觉按绝对时间独立运行；`SCENES` 的 sceneId 和局部 `istim` 不影响输出。

**3. 主 march 同时做首命中与非物理辅助积累。** 最多 100 轮，主距离以 `QNs=.45` 缩放，`m1.x<.005` 唯一提前停止；没有最远距离。未命中轮次会再查一次 `map(pos2)`，但 `t2` 的累计距离与每轮变化的随机方向组合，不构成同一条连续射线。命中轮还按剩余迭代数 `QN-i` 放大发光，因此早命中更亮。

**4. 法线和 50 次次级采样围绕最终主点展开。** 法线使用当前位置加三个负轴偏移的距离，共 3 次额外 `map()`；之后 50 轮每轮从反射到随机半球之间重选方向，只累计 `m2.y>1` 的发光载荷且没有命中停止。满预算时单像素最多调用 `map()` 253 次。删除这 50 轮后，主场景、天空和主循环发光仍在，但粗糙反射式的外围亮度与次级发光会明显减少。

**5. 自反馈是随帧间隔变化的同像素 EMA。** 它对应[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)和[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的固定权重分支：`new=mix(current,old,pow(.0001,dt))`，常见 60 FPS 下旧帧权重约 0.86。没有重投影和重置，镜头与场景一直运动，因此这是带拖尾的时域平滑，不是样本和/计数平均。删除反馈后几何不变，但随机方向会逐帧闪烁，快速转场则不再保留旧段残影。

**6. Image 是纯显示协议。** Image 对当前 Buffer A 做一次线性采样后直接输出，不除样本数、不做 gamma 或额外合成。上下遮幅已经由 Buffer A 写黑；若将 Image 错接上一帧 Buffer，会平白增加一帧延迟。

### 难点效果怎样形成

- **多场景复用层**：同一套噪声地表、重复操作与载荷返回被位掩码切成森林、城市、水面和毁灭片段，复杂度主要来自状态组合而非独立场景文件。
- **废墟细节层**：城市的双尺度 lattice 与盒体边界相交，毁灭 Voronoi 再直接改写最近材质，形成破损楼体和侵蚀边缘。
- **电影化亮度层**：100 步主 march 把天空、发光和辅助方向样本混到一起，50 步次级环再补发光，灰阶高光并非标准 BRDF 积分。
- **时域层**：EMA 把每帧随机样本和运动镜头拖成稳定雾感。将 `iTimeDelta` 设为较大值会降低旧帧权重、画面更敏捷但更噪；设为 0 则完全输出旧帧，当前渲染被冻结。

## 其他信息

### 可复用技巧

- 复杂 demo 场景可以用 bitmask 时间表驱动，而不是为每个镜头写独立 shader。
- `map` 返回距离以外的材质/发光信息，能让 march 循环同时处理几何和叙事状态。
- `lattice(rep(q,r))` 是压缩城市/楼体网格的有效写法，适合表达破损结构。
- Voronoi 距离差可用作毁灭边界、裂解半径或材质切换 mask。
- 多段 sampling loop 能在少量代码里混合 raymarch、体积感和粗糙反射，但需要时间反馈稳定噪声。
- 对音乐时间线 shader，知识库应记录“推荐抽帧时间点”，否则前端预览容易误导学习者。

### 局限

- musicstream 没有本地化时，无法完整验证原音乐时间线与 Shadertoy 播放体验。
- 本地样张偏暗，不能代表全部片段；需要按 `SCENES` 分段抽帧才公平。
- 代码为 PC 4k intro 压缩风格，变量短、bitmask 多，直接复用成本高。
- 这不是通用城市生成系统，建筑、藤蔓、核心和毁灭都服务于固定 demo 时间线。
- 单 buffer feedback 和随机采样依赖帧历史，截图/seek 可能出现噪声、残影或暗场。

### 原代码阅读

这是 Common + Buffer A + Image。Image pass 只是显示 Buffer A；Common 放场景时间表、噪声、Voronoi、lattice、重复和 vines；Buffer A 用这些工具渲染压缩的多场景 intro。理解它时不要按“一个场景一个 shader”想，而要按 demoscene 的压缩思路想：一套可复用 `map` 函数，被几十个 bitmask 组合成森林、城市、岩石、水面、毁灭和黑色核心。

- Common 顶部用 bitmask 注释定义场景控制位。低两位控制相机距离，`DC` 位控制 scenery 类型，后续位控制 glowing/solid、城市毁灭、黑球、水面、暗场、sharp in/out、shape particles 等。这个 bitmask 就是作品的导演表。
- `SCENES` 是作品的剪辑表。每个 `SCENE(n,d,b)` 记录段落编号、持续时间和 bitmask，分为 intro、forest+rocks、city、destruction、outro-water、black sphere 等部分。
- Buffer A 中的 `cb(n)` 从 `seq_code` 取某一位，所有场景逻辑都通过这些 bit 查询打开/关闭。这是 4k intro 压缩结构的核心：一套 `map` 函数通过 bitmask 复用成很多镜头。
- `map` 返回 `vec3(distance, materialOrLight, colorBias)`，不是单纯距离。`dmin` 在更新最近距离时同时更新材质/发光信息。
- 地面/水面/岩石用多尺度 `noise` 组合；`cb(11)` 打开水面版本；`cb(3)` 和 `cb(2)` 决定森林、城市、地形/岩石路径。
- 森林分支用 `rep(abs(p)-1.6, 3.2)` 和 `vines` 生成藤蔓/树状结构；城市分支用 `rep(q-3.,6.)`、`lattice(rep(q,.17))`、`lattice(rep(q,.3))` 和盒体距离生成破损楼体网格。
- 中央核心根据 bitmask 在 circle、solid sphere、glowing triangle/square、黑色多面体之间切换。缩略图中的黑色悬浮核心对应这些核心分支。
- destruction 使用嵌套 `vcore` 计算 Voronoi 距离差，再用 `destr = sprog * cb(9) * (3.0 + 5.0 * cb(5))` 控制破坏半径，把材质/颜色切到毁灭状态。
- `mainImage` 先根据 `iTime` 在 `SCENES` 中定位当前片段，得到 `seq_code` 和 `sprog`。`camz`、`destr`、相机角度、sharp in/out 都由这些状态派生。
- 主循环 `QN=100` 是 forward marching / volumetric accumulation：每步根据 `map(pos1)` 推进，同时沿 `lpos3` 或随机方向采样 `pos2`，累加天空、发光和体积散射感。
- 第二个循环 `QD=50` 从命中点沿反射方向或随机半球方向继续采样，给画面增加类似 path tracing 的反射/间接发光。标签里的 madtracing/pathtracing 指的就是这种压缩的 march + 随机反射混合，而不是传统离线 path tracer。
- 最后一行 `mix(scol.xyzz, texture(iChannel0, uv), pow(.0001, iTimeDelta))` 把当前结果和上一帧 buffer 混合，维持时间稳定/积累感。

### 教学拆解

### 1. 先读时间线，而不是先读几何

`SCENES` 每项记录持续时间和 bitmask。低位决定相机距离和 scenery 类型，高位决定黑球、水面、暗场、sharp in/out、毁灭、粒子等叙事开关。读这个表相当于看分镜脚本：什么时候是森林，什么时候转城市，什么时候进入毁灭，什么时候只留黑色核心。没有这张表，`map` 里的分支会像一团难以解释的压缩代码。

### 2. `cb(n)` 是压缩 shader 的开关系统

`cb(n)` 把某一位 bit 转成浮点 0/1，然后直接参与距离、材质、相机和转场计算。例如水面、城市、森林、黑球、暗场、镜头距离都不是独立 if，而是用 `cb` 混入同一套公式。这样做牺牲可读性，但极大提高复用率，是 PC 4k intro 常见的压缩思维。

### 3. `map` 同时返回距离、材质和色彩偏移

`map` 返回 `vec3(distance, materialOrLight, colorBias)`。第一项用于推进 ray，第二项用于区分发光/实体/材质强度，第三项给灰阶画面提供冷暖偏移。`dmin` 在更新最小距离时也更新材质信息，所以几何选择和光照叙事被绑在一起。学习时不要把它当作纯 SDF 函数。

### 4. 城市、森林和毁灭是同一骨架的不同皮肤

森林用 `rep(abs(p)-1.6, 3.2)` 加 `vines` 生成反复出现的枝蔓结构；城市用 `rep(q-3., 6.)`、`lattice(rep(q,.17))` 和盒体距离生成楼体骨架；毁灭用嵌套 `vcore` 得到 Voronoi 距离差，再按 `destr` 半径切换材质和颜色。它们共享同一个 `map` 主干，说明复杂 intro 不一定要为每个镜头重写全部几何。

### 5. “madtracing”来自两段采样循环

第一段 `QN=100` 沿视线前进，边 march 边累积天空、雾、发光材质和次级采样；第二段 `QD=50` 从命中点沿反射方向或随机半球继续采样，给表面增加间接发光和粗糙反射感。它不是严格 path tracer，但借用了多次采样、随机方向和时间反馈的观感。

### 6. 单帧截图为什么经常误判它

这个作品有音乐时间线、暗场片段、sharp in/out、黑球片段和上一帧混合。随机抽一帧可能正好落在遮幅、暗场或低曝光过渡里。正确的预览方法应按 `SCENES` 分段抽帧，例如森林段、城市段、毁灭段、水面 outro 各取若干时间点，再组合成教学页。

练习时可以先固定 `seq_code` 到城市段，只观察 city bitmask；再单独开 `cb(6)` / `cb(9)` 看毁灭逻辑；最后固定 `cb(7)` 看黑色核心如何压低画面并制造剪影。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：大型场景组织、材质 ID、模块化与镜头、音频、鼠标、键盘与交互控制、地形、山谷、沙漠与自然场景。难度 5，定位：综合案例。

学习说明：

一个 PC 4k intro 式的灰阶多场景 madtracing shader。它用 bitmask 场景表驱动森林、城市、毁灭、水面和黑色核心等片段，在同一个压缩 `map` 函数里复用噪声地形、lattice 建筑、vines 藤蔓和 Voronoi 破坏，再用 forward marching、体积累积和反射采样形成电影感废墟画面。适合学习 demoscene 时间线压缩、多场景 SDF 复用、单 buffer 渐进渲染，以及“音乐时间线作品为什么不能只看一张随机截图”。

学习要点：
- `SCENES` 和 `cb(n)` 是作品的导演表，先读 bitmask 时间线，才能理解森林、城市、毁灭、水面、黑色核心等分支为什么在同一个 `map` 中共存。
- `map` 返回 `vec3(distance, materialOrLight, colorBias)`，距离、发光和色彩偏移被一起推进，不能当成纯 SDF 函数读。
- 森林、城市、毁灭共享一套压缩骨架：`vines` 负责枝蔓，`lattice(rep(q,r))` 负责楼体网格，`vcore` Voronoi 距离差负责破坏半径与材质切换。
- `QN` 前向 marching 和 `QD` 反射/随机半球采样构成 madtracing 观感，再由单 buffer feedback 稳定噪声和残影。
- 单帧截图容易落在暗场或过渡段，教学预览必须按 `SCENES` 分段抽帧，而不是只看一张样张。

练习方向：
- 第一阶段先把 `SCENES` 表翻译成人类可读分镜。列出每段时长、bitmask、主体内容、镜头状态、转场方式、推荐抽帧时间点和该段要讲的技术点；这类 PC4k intro 不能从单帧截图开始读。
- 第二阶段固定 `seq_code` 做段落隔离。分别锁定 forest、city、destruction、water outro、black core 等分支，输出 `map` 的 distance、material/light、colorBias 三个调试图；目标是理解同一个压缩 `map` 如何在不同时间线里变成不同场景。
- 第三阶段单独拆城市分支。只保留 `lattice(rep(q, r))`，做一个破损楼体网格 mini shader，观察重复网格、截断、噪声扰动和材质切换如何生成城市，而不是依赖独立模型资产。
- 第四阶段拆 forest/vines 分支。只打开 `vines` 和地形噪声，观察枝蔓、雾和灰阶调色如何构成森林感；再和城市分支对比，整理哪些函数在不同场景复用。
- 第五阶段拆毁灭核心。只保留 `vcore` Voronoi 毁灭 mask，用颜色显示破坏半径、材质切换边界、`sprog` 进度和发光区域；学习 demoscene 如何用少量距离差表达“世界被侵蚀”的叙事事件。
- 第六阶段分析 madtracing 采样。把 `QN/QD` 步数设为低/中/高，并临时关闭上一帧混合，比较噪声、体积感、反射采样、残影和时域稳定；这一步要把“画面电影感”拆成 marching、反射和 feedback 三层。
- 第七阶段做时间线抽帧前端素材。为森林、城市、毁灭、水面 outro、黑色核心各保存 2-3 个时间点，避免单帧落在暗场或过渡段；手册中用这些帧解释“音乐时间线作品为什么必须按段学习”。
- 最后写 compact coding 反思：4k intro 的代码常把场景、材质、时间线压在一起，阅读时先拆导演表，再拆复用函数，最后看最终画面；不要把这种压缩写法当成普通项目的可维护架构。

- 增加 `SCENES` 时间线 inspector。把每段 duration、bitmask、主体场景、镜头距离、转场、推荐抽帧时间点和音乐依赖状态列成分镜表，先让用户按时间线读作品。
- 做 `cb(n)` bitmask 面板。每一位显示当前 0/1、控制对象、影响的 map 分支、材质/相机/毁灭/水面/暗场作用，并可固定某一段进行隔离学习。
- 建 `map` 三通道调试。分别输出 distance、materialOrLight、colorBias，配合 forest/vines、city/lattice、destruction/vcore、water、black core 分支开关，说明压缩复用结构。
- 做 madtracing 采样拆解。显示 `QN` 前向 marching 的体积/发光累积、`QD` 反射或随机半球采样、上一帧 feedback 混合、降低步数后的噪声和残影。
- 前端展示建议：提供 scene-timeline sampler、bitmask control table、branch isolation tabs、distance/material/colorBias viewer、QN/QD sampling profiler、multi-time preview strip 和“PC4k 时间线作品不能只看单帧”提示。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“PC4k/demoscene 时间线工程”的综合案例。学习者要先读 `SCENES` 和 `cb(n)` 导演表，再读几何；它不是单一废墟城市 shader，而是一套压缩多场景 intro。
- 前端分层建议：拆成 scene timeline、bitmask controls、map distance/material/colorBias、forest/city/destruction branch isolation、QN/QD madtracing、feedback accumulation 六层。核心标签应是 demoscene timeline、bitmask scene system、madtracing。
- 关键运行展示：按 forest、city、destruction、水面 outro、black core 各取 2-3 个推荐时间点，形成 multi-time preview strip。再提供固定 `seq_code` 的分支隔离，避免单帧暗场误导学习。
- 参数实验建议：调 `QN/QD` 步数、关闭上一帧混合、固定 bitmask、单独打开 `vines/lattice/vcore/water/black core`，记录噪声、体积感、反射采样、残影和叙事切换。
- 前端展示建议：详情页显示 musicstream 运行依赖和“视觉 GLSL 不采样音频”的边界；源码入口优先跳到 `SCENES`、`cb(n)`、`map`、`QN/QD` 两段循环和 feedback 混合行。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级，高分；Top 200 候选，需要补 PC4k 时间线、音乐流缺口和 madtracing/pathtracing 解释。
- 视觉复查：缩略图为灰阶废墟城市、破损楼体、厚云、水坑地面和中央黑色悬浮核心；本地单帧偏暗。
- Pass / 状态结构：Common 场景表与工具函数；Buffer A 自反馈渲染；Image passthrough。Buffer A 输入上一帧 buffer 和 SoundCloud musicstream。
- 源码关键点：`SCENES` bitmask 时间表、`cb(n)` 场景开关、`map` 多层距离/材质返回、`lattice` 城市结构、`vines` 森林结构、`vcore` Voronoi 毁灭、`QN/QD` 两段采样循环和上一帧混合。
- 资源判断：没有模型资源；音乐流是唯一外部运行依赖，视觉几何全部程序生成。
- 教学定位：放入“Demoscene 时间线 / PC4k 压缩结构 / 多场景 SDF 复用 / Madtracing 电影化采样”章节；后续可扩展“scene-segment-aware preview sampling”抽帧工具。

### 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目的视觉、源码和教学拆解已经能覆盖主要学习价值，可从开放质量深读列表中移出；后续只需要在前端/手册里增加按时间线抽帧的展示能力。
- 技术定位：这不是单一废墟城市 shader，而是 PC4k intro 时间线系统。`SCENES` 和 `cb(n)` 决定森林、城市、毁灭、水面、黑色核心和暗场等片段，教学时应先讲“导演表”，再讲 `map` 中的几何复用。
- 运行依赖判断：元数据里存在 SoundCloud `musicstream`，但当前视觉 GLSL 未采样音频通道；音乐会影响原始播放体验和节奏感，不影响本地视觉几何、madtracing 结构和教学拆解。
- 预览风险：单张截图容易落在暗场、遮幅或过渡帧。前端推荐展示森林段、城市段、毁灭段、水面 outro 和黑色核心段的多时间点采样，避免把它误判为“只有一张暗色废墟图”。
- 教学练习：固定 `seq_code` 分别隔离 forest/city/destruction；降低 `QN/QD` 对比前向体积累积与反射采样；临时禁用上一帧混合观察噪声和时域稳定差异。
