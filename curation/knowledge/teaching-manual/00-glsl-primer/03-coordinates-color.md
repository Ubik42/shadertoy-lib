# 0.3 坐标、颜色和时间

[返回 GLSL 前置课](README.md)

## 从像素坐标到 UV

最原始的坐标是像素坐标：

```glsl
vec2 fragCoord
```

左下角接近 `(0, 0)`，右上角接近 `(width, height)`。

归一化成 0 到 1：

```glsl
vec2 uv = fragCoord / iResolution.xy;
```

居中并修正宽高比：

```glsl
vec2 p = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
```

`p` 的中心是 `(0,0)`，纵向大约是 `-1..1`。横向范围会随画布比例变化。

## 为什么要修正宽高比

如果直接写：

```glsl
vec2 p = uv * 2.0 - 1.0;
float d = length(p);
```

在宽屏上，圆可能被拉伸。更稳定的写法是用同一个尺度除 xy：

```glsl
vec2 p = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
```

很多 shader 的第一行坐标转换就是在处理这个问题。

## 极坐标

极坐标把点变成角度和半径：

```glsl
float a = atan(p.y, p.x);
float r = length(p);
```

它适合画：

- 圆环。
- 雷达。
- 色相轮。
- 旋涡。
- 环形 UI。

案例：

- `Total Noob`：极坐标入门。
- `glow shader test 2`：极坐标噪声做发光环。

## 重复坐标

用 `fract` 做重复：

```glsl
vec2 cellUv = fract(uv * 8.0);
```

用 `floor` 拿格子 ID：

```glsl
vec2 cellId = floor(uv * 8.0);
```

很多图案、砖块、星点、粒子和 tiling 都是这样来的。区别在于：

- `cellUv` 表示格子内部位置。
- `cellId` 表示这是第几个格子，可以拿去 hash。

## 颜色是 vec3

最直接的颜色：

```glsl
vec3 col = vec3(1.0, 0.2, 0.0);
fragColor = vec4(col, 1.0);
```

颜色通道通常在 0 到 1，但很多 shader 会先算出超过 1 的高动态范围颜色，再用 tone mapping 压回来。

## mix

`mix` 是 shader 里最常用的混合函数：

```glsl
vec3 a = vec3(0.0, 0.1, 0.4);
vec3 b = vec3(1.0, 0.8, 0.2);
vec3 col = mix(a, b, uv.y);
```

这里 `uv.y` 越大，颜色越接近 `b`。

## palette

很多 shader 使用余弦调色板：

```glsl
vec3 palette(float t)
{
    vec3 a = vec3(0.5);
    vec3 b = vec3(0.5);
    vec3 c = vec3(1.0);
    vec3 d = vec3(0.0, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
}
```

它把一个标量 `t` 映射成连续颜色。`Palettes` 是专门讲这个公式的案例。

## 时间

时间输入：

```glsl
float t = iTime;
```

常见用法：

```glsl
float x = sin(iTime);
vec2 movingUv = uv + vec2(iTime * 0.1, 0.0);
float pulse = 0.5 + 0.5 * sin(iTime * 3.0);
```

如果动画要循环，可以用：

```glsl
float phase = fract(iTime / 4.0);
```

这表示每 4 秒从 0 到 1 循环一次。

## gamma 和 tone map

很多 shader 最后会有：

```glsl
col = pow(col, vec3(0.4545));
```

这是近似 gamma 校正。也常见：

```glsl
col = col / (1.0 + col);
```

这是很简化的 tone mapping，用来压高亮。

初学阶段不需要立刻深入色彩管理，但要知道：复杂 shader 的最终颜色不一定直接输出，中间可能有很亮的光，然后被 tone map 压回屏幕范围。

## 对应案例

- `Shader Art Coding Introduction`：坐标、重复、线条和调色。
- `Palettes`：余弦调色板。
- `Will it blend`：颜色空间和插值差异。
- `Smooth HSV`：HSV 转 RGB 的平滑版本。

## 练习

1. 用 `uv.y` 做一个从黑到蓝的竖向渐变。
2. 用 `palette(length(p))` 做一个径向彩色渐变。
3. 用 `sin(iTime)` 让颜色在两种色之间呼吸。
4. 用 `atan(p.y,p.x)` 画一个色相环。
