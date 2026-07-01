# Then and Before - PC4k by Altair

```yaml
id: 3ddGzn
name: Then and Before - PC4k by Altair
author: KK
source_url: https://www.shadertoy.com/view/3ddGzn
local_folder: assets/love-top-1000/000275-3ddGzn-Then_and_Before_-_PC4k_by_Altair
render_sample: artifacts/render-samples/3ddGzn-Then_and_Before_-_PC4k_by_Altair.png
deep_status: reviewed_code_preview_limited
```

## 视觉判断

本地截图非常暗，只能看到低对比度的灰黑轮廓；缩略图里能看出原作意图更明确：灰阶废墟城市、破损建筑和空中悬浮的黑色几何体，带有 demo scene / PC 4k intro 的压缩叙事感。因此这次视觉判断以缩略图和源码共同确认，不能只依赖本地单帧。

## 代码理解

这个 shader 是 4k intro 风格的多 pass 作品，Buffer A 接入音频/音乐流，Common 里集中放置 `vcore`、`lattice`、`vines` 等几何与场景函数。`map` 用距离场组合城市废墟、晶格、藤蔓或破碎结构，`cb` 一类函数负责方盒/建筑块的局部造型。

代码结构体现的是“压缩场景电影”思路：不是导入城市模型，而是用少数函数生成多个视觉层级，包括建筑、漂浮核心、细碎结构和随时间推进的镜头。音乐输入会影响时间线或强度，所以本地预览如果没有完整音频/正确帧段，容易停在偏暗或信息不足的片段。

## 重写简介

一个 PC 4k intro 式的程序化废墟城市 shader。它用压缩的距离场函数生成灰阶城市、悬浮核心和破损细节，并把音乐/时间作为镜头推进的一部分；本地单帧偏暗，但源码和缩略图显示其目标是叙事型 demo 场景。

## 可复用技巧

- 4k intro 里的大型场景可以拆成少数高密度函数，而不是资产列表。
- `Common` 适合放压缩几何库，再由 Buffer/Image 组织时间线和后处理。
- 音频驱动 shader 本地分析时要额外记录预览帧段，否则容易误判画面。
- 灰阶、强轮廓和高反差能节省色彩复杂度，把注意力集中到结构。

## 局限

- 本地渲染样本偏暗，当前文档对视觉效果的判断部分依赖缩略图。
- 作品与音乐/时间线强绑定，静态截图无法完整说明体验。
- 代码为了体积极小而写得很密，后续若要复用需要先拆解命名。

