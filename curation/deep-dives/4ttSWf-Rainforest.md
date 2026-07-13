# Rainforest 早期深挖记录

```yaml
id: 4ttSWf
name: Rainforest
author: iq
source_url: https://www.shadertoy.com/view/4ttSWf
local_folder: assets/love-top-1000/001336-4ttSWf-Rainforest
primary_files:
  - image.glsl
  - buffer_a.glsl
external_models: false
external_textures: false
pass_pattern: Buffer A 自反馈 + Image 最终合成
current_deep_note: curation/deep-generated/shaders/4ttSWf-Rainforest.md
```

这是早期单独写的 Rainforest 深挖记录，保留用于追溯分析过程。当前权威深读文档请看 `curation/deep-generated/shaders/4ttSWf-Rainforest.md`。

## 简短结论

这个 shader 不使用模型数据，也不使用图片纹理、cubemap、视频或 mesh 资产。本地目录里只有 Shadertoy 元数据、两个 GLSL 文件和缩略图。

它的多 pass 结构也不是“地形 pass”和“树 pass”分开渲染。几乎整个场景都在 Buffer A 内完成，Image pass 只是采样 Buffer A 并加轻微暗角。

Buffer A 是自反馈的：它读取上一帧自己的 `iChannel0`，把上一帧相机矩阵存在 buffer 前几个像素里，并通过重投影把当前帧和上一帧平均。这是画面随时间稳定的主要原因。

## Pass 结构

```text
Buffer A
  输入：Buffer A 上一帧
  输出：完整场景颜色 + 第一行像素中的相机数据

Image
  输入：Buffer A
  输出：加暗角后的最终可见图像
```

## Buffer A 包含什么

Buffer A 更像一个大型代码模块集合，而不是多个独立渲染层：

- 工具函数和相机辅助函数
- hash、value noise 和带解析导数的噪声
- 2D/3D fbm 变体
- 云密度和云光照
- 地形高度图、地形法线和地形阴影
- 树冠距离场、树冠法线和树冠阴影
- 天空与大气颜色
- 主射线、raymarch、着色、调色和重投影

所以它在概念上是分层的，但技术实现上主要是一个大型场景渲染 pass。

## 地形

地形是高度场：

- `terrainMap(vec2 p)` 返回高度和陡坡/崖壁标记。
- `terrainMapD(vec2 p)` 返回高度和解析法线。
- `raymarchTerrain(...)` 沿相机射线追踪地形高度，并检测射线何时进入树冠高度范围。

山体形状来自世界空间 x/z 坐标上的多层 fbm。崖壁感通过 smoothstep 重塑高度场得到，同时通过链式法则传递导数，保证法线和光照仍然连贯。

## 树冠

树不是植物模型，而是程序化距离场近似：

- `treesMap(...)` 检查采样点附近的网格单元。
- 每棵潜在树的位置由 hash 决定。
- 树体主体是 `sdEllipsoidY` 形式的椭球距离函数。
- 噪声扰动椭球，让它们读起来像不规则树冠。
- 材质变化来自 hash/fbm。

这种做法适合远景。近看时它不会像真实单棵树，但在山谷视角里足以形成森林整体印象。

## 云和大气

云不是一层贴图，而是由动画 3D fbm 和解析导数生成：

- 云密度来自程序噪声。
- 云法线来自导数。
- 云阴影沿太阳方向采样。
- 最终云色按累计透明度叠加到地形/树冠上。

天空和雾效是针对这个镜头调过的，所以整体画面更像有构图的作品，而不是通用大气模块。

## 重投影

Buffer A 末尾会：

1. 从上一帧 buffer 读取上一帧相机矩阵。
2. 把当前世界空间命中点投影到上一帧屏幕空间。
3. 采样上一帧颜色。
4. 混合旧颜色和新颜色。

这会平滑噪声和昂贵 raymarch 带来的抖动。第一帧通常不是最佳观感，需要短暂收敛。

## 本地整理备注

在本知识库中，它是以下主题的强案例：

- 程序化自然景观组织
- 单 buffer 自反馈渲染
- 带解析导数的高度场地形
- 用椭球 SDF 假装远景植被
- 带导数法线的程序云
- 通过重投影做时间平滑

它可以被标为“多 pass”，因为 Shadertoy 结构上有 Buffer A + Image；但从语义上看，它更接近“一个带时间反馈的大型场景渲染器 + 最终后处理”，而不是把地形、树、云分成多个独立 pass 的传统多 pass 管线。

授权相关备注只作为后续使用过滤标记。当前项目里的本地 AI 辅助阅读和个人理解笔记属于知识整理范围；模型训练、公开数据集、再分发和商业派生需要单独过滤或授权。
