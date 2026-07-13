# Mountains

```yaml
id: 4slGD4
name: Mountains
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4slGD4
local_folder: assets/love-top-1000/000304-4slGD4-Mountains
render_sample: artifacts/render-samples/4slGD4-Mountains.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa_heightfield_mountains_musicstream_unused_quality
```

## 简介

一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。

## 视觉理解

截图是高山、森林和海岸线组成的广阔景观。前景山坡有深绿色森林覆盖，中远景是灰褐岩壁和蓝色水面，远处山体被大气透视淡化，天空明亮并有淡云。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，带 texture/musicstream 输入但视觉主体是程序地形。`Terrain` 用多层 noise 和旋转矩阵迭代生成山脉高度，`Map` 把高度场转成 `p.y - h` 并叠加 `Trees` 形成林线/树冠高度。`Terrain2` 是更高精度版本，主要用于法线/颜色细节。

`Scene` 沿射线用高度差步进，靠近地面后用 `BinarySubdivision` 在上一次和当前步之间二分 5 次精确定位表面。`GetClouds` 用固定高度平面上的 FractalNoise 做地平线淡云，`GetSky` 生成太阳和天空色。主函数通过 `CameraPath` 自动飞行，计算前方多个高度来稳定相机 y 值，再进行地形命中、光照、雾和后期。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 地形、山谷、沙漠与自然场景。辅助关联：高度场追踪：海面、地形与单值表面、云、雾、烟与体积积分、音频、鼠标、键盘与交互控制。难度 4，定位：核心样本。

学习说明：

一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。

学习要点：
- 这是高度场山地/森林/海岸综合场景，musicstream 资源声明不参与视觉源码采样，学习时应把它当 terrain renderer 读。
- `Scene()` 先按高度差粗步进，接近地表后用 `BinarySubdivision()` 在前后 t 值之间细化命中，比固定小步长稳定。
- `Terrain()` 服务行进，`Terrain2()` 服务法线/材质细节，是典型的地形精度分层。
- tree line 来自高度、噪声和坡度条件，不建单棵树也能让山坡读出森林覆盖。
- `CameraPath()` 结合前方多个 terrain sample 稳定相机高度，让 fly-through 不穿地、不剧烈抖动。

练习方向：
- 实现一个高度场 marcher，先只用粗步进，把 `p.y - Terrain(p.xz)` 作为行进判断；再在穿过地表的前后两个 t 值之间加入 5 次二分回退。对比两版在近景坡面、远处山脊和海岸线处的命中稳定性，重点看是否出现穿地、浮空或水平条纹。
- 分别输出 `Terrain` 和 `Terrain2` 的高度、法线和材质差异图，判断高精度版本主要改善哪里。低精度函数适合快速行进，高精度函数适合做法线和颜色细节；这个练习能帮助理解大型地形 shader 为什么常把“追踪精度”和“着色精度”拆开。
- 用高度、坡度和噪声做 tree line mask，把森林显示为颜色层、粗糙法线层或暗绿色雾化层。不要先尝试逐棵树建模，先理解森林在远景地形里通常是由高度带、坡面条件和随机纹理共同暗示出来的。
- 给低洼区域加入简单水面、反射或 glint，观察海岸线如何帮助读出尺度。可以先固定水位，再让地形高度低于水位的区域走水材质，比较“只有山”和“山海交界”在空间尺度上的差异。
- 单独实现 `GetSky`、`GetClouds` 和距离雾，把天空色、云层和地形雾分层输出。这个场景的广阔感很大一部分来自远山被大气透视吞掉，而不只是山体几何本身。
- 为 fly-through 相机采样前方多个地形高度，比较单点高度和多点加权的抖动差异。单点采样容易让镜头贴着局部噪声上下跳，多点采样能得到更像飞行路径的稳定高度。
- 增加高度场追踪诊断。显示粗步进 t、前后穿越区间、5 次二分细化点和最终命中误差，解释山地 raymarch 为什么不是固定小步暴力走。
- 做 `Terrain/Terrain2/Trees` 分层视图。分别输出低精度行进高度、高精度材质高度、树线 mask、坡度和海拔色带，讲清森林不是单棵树模型。
- 建海岸线语义面板。显示水位、低地水面 mask、反射/glint、岸线雾化和山体交界，解释水面如何帮助大尺度地形读出空间。
- 做 musicstream 未使用诊断。显示 shader 资源声明和源码采样证据，明确它不是音乐响应地形，避免前端把资源缺口当视觉功能缺失。
- 前端展示建议：提供 terrain precision layers、binary subdivision trace、tree-line mask、water/coastline layer、camera height sampler 和 musicstream-unused 标签。

