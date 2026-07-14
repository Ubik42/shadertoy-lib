# Simplex Truchet Tubing

```yaml
id: XsffWj
name: Simplex Truchet Tubing
author: Shane
source_url: https://www.shadertoy.com/view/XsffWj
local_folder: assets/love-top-1000/000158-XsffWj-Simplex_Truchet_Tubing
render_sample: artifacts/render-samples/XsffWj-Simplex_Truchet_Tubing.png
deep_status: reviewed_visual_and_code
```

## 简介

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

## 视觉理解

截图是黑暗隧道中密集缠绕的金属管道。管道在空间中像随机连接的 Truchet 花纹，表面有螺纹和螺栓，整体带 sepia 金属色和强阴影。

## 代码理解与教学拆解

### 整体流程伪代码

```text
引用 公共逻辑::Truchet重复格局部朝向协议
引用 公共逻辑::SDF光线步进与几何缓冲
引用 公共逻辑::无UV表面的三向纹理投影与差分凹凸
引用 公共逻辑::距离场方向可见度步进
函数 f四面体管网距离(世界点):
    弯曲点.xy = 世界点.xy - f路径偏移(世界点.z)
    [1] 格编号, 四面体点, 四顶点 = f定位Simplex四面体(弯曲点)
    朝向编号 = f量化哈希(f哈希(格编号, 四顶点))
    配对顶点 = f按三种排列重排(四顶点, 朝向编号)
    [2] 第一记录 = f对齐环面与六枚螺栓(四面体点, 配对顶点.甲, 配对顶点.乙)
    第二记录 = f对齐环面与六枚螺栓(四面体点, 配对顶点.丙, 配对顶点.丁)
    最近记录 = f按距离取近(第一记录, 第二记录)
    返回 (0.9 * 最近记录.距离, 最近记录.物体编号)
函数 f图像输出(像素坐标):
    屏幕坐标 = f归一化屏幕坐标(像素坐标)
    相机点, 观察点, 灯点 = f沿弯曲路径推进(时间)
    射线方向 = f构造隧道相机射线(屏幕坐标, 相机点, 观察点)
    [3] 命中 = f光线步进命中(相机点, 射线方向, f四面体管网距离, 96, 深度相关阈值, 20)
    如果 命中.有效:
        物体编号 = 命中.末次场查询.物体编号
        [4] 几何法线, 边缘量 = f十三次距离查询法线与边缘(命中.位置)
        凹凸法线 = f三向纹理差分凹凸(通道0, 命中.位置 * 2, 几何法线, 0.001, 0.01)
        阴影 = f方向可见度步进(命中.位置, f指向灯光(灯点), 24步)
        环境遮蔽 = f五点法线方向采样(命中.位置, 凹凸法线)
        [5] 表面色 = f合成材质光照反射边缘雾(物体编号, 凹凸法线, 阴影, 环境遮蔽)
    否则: 表面色 = 黑色
    输出颜色 = f伽马校正(f暗角(表面色))
```

### 逻辑梳理

1. Image pass 先让相机、观察点和灯光沿同一条 `path(z)` 前进；距离查询也减去同一偏移，因此镜头是在弯曲管网中稳定穿行，而不是让相机与几何各自漂移。
2. 每次 `map` 查询把点 skew 到 simplex 格，利用 `i1/i2` 确定所在四面体及四个顶点，再用格哈希选择三种顶点配对之一。
3. 两对顶点各定义一只对齐到任意方向的环面；环面上的六格角向重复再生成螺栓，最近距离同时携带主管或螺栓编号。
4. 主射线最多推进 96 次，以缩短为 `0.9` 的场值前进；达到深度相关阈值或超过 20 单位便停止。
5. 命中后才追加距离查询求几何法线、边缘、软阴影和 AO，并从 `iChannel0` 做三向颜色与凹凸采样；该通道是唯一外部资源，声明的纹理文件当前不在本地工作区中。
6. 主管和螺栓使用不同棕灰色，再叠加漫反射、高光、Fresnel、伪环境反射、边缘压暗、距离雾、暗角和平方根伽马，形成视觉记录中的密集金属隧道。

### 关键算法

**1. Simplex 四面体定位与有限朝向。** `simplexTruchet` 先算 `i=floor(p+dot(p,1/3))`，再以 `p-=i-dot(i,1/6)` unskew；`i1=step(p.yzx,p)` 与 `i2` 给出当前四面体的排序，四个局部顶点固定为 `0`、`i1-1/6`、`i2-1/3`、`0.5`。这复用[Truchet 重复格局部朝向协议](../公共逻辑/Truchet重复格局部朝向协议.md)的“格身份决定有限变换”，但本例不是 `floor/fract` 立方格，而是 simplex skew/unskew；哈希只在三种顶点配对间选择，源码没有额外的跨格端口求解。这里没有分形状态、逃逸测试或 orbit trap，重复结构由确定性空间剖分直接查询。

