# [SIG15] Mario World 1-1

```yaml
id: XtlSD7
name: "[SIG15] Mario World 1-1"
author: knarkowicz
source_url: https://www.shadertoy.com/view/XtlSD7
local_folder: assets/love-top-1000/000536-XtlSD7-_SIG15_Mario_World_1-1
render_sample: artifacts/render-samples/XtlSD7-_SIG15_Mario_World_1-1.png
deep_status: reviewed_visual_and_code_sound_sprite_crt_mario_remake_quality
```

## 简介

一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。

## 视觉理解

本地截图可信。画面是 NES 风格 Super Mario Bros. World 1-1，带 CRT 曲面、暗角和扫描线。它不是贴图视频，而是在 shader 里用代码重画关卡、角色和声音。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 超过 1400 行，Sound pass 431 行。视觉部分用 `SPRITE_DEC` 宏从压缩数字中解码 sprite 像素，分别实现砖块、山、管道、云、蘑菇、敌人、Mario、城堡等。`DrawGame` 根据 time 计算世界滚动、Mario 跳跃/落地/旗杆等剧情位置，再按世界坐标绘制关卡元素。最后 `CRTCurveUV`、`DrawVignette`、`DrawScanline` 添加老电视显示效果。

声音部分用方波、正弦、锯齿和噪声合成 NES APU 风格音色；`OverworldMelody/Harmony/Bass/Drums` 编排主旋律、和声、低音、鼓点，`GameSounds` 加金币、跳跃等音效。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：Shader 内应用、小游戏、GUI 与文字系统、音频、鼠标、键盘与交互控制、Bloom、景深、运动模糊、色调映射与风格化后期。难度 5，定位：综合案例。

学习说明：

一个完整的单 shader NES Mario 1-1 复刻。它用压缩 sprite 解码、时间驱动的关卡脚本、CRT 后期和 Sound pass 合成，重建关卡画面、角色动作、主题音乐和游戏音效。适合学习 shader 内 sprite 系统、复古 CRT 后期、程序化乐谱和时间轴式场景复刻。

学习要点：
- 这条是 shader 内复古媒体管线案例，包含 sprite 解码、关卡时间轴、Sound pass 和 CRT 后期。
- `SPRITE_DEC/SPRITE_DEC2` 从压缩数字常量解码像素调色板索引，避免外部 sprite 贴图。
- `DrawGame()` 用 world coordinate、tile coordinate 和时间脚本推进关卡、Mario、敌人、蘑菇、旗杆和城堡。
- Sound pass 用方波/锯齿/噪声等合成旋律、和声、低音、鼓点和金币/跳跃等音效。
- CRT 曲面、扫描线、暗角和 grille 将代码生成的像素统一成 NES 电视显示风格。

练习方向：
- 实现一个 8x8 压缩 sprite 数字编码，并写宏按像素解码调色板索引，先复刻一个方块、一个角色头和一个敌人小 sprite。这个练习的目标是理解 shader 内如何不用外部贴图存储像素图，而不是复用具体商业素材。
- 用 world coordinate 和 tile coordinate 画一小段滚动关卡，而不是逐屏手动画面，确认背景、砖块、管道和角色都能按世界坐标对齐。世界坐标负责关卡推进，tile 坐标负责复古格子化；二者分清后才能组织长关卡。
- 写一个简单时间轴脚本，让角色完成走路、跳跃、停顿三个关键动作，再加入旗杆/金币这类事件触发点，理解它不是完整游戏状态机。这个 shader 复刻的是一段表演流程，关键事件由时间轴驱动，而不是玩家实时规则系统。
- 做一个最小 chiptune Sound pass：主旋律、低音、噪声鼓点各一层，再用时间轴事件触发跳跃或金币音效。音频和画面共用时间轴，才能形成复古媒体管线，而不是单独的背景音乐。
- 给最终画面添加 CRT 曲面、扫描线、暗角和 grille，并写清商业游戏复刻的学习边界：可学习媒体管线结构，不把素材/旋律当通用资产。学习价值在 sprite 解码、关卡脚本、Sound pass 和 CRT 后期的组织方式。
- 增加原创替换练习。用同样管线做一个 8x8 原创角色、原创 tile 和 4 小节原创旋律，保留 sprite 解码、时间轴和 CRT 方法，但避开商业素材和音乐。
- 做媒体管线流程图。`compressed sprite -> tile/world draw -> scripted events -> sound timeline -> CRT post` 每一层都单独截图或录音，便于把它放进“shader 内完整复古媒体流程”章节。

