# 20240331_Brainfiller

```yaml
id: lctGRB
name: 20240331_Brainfiller
author: 0b5vr
source_url: https://www.shadertoy.com/view/lctGRB
local_folder: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller
thumbnail: assets/love-top-1000/000143-lctGRB-20240331_Brainfiller/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_pathtraced_intro_sound
draft_source: curation/generated/shaders/lctGRB-20240331_Brainfiller.md
```

## 视觉判断

缩略图是黑色体块、青白发光符号和强噪声路径追踪颗粒组成的 4k intro 空间。它像一座由 quadtree cell 拼出的黑色数据城市：近处有发光的圆、叉、方框和箭头，远处是层层盒体和高亮面板，整体偏冷、硬、密集，带明显 demoscene 的压缩叙事和音乐演出气质。

它不是传统 raymarch 地形，也不是普通音乐频谱可视化。视觉侧是一个低采样 path traced procedural scene，声音侧是完整 `mainSound` 程序合成。两边共享时间和 beat 结构，但视觉 pass 不依赖音频纹理采样，因此“音画同步”主要来自同一套节拍时间线，而不是从 FFT 反推画面。

## 代码理解

这是 Image + Buffer A + Sound 的结构。Image pass 只是把 Buffer A 贴到屏幕；Buffer A 是真正的路径追踪和场景生成；Sound pass 是完整程序化配乐。

- Buffer A 每帧做 `SAMPLES_PER_FRAME = 15` 条随机相机样本，每条最多 `TRAVERSAL_STEPS = 30` 次反弹/遍历。最后把当前帧结果和上一帧 buffer 以 0.5 混合，形成低采样路径追踪的渐进收敛观感。
- 相机不是复杂轨道，而是由 `colRem` 方向基 `orthBas(colRem)` 和屏幕坐标生成一束正交感很强的射线；`beat = time * 135.0 / 60.0` 控制色彩、场景生成和淡入淡出。
- 场景核心是 quadtree subdivision。射线所在空间被反复切成不同尺寸的 `cell`，`cellDice = hash3f(cell + clamp(gen, 31.0, 288.0))` 决定当前 cell 是普通盒、球、holo 面板还是 grafix 发光块。
- traversal 不靠全局 SDF，而是先算当前 cell 边界距离 `distToNextCell`。如果下一个 cell 边界比当前几何交点更近，就推进到 cell 边界继续，这能在稀疏程序城市中高效跳格。
- 几何求交主要是解析 `isectBox` 和 `isectSphere`。普通黑色/灰色体块提供遮挡和反弹，holo/grafix 面板提供高亮符号和照明。
- 材质用 `mat3` 打包：第一行 baseColor，第二行 emissive，第三行 roughness/metallic 等参数。命中后先累加 `colRem * emissive`，再根据 Fresnel 概率选择 specular 或 diffuse 反弹。
- specular 分支采样 GGX-like 半向量，使用 Schlick Fresnel 和简化 Smith G 项更新 `colRem`；diffuse 分支采样半球并乘 baseColor。它不是物理严谨 path tracer，但足够表达黑色金属空间里的发光面板反射。
- Sound pass 的 `mainSound` 是完整编曲：kick、hihat、clap、shaker、perc、beep、crash、ride、additive riff 和 oidos drone 分层叠加。每层用 `beats.w` 控制进入/退出，用 `sidechain` 让鼓点影响其他层。
- `shotgun` 用 64 个随机正弦形成噪声型打击乐；`ladderLPF` 和 `twoPoleHPF` 给 additive riff 做滤波；oidos drone 用 2500 个随机 partial 生成密集背景音。
- 视觉不读取 Sound pass 的输出，所以本地没有真实音频播放时，视觉主体仍能分析；缺的是“这套程序声音如何和 4k intro 时间线一起被体验”。

## 重写简介

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 `mainSound` 编曲结构。

## 教学拆解

建议按五条主线学习：

