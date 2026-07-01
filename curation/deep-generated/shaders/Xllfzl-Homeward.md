# Homeward

```yaml
id: Xllfzl
name: Homeward
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/Xllfzl
local_folder: assets/love-top-1000/000235-Xllfzl-Homeward
render_sample: artifacts/render-samples/Xllfzl-Homeward.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是黑色飞鸟穿过岩壁峡谷，远处强光从洞口和山谷间透进来。岩面有大量竖向侵蚀纹理和积雪/浅色高光，鸟本身几乎是剪影，但翅膀姿态和体积仍能辨认。画面有电影镜头感，重点是路径、光照和前景剪影。

## 代码理解

Buffer A 专门做每帧只需算一次的动画状态，把太阳方向、相机位置/目标、鸟的位置、朝向、拍翼、头部倾斜和转向等写到少量像素里。Common 提供 `cameraPath` 和相机矩阵。Buffer B 渲染峡谷地形、天空、云、阴影和鸟在地面上的投影。Image pass 读取 Buffer A 的状态后，用 `featherBox`、`featherTailBox`、`map` 和 `marchScene` 把鸟的身体、翅膀和羽毛作为 SDF 进行 raymarch，并叠加镜头光晕。

Sound pass 还用声道合成风声和鸟叫，`Tract`/`crow` 一类函数让声音与画面主题绑定。这个 shader 的结构很清楚：昂贵但全屏共享的动画参数先缓存，地形和鸟分开渲染，最后合成成穿越峡谷的一镜到底。

## 重写简介

一个多 pass 峡谷飞行短片 shader。它把相机路径和飞鸟动画缓存到状态 buffer，单独渲染岩壁峡谷与天空，再用 SDF 羽毛盒子构建飞鸟剪影，并配有程序化风声和鸟叫。

## 可复用技巧

- 对所有像素相同的动画参数可以写入单像素 buffer，避免每个 fragment 重复计算。
- 主体剪影不一定需要高明度材质，只要姿态和背景光强足够，就能产生强叙事感。
- 地形 pass 中加入主体投影，可以让分 pass 渲染的对象更可信地融入环境。
- 声音 pass 能补足画面语义，特别适合飞行、天气和生物动作。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地只采集静帧，没有评估完整镜头路径和声音同步。
- 由于画面主体是剪影，自动视觉分类容易漏掉 SDF 建模与动画状态设计。
