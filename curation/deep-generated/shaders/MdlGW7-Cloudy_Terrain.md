# Cloudy Terrain

```yaml
id: MdlGW7
name: Cloudy Terrain
author: iq
source_url: https://www.shadertoy.com/view/MdlGW7
local_folder: assets/love-top-1000/000401-MdlGW7-Cloudy_Terrain
render_sample: artifacts/render-samples/MdlGW7-Cloudy_Terrain.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是低空掠过一大片模糊的黄绿色森林/地形，天空厚云压得很低，画面带明显运动模糊。它的树更像体积密度场，不是单棵树模型。

## 代码理解

Buffer A 是主渲染，Image pass 做运动模糊和暗角。`envelope` 用纹理决定地形/植被高度和湖区，`mapTerrain` 是高度场距离，`raymarchTerrain` 命中地形。`mapTrees` 把 0 到 1 高度范围内的密度解释成树林，并根据高度比例、纹理、法线和湖区 mask 生成颜色/密度。

`raymarchTrees` 从地形命中附近开始向前体积合成树林，`mapClouds`/`raymarchClouds` 再对上方云层做线性体积 marching。Image pass 读取 Buffer A 里的速度编码，对当前帧沿速度方向采 32 次形成 motion blur。

## 重写简介

一个体积树林和云层的地形飞行场景。它用高度场生成地表，用体积密度模拟成片树冠，用另一个体积层生成低云，并在后处理里用速度向量做运动模糊，形成高速掠过森林和湖区的朦胧自然景观。

## 可复用技巧

- 远景树林可用体积密度层表示，不必实例化树模型。
- 地形、树林、云层可以分成不同 raymarch 阶段叠加。
- 在 alpha/速度通道编码 motion vector，可给昂贵场景加速度感。

## 局限

- 源码有明确严格限制；本地学习可以，公开/训练/复用必须过滤。
- 树木是体积错觉，近距离不会成立。
- 本地截图偏糊，这是 motion blur 和体积采样共同结果。

