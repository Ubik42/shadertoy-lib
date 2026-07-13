# Sea the Night

```yaml
id: ssG3Wt
name: Sea the Night
author: crocidb
source_url: https://www.shadertoy.com/view/ssG3Wt
local_folder: assets/love-top-1000/000142-ssG3Wt-Sea_the_Night
thumbnail: assets/love-top-1000/000142-ssG3Wt-Sea_the_Night/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_night_sea_dof
```

## 简介

一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。

## 视觉理解

画面是低机位夜海：前景海浪呈蓝绿色高光，远处有明亮月光/灯点和强烈景深虚化。主体不是大尺度海面航行，而是近景波峰、暗背景和摄影感 bokeh 的组合。

原始标签包括：waves, sea, moon, night, reproduction。原始描述说明灵感来自 matialonsor 的艺术图像。

## 代码理解与教学拆解

### 当前代码阅读

这是 Common + Buffer A + Image 的两阶段渲染。Common 中 `wavedx()` 和 `getwaves()` 用多方向指数正弦波叠加水面高度，带有 `DRAG_MULT` 的坐标拖拽，让波形有尖峰和互相牵引的感觉。

Buffer A 执行海面 raymarch。`map()` 把水面写成 `p.y - finalWaveHeight` 的高度场距离，`rayMarch()` 最多 200 步沿视线推进，命中后 `calcNormal()` 做四点法线。`render()` 负责背景光斑、少量噪声、月光和填充光；输出的 alpha 写入 ray distance，供后处理当深度使用。

Image pass 读取 Buffer A，`depthOfField()` 使用黄金角圆盘采样，根据 alpha 深度估算 circle of confusion，对远近处做景深虚化。最后进行简化 tone mapping 和 gamma。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer Buffer A | 0:4dfGRr |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | - | 0:4dXGR8 |

### 教学拆解建议

- 拆出 `getwaves()` 作为“程序海浪函数”独立案例。
- 做一张 Buffer A 深度图和最终 DOF 对比图。
- 与 Seascape、Foamy water 等水面条目区分：本条重点是夜景近景波峰和后处理景深。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、Bloom、景深、运动模糊、色调映射与风格化后期、多 Pass 管线、反馈 Buffer 与时间累积。难度 4，定位：核心样本。

学习说明：

一个夜色海面摄影感 shader。它先用多方向波函数 raymarch 出近景海浪，并把距离写入 alpha；再用单独 Image pass 做黄金角景深采样、tone mapping 和 gamma，得到月光下低机位海浪的虚化效果。

学习要点：
- 水面高度可以先用多方向指数正弦波生成，再用高度场 raymarch 求交；`DRAG_MULT` 让波形采样坐标被前一层波拖动，形成牵引感。
- Buffer A 负责近景夜海和线性距离，Image pass 负责景深、tone mapping 和 gamma，pass 职责很清楚。
- 渲染 pass 把 ray distance 写进 alpha，后处理 pass 就能按深度估算 CoC 做摄影感 DOF。
- 黄金角采样适合 bokeh/DOF，采样分布均匀且状态少；强景深是这篇区别于普通海面 shader 的重点。
- 深色场景里背景光斑、月光和少量噪声能显著增加夜景层次。

练习方向：
- 第一阶段先实现 `wavedx/getwaves`。逐层可视化方向、频率、相位、指数锐化和 `DRAG_MULT` 对采样坐标的牵引；观察近景波峰如何变尖，同时避免远处高频闪烁。
- 第二阶段做高度场水面求交。Buffer A 中用 raymarch 命中水面，单独输出步数、命中高度差、ray distance 和 normal；低机位水面最容易出现穿透、抖动和过早终止，这一步要专门记录失败帧。
- 第三阶段建立夜景光照。给水面加入月光高光、远处光斑、距离雾、暗部抬升和少量噪声，分项开关观察深色画面如何保留层次；夜海的难点是“暗而不糊”。
- 第四阶段把深度写进 alpha。让 Buffer A 输出清晰渲染结果，同时在 alpha 中保存 ray distance；分屏显示 RGB 原图和 alpha 深度，确认后处理有可靠景深输入。
- 第五阶段实现黄金角 DOF。Image pass 根据 alpha 深度计算 CoC，再用黄金角圆盘采样做虚化；分别输出原图、CoC 半径图、采样半径图和最终 bokeh，理解景深是缓存图像后处理，不是重新追踪水面。
- 第六阶段调镜头参数。改变 `MAX_BLUR_SIZE`、focusPoint、focusScale、采样次数和噪声抖动，记录近景波峰清晰度、背景 bokeh 形状、成本和颗粒噪点；整理成低机位水面景深参数表。
- 第七阶段做 Buffer A 与最终图对照。保存清晰夜海、强 DOF、弱 DOF、错误 focus 四组图片，帮助学习者区分水面 shader 本身和摄影镜头效果各自贡献。
- 最后把它归入“高度场水面 + 摄影后处理”案例：波函数和水面求交负责物理感，alpha 深度与黄金角采样负责摄影感，两者不要混为一层。