**2. 顶点配对如何变成曲管距离。** 对顶点 `t0,t1`，中心是 `mix(t0,t1,0.5)`，轴向 `bn=(t0-t1)*1.1547005` 等价于单位化边方向；`basis(bn)` 把查询点转进标准环面坐标。主管距离为 `length(vec2(length(q.xy)-0.306186218,q.z))-0.025`，并加极小角向肋纹；同一极角被分成 6 格后计算中空六角螺栓距离。两次 `tor` 分别处理两对顶点，`objID=step(主管距离,螺栓距离)` 随最近距离输出。`map` 最终乘 `0.9`，说明它被当作需保守缩短的距离估计，而非严格 SDF。

**3. 主步进的终止和真实几何成本。** 复用[SDF 光线步进与几何缓冲](../公共逻辑/SDF光线步进与几何缓冲.md)，本例 `trace` 最多 96 轮，以 `t+=d` 更新；`abs(d)<0.001*(0.125*t+1)` 视为命中，`t>20` 视为超距。一次 `map` 固定做两次环面/螺栓查询，所以主追踪最坏是 96 次 `map`、192 次 `tor`。全命中着色再加法线/边缘 13 次、阴影最多 24 次、AO 5 次，共最坏 138 次 `map`，即 276 次 `tor`；循环耗尽没有另设收敛判据。

**4. 导数、三向凹凸和方向可见度。** `getNormal` 第一组中心差分以 `2/iResolution.y` 查询正负三轴和中心，共 7 次 `map`，由二阶残差生成 `edge`；第二组以 `0.002` 再查正负三轴，共 6 次，形成几何梯度法线。凹凸复用[无 UV 表面的三向纹理投影与差分凹凸](../公共逻辑/无UV表面的三向纹理投影与差分凹凸.md)：中心和三个偏移点各做三向投影，固定 12 次纹理读取。阴影复用[距离场方向可见度步进](../公共逻辑/距离场方向可见度步进.md)，最多 24 次 `map`，遇到负距离或超过灯距结束；AO 则固定 5 次法线方向查询。连同材质与伪环境各一次三向投影，命中像素共 18 次 `iChannel0` 纹理读取。

**5. 全局材质编号与最终层次。** `objID` 是每次 `map` 都会改写的全局副作用；主追踪结束后立即复制到 `svObjID`，避免后续法线、阴影和 AO 查询覆盖命中材质。`svObjID>0.5` 选择主管的浅钢色，否则选择螺栓暖色；漫反射、32 次幂高光、Fresnel、伪环境反射和 `edge` 压暗再乘阴影、AO、灯距衰减。`crv` 的计算整段被注释，运行时保持 1 且未参与颜色，不能把截图细节归因于曲率着色。

### 难点效果怎样形成

- **拓扑层：** simplex 四面体定位提供非立方重复域，格哈希只重排四顶点，两个对边配对再变成两段环面。密集而非轴对齐的管网主要来自这一层，不是噪声位移或分形迭代。
- **几何细节层：** 六枚角向重复螺栓、细小环向肋纹和独立物体编号让连接处可读；启用 `NO_BOLTS` 宏后，四面体管路、弯曲隧道和主管肋纹仍保留，但棕色接头块与主管/螺栓材质分区消失，连接节点会明显单薄。
- **表面层：** 三向纹理同时提供颜色与只改光照法线的凹凸。移除 `bumpMap` 后管道轮廓、遮挡和螺栓几何都不变，近景细碎反光和粗糙纹理退化；这验证它不是距离场位移。
- **空间与光照层：** 同步 `path` 产生弯曲飞行，软阴影、AO、Fresnel、伪环境反射和雾负责前后层级。把 `path` 替换为零会保留完整 Truchet 管网和材质，却变成直线穿行；去掉阴影/AO 后几何仍在，但视觉记录中深处管线的相互遮挡会塌成难分辨的纹理团。

## 其他信息

### 可复用技巧

- Simplex grid 不只适合噪声，也可作为 3D Truchet tile 的空间剖分。
- 对四面体边/面构造局部 basis，可把标准 torus 对齐到任意 tile 连接。
- 距离函数返回主物体和小配件的分离距离，方便保留 object id 做材质。
- edge/curvature 估计可直接用于金属边缘压暗，增强管道细节。

### 局限

- 四面体几何推导较专门，直接改 tile 连接关系需要重新验证。
- 大量 texture、shadow、AO 和 bump 采样让单 pass 成本偏高。
- 作者注释提到动画版本存在边界问题，当前版本主要是飞行相机。

### 教学拆解建议

- 标签建议：simplex grid、tetrahedral Truchet、torus tubing、bolt detail、triplanar bump、metal tunnel。
- 手册中建议先解释四面体剖分，再解释两对顶点如何转成 torus 管。
- 可和 Maze Lattice 区分：Maze 偏 cell hash 方管，本条偏 simplex/tetrahedral 曲管。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：SDF 基元、布尔组合与 Raymarching、纹理、Cubemap、视频与外部媒体、法线、阴影、AO 与基础光照。难度 4，定位：核心样本。

学习说明：

一个四面体 simplex Truchet 管道 shader。它把空间划分为 tetrahedral tiles，在每个 tile 中随机配对面/边并放置两段 torus 管，附加螺栓、triplanar bump、软阴影和 AO，形成无限金属管道隧道。

