# Stockholms Ström

```yaml
id: 4dd3Rl
name: Stockholms Ström
author: trapcode
source_url: https://www.shadertoy.com/view/4dd3Rl
local_folder: assets/love-top-1000/000186-4dd3Rl-Stockholms_Str_m
render_sample: artifacts/render-samples/4dd3Rl-Stockholms_Str_m.png
deep_status: reviewed_visual_and_code
```

## 简介

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

## 视觉理解

截图是黑底中的一块蓝色水面体块，顶部水面波纹复杂，有橙色反光斑，侧面是深青色实体截面。它不像无限海面，而像一块被裁出来的“水流高度场样本”。

视觉重点是 Stockholm 水流那种混乱水面：细碎起伏、多方向扰动和强反射高光。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部资源。代码包含 simplex noise 相关函数，`getHeight` 通过多组旋转坐标和噪声叠加构造水面高度；`trace_heightfield` 做高度场求交，最多 20 步；`intersect_box` 限制水体块的边界。

`shade` 和 `shadeBox` 分别处理水面与截面。水面法线来自高度场差分，着色中使用 Fresnel、太阳方向、高光和天空色，使橙色反射只出现在合适的波峰/视角上。

### 教学拆解建议

- 标签建议：高度场水面、simplex fBm、盒体裁切、heightfield tracing、Fresnel、环境反射、NC-SA。
- 手册中应画出 `max plane -> fixed step -> crossing refine -> height normal` 的求交流程。
- 可与海洋 raymarch/SDF 水体区分：本条更适合讲局部高度场算法对象。

### 学习拆解与改写

主学习章节：自然与能量现象：水、地形、云、火焰、宇宙 / 水体与海面。辅助关联：高度场追踪：海面、地形与单值表面、Hash、随机、噪声与 fBM、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：核心样本。

学习说明：

一个水流高度场 shader。它用多层旋转 simplex noise 生成混乱水面，在盒体范围内做 height-field tracing，并用法线、Fresnel 和高光渲染出 Stockholm 水流般的蓝色水面块。

学习要点：
- 水面高度场可以先用 `intersect_box` 限定体积，方便把一块程序水面截出来作为算法对象观察。
- `trace_heightfield` 从最高水面平面进入，以固定步长找穿越点，再用线性 refine 提高命中精度。
- 多组旋转 simplex noise 与 mask 门控能减少水波方向单一的问题，并让细节集中在部分波峰/湍流区域。
- Fresnel 是水面可信度的关键，应和手写天空、太阳方向、橙色岸边反射和深青水体色一起调。
- 截面块体强调“高度场样本”，它和无限海面风景、真实流体模拟是三种不同目标。

练习方向：
- 第一阶段裁出水体盒子。用 `intersect_box` 限定局部体块，只显示侧面、顶部范围和盒体边界线，建立“高度场样本截块”而不是无限海面的观察视角。
- 第二阶段写高度函数。用多层旋转 simplex noise 生成水面高度，并加入 mask 让高频只出现在部分波峰；用 height-only 灰阶图检查方向性、细节密度和局部湍流。
- 第三阶段实现 heightfield tracing。写固定步进、穿越检测和线性 refine，再用 x/z 差分重建法线，单独输出命中步数、穿越点和 refine 前后误差。
- 第四阶段调水面材质。分别调 Fresnel、天空反射、橙色岸边高光、水体深青色和侧面深色截块，确认算法展示、水体厚度感和材质可信度能同时被读者分辨。
- 第五阶段测试视角稳定性。做固定视角、低角度飞行视角和近距离截面视角，对比远处波峰、近处截面和 grazing angle 下的穿越稳定性。
- 第六阶段拆授权来源。记录主 shader 的 CC BY-NC-SA 与内置 simplex noise 的 MIT 来源，移植时保留混合授权说明。
- 第七阶段写技术边界。和无限海面、SDF 水体、真实流体模拟并列说明：它展示局部高度场水流样本与材质包装，不包含速度/压力求解。
- 第八阶段做水流参数表。扫描噪声层数、旋转角、时间速度、mask 强度和高度幅度，记录从平静水块、湍急河流到破碎噪声的变化。
- 第九阶段输出算法对象视图。侧面截块、顶部高度图、法线图、最终水材质四格并排，强调它是高度场样本展示，不是自然风景全场景。
- 第十阶段做真实波谱对照。用简单 Gerstner/FFT 概念或无限海面案例作文字对照，说明 noise heightfield 更适合局部程序水面和视觉化样本。

