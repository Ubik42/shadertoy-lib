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
输入
    当前像素：二维位置，像素空间
    屏幕尺寸：二维尺寸，单位=像素
    图像时间：标量，单位=秒
    音频时间：标量，单位=秒；采样编号未使用
输出
    Image颜色：RGBA，显示空间
    Sound样本：双声道振幅
核心数据
    乐谱事件表：1573条压缩整数记录，位域=<delta tick 12位, sustain tick 12位, MIDI音符7位>
    矢量路径表：2999个整数编码116条路径、845段三次Bezier及颜色与包围盒
    当前音符：记录<按键时刻秒, 持续秒, MIDI音高, 力度>
    路径覆盖率：标量，约0..1，矢量画布空间

Pass/模块依赖
    Image与Sound均无输入通道、Buffer或上一帧状态；两者只共享作品主题，不共享时间事件或数据

顶层流程
    [1] 乐谱扫描规则 = 每个样本从1573条事件开头累加delta tick，遇到第一条未来事件停止
    函数 f合成一个钢琴音符(当前音符: 音符记录, 音频时间: 秒) -> 双声道振幅：
        如果 音频时间-当前音符.按键时刻 > 5：返回 (0,0)
        [2] 基频, 非谐系数 = f按伸展调律和弦刚度求频率参数(当前音符.MIDI音高)
        对 谐波编号 从1到24：
            谐波频率 = 谐波编号*基频*sqrt(1+非谐系数*谐波编号^2)
            如果 谐波频率 > 22050：停止循环
            累加 f生成两根失谐琴弦分量()；如果 MIDI音高>53 再累加第三根
        [3] 双声道音符 = f加入低音纵振与琴槌瞬态并施加0.2毫秒起音(累加结果)
        返回 双声道音符
    累计tick = 0；音乐混音 = (0,0)
    对 事件编号 从0到1572：
        解码当前事件；累计tick += delta tick
        当前音符.按键时刻 = 累计tick/940 + f按事件编号生成确定性微抖动()
        如果 当前音符.按键时刻 > 音频时间：停止事件循环
        音乐混音 += f合成一个钢琴音符(当前音符, 音频时间)
    [4] Sound样本 = 0.3*音乐混音

    画布点 = f把像素变换到40秒周期轻微缩放的矢量画布(当前像素, 屏幕尺寸, 图像时间)
    Image颜色 = f生成背景与四颗星(画布点)
    [5] 路径剔除规则 = 只有画布点位于路径扩张包围盒内才计算Bezier覆盖
    [6] 对 路径编号 从0到115：
        路径 = f从整数表顺序解码颜色Bezier数量包围盒与控制点(路径编号)
        如果 画布点 位于扩张包围盒内：
            路径覆盖率 = f用每段10点9线段近似求带符号覆盖(画布点, 路径)
            Image颜色 = mix(Image颜色, 路径.颜色, 路径覆盖率)
    Image颜色 = f应用上下黑边并除以255(Image颜色)
```

### 逻辑梳理

一句话心智模型：Sound逐样本重扫压缩演奏事件并物理近似钢琴泛音，Image则逐像素解码并覆盖内嵌Bezier插画。

1. **分开两条无资源管线。** Image和Sound都只消费坐标或绝对时间，产出图像与音频；没有外部音频、纹理、Buffer、上一帧或互相采样。
2. **定位已发生音符。** Sound每个样本从1573条事件开头累加delta tick，产出所有按键时刻不晚于当前时间的音符，遇到第一条未来事件即停止；采样编号不参与计算。
3. **合成单音音色。** 每个已发生音符产出最多24个非谐泛音和两或三根失谐琴弦，超过22050Hz停止泛音循环，超过5秒的旧音符直接静音。
4. **汇成声音样本。** 琴弦结果再加入释键阻尼、低音纵振、琴槌瞬态和短起音，所有音符直接相加后乘0.3产出双声道；源码没有limiter，密集段可能出现峰值叠加。
5. **解码矢量场景。** Image从2999个整数顺序产出116条路径的颜色、包围盒和845段Bezier；路径顺序就是后续覆盖顺序。
6. **近似路径覆盖。** 当前画布点先通过包围盒剔除，命中路径的每段Bezier再离散成10点9线段，产出最近距离与内外符号并转换为抗锯齿覆盖率。
7. **完成插画输出。** 覆盖率把路径颜色依次混入背景与星点，最后轻微周期缩放和上下黑边产出Image；这条视觉时间变化不响应乐谱或音频振幅。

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
