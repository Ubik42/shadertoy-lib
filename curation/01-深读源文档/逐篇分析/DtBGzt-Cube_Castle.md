# Cube Castle

```yaml
id: DtBGzt
name: Cube Castle
author: mhnewman
source_url: https://www.shadertoy.com/view/DtBGzt
local_folder: assets/love-top-1000/000122-DtBGzt-Cube_Castle
thumbnail: assets/love-top-1000/000122-DtBGzt-Cube_Castle/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_voxel_castle_feedback
```

## 简介

一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。

## 视觉理解

缩略图是一个由方块体素组成的灰色城堡，蓝色屋顶、红色旗帜和绿色树木围绕主体。画面像低多边形/体素玩具城堡，但光照、AO 和景深让它有更完整的场景感。

视觉重点不是单个模型，而是“程序生成城堡布局 + voxel DDA 渲染 + 多帧降噪”的组合。它适合归入“程序建筑”“体素 raymarch”“多 pass 场景生成”参考。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::规则网格DDA与体素边界遍历
引用 公共逻辑::反馈状态生命周期
函数 f缓冲区A(像素坐标):
    上帧像素 = f读取上一帧缓冲区A(像素坐标)
    帧状态, 上帧鼠标 = f读取元数据像素()
    [1] 保持标志 = f分辨率相同() 且 (鼠标未按下 或 上帧鼠标已按下)
    若 非保持标志:
        [2] 平面高度 = f叠加20个随机矩形楼层(f向下取整(像素坐标-分辨率/2), 当前时间)
        旗杆格 = f生成最高塔旗杆格(当前时间); 积累帧数 = 1
    否则: 平面高度 = 上帧像素; 积累帧数 += 1
    f输出高度或覆盖写入(雪标志, 分辨率和, 积累帧数, 保持标志, 鼠标, 旗杆格)
函数 f缓冲区B(像素坐标):
    若 f读取缓冲区A保持标志() == 0:
        [3] 语义 = f派生窗户_屋顶_树_旗帜(缓冲区A高度邻域)
        输出 = (墙体高度, 窗户编码, 屋顶高度-树高度, 旗帜编码)
    否则: 输出 = f读取上一帧缓冲区B(像素坐标)
函数 f规则体素DDA(射线, 最大步数):
    当前格 = f向下取整(射线起点); 边界距离 = f三个轴首边界距离(射线)
    循环 步号 = 0 到 最大步数-1:
        若 当前格.z < 0 或 f读取语义占用(当前格): 返回 命中
        [4] 跨越轴 = f选择最近体素边界(边界距离)
        边界距离 += 跨越轴 * f每格距离(射线); 当前格 += 跨越轴 * f方向符号(射线)
    若 射线方向.z < 0: 返回 解析地面命中
    返回 未命中
函数 f缓冲区C(像素坐标):
    [5] 抖动射线 = f抗锯齿_球差_景深采样(像素坐标, 当前时间)
    首交 = f规则体素DDA(抖动射线, 600)
    材质色 = f体素语义颜色(首交格, 首交法线)
    遮蔽方向 = f半球随机方向(首交法线, 当前时间)
    遮蔽命中 = f规则体素DDA(遮蔽方向, 100)
    当前样本 = f暗角(f混合(黑色, 材质色*(1-遮蔽命中), 首交标志))
    [6] 输出 = f混合(f读取上一帧缓冲区C(), 当前样本, 1/积累帧数)
