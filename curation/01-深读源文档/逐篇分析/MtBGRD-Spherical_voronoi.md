# Spherical voronoi

```yaml
id: MtBGRD
name: Spherical voronoi
author: mattz
source_url: https://www.shadertoy.com/view/MtBGRD
local_folder: assets/love-top-1000/000180-MtBGRD-Spherical_voronoi
render_sample: artifacts/render-samples/MtBGRD-Spherical_voronoi.png
deep_status: reviewed_visual_and_code
```

## 简介

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

## 视觉理解

本地截图比较淡，几乎是白底上一个浅灰/白色的 cube-to-sphere 对象，细节不如源码描述丰富。它仍能确认是一个围绕球/立方体表面展开的可视化 demo，但颜色、点和边界可能受默认键盘状态或演示时间影响。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::离散Voronoi邻域搜索
函数 f主图像(像素坐标):
    屏幕坐标 = f建立屏幕坐标(像素坐标)
    [1] 演示参数 = f读取键盘或时间演示(通道0, 时间)
    视图旋转 = f鼠标或自动旋转(演示参数, 鼠标)
    射线起点, 射线方向 = f建立相机射线(屏幕坐标, 视图旋转)
    [2] 命中 = f光线步进命中(射线起点, 射线方向, f立方球距离, 60, 0.002, 20)
    如果 未命中: 表面颜色 = 白色
    否则:
        命中点 = 射线起点 + 命中.距离 * 射线方向
        法线 = f六点中心差分法线(命中点, f立方球距离)
        命中点 -= 法线 * f立方球距离(命中点)
        表面颜色 = f球面单元着色(命中点)
        表面颜色 = f漫反射环境光与高光(表面颜色, 法线, 射线方向)
    输出颜色.rgb = f线性插值(白色, 表面颜色, 演示参数.淡入)
函数 f球面单元着色(表面点):
    面基 = f选择最大轴立方面(表面点)
    面坐标 = f反切线扭曲(f投影到面(表面点, 面基))
    最近距离, 次近距离 = 极大值; 最近点, 次近点 = 0
    对 邻格偏移 属于 [-2, 1]^2:
        [3] 邻面坐标, 邻面基, 有效 = f跨立方面包装(面坐标, 面基, 邻格偏移)
        如果 非 有效: 继续
        单元编号 = f面格编号(邻面坐标, 邻面基, N)
        随机量 = f哈希3(单元编号)
        候选面坐标 = f切线扭曲(邻面坐标 + f随机偏移(随机量, N))
        候选球面点 = f面点转三维(候选面坐标, 邻面基)
        [4] 候选距离 = 2 - 2 * f点积(f归一化(候选球面点), f归一化(表面点))
        最近距离, 次近距离, 最近点, 次近点, 材质 = f更新前两名(...)
    [5] 边界距离 = f球面二等分线距离(表面点, 最近点, 次近点)
    返回 f组合面色网格边界与种子点(材质, 边界距离, 最近距离, 次近距离)
