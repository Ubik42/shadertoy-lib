# Reservoir sampling

```yaml
id: stVfWc
name: Reservoir sampling
author: iq
source_url: https://www.shadertoy.com/view/stVfWc
local_folder: assets/love-top-1000/000118-stVfWc-Reservoir_sampling
thumbnail: assets/love-top-1000/000118-stVfWc-Reservoir_sampling/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_reservoir_ao
```

## 简介

神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 reservoir AO 的噪声差异。适合学习 ReSTIR/Reservoir 思想在 Shadertoy RGBA buffer 限制下的简化实现。

## 视觉理解

缩略图是一个白色石质神庙/廊柱场景，黑色背景下有明显的台阶、屋檐、柱身分段和内侧阴影。视觉主体并不是“炫技的建筑建模”，而是用一个几何细节足够丰富、遮挡关系足够密集的场景来比较 ambient occlusion 采样质量：柱廊内侧、屋檐下方和台阶接缝处最容易暴露噪声、漏光和时间抖动。

这个 shader 的学习重点应放在“同样每像素只付出很少 AO 射线成本，如何通过 reservoir 在空间和时间上复用更有价值的样本”。画面本身像一张灰白 AO/材质预览图，调色很克制，正好让学生把注意力集中在噪声、阴影稳定性和样本复用策略上。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::随机积分的跨帧累积与历史有效性
输入
    当前像素：二维位置，像素空间
    屏幕尺寸、时间、鼠标：时间按 144 Hz 离散成随机帧号，鼠标控制比较分界线
    蓝噪声纹理：二维 RGBA 采样器，1024 周期，用于初始方向与空间相位
    Buffer B 上一帧：历史状态；普通像素存储层，首行前三纹素存旧相机矩阵
    编译配置：USE_TEMPORAL=1，USE_SPATIAL=1，COMPARE_TO=1，UNBIASED=0
输出
    Buffer A 当前帧：初始 AO 样本、法线、距离和物体 ID
    Buffer B 当前帧：时间复用后的储层与当前相机状态
    Buffer C/D 当前帧：连续两轮空间复用后的储层
    最终颜色：RGBA，左右 AO 比较结果与红色分界线
核心数据
    命中记录：距离<世界单位>与物体ID；打包在浮点数中，ID<0 表示未命中
    储层：记录<方向ID, 权重和wsum, 样本计数m>；方向以 Fibonacci 球面编号压入浮点
    法线ID：标识，当前帧 Buffer A.z；解码后为世界空间单位方向
    相机状态：Buffer B/C/D 首行前三纹素；只有上一帧 Buffer B 被时间重投影读取

Pass/模块依赖
    当前帧 A 读取蓝噪声，写初始样本与几何缓冲
    当前帧 B 读取当前 A 和上一帧 B；绑定的 Buffer C 通道未读
    当前帧 C 读取当前 B、当前 A 和蓝噪声，写第一轮空间储层
    当前帧 D 读取当前 C、当前 A 和蓝噪声，写第二轮空间储层
    当前帧 Image 读取当前 D、当前 A 和蓝噪声；默认右侧不补打最终 AO 射线

顶层流程
    当前射线 = f由当前时间相机构造世界射线(当前像素, 屏幕尺寸)
    [1] 当前命中 = f步进场景SDF(当前射线, 最多256步, 阈值=0.001*距离, AABB远端停止)
    如果 当前命中无效：
        BufferA当前帧 = (0, 0, 0, -1)
    否则：
        命中点 = 当前射线.起点 + 当前命中.距离 * 当前射线.方向
        当前法线 = f用四次SDF查询估计法线(命中点, 当前命中.距离)
        初始方向 = f按蓝噪声余弦采样法线半球(当前法线, 当前像素, 时间)
        初始权重 = f步进场景SDF(命中点 + 0.001*当前法线, 初始方向)未命中 ? 1 : 0
        BufferA当前帧 = f打包初始样本法线与命中(初始方向, 初始权重, 当前法线, 当前命中)
    [2] 储层合并规则 = f按权重随机选择一个方向并累加权重和样本数
    如果 当前像素位于首行前三纹素：
        BufferB当前帧 = f编码当前相机矩阵列(当前像素.x)
    否则：
        当前储层, 当前命中 = f读取BufferA初始储层(BufferA当前帧)
        [3] 历史地址 = f用上一帧B相机回投当前世界命中(当前命中, 当前射线, BufferB上一帧[0..2])
        如果 历史地址在屏内 且 历史物体ID与当前物体ID相同：
            历史储层 = f把历史样本数等比例裁到20(BufferB上一帧[历史地址])
            当前储层 = f合并两个加权储层(当前储层, 历史储层)
        BufferB当前帧 = f打包储层与当前命中(当前储层, 当前命中)
    [4] BufferC当前帧 = f空间复用32邻居(BufferB当前帧, BufferA当前帧, 蓝噪声.r)
    BufferD当前帧 = f空间复用32邻居(BufferC当前帧, BufferA当前帧, 蓝噪声.g)
    [5] AO颜色 = f按比较区域评估AO(BufferD当前帧, BufferA当前帧, 蓝噪声, COMPARE_TO, UNBIASED)
    最终颜色 = f乘材质色并绘制红色分界线(AO颜色, 当前命中.物体ID, 鼠标, 时间)

