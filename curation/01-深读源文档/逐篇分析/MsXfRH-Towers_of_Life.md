# Towers of Life

```yaml
id: MsXfRH
name: Towers of Life
author: Polygon
source_url: https://www.shadertoy.com/view/MsXfRH
local_folder: assets/love-top-1000/000120-MsXfRH-Towers_of_Life
thumbnail: assets/love-top-1000/000120-MsXfRH-Towers_of_Life/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_towers_of_life_keyboard_feedback
```

## 简介

Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feedback buffer”“voxel 时间体”的学习样本。

## 视觉理解

这是一个把 Conway's Game of Life 时间历史堆成立体塔的 voxel shader。缩略图里是粉紫色/洋红色体素塔阵，背景有天空渐变和地面，像把二维元胞自动机的每一代沿 z 轴堆叠成建筑群。按原描述，ENTER 可以重置，鼠标可移动相机，鼠标拖到顶部时能切到更接近二维的观察方式。

它适合归入“元胞自动机可视化”“voxel ray traversal”“时间历史堆叠”“键盘交互”参考组。对学习者来说，这不是普通 voxel 场景，而是把模拟状态、历史压缩和三维可视化合在一起的完整例子。

原始标签：voxels, life, cellularautomata。

## 代码理解与教学拆解

### 当前代码阅读

结构是 Buffer A、Buffer B 和 Image。Buffer A 保存 Life board 以及过去多代状态，Buffer B 管理 tick/time/reset，Image 用体素遍历渲染堆叠历史。

Buffer A 的棋盘大小为 64x64，历史高度约 96 层。它把每个 cell 的多代状态压缩进 RGBA 的 24-bit bit stacks：当 Buffer B 的 tick 标记为 1 时，`check()` 统计八邻居，按标准 Life 规则计算新状态，然后把旧位向高位移动，把新 alive bit 插到最低位。`iFrame==0` 或键盘 ENTER 触发时，会用 `iDate` 参与随机种子重新初始化。

Buffer B 是节拍器。它读取自身上一帧状态和键盘输入，控制约 20 ticks/s 的更新节奏，并把 reset/tick 状态写给 Buffer A。这样模拟更新和渲染帧率解耦，避免每个渲染帧都推进 Life。

Image pass 负责三维显示。它把 64x64 的 Life 平面和历史 z 层看成体素体，用 DDA/grid traversal 沿射线查找 occupied voxel。`check(pos)` 从 Buffer A 对应通道和 bit 位取出某个历史层是否存活。相机随时间旋转，也支持鼠标控制；当鼠标拖到顶部时，会平滑切换到二维俯视/规则显示。最终颜色以洋红体素、天空渐变和地面组成。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8`<br>1: buffer `XsXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 1: keyboard<br>0: self buffer `4dXGR8`<br>2: buffer `XsXGR8` | 0: `4dXGR8` |
| Buffer B | buffer | `buffer_b.glsl` | 1: keyboard<br>0: self buffer `XsXGR8` | 0: `XsXGR8` |

### 教学拆解建议

- 作为“feedback buffer + cellular automata + voxel visualization”的高价值样本保留。
- 本地抽检 ENTER reset、鼠标相机和 2D/3D 切换。
- 二次深读可补一张状态流图：Buffer B tick -> Buffer A 更新历史 -> Image 体素遍历。

### 学习拆解与改写

主学习章节：状态系统：多 Pass、反馈、模拟、音频与交互 / 流体、粒子、反应扩散与元胞自动机。辅助关联：体素、网格遍历与离散空间、多 Pass 管线、反馈 Buffer 与时间累积、Shader 内应用、小游戏、GUI 与文字系统。难度 5，定位：参考样本。

学习说明：

Towers of Life 是一个把 Conway's Game of Life 历史堆叠成三维体素塔的 shader。Buffer B 控制 tick/reset，Buffer A 用 bit packing 保存 64x64 棋盘和多代历史，Image pass 通过 DDA 遍历体素体并提供鼠标/二维视图切换。适合作为“元胞自动机可视化”“feedback buffer”“voxel 时间体”的学习样本。

学习要点：
- 把模拟 tick 放进单独 Buffer B，可以让状态更新不受显示帧率直接影响。
- 用 RGBA bit packing 保存多代历史，能在有限 buffer 中构建三维时间体。
- 二维元胞自动机可以沿时间轴堆叠，转化成可 ray traversal 的 voxel 场景。
- DDA 遍历比对每个体素暴力采样更适合网格体渲染。

