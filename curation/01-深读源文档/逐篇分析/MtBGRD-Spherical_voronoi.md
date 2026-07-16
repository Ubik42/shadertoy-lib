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
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    时间：标量，单位=秒
    鼠标：二维位置与按键状态，像素空间
    键盘状态纹理：采样器，iChannel0，按键码映射到状态值
输出
    最终颜色：RGB 表面演示色，源码未显式写 alpha
核心数据
    演示参数：配置，当前帧由自动时间线或键盘状态生成
    相机射线：记录；世界空间起点与单位方向
    表面形态距离：带符号近似距离，立方体 SDF 与球 SDF 的线性混合
    球面候选：记录；跨立方面的种子位置、距离与材质值
    边界距离：非负标量，表面点到最近两种子球面二等分线的近似距离

顶层流程
    屏幕坐标 = f把像素转换为居中视平面坐标(当前像素, 屏幕尺寸)
    [1] 演示参数 = f由键盘或32秒时间线生成演示配置(键盘状态纹理, 时间)
    视图旋转 = f由鼠标或自动时间生成视图旋转(演示参数, 鼠标, 时间)
    射线起点, 射线方向 = f建立旋转后的相机射线(屏幕坐标, 视图旋转)
    [2] 命中 = f步进立方球混合表面(射线起点, 射线方向, 最大60步, 命中阈值0.002, 最远距离20)
    表面颜色 = 白色
    如果 命中.有效:
        命中点 = 射线起点 + 命中.距离 * 射线方向
        法线 = f由六次场查询估计表面法线(命中点, 采样间距0.001)
        命中点 -= 法线 * f查询立方球混合距离(命中点, 演示参数.球化量)
        表面颜色 = f计算跨面球面Voronoi颜色(命中点, 演示参数)
        表面颜色 = f叠加环境漫反射与高光(表面颜色, 法线, 射线方向)
    最终颜色.rgb = mix(白色, 表面颜色, 演示参数.淡入量)

关键子过程
函数 f计算跨面球面Voronoi颜色(表面点：三维位置<立方球表面>, 演示参数：配置) -> 线性RGB:
    面基 = f选择最大轴立方面(表面点)
    面坐标 = f反切线扭曲(f投影到面(表面点, 面基))
    最近距离, 次近距离 = 极大值; 最近点, 次近点 = 0
    对 邻格偏移 属于 [-2, 1]^2:
        [3] 邻面坐标, 邻面基, 有效 = f跨立方面包装(面坐标, 面基, 邻格偏移)
        如果 非 有效: 继续
        单元编号 = f由面编号和格编号建立稳定标识(邻面坐标, 邻面基, 演示参数.N)
        随机量 = f哈希单元标识(单元编号)
        候选面坐标 = f切线扭曲并随机偏移种子(邻面坐标, 随机量, 演示参数)
        候选球面点 = f把面坐标转换为三维点(候选面坐标, 邻面基)
        [4] 候选距离 = 2 - 2 * dot(normalize(候选球面点), normalize(表面点))
        最近距离, 次近距离, 最近点, 次近点, 材质 = f更新最近两名候选(...)
    [5] 边界距离 = f球面二等分线距离(表面点, 最近点, 次近点)
    返回 f组合胞元色网格边界和种子点(材质, 边界距离, 最近距离, 次近距离, 演示参数)
```

### 逻辑梳理

一句话心智模型：先把立方面上的均匀格点经切线扭曲投到球面，再跨面找最近两颗种子，用它们的球面二等分线画出连续 Voronoi 胞元。

1. **把交互状态整理成演示配置。** Image Pass 的 `iChannel0` 是键盘状态纹理，不是表面贴图；D 键决定使用 32 秒自动时间线还是手动开关。输出配置包含点数、球化、扭曲、随机、网格、边界与配色，后续几何和着色都读取同一当前帧配置。
2. **建立可旋转的观察射线。** 已有屏幕坐标和演示时间后，鼠标优先控制观察角，没有有效拖动时由时间自动旋转。输出世界空间相机射线，下一步用它寻找立方体与球体之间连续变化的演示表面。
3. **命中立方球混合表面。** 立方体 SDF 和球 SDF 按球化量线性混合，射线最多推进 60 轮，在场值小于 `0.002` 或距离超过 20 时停止。命中后六次差分查询产出法线，并再查询一次把点投回零等值面，避免后续面投影漂离表面。
4. **把三维命中点还原到立方面域。** 表面点按绝对值最大的轴选择 cube face，建立该面的二维基，再用反切线扭曲回到均匀格所在的面坐标。输出面基和二维坐标，供跨面候选搜索使用；这是球面分布均匀化的逆映射入口。
5. **跨立方面收集候选种子。** 当前面坐标周围固定检查 `4×4` 候选；越过一条面边时重建相邻面的基与坐标，若同时越过两个方向形成角点则跳过。输出一组跨面一致的候选，固定 16 次预算避免球面接缝漏搜。
6. **选出球面最近两点。** 每个有效候选由面编号与格编号稳定哈希，按配置随机偏移后经 tangent warp 投到球面。以 `2-2*dot` 的弦长平方近似更新最近、次近种子及材质，产出胞元归属和画边界所需的两个点。
7. **组合教学叠层与基础光照。** 最近两种子的球面二等分线产出 Voronoi 缝，再与 cube-face 网格、种子点、材质色和可选纹理叠加，最后乘环境漫反射并加高光。淡入量把白底过渡到结果，因此同一数据链能清楚展示从立方格到球面彩色胞元的形成。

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
