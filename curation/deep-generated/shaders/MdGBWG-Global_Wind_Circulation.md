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

## 二次复查记录

这篇不要归到“流体 solver”，更适合放在“物理场生成与向量场可视化”专题。它的核心不是解 Navier-Stokes，而是从一个粗略的地理/气候假设构造全球压力场，再把压力梯度转换成风向量，最后用粒子流线把向量场画出来。教学价值在于：shader 不只可以画材质和几何，也可以把一套简化模型、压缩数据和可视化管线塞进 GPU pass。

Buffer A 是数据层。它把 160x72 左右的 1-bit 海陆图压进 shader 常量，通过 RLE/调色板式解码恢复海洋和陆地信息。这个做法值得单独讲，因为它展示了没有外部贴图时如何把低分辨率地图嵌进源码：精度不高，但足够驱动气候分区和投影绘制。

Buffer B 是模型层，而且用了很典型的“单纹理多象限缓存”。`mslp(uv)` 根据纬度、海陆、季节项生成 mean sea-level pressure 的原始估计；后续象限分别保存水平模糊、垂直模糊、随时间月份变化的压力场，以及最终由压力梯度和 Coriolis 项得到的风向量。`15*sin(lat)*vec2(-grad.y, grad.x)` 这一类项让南北半球风向产生相反偏转，视觉上形成环流和旋涡结构。

Buffer C 是可视化层。它不重新求天气，而是读取风向量场，维护一批随风移动的粒子/流线位置，并用随机增删和透明度累积保持画面不断刷新。Image pass 再把海陆底图、风线、气压调试层和地图投影合成。手册中可把它和“噪声驱动的烟雾流线”放在一起比较：两者都画流线，但一个从气压/纬度模型来，一个从噪声 curl 来。局限是它只能作为气候概念草图，不能预测真实天气；风带和高低压的教育意义大于数值准确性。

## 质量审计记录

审计结论：这篇应归入物理场建模与向量场可视化，而不是流体 solver。它没有解 Navier-Stokes；它从压缩海陆图、纬度/季节压力假设和 Coriolis 近似构造风向量场，再用粒子流线可视化全球环流。

教学手册中建议分成数据层、模型层、可视化层三段：Buffer A 用 1-bit RLE 位图内嵌粗分辨率海陆数据；Buffer B 把一个 texture 分成四个象限，缓存水平模糊、垂直模糊、月份压力场和 `pass4` 风向量；Buffer C 维护沿 `getVelocity` 推进的粒子位置；Image pass 在地图上切换风线和点击显示压力。这个案例能说明 shader 可以承载简化科学模型，而不只是视觉噪声。

质量边界：模型来自 Climate Cookbook/simple modelling，地图约 2.5 度分辨率，只适合教育展示，不能用于天气预测。Common 中包含 Hash without Sine 的 CC BY-SA 4.0 来源，复用时要保留相应授权说明。