函数 f图像输出(像素坐标): 输出 = f幂变换(f读取缓冲区C(), 0.75)
```

### 逻辑梳理

1. Buffer A 通道 0 读取自身上一帧：左下三个元数据像素分别保存帧状态、鼠标和旗杆格，其余像素保存以屏幕中心为原点的城堡平面楼层数。
2. 分辨率变化或鼠标从松开变为按下时，Buffer A 重新叠加 20 个随机矩形并重置积累帧数；其他帧整张高度图保持不动，只增加计数。
3. Buffer B 同帧读取 Buffer A，并仅在重置帧重新计算。它用高度邻域识别外墙、窗户、屋顶、花园树和旗帜，把 `(高度, 窗口编码, 屋顶-树, 旗帜)` 打包进 RGBA；平稳帧读取自身上一帧冻结语义图。
4. Buffer C 把 Buffer B 的二维语义提升成三维整数占用：x/y 选择语义纹素，z 与各通道的高度比较；雪开启时再查询下方一格，把已有表面向上扩一层。
5. 主射线以规则网格 DDA 最多跨 600 格，命中轴直接给出法线；相机每帧加入亚像素抖动、球差和镜头圆盘景深，因此单帧带噪。
6. 命中后再发一条随机半球 DDA，最多 100 格，结果是 0/1 遮蔽样本。Buffer C 通道 2 读取自身上一帧，以 `1/frame.z` 做渐进平均，把 AA、DOF 和 AO 噪声跨帧收敛。
7. Image 只读取 Buffer C 并做 `pow(color,0.75)`；玩具城堡的形体来自缓存语义体素，柔和质量来自随机采样与历史积累，不是 cone tracing 或 SDF 光照。

### 关键算法

**1. 重置标志与反馈生命周期。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)。源码变量 `restart` 实际是“保持旧数据”标志：分辨率和与上一帧相同，且没有出现鼠标新按下沿时为 1；为 0 才重生成。`frame.z=mix(1,frame.z+1,restart)` 同步重置或增加积累计数，`frame.w` 通知 Buffer B 是否重建。当前时间同时作为生成种子，因此城堡只在重置瞬间改变，平稳帧不会随时间漂移。

**2. 随机矩形楼层场。** `run()` 固定遍历 20 个矩形；每个矩形由时间哈希给出中心、尺寸和 `1..7` 层高度，覆盖当前平面格时取最大高度。随后另加一个 `1×1` 中心矩形强制达到第 7 层。每个 Buffer A 数据纹素每次重建固定执行 20 轮，没有提前停止；输出只是粗楼层数，不含任何三维体素。

**3. RGBA 语义派生与压缩。** Buffer B 以 `blockSize=4` 把像素归到平面楼块。外墙分支编码窗户尺寸、起始楼层与跳层；屋顶分支最坏检查 `9×9=81` 个 Buffer A 邻格，树木空地分支也做 `3×3×3×3=81` 次高度读取。含中心与边界查询时 `run()` 最坏 84 次 `BufA`，再加旗杆元数据 1 次、帧状态 1 次，重建像素最多读取 Buffer A 86 次，另读上一帧 Buffer B 1 次。蓝色通道用正值表示屋顶高度、负值绝对值表示树高，要求两类语义互斥。

**4. 本例的 z 轴竖直 DDA。** 复用[规则网格DDA与体素边界遍历](../公共逻辑/规则网格DDA与体素边界遍历.md)。与公共骨架相比，本例世界的平面是 `pos.xy`，高度轴是 `pos.z`；占用不是三维纹理，而是每次从 Buffer B 解码墙、窗、屋顶、树和旗帜。`dim=step(dis,dis.yzx)*(1-dim.zxy)` 选择最近边界轴，`pos += dim*sign(ray)` 更新格子，`norm=-dim*sign(ray)` 直接给面法线。主射线最多 600 次占用查询；预算耗尽后仅当射线向下才补一个解析 `z=0` 地面，否则未命中。

**5. 每帧一个随机成片样本。** `pass()` 用哈希同时抖动像素、调整球差并在镜头圆盘采样景深；命中后只发 1 条余弦式半球方向，100 步 DDA 的命中值直接令当前材质全暗。它不是单帧多射线 AO，而是依赖历史平均估计可见度。雪关闭时每次 `voxelHit()` 最多读 1 次 Buffer B，开启时短路表达式最多读 2 次；主射线、材质查询和 AO 射线最坏合计约 701 次或 1402 次 Buffer B 读取。

**6. 渐进平均与未初始化边界。** `mix(oldColor,color,1/frame.z)` 是在线均值，重置帧 `frame.z=1` 会完全采用新样本，随后权重递减。`castRay()` 在预算耗尽且射线不向下时返回 0，却没有写 `dist/norm`；`pass()` 仍先用这两个量计算位置、材质和 AO，最后才以 `hit=0` 混回黑色。这是未初始化中间量风险，不能把未命中路径视为完全无计算。

### 难点效果怎样形成

- 城堡可读性来自两级生成：Buffer A 只决定塔楼平面与层数，Buffer B 再从邻域关系生成垛口、窗洞、屋顶、树和旗帜；DDA 只消费这些语义，不负责造型。
- 玩具摄影感由硬体素边界、随机 AO、镜头圆盘景深、球差和渐进平均共同形成；单帧 AO 实际很粗，稳定柔和来自跨帧收敛。
- 删除 Buffer B 的蓝色通道解码后，墙体、窗洞和旗杆仍可由其他通道命中，但蓝屋顶与绿色树冠同时消失，证明 `roof-tree` 是压缩语义而不是普通颜色。
- 保留 DDA 与材质、取消 Buffer C 的上一帧混合后，城堡几何和颜色仍在，但 AA、DOF 与随机 AO 每帧跳动，画面不再收敛成干净成片。

## 其他信息

### 可复用技巧

- 把场景生成数据写进低分辨率 Buffer，再由渲染 pass 采样，可避免每条光线重复生成复杂布局。
- 体素场景可以把高度、窗户、屋顶、树、旗帜压进 vec4 通道，后续渲染按语义着色。
- DDA 适合格子建筑和体素物体，比普通 SDF march 更容易得到锐利直角边。
- 用历史帧计数控制 `mix(oldColor, color, 1.0/frame)`，能把 AO/DOF 的随机采样逐步收敛。

### 局限

- 动态交互或重新生成城堡时需要重置积累，否则会出现历史帧残影。
- 建筑语义强绑定到固定 `blockSize`、`blockHeight` 和 Buffer 编码，扩展到其它建筑类型要先抽象数据布局。
- 源码中未看到明确授权，公开复用前需要回查页面和作者信息。

### 教学拆解建议

- 本地点击测试新城堡生成，确认鼠标状态和 Buffer A 重置逻辑。
- 把 Buffer A/B 的数据编码画成流程图，方便前端知识库展示。
- 复查雪/随机天气分支是否在当前运行中可见。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 体素、网格遍历与离散空间。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统、大型场景组织、材质 ID、模块化与镜头。难度 5，定位：参考样本。

学习说明：

一个程序化体素城堡生成器。它先在 Buffer A/B 里生成建筑、窗户、树木和旗帜语义，再在 Buffer C 中用 voxel DDA、AO、DOF 和时间积累渲染成玩具模型般的城堡场景。

学习要点：
- 这篇的工程重点是数据层和渲染层分离：Buffer A 生成粗高度场，Buffer B 把高度转成窗户、屋顶、树和旗帜语义，Buffer C 才负责体素可见性与成片。
- `vec4(height, window, roof - tree, flag)` 是典型 shader 数据布局案例，一个通道可以用正负号压入两类互斥语义。
- `scene()` 和 `castRay()` 把 Buffer B 的语义字段消费成体素占用，用 DDA 走整数格子，适合锐利的方块建筑。
- `restart`、分辨率 hash、鼠标点击和 `frame.z` 共同控制历史积累，避免重新生成城堡后混入旧帧残影。
- AO、DOF、阴影和 progressive average 都集中在 Buffer C，Image pass 几乎只做最终显示，这让它很适合讲多 buffer shader 小引擎。

练习方向：
- 第一阶段实现只含 Buffer A 高度场的 2D 调试视图，显示随机矩形块叠加出的城堡平面、高度层数和中心强制高层区域。这个阶段不要渲染 3D，先确认生成数据稳定。
- 第二阶段在 Buffer B 中把 `height/window/roof/tree/flag` 拆成四张颜色图，确认每个通道的语义和正负号编码。特别要单独显示 `roof - tree`，理解一个通道如何压入互斥语义。
- 第三阶段写最小 3D DDA 渲染墙体和屋顶，再逐步加入树、旗帜、窗户材质。每增加一种语义，都先用材质 ID 色显示，再加入真实颜色和阴影。
- 第四阶段点击重新生成或分辨率变化时清零历史积累，专门测试 progressive average 是否有旧城堡残影。把 `frame.z` 显示到 UI 上，便于观察积累帧数。
- 第五阶段把 `roof - tree` 改成两个独立通道做对照，理解压缩数据布局的收益和代价。收益是少用 buffer 通道，代价是语义耦合更强、调试更难。
- 第六阶段逐层打开 AA jitter、DOF、AO 半球采样、阴影和历史平均，观察成片质量如何从硬体素调试图变成玩具城堡渲染。
- 第七阶段做生成种子实验：固定种子、点击重生成、resize 后重生成三版，记录数据层变化和历史层清理是否同步。体素生成器最怕新旧数据混合。
- 第八阶段把它归纳成“生成层 -> 语义层 -> DDA 渲染层 -> 渐进后期层”的 shader 小引擎；学习重点是数据布局，不是单个 castle 造型。

### 学习拆解与前端展示补充

- 增加 generator-to-renderer flowchart。按 Buffer A 高度场、Buffer B 语义场、Buffer C DDA 渲染、Image 显示串联，显示每个 pass 写入和读取的通道。
- 做 semantic-buffer inspector。把 `height`、`window`、`roof-tree`、`flag` 拆成四张图，并提供 roof/tree 正负号编码解释和材质 ID 对照。
- 建 voxel-DDA step debugger。逐步显示 ray cell、side distance、hit type、normal、shadow ray、AO samples 和最大 600 步退出原因。
- 做 progressive-render lab。展示 AA jitter、DOF、AO、shadow、history average、restart/reset 和 frame.z 计数对画质与残影的影响。
- 前端展示建议：提供 BufferA/B/C/Image pass split、heightfield/semantic map tabs、DDA ray step visualizer、material-id palette、restart/frame counter overlay、click-to-regenerate control、data-layout compression note、license-unknown badge 和“程序生成体素城堡小引擎非静态模型”提示。

### 二次复查记录

复查日期：2026-07-08

复查结论保持：这是“程序生成数据层 + 体素 DDA 渲染层”分离得很清楚的工程样本。它的学习重点不是城堡外观，而是如何先把建筑语义烘进 Buffer A/B，再让 Buffer C 像小型体素引擎一样负责相机、DOF、AO、阴影和帧积累。

教学拆解建议按 pass 讲：

- Common 只放稳定全局参数和 hash：`blockSize = 4`、`blockHeight = 5`、`maxFloor = 7`，保证生成层和渲染层共享同一套格子尺度。
- Buffer A 生成粗高度场。`run(pos)` 用 20 个随机矩形块叠加楼层高度，再强制中心区域达到最高层；第 `(0,0)` 像素存雪、分辨率 hash、积累帧数和 restart flag，第 `(0,1)` 附近存旗帜位置。
- Buffer B 把高度场变成建筑语义。`buildWindow()` 编码窗户大小、起始层和间隔；`run(pos)` 根据邻近 block 判断外墙、屋顶、庭院树、随机树冠、旗杆和旗面，最后返回 `vec4(height, window, roof - tree, flag)`。
- Buffer C 才做渲染。`scene()` 读取 Buffer B 判断 castle/window/roof/tree/flag 是否占用体素，`voxelColor()` 按语义给材质色，`castRay()` 用 DDA 在整数格子里前进，`pass()` 加 AA jitter、景深采样、AO 半球射线和阴影射线。
- Image pass 只做 `pow(texture(Buffer C), 0.45)` 之类的最终显示，因此整套作品的工程核心都在 A/B/C。

源码复核补充：

- `frame.z = mix(1.0, frame.z + 1.0, restart)` 是历史积累计数；Buffer C 用 `mix(oldColor, color, 1.0 / frame.z)` 做 progressive average。
- 点击或分辨率变化会让 `restart < 0.5`，Buffer A/B 重新生成城堡数据，同时 Buffer C 的积累从 1 开始，避免旧城堡残影。
- `snow = frame.x > 0.5` 不是独立 pass，而是 Buffer C 在 `voxelHit()` 和 `voxelColor()` 中把上方一层当雪覆盖。
- `roof - tree` 用一个通道同时编码屋顶和树：正值偏屋顶高度，负值偏树高度，这是典型的 shader buffer 语义压缩。

学习定位：

- 适合放在“程序建筑与体素 DDA”章节，也适合作为“多 buffer 数据管线”案例。
- 对 AI 检索很有价值的关键词是：procedural castle generation、heightfield buffer、semantic voxel buffer、DDA traversal、progressive accumulation、depth of field sampling、ambient occlusion rays、shader data layout。
- 后续教学页应先画 Buffer A/B 的数据流，再讲 DDA；否则读者会误以为城堡是硬编码模型。

### 质量审计记录

- 分类确认：应归入体素网格/程序建筑/多 buffer 数据管线。它不是单个 voxel 模型，而是生成层、语义层、渲染层分离的 shader 小引擎。
- 技术可信度：现有分析准确覆盖 Buffer A 高度场、Buffer B 建筑语义、Buffer C DDA/AO/DOF/历史积累和 Image 最终输出。需要在手册中强调 restart 与历史帧积累的关系。
- 学习价值：适合作为“shader 内数据布局”的强案例。读者可以学习如何把复杂场景先编码成低分辨率语义 buffer，再由光线遍历层消费。
- 对照关系：可与 Quadtree Prisms、Voxel Pac-Man、普通 SDF 建筑对照；本例代表更完整的体素生成与渐进式渲染管线。
