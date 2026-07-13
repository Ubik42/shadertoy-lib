# Inside the mandelbulb II

```yaml
id: mtScRc
name: Inside the mandelbulb II
author: mrange
source_url: https://www.shadertoy.com/view/mtScRc
local_folder: assets/love-top-1000/000330-mtScRc-Inside_the_mandelbulb_II
render_sample: artifacts/render-samples/mtScRc-Inside_the_mandelbulb_II.png
deep_status: reviewed_visual_and_code_cc0_mandelbulb_inside_glass_fxaa_quality
```

## 简介

一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减少分形边缘锯齿。

## 视觉理解

截图是一个半透明的玻璃/胶质分形体，蓝色外壳和橙色高光互相穿透，内部有像 Mandelbulb 切面一样的孔洞和扭曲反射。它比普通“外部看分形雕塑”更像在分形壳层附近观察折射、反射和焦散感。

## 代码理解与教学拆解

### 当前代码阅读

Buffer A 负责真正渲染，Image pass 只做 FXAA。`mandelBulb` 是 power=8 的 Mandelbulb distance estimator，循环中把 3D 点转成球坐标，做幂变换后加回原点，同时累计导数 `dr`，最后返回 `0.5 * log(r) * r / dr`。`df` 把世界点乘上随时间旋转的矩阵，给分形整体做动画。

`rayMarch` 根据当前是在内侧还是外侧选择 `dfactor`，允许在分形内外边界间追踪。`render` 最多做 5 次 bounce：命中后计算法线、Fresnel、漫反射、反射方向、背景色和材质吸收，把玻璃状的内部反射/透射层层累积。Image pass 的 `fxaa` 读取 Buffer A，用 XorDev 风格 FXAA 平滑 Mandelbulb 边缘，正好对应作者说明里“修 aliasing”的目的。

### 学习拆解与改写

主学习章节：程序几何：射线、SDF、高度场、体素与空间折叠 / 空间重复、镜像、折叠与分形距离估计。辅助关联：反射、折射、Fresnel 与玻璃/水/晶体、多 Pass 管线、反馈 Buffer 与时间累积、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：进阶样本。

学习说明：

一个 CC0 的玻璃 Mandelbulb 内外边界渲染。Buffer A 用 power-8 Mandelbulb distance estimator 进行多次 bounce raymarch，结合 Fresnel、反射、吸收和 ACES/sRGB 输出生成半透明分形体；Image pass 再对结果做 FXAA，减少分形边缘锯齿。

学习要点：
- Buffer A 是主体：power-8 Mandelbulb distance estimator 维护 `dr`，再由 `render` 做内外壳、多 bounce 和透明材质累积。
- `rayMarch` 的 `dfactor` 是理解 inside/outside shell 的关键，它让射线可以在分形内外边界之间切换，而不是只从外部命中一次表面。
- 透明感来自 Fresnel、反射/折射方向、吸收和背景色多次叠加；这是艺术化玻璃近似，不是严格物理路径追踪。
- Image pass 只做 FXAA，但对 Mandelbulb 高频边缘非常重要；只看 Buffer A 会误判边缘锯齿和细节稳定性。
- `LOOPS` 较低体现性能取舍，学习时要把“距离估计细节”“透明 bounce 次数”“后处理抗锯齿”分开评估。

练习方向：
- 先只输出 Mandelbulb DE 的 distance、iteration 和导数稳定性调试图，不启用透明材质。确认 power-8 球坐标迭代和 `dr` 距离估计成立后，再进入玻璃链路。
- 固定 `dfactor` 为外侧模式和内侧模式各渲一张，比较 shell 追踪路径差异。用颜色标出当前 ray 是在向外表面还是内表面推进，帮助理解 inside/outside 切换。
- 将 bounce 次数设为 1、3、5，观察 Fresnel、吸收、背景反射和折射方向如何累积。每个版本保存相同视角，说明透明感来自多次近似叠加，不是单次表面着色。
- 关闭 Image pass FXAA 再恢复，记录高频分形边缘、透明轮廓和细小孔洞的锯齿变化。这个练习能说明后处理抗锯齿对分形透明材质不是可有可无。
- 把同一 DE 改成不透明雕塑材质，对照这篇真正独特的 inside/outside glass 链路。练习中分离“分形公式本身”和“玻璃/壳层渲染路径”的贡献。
- 增加吸收参数实验。保持几何和 Fresnel 不变，只改吸收颜色、吸收强度和背景亮度，观察玻璃从清透、烟熏、宝石到黑壳的变化，理解透明材质读感由体内路径和背景共同决定。
- 做相机进入/离开边界测试。让相机从分形外部穿到内部，再出来，记录 `dfactor`、near plane 和 bounce 次数在哪些阶段最容易出现闪烁、卡边或反向命中。
- 做一个许可与片段来源记录：主 shader 描述为 CC0，但 FXAA、ACES/sRGB、Mandelbulb 片段各有来源。复用练习要保留 attribution，而不是只写“整篇随便复制”。

