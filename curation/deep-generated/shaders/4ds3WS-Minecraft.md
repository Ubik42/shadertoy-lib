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
