# Mouse-Paint Eroded Mountains

```yaml
id: sf23W1
name: Mouse-Paint Eroded Mountains
author: runevision
source_url: https://www.shadertoy.com/view/sf23W1
local_folder: assets/love-top-1000/000237-sf23W1-Mouse-Paint_Eroded_Mountains
render_sample: artifacts/render-samples/sf23W1-Mouse-Paint_Eroded_Mountains.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图是一块方形海面托起的孤岛地形。山体从海岸快速抬升到中心雪线，坡面有深色沟壑、灰白岩面和少量绿色植被带，海岸边缘还能看到浅水浪线。整体不像静态贴图，而像一个可以被鼠标塑形后再经侵蚀滤镜加工出来的高度场。

## 代码理解

这是一个交互式高度场系统，而不是单纯的 raymarch 风景。Buffer A 存原始鼠标绘制高度：`GetBrushDelta` 根据鼠标射线和地形交点计算笔刷，拖拽抬高，按 Shift 反向降低，并支持 Backspace 复位。Buffer B 在原始高度上叠加 `ErosionFilter`，把山体转换成带沟壑、脊线和植被权重的侵蚀地形。Buffer C 生成细节纹理，Common 放相机、天空、PBR 着色、pack/unpack 等共用函数。

Image pass 渲染时先用较便宜的 `mapHeight` 做地形求交，命中后才调用完整的 `map` 取材质、法线和植被/雪线信息。这样既保留了侵蚀地形的细节，又避免每一步 raymarch 都执行完整材质逻辑。画面中的海水、反射、天空和大气也在 Image/Common 中完成，所以最终看起来像一个微型地理沙盘。

## 重写简介

一个可鼠标绘制的实时侵蚀山地 shader。用户先用笔刷塑造高度场，缓冲区再通过堆叠沟壑式侵蚀滤镜生成山脊、排水沟、雪线和植被分布，最后用地形 raymarch、海水反射和大气光照渲染成孤岛山脉。

## 可复用技巧

- 把“可编辑原始高度”和“侵蚀后高度”分成两个 buffer，方便交互和后处理解耦。
- raymarch 阶段先用简化高度函数求交，命中后再计算完整材质。
- 侵蚀滤镜可以只作为视觉滤镜存在，不一定要做昂贵的真实水流模拟。
- 在高度场里同时输出雪、树、岩石等权重，后续材质会更稳定。

## 局限

- 依赖鼠标和键盘交互，本地批量截图只能捕获默认山体。
- 源码里没有看到明确许可声明。
- 这类数据更适合归入“可交互地形生成/侵蚀滤镜”，不能只按截图归为普通山景。

## 二次复查记录

这篇应当作为“交互式地形工具”的案例来读。Buffer A 存的是用户绘制的原始高度场，鼠标射线先与地形平面/区域求交，再由 `GetBrushDelta` 计算笔刷高度增量和坡度导数；按 Shift 可以反向削低，Backspace 可以复位。这里的重点不是山长什么样，而是它建立了一个可编辑的数据源：用户输入先改变高度数据，后续 pass 再解释这些数据。

Buffer B 把原始高度转换为更像自然山体的侵蚀结果。`ErosionFilter` 并不是昂贵的真实水流仿真，而是把噪声、沟壑方向、坡度、fade target 等视觉规则叠加到高度和 slope 上，同时输出侵蚀强度、ridge map、树木权重和调试信息。多个标量还被 pack 到一个通道里，供 Image pass 解包使用。这个设计很适合教学：视觉上有侵蚀沟和山脊，工程上成本仍可控。

Image pass 的求交策略也很重要。raymarch 阶段先调用便宜的 `mapHeight` 只取高度，命中后才调用完整 `map`，补算法线、材质、雪线、岩面、植被、侵蚀和树木信息。这样把“找表面”和“给表面上材质”分开，避免每一步 marching 都做完整材质逻辑。它的独特亮点是把可编辑高度场、侵蚀滤镜、数据打包和地形渲染串成了一个小工具链，适合放在手册的“程序化地形与交互编辑”章节。
## 质量审计记录

审计结论：这篇应归入 interactive terrain editing pipeline / erosion filter tool。它不是普通山景 shader；截图只是默认状态，核心是鼠标绘制高度、侵蚀滤镜、多层数据打包和地形渲染组成的工具链。

教学手册中建议按数据流讲：Buffer A 保存 raw painted heightmap，`GetBrushDelta` 根据鼠标射线与地图位置抬高/压低高度，Shift 反向、Backspace 复位；Buffer B 用 stacked faded gullies 的 `ErosionFilter` 把原始高度转成侵蚀高度、ridge、trees、debug 等数据，并通过 `pack4` 塞进输出通道；Image pass 用便宜 `mapHeight` 做 raymarch 求交，命中后才调用完整 `map` 解包材质、法线、雪线/岩面/植被/排水信息。这个案例很适合讲“交互编辑数据如何进入渲染”而不是只讲自然景观。

质量边界：源码包含 MPL 2.0 许可提示、Fewes 地形渲染派生说明和多个外部技术来源，复用要保留对应声明。前端应标为需要鼠标/键盘交互的工具型 shader，批量截图只能证明默认画面。
