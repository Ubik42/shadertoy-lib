# Supah frosted glass

```yaml
id: 7tyyDy
name: Supah frosted glass
author: supah
source_url: https://www.shadertoy.com/view/7tyyDy
local_folder: assets/love-top-1000/000211-7tyyDy-Supah_frosted_glass
render_sample: artifacts/render-samples/7tyyDy-Supah_frosted_glass.png
deep_status: reviewed_visual_and_code
```

## 简介

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

## 视觉理解

截图是极简 frosted glass 演示：浅灰背景上有两个移动圆形，一个蓝色圆，一个灰白半透明圆。两者重叠处出现被柔化、提亮的玻璃感，重点是遮罩、边缘和重叠关系，不是复杂折射。

## 代码理解与教学拆解

### 当前代码阅读

源码非常短。`Cir` 根据圆心距离返回圆形 mask，当 `blur=true` 时扩大 smoothstep 的过渡范围，形成模糊边缘。主函数用正弦时间偏移让两个圆相对运动，定义背景灰、蓝色圆和灰白玻璃色三组颜色。合成顺序是先用模糊圆 mask 把蓝色区域混到玻璃色，再用另一个圆覆盖背景，最后用两个圆 mask 的差值恢复被遮挡的蓝色部分。

它并没有采样背后图像做真实 blur/refraction，而是用 analytic mask 和颜色混合模拟“磨砂玻璃在纯色图形上滑过”的视觉要点。这个条目适合归到 2D masking/compositing 教学。

### 教学拆解建议

- 标签建议：2D UI、frosted glass 近似、圆形 SDF mask、smoothstep 合成、无真实折射。
- 教学中应明确它是合成技巧，不是 cubemap/refraction/blur pipeline。
- 可与真实屏幕空间模糊、液态玻璃、薄膜干涉案例区分。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / 2D 形状函数、mask 与抗锯齿。辅助关联：Bloom、景深、运动模糊、色调映射与风格化后期、Shader 内应用、小游戏、GUI 与文字系统。难度 1，定位：教程样本。

学习说明：

一个极简 frosted glass 遮罩实验。shader 用两个移动圆和不同宽度的 smoothstep mask，在纯色背景上模拟玻璃圆片覆盖蓝色圆时的柔化、提亮和裁切效果。

学习要点：
- 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。
- 同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。
- 这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

练习方向：
- 第一阶段输出双 mask。用同一个圆形距离函数输出硬边 mask 和宽 `smoothstep` 软边 mask，显示裁切区、玻璃过渡区和边缘宽度。
- 第二阶段复现合成顺序。按“底色 -> 玻璃软遮罩混色 -> 前景硬遮挡修复”重建链路，确认层次顺序决定 UI 可读性和边缘干净程度。
- 第三阶段模拟 frosted glass。用色彩混合、伪 blur 色块、alpha 渐变和边缘高光模拟磨砂感，观察没有真实背景模糊时哪些线索仍成立。
- 第四阶段把同一 mask 用于硬裁剪、软混色、边缘描边和高光四个通道。这个练习能把“形状 SDF”升级成完整 UI compositing 控制器。
- 第五阶段比较玻璃近似。对比纯 mask 混色、屏幕空间 blur、真实折射、背景 mip blur 四种方案的成本、可信度和适用背景。
- 第六阶段扩展 UI 形状。把圆形改成圆角矩形、胶囊按钮、浮动面板和移动卡片，加入 hover/active 两档透明度和边缘高光，抽成 2D UI 遮罩例子。
- 第七阶段做复杂背景测试。把背景换成纯色、网格、文字和照片，观察合成式磨砂在哪些背景下还能成立，哪些情况必须采样真实背景。
- 第八阶段写边界。明确它是合成技巧，不是 cubemap/refraction/液态玻璃/多次模糊管线；复杂背景下需要真实采样才能可信。
- 做 mask 层剖面图：沿圆心横切显示硬 mask、软 mask、差值 mask、最终 alpha 和混色结果。UI 玻璃近似最适合用一维曲线解释边缘。
- 建立遮挡顺序实验：交换两个圆的绘制顺序、去掉 `cir1-cir2` 修复、只用 alpha blend 三种结果对比。很多 UI 玻璃问题其实是层级顺序错误。
- 增加文字背景测试：玻璃片覆盖文字时检查可读性、边缘 halo 和伪 blur 是否足够。frosted glass 在 UI 中最终要服务内容可读。
- 做圆角矩形迁移：同样的硬/软 mask 结构迁移到 panel/card/button，记录 corner radius、边框高光和 hover 透明度。这样才能从 toy demo 变成可用 UI 组件。
- 前端学习页建议展示“假玻璃、真实 blur、折射玻璃”的成本阶梯，让用户按需求选择实现层级。

