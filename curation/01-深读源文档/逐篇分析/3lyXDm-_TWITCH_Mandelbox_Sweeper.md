# [TWITCH] Mandelbox Sweeper

```yaml
id: 3lyXDm
name: "[TWITCH] Mandelbox Sweeper"
author: evvvvil
source_url: https://www.shadertoy.com/view/3lyXDm
local_folder: assets/love-top-1000/000194-3lyXDm-_TWITCH_Mandelbox_Sweeper
render_sample: artifacts/render-samples/3lyXDm-_TWITCH_Mandelbox_Sweeper.png
deep_status: reviewed_visual_and_code
```

## 简介

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

## 视觉理解

截图像高速穿过一座黑蓝色金属分形峡谷：前景是长条状结构向远方汇聚，右侧有金橙色发光分形核心，背景带天空和强烈逆光。画面有 live coding/demoscene 的压缩感，结构复杂但方向感很强。

## 代码理解与教学拆解

### 当前代码阅读

代码行数不多但高度压缩，函数名如 `mp`、`tr`、`fb`、`bo` 带有 live coding 风格。核心是 Mandelbox/mandelbulb 类分形距离场或密度场，`tr` 负责沿射线推进，`fb` 之类函数叠加发光、雾和后处理。标签中的 particles/beam/glow/starfield 与截图中的金色发光通道相符。

它的重点不是可维护架构，而是现场编码时用短函数快速搭出分形空间、体积发光和镜头速度感。

### 教学拆解建议

- 标签建议：Mandelbox、live coding、分形飞行、glow accumulation、material id、demoscene、压缩代码。
- 教学中应重命名讲解 `mp/tr/fb/bo` 的角色，避免学生直接模仿命名。
- 可与更清晰的 Mandelbox/Julia/fractal corridor 案例形成“效果强但可维护性低”的对照。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：空间重复、镜像、折叠与分形距离估计、火焰、极光、闪电、等离子与能量线。难度 4，定位：案例样本。

学习说明：

一个 Twitch live coding 产物的 Mandelbox 分形飞行 shader。它用压缩的 raymarch/距离场函数生成黑蓝色管廊和金色分形核心，再通过发光、雾和后处理制造高速穿梭的 demoscene 视觉。

学习要点：
- Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间，尤其适合高速飞行镜头。
- 短函数 live coding 风格能快速探索视觉，但后续整理要重命名 `mp/tr/fb/bo` 这类压缩函数角色。
- 距离函数内部顺手累积 sweeper glow 和粒子 glow，是 demoscene 常见 trick，但不适合未经整理直接当工程架构。
- 逆光和高亮核心可以给复杂分形场景建立视觉焦点，避免折叠细节铺满画面后失去方向。
- 黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

练习方向：
- 第一阶段翻译短函数角色。把 `bo/mp/tr/fb` 等 live coding 缩写改名成 box primitive、main map、trace、field/material，并画出 `vec2(distance,id)` 中 distance 和 id 的流向。
- 第二阶段实现最小 Mandelbox-like 折叠。按重复空间、`abs` 折叠、box fold、球反演缩放逐步打开，每一步输出距离场切片。
- 第三阶段建立通道空间。加一个沿管廊/峡谷方向推进的相机，把 twist、modulo、地形平面分开开关，观察速度感、方向感和空间重复分别由哪一层提供。
- 第四阶段拆材质 id。把材质 id 压在距离返回值里，区分冷色盒壳、白色高光结构、金色分形核心和地面，先用纯色 id 图检查组合关系。
- 第五阶段加入 glow trick。在距离函数评估时累积 sweeper glow 和粒子 glow，再加 fog、Fresnel、specular 和冷暖调色。
- 第六阶段保留干净版本。保留一版去 glow 的干净距离场，与强发光版本对照，说明 demoscene 强效果和可读工程结构之间的差异。
- 第七阶段做镜头速度测试。比较慢速巡游、高速穿梭、固定观察三种相机，记录 Mandelbox 细节密度和运动速度如何改变画面可读性。
- 第八阶段写学习边界。它是 live-coded Mandelbox corridor 和 glow accumulation 案例，源码许可未明且变量压缩严重，适合拆方法，不适合作为工程代码风格。

