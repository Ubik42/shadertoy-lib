# Three Pass DOF Example

```yaml
id: MsG3Dz
name: Three Pass DOF Example
author: mu6k
source_url: https://www.shadertoy.com/view/MsG3Dz
local_folder: assets/love-top-1000/000159-MsG3Dz-Three_Pass_DOF_Example
render_sample: artifacts/render-samples/MsG3Dz-Three_Pass_DOF_Example.png
deep_status: reviewed_visual_and_code_cc_by_nc_sa
```

## 简介

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

## 视觉理解

截图是暗色空间里的大量镜面球体，焦点附近清晰，前后景出现明显散焦光斑。整体像一个用于展示多 pass 景深 blur 的反射球测试场。

## 代码理解与教学拆解

### 当前代码阅读

这是四级渲染链：Buffer A 先渲染场景并把 defocus 半径写入 alpha，Buffer B/C/D 连续做三次方向不同的景深模糊，Image pass 做色差和后处理。

Buffer A 的场景是重复排列的球或盒子，默认使用 `SPHERE`。它用 SDF raymarch 命中物体和地板，并做多次反射：第一次主追踪最多 80 步，后续反射逐步减少到 20、10、5 步。每次命中都计算 Fresnel 和局部着色，再把反射颜色累积回来。焦距信息由 `abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT` 得到，并钳制到 `BLUR_LIMIT` 后写入 alpha。

Buffer B/C/D 是同一类 blur kernel，只是方向分别为 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)`。每 pass 采样 21 个 tap，偏移量与当前像素 alpha 表示的散焦距离相关，权重使用 `1-x^4`。为了避免前景颜色被背景大半径 blur 拉走，采样时会比较邻近像素的 alpha，当前景更清晰时降低权重。

Image pass 从最终 blur buffer 读取三次略微缩放的 UV，形成简单 chromatic aberration。之后做 `color/(1+color)` 风格 tone mapping，并用 `DISPLAY_GAMMA=1.8` 做显示伽马校正。

### 教学拆解建议

- 标签建议：depth of field、multi-pass blur、defocus alpha、chromatic aberration、raymarch reflection、CC BY-NC-SA。
- 手册中建议画出 Buffer A/B/C/D/Image 的数据流，标明 alpha 含义。
- 可补充透明度通道冲突风险：alpha 被占用后不适合同时表达物体透明。

### 学习拆解与改写

主学习章节：材质与画面可信度：光照、透明、PBR 与后处理 / Bloom、景深、运动模糊、色调映射与风格化后期。辅助关联：多 Pass 管线、反馈 Buffer 与时间累积、SDF 基元、布尔组合与 Raymarching、反射、折射、Fresnel 与玻璃/水/晶体。难度 4，定位：进阶样本。

学习说明：

一个多 pass 景深示例。它先 raymarch 渲染反射球并在 alpha 中保存离焦半径，再用三次方向不同的 separable blur 累积大光斑，最后叠加轻微色差、tone mapping 和 gamma。

学习要点：
- 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。
- 三个不同方向的一维 blur 可以近似圆形/多边形散焦核。
- blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。
- 反射步数逐级降低，是实时多反射 raymarch 的常见折中。

练习方向：
- 第一阶段只做 Buffer A 场景 pass。渲染反射球/盒的颜色，同时把 `abs(distance-focus)*scale` 得到的 defocus 半径写入 alpha；单独显示 RGB、alpha、depth/focus error 三张调试图，确认 alpha 不再代表透明度，而是后续 blur 的控制通道。
- 第二阶段分别查看 Buffer B/C/D。三个 pass 使用 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)` 三个方向做 21 tap blur；每个 pass 都保存中间结果，观察一维方向 blur 如何逐步近似更大的散焦核。
- 第三阶段比较采样权重策略。在 blur pass 中分别测试“不看 alpha 的普通 blur”“直接使用当前 alpha 半径”“比较邻居 alpha 做前景保护”三种模式，重点观察前景边缘是否被背景大散焦半径污染。
- 第四阶段调核心参数。修改 `FOCUS_DISTANCE`、`DEFOCUS_PER_UNIT`、`BLUR_LIMIT` 和权重曲线，记录焦平面位置、散焦范围、大光斑尺寸、前景保护和背景糊化之间的关系。
- 第五阶段检查通道约束。尝试在场景里加入半透明物体，观察 alpha 被 defocus 占用后会产生什么冲突；把通道约定写进笔记，理解多 pass 后处理常需要明确 G-buffer 语义。
- 最后进入 Image pass，分别打开 chromatic aberration、tone mapping、gamma 和轻微包装效果，确认这些只是成片修饰，不是景深核心。本文应归入实用后处理 DOF 近似，而不是真实光圈积分。
- 增加多 pass 数据流图。Buffer A 的 RGB/defocus alpha、Buffer B/C/D 三方向 blur、Image 色差/tonemap/gamma 按箭头显示，明确每层输入输出。
- 做 alpha 半径调试面板。显示焦点距离、focus error、DEFOCUS_PER_UNIT、BLUR_LIMIT、alpha 半径和透明度通道占用冲突。
- 建 blur kernel inspector。21 tap 采样位置、当前方向、`1-x^4` 权重、alpha 控制偏移、邻居 alpha 前景保护和本 pass 输出逐项显示。
- 做三方向核形状对照。只开 B、B+C、B+C+D、真实圆盘散焦参考四版比较散焦核近似和边缘污染。
- 前端展示建议：提供 DOF pass graph、defocus-alpha heatmap、blur-tap visualizer、foreground-protection toggle、chromatic/tone controls 和“后处理 DOF 非真实光圈积分”提示。

