# Hex marching

```yaml
id: NdKyDw
name: Hex marching
author: mrange
source_url: https://www.shadertoy.com/view/NdKyDw
local_folder: assets/love-top-1000/000254-NdKyDw-Hex_marching
render_sample: artifacts/render-samples/NdKyDw-Hex_marching.png
deep_status: reviewed_visual_and_code
```

## 简介

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

## 视觉理解

截图是高饱和的霓虹六边形通道：粉、青、黄的线条和光晕围绕中心六边形递进，像在发光蜂窝隧道里高速前进。Buffer 后期让边缘有柔化、拖影和 bloom 感。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 是主体图案。`hextile` 把平面映射到六边形格子，返回单元内局部坐标和 cell id；`effect` 再结合极坐标、hash、offset 和多层线条，生成每个六边形面上的动态纹样。`color` 沿视线穿过多个平面，把每层平面的图案按距离和 fade 累积起来，形成“向内行进”的空间感。

Buffer B 用 `dblur` 做方向性模糊/后期拖影，Image pass 只负责显示 Buffer B。这个结构说明作者把复杂图案和后期表现分开，让主逻辑更容易调试。

### 教学拆解建议

- 教学书中和 tunnel shader、hex tiling、postprocess bloom/blur 三个章节交叉引用。
- 可补“离散平面层叠与 SDF raymarch 的差异”对照图。
- 前端标签建议补 hex-tiling、layered-plane-marching、multipass-glow。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期、相机射线与解析几何求交。难度 3，定位：核心样本。

学习说明：

一个六边形平面层叠出来的霓虹隧道 shader。它用 hex tiling 生成蜂窝单元，再沿视线穿过多层发光平面，最后用方向模糊增强速度感和 bloom，形成彩色发光的六边形 marching 效果。

学习要点：
- hextile 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。
- 多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。
- 主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。
- HSV 调色适合这种高饱和几何动画。

练习方向：
- 第一阶段实现 `hextile`。把局部坐标、cell id、边界距离和随机 hash 画成 debug 色，确认六边形网格移动和缩放时没有跳变。
- 第二阶段写单平面 `effect`。用极坐标、六等分角度、hash 和 HSV 生成蜂窝发光线，分开调试线距、角度切片、颜色相位和 alpha。
- 第三阶段做 layered plane marching。沿相机方向累积 3 到 5 张透明平面，逐层加入距离 fade、alpha blend 和 z 偏移。
- 第四阶段和真实 SDF 对照。用概念图或简单对照说明这不是三维距离场命中，而是透明平面层叠造成的隧道感。
- 第五阶段调相机路径。抽出 `offset/doffset/ddoffset`，观察弯曲路径、速度、加速度和层间距如何改变推进感。
- 第六阶段预览后期 pass。单独预览 Buffer A 和经过 Buffer B `dblur` 的结果，确认 glow/拖影来自后期而不是几何本身。
- 第七阶段调后期参数。测试 blur 半径、方向、亮部阈值和曝光，比较锐利蜂窝、速度拖影和过曝霓虹三种状态。
- 第八阶段写许可边界。主结构可用于 hex tiling、透明平面层叠和后期 glow 学习，工程复用前需逐段确认 helper 授权。
- 第九阶段做层数预算。1、3、5、9 张透明平面对比空间深度、过曝、采样成本和重复感，明确“marching”在这里是平面层数而非 SDF 步数。
- 第十阶段做色彩 preset。HSV 相位、亮度、饱和度和背景雾分别调成赛博蓝、警报红、能量绿和复古紫，形成可复用图案参数表。
- 第十一阶段做失效案例。关闭后期 blur、打乱 path 同步、增大透明层间距，记录隧道感、速度感和整体完成度如何下降。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 hex tiling + layered plane tunnel + post blur 的抽象隧道样本，名字里的 marching 不应误解成 SDF sphere tracing。
- 前端分层建议：显示 hextile 局部坐标、cell id、单平面 effect、多层平面累积、相机 path、Buffer A 原图、Buffer B dblur 和 final。
- 关键对照：单平面、3/5/9 层平面、无 blur、有 blur、不同 HSV preset 应作为主要交互模式。
- 许可边界：主结构可学习，但 helper 来源混合，工程复用前需要逐段确认或替换。
- 前端展示建议：做成“Hex Layered Plane Tunnel 页”，用平面层数剖面和 Buffer A/B 对照解释霓虹隧道的空间感。