## 其他信息

### 可复用技巧

- 高度场 raymarch 适合“步进 + 二分回退”，比纯小步长更稳。
- 低精度 Terrain 用于行进，高精度 Terrain2 用于法线/材质，是实用性能分层。
- tree line 可由高度、噪声和坡面条件混合生成，不必逐棵树建模。
- 相机高度取前方多个 terrain sample 的加权值，可避免穿地和剧烈抖动。

### 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地理解材料。
- 树林是高度/颜色近似，不是独立树模型。
- 早期 terrain renderer 风格明显，近景细节和现代 PBR 地形仍有差距。

### 二次复查记录

- 复查日期：2026-07-02
- 入库理由：高优先级，原因包括 Top 深读、缺少音乐流、程序山地/森林/海岸综合样本和复杂 terrain renderer；需要确认音频声明、纹理依赖和许可边界。
- Pass / 状态结构：单 Image pass。`Terrain` 用多层旋转 noise 生成低成本高度场，`Map` 把 `p.y-h` 作为地形距离并用 `Trees` 叠树线，`Terrain2` 给法线和材质更高精度；`Scene` 先按高度差粗步进，命中后 `BinarySubdivision` 二分细化地表；`GetSky/GetClouds/TerrainColour` 负责太阳、淡云、水面、树带、岩面、雾化和后期色调。
- 资源判断：没有模型资源；`iChannel1` 纹理参与地形/水面细节采样。外部 musicstream ch0 在 `shader.json` 中声明，但源码没有采样 `iChannel0`，不影响视觉主体。
- 预览边界：截图可信；音频缺口只影响资源完整性记录，复用风险主要来自 CC BY-NC-SA 3.0 和早期地形 renderer 参数耦合。
- 调试建议：导出 Terrain/TreeLine/Water/Fog 分层截图；知识库拆“height-field march plus binary subdivision”“tree-line from height/noise/slope”“terrain pass precision split”三个条目。

### 质量审计记录

这篇应归入“高度场山地/森林/海岸综合场景”。它的 `shader.json` 声明了 musicstream，但视觉源码没有采样 `iChannel0` 音频；本地预览标签显示 musicstream 只是资源完整性信息，不应把它归为音频响应 shader。

地形管线是核心。`Terrain()` 用多层噪声生成低成本高度，`Map()` 把 `p.y - Terrain(p.xz)` 与 `Trees()` 合成用于粗步进，`Terrain2()` 用于更高精度法线/材质。`Scene()` 先按高度差行进，接近地表后用 `BinarySubdivision()` 在前后两个 t 值之间二分细化命中位置。

自然场景可信度来自多层语义：tree line 由高度、噪声和坡度近似生成，水面在低高度处做反射和 glint，`GetClouds()` 生成淡云，`CameraPath()` 和前方多个 terrain sample 稳定飞行高度。它适合和 `Canyon` 对照：`Canyon` 更强调地形纹理过滤，`Mountains` 更强调森林/海岸/飞行镜头综合组织。

源码声明 CC BY-NC-SA 3.0，适合作为本地学习材料；直接进入商用、训练或可复用代码库需要按许可处理。