学习要点：
- 这篇是 3D simplex/tetrahedral Truchet 管道：simplex 剖分被用作空间 tiling，而不只是噪声。
- `simplexTruchet` 用 skew/unskew 和 `i1/i2` 判断当前点落在哪个 tetrahedron。
- 每个 tetrahedron 的四个顶点会被 hash 随机重排，决定 Truchet tile 的连接方式。
- 两对顶点各生成一段 torus 管，边中点作为 torus center，局部 `basis(normalize(t0-t1))` 对齐任意连接方向。
- `tor` 同时返回主管和 bolt 距离，`objID` 保留主管/螺栓材质差异。
- `path(p.z)` 弯曲飞行空间，`getNormal` 的 edge/curvature、triplanar bump、AO 和 soft shadow 完成金属隧道包装。
- 它比 2D/立方体 Truchet 难，适合在掌握基础 Truchet 后学习。

练习方向：
- 先实现 simplex/tetrahedral cell 可视化，用颜色显示当前点落在哪个 tetrahedron，并在切片图里标出四个顶点。这个阶段只研究 skew/unskew、`i1/i2` 和 cell id，不急着生成管道。
- 用 hash 重排四个顶点，画出三种可能的配对连接，并把连接线投影到调试切片或简化 3D 视图里。目标是理解随机性改变的是 tile 的拓扑连接方式，而不是简单改变颜色。
- 写一个标准 torus SDF，再用 `basis(normalize(t0-t1))` 把 torus 对齐到任意顶点对方向。练习时先只放一根管，确认中心点、半径和局部坐标都正确，再恢复每个 tetrahedron 的两根管。
- 加入 bolt 距离和 `objID`，分别渲染主管、螺栓和空背景材质。把距离场返回值拆成多个通道输出，可以帮助理解为什么复杂 SDF 场景需要同时保存最近距离和物体身份。
- 单独调试 `getNormal` 的 edge/curvature 输出，再接入 triplanar bump、AO、soft shadow 和 Fresnel。这样能看清几何细节、纹理微表面和金属光照各自负责哪一层可信度。
- 最后加入 `path(p.z)` 弯曲空间、飞行相机和距离雾，形成完整金属 Truchet 隧道。做一版关闭 path 的直隧道对照，说明空间弯曲如何增加运动镜头的复杂度。
- 增加 simplex cell 构造图。显示 skew/unskew 前后坐标、`i1/i2` 判断、四面体顶点和当前 cell id，先把非立方 tiling 讲清楚。
- 做顶点配对面板。每个 tetrahedron 的四个顶点、hash 重排、两对连接、torus center 和局部 basis 逐项可视化，解释随机性改变的是连接拓扑。
- 建 torus/bolt 分离视图。主管距离、bolt 距离、`objID`、材质选择和螺栓重复角度分别输出，避免小配件和主管混成一团。
- 做材质包装剥离。白模管道、edge/curvature、triplanar bump、soft shadow/AO、金属 Fresnel、distance fog 六层逐项开关，区分几何难点与渲染包装。
- 前端展示建议：提供 simplex cell viewer、pairing topology、torus basis debug、bolt/id layers、path bend compare 和高阶 Truchet 前置提示。

### 二次复查记录

这条应放进“3D Truchet 与非立方剖分：simplex/tetrahedral tile、torus 管道和金属表面”章节。`simplexTruchet` 不是普通 cube repeat，而是用 simplex noise 的 skew/unskew 思路把空间拆成 packed tetrahedrons，通过 `i1/i2` 判断当前点落在哪个四面体。

每个 tetrahedron 的随机性来自 `hash31`。随机值决定四个顶点的重排，也就是 Truchet tile 的连接方式。两对顶点各生成一段 torus 管：代码取边中点作为 torus center，用 `basis(normalize(t0-t1))` 对齐局部坐标，再调用 `tor(q, rad, rad2)` 得到管道和 bolt 距离，`objID` 记录主管/螺栓材质。

渲染侧是完整硬表面包装：`path(p.z)` 让空间随飞行路径弯曲，`getNormal` 同时估计 edge/curvature，`bumpMap` 做三平面纹理扰动，`doColor` 组合 AO、soft shadow、specular、Fresnel、fake env 和边缘暗化。手册中应强调它是“复杂空间剖分 + 标准材质管线”的案例。

### 质量审计记录

审计结论：这是一个 3D simplex/tetrahedral Truchet 管道案例，源码没有明确统一许可证。它的价值在于把 simplex 剖分从噪声算法扩展成空间 tiling，再用 torus 管和金属材质包装成隧道。

教学拆解应先讲 `simplexTruchet` 如何通过 skew/unskew 和 `i1/i2` 找到当前 tetrahedron，再讲 hash 如何随机重排四个顶点，形成不同连接。两对顶点各自生成 torus 管，局部 basis 把标准 torus 对齐到任意边/面方向，`tor` 同时返回主管和 bolt 距离并写 `objID`。

质量边界：四面体连接推导专门，材质/阴影/bump 成本高；不适合作为入门 Truchet。手册中应先让读者掌握 2D/立方体 Truchet，再进入本条。