- 增加 live-coding 缩写翻译表。把 `bo/mp/tr/fb/g/g2` 等短名映射到 box primitive、main map、trace、field/material、particle glow、sweeper glow，并显示数据流。
- 做 Mandelbox 折叠 stepper。逐步显示 twist、modulo repeat、`abs` fold、box fold、球反演缩放、4 次迭代后的距离切片和局部坐标变化。
- 建材质 ID 与 glow 拆层。分别显示蓝白盒壳、橙色分形核心、水平地形、粒子、sweeper box、`g/g2` 累积和最终 fog/specular/Fresnel 合成。
- 做“干净距离场 vs 强后期”对照。关闭 glow、粒子、fog 和高曝光，只看 geometry，再逐层打开 demoscene 后期，说明强效果和可读架构的差异。
- 前端展示建议：提供 compact-name translation table、Mandelbox-folding stepper、material-id map、glow-accumulation graph、clean-vs-demoscene render compare、unknown-license badge 和“强效果低可读性 live coding 案例”提示。

## 其他信息

### 可复用技巧

- Mandelbox 类折叠分形适合做无模型的宏大机械/峡谷空间。
- 短函数 live coding 风格能快速探索视觉，但后续整理要重命名。
- 逆光和高亮核心可以给复杂分形场景建立视觉焦点。
- 黑蓝冷色几何配金色发光，是分形飞行类效果的稳定配色。

### 局限

- 代码压缩明显，可读性低于教学型 shader。
- 视觉高度依赖镜头和曝光，静态截图只能覆盖一个片段。
- 语义类别混合了地形、分形、粒子和能量，不适合单标签归类。

### 二次复查记录

这条应放在“live coding 分形飞行 / Mandelbox 空间”的案例里。它的价值不是工程整洁，而是展示现场编码如何用少量全局变量、短函数和强后期快速搭出大型空间。`mp` 是主距离函数：先 twist 和 modulo 空间，再对 `np` 做 4 次 Mandelbox-like 折叠、box fold 和球反演式缩放，最后组合蓝/白盒壳、橙色分形、水平地形、粒子和 sweeper glow。

两个全局 glow 累积是视觉焦点：`g2` 来自 sweeper box 的 `1/(h.x^2)` 式贡献，`g` 来自粒子场 `length(cos(...))` 的高亮密度。它们不严格属于表面 shading，而是在 `mp` 评估过程中顺手积累，最后叠到 `fragColor`。这是一种 demoscene/live coding 中常见的“距离函数顺便生成体积光”的写法。

教学中需要把它当作风格化参考，而不是推荐架构。变量名短、注释口语化、材质 ID 压缩在 `vec2(distance, id)` 里，可读性差；但 Mandelbox 折叠、重复空间、glow trick、冷暖焦点构图非常值得总结。

### 质量审计记录

审计结论：这篇应归入 live-coded Mandelbox corridor / demoscene glow accumulation / compact-code case study。它的亮点是高速空间感和强烈发光焦点，不是可维护工程结构。

教学手册中建议先翻译变量角色：`bo` 是 box primitive，`fb` 组合盒壳、球洞和材质 id，`mp` 是主距离函数，`tr` 是 128 步 raymarch。`mp` 先 twist、modulo 空间，再对 `np` 做 4 次 abs 折叠、box fold 和反演缩放，形成 Mandelbox-like 通道；随后把蓝白盒壳、橙色分形、水平地形、粒子和 sweeper box 合并到 `vec2(distance,id)`。`g2 += 0.1/(h.x*h.x*...)` 和 `g += ...` 在距离函数内部顺手累积扫光和粒子 glow，最后和 fog、Fresnel、specular 一起压成 demoscene 画面。

质量边界：源码未见明确许可证，且 live coding 注释和短变量命名不适合作为教学代码风格。学习书中应把它作为“强效果、低可读性”的反例兼案例：总结 Mandelbox、重复空间和 glow trick，但不要推荐直接照抄架构。
