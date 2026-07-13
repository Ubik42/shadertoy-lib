# Voxel game Evolution

```yaml
id: wsByWV
name: Voxel game Evolution
author: kastorp
source_url: https://www.shadertoy.com/view/wsByWV
local_folder: assets/love-top-1000/000323-wsByWV-Voxel_game_Evolution
thumbnail: assets/love-top-1000/000323-wsByWV-Voxel_game_Evolution/thumbnail.jpg
render_sample: artifacts/render-samples/wsByWV-Voxel_game_Evolution.png
deep_status: reviewed_visual_and_code_voxel_evolution_engine
```

## 简介

这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment shader 的限制下组织数据、拆分阶段、持久化状态并保持可交互。

## 视觉理解

缩略图展示的是一个 Minecraft-like 的第一人称体素世界：近处是绿色草地、土层和树木，远处有层叠丘陵与天空，右上角有圆形地图，底部有背包栏和方块图标。它不是单纯的静态体素渲染，而是“能走、能看、能选方块、能改变世界”的小型体素游戏。画面里的草、树、地形高度、水面和 UI 都指向一个完整引擎式结构。

本地自动截图当前几乎全黑，主要说明默认离线预览没有正确完成多 buffer 初始化、输入状态和世界缓存写入。这个 shader 的价值不在单张截图，而在它把体素世界生成、玩家状态、近区缓存、表面缓存、raycast 渲染、水/草/阴影和 UI 都塞进 Shadertoy 多 pass 管线中。

## 代码理解与教学拆解

### 当前代码阅读

这是一个工程型 shader，源码明确说明它基于 `[SH16C] Voxel Game` 继续扩展。它的结构接近一个小型体素引擎：

- Common：定义全局开关、体素编码、chunk 坐标映射、世界生成、材质、结构生成、工具函数和共享状态 texel。
- Buffer A：玩家和交互状态层，处理键盘、鼠标、视角、飞行、奔跑、地图、背包、方块选择、破坏、放置、形状切换和旋转。
- Buffer B：近区 voxel cache，维护玩家附近方块、光照扩散、树叶/树干状态、水流、火把、地面连接和玩家修改后的方块。
- Buffer C：surface / height cache，用更大范围缓存表面块和高度，让远景、地图和查找表不必每次全量生成。
- Buffer D：主渲染器，用体素遍历和 subvoxel intersection 处理方块、草、水、树、阴影、AO、雾、天空和选中高亮。
- Image：最终合成与 UI，包括背包、地图、调试信息、选择框和屏幕覆盖元素。

Common 里最重要的是 voxel 编码。`struct voxel` 包含 `id`、修改状态、光照、生命值、形状、旋转、ground / surface 标记等字段，再通过 RGBA 通道打包到纹理。这样每个体素既可以表示材质，也可以携带“是否被玩家修改”“是否有水量”“是否是树叶传播结果”“是否被选中”等运行状态。

Buffer A 相当于游戏主控。它读取 WASD、空格、Shift、Q/E、R、F/G、M、I、F7/F8 等键位，把玩家位置、视角、背包选项、地图模式、火把、水流开关和鼠标选中结果写回状态纹理。它还会从 Buffer D 读取鼠标 ray hit，用于判断当前玩家正在指向哪个方块。

Buffer B 是真正让世界“可变”的地方。它从程序世界生成和旧缓存里取 voxel，再把玩家破坏/放置/旋转等操作应用到对应体素上。随后进行 sunlight / torch light 扩散、透明/半透明方块处理、树生长、水流扩散和 firefly 等局部模拟。水不是简单蓝色方块，而带有 `life`/水量、下落和横向流动规则；树和叶子也不是纯贴图，而有传播、细节形状和地面连接判断。

Buffer C 解决视野范围问题。近处交互需要 Buffer B 的细节缓存，但远处地形和地图不能只靠近区数据。surface cache 把每个 xy 位置的表面块和高度压成更宽范围的查找结果，让远景、地图和高度判断更便宜。这个设计对学习很重要：复杂 shader 游戏经常要把“可交互近区”和“可见远区”分开缓存。

Buffer D 是视觉层的技术核心。它有体素 ray traversal、可选 marching cubes / subvoxel 结构、草的专用相交与 shading、水面折射/反射、lightmap、AO、shadow ray、天空、雾和被选中方块的高亮。渲染过程不是简单从世界生成函数取颜色，而是先沿射线找到方块或子体素，再根据材质、光照、遮蔽、水、草、雾和 UI 状态综合着色。

### 教学拆解

### 1. 为什么它要拆成这么多 buffer

