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

## 简介

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

## 视觉理解

截图很暗，画面像穿过黑色几何隧道或星尘通道，右下角有像素字体 `AND'14` 标志。整体是 demoscene intro 的一个暗场片段，不是普通星空图。

## 代码理解与教学拆解

### 当前代码阅读

Image pass 分成 `drawEffect` 和 `drawLogo`。`drawEffect` 使用 plane intersection、时间驱动相机、视场和弯曲变换，在多个平面/几何片上画出高速穿梭的暗色线性结构。`drawLogo` 把 AND'14 bitmap 以像素方式绘制在右下。主函数把二者混合。

Sound pass 是完整 chiptune/acid 风格合成器：有 drum/snare/bass/lead pattern，`saw`、`square`、`noise` 波形，sequencer、包络、IIR filter、compress 和 `mainSound`。描述说这是一次在 Shadertoy 里做 demoscene production 的尝试，音画必须一起理解。

### 教学拆解建议

- 教学书中单列 demoscene intro 音画结构：视觉时间轴、logo、sequencer、合成器。
- 可补 64 秒时间轴节点，解释为什么静帧不足以评价该 shader。
- 前端标签建议补 demoscene-intro、procedural-soundtrack、bitmap-logo、timeline-visuals、cc-by-nc-sa。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 复刻、致敬、完整 demo 与工程案例。辅助关联：音频、鼠标、键盘与交互控制、性能、压缩表达、Code Golf 与 Demoscene 技巧。难度 4，定位：综合案例。

学习说明：

一个 Shadertoy demoscene intro。它用时间驱动的平面相交和暗色几何通道生成视觉，用 bitmap 函数绘制 AND'14 标志，并在 sound pass 中实现鼓、贝斯、lead 和滤波压缩的完整电子音乐。

学习要点：
- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数/bit 操作直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 分层整理。

练习方向：
- 先把 64 秒 intro 分成若干时间节点，分别截取暗色通道、logo 出现、音乐段落变化和收尾，避免只凭单张暗截图判断。intro 类 shader 是时间作品，默认帧可能只是一段很暗的过渡，必须按时间轴读。
- 复现一个 8x8 或 16x16 的位图 logo 编码，用整数/bit 操作在 shader 中解码显示，理解无纹理文本/标志的做法。常量位图能在没有字体贴图的情况下显示 logo、图标或短文字，是 demoscene 里很典型的低资源技巧。
- 只用平面相交、时间相机和雾化颜色做高速暗色通道，观察不依赖完整 SDF 场景也能形成空间运动感。平面、lane、闪烁和镜头 tilt/bend 已经足以做“穿过暗色几何通道”的感觉，不一定需要复杂模型。
- 将 Sound pass 拆成 pattern、waveform、filter、compress 四层，记录每层在 tracker 风格音乐中的职责。pattern 决定节奏和音符，waveform 生成音色，filter 塑造酸性/电子质感，compress 控制响度和冲击。视觉时间节点要和这些音乐段落一起看。
- 做一个原创 demoscene intro 小样：低资源视觉、位图 logo、程序音频和时间轴统一，而不是复用具体 logo 或音乐结构。这个练习的目标是学习 production 组织方法：音画共用时间轴、资源内嵌、短代码表达和完整片段结构。
- 增加 64 秒时间轴 storyboard。按 0-8、8-16、16-32、32-48、48-64 秒截取关键帧，并标出 bass flash、snare horizon、mutes、final flash，让暗场过渡有上下文。
- 做平面/lane 调试视图。显示两组平面法线、当前 layer index、量化 lane、随机闪烁值和雾化强度，解释高速通道不是星空粒子，而是平面段落组合。
- 建 logo bit decoder。把 `AND'14` 常量位图按行列显示二进制格子，再显示最终像素化 logo，作为“无纹理文字/标志”小教程。
- 做 Sound sequencer 面板。drum/snare/bass/lead 四条 pattern、当前 note、waveform、filter、compress gain 和 delay 状态同屏，帮助学习 Shadertoy 内完整音乐生产。
- 前端展示建议：提供 intro scrubber、关键帧截图队列、logo decoder、sound stem mixer、license badge 和“单帧不足评价”提示。

## 其他信息

### 可复用技巧

- intro 类 shader 应把视觉、logo 和声音一起分析，而不是只看静帧。
- 位图 logo 可以用少量整数/bit 操作直接嵌入 shader。
- 平面相交和时间相机足以做高速暗色通道，不一定要完整 SDF 场景。
- 程序化音乐可按 pattern、waveform、filter、compress 分层整理。

### 局限

- 源码标注 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。
- 本地截图偏暗，完整效果需要看时间轴和听声音。
- 分类时应标为 demoscene intro / shader sound / bitmap logo。

### 二次复查记录

starDust 是真正的 Shadertoy demoscene intro，而不是普通星空。它有视觉时间轴、像素 logo、完整 sound pass、pattern sequencer、delay 和 64 秒左右的段落设计。教学时应按 audiovisual shader production 分析，单帧截图只能说明很少一部分。

Image pass 分为 `drawEffect` 和 `drawLogo`。`drawLogo` 用几行常数位图把 `AND'14` 画在右下角，典型 intro 做法是把 logo 数据直接编码进 shader。`drawEffect` 则使用两组平面 `pn=vec3(±1,0,0)` 和 `isectPlane`，在 64 层平面上生成粒子通道；粒子位置通过 `ceil(p/100.)*100.` 量化成 lanes，再用 pseudo random `q/q2` 控制闪烁、颜色和粒子密度。

视觉时间轴由 `mtime = SOUND_OFFSET + time*2./SPEED` 驱动。前 16 秒只画少量 layers，8 秒后开始允许 bass-flash 粒子，15 秒后加入 snare horizon flash，16 秒有 initial flash，32-48 秒用 `mutes` 做左右平面静音/闪动，64 秒结束并 final flash。FOV、tilt、view direction 和两段 bend 变换也都随时间变化，因此截图偏暗并不代表效果单调。

Sound pass 是完整电子音乐结构。`PATLEN` 由 `iSampleRate*SPEED` 定义，`drum_pat/snare_pat/bass_pat/lead_pat` 和对应 seq 函数负责 pattern，`note2Freq` 把音符编号转频率，`saw/square/noise` 提供波形，`Resonator` 是 AND intro 里常用的 IIR filter，`synthWave` 混合 lead、bass、hihat、snare、drum、crash。`DO_DELAY` 会用不同 mixer 权重再次调用 `synthWave(i-DELAY,m)` 做 echo/delay。源码 CC BY-NC-SA 3.0，且音画要一起索引。

### 质量审计记录

审计结论：这篇应归入 audiovisual demoscene intro / procedural soundtrack / bitmap logo timeline。它不是普通星空；暗色静帧只捕捉到 intro 时间轴中的一小段。

教学手册中建议按 production 分层：Image 的 `drawLogo` 用常数位图绘制 `AND'14`，`drawEffect` 在两组平面上用量化 lanes、随机闪烁、FOV/tilt/bend 和 `mtime` 节点做 64 秒视觉段落；Sound 的 `drum_pat/snare_pat/bass_pat/lead_pat`、`SequencerState`、`Resonator`、`synthWave` 和 `DO_DELAY` 组成完整 chiptune/acid 结构。视觉闪光和粒子人口也跟 `mtime` 节点绑定，必须音画一起索引。

质量边界：Image 与 Sound 都明确 Creative Commons Attribution-NonCommercial-ShareAlike 3.0。前端预览应提供时间轴/声音入口，否则用户容易把它误判为“很暗的星尘图”。
