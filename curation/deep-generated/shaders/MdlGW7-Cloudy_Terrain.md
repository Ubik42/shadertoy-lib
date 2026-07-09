# Cloudy Terrain

```yaml
id: MdlGW7
name: Cloudy Terrain
author: iq
source_url: https://www.shadertoy.com/view/MdlGW7
local_folder: assets/love-top-1000/000401-MdlGW7-Cloudy_Terrain
render_sample: artifacts/render-samples/MdlGW7-Cloudy_Terrain.png
deep_status: reviewed_visual_and_code_restricted_volume_forest_cloud_motion_vector_quality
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

## 二次复查记录

这篇是体积自然场景的经典分层案例。Buffer A 不是一次性 raymarch 全部东西，而是按地表、树林、湖面、云层分阶段处理。`envelope` 用纹理控制地形高度和湖区 mask，`mapTerrain` 只是 `pos.y - envelope(pos)`；命中地形后，`raymarchTrees` 从地形附近开始沿射线体积合成树冠密度。树不是单棵模型，而是 0 到 1 高度范围内的密度场，密度由高度比例、纹理和湖区排除共同决定。

云层是另一套体积。`mapClouds` 把 2.8 附近的高度层与 fbm 结合成云密度，`raymarchClouds` 用最多 64 步线性合成，并额外积累 `rays` 作为阳光穿云的亮线。湖面则走解析平面相交，用噪声法线做反射和 Fresnel。这样同一帧里有三种求交/合成范式：高度场地形、体积树林、体积云、平面湖面。

后处理也值得重点讲。Buffer A 把颜色写到 rgb，把速度向量压缩进 alpha：它把当前命中的世界点投影到上一帧相机，得到旧屏幕位置，再把当前/旧屏幕差编码成一个 float。Image pass 解包 alpha，沿速度方向采样 32 次做线性 motion blur。教学上这篇应作为“昂贵体积场景如何靠分层和 motion vector 成片”的案例，而不是只当云或树的样例。

## 质量审计记录

这篇应归到“体积树林 / 低云层 / 地形飞行 / motion vector 后处理”。它不是单棵树或真实森林实例化，树冠主要是高度场上方的体积密度层。本地样张的大片黄绿色模糊树冠、低云、湖区和强运动模糊都对应源码分层。

Buffer A 做主渲染：`envelope()` 控制地形高度和湖区；`mapTerrain()`/`raymarchTerrain()` 命中地表；`mapTrees()`/`raymarchTrees()` 把 0..1 高度范围内的纹理密度解释为树林；`mapClouds()`/`raymarchClouds()` 在上方高度层合成云，并额外积累 sun rays；湖面用解析平面相交加噪声法线和 Fresnel。Image pass 解压 Buffer A alpha 中的速度向量，并沿速度方向采样 32 次做 motion blur。

授权要单独标红：Image pass 写明 IQ 严格限制，禁止托管、展示、分发、商用/非商用项目、NFT 和 AI 训练，只允许教育材料中链接 URL、署名和未修改截图；Buffer A 又有 CC BY-NC-SA 3.0 标识。知识库只把它作为本地学习案例和技术拆解，不应把源码纳入可复用素材。
