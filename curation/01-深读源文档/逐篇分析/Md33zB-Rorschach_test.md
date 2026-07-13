# Rorschach test

```yaml
id: Md33zB
name: Rorschach test
author: zifnab
source_url: https://www.shadertoy.com/view/Md33zB
local_folder: assets/love-top-1000/000149-Md33zB-Rorschach_test
thumbnail: assets/love-top-1000/000149-Md33zB-Rorschach_test/thumbnail.jpg
render_sample: artifacts/render-samples/Md33zB-Rorschach_test.png
deep_status: reviewed_visual_and_code
```

## 简介

Rorschach test 是一个镜像阈值噪声生成墨迹图案的 shader。它用 3D simplex fBM 生成动态噪声，把 x 坐标折叠成左右对称采样，再通过中心偏置和 smoothstep 阈值形成深色 inkblot。适合学习如何把基础噪声约束成具有明确构图语义的 2D 图案。

## 视觉理解

本地截图显示一张米白纸面上的深蓝黑色对称墨迹。墨迹沿竖直中心线镜像，中心块状区域最深，边缘有噪声造成的羽化和小碎点，整体像心理测试用的 Rorschach inkblot。画面还有轻微暗角，让纸张边缘变暗。

这个 shader 属于 procedural-noise、visual-composition、patterns-geometry。它不是一般抽象噪声，而是“镜像 + 阈值 + 纸面调色”的图案生成案例。

## 代码理解与教学拆解

### 当前代码阅读

单 Image pass，无外部输入。源码先定义 `inkColor` 和 `paperColor`，再使用 3D simplex noise 和 5 octave `fbm`。第三维使用 `iTime * speed`，让墨迹随时间缓慢变化。

`mainImage` 的关键是水平镜像：`uv.x = 1.0 - abs(1.0 - uv.x * 2.0)` 把左右两侧折叠到同一个采样空间，所以噪声自然变成对称图案。`blot = fbm(p*3.0+8.0)` 生成墨迹主体，`shade = fbm(p*2.0+16.0)` 生成纸面/墨色内部变化。

阈值部分把 `sqrt(uv.x)` 和 `abs(0.5-uv.y)` 加到 noise 上，让墨迹更容易集中在画面中心并沿竖轴展开。`smoothstep(0.65, 0.71, blot)` 把连续噪声变成墨迹遮罩，再用 `shadeContrast` 调暗局部。最终在纸色和墨色之间 mix，并按屏幕中心距离加暗角。

### 教学拆解建议

- 与 kaleidoscope、bilateral symmetry、polar symmetry 图案放在同一小节。
- 补一个分阶段示意：raw fBM、mirror fBM、threshold mask、paper/ink composite。
- 保留 simplex noise attribution，避免把噪声函数当作无来源公共模板。

### 学习拆解与改写

主学习章节：基础语言：坐标、形状、随机与读代码 / Hash、随机、噪声与 fBM。辅助关联：2D 形状函数、mask 与抗锯齿、风格化插画、海报、笔触与非真实感渲染。难度 2，定位：教程样本。

学习说明：

Rorschach test 是一个镜像阈值噪声生成墨迹图案的 shader。它用 3D simplex fBM 生成动态噪声，把 x 坐标折叠成左右对称采样，再通过中心偏置和 smoothstep 阈值形成深色 inkblot。适合学习如何把基础噪声约束成具有明确构图语义的 2D 图案。

学习要点：
- 这篇展示的是“噪声如何获得主题语义”：raw fBM 本身只是灰度纹理，镜像、中心偏置和阈值让它变成 Rorschach 墨迹。
- `uv.x = 1.0 - abs(1.0 - uv.x*2.0)` 把左右两侧折叠到同一采样空间，是双边对称的核心。
- `sqrt(uv.x)` 与垂直中心距离偏置让墨迹压向竖直中轴，避免噪声铺满整张纸。
- `smoothstep(0.65,0.71,blot)` 把连续 fBM 变成 ink mask，阈值宽度决定边缘羽化程度。
- 第二层 `shade`、纸色、墨色和暗角提供媒介感，让抽象遮罩读成“墨迹在纸上”。

