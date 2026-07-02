# GLSL Auto Tetris

```yaml
id: 3dlSzs
name: GLSL Auto Tetris
author: morimea
source_url: https://www.shadertoy.com/view/3dlSzs
local_folder: assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris
thumbnail: assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris/thumbnail.jpg
render_sample:
deep_status: structured_draft_from_generated_card
draft_source: curation/generated/shaders/3dlSzs-GLSL_Auto_Tetris.md
```

## 视觉判断

初步视觉判断：GLSL Auto Tetris 主要归入 ui-text-game: 文字 / UI / 游戏。

原始标签包括：2d, game, tetris, ai。

原始描述线索：[b]AI/BOTS DISABLED[/b] to enable edit Common no_AI. boards playable [b]Control:[/b] player arrows [b]left/right/top/down[/b] click [b]red square[/b] for reset click on visible board to display it scroll up/down(white scroll on sides or click on table)

这份记录已结合本地 metadata、pass 结构和机器整理卡生成，可先进入检索链路；后续还需要逐帧截图复查。

## 代码理解

代码结构初判为 self-feedback buffer + image，复杂度为 high。

主要技术归类为：sdf-distance-field: SDF / distance field；temporal-feedback: temporal feedback / accumulation；postprocess: postprocess / screen filter；texture-sampling: texture / media sampling。

- GLSL 行数：1527
- GLSL 字节数：41453
- 主要函数名：`AI_pos_gen`, `PrintInt`, `after_ac`, `apply_move`, `bits2Int`, `block`, `block_byid`, `block_z`, `board_box`, `board_box_vz`, `check_block_at`, `data_action`, `debug_draw`, `decodeval16`, `delete_block_at`, `delete_line_at`, `draw_block_at`, `encodeval16`, `gai`, `gaio`, `get_map_global`, `global_st`, `index_idx`, `init_global_st`, `init_globals`, `init_tablepx`, `isend`, `key_control`, `key_press`, `key_state`, `lgs`, `lgs2`, `lines`, `lll`, `load_mapbits`, `loadat`, `loadlogic`, `loadval`, `loadval2`, `ltoe_action`, `mainImage`, `main_c`, `map_id`, `maptmp`, `maptmpAA`, `player_AI_logic`, `postmove`, `precision`

- bufferReads: 7
- textureSamples: 1
- loops: 27
- noiseMentions: 0
- raymarchMentions: 0
- sdfMentions: 9
- lightingMentions: 0
- derivativeMentions: 0

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dfGRr |
| Buffer A | buffer | `buffer_a.glsl` | 0:buffer /media/previz/buffer00.png<br>1:buffer /media/previz/buffer01.png | 0:4dXGR8 |
| Buffer B | buffer | `buffer_b.glsl` | 3:keyboard /presets/tex00.jpg<br>1:buffer /media/previz/buffer01.png | 0:XsXGR8 |
| Common | common | `common.glsl` | - | - |

## 重写简介

GLSL Auto Tetris 是一个文字、UI 或交互游戏类 shader。代码结构属于 self-feedback buffer + image，主要技术线索包括 SDF / distance field、temporal feedback / accumulation、postprocess / screen filter、texture / media sampling。它还会采样 keyboard 等外部输入资源。在知识库中适合作为“视觉效果 + 实现机制”条目来整理，而不是只保留原始标签。

## 可复用技巧

- 用距离场或 raymarching 把几何体直接写在片元着色器里。
- 用上一帧 buffer 做时间积累、反馈或稳定采样。
- 把最终调色、暗角、bloom、gamma 等放在末端 pass。
- 把外部纹理/音频/视频等输入当作可替换资源层。

## 局限

- 这条记录当前是结构化草稿，还没有完成截图细节、动态行为和源码关键路径的人工复核。
- 如果后续用于 shader 生成参考，应优先读取本地 GLSL 源码并重新确认核心函数。
- thumbnail: assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris/thumbnail.jpg
- large shader; manual follow-up recommended

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/3dlSzs-GLSL_Auto_Tetris.md`
- Local folder: `assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris`
- Thumbnail: `assets/love-top-1000/000149-3dlSzs-GLSL_Auto_Tetris/thumbnail.jpg`