## 其他信息

### 可复用技巧

- 把 defocus 半径存在 alpha，可让后续 blur pass 不必重新理解场景深度。
- 三个不同方向的一维 blur 可以近似圆形/多边形散焦核。
- blur 时比较邻居 alpha，能减少前景边缘被背景散焦污染。
- 反射步数逐级降低，是实时多反射 raymarch 的常见折中。

### 局限

- 景深是后处理近似，不是真实透镜积分。
- 多 pass blur 成本较高，分辨率越高越明显。
- alpha 同时承担 blur 半径，若后续需要透明度要另存通道。

### 二次复查记录

这条应放进“后处理景深：场景 pass、defocus alpha 与多方向 blur”章节。Buffer A 先做 raymarch 反射球/盒场景，并把焦点信息写到 alpha：`abs(distance(p,pos)-FOCUS_DISTANCE)*DEFOCUS_PER_UNIT` 经 `BLUR_LIMIT` 截断后成为后续 pass 的散焦半径。

Buffer B/C/D 是三个方向的 blur pass，方向分别是 `(0.02,0.02)`、`(0.02,-0.02)`、`(0,0.04)`。每个 pass 采样 21 tap，偏移量由 alpha 控制，权重近似 `1-x^4`。采样时比较邻居 alpha，避免前景清晰区域被背景大模糊半径过度污染，这一点比普通均匀 blur 更值得讲。

Image pass 只做最后包装：三次轻微缩放 UV 得到色差，随后 tone mapping 和 `DISPLAY_GAMMA`。手册中应明确这是实用后处理 DOF 近似，不是真实光圈积分；但“把 defocus 存 alpha，再多 pass 近似散焦核”的架构非常适合学习。

### 质量审计记录

审计结论：这是 CC BY-NC-SA 3.0 授权的多 pass 景深后处理教程。它的核心是 Buffer A 输出颜色和 defocus alpha，后续三个 blur pass 用 alpha 控制散焦半径，Image pass 做色差和 tonemap。

教学拆解应画出完整数据流：Buffer A raymarch 反射球/盒并把 `abs(distance-focus)*scale` 写入 alpha；Buffer B/C/D 以三个方向采样 21 tap，权重近似 `1-x^4`，并比较邻居 alpha 以减少前景边缘污染；Image 通过多次 UV 缩放做 chromatic aberration，再做 tone mapping 和 gamma。

质量边界：这是后处理 DOF 近似，不是真实光圈积分；alpha 被占用后不能同时表达普通透明度。手册中应把它放在 postprocess 章节，强调通道约定和多 pass 成本。
