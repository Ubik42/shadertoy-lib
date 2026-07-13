# Morning city

```yaml
id: XsBSRG
name: Morning city
author: Devin
source_url: https://www.shadertoy.com/view/XsBSRG
local_folder: assets/love-top-1000/000123-XsBSRG-Morning_city
thumbnail: assets/love-top-1000/000123-XsBSRG-Morning_city/thumbnail.png
render_sample:
deep_status: reviewed_visual_and_code_grid_polygon_city_windows_deep
```

## 简介

一个无 SDF、无贴图的程序城市 shader。它用整数街区 DDA 找到射线经过的建筑 cell，再用解析平面求交计算屋顶、墙面和地面命中；每个建筑由随机高度、多层收缩 footprint、程序窗格、屋顶边框和街区地面组成。它展示了另一条城市渲染路线：不靠通用 raymarch，而是利用城市天然网格结构做定制几何求交。

在学习地图里，它是“程序建筑生成与解析求交”的案例。它适合和 SDF 城市、voxel 城市、grid DDA 城市对照阅读。

## 视觉理解

画面是程序生成的城市街区：相机在高楼之间穿行或俯视，建筑由黑灰色盒体组成，立面有大量蓝白窗口，街道和屋顶以简化平面表示，天空偏紫黑。虽然标题是 Morning city，缩略图更接近夜间或黎明城市，重点是密集楼群和窗口节奏。

这个 shader 的亮点是它没有使用 SDF，也没有使用外部模型或贴图。它把城市分成整数街区格子，用 DDA 沿射线穿过格子；每个格子根据 hash 生成建筑高度、层级体块和屋顶；命中检测则通过 `polygonXY/YZ/XZ` 对屋顶、墙面和地面做解析平面求交。也就是说，它是一个“网格遍历 + 解析多边形求交 + 程序贴图”的城市渲染器。

它适合放在“程序城市的解析几何路线”章节。和 `Glow City` 相比，它的雾光更少，但单栋建筑墙面、窗格、屋顶、地面和可选车辆更细。

它没有外部媒体依赖。

## 代码理解与教学拆解

### 当前代码阅读

基础求交函数有三个：

```glsl
polygonXY(float z, vec2 vert1, vec2 vert2, vec3 camPos, vec3 rayDir)
polygonYZ(float x, vec2 vert1, vec2 vert2, vec3 camPos, vec3 rayDir)
polygonXZ(float y, vec2 vert1, vec2 vert2, vec3 camPos, vec3 rayDir)
```

它们分别求射线与水平屋顶/地面、x 向墙面、y 向墙面的交点。每个函数先按固定平面解参数 `t`，再检查交点是否落在矩形范围内，并返回距离和局部二维坐标。这个设计让后面的墙面贴图可以直接使用 `pol.yz` 之类的局部坐标。

主函数中相机有几段路径：默认绕城市缓慢移动，某些时间段改成沿街道飞行或固定观察。之后通过 `camDir/camSide/camUp` 构造射线。

城市遍历从相机所在格子开始：

```glsl
vec2 square = floor(camPos.xy);
square.x += 0.5 - 0.5 * sign(rayDir.x);
square.y += 0.5 - 0.5 * sign(rayDir.y);
```

每轮处理一个街区 `squarer`，根据 `rand(squarer)` 和 `rand(floor(squarer/10.0))` 决定建筑高度。`quartalR` 让 10x10 区域有相似城市密度，中心区更高，边缘更低：

```glsl
height = -0.15 + 0.4 * random
       + smoothstep(12.0, 7.0, length(fract(squarer/10.0)*10.0-vec2(5.0))) * 0.8 * random
       + 0.9 * smoothstep(10.0, 0.0, length(fract(squarer/10.0)*10.0-vec2(5.0)));
```

楼体不是单个 box，而是最多 4 个高度层 `j`。每层会根据随机值收缩或偏移 footprint：

```glsl
float dia = 1.0 / pow(j, 0.3);
vec2 vert1 = square + sign(rayDir.xy) * (0.5 - 0.37 * (dia - v1));
vec2 vert2 = square + sign(rayDir.xy) * (0.5 + 0.37 * (dia - v2));
```

随后对当前层的屋顶 `polygonXY`、两侧墙 `polygonYZ/polygonXZ` 分别求交，保留最近命中。命中类型 `k` 决定调用 `textureRoof` 还是 `textureWall`。如果没有命中建筑，但射线与地面交点落在当前格子，则调用 `textureGround`。

没命中当前格子后，用类似 DDA 的比较决定下一步跨 x 还是跨 y：

```glsl
if ((square.x + sign(rayDir.x) - camPos.x) / rayDir.x <
    (square.y + sign(rayDir.y) - camPos.y) / rayDir.y) {
    square.x += sign(rayDir.x);
} else {
    square.y += sign(rayDir.y);
}
```