练习方向：
- 第一阶段先做当前棋盘。实现 64x64 Life feedback buffer，显示 alive/dead、邻居数量、生存规则和随机初始化；在进入历史堆叠前，确认二维元胞自动机本身完全正确。
- 第二阶段用 Buffer B 做节拍器。把 tick/reset 从显示帧率中拆出来，接入 ENTER 重置和固定步进速度，并把 tick 标志、帧计数和 reset 状态直接画出来；理解模拟时间和渲染时间可以分离。
- 第三阶段实现历史 bit stack。Buffer A 中把多代历史压进 RGBA 24-bit stacks，每次 tick 左移历史并写入最新 alive bit；用 z-slice 调试图检查时间层到通道/bit 的映射是否正确。
- 第四阶段把时间序列转成体素场。把 64x64 当前棋盘沿历史轴堆叠成 64x64x96 体素体，先用剖面图看生命轨迹，再准备 3D 遍历。
- 第五阶段实现 DDA voxel traversal。Image pass 对时间体做 DDA 遍历，先用纯色 occupied voxel 显示历史塔，再加入网格地面、天空、洋红材质和简单阴影；重点学习 DDA 比暴力采样更适合规则体素。
- 第六阶段做 2D/3D/剖面三种视图。用键盘或鼠标切换当前棋盘、历史剖面和三维时间雕塑，比较同一份数据在不同视图下表达的信息；这一步能说明“模拟状态如何变成可遍历几何”。
- 第七阶段测试交互与预览边界。确认自反馈、键盘纹理、tick buffer 都可用；如果本地 viewer 只支持静态预览，保留自动 tick 或录制片段，避免把无交互误判成算法问题。
- 最后把它与 reaction-diffusion、粒子反馈、体素 DDA 对照：本篇代表离散状态机的历史可视化，不是普通体素建筑。

### 学习拆解与前端展示补充

- 推荐学习定位：这是离散状态机历史可视化样本，重点是 Game of Life、bit packing、独立 tick buffer 和 voxel DDA。
- 前端应展示三层数据流：Buffer B 产生 tick/reset，Buffer A 更新当前棋盘并移位保存历史，Image 把历史 z 层作为体素体遍历。
- 调试页建议：提供当前 2D 棋盘、历史剖面、bit stack 通道、3D 时间塔、DDA 命中路径和键盘 reset 状态。
- 交互边界：本地 viewer 必须支持自反馈和 keyboard；静态截图不能完整表达 ENTER reset、鼠标相机和 2D/3D 切换。
- 前端展示建议：做成“Game of Life 时间体页”，用同一份数据在棋盘、剖面和三维塔三个视图之间切换。

## 其他信息

### 可复用技巧

- 把模拟 tick 放进单独 Buffer B，可以让状态更新不受显示帧率直接影响。
- 用 RGBA bit packing 保存多代历史，能在有限 buffer 中构建三维时间体。
- 二维元胞自动机可以沿时间轴堆叠，转化成可 ray traversal 的 voxel 场景。
- DDA 遍历比对每个体素暴力采样更适合网格体渲染。
- 键盘 reset 和鼠标相机让教学演示更容易观察规则变化。

### 局限

- 依赖自反馈 buffer 和键盘输入；如果本地查看器没有正确保留历史或键盘贴图，模拟会失真。
- Bit packing 可读性较差，扩展到更多状态或更多历史层需要重新设计编码。
- 视觉美术相对简洁，重点是数据结构和可视化，不是复杂光照材质。
- Life 规则固定，改成其他 cellular automata 需要同步改邻居统计和状态转移。

### 二次复查记录

这个 shader 最值得放进教学手册的点，是它把“时间”变成了可渲染的几何体。普通 Game of Life 只显示当前 64x64 棋盘；这里 Buffer A 把当前状态和过去 95 代一起压进一个 RGBA texel。每个通道用低 24 bit 保存一段历史，更新时四个通道像 96 位移位寄存器一样整体左移，最新 alive bit 写入最低位。于是一个二维元胞自动机被转换成了 64x64x96 的 voxel 时间体。

Buffer B 是独立节拍器，保存下一次 tick 时间、起始时间和当前速度。它的作用不是渲染，而是把模拟推进从显示帧率中分离出来：Image 可以每帧重画相机，Life 只在 tick 到来时更新。这个结构适合讲“反馈 buffer 不一定只做拖尾，也可以做离散状态机的时钟和事务边界”。

Image pass 用 DDA/grid traversal 在这个时间体里找第一个 occupied voxel。读 `check(pos)` 时，z 层先决定访问 x/y/z/w 哪个 24-bit 通道，再取对应 bit。这样渲染端并不知道 Life 规则，只把历史状态当成稀疏体素场来遍历。鼠标接近屏幕顶部时切到接近 2D 的视角，也让学习者能把同一份数据在“棋盘”和“时间雕塑”之间来回对应。

迁移这个思路时，关键不是复制洋红色塔阵，而是抽出三层：离散规则更新、历史编码、历史体渲染。它可以替换成其他 cellular automata、reaction-diffusion 的阈值历史、粒子占据栅格、甚至游戏棋盘回放。只要状态可离散化，就能用同样的方法把“演化过程”做成可 ray traversal 的教学可视化。

### 质量审计记录

- 分类确认：应归入系统/反馈模拟/元胞自动机可视化章节。它不是普通体素建筑，而是把二维 Life 历史编码成三维时间体。
- 技术可信度：已有分析准确覆盖 Buffer B tick、Buffer A 位打包历史、ENTER reset、Image DDA 遍历和 2D/3D 视图切换。需要强调本地 viewer 必须支持自反馈与键盘纹理。
- 学习价值：适合讲 feedback buffer 的“离散状态机”用途。读者能把演化过程从时间序列转成可遍历几何体。
- 对照关系：可与 reaction-diffusion、particle feedback、voxel DDA 和 Input Keyboard 案例对照；本例代表模拟历史可视化。
