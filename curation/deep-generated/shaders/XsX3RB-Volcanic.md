# Volcanic

```yaml
id: XsX3RB
name: Volcanic
author: iq
source_url: https://www.shadertoy.com/view/XsX3RB
local_folder: assets/love-top-1000/000511-XsX3RB-Volcanic
render_sample: artifacts/render-samples/XsX3RB-Volcanic.png
deep_status: reviewed_visual_and_code_restricted_volcanic_flythrough_motionblur_quality
```

## 视觉判断

本地截图可信。画面是外星火山地貌飞行镜头：岩石丘陵、苔藓/矿物色表面、远处红色熔岩/烟云和明显运动模糊。它是 terrain raymarch 加云层体积，不是单纯贴图地表。

## 代码理解

Buffer A 渲染主画面，Image 输出。`noise/fbm4` 由 2D texture 派生 3D 噪声；`displacement` 生成岩石地形，`mapTerrain` 是高度场距离；`raymarchTerrain` 找地表，`calcNormal` 和 `softshadow` 做法线与阴影。`lava` 在 xz 平面生成熔岩图案，混入地表颜色和高亮。

`mapClouds/raymarchClouds` 在地形前后叠加烟云/尘雾；`path/moveCamera/setCamera` 定义飞行相机。后面还计算旧相机并重投影，做运动模糊/temporal 处理。

## 重写简介

一个外星火山地形 shader。它用 texture-based 3D noise 和高度场 raymarch 构造岩石地貌，叠加熔岩图案、三平面纹理、软阴影、云雾体积和飞行相机运动模糊。适合学习程序地形、熔岩材质、云层合成和地景飞行镜头。

## 可复用技巧

- 2D 纹理可以通过坐标组合模拟 3D 噪声。
- terrain 与 clouds 分开 raymarch，能控制遮挡和大气层次。
- 熔岩可作为 mask 混入高亮材质，而不必真实流动。
- 相机重投影是给 flythrough 增加速度感的好办法。

## 局限

- 地形仍是高度场，不支持洞穴或悬空复杂拓扑。
- 火山/熔岩是视觉材质，不是物理热流模拟。
- IQ 版权注释通常较严格，文档用途应限于本地理解。

## 二次复查记录

Volcanic 是“飞行地景场景”的完整小系统。Buffer A 同时负责地形、云烟、材质、相机和速度向量；Image 再根据 Buffer A 的 alpha 解码上一帧屏幕位置，沿速度方向做 32 次线性采样，得到飞行镜头的运动模糊。它不是单纯渲染一张地形，而是把镜头语言也放进 shader 管线。

地形层使用 texture-based 3D noise：`noise(vec3)` 把 3D 点折成 2D noise texture 的 uv，再沿 z 插值；`displacement` 结合 fbm 和输入纹理形成高度扰动；`mapTerrain` 把高度场变成可 march 的距离。材质上，`texcube` 做三平面纹理，`lava(pos.xz)` 生成熔岩 mask，按高度和法线朝向把岩石、绿色矿物/苔藓、橙黄熔岩混合起来。

云烟层和地形层分开。`mapClouds` 在 3D 噪声里产生烟尘密度，并用 lava mask 控制出现区域；`raymarchClouds` 在地形命中距离前后做 front-to-back 累积，再把远处烟尘按距离混进天空色。这样地表、熔岩和烟云之间虽然不是物理耦合，却在视觉上共享同一套 lava/noise 线索。

迁移时可以学习它的场景拆法：先做可飞行的高度场，再补地表材质 mask，然后加独立体积烟云，最后用重投影速度做飞行模糊。对游戏/实时 demo 来说，这套结构比追求真实火山模拟更实用；要复用时应重写材质颜色和速度编码，并根据项目许可重新实现，而不是直接搬源码。

## 质量审计记录

本轮复核把它稳定归入“火山飞行地景系统”。本地样张主要呈现低空高速穿越的岩石/矿物地形和明显运动模糊；源码包含 Buffer A 主渲染与 Image 重投影模糊，说明它的重点是完整 flythrough 管线，而不只是地表材质。

技术主线应拆成四层：`mapTerrain()` 与 `raymarchTerrain()` 生成高度场地形；`lava(pos.xz)`、`texcube()` 和三平面纹理混合出岩石、绿色矿物和熔岩高亮；`mapClouds()` 与 `raymarchClouds()` 叠加由熔岩 mask 影响的烟云；Buffer A 把上一帧屏幕位置压进 alpha，Image 再解码速度向量做 32 次线性采样运动模糊。

授权边界明确：源码带 iq 严格版权注释，并禁止训练 AI 模型。知识库中只记录结构、分类和学习拆解；复用时应重写算法实现和美术参数。