练习方向：
- 先输出 raw fBM 灰度图，只看原始连续噪声的块状、羽化和时间变化；再加入 `uv.x = 1.0 - abs(1.0 - uv.x*2.0)` 这种水平折叠，对比普通噪声和双边对称噪声，记录哪一步开始让画面产生 Rorschach 墨迹的主题联想。
- 加入 `sqrt(uv.x)`、垂直中心距离或等价中心偏置项，分别调节墨迹向竖直中轴聚集、向上下扩张、边缘碎开的强弱；每个参数都输出一张 mask，理解“构图约束”比噪声函数本身更决定图案语义。
- 用不同 `smoothstep` 阈值和阈值宽度生成三组 ink mask：硬边剪影、羽化渗墨边、带碎点的破裂边；然后把阈值动画化，观察噪声如何从纸面纹理变成明确的墨迹形状。
- 增加第二层低频 `shade` 控制墨色浓淡，把墨色内部的深浅、纸面底色、纸张暗角和轻微色偏拆成独立步骤；这一步要训练你把“形状遮罩”和“媒介包装”分开看，避免把所有质感都归因于 fBM。
- 扩展到 polar symmetry、kaleidoscope symmetry 或多轴镜像，对比不同坐标约束如何改变图案语义：双边镜像像心理测试墨迹，极坐标镜像像花纹/徽章，万花筒折叠像装饰图案。最后保留 simplex noise 来源说明，避免复用时丢失 attribution。
- 增加可控形状练习。用一个低分辨率手绘 mask 或几何 mask 乘进噪声阈值，观察如何让随机墨迹偏向蝴蝶、脸、兽形或抽象徽章，说明主题语义可以由约束层引导。
- 做动画稳定性测试。让时间维噪声缓慢变化、快速变化、暂停三版对照，检查 Rorschach 图案是在“呼吸”还是在随机闪烁。
- 做媒介替换。把纸面墨迹改成玻璃上的水渍、烟雾对称图和黑白 logo 背景，记录哪些层是对称噪声通用结构，哪些层是纸墨包装。

### 学习拆解与前端展示补充

- 这篇应作为“噪声如何获得主题语义”的案例。前端要分阶段展示 raw fBM、左右镜像 fBM、中心偏置、threshold ink mask、shade 浓淡、纸面合成。
- 双边镜像要重点可视化：原始 uv、折叠后的 uv、左右采样同一噪声的区域。用户能看到 Rorschach 感来自坐标约束，而不是某个特殊噪声函数。
- 阈值和构图参数应做成面板：`smoothstep` 阈值宽度、`sqrt(uv.x)`、垂直中心距离、shade 对比、暗角和纸色。每项都影响墨迹从普通云纹变成心理测试图像。
- 可控形状和媒介替换适合做练习：手绘 mask 引导、polar symmetry、kaleidoscope symmetry、水渍、烟雾、logo 背景。前端可用这些对照展示“对称噪声结构”和“纸墨包装”的区别。
- 前端展示建议：做成“Rorschach 对称噪声实验台”，包含 raw/mirror/bias/mask/paper 五步视图、阈值曲线、对称模式切换、动画稳定性测试和 simplex noise attribution 提示。

## 其他信息

### 可复用技巧

- 水平坐标折叠是生成对称图案的最小技巧。
- 连续 fBM 经过 `smoothstep` 阈值后，可以从纹理变成明确形状遮罩。
- 加入 `sqrt(uv.x)` 和垂直中心距离偏置，可以控制墨迹集中区域。
- 第二层低频噪声可作为墨色浓淡变化，避免纯色剪影。
- 纸色、墨色和暗角让抽象噪声更像具体媒介。

### 局限

- 形状完全由噪声和阈值控制，不支持人工指定轮廓。
- 视觉是 2D 图案，没有真实墨水扩散或纸张纤维模拟。
- 源码未明确整体许可证；其中 simplex noise 来源需要继续保留原始 attribution。
- 本条目已完成源码和本地截图复核。

### 复核证据

- 本地截图：`artifacts/render-samples/Md33zB-Rorschach_test.png`
- 本地源码：`assets/love-top-1000/000149-Md33zB-Rorschach_test/image.glsl`
- Pass：single image pass，无外部输入。

### 二次复查记录

这篇适合放在“把噪声约束成图案语义”的小节。它不是单纯展示 fBM，而是用水平折叠、中心偏置和阈值把连续噪声变成具象的心理测试墨迹。`uv.x = 1.0 - abs(1.0 - uv.x * 2.0)` 是最重要的一行：左右两侧采同一份噪声，图案天然镜像。

教学上应拆成三步：先看原始 fBM，理解它只是连续灰度场；再加 `sqrt(uv.x) - abs(0.5 - uv.y)`，让墨迹更集中在竖直中心；最后用 `smoothstep(0.65, 0.71, blot)` 把灰度变成遮罩。第二层 `shade` 只是给墨色内部增加浓淡变化，纸色和暗角则把抽象遮罩包装成“墨迹在纸上”的媒介感。

它的独特价值在于说明“程序图案的主题感常来自坐标约束和阈值设计”。同样的 simplex fBM 如果不做镜像和偏置，就只是普通云纹；加上构图规则后才变成 Rorschach inkblot。

### 质量审计记录

审计结论：这是用镜像、中心偏置和阈值把 fBM 约束成 Rorschach 墨迹的 2D 图案案例，源码没有明确整体许可证。它应放在“噪声如何获得主题语义”的章节，而不是普通噪声展示。

教学拆解应按阶段画出来：raw fBM 只是灰度场；x 坐标折叠让左右采同一噪声形成镜像；`sqrt(uv.x)` 与垂直中心距离把墨迹压向中轴；`smoothstep` 阈值生成 ink mask；第二层 shade、纸色和暗角完成媒介感。

质量边界：没有真实墨水扩散或纸纤维模拟，轮廓不可控；simplex noise 来源需保留 attribution。手册中应把它与双边对称、极坐标对称、万花筒图案并列。
