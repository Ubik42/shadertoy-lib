# Music - Always With Me

```yaml
id: t3cfWf
name: Music - Always With Me
author: iq
source_url: https://www.shadertoy.com/view/t3cfWf
local_folder: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me
thumbnail: assets/love-top-1000/000137-t3cfWf-Music_-_Always_With_Me/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sound_fanart_rights_sensitive
```

## 简介

Music - Always With Me 的价值在两个方向：视觉上展示“如何把 SVG/Bezier 图像打包成 GLSL 常量数组并用 SDF 抗锯齿重绘”；音频上展示“如何不用外部音频，仅用乐谱数组和物理近似钢琴模型生成完整音乐”。它是 audiovis shader，但不是可自由复用的素材库条目。

## 视觉理解

Music - Always With Me 是一个手工矢量化动画静帧 + 程序钢琴音乐 shader。缩略图是《千与千寻》风格的近景人物画面：两张脸、眼泪、扁平色块和清晰线稿。它不是 3D 程序几何，而是把一张图手工转换成 Bezier path 后在 fragment shader 中重绘。

原始标签包括：2d, sound, music, vectors, piano, movie, svg, ghibili。

原始描述线索：One of my favorite songs and films.

代码注释说明画面来自手工 InkScape 矢量化，音乐是 “Always With Me” from “Spirited Away”，MIDI performance by Youmi Kimura 并经过作者修改。因此知识库中应把它作为“shader 内矢量图渲染 + 程序钢琴合成”的机制样本，版权层面只做学习记录。

## 代码理解与教学拆解

### 整体流程伪代码

```text
函数 f解码并合成乐谱(时间秒):
    累计tick = 0
    [1] 对1573条编码事件从头扫描:
        解码 delta12位、sustain12位、MIDI音符7位
        累计tick += delta
        按 940 tick/秒计算按键时间并加入确定性微抖动
        如果 按键时间 > 时间秒: 停止扫描
        力度 = f由事件编号生成轻微变化()
        混音 += f钢琴音符(MIDI音符, 时间秒-按键时间, sustain/940, 力度)
    返回 混音

函数 f钢琴音符(MIDI音符, 触发后时间, 持续时间, 力度):
    如果 触发后时间 > 5秒: 返回 静音
    [2] 由stretch tuning和弦刚度非谐性计算基频与系数B
    对谐波编号1到24:
        谐波频率 = 编号 * 基频 * sqrt(1 + B * 编号平方)
        如果 谐波频率 > 22050Hz: 停止谐波循环
        计算敲弦位置、频率相关阻尼、释键阻尼和短时FM
        累加两根弦；高于MIDI 53时再累加第三根失谐弦
    [3] 加入低音纵向振动和hammer kick，应用0.2毫秒起音
    返回 双声道音符

函数 f声音输出(采样编号, 时间秒):
    [4] 返回 0.3 * f解码并合成乐谱(时间秒)

函数 f路径覆盖(像素点, 一条路径):
    [5] 如果 像素点不在路径bbox扩张范围内: 返回 未命中
    对路径内每条三次Bezier:
        取10个曲线采样点形成9条线段
        更新像素到线段的最短距离与内外符号
    返回 基于距离和内外符号的抗锯齿覆盖率

函数 f图像输出(片元坐标, 时间秒):
    把片元变换到随40秒周期轻微缩放的矢量画布坐标
    绘制背景与4颗星
    [6] 顺序扫描116条路径，解码颜色、Bezier数量、bbox和控制点
    对bbox命中的路径调用f路径覆盖并按覆盖率混色
    应用上下letterbox并输出颜色/255
```

### 逻辑梳理

