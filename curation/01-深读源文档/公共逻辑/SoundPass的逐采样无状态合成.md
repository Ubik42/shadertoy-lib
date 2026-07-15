# Sound Pass 的逐采样无状态合成

## 用途与边界

说明 Shadertoy Sound pass 怎样以样本编号和绝对秒数直接生成左右声道。每次 `mainSound` 调用必须能从时间重新计算当前样本；它不是按显示帧推进的反馈状态机，也不会自动成为 Image pass 的音频输入。

## 输入与输出

- 输入：样本编号、绝对时间、约定采样率，以及纯时间函数形式的振荡器、噪声、包络和编曲规则。
- 输出：当前时刻左右声道样本 `vec2(左声道, 右声道)`。

## 公共伪代码

```text
函数 f声音采样(样本编号, 时间秒):
    [1] 当前时间 = 时间秒
    [2] 左右声道 = f计算当前时间的全部乐器与事件(当前时间)
    [3] 左右声道 = f混音限幅与声像处理(左右声道)
    返回 左右声道

函数 f纯时间振荡器(时间秒, 频率, 相位, 波形类型):
    [4] 相位周期 = f小数部分(时间秒 * 频率 + 相位)
    返回 f由相位生成正弦锯齿三角或方波(相位周期, 波形类型)
```

## 关键算法

**1. 时间是声音求值坐标。** 宿主通常以 `t=n/Fs` 调用 Sound pass；源码可使用传入时间而不依赖 `iFrame`。改变显示帧率不应改变音高，重放任意区间也应得到确定波形。

**2. 乐器必须可由绝对时间重建。** Pattern 选择、音符起点、包络相对时间和噪声散列都从 `t` 或样本编号推导。依赖“上一次调用留下的变量”在并行 GPU 求值中不可成立。

**3. 左右声道是独立输出。** 单声道可返回相同分量；声像、延迟、相位差或左右不同增益直接写入 `vec2`。混音后未限幅时，多个乐器叠加可能越过 `[-1,1]` 并由宿主裁剪。

**4. 波形相位决定音高连续性。** 正弦可写为 `sin(2πft+φ)`；锯齿/三角常由 `fract(ft)` 构造。滑音或频率随时间变化时，直接写 `sin(2π f(t)t)` 未必保持相位连续，应积分频率或使用解析相位函数。

## 变化接口

- 简单作品直接在 `sound.glsl` 定义 `mainSound`；复杂作品可能把函数放在 Common。
- 程序噪声应以样本时间确定性生成，不使用跨调用随机状态。
- Image 与 Sound 可以共享 BPM/节拍函数，但 Sound 输出不会自动回流到 Image。

## 已接入案例

- [Brainfiller](../逐篇分析/lctGRB-20240331_Brainfiller.md)：每个声音样本重算鼓组、128 分音 riff 和最多 2500 partial 的 drone。
- [E1M1 - Hangar](../逐篇分析/lsSXzD-E1M1_-_Hangar.md)：每样本从八张宏音符表重建单声道乐器混音。
- [Fight Club End Scene](../逐篇分析/ltlXzl-_SIG15_Fight_Club_End_Scene.md)：爆炸噪声、riff 高通差分与十级回声全部从绝对时间重算。
- [SHTOY128](../逐篇分析/XlBGz3-SHTOY128.md)：三轨 AY 音高、ornament、音量表和共享噪声逐样本合成。
- [Oblivion](../逐篇分析/XtfXDN-_SIG15_Oblivion.md)：当前事件和三次延迟各自完整重算包含引擎、枪声与语音的 `allsounds`。
- [Terminator](../逐篇分析/MdSXzG-Terminator.md)：26 个齐奏 voice 的主混音和延迟副本都由绝对时间独立求值。
- [Mario World 1-1](../逐篇分析/XtlSD7-_SIG15_Mario_World_1-1.md)：乐谱、跳跃、金币和旗杆音效从绝对事件表重建。
- [starDust](../逐篇分析/4sSSWz-starDust.md)：33 次局部共振器回放近似有状态音色，延迟通过重算过去时刻实现。
- [My First Shader Sound](../逐篇分析/MtGSWc-My_First_Shader_Sound.md)：以 `mainSound(int samp,float t)` 直接混合鼓、贝斯、和弦与旋律。
- [Abandoned base](../逐篇分析/XsSSRW-Abandoned_base.md)：Sound pass 为视觉场景生成程序音轨。
