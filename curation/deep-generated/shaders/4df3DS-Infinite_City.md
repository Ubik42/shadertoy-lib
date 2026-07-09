# Infinite City

```yaml
id: 4df3DS
name: Infinite City
author: TekF
source_url: https://www.shadertoy.com/view/4df3DS
local_folder: assets/love-top-1000/000153-4df3DS-Infinite_City
render_sample: artifacts/render-samples/4df3DS-Infinite_City.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 视觉判断

截图是高空俯视的无尽城市。大量方块楼宇铺满地平线，近处楼顶和道路有清楚层次，远处被蓝白雾气吞没。

## 代码理解

单 Image pass，但依赖两个输入纹理：`iChannel0` 用作随机源，`iChannel1` 用作反射环境。`Rand` 从随机纹理读取 cell seed。`VoronoiPoint` 在每个整数网格点附近生成随机偏移中心，距离采用曼哈顿长度，让城市块形更硬朗。

`Voronoi` 同时找最近点和次近距离差。`DistanceField` 用最近 cell 的随机数决定楼高，用 `v.z` 的次近差构造楼体侧墙/道路边界，再和随机高度平面、地面平面组合成城市等值面。代码里为了处理高度不连续带来的精度问题，会在接近表面时 clamp 高度距离，并用 `sqrt(f*f+h*h)` 改善侧墙和屋顶交界。

主函数根据鼠标和时间设定相机，默认是高空斜视。raymarch 最多 300 步命中城市后，按 building seed 生成楼体颜色，`fract(pos.y*8.0)` 做楼层条纹，`abs(v.z-.08)` 做道路。反射用 Fresnel 和环境纹理混合，最后加高度 AO 和雾化吸收。

## 重写简介

一个用 2D Voronoi 快速生成无限城市等值面的 shader。每个 cell 代表一栋楼，最近/次近距离差决定街区边界，随机高度决定楼顶，再通过楼层条纹、道路、反射和远雾形成城市群。

## 可复用技巧

- Voronoi 最近点可以给对象 id，次近距离差可以给街道/边界。
- 随机楼高和楼层条纹足以让大量 box-like 建筑产生密度感。
- 对不连续高度场做局部 clamp，可以缓解 raymarch precision 问题。
- 远景雾既遮住重复结构，也能强化城市尺度。

## 局限

- 随机性依赖外部纹理，移植到纯函数 hash 需要重新调分布。
- 楼体是 Voronoi 等值面伪建筑，不是真正可进入的城市几何。
- 高度不连续仍然会带来步进误差，代码只是为当前视角做了补偿。

## 二次复查记录

`Infinite City` 是学习“程序化城市体量”的好案例，但它不是网格实例化城市，也不是模型资产拼装。它用 2D Voronoi cell 表示街区和建筑 id，再把 cell seed 映射成高度、颜色、道路和楼层纹理。结果看起来像无穷城市，是因为同一个距离函数可以在任意 `xz` 位置重复求值，而不是因为场景里真的保存了大量建筑。

核心结构是 `Voronoi` 与 `DistanceField` 的耦合。最近 cell 给建筑归属，次近距离差给街区边界，道路则可以从边界附近的距离范围中取出来。`DistanceField` 把垂直高度平面、楼体侧墙和地面组合成可 march 的等值面。由于每栋楼高度随机，SDF 会出现不连续，源码专门用 clamp 和 `sqrt(f*f+h*h)` 缓解屋顶/侧墙交界处的步进问题。这个细节很值得教学，因为它说明程序化距离场经常不是完美数学 SDF，需要工程补偿。

它的独特亮点是用很少的输入制造巨大尺度。楼层条纹来自 `fract(pos.y * 8.0)`，道路和楼顶来自 Voronoi 边界与高度，远处用雾吞掉重复。这个案例适合和“无限地形”“无限隧道”一起讲：无限感来自坐标域函数，而不是无限数据。

## 后续复查重点

- 补 Voronoi 最近点、次近距离差、道路宽度、随机楼高之间的关系图。
- 复查 `iChannel0/iChannel1` 的纹理用途，在前端源码页清楚标出外部输入。
- 后续和其他 city/cityscape shader 合并成“城市生成：网格实例、Voronoi 街区、SDF 城市”的多层分类。

## 质量审计记录

审计结论：这是程序化城市体量生成案例，源码标注 CC BY-NC-SA 3.0。它的核心不是实例化大量建筑，而是用 2D Voronoi cell 在任意坐标处重建街区、楼高、道路和材质。

教学拆解应把 `Voronoi` 与 `DistanceField` 的关系画出来：最近 cell 给建筑 id，次近距离差给街道/边界，随机 seed 给楼高和颜色，高度场再与侧墙、地面组合成可 march 的城市等值面。clamp 与 `sqrt(f*f+h*h)` 的补偿应作为“不连续距离场的工程修补”重点讲。

质量边界：随机源和反射环境依赖外部纹理，城市不可进入，SDF 精度为当前视角服务。手册中应把它纳入“无限空间来自坐标域函数”的城市生成小节。
