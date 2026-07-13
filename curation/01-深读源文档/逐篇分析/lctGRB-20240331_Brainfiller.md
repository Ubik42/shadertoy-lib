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
```

## 简介

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 `mainSound` 编曲结构。

## 视觉理解

缩略图是黑色体块、青白发光符号和强噪声路径追踪颗粒组成的 4k intro 空间。它像一座由 quadtree cell 拼出的黑色数据城市：近处有发光的圆、叉、方框和箭头，远处是层层盒体和高亮面板，整体偏冷、硬、密集，带明显 demoscene 的压缩叙事和音乐演出气质。

它不是传统 raymarch 地形，也不是普通音乐频谱可视化。视觉侧是一个低采样 path traced procedural scene，声音侧是完整 `mainSound` 程序合成。两边共享时间和 beat 结构，但视觉 pass 不依赖音频纹理采样，因此“音画同步”主要来自同一套节拍时间线，而不是从 FFT 反推画面。

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

建议按五条主线学习：

1. 先把 Image pass 忽略，它只是 passthrough。真正要读的是 Buffer A 和 Sound。
2. 再读 quadtree traversal。这里没有一个 `map()` SDF 给全场距离，而是用当前 cell 的解析几何求交和 cell 边界距离共同推进，这和普通 sphere tracing 很不一样。
3. 再读 cell 类型生成。球、holo、grafix、普通盒体都来自 `cellDice` 分支；同一套随机数既决定形体，也决定符号 mask、发光颜色和时间段变化。
4. 再读材质反弹。`colRem` 是路径吞吐量，emissive 是主要光源；specular/diffuse 通过随机选择分支，而不是把所有光照项一次性算完。
5. 最后读声音。程序音频不是“附带音效”，而是一套小型 tracker/合成器：节拍、包络、滤波器、噪声源和 partial 共同构成完整配乐。

练习时可以先把 `SAMPLES_PER_FRAME` 降到 1、关闭上一帧混合，观察单样本噪声；再单独显示 cell 边界或 cell 类型，理解 traversal；最后逐层静音 Sound pass 的 kick、hihat、riff、drone，学习程序编曲的职责划分。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：PBR、BRDF、粗糙度与金属度、音频、鼠标、键盘与交互控制、多 Pass 管线、反馈 Buffer 与时间累积、体素、网格遍历与离散空间。难度 5，定位：综合案例。

学习说明：

一个 4k intro 级的程序化路径追踪音画 shader。它用 quadtree cell traversal 生成黑色盒体城市、发光符号面板和金属反弹，并用单 Buffer A 逐帧积累低采样 path tracing；Sound pass 另行合成鼓组、噪声打击、加法旋律和 drone。适合学习 Shadertoy 中的 demoscene 场景压缩、解析求交 path tracing 和 `mainSound` 编曲结构。

学习要点：
- 对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。
- 单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。
- 发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。
- 材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。

练习方向：
- 第一阶段先做二维 quadtree/cell traversal 调试。只显示当前 ray 所在 cell、cell 尺寸、到下一个边界的距离和 traversal 次数；理解稀疏程序城市不一定要全局 SDF。
- 第二阶段加入解析几何求交。实现 `isectBox`、`isectSphere` 和发光面板相交，让 cell 中的盒体、球体、符号牌参与 path tracing；输出最近几何 id 与 cell id。
- 第三阶段拆 emissive panel lighting。把发光面板同时作为视觉符号和光源，单独显示 emissive mask、光源贡献和黑色材质环境中的反射；这类场景依赖发光物高对比。
- 第四阶段展开压缩材质。把 `mat3 material` 拆成 baseColor、emissive、roughness、metallic 四个字段，分别调试金属反射、漫反射、黑色吸光和发光符号。
- 第五阶段实现 single-buffer accumulation。用 Buffer A 存 radiance/sample count，对比单帧 15 samples、16 帧、64 帧和相机/beat 变化后的残留；说明 demo 场景靠时间收敛。
- 第六阶段拆视觉节拍。把 beat、camera、cell 切换、发光符号变化和材质事件列成时间表，形成 demoscene “导演表”，避免只看随机单帧。
- 第七阶段拆 Sound pass。把 kick、hihat、clap、riff、drone、sidechain 和滤波器分层标注，记录它们和视觉 beat 参数的关系；声音不是外部音频，而是 `mainSound` 程序合成。
- 最后把它作为 4k intro capstone：cell traversal、解析 path tracing、emissive panels、progressive accumulation 和程序音乐要分成独立小节学习。

### 学习拆解与前端展示补充

- 增加 4k-intro timeline。显示 beat、camera、cell generation、emissive panel、scene fade、Sound pass 乐器层进入/退出和 sidechain 状态，形成音画导演表。
- 做 cell-traversal debugger。逐 ray 展示当前 quadtree cell、cell size、cellDice 类型、到 cell 边界距离、解析 box/sphere hit 和 traversal step。
- 建 pathtrace-accumulation lab。对比 1 sample、15 samples、16/64 帧反馈累积、关闭上一帧混合、beat 切换后的残影和发光面板噪声。
- 做 material/audio split panels。把 `mat3` 展开成 baseColor/emissive/roughness/metallic；Sound pass 拆 kick、hihat、clap、riff、drone、filter、sidechain 和 final mix。
- 前端展示建议：提供 BufferA/Image/Sound pass split、cell-type heatmap、emissive-symbol light view、path bounce table、sound-layer mixer、CC BY-NC 4.0 badge 和“4k intro 程序音画 capstone 非普通音频可视化/外部音乐”提示。

## 其他信息

### 可复用技巧

- 对稀疏程序建筑群，quadtree/cell traversal 可以比全局 SDF marching 更适合。
- 单 buffer accumulation 是 Shadertoy 中表达 path tracing 的关键工程手段，低采样也能随时间收敛。
- 发光面板既是视觉符号，也是 path tracing 光源；在黑色材质场景里非常高效。
- 材质参数可以紧凑打包，但教学文档里应展开成 baseColor、emissive、roughness、metallic 四个概念。
- 程序音频适合按乐器层拆解：鼓负责节奏，噪声打击负责高频，riff 负责音高运动，drone 负责空间底色。

### 局限

- 路径追踪结果需要时间积累，单帧会有明显噪声；评估画面必须看多帧或累计 buffer。
- `mainSound` 可以从源码分析结构，但完整体验仍需要本地 viewer 正确播放 Sound pass。
- 代码是 4k intro 移植风格，变量压缩、分支密集，复用前应拆成 traversal、geometry、BRDF、audio arrangement 四个模块。
- 它没有模型资源，所有空间复杂度来自程序 cell；如果需要可编辑资产，不应直接套用这套结构。
- 源文件标注 CC BY-NC 4.0，进入商用或公开复用前需要遵守署名和非商业限制。

### 二次复查记录

- 复查日期：2026-07-07
- 入库理由：高优先级；此前状态为 音频受限，需要补 path tracing、多 pass 反馈和 Sound pass 的二次解释。
- 视觉复查：黑色盒体/符号空间、青白发光图形、强路径追踪颗粒和冷色金属反射，符合 4k intro / demoscene 风格。
- Pass / 状态结构：Image passthrough；Buffer A 自反馈 accumulation；Sound pass 程序合成。无外部媒体输入。
- 源码关键点：`isectBox`/`isectSphere` 解析求交，quadtree cell subdivision/traversal，`mat3 material` 打包材质，Fresnel 控制 specular/diffuse 分支，Sound pass 分层生成 kick/hihat/clap/riff/drone。
- 资源判断：没有模型、贴图或音乐文件依赖；声音和画面均为程序生成。
- 后续可扩展笔记：拆成“cell traversal path tracing”“emissive panel lighting”“single-buffer accumulation”“Shadertoy mainSound arrangement”四个教学条目。

### 质量审计记录

审计结论：这是 4k intro 风格的程序路径追踪场景与完整 `mainSound` 编曲案例，源码标注 CC BY-NC 4.0。它应作为 demoscene capstone，重点是 cell traversal、emissive panel lighting、single-buffer accumulation 和程序音频 arrangement。

教学拆解应忽略 Image passthrough，直接读 Buffer A 与 Sound：Buffer A 用 quadtree/cell subdivision 和解析 box/sphere 求交生成黑色数据城市，cell 边界距离与局部几何交点共同推进 traversal；材质用 `mat3` 打包 baseColor/emissive/roughness/metallic，路径用 `colRem` 和 Fresnel 概率选择 specular/diffuse。Sound pass 则按 kick、hihat、clap、riff、drone、sidechain 和滤波器分层构成完整配乐。

质量边界：路径追踪需要时间积累，变量压缩和分支密集；Sound pass 需 viewer 支持才有完整体验。手册中应拆成四个独立教学条目，而不是只当“带声音的 shader”。
