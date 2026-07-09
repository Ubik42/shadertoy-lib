# starDust

```yaml
id: 4sSSWz
name: starDust
author: and
source_url: https://www.shadertoy.com/view/4sSSWz
local_folder: assets/love-top-1000/000221-4sSSWz-starDust
render_sample: artifacts/render-samples/4sSSWz-starDust.png
deep_status: reviewed_visual_and_code
```

## 视觉判断

截图很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 `AND'14` 标志。整体是 demoscene intro 的一个暗场片段，不是普通星空图。

## 代码理解

Image pass 分成 `drawEffect` 和 `drawLogo`。`drawEffect` 使用 plane intersection、时间驱动相机、视场和弯曲变换，在多个平面/几何片上画出高速穿梭的暗色线性结构。`drawLogo` 把 AND'14 bitmap 以像素方式绘制在右下。主函数把二者混合。

Sound pass 是完整 chiptune/acid 风格合成器：有 drum/snare/bass/lead pattern，`saw`、`square`、`noise` 波形，sequencer、包络、IIR filter、compress 和 `mainSound`。描述说这是一次在 Shadertoy 里做 demoscene production 的尝试，音画必须一起理解。

## 重写简介

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

## 可复用技巧

- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数/bit 操作直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 分层整理。

## 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。

## 二次复查记录

starDust 是真正的 Shadertoy demoscene intro，而不是普通星空。它有视觉时间轴、像素 logo、完整 sound pass、pattern sequencer、delay 和 64 秒左右的段落设计。教学时应按 audiovisual shader production 分析，单帧截图只能说明很少一部分。

Image pass 分为 `drawEffect` 和 `drawLogo`。`drawLogo` 用几行常数位图把 `AND'14` 画在右下角，典型 intro 做法是把 logo 数据直接编码进 shader。`drawEffect` 则使用两组平面 `pn=vec3(±1,0,0)` 和 `isectPlane`，在 64 层平面上生成粒子通道；粒子位置通过 `ceil(p/100.)*100.` 量化成 lanes，再用 pseudo random `q/q2` 控制闪烁、颜色和粒子密度。

视觉时间轴由 `mtime = SOUND_OFFSET + time*2./SPEED` 驱动。前 16 秒只画少量 layers，8 秒后开始允许 bass-flash 粒子，15 秒后加入 snare horizon flash，16 秒有 initial flash，32-48 秒用 `mutes` 做左右平面静音/闪动，64 秒结束并 final flash。FOV、tilt、view direction 和两段 bend 变换也都随时间变化，因此截图偏暗并不代表效果单调。

Sound pass 是完整电子音乐结构。`PATLEN` 由 `iSampleRate*SPEED` 定义，`drum_pat/snare_pat/bass_pat/lead_pat` 和对应 seq 函数负责 pattern，`note2Freq` 把音符编号转频率，`saw/square/noise` 提供波形，`Resonator` 是 AND intro 里常用的 IIR filter，`synthWave` 混合 lead、bass、hihat、snare、drum、crash。`DO_DELAY` 会用不同 mixer 权重再次调用 `synthWave(i-DELAY,m)` 做 echo/delay。源码 CC BY-NC-SA 3.0，且音画要一起索引。

## 后续复查重点

- 教学书中单列 demoscene intro 音画结构：视觉时间轴、logo、sequencer、合成器。
- 可补 64 秒时间轴节点，解释为什么静帧不足以评价该 shader。
- 前端标签建议补 demoscene-intro、procedural-soundtrack、bitmap-logo、timeline-visuals、cc-by-nc-sa。

## 质量审计记录

审计结论：这篇应归入 audiovisual demoscene intro / procedural soundtrack / bitmap logo timeline。它不是普通星空；暗色静帧只捕捉到 intro 时间轴中的一小段。

教学手册中建议按 production 分层：Image 的 `drawLogo` 用常数位图绘制 `AND'14`，`drawEffect` 在两组平面上用量化 lanes、随机闪烁、FOV/tilt/bend 和 `mtime` 节点做 64 秒视觉段落；Sound 的 `drum_pat/snare_pat/bass_pat/lead_pat`、`SequencerState`、`Resonator`、`synthWave` 和 `DO_DELAY` 组成完整 chiptune/acid 结构。视觉闪光和粒子人口也跟 `mtime` 节点绑定，必须音画一起索引。

质量边界：Image 与 Sound 都明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端预览应提供时间轴/声音入口，否则用户容易把它误判为“很暗的星尘图”。