### 学习拆解与前端展示补充

- 增加 mask-profile viewer。沿圆心横切显示硬 mask、软 blur mask、差值 mask、最终 alpha 和混色结果。
- 做 composition-order lab。比较底色 -> 软遮罩混色 -> 前景硬遮挡修复、交换绘制顺序、去掉 `cir1-cir2` 修复和纯 alpha blend 四种结果。
- 建 glass-approximation ladder。对比纯 mask 混色、伪 blur 色块、真实屏幕空间 blur、折射采样和背景 mip blur 的成本与可信度。
- 做 UI-shape migration。把同一硬/软 mask 结构迁移到圆角矩形、胶囊按钮、浮动面板、hover/active 卡片和文字背景测试。
- 前端展示建议：提供 hard/soft mask toggles、one-dimensional edge curve、composition order switcher、background complexity tester、rounded-rect migration demo、cost ladder compare、license-unknown badge 和“2D UI 磨砂玻璃近似非真实折射/模糊管线”提示。

## 其他信息

### 可复用技巧

- 透明/玻璃感不一定要先做物理折射，简单 UI 场景可用模糊 mask + 色彩混合近似。
- 同一个圆形 SDF 用不同 smoothstep 宽度，可以同时获得硬裁切和软玻璃边缘。
- 这类 shader 适合抽取为 2D UI 遮罩/clip/mix 示例。

### 局限

- 没有真实背景采样、折射或多次模糊；只适合作为视觉近似。
- 未见明确授权条款，先作为个人理解和技术索引资料保留。

### 二次复查记录

这条应归到“2D 合成与 UI 玻璃近似”，不要按真实 frosted glass 光学处理。`Cir` 返回的其实是圆外侧 mask：普通模式用大约一个像素的 smoothstep 做硬边，blur 模式把过渡宽度扩大到 `0.13`，于是同一个圆形距离能同时提供硬裁切和软遮罩。

合成顺序是核心。先用模糊的玻璃圆 `cir2B` 在蓝色底图和灰白玻璃色之间混合，制造被磨砂覆盖的柔化/提亮区域；再用另一个硬圆 `cir1` 覆盖背景；最后用 `clamp(cir1 - cir2, 0, 1)` 恢复被遮挡关系中的蓝色部分。视觉上像玻璃片滑过圆形物体，但底层并没有采样屏幕后面的图像做 blur。

教学上它适合放在 shader UI 章节：很多界面特效只需要 analytic mask、混色和层级关系就能成立，不必一开始做 expensive blur 或折射。它也能帮助读者理解“玻璃感”常由边缘、亮度、遮罩关系共同制造。

### 质量审计记录

审计结论：这篇应归入 2D mask compositing / frosted-glass UI approximation / smoothstep circle layering。它不是物理磨砂玻璃，而是用圆形遮罩、软边和混色模拟 UI 玻璃片的观感。

教学手册中建议把 `Cir` 作为核心：它基于 `length(uv)-r` 返回圆形 smoothstep mask，普通模式用 `5./R.y` 做硬边，blur 模式用 `0.13` 做宽软边。主函数先用 `cir2B` 把蓝色底图和灰白玻璃色混合，再用 `cir1` 覆盖背景，最后用 `clamp(cir1-cir2,0,1)` 修复两个圆之间的遮挡层级。这个顺序比公式本身更值得讲。

质量边界：源码未见明确许可证。它没有采样真实背景、没有屏幕空间 blur、没有折射；学习书中应放在 UI 合成/遮罩章节，并和液态玻璃、cubemap 折射、薄膜干涉分开。