墙面纹理 `textureWall` 是画面信息密度最高的部分。它根据 building id `squarer` 生成 `wallColor` 和 `windowColor`，再用 `wsize` 把墙面划分为窗格。`contur` 处理外边框和内部竖向结构，`window = floor(...)` 是单个窗户 id。窗户亮灭由两类随机控制：

```glsl
float random = rand(squarer*s*maxPos.y + window);
float randomZ = rand(squarer*s*maxPos.y + floor(vec2((pos-contur).y)/wsize/2.0));
float windows = floorFactor * sin(randomZ*5342.475379 + ... * window.x);
```

`random` 给每个窗独立开关，`randomZ` 给同一楼层/行一个相位，形成整排窗户的规律变化。`blH/blV` 根据距离、分辨率和视线角度调整 smoothstep 宽度，是简化抗锯齿，避免远处窗格闪烁过硬。

`textureRoof` 用多层矩形边框画屋顶结构；`textureGround` 画街区地面和建筑基座。`cars` 函数可以生成红蓝车灯，但源码里 `#define CARS` 被注释，所以默认画面没有车辆。

### 教学拆解

建议按七步读：

1. 先读 `polygonXY/YZ/XZ`，理解解析平面求交的返回值。
2. 再读相机路径，确认不同时间段视角为什么变化。
3. 再读 grid DDA 更新 `square` 的逻辑，理解城市 cell 如何被访问。
4. 再读高度生成，理解 10x10 区块和中心距离如何影响 skyline。
5. 再读楼层循环 `nf`，理解多层 footprint 如何形成不同楼型。
6. 再读 `textureWall`，理解窗格、边框、亮灭和抗锯齿。
7. 最后读 `textureGround/textureRoof/cars`，理解地面、屋顶和可选车灯如何补全城市。

练习时可以先把 `I_MAX` 降低，看 DDA 访问深度对远景的影响；再打开 `#define CARS`，观察车灯如何给街道添加运动线索；也可以固定 `height`，比较楼高随机性对城市轮廓的贡献。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 大型场景组织、材质 ID、模块化与镜头。辅助关联：Hash、随机、噪声与 fBM、2D 形状函数、mask 与抗锯齿。难度 4，定位：核心样本。

学习说明：

一个无 SDF、无贴图的程序城市 shader。它用整数街区 DDA 找到射线经过的建筑 cell，再用解析平面求交计算屋顶、墙面和地面命中；每个建筑由随机高度、多层收缩 footprint、程序窗格、屋顶边框和街区地面组成。它展示了另一条城市渲染路线：不靠通用 raymarch，而是利用城市天然网格结构做定制几何求交。

在学习地图里，它是“程序建筑生成与解析求交”的案例。它适合和 SDF 城市、voxel 城市、grid DDA 城市对照阅读。

学习要点：
- 城市街区天然适合 grid traversal，不必把所有建筑放进一个全局 SDF。
- 解析平面求交能快速得到墙面局部坐标，方便程序窗格和屋顶图案。
- 楼高可由大区块随机和 cell 随机叠加，既有城市分区又有单栋变化。
- 窗口贴图可以完全由局部坐标、楼层 hash 和 smoothstep 抗锯齿生成。

练习方向：
- 先实现 `polygonXY/YZ/XZ` 三个解析平面求交，并显示返回的局部二维坐标；这条城市路线依赖解析面命中，而不是通用 SDF raymarch。
- 做街区 DDA 遍历调试图：从相机所在 `square` 开始，标出每一步跨 x 还是跨 y、当前 cell 编号和最近命中距离；城市网格天然适合定制遍历。
- 用 cell 随机、10x10 大区块随机和中心距离生成楼高，比较均匀楼高与分区 skyline 的差异；大区块提供城市区域感，单栋随机提供局部变化。
- 对每栋楼最多四层收缩 footprint 做调试色，理解楼型变化不是单个 box；每层 footprint 都要保留墙面局部坐标，方便后续贴窗。
- 拆 `textureWall`：窗格划分、每窗随机、每行相位、距离/分辨率相关 AA 分别显示；窗口逻辑要能在近处清晰、远处稳定，而不是全靠后期模糊。
- 决定是否开启 `CARS` 车灯分支前，先把街道、屋顶边框、地面基座和建筑墙面分层显示；车辆是可选氛围层，不是城市几何核心。
- 与 SDF 城市和 voxel 城市做一张对照表：本条优势是快、局部坐标清楚、窗格语法直接；限制是轴对齐、斜墙和复杂屋顶扩展成本高。
- 标注它是轴对齐街区程序城市，没有真实全局光照、复杂建筑结构或模型资产；扩展建筑语法时必须维护好局部坐标和解析求交逻辑。
- 增加 DDA 遍历表。每一步记录当前 `square`、下一次跨 x/y 的距离、测试的 building layer、最近命中和是否提前退出，把城市网格遍历从结果图还原成可读算法。
- 做解析平面命中调试。对 `polygonXY/YZ/XZ` 分别显示命中 `t`、局部 UV、法线方向和面类型，帮助学习者理解墙面、屋顶、地面为什么能直接生成贴图坐标。
- 做窗格抗锯齿压力测试。固定同一栋楼，从近景、中景、远景和斜视角观察 `textureWall` 的 smoothstep 宽度，记录没有距离相关 AA 时远处窗户如何闪烁。
- 做 skyline 控制实验。分别只用 cell random、加入 10x10 district random、再加入中心距离衰减，比较单栋随机、区域高度和城市中心感三种层级。
- 前端学习页建议和 Glow City 成对展示：本条四屏显示 DDA、建筑层、墙面窗格、最终白天城市；Glow City 四屏显示 grid、夜景发光、雾、最终夜景规模。

