# Global Wind Circulation

```yaml
id: MdGBWG
name: Global Wind Circulation
author: davidar
source_url: https://www.shadertoy.com/view/MdGBWG
local_folder: assets/love-top-1000/000245-MdGBWG-Global_Wind_Circulation
render_sample: artifacts/render-samples/MdGBWG-Global_Wind_Circulation.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一张世界地图上的风场可视化：灰色海陆轮廓上覆盖大量蓝色流线，北半球和南半球都有旋涡、纬向风带和局部高低压旋转结构。它更像气候模型演示，而不是装饰性地图。

## 代码理解

Buffer A 存储 1-bit 海陆地图，数据由压缩位图和调色板解码。Buffer B 在一张 buffer 的四个象限中依次计算四个 pass：`mslp` 按纬度和海陆生成平均海平面气压及季节变化项，`pass1` 做水平高斯模糊，`pass2` 做垂直模糊，`pass3` 根据 `iTime` 模拟月份生成时间相关气压，`pass4` 从相邻气压差得到梯度，并加入随纬度变化的 Coriolis 项得到风向量。

Buffer C 使用 `getVelocity` 和 `getPosition` 对粒子/流线做反复推进，让风流线能沿向量场运动。Image pass 再把海陆图、气压/风线和地图轮廓合成，支持原始矩形投影，也预留了 Mollweide 投影开关。

## 重写简介

一个基于海陆图和简化气压模型的全球风场 shader。它先按纬度、海陆和季节生成平均海平面气压，再通过模糊、压力梯度和 Coriolis 项得到风向量，最后用流线把全球环流可视化到世界地图上。

## 可复用技巧

- 可把一个 buffer 切成四个象限，在同一纹理中缓存多个中间场。
- 从压力场的邻域差分生成风向，再加纬度相关 Coriolis 项，是轻量气候可视化的核心。
- 海陆图可压缩进 shader 数据，避免外部纹理依赖。
- 流线/粒子位置单独缓存，能把静态向量场变成动态风场。

## 局限

- 这是简化气候模型，不是数值天气预报。
- Common 中包含 Hash without Sine 的 CC BY-SA 4.0 来源，复用时要保留对应来源。
- 地图分辨率是 2.5 度级别，海岸线和局地风都很粗略。
