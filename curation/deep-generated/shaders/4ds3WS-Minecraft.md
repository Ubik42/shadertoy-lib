# Minecraft

```yaml
id: 4ds3WS
name: Minecraft
author: reinder
source_url: https://www.shadertoy.com/view/4ds3WS
local_folder: assets/love-top-1000/000160-4ds3WS-Minecraft
render_sample: artifacts/render-samples/4ds3WS-Minecraft.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_4
```

## 视觉判断

截图是典型 Minecraft 风格体素地形：草地方块、泥土侧面、树干、树叶、云层和蓝天都由整齐方块组成。视角略低，前景是起伏草地和几棵树，远景有雾化后的地形与云。

## 代码理解

单 Image pass，思路是把 Minecraft 世界压缩成一个程序化 voxel DDA renderer。`mapTerrain` 用纹理噪声和 2D noise 生成高度场，并用 `SEALEVEL` 限制最低高度。`map(c)` 在整数格坐标上判断是否有方块：低于地形高度的是地面，哈希选出的格点长出树干和树冠，高空按 sin/noise 条件生成云。代码里还保留房子相关分支，但默认未开启。

`castRay` 是核心体素遍历。它从相机位置所在格开始，计算射线到三个方向格子边界的距离，每步进入最近的相邻格，最多走 `MAXSTEPS=180`。当 `map` 判断当前格有实体时，返回命中距离、方块坐标和命中的面方向。阴影/可见性用短版 `castVRay` 做，步数更少。

材质由 `mapMaterial` 和 `getMaterialColor` 决定。草、泥土、石头、木头、树叶、水、云都有不同的贴图坐标和颜色分支；面朝向也会改变采样方式。命中后根据法线构建面内 uv，再算漫反射、太阳阴影、背光、天空光和环境遮蔽。`edges`/`corners` 查询邻居占用，给方块边缘和角落增加 AO。

相机沿 `path(t)` 在地形上方飞行，路径会根据地形高度抬升，避免穿地。最后叠加雾、gamma 和 vignette，让硬边体素场景更接近完整游戏画面。

## 重写简介

一个完整的程序化 Minecraft 体素渲染器。它用高度场和 hash 生成地形、树和云，再用整数格 DDA 沿射线逐块遍历，命中后按方块材质、面方向、阴影和邻居 AO 着色。

## 可复用技巧

- 体素世界可直接在整数格函数 `map(c)` 中生成，不必存完整地图。
- DDA 遍历天然给出命中面法线，适合方块材质按面采样。
- 邻居占用查询可以做出低成本方块 AO，明显提升体积感。
- 相机路径跟随高度场，是程序化地形 flythrough 的常用安全做法。

## 局限

- 世界内容是函数生成，缺少编辑、破坏、加载区块等游戏系统。
- 阴影步数短，主要是视觉提示，不是全局光照。
- 纹理依赖噪声输入，本地渲染要保证输入通道完整。

## 二次复查记录

这条应放进“体素世界渲染：整数格 map、DDA 命中与方块材质”章节。它把 Minecraft 风格世界压成 `map(c)` 这个整数格占用函数：`mapTerrain` 给地形高度，hash 决定树干/树叶位置，高空条件生成云，海平面 `SEALEVEL` 决定低处水体。

`castRay` 是标准体素 DDA：从相机所在格开始，计算射线到 x/y/z 格边界的距离，每次跨到最近边界的相邻格，直到 `map(pos)` 命中或超过 `MAXSTEPS`。这个过程天然给出命中方块坐标 `vos` 和面方向 `dir/nor`，后续 `mapMaterial` 与 `getMaterialColor` 才能按顶面、侧面、树叶、水、云等不同规则采样颜色。

教学上它比普通 raymarch 更适合讲“方块世界为什么不需要 SDF”。邻居查询 `edges` 和 `corners` 给方块接缝做低成本 AO，`castVRay` 用短 DDA 处理太阳阴影，相机 `path` 随地形高度抬升。它是完整体素渲染器雏形，但不是可编辑游戏引擎。

## 后续复查重点

- 标签建议：voxel DDA、Minecraft terrain、integer occupancy、block material、neighbor AO、procedural trees。
- 手册中建议和连续 SDF raymarch 并列，说明命中条件和法线来源完全不同。
- 前端可标注“纹理/噪声通道敏感”，便于排查本地预览差异。

## 质量审计记录

审计结论：这是 CC BY-NC-SA 4.0 授权的 Minecraft 风格体素渲染器。它适合放在 voxel/grid 章节，作为“整数占用函数 + DDA 命中 + 方块材质”的参考实现。

教学拆解应先讲 `map(c)`：地形高度、树、云和水都由整数格坐标与 hash/noise 决定，不需要存储完整地图。随后讲 `castRay` 的 DDA 遍历：从相机所在格出发，每步跨到最近的 x/y/z 边界，命中后天然获得方块坐标和面法线。材质、邻居 AO 和短 DDA 阴影都围绕这个整数格命中结果展开。

质量边界：这不是可编辑游戏引擎，缺少区块加载、破坏/放置和真实全局光照；纹理/噪声输入对画面很重要。手册中应明确它和连续 SDF raymarch 的差异。
