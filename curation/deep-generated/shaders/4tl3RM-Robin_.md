# Robin

```yaml
id: 4tl3RM
name: Robin
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4tl3RM
local_folder: assets/love-top-1000/000254-4tl3RM-Robin_
render_sample: artifacts/render-samples/4tl3RM-Robin_.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一只程序化建模的知更鸟站在木桩上，灰色身体、橙色胸口、张开的嘴和柔和背景都很清楚。画面有体积感、软阴影和环境光，像一个小型 raymarched 角色场景，而不是 2D 图标。

## 代码理解

Image pass 用 SDF 拼出完整场景。`Map` 中组合了球体、圆柱、线段、圆角盒和 smooth min：身体、头、翅膀、尾巴、鸟嘴、腿、脚趾和木桩都是距离场组件。`Colour` 根据命中的部位给不同材质色，`DoLighting` 叠加太阳光、cubemap 环境光、specular 和阴影。

`Scene` 使用 raymarch 和逐步 alpha 累积来获得柔和边缘。Sound pass 也不是占位：`TweetVolume` 和 `Tweet` 合成多段鸣叫，`mainSound` 再混入背景声，让这个 shader 同时包含画面和声音的完整小场景。

## 重写简介

一个用 SDF 建模、raymarch 渲染并带合成声音的知更鸟场景。它把鸟的身体、翅膀、鸟嘴、腿和木桩拆成距离场部件，用环境光、太阳光、阴影和后期调色做出柔和的冬日角色画面。

## 可复用技巧

- 小型生物/角色可用基本 SDF primitive 分部件拼装，再用 smooth min 消除硬连接。
- 材质色可由 `Map` 返回的对象 id/部位信息驱动，不需要纹理。
- 简单 cubemap 环境光能明显提升 SDF 角色的体积可信度。
- Shadertoy 的 Sound pass 可以为场景补充节奏和情绪，不必只做视觉。

## 局限

- 源码标注 CC BY-NC-SA 3.0。
- 模型是手调 SDF 结构，扩展到其他姿态或动画需要大量重新建模。
- 声音合成和画面共享部分函数，移植时要注意 pass 之间的依赖。
