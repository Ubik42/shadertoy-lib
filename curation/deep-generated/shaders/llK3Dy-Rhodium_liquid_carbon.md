# Rhodium Liquid Carbon

```yaml
id: llK3Dy
name: Rhodium liquid carbon
author: Virgill
source_url: https://www.shadertoy.com/view/llK3Dy
local_folder: assets/love-top-1000/000729-llK3Dy-Rhodium_liquid_carbon
thumbnail: assets/love-top-1000/000729-llK3Dy-Rhodium_liquid_carbon/thumbnail.jpg
render_sample: artifacts/render-samples/llK3Dy-Rhodium_liquid_carbon.png
deep_status: reviewed_visual_and_code_liquid_carbon_demoscene_dof
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是一条横向扭动的黑灰色物质带，表面像碎裂碳壳、黑曜石或金属渣，裂缝和边缘透出橙黄色内部光。主体并没有清晰的机械结构或真实液体边界，更像 demoscene intro 里常见的“材料幻觉”：用一个很简单的几何体承载复杂折射、噪声、发光和景深，让观众先感到它是某种高温、脆裂、流动的物质，再去想它具体是什么。

画面的空间组织也很明确：主体只占中间一条窄带，背景被大幅虚化，亮部沿着带状表面流动。这个构图把 shader 的学习重点集中到材质层，而不是场景建模层。它适合放进“抽象材质 / demoscene 小体量高质感”的章节。

## 代码理解

这是 Buffer A + Image 的两 pass 结构。Buffer A 负责主体 raymarch、材质、内部 glow 和景深半径输出；Image pass 读取 Buffer A 的颜色和 alpha，用 80 次旋转采样做最终 DOF。换句话说，第一层先把“熔融碳带”画出来，第二层再把它变成像镜头拍到的微距/intro 画面。

主体形状比画面看起来简单得多。`map` 里核心是一个非常薄、非常长的 `sdBox`，它在 `yz` 平面按时间和 `x` 位置扭转，再叠加高频 noise 位移。这个薄盒提供了带状轮廓，扭转提供流动姿态，噪声则把光滑表面打碎成颗粒、裂纹和碳壳感。这里的关键经验是：抽象材质 shader 不一定需要复杂建模，简单 SDF 只要能给材质一个稳定的承载表面，就足够撑起视觉主体。

`castRayx` 是主体 sphere tracing。它会先判断相机是否在物体内部，用 `function_sign` 处理内外侧行进方向；这样后续折射和内部 march 更容易工作。命中后通过 `calcNormal` 得到法线，再叠加漫反射、镜面高光和 `softshadow`。这些表面光照本身并不夸张，真正让它像“液态碳”的是后面的折射和内部光。

`refr` 是本 shader 的材质核心。它从表面点沿折射方向继续行进，寻找穿过薄片后的出口或内部距离变化，并返回第二段距离和出口法线。主渲染再用这段信息模拟光在半透明/折射材质中被吸收、被重新高亮的感觉。因为物体非常薄，折射路径不会变成真实玻璃体积，但正好适合表达黑色外壳下透出的橙色热光。

内部 glow 不是物理体积散射，而是一个沿视线累计的程序发光雾。代码循环 128 步，用 `map` 距离、noise 和一个橙色 `basecol` 累积密度，同时用 `T` 做类似透射率的衰减。这个循环会让物体边缘、裂缝和附近空间出现橙色雾光，弥补薄盒几何本身的单薄。

Buffer A 最后把一个和深度、时间 wobble 有关的值写到 alpha。Image pass 的 `dof` 函数用黄金角旋转方式做 80 tap 模糊，让近景主体边缘和背景出现强烈镜头景深。这一步对最终观感很重要：如果去掉 DOF，主体会更像一条硬边 SDF；加上 DOF 后，它更像被摄像机捕捉到的高温材料特写。

元数据里有 SoundCloud `musicstream`，但当前 GLSL 没有读取对应音频通道。这里的音乐更像原始 4k intro 的展示节奏背景，不是这个视觉材质成立的必要输入。

## 重写简介

一个 demoscene 风格的液态碳/熔融金属 shader。它把主体压缩成一条被扭转、被噪声撕裂的薄片 SDF，再用折射 march、软阴影、橙色内部发光、程序雾光和 80 tap 景深把它塑造成黑壳裂开、内部炽热流动的材料特写。它的学习价值在于说明：材质幻觉可以由“极简几何 + 多层光学暗示 + 镜头后处理”共同完成，而不是依赖真实液体模拟。

在学习地图里，它适合作为“抽象材质和镜头感”的代表案例。读它时不要先问“这是不是物理正确的液体”，而要观察作者怎样把薄盒、噪声、折射、glow、DOF 分别承担轮廓、颗粒、厚度、热量和摄影感。

## 教学拆解

建议按五层阅读：

1. 先读 `map`。确认主体只是一个薄长盒，被时间三角波和 `x` 位置扭转，再被 noise 打碎。只理解这一点，就能看出画面的大形不是液体模拟。
2. 再读 `castRayx` 和 `calcNormal`。它们提供稳定命中点和法线，是后续材质能工作的基础。注意代码对内外侧的处理，它服务于折射路径。
3. 再读 `refr`。这里学习“如何用一次内部 march 暗示透明厚度”。它不是完整折射渲染，却能让薄片看起来有黑壳、内部和出口光。
4. 再读 glow 循环。128 步累积把距离场附近的空间染成橙色，制造高温和烟雾感。它比单纯 emissive 材质更有空气厚度。
5. 最后读 Image pass 的 DOF。80 tap 旋转采样把材质效果包装成镜头画面，让抽象 SDF 从“代码图形”变成“intro 镜头”。

练习时可以先把 `map` 的 noise 系数改成 0，观察它退化成光滑薄片；再关闭 `refr`，看黑壳内部热光如何消失；最后关掉 Image pass 的 DOF，比较“材质本身”和“镜头呈现”的差异。

## 可复用技巧

- 主体形状可以很简单，材质和噪声能承担大量视觉复杂度；薄盒、薄带、薄壳都适合做这种抽象材料。
- 使用折射方向的二次 march，可以用较低成本暗示材质厚度和内部吸收。
- 发光雾不一定要覆盖整个空间，围绕距离场局部累积就能让材质边缘有热量外溢。
- 把景深半径或深度信息写入 alpha，再在 Image pass 做 DOF，是 Shadertoy 多 pass 后处理的实用结构。
- 黑灰外壳、橙色内部光、高频裂纹和强 DOF 组合在一起，会稳定触发“熔融碳/金属渣/高温材料”的视觉联想。

## 局限

- 它不是液体模拟，也没有真实黏性、流体速度场或表面张力；“液态”主要来自扭动、噪声和发光。
- 形体过于抽象，适合 intro 特写，不适合需要明确结构的游戏道具或物理材质验证。
- Glow 和 DOF 对观感贡献很大，移植时如果只拿 `map` 和表面 shading，会丢掉原作的镜头味。
- 音频输入在当前源码里不是视觉依赖；如果要复原原始 intro 节奏，需要另外处理音乐播放和时间剪辑。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：Top 200 复查候选；`deep_status=reviewed_visual_and_code` 已有有效视觉判断，但含 `musicstream`、多 pass DOF 和 demoscene 节奏，仍需标记二次复查。
- Pass / 状态结构：Buffer A 完成主体 sphere tracing、折射、软阴影、内部 glow/nebula 累积，并把景深半径写入 alpha；Image pass 用黄金角旋转采样做 80 tap 景深。
- 源码关键点：`map` 是噪声扰动的扭转薄盒；`castRayx` 处理内外侧 sphere tracing；`refr` 用内部行进模拟折射厚度；glow 循环用距离场和 noise 累积橙色热雾；Image pass 用 alpha 控制 DOF。
- 资源判断：没有模型资源；视觉主体是程序 SDF、程序噪声、折射和发光。SoundCloud musicstream 出现在元数据中，但当前视觉代码没有采样音频通道。
- 教学定位：抽象材质高质量案例，重点是学习“简单几何如何通过材质层和镜头层被放大成完整视觉”。
- 后续可扩展笔记：拆成“薄片 SDF 材质承载体”“折射 march 与内部吸收”“距离场局部发光雾”“alpha 深度 DOF”四个教学条目。

## 质量审计记录

- 审计日期：2026-07-08
- 审计结论：本条目已经完成源码与视觉质量审计，可作为“抽象材质 / demoscene 镜头感 / 极简几何放大”案例进入教学手册，不需要继续因为 musicstream 元数据或多 pass DOF 进入开放复查。
- 技术定位：它的核心不是流体模拟，而是“薄盒 SDF 承载体 + 噪声破碎表面 + 折射内部行进 + 局部橙色 glow + Image pass 景深”。教学时应强调材料幻觉来自多层暗示，而不是来自真实液态力学。
- 运行依赖判断：元数据中有 SoundCloud `musicstream`，但 GLSL 只从 Image pass 读取 Buffer A，视觉路径没有采样音频通道；缺失音乐不会改变当前材质结构分析。
- 预览风险：如果只看 Buffer A，会看到较硬的 SDF 材质；最终质感依赖 Image pass 的 80 tap DOF。前端预览应标明 Buffer A 与最终 Image pass 的差异。
- 教学练习：把 `map` 噪声清零观察薄盒原型；旁路 `refr` 对比内部热光和厚度感；移除 128 步 glow 观察橙色雾光贡献；直接展示 Buffer A 再展示 DOF 后结果。