### 学习拆解与前端展示补充

- 推荐学习定位：这是夜景近景海浪与景深后处理组合样本，适合放在高度场海面和 DOF 后处理交叉章节。
- 前端分层建议：显示 `getwaves` 高度、ray distance alpha、normal、Buffer A 清晰图、CoC 半径、黄金角采样和最终 DOF。
- 关键对照：无 DOF、弱 DOF、强 DOF、错误 focus、只看 alpha 深度五种模式应并排展示。
- 参数面板建议：MAX_BLUR_SIZE、focusPoint、focusScale、采样次数、月光强度、波峰锐度和 DRAG_MULT 可调。
- 前端展示建议：做成“Sea the Night 水面摄影页”，用 Buffer A/最终图对照解释水面求交和镜头虚化的职责分离。

## 其他信息

### 可复用技巧

- 水面高度可以先用多方向波函数生成，再用高度场 raymarch 求交。
- 渲染 pass 把线性距离写进 alpha，后处理 pass 就能做景深。
- 黄金角采样适合 bokeh/DOF，采样分布均匀且状态少。
- 深色场景里背景光斑和少量噪声能显著增加夜景层次。

### 局限

- 水面是视觉高度场，不处理真实反射环境和折射。
- DOF 依赖固定采样上限，成本随 `MAX_BLUR_SIZE` 增大。
- 静态缩略图能表现景深，但很难展示水波细节的时间演化。

### 二次复查记录

这条适合放在“水面高度场 + 摄影后处理”的节点。Common 里的 `wavedx` 和 `getwaves` 是核心：多方向指数正弦波叠加形成尖锐波峰，`DRAG_MULT` 根据当前波形位移继续拖动采样坐标，让波浪之间有牵引和涌动感。Buffer A 的 `map` 把水面写成 `p.y - finalWaveHeight`，`rayMarch` 再沿视线最多 200 步寻找与高度场的交点。

Buffer A 不只输出颜色，还把 ray distance 写入 alpha。Image pass 的 `depthOfField` 读取这个 alpha，根据 focusPoint/focusScale 得到 circle of confusion，并用黄金角采样在圆盘内累积 bokeh。这个 pass 分工很清楚：前一阶段负责近景夜海和深度，后一阶段负责摄影感虚化、tone mapping 和 gamma。学习者能直接看到为什么景深需要深度信息，而不是简单全屏 blur。

它与 `Seascape` 这类大尺度海洋不同，重点是低机位、夜景、近景波峰和强 DOF。可迁移到“月光海浪、暗背景水面、摄影感水体广告图”等效果。边界是水体没有真实反射/折射环境，DOF 采样成本受 `MAX_BLUR_SIZE` 影响，静态图也很难表达波函数随时间的手感。手册中建议配 Buffer A 原图和最终 DOF 对比。

### 质量审计记录

审计结论：这是夜色近景海浪与景深后处理组合案例，源码没有明确统一许可证。它应放在自然水体章节中的“高度场水面 + 摄影镜头”分支，而不是大尺度海洋或真实水体物理。

教学拆解应按 pass 分层：Common 的 `wavedx/getwaves` 用多方向指数正弦和 `DRAG_MULT` 生成尖锐涌动波峰；Buffer A 把水面写成高度场距离并 raymarch 命中，同时把 ray distance 写入 alpha；Image pass 用 alpha 深度计算 CoC，并通过黄金角采样做 DOF，再进行 tone/gamma。这样能清楚看到水面渲染和摄影虚化的职责分离。

质量边界：水面缺少真实环境反射/折射，DOF 成本受采样半径影响，静态截图难表现波形时间手感。手册中应配 Buffer A 原图与最终 DOF 对比。