## 其他信息

### 可复用技巧

- 小 sprite 可压缩进数字常量，用宏按像素解码。
- 关卡复刻可以用 world coordinate 加时间脚本，不必保存游戏状态。
- CRT 曲面、扫描线和暗角能快速统一复古显示风格。
- Sound pass 可以独立复刻 chiptune 多声部结构。

### 局限

- 这是具体商业游戏场景复刻，分类时应标为“复刻/致敬/教学”。
- 逻辑是时间轴动画，不是完整可玩游戏引擎。
- 代码体量大，单独复用需要拆出 sprite、timeline、sound 三部分。

### 二次复查记录

这篇不应只被看作“像素画复刻”，它实际包含了一个完整的 shader 内复古媒体管线。视觉端先把屏幕坐标量化成 NES 风格像素网格，再用 worldX/worldY、tileX/tileY 和固定时间脚本重建关卡。背景云、灌木和山不是逐个手摆，而是按 768 像素周期重复；砖块、管道、敌人、蘑菇、旗杆和城堡则由世界坐标条件触发。这说明复刻 2D 关卡时，最重要的是建立“关卡坐标系”，而不是逐帧画屏幕。

sprite 系统是第二个重点。大量 `Sprite*` 函数用压缩数字常量和 `SPRITE_DEC`/`SPRITE_DEC2` 解码每个像素的调色板索引，避免外部贴图依赖。Mario 的跳跃、落地、吃蘑菇变大、旗杆动作并不是物理模拟，而是由多个关键时间点、正弦弧线和暂停段拼出的 timeline。它不是可玩游戏，但它非常适合教学“如何用时间轴脚本复刻一段游戏流程”。

Sound pass 同样值得进入手册。方波、正弦、锯齿、噪声被封装成主旋律、和声、低音、鼓点和游戏音效；`OverworldMelody` 等函数用 note pattern 宏排乐句，`GameSounds` 再按跳跃、顶砖、金币、踩敌、下旗杆等时间点叠加音效。最后的 CRT 曲面、暗角、扫描线和 grille 把代码画出的像素统一成电视显示。教学拆解时应按“像素网格 -> sprite 解码 -> 关卡时间轴 -> chiptune sound -> CRT 后期”五层读。

### 质量审计记录

本轮复核把它稳定归入“复刻型媒体管线 / sprite + Sound + CRT”。样张是 NES Mario 1-1 的 CRT 电视显示效果；源码同时包含 1400 行级别的 Image pass 和 Sound pass，不能只按像素画或游戏截图分类。

学习价值在五层结构：第一层是屏幕量化到 NES 像素网格；第二层是 `SPRITE_DEC/SPRITE_DEC2` 从压缩数字常量解码 sprite；第三层是 `DrawGame()` 以世界坐标和时间轴脚本推进关卡、Mario、敌人、旗杆和城堡；第四层是 `OverworldMelody/Harmony/Bass/Drums` 与 `GameSounds()` 合成 chiptune 音乐和音效；第五层是 `CRTCurveUV()`、`DrawVignette()`、`DrawScanline()` 统一成复古显示。

授权边界上，这是明确的商业游戏场景和音乐复刻/致敬案例，本地源码未见通用开源许可文本。知识库中应把它作为“如何在 shader 内组织完整复古媒体流程”的教学案例，而不是可直接复用的游戏素材。