### 学习拆解与前端展示补充

- 推荐学习定位：这是 Mandelbulb DE、内外壳追踪和透明分形材质的进阶样本，适合放在普通不透明分形之后学习。
- 前端分层建议：显示 DE distance、iteration/dr、inside/outside `dfactor`、bounce 次数、Fresnel、吸收、背景反射和 FXAA 前后对照。
- 关键对照：不透明 Mandelbulb、单 bounce 透明、5 bounce 透明、关闭 FXAA 四种模式应并排，突出本例不是单纯 Mandelbulb 公式。
- 许可说明：主 shader 描述为 CC0，但 FXAA/ACES/Mandelbulb 片段有各自来源；页面应保留 attribution 记录。
- 前端展示建议：做成“玻璃 Mandelbulb 内外壳页”，用路径示意解释射线如何在分形壳层内外切换并积累透明颜色。

## 其他信息

### 可复用技巧

- Mandelbulb 的距离估计需要同步维护导数 `dr`，否则 raymarch 不稳定。
- 用 `dfactor` 切换内/外表面追踪，可以做出“在壳体内部穿行”的玻璃效果。
- 多 bounce 不必路径追踪完整物理，也能通过 Fresnel 和环境反射制造透明分形质感。
- 后处理 FXAA 对高频分形边缘很实用，可作为多 pass 抗锯齿模板。

### 局限

- 作者描述为 CC0，适合复用；但代码本身也引用了外部 FXAA 和 Mandelbulb 实现，应保留来源说明。
- 视觉成立依赖“幸运 bug”式材质和参数组合，不是严格物理玻璃。
- 默认 `LOOPS` 很低，细节和稳定性之间做了明显取舍。

### 二次复查记录

- 复查日期：2026-07-03
- 入库理由：高优先级，原因包括 Top 200 深读、复杂技术和 多 pass 反馈；需要把 Mandelbulb DE、内外壳切换和 FXAA 后期明确归入知识库。
- Pass / 状态结构：Buffer A 是主 Mandelbulb 渲染 pass；Image 读取 Buffer A 并应用 XorDev 风格 FXAA。没有外部 texture、模型、视频、musicstream、sound、volume 或 keyboard。
- 核心算法：`mandelBulb()` 使用 power-8 球坐标迭代并维护导数 `dr`，返回 `0.5*log(r)*r/dr` 距离估计；`rayMarch()` 接收 `dfactor`，在 inside/outside 之间切换 march 方向；`render()` 最多 5 次 bounce，用法线、Fresnel、反射/折射、吸收和背景色组合出半透明分形壳。
- 资源判断：纯程序分形和后期，无外部媒体。源码描述 CC0，但 FXAA 注释来源独立，复用文档应保留 attribution。
- 当前预览状态：本地预览可看，Image 的 FXAA 对高频边缘很关键；如果只看 Buffer A，锯齿会更明显。`LOOPS=2` 是性能折中，不代表最高 Mandelbulb 细节。
- 知识库用途：适合作为“Mandelbulb distance estimator”“inside/outside shell raymarch”“多 bounce 透明分形材质”“FXAA 处理分形 aliasing”的案例。

### 质量审计记录

这篇应归入“Mandelbulb DE + 内外壳透明材质 + 后处理抗锯齿”。它不是导入模型，也不是物理正确玻璃；它通过分形距离估计、内外侧 march 方向切换、多次反射/折射近似和 FXAA 后处理，得到玻璃般的分形空间。

Buffer A 是主体。`mandelBulb()` 使用 power-8 球坐标迭代，并维护导数 `dr` 来返回稳定距离估计。`rayMarch()` 通过 `dfactor` 区分内侧/外侧追踪，`render()` 最多做 5 次 bounce，将法线、Fresnel、反射、折射、吸收和背景色叠加成半透明外观。Image pass 只读取 Buffer A 并执行 FXAA，用来压制高频分形边缘的锯齿。

教学重点应放在“距离估计如何支撑透明分形”。如果只讲 Mandelbulb 公式，会漏掉本篇真正独特之处：它把 inside/outside shell、材质吸收和后期抗锯齿连成了一条完整渲染链。

作者描述主 shader 为 CC0，但源码也包含 FXAA、HSV、ACES/sRGB 和 Mandelbulb 等外部片段，许可来源并不完全同一。知识库可将主方法作为 CC0 案例引用，同时在代码复用说明中保留各片段来源。