## 其他信息

### 可复用技巧

- `hextile` 返回局部坐标和格子 id 后，可以同时控制几何线条和随机变化。
- 多个透明平面沿视线累积，是比完整 3D SDF 更轻的隧道做法。
- 主图案 pass 和后期 blur pass 分离，有利于控制发光与运动感。
- HSV 调色适合这种高饱和几何动画。

### 局限

- 源码主声明偏 CC0，但注释中引用的辅助片段有 WTFPL、Unknown、MIT/CC-BY-NC 等混合来源，复用时要逐段确认。
- 画面强依赖后期模糊；只看 Buffer A 会比最终图更硬。
- 技法适合抽象隧道，不适合直接表达实体场景。

### 二次复查记录

Hex marching 是“多层透明平面 + 六边形局部坐标 + 后期拖影”的抽象隧道样本。名字里有 marching，但它不是 SDF sphere tracing；它沿相机方向穿过一组离散 z 平面，在每个平面上计算 hex tile 图案并 alpha 累积。教学时应把它放在 layered plane tunnel / procedural grid motion，而不是完整 3D raymarch 几何。

Buffer A 的 `hextile(inout vec2 p)` 是结构核心：它在两个偏移的矩形网格候选里选择离当前点更近的局部坐标，从而得到六边形单元坐标 `p` 和 cell id `n`。`effect(vec2 p, float aa, float h)` 再把局部坐标转极坐标，用 `mod1` 把角度切成六份，并用 hash、时间、HSV 调色生成每个单元内部会流动的发光线。六边形边界、径向细线和随机 cut 共同构成“蜂窝电子线路”的观感。

空间感来自 `color` 函数穿越多个平面。相机沿 `offset(tm)` 定义的弯曲路径前进，`doffset/ddoffset` 给出前向和局部坐标架；循环里计算下一张平面的 z 位置、射线交点 `pp`、抗锯齿尺度 `aa`，调用 `plane` 得到当前层颜色，再按距离 fade 和 alpha blend。因为只有最多 5 张平面，性能和控制比真实体积轻得多，但视觉上仍有隧道纵深。

Buffer B 是效果完成度的关键：`dblur` 使用黄金角方向采样做简化模糊，把 Buffer A 的硬线扩成紫白 glow；Image pass 再 clamp、渐入和 gamma。复用时可把 Buffer A 当“几何图案生成”，Buffer B 当“速度感/发光后期”。源码总体标注 CC0，但内部注释列出 WTFPL、Unknown、MIT/CC-BY-NC 等辅助来源，工程级复用需要逐段替换或确认。

### 质量审计记录

审计结论：这篇应归入多层透明平面隧道/hex tiling 动画，而不是传统 SDF raymarch。名字叫 marching，但核心是相机沿弯曲路径穿过离散 z 平面，每个平面渲染六边形局部图案并做 alpha 累积。

教学手册中建议按三层讲：`hextile` 把平面坐标转为六边形局部坐标和 cell id；`effect` 在每个 cell 内用极坐标、角度切分、hash 和 HSV 生成发光线段；`color` 沿射线访问最多 5 张平面，再由 Buffer B 的 `dblur` 把硬线扩成速度感和 bloom。这样能清楚地区分“层叠平面空间感”和“真实 3D 距离场命中”。

质量边界：主声明是 CC0，但源码里引用了 WTFPL、Unknown、MIT 或 CC-BY-NC 的辅助片段，工程复用需要逐段确认或替换。前端标签应突出 multi-buffer/postprocess，因为没有 Buffer B 时画面会少掉大量柔光完成度。