函数 f合并两个加权储层(
    储层A: 记录<方向ID,权重和,样本数>,
    储层B: 记录<方向ID,权重和,样本数>
) -> 记录<方向ID,权重和,样本数>：
    总权重 = 储层A.wsum + 储层B.wsum
    以 储层A.wsum / 总权重 的概率保留A方向，否则选择B方向
    返回 (选中方向ID, 总权重, 储层A.m + 储层B.m)

函数 f空间复用32邻居(
    输入储层纹理: 当前帧储层,
    当前几何纹理: 当前帧BufferA,
    随机相位: 标量
) -> 当前帧储层：
    如果 当前像素位于首行前三纹素：返回 f编码当前相机矩阵列(当前像素.x)
    当前储层, 当前命中 = f读取储层与命中(输入储层纹理[当前像素])
    当前法线 = f解码法线ID(当前几何纹理[当前像素].z)
    对 邻居号 从 0 到 31：
        比例 = 邻居号 / 31
        偏移 = 整数化(30 * 比例 * (cos(2*pi*(13*比例+随机相位)), sin(...)))
        邻居储层, 邻居命中 = f读取储层与命中(输入储层纹理[当前像素 + 偏移])
        邻居法线 = f解码法线ID(当前几何纹理[当前像素 + 偏移].z)
        如果 abs(当前命中.距离 - 邻居命中.距离) < 0.1 * 当前命中.距离 且 dot(当前法线, 邻居法线) > cos(25度)：
            当前储层 = f合并两个加权储层(当前储层, 邻居储层)
    返回 f打包储层与当前命中(当前储层, 当前命中)
