# Miracle Snowflakes

```yaml
id: Xsd3zf
name: Miracle Snowflakes
author: foxes
source_url: https://www.shadertoy.com/view/Xsd3zf
local_folder: assets/love-top-1000/000222-Xsd3zf-Miracle_Snowflakes
render_sample: artifacts/render-samples/Xsd3zf-Miracle_Snowflakes.png
deep_status: reviewed_visual_and_code
```

## 简介

一个带静音 sound 草稿遗留的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中；sound pass 保留了歌曲改编和合成器结构，但当前版本实际未输出音乐。

## 视觉理解

截图是蓝色夜空里的大量雪花和发光雪点。雪花有不同尺寸、透明度和旋转角度，有的像真实冰晶六角结构，有的像模糊的远处亮点。整体是节日/冬夜氛围。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 用噪声和 raymarch/raycast 混合生成多层雪花。`map(vec2 rad)` 负责生成单个雪花的二维径向/六角纹理，`distObj` 根据位置、射线和随机 seed 找到雪花距离/交点，`filterFlake` 对当前雪花做法线、光照和透明叠加。主函数在多个空间层中旋转、平移、缩放雪花，让近大远小的冰晶填满画面。

Sound pass 非常长，注释开头写了 `Katy Perry - Firework`，后面保留音符常量、FM/operator 合成器、filter、pattern 和多个 instrument 函数。不过当前归档源码里 `mainSound` 的主要 pattern 调用都被注释，最后返回初始化的 `r=vec2(0)`，所以它更像“保留了歌曲改编草稿的静音 sound pass”，不能当作当前可播放音乐。

### 教学拆解建议

- 教学书中把视觉放进“雪花/冰晶程序图案”，把 sound pass 放进“禁用/版权引用音乐草稿”警示。
- 可补六角对称折叠如何生成雪花枝晶的示意。
- 前端标签建议补 procedural-snowflakes、hexagonal-ice-crystal、disabled-sound-pass、referenced-song-risk。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 风格化插画、海报、笔触与非真实感渲染。辅助关联：2D 形状函数、mask 与抗锯齿、音频、鼠标、键盘与交互控制、火焰、极光、闪电、等离子与能量线。难度 4，定位：核心样本。

学习说明：

一个带静音 sound 草稿遗留的雪花场景 shader。它用径向噪声和多层 raycast 生成大量六角冰晶雪花，按深度和旋转叠加在蓝色夜空中；sound pass 保留了歌曲改编和合成器结构，但当前版本实际未输出音乐。

学习要点：
- 视觉核心是程序雪花场，Sound pass 当前有效输出为静音，不能按完整音画作品学习。
- 单个雪花由薄片 raycast、径向坐标、六角扇区折叠、噪声纹理和透明阈值共同决定。
- `filterFlake` 用主 ray 与两个微偏 ray 的命中点估算法线，再做蓝色冰晶和白色高光混合。
- 多层随机 seed、旋转、深度、半径、zoom 和 alpha 能把少量雪花函数扩展成近大远小的冬夜空间。
- Sound pass 保留乐器/pattern/歌曲改编草稿，但因引用 `Katy Perry - Firework` 且当前静音，应作为版权与音频状态案例记录。

练习方向：
- 先实现一个六角对称折叠的 2D 雪花 mask，把扇区折叠、径向枝晶、中心孔洞和边缘阈值分别输出成调试图；目标是看清雪花形状来自坐标折叠和距离函数，而不是来自贴图。
- 加入噪声驱动的冰晶纹理、透明阈值和局部厚薄变化，输出雪花内部结构调试图；再把 `distObj` 或等价薄片 raycast 简化成单层薄片相交，理解它如何在 2D 花形基础上提供一点深度和遮挡感。
- 用主 ray 加 x/y 微偏 ray 调用 `filterFlake` 或等价估计来构造法线，对比没有法线、只有 alpha、高光法线完整开启三种状态下的冰晶立体感；这个练习能说明很多“雪花像玻璃”的感觉来自伪法线和高光，而不是复杂几何厚度。
- 叠加 8 层不同 seed、旋转、大小、透明度和深度权重的近景雪花，再补远处 sparkle 层；逐项打开 alpha 排序、深度衰减、旋转速度和闪点，观察多层薄片如何形成景深与飘雪空间，而不是只把同一朵雪花复制平铺。
- 检查 Sound pass：文档里提到的音乐引用与实际有效返回路径要分开说明，存在 Sound pass 并不等于当前工程预览一定有声音；若输出被禁用或没有可播放音频数据，就把它标成“当前实际静音”。同时记录授权与复用边界，尤其是音频引用和视觉 shader 的权利可能不是同一件事。
- 做雪花层级图集：单朵 mask、薄片相交、伪法线高光、8 层近景、远处 sparkle、最终蓝色调色各保存一张。这样读者能从“一个六角函数”一路追到完整冬夜画面。
- 做运动稳定性测试：放慢时间、提高旋转速度、改变层深和 alpha，观察雪花是否出现穿插、过亮叠加或闪烁。多层透明薄片的美感依赖节奏，不能只看静态截图。
- 在前端索引中把音频状态拆成字段：有 Sound pass、当前有效输出静音、包含歌曲引用语境、视觉主体可独立学习。这个条目是解释“音频能力”和“shader 本身是否输出声音”差异的好案例。