## 其他信息

### 可复用技巧

- 城市街区天然适合 grid traversal，不必把所有建筑放进一个全局 SDF。
- 解析平面求交能快速得到墙面局部坐标，方便程序窗格和屋顶图案。
- 楼高可由大区块随机和 cell 随机叠加，既有城市分区又有单栋变化。
- 窗口贴图可以完全由局部坐标、楼层 hash 和 smoothstep 抗锯齿生成。
- 可选车灯、屋顶边框和地面基座能显著提高城市可信度。

### 局限

- 没有真实光照模型，建筑主要靠程序颜色、窗口发光和距离衰减表现。
- 楼体是轴对齐矩形平面组合，不支持斜墙、曲面或复杂屋顶。
- 手写条件较多，扩展建筑语法时需要小心维护局部坐标逻辑。
- 默认关闭车辆；如果需要动态街道效果，要启用并调试 `CARS` 分支。

### 二次复查记录

### 学习定位

这个 shader 应该放在“解析多边形程序城市”这一类。它不是 SDF，也不是普通三角网格渲染，而是把城市建筑拆成少量可解析求交的平面矩形：屋顶、两侧墙面、地面都由专门函数计算命中距离和局部坐标。它适合用来学习“当场景结构高度规则时，定制几何求交可以比通用 raymarch 更直接”。

### 源码确认

源码的基础是 `polygonXY`、`polygonYZ`、`polygonXZ`。这三个函数分别与固定 z/x/y 平面求交，再判断交点是否落在矩形范围内，并把局部二维坐标一起返回。后面的 `textureWall`、`textureRoof`、`textureGround` 都依赖这些局部坐标生成窗户、屋顶边框和街道纹理。

城市遍历使用街区格子推进：从相机所在 `square` 开始，每次检查当前街区的多层 footprint。建筑高度由 cell 随机、10x10 大区块随机和中心距离共同决定；最多四层楼体通过不同的 footprint 收缩形成楼型变化。墙面窗户不是贴图，而是根据局部坐标划分窗格，再用每窗随机和每行相位制造亮灭节奏。源码里的 `CARS` 分支默认关闭，所以当前画面主要依靠建筑、窗户和街区地面成立。

### 和相邻案例的区别

与 `Glow City` 相比，`Morning city` 的城市氛围不靠重雾和地面辉光取胜，而是把墙面、屋顶和地面纹理写得更完整。它更像一个程序建筑表面生成范例；`Glow City` 更像一个夜景规模和光雾范例。学习时可以把两者配对：前者看建筑表面语法，后者看大尺度城市光效。

### 学习建议

建议按“求交函数 -> 街区遍历 -> 楼高生成 -> 墙面纹理”的顺序读。尤其要留意 `textureWall` 里与距离、分辨率、视线角度相关的 smoothstep 宽度，它虽然不是完整 mipmap，但解决了远处窗格硬闪和锯齿的问题。这个细节比单纯增加窗户随机数更重要。

### 质量审计记录

审计结论：这是无 SDF、无模型的解析多边形程序城市案例，应放在 composition.large-scene-organization / analytic polygon city traversal 节点。它和 Glow City 同属城市 grid 路线，但本条更强调墙面、屋顶、地面和窗格的局部坐标语法。

教学拆解应从 `polygonXY/YZ/XZ` 开始：射线与固定平面求交后，判断是否落在矩形范围并返回局部坐标；街区遍历按 `square` 逐格推进，每个格子生成随机楼高和最多四层收缩 footprint；命中墙面后 `textureWall()` 用局部坐标划窗格，每窗随机和每行相位决定亮灭，并用与距离、分辨率、视线角有关的 smoothstep 宽度做简化抗锯齿。屋顶边框、地面基座和可选车灯补全城市语义。

质量边界：建筑是轴对齐平面组合，没有真实光照或复杂屋顶；默认车辆关闭。手册中应把它与 Glow City 成对讲：本条学建筑表面语法，Glow City 学夜景规模、雾和 glow。
