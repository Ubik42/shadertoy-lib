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

### 整体流程伪代码

```text
引用 公共逻辑::反馈状态生命周期
函数 f更新节拍器(上一帧节拍状态, 时间, 帧号, Enter键):
    如果 帧号为0 或 Enter键按下: 下一时刻=1; 起始时间=帧号为0 ? 0 : 时间
    [1] 如果 时间-起始时间 >= 下一时刻:
        tick标记=1
        下一时刻 += 1 / f最小值(20, 时间-起始时间)
    返回 (下一时刻, tick标记, f最小值(20, 时间-起始时间), 起始时间)

函数 f更新生命历史(像素坐标, 上一帧RGBA历史, 上一帧tick, 帧号, Enter键, 日期):
    如果 帧号为0 或 Enter键按下:
        [2] 当前生命位 = f日期散列随机初始化(像素坐标, 日期, 概率参数=1.15)
        返回 (当前生命位, 0, 0, 0)
    如果 上一帧tick != 1: 返回 上一帧RGBA历史
    [3] 邻居数 = f环绕读取八邻居最低位(上一帧RGBA历史, 棋盘=64×64)
    新生命位 = f康威规则(当前最低位, 邻居数)
    [4] 新RGBA历史 = f把四个24位整数串联左移并在最低位写入(上一帧RGBA历史, 新生命位)
    返回 新RGBA历史

函数 f渲染时间体(像素坐标, 当前历史纹理, 鼠标, 时间):
    射线起点, 射线方向 = f构造自动或鼠标相机(像素坐标, 鼠标, 时间)
    [5] 进入64×96×64包围盒并初始化下一个体素边界
    最多循环224次:
        沿射线跨到最近的x/y/z网格面
        如果 已离开包围盒: 结束循环并输出天空
        棋盘坐标, 历史层 = f把世界x/z/y重排为历史纹理x/y/z()
        通道 = f向下取整(历史层/24); 位 = 历史层 mod 24
        [6] 如果 当前历史纹素的对应位为1: 输出首个命中体素的面向着色并结束
    返回 天空或地面颜色
```

### 逻辑梳理

1. Buffer B 自反馈保存 `next/startTime`，把模拟节拍从显示帧率中拆出；它在本帧写出的 tick 要到下一帧 Buffer A 才能读取。
2. Buffer A 每个纹素对应一个 `64×64` 棋盘格，RGBA 各保存一个不超过 24 bit 的整数，四段首尾相接形成 96 代历史。
3. tick 到来时，Buffer A 从自身上一帧 R 通道最低位读取当前棋盘，环绕边界统计八邻居，再执行标准 Life 的 `B3/S23` 规则。
4. 新状态写入前，历史按 `R→G→B→A` 逐段进位并整体左移；R 的 bit 0 是最新一代，A 的 bit 23 是即将丢弃的最老一代。
5. Image 把纹理 `(x,y)` 当作世界 `(x,z)`，把 96 个历史位当作世界高度 `y`；相机自动绕场景旋转，按住鼠标时改由鼠标位置控制并可趋近俯视。
6. DDA 最多跨越 224 个网格面，命中第一个置位体素或离开包围盒即停止；随后只做面向明暗、距离衰减、天空混合和地面颜色。

### 关键算法

**1. 自反馈节拍器决定每帧是否推进。** 复用[反馈状态生命周期](../公共逻辑/反馈状态生命周期.md)的“读取上一帧、事件更新、写回”骨架。真实函数位于 Buffer B 的 `mainImage`：`next += 1/min(20, elapsed)`，所以启动后目标频率从每秒约 1 次逐渐加速到 20 次；每个渲染帧最多发出一次 tick，没有追赶循环。源码只在触发时给 `fragColor.y` 赋 1，非触发帧没有显式写 0，移植时必须初始化整个输出，否则 tick 标记依赖未定义分量。

**2. 初始化覆盖反馈历史。** Buffer A 在 `iFrame==0` 或键盘纹理 `(13,1)` 的 Enter 状态为 1 时，用 `rand(fragCoord)` 和 `iDate.w` 生成 R 通道最低位，并清零 GBA。输入是像素和日期秒，输出是明确的 96 位初态；同一天秒值参与种子，重置图案并非稳定复现。该分支位于普通 tick 更新之后但会覆盖其结果。

**3. 环绕八邻域实现 B3/S23。** `check` 每次用 `texelFetch(iChannel0, boardCoord).x & 1` 读取上一帧当前代；主函数固定调用 8 次，并用 `mod(...,64)` 形成环面边界。活格在邻居数 2 或 3 时保留，死格恰有 3 个邻居时出生。每个 tick、每个有效棋盘纹素至少有 8 次邻居读取，规则没有迭代收敛条件，只由离散 tick 推进一步。

**4. RGBA 四段组成精确的 96 位移位寄存器。** 更新先丢弃 A 的 bit 23，再依次把 B/G/R 的 bit 23 搬到后一通道最低位，最后各通道左移并把新生命位加到 R。由于每段始终限制在 24 bit 内，float 可精确表示这些整数；改用线性过滤会破坏位模式，因此 Buffer A 和 Image 的历史通道都声明为 nearest。输入是旧 `ivec4` 和新 bit，输出是从新到旧的 96 代。

**5. 包围盒入口与 DDA 只访问穿过的体素。** Image 先求射线与 `64×96×64` 盒子的入射面，再在每轮比较到三个下一网格面的参数，沿最小者前进。固定上限 `DISTANCE=224` 恰等于三个轴尺寸之和，停止条件是首个 occupied voxel、越界或预算耗尽；每步只调用一次 Image 的 `check`，因此最坏 224 次历史纹理读取。角点同时跨多个面时 `mask` 可有多个分量，`directionHit` 的点积不再是单一轴，这是简化 DDA 的边界。

**6. 历史层到通道/bit 的寻址把时间变成几何。** Image 的 `check(pos)` 用 `1 << (z mod 24)` 选择位，并由 `z<24/48/72` 的差分 mask 选择 RGBA。调用前的 `.xzy` 重排使世界高度进入历史 z，输出只是 occupancy；Life 规则完全不参与渲染。第一命中后立即退出，所以内部体素、背面和透射不会显示。

### 难点效果怎样形成

塔状轮廓来自离散 Life 图案在时间轴上的连续堆叠：稳定格形成竖柱，移动或振荡结构形成斜梁和周期孔洞；24-bit 分段只负责保存历史，DDA 首命中把它变成有遮挡关系的实体体素。洋红面色、远距衰减、天空与上半部雾化提供空间层次，鼠标趋近顶部时的相机俯视让同一数据重新接近二维棋盘。

删层验证：把 Image 的历史层固定为 `0` 后，Life 的当前棋盘和 tick 仍正常，但所有沿时间方向延伸的塔都会退化成单层薄片；保留 96 层而把 DDA 命中判断恒设为假，则相机和天空仍在，所有由模拟历史产生的几何完全消失。若只删除面向明暗和距离衰减，体素轮廓不变，但塔的朝向与纵深会明显难辨。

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