1. 先把 Image pass 忽略，它只是 passthrough。真正要读的是 Buffer A 和 Sound。
2. 再读 quadtree traversal。这里没有一个 `map()` SDF 给全场距离，而是用当前 cell 的解析几何求交和 cell 边界距离共同推进，这和普通 sphere tracing 很不一样。
3. 再读 cell 类型生成。球、holo、grafix、普通盒体都来自 `cellDice` 分支；同一套随机数既决定形体，也决定符号 mask、发光颜色和时间段变化。
4. 再读材质反弹。`colRem` 是路径吞吐量，emissive 是主要光源；specular/diffuse 通过随机选择分支，而不是把所有光照项一次性算完。
5. 最后读声音。程序音频不是“附带音效”，而是一套小型 tracker/合成器：节拍、包络、滤波器、噪声源和 partial 共同构成完整配乐。

练习时可以先把 `SAMPLES_PER_FRAME` 降到 1、关闭上一帧混合，观察单样本噪声；再单独显示 cell 边界或 cell 类型，理解 traversal；最后逐层静音 Sound pass 的 kick、hihat、riff、drone，学习程序编曲的职责划分。

## 可复用技巧

- 对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。
- 单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。
- 发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。
- 材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。
- 程序音频适合按乐器层拆解：鼓负责节奏，噪声打击负责高频，riff 负责音高运动，drone 负责空间底色。

## 局限

- 路径追踪结果需要时间积累，单帧会有明显噪声；评估画面必须看多帧或累计 buffer。
- `mainSound` 可以从源码分析结构，但完整体验仍需要本地 viewer 正确播放 sound pass。
- 代码是 4k intro 移植风格，变量压缩、分支密集，复用前应拆成 traversal、geometry、BRDF、audio arrangement 四个模块。
- 它没有模型资源，所有空间复杂度来自程序 cell；如果需要可编辑资产，不应直接套用这套结构。
- 源文件标注 CC BY-NC 4.0，进入商用或公开复用前需要遵守署名和非商业限制。

## 二次复查记录

- 复查日期：2026-07-07
- 队列原因：P0；此前状态为 sound limited，复查队列要求补 path tracing、multi-pass feedback 和 sound pass 的二次解释。
- 视觉复查：黑色盒体/符号空间、青白发光图形、强路径追踪颗粒和冷色金属反射，符合 4k intro / demoscene 风格。
- Pass / 状态结构：Image passthrough；Buffer A 自反馈 accumulation；Sound pass 程序合成。无外部媒体输入。
- 源码关键点：`isectBox`/`isectSphere` 解析求交，quadtree cell subdivision/traversal，`mat3 material` 打包材质，Fresnel 控制 specular/diffuse 分支，Sound pass 分层生成 kick/hihat/clap/riff/drone。
- 资源判断：没有模型、贴图或音乐文件依赖；声音和画面均为程序生成。
- 后续可扩展笔记：拆成“cell traversal path tracing”“emissive panel lighting”“single-buffer accumulation”“Shadertoy mainSound arrangement”四个教学条目。

## 质量审计记录

审计结论：这是 4k intro 风格的程序路径追踪场景与完整 `mainSound` 编曲案例，源码标注 CC BY-NC 4.0。它应作为 demoscene capstone，重点是 cell traversal、emissive panel lighting、single-buffer accumulation 和程序音频 arrangement。

教学拆解应忽略 Image passthrough，直接读 Buffer A 与 Sound：Buffer A 用 quadtree/cell subdivision 和解析 box/sphere 求交生成黑色数据城市，cell 边界距离与局部几何交点共同推进 traversal；材质用 `mat3` 打包 baseColor/emissive/roughness/metallic，路径用 `colRem` 和 Fresnel 概率选择 specular/diffuse。Sound pass 则按 kick、hihat、clap、riff、drone、sidechain 和滤波器分层构成完整配乐。

质量边界：路径追踪需要时间积累，变量压缩和分支密集；sound pass 需 viewer 支持才有完整体验。手册中应拆成四个独立教学条目，而不是只当“带声音的 shader”。
