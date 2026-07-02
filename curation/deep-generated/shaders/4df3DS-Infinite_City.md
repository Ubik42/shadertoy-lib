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
