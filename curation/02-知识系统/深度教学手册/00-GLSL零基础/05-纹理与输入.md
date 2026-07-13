# 0.5 纹理、音频、鼠标和键盘输入

[返回 GLSL 前置课](README.md)

## texture 的基本用法

纹理采样：

```glsl
vec4 tex = texture(iChannel0, uv);
```

`uv` 通常是 0 到 1。返回值是 `vec4`，可以当颜色，也可以当数据。

常见用途：

- 背景图片。
- 噪声纹理。
- cubemap 环境。
- 上一帧 buffer。
- 音频频谱。
- 视频帧。
- 键盘状态。

## 纹理不只是图片

Shadertoy 里 `iChannel` 是数据接口。很多高级 shader 把它当作：

- 状态缓存：上一帧流体速度、粒子位置、路径追踪累积。
- 预计算表：天空 LUT、BRDF LUT、字体 atlas。
- 信号输入：音乐 FFT、波形、麦克风。
- 外部资源：cubemap、video、volume。

所以读 shader 时，先看每个 pass 的 input 类型很重要。

## texelFetch

普通 `texture` 会做过滤，适合图片。离散数据更适合 `texelFetch`：

```glsl
vec4 data = texelFetch(iChannel0, ivec2(10, 0), 0);
```

这表示读取第 10 列、第 0 行的精确像素。

`Input - Sound` 就适合观察这个区别：音频频谱是离散 bin，不应该总用普通过滤采样。

## 音频纹理

Shadertoy 的 `music`/`musicstream` 通常提供 512x2 的音频纹理：

| 行 | 含义 |
|---|---|
| row 0 | FFT 频谱，低频到高频。 |
| row 1 | waveform，时域波形。 |

读取频谱：

```glsl
float fft = texelFetch(iChannel0, ivec2(bin, 0), 0).x;
```

读取波形：

```glsl
float wav = texelFetch(iChannel0, ivec2(x, 1), 0).x;
```

音频可以影响：

- 颜色亮度。
- 点/线半径。
- SDF 物体大小。
- 分形 seed。
- 镜头抖动。
- 后期强度。

## Sound pass

Sound pass 不是读取音乐，而是用 GLSL 生成声音：

```glsl
vec2 mainSound(float time)
{
    float s = sin(440.0 * 6.28318 * time);
    return vec2(s);
}
```

高级 Sound pass 会生成鼓、bass、lead、pad 和编曲。`Synthwave song (sound)`、`My First Shader Sound`、`sound - acid jam` 都是这类案例。

## 鼠标输入

`iMouse` 常用分量：

| 分量 | 含义 |
|---|---|
| `iMouse.xy` | 当前鼠标位置。 |
| `iMouse.zw` | 点击起点或按下状态相关数据。 |

常见写法：

```glsl
vec2 m = iMouse.xy / iResolution.xy;
if (iMouse.z > 0.0)
{
    // mouse is pressed
}
```

鼠标常用于：

- 控制相机。
- 注入流体。
- 拖拽 UI。
- 切换参数。

## 键盘输入

键盘在 Shadertoy 里通常作为纹理输入。常见读取方式：

```glsl
float key = texelFetch(iChannel0, ivec2(KEY_CODE, 0), 0).x;
```

不同 shader 对键盘纹理约定可能不同。读之前先看注释、宏和 input metadata。

## Buffer pass

Buffer pass 让 shader 有“记忆”：

- Buffer A 写入状态。
- 下一帧 Buffer A 可以读取自己上一帧。
- Image pass 读取 Buffer A 显示结果。

典型用途：

- 流体模拟。
- 反应扩散。
- 粒子。
- 路径追踪累积。
- 鼠标状态。
- 自定义 UI 状态。

读多 pass shader 时，先画 pass 图，不要直接从 Image pass 开始。

## 对应案例

- `Input - Sound`：音频输入契约。
- `Basic Color Picker`：用 buffer 保存 UI 状态。
- `Fluid solver`：反馈 buffer 保存流体状态。
- `Synthwave song (sound)`：Sound pass 合成音乐。
- `Music - Always With Me`：矢量图和 Sound pass 的双主题案例。

## 练习

1. 采样一张纹理，把 `uv.x` 反向。
2. 读取音频 row 0，把低频强度显示成圆半径。
3. 用 `iMouse.xy` 控制一个圆的位置。
4. 看一个多 pass shader，画出每个 buffer 读什么、写什么。