## 其他信息

### 可复用技巧

- 单个雪花可由径向坐标、噪声和六角对称组合生成。
- 多层随机 seed、旋转和深度排序能把少量雪花函数扩展成丰富雪景。
- 透明叠加时保留远近 blur/亮度差异，能增强空间感。
- sound pass 的乐器/pattern 结构可以作为程序化音乐架构样例。

### 局限

- 源码中未看到明确许可声明。
- Sound pass 明确引用 `Katy Perry - Firework`，即使当前近似静音，也存在歌曲/旋律版权语境，不能当作无约束音乐素材。
- 后续分类应分开标记 procedural snowflakes 与 disabled/referenced-song shader sound。

### 二次复查记录

Miracle Snowflakes 是“多层程序雪花 + 静音音乐草稿遗留”的特殊条目。视觉部分很完整，sound pass 也很长，但实际运行语义要纠偏：`mainSound` 里大量 Pattern 调用被整段注释，最后直接 `return r`，而 `r` 在当前有效路径中保持 `vec2(0)`。教学书应把它作为 procedural snowflake visual 和 sound-pass rights caveat，而不是完整音画作品。

视觉核心是单个雪花的近似体积 raycast。`distObj(pos, ray, r, seed)` 先计算射线与薄片厚度 `depth`、圆形半径 `r` 的相交可能，再在局部 `r1.xy` 上做六角对称折叠：`c3=abs(r1.xy/l)`，如果 `c3.x>.5` 就旋转到六边形扇区。`map(c3*l+seed)` 用不同分辨率下的 2D 噪声生成冰晶纹理，`powr` 控制径向细节非线性，最终判断当前点是否落在雪花薄片内。

`filterFlake` 会对同一雪花使用主 ray、x/y 微偏 ray 各调用一次 `distObj`，用三个命中点叉积估算法线，然后按 `dot(n, light)` 和 `dot(n, ray)` 混合蓝色冰晶、白色高光和已有颜色。主函数循环 `layersblob=20` 层，其中前 `layers=8` 层会尝试真实雪花，后续还会用随机亮点补远处 snow sparkles。每层的 seed、旋转、位置、半径、zoom 和 alpha 都随深度变化，形成近大远小的雪景。

sound pass 保留了大量有价值但当前未启用的结构：音名常量、多个 FM operator 状态、滤波器、`Instr1` 到 `Instr6`、bass、pattern 宏、solo 段落等，并明确写了 `Katy Perry - Firework`。这说明它有歌曲改编意图，版权风险需要记录；但当前代码实际静音，所以前端“没有声音”不应算音频运行失败，而是该 shader 当前源码的有效输出。

### 质量审计记录

审计结论：这篇应归入 procedural snowflake field / hexagonal crystal raycast / disabled referenced-song sound pass。视觉是完整的冬夜雪花场，音频不是当前有效输出。

教学手册中建议把视觉和声音分开讲：视觉上，`distObj` 在薄片厚度和圆半径内做局部相交，再把局部坐标折进六角扇区，`map(c3*l+seed)` 用噪声决定冰晶枝节；`filterFlake` 用主 ray 与两个偏移 ray 的命中点估算法线；主循环 `layersblob=20`、前 `layers=8` 层负责近景雪花，其余层补远处亮点。声音上，`mainSound` 虽保留大量 `Instr`、`Pattern` 和歌曲改编结构，但有效调用被注释，最后返回初始 `vec2(0)`。

质量边界：源码未见明确许可证，Sound pass 明确写有 `Katy Perry - Firework`。前端资源栏可显示 sound pass 存在，但应标注为 disabled/silent source，而不是音频渲染失败。
