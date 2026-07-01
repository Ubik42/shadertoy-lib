# Fish swimming

```yaml
id: ldj3Dm
name: Fish swimming
author: iq
source_url: https://www.shadertoy.com/view/ldj3Dm
local_folder: assets/love-top-1000/000287-ldj3Dm-Fish_swimming
render_sample: artifacts/render-samples/ldj3Dm-Fish_swimming.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一条粉白条纹鱼在浅海海底上方游动，鱼体有明显摆尾姿态，海底有礁石、沙粒和水面折射光纹。整体不是卡通鱼，而是用 SDF 做出比较完整的生物形体、材质和水下光照。

## 代码理解

单 Image pass。`sdFish` 是核心：它把鱼看成一条由 7 段骨架组成的弯曲中心线。每段根据 `fishTime` 计算摆动角度，点到骨架段的最近距离决定身体主干半径；半径沿身体参数 `h` 改变，头部、腹部和尾部自然收缩。

鳍和尾巴不是贴图，而是额外的薄 SDF：代码根据第二段骨架方向构造局部坐标，做两个侧鳍，再用 smooth min 融合到身体。鱼嘴用负形状切出，背鳍用 `smoothstep` 和高频正弦控制轮廓。`sdSeaBed` 用多张噪声/纹理高度生成海底，`map` 在鱼和海底之间取最近距离，并把材质 id、身体参数传给着色。

相机跟随 `fishPos`，鱼位置沿 z 前进；屏幕射线还有水下扰动。着色部分针对鱼体、海底、水面泡沫/焦散和雾分别处理。

## 重写简介

一个用骨架式 SDF 建模的游鱼 shader。鱼身由随时间摆动的分段中心线和半径函数生成，鳍、尾、嘴和纹理再作为局部 SDF 与材质层叠加；场景同时包含纹理海底、水面焦散、雾和水下镜头扰动，形成完整的水下游动效果。

## 可复用技巧

- 生物体可以先建一条动态骨架，再用“点到骨架段距离 + 半径函数”生成主体。
- 身体参数 `h` 可以同时驱动半径、纹理、颜色和局部附属结构。
- 鱼鳍这类薄片结构适合在局部坐标中用 box/ellipsoid SDF 近似。
- 相机跟随目标位置，加一点屏幕扰动，就能强化水下运动感。

## 局限

- 源码声明了严格限制，包括不能分发、商用、再托管或用于训练 AI 模型；这里仅作为本地理解笔记记录。
- 鱼的拓扑和参数是手工定制的，不是通用鱼类生成器。
- 纹理、水下焦散和材质依赖多通道资源，迁移需要保留资源映射。

