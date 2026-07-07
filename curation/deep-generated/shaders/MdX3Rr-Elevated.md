# Elevated

```yaml
id: MdX3Rr
name: Elevated
author: iq
source_url: https://www.shadertoy.com/view/MdX3Rr
local_folder: assets/love-top-1000/000787-MdX3Rr-Elevated
render_sample: artifacts/render-samples/MdX3Rr-Elevated.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高速飞越雪山/岩山。前景山坡因为运动和景深略糊，远处山脊清晰，天空有淡云。画面有强烈 demo flythrough 感，地形尺度比 Seascape/Rainforest 更宏大。

## 代码理解

Buffer A + Image。Buffer A 做主要地形渲染，Image pass 读取 buffer 并做模糊/重投影类后处理。地形是高度场：

- `terrainH` / `terrainM` / `terrainL` 是不同精度高度函数。
- `noised` 提供带解析导数的噪声。
- `raycast` / `render` 负责地形求交、软阴影、雾和户外光照。
- `camPath` / `moveCamera` 控制飞行路径。

它是 2009 demo Elevated 的 raymarched 版本，重点是地形 marching、户外光照和相机路径。

## 重写简介

一个程序化山地飞行场景。它用噪声高度场生成大尺度山脉，通过不同精度的高度函数控制 raymarch、法线和细节，再加上户外光照、雾、云和相机飞行路径，形成高速穿越山谷的 demo 场景。适合学习 terrain marching、解析噪声导数和飞行镜头构图。

## 可复用技巧

- 地形 shader 应区分低/中/高精度高度函数，兼顾速度和细节。
- 相机路径是效果的一部分，不是附属功能。
- 雾和远景云能隐藏高度场远处细节不足。

## 局限

- 用途限制严格；本地理解可以，后续训练/公开使用要过滤。
- 固定飞行路径调校充分，自由相机下不一定稳定。

## 二次复查记录

`Elevated` 是高度场飞行场景的经典结构样本。它的核心不是“噪声山脉”四个字，而是同一个地形函数按用途拆成三种精度：`terrainL` 只用 3 层噪声给相机贴地飞行找高度，`terrainM` 用 9 层噪声给 raycast 和 soft shadow 做快速求交，`terrainH` 用 16 层噪声给近处法线和细节。这个分层是实时地形 shader 的关键工程取舍。

高度构造里还有一个细节：每层噪声的导数会累加到 `d`，高度贡献除以 `1+dot(d,d)`。这会压制过陡的局部坡度，让山体更像被侵蚀过的自然地形，而不是普通 fbm 叠出来的毛刺。`raycast` 用 `pos.y-terrainM(pos.xz)` 的高度差推进，`calcNormal` 再用高精度高度函数做距离相关的差分法线，求交和着色预算被分开管理。

画面可信度来自户外光照和相机系统。山体材质按法线坡度、海拔、噪声混合岩石和雪；光照包含太阳直射、soft shadow、天空环境、背光、半角高光、Fresnel 反射和距离雾。`moveCamera` 用 `camPath` 生成高速飞行路径，并把相机高度贴到低精度地形上方；这条路径本身就是构图的一部分。

Buffer A 还输出压缩后的速度向量，Image pass 解码 `data.w` 后沿屏幕速度方向采样 32 次做线性 motion blur，再加暗角和对比度。迁移时应学它的整体预算分配：低精度控制相机与远处，高精度只服务近处法线，雾隐藏远处误差，速度模糊强化飞行感。自由探索型地形则需要重新设计相机碰撞、LOD 和边界处理。