体素游戏同时需要逻辑、数据和渲染。若把所有内容塞进 Image pass，每帧都从零生成世界、处理输入、计算光照、画 UI，会很快不可维护。这里的拆分很清晰：Buffer A 管玩家与输入，Buffer B 管可交互近区体素，Buffer C 管远处表面索引，Buffer D 管主视图渲染，Image 管 UI。每个 pass 都有明确职责，复杂度才不会完全失控。

### 2. RGBA 纹理如何变成世界数据库

Shadertoy 没有普通意义上的结构化内存，但 feedback buffer 可以保存上一帧像素。作者把每个像素当成一个数据槽，把 voxel id、形状、旋转、光照、水量、修改状态等字段编码到 RGBA 里。这样 Buffer B/C 就不只是图像，而是体素数据库。学习这一点很关键：很多 shader 游戏的本质是“把纹理当内存”，渲染只是最后一步。

### 3. near cache 与 surface cache 的分工

近处需要精确，因为玩家能破坏、放置、选中、照明和观察细节；远处需要宽范围，因为玩家要看地平线、地图和大地形。Buffer B 保存近区完整 voxel，Buffer C 保存更稀疏的表面/高度信息。这个结构比全世界全精度缓存现实得多，也比每帧全程序生成更能支持修改和交互。

### 4. 体素 raycast 和子体素细节

主渲染不是 mesh rasterization，而是沿视线在体素格子中遍历。普通方块可以用格子 DDA 找交点，草、台阶、栅栏、树干、斜坡等细节则通过 subvoxel / 形状 intersection 再细分。这样它既保持体素世界的结构，又能避免所有东西都只是完整立方体。水和镜面方块还会触发反射、折射或二次射线，使体素场景更有层次。

### 5. 游戏性功能如何影响渲染

背包、地图、火把、水流、选择框都不是 UI 层的孤立装饰。玩家选择影响 Buffer A，Buffer A 的 pick action 改写 Buffer B，Buffer B 的体素状态改变光照/水/树，Buffer D 再把这些状态渲染出来。这个闭环说明 shader 里的“游戏逻辑”和“视觉效果”并不是两套系统，而是共享同一批纹理状态。

### 6. 与纯视觉 shader 的区别

许多 Shadertoy 作品只需要一个 camera 和一个 signed distance field；这个作品更像一个有限内存里的游戏引擎。学习时不要只问“它怎么画草和水”，还要看“它怎么把修改后的世界保存下来”“怎么让输入影响下一帧”“怎么用缓存换取更大范围”。这类结构对 AI shader 知识库非常有价值，因为它提供了多 pass 状态工程的典型样本。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / Shader 内应用、小游戏、GUI 与文字系统。辅助关联：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、纹理、Cubemap、视频与外部媒体。难度 5，定位：综合案例。

学习说明：

这是一个在 Shadertoy 中实现的体素游戏引擎扩展示例。它把“输入与玩家状态”“近处体素缓存”“远处表面缓存”“体素 raycast 渲染”“游戏 UI”拆成多个 pass，用 RGBA 纹理保存世界和运行状态。它的教学价值不只是某个漂亮效果，而是展示复杂实时系统如何在 fragment shader 的限制下组织数据、拆分阶段、持久化状态并保持可交互。

学习要点：
- 用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。
- 把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shader 游戏的基本架构。
- RGBA 编码不只存颜色，也可以存 id、光照、形状、水量、生命周期和修改标记。
- 近区完整缓存 + 远区表面缓存，是体素世界在有限 buffer 下兼顾交互和视野的实用方式。
- 它继承并扩展 `[SH16C] Voxel Game`，学习时应先读基础体素引擎，再看 near cache、surface cache、水、草、树和地图 UI 的扩展。
- 单帧黑屏不能代表内容失败；这类 shader 的正确验证必须包含 warm-up、输入回放和中间 buffer 观察。