1. `shader.json` 只有无输入通道的 Image 与 Sound pass；图像和声音都由内嵌整数数组生成，没有外部 music、mic、musicstream、音频纹理或资源采样。
2. Sound 的 `mainSound(int samp,float time)` 忽略 `samp`，以绝对秒为采样坐标；`play` 每个采样都从乐谱开头累加 delta tick，遇到第一条未来事件才停止。
3. 每条已发生事件调用 `piano`；超过5秒的旧音符立即返回零，未超过5秒的音符最多计算24个非谐性谐波、两或三根失谐弦、释键阻尼和hammer瞬态。
4. 所有音符直接累加为 `vec2` 后乘0.3输出；没有 pattern/section 函数、固定 BPM、总线压缩或 limiter，段落结构完全编码在1573条演奏事件的 delta/sustain/note 中。
5. Image 将2999个整数解码成116条 path、共845条 cubic Bezier；每条 path 携带颜色、Bezier 数量、中心/半尺寸 bbox 和控制点。
6. 每像素先做 path bbox 剔除，只对命中的 path 把每条 Bezier 采成10点/9线段，同时求最近距离和内外符号，再用距离做边缘抗锯齿。
7. 路径按数组顺序覆盖背景，最后加轻微缩放、星点和 letterbox；Image 与 Sound 没有共享节拍或互相采样，只是并列输出同一视听作品。

### 关键算法

**1. 乐谱扫描以事件流决定停止，而不是固定拍号。** 每个32位整数用高12位保存 delta、中12位保存 sustain、低7位保存 MIDI note；`b` 累加 delta，以 `tps=940` 转秒，并给按键时刻加约6 ms的确定性扰动。循环最多检查1573项，`bt>t` 时停止；在歌曲后段可能扫描几乎整个数组。代码仍会对所有历史事件调用 `piano`，只是其中早于当前时间5秒以上者在函数入口快速返回，因此没有只维护“活跃音符列表”的状态优化。

**2. 钢琴音高不是简单等律正弦。** 基频先以 `0.00035*(k-66)^3` cents 做 stretch tuning，再由 `B=0.0002+exp(-0.07k-6.5)+exp(0.09k-15)` 令第 `n` 个谐波变成 `n*f*sqrt(1+B*n²)`。谐波循环上限24，并在频率超过 `44100/2=22050 Hz` 时提前停止；低音通常计算更多谐波，高音更早截断。每个谐波最多调用三次 `fm`，单音上限72次FM振荡。

**3. 音符包络、左右声道与释放都在 `piano` 内形成。** 敲弦位置让接近每第7个谐波衰减，高次谐波按力度相关幂次降低；`exp(-(ka+kb*fn²)*...)` 同时施加自然阻尼和 `max(t-s,0)` 后更强的释键阻尼。两根弦按 `(0.8,0.2)`、`(0.2,0.8)` 分到左右，高于MIDI 53再加居中的第三根失谐弦；低音纵向振动和左右不同的hammer sin/cos补瞬态，`min(t/0.0002,1)` 避免零时刻突跳。

**4. `mainSound` 没有 BPM、pattern 或总线限幅。** `samp` 未参与随机或相位，`time` 是唯一采样坐标；`play` 的事件时间就是完整乐曲结构。输出仅做 `0.3` 增益，不做 soft clip、压缩或峰值归一化，所以复音峰值需要实际播放/导出检查。它也不生成供视觉读取的FFT/waveform，静音只影响声音，不改变 Image。

**5. Bezier 距离是固定折线近似。** `bezier` 先按控制点y范围做一次局部剔除，再令 `num=10`，从 `i=1..9` 生成9条线段；`line` 用投影钳制求点到线段距离，并乘符号更新内外判定。若一个像素理论上命中全部845条曲线的 bbox，上限是7605次线段求距，但 path bbox 和曲线y范围会大幅减少实际调用；固定细分的边界是高曲率处误差不会自适应缩小。

**6. 路径数据协议决定绘制顺序和填色。** 每条 path 的首整数高8位是 Bezier 数，低24位是RGB；随后两个节点编码 bbox，后续节点每个用低12位x和接着11位y。外层固定扫描116条 path，bbox 命中才解码曲线并以 `sd.x<0 ? 1 : smoothstep(bo,0,sd.y)` 覆盖旧颜色。`ZERO=min(iFrame,0)` 对正常非负帧恒为0，只是阻止编译器完全展开循环；`col.x>1000` 的 break 同样是防展开保护，正常颜色范围下不会成为真实停止条件。

### 难点效果怎样形成

声音的“钢琴感”由四层近似叠成：stretch tuning 调整键间关系，刚弦非谐性拉开高次泛音，敲弦位置与频率阻尼塑造频谱包络，两/三根轻微失谐弦和hammer瞬态产生宽度与起音。它没有外部音频，也没有逐段 pattern API；演奏力度、和声、节奏和段落都藏在事件表。画面则靠 path 顺序建立扁平色块，bbox 降低完整插画的求距成本，距离场覆盖率只处理边缘，轻微40秒缩放让静态矢量图保持呼吸感。

