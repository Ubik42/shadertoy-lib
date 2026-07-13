# Cyberspace data warehouse

```yaml
id: NlK3Wt
name: Cyberspace data warehouse
author: bitless
source_url: https://www.shadertoy.com/view/NlK3Wt
local_folder: assets/love-top-1000/000160-NlK3Wt-Cyberspace_data_warehouse
render_sample: artifacts/render-samples/NlK3Wt-Cyberspace_data_warehouse.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 hex grid 到等距 cube 的赛博数据仓库 shader。它把每个六边形 cell 拆成方块顶面和侧面，在格子上生成开合孔洞、升降发光球和闪烁数据像素，形成无限滚动的蓝色数据空间。

## 视觉理解

截图是蓝色赛博空间数据仓库：等距立方格铺满画面，格子上有发光球、方形孔洞和闪烁数据块。整体像俯视的无限服务器/数据栈，既有规则重复，也有局部随机动画。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，核心是把 2D hex grid 变成等距立方体。`getHex` 来自 Shane 的极简六边形网格工具，返回当前 hex cell 和局部坐标。`HexToSqr` 再把 hex 局部坐标划分成 cube top/right/left 三个面，使一个六边形 tile 看起来像等距立方体。

`sphere(hx, st, sm, R)` 给每个 cell 生成数据球和孔洞动画。局部时间 `T` 用 cell hash 错开相位；孔洞直径先打开、保持、再关闭，发光球的 y 高度同步升起、停留、下沉。函数同时负责孔洞内壁、孔边亮线、球体高光和颜色过渡。

`pixel(hh, sm, st, s, n, R, C)` 在 cube 面上绘制 10x10 风格的数字块。每个像素块由局部 id 和 hash 决定是否亮起，颜色受面朝向影响，侧面还会混入球体反射。`tile(uv, C)` 组合当前 cell 和邻近几个 cell 的像素块，并在顶面或侧面放置球/反射。

主函数先做屏幕坐标归一化、缩放脉冲、径向畸变和随时间平移，再绘制 tile。因为所有内容都基于 cell id/hash，本质上是一张无限滚动的等距数据地面。

### 教学拆解建议

- 标签建议：isometric tile、hex grid、cyberspace UI、cell hash animation、data pixels、fake cube。
- 手册中建议画出 `hex local coord -> cube face -> sphere/pixel modules`。
- 可和 Isometric City 对比：本条是 hex/cube 数据空间，城市条目是正交等距 tile 物件排序。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、火焰、极光、闪电、等离子与能量线。难度 3，定位：核心样本。

学习说明：

一个 hex grid 到等距 cube 的赛博数据仓库 shader。它把每个六边形 cell 拆成方块顶面和侧面，在格子上生成开合孔洞、升降发光球和闪烁数据像素，形成无限滚动的蓝色数据空间。

学习要点：
- 六边形 tile 可通过局部坐标划分伪装成等距 cube。
- 用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。
- 顶面物体与侧面反射共用同一球体函数，能低成本增加空间感。
- 数据块这类 UI 细节适合用小网格 id/hash 绘制，不需要纹理。

练习方向：
- 第一阶段建立等距 cube。实现 `getHex -> HexToSqr`，把一个 hex cell 分成 top/right/left 三个面，分别输出面 id、局部坐标、明暗、边线和绘制顺序。先让单个 cube 的体积感成立。
- 第二阶段铺开 hex grid。显示 cell id、邻接关系、局部原点和屏幕滚动方向，检查等距 cube 是否能无缝铺满画面。这个场景的无限空间感来自稳定网格，而不是 3D 摄像机。
- 第三阶段打散局部节奏。用 cell hash 给每个 cube 分配孔洞、发光球、像素块、颜色闪烁和升降相位，观察同步运动、完全随机和错峰运动的重复感差异。hash 相位是避免平铺单调的核心。
- 第四阶段拆 `sphere` 模块。先画开合孔洞，再加发光球升降、孔边亮线、侧面反射和反射衰减，确认顶面物体与侧面反射共用同一结构。把反射层单独显示，帮助理解假 3D 体积感。
- 第五阶段拆 `pixel` 模块。在 cube 面上做小网格 id/hash 闪烁，测试 5x5、10x10、16x16 数据密度、刷新频率、亮度 ramp 和随机保持时间对 UI 细节的影响。数据像素越密，越要控制闪烁节奏。
- 第六阶段加入全局运动。叠加屏幕缩放脉冲、径向畸变、平移滚动、蓝色雾化和中心亮度，引导视线进入无限数据空间。全局运动应服务空间叙事，不要盖过局部 cube 结构。
- 第七阶段做主题变体。把蓝色数据仓库改成橙色能源网格、绿色终端矩阵、灰白技术蓝图和低亮度后台监控，记录 face lightness、ramp、闪烁频率和雾化强度需要如何重调。
- 第八阶段写边界说明。它是 2D 等距假 cube，不是真实 3D camera、raymarch 或体素场；复杂遮挡依赖绘制顺序，扩展真实 3D 物体会很困难。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 2D 等距数据空间样本，适合放在 hex grid、局部坐标、UI 数据块和程序动效章节。
- 前端分层建议：显示 hex cell、cube face id、局部坐标、孔洞动画、发光球升降、侧面反射、数据像素网格和全局滚动/径向畸变。
- 教学重点：无限数据仓库感来自稳定 tile 系统、cell hash 错峰动画和面明暗，而不是真实 3D camera。
- 主题迁移：蓝色数据空间、橙色能源网格、绿色终端矩阵、灰白蓝图都可作为 preset，重点调整 ramp、闪烁频率和雾化。
- 前端展示建议：做成“Isometric Data Tile 页”，用 `hex local coord -> cube face -> sphere/pixel modules` 流程图解释伪 3D UI 空间。

## 其他信息

### 可复用技巧

- 六边形 tile 可通过局部坐标划分伪装成等距 cube。
- 用 cell hash 偏移动画相位，可以让重复网格拥有丰富局部节奏。
- 顶面物体与侧面反射共用同一球体函数，能低成本增加空间感。
- 数据块这类 UI 细节适合用小网格 id/hash 绘制，不需要纹理。

### 局限

- 等距立体是 2D 构造，不是真实 3D camera 或 raymarch 场景。
- 视觉依赖蓝色发光调色，换主题需要重写 face lightness 和 ramp。
- 局部遮挡关系由绘制顺序近似，复杂物体叠加会受限制。

### 二次复查记录

这条应放进“2D 等距系统：hex cell、伪 cube 面与数据动画”章节。它不是 3D 场景，而是把 `getHex` 返回的六边形 cell 局部坐标交给 `HexToSqr`，再把一个 hex tile 划分成 cube 的 top/right/left 三个面。立体感来自面划分、明暗和绘制顺序。

`sphere` 与 `pixel` 是两个数据化动效模块。`sphere` 用 cell hash 错开局部时间 `T`，让孔洞按打开、保持、关闭循环，发光球同步升降并绘制高光/内壁/孔边；`pixel` 在 cube 面上用小网格 id 和 hash 生成闪烁数据块，并根据面方向调整颜色和反射。

教学上它适合放在 UI/信息可视化类 shader，而不是几何 raymarch。主函数只做缩放脉冲、径向畸变和平移滚动，复杂感完全来自 cell id、hash 和局部动画相位。它说明 2D tile 系统也能做出“无限数据仓库”的空间叙事。

### 质量审计记录

审计结论：这是一个 2D 等距数据空间案例，源码没有明确统一许可证。它不使用 3D camera 或 raymarch，而是通过 hex grid 局部坐标和伪 cube 面划分构造赛博空间叙事。

教学拆解应先讲 `getHex -> HexToSqr`：六边形 cell 被分成 top/right/left 三个面，明暗和绘制顺序提供体积感。随后讲 `sphere` 的孔洞开合/发光球升降和 `pixel` 的小网格数据块闪烁，二者都由 cell hash 错开相位，避免重复感。

质量边界：局部遮挡是绘制顺序近似，复杂 3D 物体无法自然扩展；视觉强依赖蓝色发光主题。手册中应与 Isometric City 对照：一个是数据 UI 空间，一个是城市 tile 管线。
