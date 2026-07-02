# Mountains

```yaml
id: 4slGD4
name: Mountains
author: Dave_Hoskins
source_url: https://www.shadertoy.com/view/4slGD4
local_folder: assets/love-top-1000/000304-4slGD4-Mountains
render_sample: artifacts/render-samples/4slGD4-Mountains.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是高山、森林和海岸线组成的广阔景观。前景山坡有深绿色森林覆盖，中远景是灰褐岩壁和蓝色水面，远处山体被大气透视淡化，天空明亮并有淡云。

## 代码理解

单 Image pass，带 texture/musicstream 输入但视觉主体是程序地形。`Terrain` 用多层 noise 和旋转矩阵迭代生成山脉高度，`Map` 把高度场转成 `p.y - h` 并叠加 `Trees` 形成林线/树冠高度。`Terrain2` 是更高精度版本，主要用于法线/颜色细节。

`Scene` 沿射线用高度差步进，靠近地面后用 `BinarySubdivision` 在上一次和当前步之间二分 5 次精确定位表面。`GetClouds` 用固定高度平面上的 FractalNoise 做地平线淡云，`GetSky` 生成太阳和天空色。主函数通过 `CameraPath` 自动飞行，计算前方多个高度来稳定相机 y 值，再进行地形命中、光照、雾和后期。

## 重写简介

一个程序山脉/森林海岸地形 shader。它用多层噪声高度场生成山体，用 tree line 和树噪声给坡面增加森林覆盖，raymarch 时先粗步进再二分细化地表，最后加入天空、云、雾、阳光和后期色调形成大尺度自然景观。

## 可复用技巧

- 高度场 raymarch 适合“步进 + 二分回退”，比纯小步长更稳。
- 低精度 Terrain 用于行进，高精度 Terrain2 用于法线/材质，是实用性能分层。
- tree line 可由高度、噪声和坡面条件混合生成，不必逐棵树建模。
- 相机高度取前方多个 terrain sample 的加权值，可避免穿地和剧烈抖动。

## 局限

- 代码声明 CC BY-NC-SA 3.0，不适合直接纳入可训练/商用语料；可作为本地理解材料。
- 树林是高度/颜色近似，不是独立树模型。
- 早期 terrain renderer 风格明显，近景细节和现代 PBR 地形仍有差距。

## 二次复查记录

- 复查日期：2026-07-02
- 队列原因：P0 来自 Top 审计、missing musicstream、程序山地/森林/海岸综合样本和复杂 terrain renderer；需要确认音频声明、纹理依赖和许可边界。
- Pass / 状态结构：单 Image pass。`Terrain` 用多层旋转 noise 生成低成本高度场，`Map` 把 `p.y-h` 作为地形距离并用 `Trees` 叠树线，`Terrain2` 给法线和材质更高精度；`Scene` 先按高度差粗步进，命中后 `BinarySubdivision` 二分细化地表；`GetSky/GetClouds/TerrainColour` 负责太阳、淡云、水面、树带、岩面、雾化和后期色调。
- 资源判断：没有模型资源；`iChannel1` 纹理参与地形/水面细节采样。外部 musicstream ch0 在 `shader.json` 中声明，但源码没有采样 `iChannel0`，不影响视觉主体。
- 当前预览问题：截图可信；音频缺口只影响资源完整性记录，复用风险主要来自 CC BY-NC-SA 3.0 和早期地形 renderer 参数耦合。
- 后续排查动作：导出 Terrain/TreeLine/Water/Fog 分层截图；知识库拆“height-field march plus binary subdivision”“tree-line from height/noise/slope”“terrain pass precision split”三个条目。