练习方向：
- 先从 Common 画出 voxel 编码表：id、shape、rotation、light、water life、modified flag 各占哪个通道/位段。这个项目级 shader 的第一课是数据协议，RGBA 不是颜色，而是世界状态、方块属性和运行标记的压缩存储。
- 实现 near cache 的最小版本，只保存玩家附近 16x16x16 体素，并支持一个方块修改。近区缓存负责可交互世界，范围小但信息完整；先让放置/破坏一个方块稳定，再扩展水、草、树和背包。
- 额外做一个 surface cache，只保存更大范围的表面高度和表面方块类型，用来画远景或小地图。远区不需要完整三维体素，只要表面高度和类型就能提供地形视野，这是有限 buffer 下兼顾视野和交互的关键。
- 在 Buffer D 里先做普通方块 DDA，再逐步加入草、水、树干、斜坡等 subvoxel intersection。先保证基础体素 raycast，再处理非整块形状，否则 bug 会混在复杂 subvoxel 求交里。
- 写一套固定输入回放和 warm-up 预设，逐帧检查 Buffer A 状态、Buffer B 近区、Buffer C 表面、Buffer D 命中结果和最终 UI。复杂 shader 游戏不能只看第一帧截图，必须有初始化帧数、输入序列和中间 buffer 调试视图。
- 增加 pass 数据流总览。画出 Common 协议、Buffer A 玩家状态、Buffer B 近区体素、Buffer C surface cache、Buffer D raycast、Image UI 之间的读写关系和依赖顺序。
- 做状态 texel 检查器。把玩家位置、视角、速度、背包选择、pick hit、地图模式和输入按键状态以表格显示，确认游戏控制链路在 shader 内稳定保存。
- 做 voxel 字段解码面板。鼠标选中一个体素时显示原始 RGBA、decoded id、shape、rotation、light、water life、modified flag 和 surface/ground 标记。
- 做近区/远区缓存对照。并排显示 Buffer B 的可交互近区体素和 Buffer C 的表面高度/类型，说明为什么体素游戏需要两级缓存而不是单一世界函数。
- 前端学习页建议提供 warm-up/输入回放按钮、各 buffer 预览和字段解码器，把它作为 shader 游戏引擎架构案例，而不是普通体素截图。

## 其他信息

### 可复用技巧

- 用 Common 集中定义状态 texel、编码/解码和坐标映射，可以让多 pass 共享同一套数据协议。
- 把玩家输入、世界缓存、表面缓存、渲染和 UI 分层，是复杂 shader 游戏的基本架构。
- RGBA 编码不只存颜色，也可以存 id、光照、形状、水量、生命周期和修改标记。
- 近区完整缓存 + 远区表面缓存，是体素世界在有限 buffer 下兼顾交互和视野的实用方式。
- 水、草、树、火把和阴影都可以建立在同一套 voxel 状态上，而不是各自独立生成。
- 通过固定键鼠回放和 warm-up 帧数来测试这类 shader，比单帧截图更可靠。

### 局限

- 本地预览黑屏，说明自动 renderer 对多 buffer 游戏工程支持还不够，需要专门的初始化、键鼠注入和缓存观测工具。
- 源码规模很大，适合作为系统案例；如果学习者只想学单个水面或草地效果，应先拆子模块。
- 它有明确的继承来源，应与原 `[SH16C] Voxel Game` 对比阅读，区分基础结构和后续扩展。
- 把大量状态塞进 RGBA 后，调试成本很高；字段含义必须靠 Common 中的编码协议维护。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：Top 1000 中少见的完整体素游戏工程；自动截图失败但源码结构完整，适合加入教学手册的“shader 游戏引擎”章节。
- Pass / 状态结构：Common 定义 voxel 数据协议；Buffer A 处理输入和玩家状态；Buffer B 管近区体素和光/水/树传播；Buffer C 管 surface cache；Buffer D 执行体素 raycast 与主渲染；Image 绘制 UI。
- 资源判断：没有传统模型资源；世界、草、水、树、地图和 UI 都是程序生成或由内部状态纹理驱动。
- 预览边界：需要多帧 warm-up、键鼠输入、Buffer B/C 初始化和特定视角状态，单帧离线截图不能代表内容。
- 教学定位：放入“体素世界 / shader 游戏架构 / 多 pass 状态系统 / 程序世界缓存”章节。

### 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：原始缩略图是 Minecraft-like 体素世界，包含草地、树木、阶梯地形、背包栏和小地图；本地样张近黑屏，说明当前自动渲染器没有完成复杂多 pass 游戏的初始化/状态回放，不能据此否定作品内容。
- 分类结论：视觉主分类“UI/游戏/教学 / 小游戏”正确，学习主章节“Shader 内应用、小游戏、GUI 与文字系统”正确；它也应该作为“多 pass 状态系统”“体素网格遍历”“程序世界缓存”的系统级案例。
- 源码证据：Common 定义 `struct voxel`、chunk 映射、`encodeVoxel`/`decodeVoxel` 和程序世界生成；Buffer A 管键鼠、玩家、背包、地图和 pick；Buffer B/C 分别维护近区体素 cache 与 surface/height cache；Buffer D 使用 DDA/raycast、subvoxel、草、水、光照、AO、阴影和 UI 状态完成主渲染。
- 运行能力：依赖 keyboard/mouse、多级反馈 buffer 和 warm-up 帧；没有模型、video、musicstream、sound 或 mic。后续前端若要正确展示，应提供固定初始化帧数、输入预设和 buffer 调试视图。