```

### 逻辑梳理

1. Image Pass 的 `iChannel0` 是键盘状态纹理，不是表面贴图；程序先根据 D 键选择 32 秒自动演示或手动开关，并更新点数、球/立方体形态、扭曲、随机、网格、边界和配色等全局参数。
2. 像素坐标建立透视射线，鼠标拖动控制观察旋转；没有鼠标输入时由时间自动转动物体。
3. `castRay` 对立方体 SDF 与球 SDF 的线性混合场最多推进 60 轮，命中后再用 6 次 `map` 求法线，并额外采样一次把点投回零等值面。
4. 命中点按绝对值最大的轴归到一个 cube face，再经 `unwarp` 回到均匀格所在的二维面域。
5. `gcolor` 检查 `4×4` 候选；越过单个面边时 `wrapCube` 重建相邻面的基与坐标，越过两个方向形成的角点候选则直接判无效。
6. 每个有效候选由“面编号 + 格编号”稳定哈希，随机偏移后经 tangent warp 投到球面，以弦长平方近似比较最近和次近点。
7. 最近两点的球面二等分线生成 Voronoi 缝，再与 cube-face 网格、种子点、材质色和基础光照组合；因此同一数据结构可逐步演示从立方格到球面彩色 cell 的形成。

### 关键算法

**1. 键盘纹理驱动的是当帧配置，不是反馈状态。** `keyState` 读取 `texture(iChannel0, vec2(key,0.75)).x`，与默认值取绝对差；D 键打开时，时间分段修改全局变量并令 `N` 在 8 和 16 间切换，手动模式则由 N/M 键得到 4、8、16 或 32。所有设置都在本像素调用 `shade` 前完成，没有上一帧读写。N 翻倍会让总种子数 `6N²` 增至四倍，但单个表面点仍最多只查 16 个局部候选。

**2. 几何 marcher 有“逻辑停止”，循环本身固定 60 轮。** `castRay` 使用 `if(abs(h)<0.002||t>maxd) continue;`，所以达到阈值或超过 20 后不再采样 `map`，但并未 `break`。活动轮次按 `t+=h` 推进；耗尽 60 轮仍未收敛时，源码不会单独标成失败，只有 `t>20` 才把材质设为 `-1`。这个实现接近[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)骨架，但“步数耗尽未命中”的语义比公共版更宽松，应按源码理解。

**3. 跨面包装把二维邻域接成六面拓扑。** `getPT` 以最大绝对轴选择面法向，另外两列构成切向基。`wrapCube` 先检查 UV 超出 `[-1,1]` 的量：若 x、y 同时越界便拒绝候选；若只越过一边，则用边缘余量构造三维点、重新调用 `getPT`，得到相邻面的 UV。它复用[离散 Voronoi 邻域搜索](../公共逻辑/离散Voronoi邻域搜索.md)的有限候选框架，但普通二维格偏移在此必须附带 cube-face 包装。

**4. 球面竞争使用归一化点的弦长平方。** `sphereDist2(a,b)=2-2·dot(normalize(a),normalize(b))` 等于单位球上两点欧氏弦长的平方，并随夹角单调增加，因而无需昂贵 `acos` 也能排出 F1/F2。`warp(x)=tan(θx)/tan(θ)` 中 `θ=0.8687348` 用于改善方格投影面积均匀性；减小扭曲会让点密度重新向 cube-face 投影的特定区域偏聚。

**5. 边界只由当前点的前两名候选构造。** `bisectorDistance` 先以 `cross(a,b)` 得到两候选的大圆平面，再求穿过两点中向量的分界法向，最后取 `abs(dot(p,n2))`。`b` 越接近零，当前点越靠近这对种子的球面二等分线；代码用它混色并画黑边。随后还可叠加 face 网格和最近种子圆点，所以这些可视层不等同于 Voronoi cell 本身。

### 难点效果怎样形成

球面 cell 的连续感来自四层接线：cube face 提供可量化的二维格，`wrapCube` 修补六面边界，tangent warp 改善投影密度，球面弦长与二等分线负责真正的最近点竞争；raymarch 的立方球形态混合只是承载这套表面坐标的可视几何。它不是在三维体积里搜索普通 lattice Voronoi，也没有预先生成球面网格。

把 `wrapCube` 越界分支临时改成始终返回 `false` 可以直接删层验证：每个 face 内部的随机点、颜色和 Voronoi 缝仍在，但靠近立方体棱的 cell 会截断且两侧不再连续；球化后这些断口仍会沿原 cube-face 接缝显现。若只关闭 `enable_grid_lines`，Voronoi 连续性完全保留，消失的只是教学用方格参照。

## 其他信息

### 可复用技巧

- 球面采样可借 cube map face 做局部二维索引，再处理 face wrap。
- `getPT`/`wrapCube` 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。
- Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。
- 交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

### 局限

- 当前本地截图细节较少，学习主要基于源码。
- `gcolor` 每点搜索 4x4 邻域，作为实时材质需要按目标 N 优化。
- `sphereDist2` 使用近似距离，适合视觉噪声，不是精确球面几何库。

### 教学拆解建议

- 标签建议：spherical Voronoi、cube-map domain、tangent warp、face wrapping、keyboard demo、球面程序纹理。
- 前端应显示 keyboard 输入和 visual-only 预览状态，避免误判为渲染缺失。
- 可与 spherical Fibonacci 分布对比：本条使用 cube face 网格，后者使用全局点序列。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：SDF 基元、布尔组合与 Raymarching、Shader 内应用、小游戏、GUI 与文字系统。难度 3，定位：教程样本。

学习说明：

一个球面 Voronoi 分布算法可视化。它把均匀点先放在 cube faces 上，再用 tangent warp 映射到球面，并在每个命中点附近跨面搜索候选 cell，用球面距离和二等分线画出比普通 3D lattice 更均匀的 spherical Voronoi。

学习要点：
- 球面采样可借 cube map face 做局部二维索引，再处理 face wrap。
- getPT/wrapCube 是 cube-face 数据结构的关键，可复用于 cube-map procedural texture。
- Voronoi 边界不一定要保存 cell mesh，最近点/次近点加 spherical bisector 即可着色。
- 交互演示里把 sphere/cube、warp、randomization 都做成可切换项，有助于解释算法贡献。

练习方向：
- 先实现 `getPT`：根据最大轴选择 cube face，并把命中点转成该 face 的局部二维坐标；用六种颜色显示 face id 和局部 uv。
- 实现 `warp/unwarp` tangent 映射，比较 cube 表面直接采样和映射到 sphere 后的面积均匀性；用等面积测试点或网格密度图观察畸变。
- 写 `wrapCube` 跨面邻居处理，专门测试 cube face 边缘和角点附近的 Voronoi 是否连续；边界错误会立刻出现断裂 cell。
- 在当前 face 的 4x4 邻域搜索候选点，用球面距离找最近/次近 feature point；分别输出最近点 id、距离和次近距离。
- 用 spherical bisector 画 Voronoi 边界，并开关 sphere/cube、warp、randomization、points/grid 来解释每个模块的贡献。
- 与普通经纬度 Voronoi、3D lattice Voronoi、spherical Fibonacci 分布做对照，说明 cube-map face domain 的优势是和 cubemap 工作流自然兼容。
- 把 feature point 数据结构抽成“face id + cell id + random offset”，为后续球面行星纹理、护盾分区或星球国家边界做复用准备。
- 保留 CC BY 3.0 说明，并在教学中标注它依赖 keyboard 演示开关；默认画面偏淡不能代表算法失败。

### 学习拆解与前端展示补充

- 推荐学习定位：这是球面程序纹理数据结构样本，应放在基础 Voronoi 之后，用来讲 cube-map face domain、跨面 wrap 和球面距离。
- 前端应突出交互开关：sphere/cube、warp、randomization、points、grid、Voronoi edge、texture 和点数量都属于算法解释的一部分。
- 调试视图建议：显示 face id、局部 uv、warp/unwarp 前后点密度、4x4 邻域候选、最近/次近点和 bisector edge。
- 关键边界：当前本地截图偏淡不代表算法缺失；学习主要依赖源码和键盘 demo 状态。
- 前端展示建议：做成“球面 Voronoi 数据结构页”，用 cube face 展开图和球面预览联动解释跨面连续性。

### 二次复查记录

这条应作为“球面程序纹理数据结构”重点案例。它不是在 3D 空间直接撒点，而是把球面当作 cube map 六个 face 的局部二维域：`getPT` 根据最大轴选择当前 face 和切向基，`warp/unwarp` 用 tangent 映射在 cube face UV 与球面之间转换，`MAGIC_ANGLE` 用来让投影面积更均匀。

`gcolor` 是核心。命中点先转回当前 face 的 uv，再搜索周围 4x4 cell；`wrapCube` 处理跨 face 的邻居，让 Voronoi 在立方体边缘连续；`hash33` 给 cell 随机点和颜色，`sphereDist2` 找最近和次近点，`bisectorDistance` 用来画球面 Voronoi 边界。这样不需要真正构建球面 cell mesh，也能直接在 shader 中着色。

键盘开关是教学界面的一部分：D demo 自动演示，S/C/W/R/P/G/V/T/N/M 分别控制 cube/sphere、配色、warp、随机、点、网格、边界、纹理和点数。当前本地截图偏淡，不能代表完整交互状态，手册应主要基于源码解释该方法。

### 质量审计记录

审计结论：这篇应归入 CC BY spherical Voronoi texture / cube-map face domain / tangent-warp distribution demo。它是球面程序纹理数据结构示例，不是普通 3D lattice Voronoi。

教学手册中建议按 cube-map domain 讲：`getPT` 根据最大轴选择当前 face 和局部切向基，`warp/unwarp` 用 tangent 函数在 cube face UV 与球面之间变换，`MAGIC_ANGLE` 用来改善投影面积均匀性。`gcolor` 对当前 face 的 4x4 邻域搜索候选 cell，`wrapCube` 处理跨 face 连续，`sphereDist2` 找最近/次近球面点，`bisectorDistance` 画 Voronoi 边界。

质量边界：源码标注 Creative Commons Attribution 3.0，并依赖 keyboard 演示开关。当前本地图偏淡是默认演示状态问题；知识库应以源码机制为主，并把它和 spherical Fibonacci 区分：本条使用六面 cube grid，可自然兼容 cubemap 纹理工作流。