- 增加盒体水面 inspector。显示 `intersect_box` 入/出距离、侧面、最高水面平面、顶部高度范围和“局部水样本截块”边界。
- 做 heightfield tracing stepper。展示固定步进、`p.y < getHeight(p)` 穿越判断、上一步/当前步、线性 refine、命中误差和步数热力图。
- 建噪声高度场分层。显示 simplex 基础层、多层旋转、mask 门控、高频波峰集中区、height-only 灰阶图和法线差分结果。
- 做水材质拆层。分别显示天空/下方环境、橙色岸边反射、Fresnel、深青水体色、侧面 shadeBox 和最终水块；附混合授权提示。
- 前端展示建议：提供 boxed-heightfield viewer、height-tracing stepper、noise-layer/mask debugger、normal/Fresnel material tabs、camera-angle stability test、CC BY-NC-SA + MIT noise badge 和“局部高度场水样本非真实流体/无限海面”提示。

## 其他信息

### 可复用技巧

- 水面高度场可以先用 `intersect_box` 限定体积，方便做截块展示。
- 多组旋转噪声能减少水波方向单一的问题。
- Fresnel 是水面可信度的关键，应和天空/太阳反射一起调。
- 截面块体有助于把“高度场”作为算法对象展示，而不只是海面风景。

### 局限

- 不是真实流体模拟，水流混乱感来自噪声叠加。
- 权利标记含多种限制，公开再利用需要过滤。
- 单张截图展示的是块体视角，完整水面运动还需视频或多帧复查。

### 二次复查记录

这条应放进“高度场水面与水体截块展示”章节。它不是无限海面，也不是体积水模拟，而是把 `getHeight` 生成的动态高度场限制在一个 `box_x/box_y/box_z` 盒体里。`trace_heightfield` 先与最高水面平面相交，再沿 ray 以固定步长向下寻找 `p.y < getHeight(p)` 的穿越点，最后用上一点和当前点做一次线性 refine。

水面形态来自多层 simplex noise 的门控叠加。`fnoise` 不只是普通 fBm：每层噪声都会影响 `msc`，下一层乘上这个 mask，因此细节更集中在某些波峰和湍流区域；同时不同层级有旋转矩阵和时间项，减少单方向波纹感。法线通过对高度场在 x/z 方向做差分，再用两个切向量叉积得到。

着色部分刻意简化为可读水面：`getSky` 是手写环境颜色，包含天空、下方暗色和橙红房屋反射；`shade` 使用 Schlick 风格 Fresnel 把反射和深度蓝绿色混合。侧面 `intersect_box` 只处理盒子四壁，不处理顶/底，因此教学上可以把它解释成“把一个程序水面样本切出来观察”的可视化方法。源码整体为 CC BY-NC-SA 3.0，并内含 MIT simplex noise。

### 质量审计记录

审计结论：这篇应归入 CC BY-NC-SA heightfield water sample / boxed water-surface visualization / simplex-noise Fresnel shading。它是局部高度场算法对象的展示，不是无限海面或真实流体模拟。

教学手册中建议按求交流程讲：`intersect_box` 先把水面限制成一个可观察的体块；`trace_heightfield` 从最高水面平面进入，以固定步长向下找 `p.y < getHeight(p)` 的穿越点，再用上一点和当前点做线性 refine。`getHeight` 由多层 simplex noise 构成，`fnoise` 用旋转、时间项和 mask 让高频细节集中在部分波峰，避免单一规则波纹。命中后用 x/z 差分重建水面法线，`shade` 用 Schlick 风格 Fresnel 混合手写天空、橙色岸边反射和深青水体色。

质量边界：主 shader 标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0，内置 simplex noise 标注 MIT。它的水流来自噪声叠加，没有速度场、压力、体积散射或真实波谱；复用时要保留混合授权来源。