```

### 逻辑梳理

一句话心智模型：每像素先生成一条 AO 候选方向，再跨上一帧和两轮邻域传播“方向样本”，最后把储层权重或一次补充可见性测试变成 AO。

1. **生成当前几何与初始样本。** Buffer A 对当前相机射线最多步进 256 次，命中后输出距离、物体 ID、法线 ID，以及一条蓝噪声余弦方向的 0/1 可见权重；未命中以 `W=-1` 终止该像素的数据链。
2. **复用上一帧储层。** Buffer B 用上一帧 B 首行相机状态回投当前世界点，屏内且物体 ID 相同才合并历史，并把历史计数裁到当前样本的 20 倍；它没有比较重投影深度、世界位置或法线，动态遮挡边界可能继承错误方向。
3. **执行第一轮空间传播。** Buffer C 消费当前 B 储层和当前 A 几何，按蓝噪声相位测试 32 个螺旋邻居，产出扩大后的当前帧储层；距离相近和法线夹角是唯一有效性条件。
4. **执行第二轮空间传播。** Buffer D 对当前 C 重复同一过程，使样本信息传播得更远；`i=0` 的零偏移会把储层与自身再合并一次，且空间检查不比较物体 ID。
5. **保留状态像素边界。** B/C/D 的首行前三纹素被相机矩阵占用，只有上一帧 B 的三纹素参与时间回投；Image 却直接读取当前 D，因此顶端三个像素不是合法普通储层。
6. **暴露邻域读取风险。** 两轮空间复用都对 `ip+offset` 直接 `texelFetch`，源码没有显式夹取边界；整数越界读取不由采样器 clamp 可靠定义，边缘像素结果依赖宿主行为。
7. **输出默认比较结果。** `COMPARE_TO=1, UNBIASED=0` 时左侧新打一条 AO 射线，右侧直接显示 `wsum/m`，并没有执行注释所称的最终第二条射线；启用 `UNBIASED` 才会沿储层方向补测可见性并乘权重比。

### 关键算法

**1. SDF 几何缓冲与单候选生成。** `[1]` 接入[SDF光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)。`raycast` 先与场景包围盒相交，再最多执行 256 次 `map`，在 `h.x < 0.001*t` 时命中、超过 AABB 远端时停止。命中像素还用 4 次 `map` 求法线，并为初始 AO 候选再执行一次最多 256 步的 `raycast`；最坏约 516 次 `map` 调用。方向和法线各量化到 `2^21` 个 Fibonacci 球面点，换取单 float 存储。

**2. 加权储层二选一。** `[2]` 的 `combineReservoirs` 不保存所有方向，只按累计权重比例从两个代表样本中选一个，同时令 `wsum=a.wsum+b.wsum`、`m=a.m+b.m`。初始权重只有可见方向为 1，遮挡方向为 0；当两边 `wsum` 都是 0 时条件退化为保留 `a.y`。该实现没有 ReSTIR 的 PDF 重采样与目标分布重权，因此只能视为简化样本复用。

**3. 相机重投影与有限历史。** `[3]` 对应[随机积分的跨帧累积与历史有效性](../公共逻辑/随机积分的跨帧累积与历史有效性.md)中的历史地址和有效性检查，但这里保存的是储层而非颜色均值。当前世界点乘上一帧 B 的 `mat3x4` 得到旧相机坐标，再投到旧屏幕；历史 `m` 超过 20 时连同 `wsum` 等比例裁剪，和当前 `m=1` 合并后最多为 21。源码没有 `iFrame==0` 初始化或相机跳变重置，首帧普通像素可能读取未定义历史，且仅同 ID 验证会在同一大型物体上接受错位历史。

**4. 两轮 32 邻居空间传播。** `[4]` 在 C、D 各执行一次，固定每像素 32 次邻居储层 fetch、1 次自身法线 fetch，并在深度通过时额外读取最多 32 个邻居法线和执行 32 次合并；两轮合计最多 64 个邻居候选。采样半径线性增长到 30 像素而非用 `sqrt(h)` 均匀铺盘，中心更密。删除 D 后仍有时间复用和一轮局部传播，但柱廊暗部更噪；删除深度/法线门控则样本会跨轮廓污染。

**5. 默认偏置显示与真实射线预算。** `[5]` 的默认左侧在 Buffer A 已支付 1 条初始 AO 射线后，又在 Image 支付 1 条新 AO 射线；右侧只支付 Buffer A 的 1 条 AO 射线并直接使用 `wsum/m`，Image 不 raycast。`UNBIASED=1` 时右侧沿储层方向补打一条射线，左侧也增加第二个蓝噪声方向并除以 2。`COMPARE_TO=0` 的实际循环是 `6x6=36` 条，不是顶部注释写的 64 条。

### 难点效果怎样形成

**低样本 AO 变干净。** 可见方向的权重在时间和空间中聚合，柱缝、屋檐和台阶附近更容易继承曾经逃离场景的方向。最终 `wsum/m` 是邻域和历史中可见候选比例的估计，因此右侧在默认偏置模式下无需再追一条射线就能平滑。

**历史能跟随移动相机。** B 保存旧相机而不是读取上一帧同屏幕像素，当前世界点会回到它上一帧所在的位置。删掉重投影、改为同像素读取后，旋转镜头会把不同表面的储层直接叠加，柱边出现拖影；保留重投影但删掉 ID 检查，则前后物体交叉时污染更明显。

**空间复用保持边界。** C/D 使用距离和法线门控，使同一局部表面的候选能扩散而不轻易跨到另一朝向。它仍缺物体 ID、重算 PDF 和越界保护，所以不是严格无偏 ReSTIR；把 25 度阈值放宽到 180 度会让墙面与柱面互借方向，AO 轮廓明显发灰。

**两种显示模式不是同成本结论。** 默认右侧的平滑部分来自偏置估计，左侧是实时新射线。启用 `UNBIASED` 后才会用储层方向重新验证可见性，噪声会回来但比较预算更接近注释意图；这项替换能验证“储层选方向”和“直接显示累计比例”是两层不同效果。

## 其他信息

### 可复用技巧

- Reservoir 的最小形式可以只保存候选、权重和样本数；先理解这个结构，再扩展到 direct lighting、visibility 或 importance sampling。
- 空间复用必须有有效性检查。至少要比较深度、法线和材质/物体 ID，否则会把不同表面的采样方向错误传播。
- 时间复用要能从当前世界点投影回历史屏幕位置，并保存历史相机信息；这比简单读取上一帧同屏幕像素可靠。
- 在 buffer 通道紧张时，可以把单位方向量化成 Fibonacci sphere ID，用一个 float 存储，再解码回近似方向。
- 教学演示中使用左右分屏对比非常有效，可以直接说明“同样 ray 数下 reservoir 更干净，但也可能引入偏差”。

### 局限

- 作者明确说明这不是严格 ReSTIR 实现，没有做 PDF resampling，数学上可能有偏差。
- `UNBIASED` 关闭时直接使用 `r.wsum/r.m` 会更干净但不严格；打开后重新 raycast 更合理但噪声更明显。
- 空间合并只用经验性的深度/法线阈值，不适合直接当生产级 sample validation。
- 场景是程序 SDF，没有模型资源；外部纹理主要是 blue-noise/随机采样辅助，不是几何或材质资产。
- 若本地 renderer 的 buffer feedback、float 精度或历史帧顺序不一致，reservoir 结果会明显退化。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：优先级 96；这是少数直接围绕 ReSTIR/reservoir 思想的 shader，适合补进“采样、时间复用、空间复用”教学主线。
- 视觉复查：缩略图为灰白神庙廊柱 AO 场景，遮挡集中在柱廊、台阶和屋檐内侧。画面服务于 AO 质量比较，不是模型资源展示。
- Pass / 状态结构：Buffer A 生成初始 G-buffer 和 1 条 AO 候选方向；Buffer B 做历史相机重投影和 temporal reservoir reuse；Buffer C/D 各做一轮 32 邻域 spatial reservoir reuse；Image 读取最终 reservoir 并分屏对比朴素 AO 与 reservoir AO。
- 源码关键点：`Reservoir(y, wsum, m)`、`combineReservoirs`、`nor_to_id/id_to_nor`、`store_gbuffer/read_gbuffer`、`camera_to_raster/raster_to_camera` 是理解这份 shader 的主轴。
- 资源判断：没有模型资源；神庙由 SDF/raycast 程序生成，外部贴图用于随机/blue-noise 采样。
- 后续可扩展笔记：拆成“Reservoir sample reuse 最小数学结构”“Fibonacci sphere 方向打包”“temporal reprojection validation”“spatial reuse validity heuristics”四篇技术卡。

### 质量审计记录

- 分类确认：应归入多 pass feedback/采样复用/Reservoir AO 章节。它不是建筑建模案例，神庙只是提供复杂遮挡测试场。
- 技术可信度：现有分析准确覆盖 Reservoir(y,wsum,m)、Fibonacci 方向打包、Buffer A 初始候选、Buffer B temporal reuse、Buffer C/D spatial reuse 和 Image 对比。需要保留“非严格 ReSTIR/PDF resampling 缺失”的边界。
- 学习价值：适合讲现代实时渲染中的样本复用思想。读者能理解复用方向而不是模糊结果的差别。
- 对照关系：可与 path tracing accumulation、temporal AA、blue-noise AO 和 ReSTIR direct lighting 概念对照；本例负责 Shadertoy 中 reservoir 最小实现。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 多 Pass 管线、反馈 Buffer 与时间累积。辅助关联：PBR、BRDF、粗糙度与金属度、SDF 基元、布尔组合与 Raymarching、Hash、随机、噪声与 fBM、纹理、Cubemap、视频与外部媒体。难度 5，定位：参考样本。

学习说明：

神庙廊柱场景中的储层采样环境遮蔽案例。它先用 SDF/raycast 生成建筑几何和 G-buffer，再把 AO 可见性方向编码成 reservoir，通过时间重投影和空间邻域合并复用方向，最后用分屏方式比较朴素少样本 AO 与 reservoir AO 的噪声差异。适合学习 ReSTIR/Reservoir 思想在 Shadertoy RGBA buffer 限制下的简化实现。

学习要点：
- Reservoir 的最小形式可以只保存候选、权重和样本数；先理解这个结构，再扩展到 direct lighting、visibility 或 importance sampling。
- 空间复用必须有有效性检查。至少要比较深度、法线和材质/物体 ID，否则会把不同表面的采样方向错误传播。
- 时间复用要能从当前世界点投影回历史屏幕位置，并保存历史相机信息；这比简单读取上一帧同屏幕像素可靠。
- 在 buffer 通道紧张时，可以把单位方向量化成 Fibonacci sphere ID，用一个 float 存储，再解码回近似方向。

练习方向：
- 第一阶段先写最小 reservoir 数学结构。每个像素只保存一个候选方向 `y`、权重和样本数 `m`，用一个简单 SDF 场景做 AO/visibility 测试，并左右分屏显示朴素单样本 AO 与 reservoir AO。此时不要加 temporal/spatial reuse，先确认合并公式和权重直觉正确。
- 第二阶段建立 G-buffer 与方向打包。Buffer A 输出深度、法线、物体/材质 id 和一条随机 AO 方向；再把单位方向量化成 Fibonacci sphere id 存进一个 float，并提供“原方向/解码方向夹角误差”调试图。这个阶段负责解决 Shadertoy 通道紧张下的数据表达问题。
- 第三阶段做 temporal reuse。把当前世界点投影回上一帧屏幕位置，读取历史 reservoir，并用深度差、法线夹角、物体 id、历史样本数上限做有效性过滤。练习时准备移动相机和静止相机两组测试，观察没有重投影验证时为什么会产生拖影和错遮挡。
- 第四阶段做 spatial reuse。Buffer C/D 各做一轮邻域合并，每轮采样固定数量邻居，例如 16 或 32 个；用深度、法线、物体/材质 id 过滤无效邻居，并显示“被接受邻居比例”。这样能看清 reservoir 是复用候选方向，不是简单把 AO 结果模糊掉。
- 第五阶段比较 biased 与近似 unbiased 分支。直接使用 `r.wsum/r.m` 会更干净但可能有偏；重新 raycast 评估候选更合理但更噪、更贵。用同一帧截图和多帧累积曲线记录取舍，把它放到 ReSTIR/样本复用的大概念里理解。
- 第六阶段写边界说明。列出本例和完整 ReSTIR 的差距：PDF/目标分布处理简化、validity heuristic 经验性强、SDF 场景而非真实网格、buffer 精度有限。最终产物是一张“AO reservoir 最小实现路线图”，而不是声称已经实现生产级 ReSTIR。

### 学习拆解与前端展示补充

- 推荐学习定位：放在“现代实时采样复用”的高阶参考样本。学习者应先理解 G-buffer、AO ray、temporal reprojection 和邻域 filter，再读 reservoir 的候选/权重/样本数结构。
- 前端分层建议：按 Buffer A 初始候选、Buffer B temporal reuse、Buffer C/D spatial reuse、Image 分屏对比四层展示。核心标签应是 reservoir AO、Fibonacci direction packing、temporal validation、spatial reuse，而不是神庙建模。
- 关键运行展示：提供朴素少样本 AO、只开 temporal、只开 spatial、temporal+spatial、biased 与重新 raycast 分支的对照。再显示 accepted neighbor ratio、history valid mask、方向编码误差，帮助区分样本复用和简单模糊。
- 参数实验建议：调初始 ray 数、历史样本上限、邻域采样数量、深度阈值、法线夹角阈值、UNBIASED 分支。重点记录噪声降低、漏光、拖影、偏差和额外 ray 成本。
- 前端展示建议：详情页应明确“宽松 reservoir，不是完整 ReSTIR”，并把源码快捷入口指向 `Reservoir`、`combineReservoirs`、G-buffer pack/unpack、temporal reprojection 和 spatial validation。相似案例应连到 path tracing accumulation、TAA、blue-noise AO。
