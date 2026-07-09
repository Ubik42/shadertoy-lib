# A lot of spheres

```yaml
id: lsX3WH
name: A lot of spheres
author: reinder
source_url: https://www.shadertoy.com/view/lsX3WH
local_folder: assets/love-top-1000/000160-lsX3WH-A_lot_of_spheres
render_sample: artifacts/render-samples/lsX3WH-A_lot_of_spheres.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4
```

## 视觉判断

截图是黑暗地面上密集分布的彩色球体。前景球体较大，远处球体沿网格透视快速缩小，少量发光小球在场景中作为彩色点光源，整体像一个用规则空间分桶加速的动态球体测试场。

## 代码理解

单 Image pass，核心是一个带网格遍历的简化光线追踪器。静态球体按 `GRIDSIZE=8` 落在地面网格里，`getSphereOffset` 用 hash 给每个格子稳定生成偏移，`getSpherePosition` 决定静态球位置和半径。移动球由 `getMovingSpherePosition` 生成，y 坐标使用 `abs(4*t*(1-t))` 做抛物线起落，既是可见球体，也是彩色点光源。

`trace` 先求与地面的交点，再用类似 voxel DDA 的方法沿射线穿过网格格子。它维护当前格子原点、射线倒数、下一格边界距离，并用 `step(dis.xyz, dis.zyx)` 判断下一步跨越哪个轴。每进入一个格子，就解析测试该格中的移动发光球和静态球，保留最近命中。这样不需要遍历所有球体，只检查射线经过的少量格子。

着色阶段把材质分成地面、发光球和普通球。地面与普通球都会遍历命中点附近 3x3 格的移动发光球作为光源，并对地面额外测试附近静态球阴影。发光球颜色来自格子 hash，并加入与法线相关的亮度。最后还有一次反射追踪，地面使用 Fresnel 风格的弱反射，球体反射更强。

相机沿 z 方向持续飞行，x/y 方向轻微摆动。场景看起来有大量球体，但每帧实际是用网格哈希和 DDA 把无限重复空间裁成局部查询问题。

## 重写简介

一个用规则网格加速的动态球体光线追踪 shader。它在每个空间格里用 hash 生成静态球和跳动的发光球，射线用 DDA 穿格，只解析测试经过格子的球体，再叠加点光、阴影和一次反射。

## 可复用技巧

- 对大量程序化实例，可用格子 hash 生成对象，并用 DDA 只访问射线穿过的格子。
- 移动实例和灯光可以共用一套位置生成函数，让动态效果与照明一致。
- 小范围邻域光照比全局遍历更适合 Shadertoy 这类实时场景。
- 先求地面交点再进入格子遍历，可以给开放场景提供稳定的最大距离。

## 局限

- 加速结构固定为规则网格，对非均匀分布或大尺寸对象不够通用。
- 阴影只检查局部邻域，远距离遮挡不会参与。
- 反射只有一次，主要服务视觉丰富度而不追求物理准确。

## 二次复查记录

这条应放进“大量实例渲染：规则网格、hash 实例化与 DDA 光线遍历”章节。它不把所有球体存成数组，而是用 `GRIDSIZE` 将地面划成格子，`getSphereOffset`、`getSpherePosition` 和 `getMovingSpherePosition` 由格子 id hash 出静态球与跳动发光球的位置。

`trace` 是核心教学点。它先确定地面交点作为最大距离，再从当前格开始维护 `pos`、`ri=1/rd`、下一格边界距离 `dis`，每步用 `step(dis.xyz, dis.zyx)` 选择跨越方向。进入一个格子只解析测试该格里的静态球和移动球，避免全局遍历；光照阶段也只查命中点附近 3x3 格的移动灯和静态遮挡。

手册中应突出“无限程序化场景也能做局部查询”。移动球同时是几何和点光源，地面与球体再做一次反射追踪，形成大量物体的空间感。局限是规则网格只适合局部均匀、小尺度实例，远处阴影和多次反射都被有意省略。

## 后续复查重点

- 标签建议：grid acceleration、DDA traversal、procedural instancing、moving point lights、sphere tracing、local shadows。
- 手册中建议画出 `cell hash -> object candidate -> DDA step -> local lighting`。
- 可和 Minecraft 体素 DDA 对比：本条 DDA 用来访问实例格，Minecraft 用来命中实体方块。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的规则网格实例加速案例。它的核心不是球体建模，而是用 cell hash 生成大量实例，并用 DDA 沿射线访问少量候选格。

教学拆解应把 `trace` 作为中心：先求地面交点限定最大距离，再按 `GRIDSIZE` 维护当前格、射线倒数和下一格边界距离；每进入一个 cell，只解析测试该格内静态球与移动发光球。光照阶段也限制在命中点附近 3x3 格，让动态球同时成为几何实例和点光源。

质量边界：加速结构假设实例局部均匀且尺寸受控，远距离阴影和多次反射被省略。手册中应把它和 Minecraft 的实体方块 DDA 对照：本条遍历的是实例候选格，不是直接命中 voxel。