删除第三根弦分支后，高于MIDI 53的音符会变薄、居中能量减少，但乐谱与基频不变；把非谐性系数 `B` 替换为0会让泛音回到整数倍，更像规则振荡器。视觉中关闭 bbox 判断不会改变正确图像，却会让每像素遍历更多Bezier；把10个采样点替换为4个会显著降成本，但高曲率轮廓出现折线误差。具体图像和旋律属于 rights-sensitive 内容，机制练习应替换为原创 path 与原创短谱。

## 其他信息

### 可复用技巧

- 静态矢量插画可以编码成 path 数组，shader 端用 Bezier 距离和 winding number 实时填色。
- 每条 path 先做 bounding box 剔除，可以避免对所有 Bezier 都计算距离。
- SDF 距离 + winding fill 适合在 fragment shader 中做干净的线稿/扁平色块抗锯齿。
- 乐谱可用 delta/sustain/note 的紧凑整数格式存储，在 Sound pass 中按时间流式解码。
- 程序钢琴可从谐波、非谐性、阻尼、弦组 detune 和 hammer transient 近似，而不是只用单个 sine。

### 局限

- 画面和音乐都来自明确的电影/歌曲 fan-art 语境；知识库中只作为本地学习材料和机制分析，不作为可复用素材或训练语料。
- Image pass 的 path data 是针对这张图手工生成的，换图需要重新矢量化和编码。
- Sound pass 虽然纯程序生成，但乐谱来源和旋律本身需要单独考虑版权。
- 作者注释也说明钢琴模拟听感仍偏木琴，缺少桥/琴体共振；音色学习价值高，但不是高保真物理钢琴。
- no external media dependency detected

### 二次复查记录

### 学习定位

这个条目应作为“矢量图编码渲染”和“程序音乐合成”的双主题样本，同时标记为 rights-sensitive。它的技术价值很高，但教学材料中应只讲机制，不把具体图像和旋律当作可复用素材。

### 源码确认

Image pass 注释说明画面来自手工 InkScape 矢量化，数据为 845 个 cubic Bezier、116 条 path、2999 个 int。`bezier` 把三次曲线细分成 10 段，`line` 同时更新距离和 winding number，`mainImage` 先用 path bounding box 剔除，再用 SDF 距离和 winding 填充路径。Sound pass 中 `kMusic[1573]` 存乐谱，`play` 解码 delta time、sustain 和 MIDI note，`piano` 用多谐波、非谐性、detune、hammer transient 合成钢琴近似音色。

### 和相邻案例的区别

它和普通 SDF 字体/图标不同，路径数据规模大且来自完整插画；它和音频可视化 shader 也不同，声音不是从外部音频纹理读取，而是在 Sound pass 中直接生成。它是 audio-visual shader 中少见的“图像和音乐都内嵌编码”的复杂案例。

### 学习建议

教学手册应拆成两节：先用一个小三次 Bezier path 讲 winding fill 和 SDF AA，再用三四个音符讲 `kMusic` 编码和 `piano` 合成。完整条目适合作为最终案例，不适合作为入门直接阅读。

### 质量审计记录

审计结论：这是 shader 内编码矢量插画和程序钢琴合成的高价值机制案例，但图像与旋律都有明确 fan-art/电影歌曲语境，应标记 rights-sensitive。它应放在 systems.audio-interaction / encoded audiovisual artwork，同时与 2D Bezier path rendering 交叉引用。

教学拆解应拆成两节：Image pass 中，整数数组保存 SVG-like path，`getNode` 解码坐标，`bezier/line` 细分三次 Bezier 并更新距离与 winding number，bounding box 剔除和 `smoothstep` 完成抗锯齿填色；Sound pass 中，`kMusic` 编码乐谱，`play` 解码 delta/sustain/MIDI note，`piano` 用多谐波、非谐性、detune 和 hammer transient 合成钢琴近似。它展示了“图像和声音都可以纯 GLSL 内嵌生成”。

质量边界：具体图像、旋律和乐谱不应作为可复用素材；音色也不是高保真钢琴物理。手册中应只抽象 path 编码、winding fill、乐谱解码和程序钢琴模型，完整条目作为机制终案例。
