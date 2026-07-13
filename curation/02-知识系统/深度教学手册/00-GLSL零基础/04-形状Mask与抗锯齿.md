# 0.4 形状、mask 和抗锯齿

[返回 GLSL 前置课](README.md)

## mask 是什么

mask 是一个 0 到 1 的值，用来表示当前像素属于不属于某个区域。

硬边圆：

```glsl
float d = length(p) - 0.4;
float mask = step(d, 0.0);
```

平滑边圆：

```glsl
float d = length(p) - 0.4;
float mask = smoothstep(0.01, 0.0, d);
```

输出：

```glsl
vec3 col = mix(vec3(0.0), vec3(1.0), mask);
```

## 距离函数

圆的距离：

```glsl
float sdCircle(vec2 p, float r)
{
    return length(p) - r;
}
```

盒子的距离：

```glsl
float sdBox(vec2 p, vec2 b)
{
    vec2 q = abs(p) - b;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
```

距离函数通常有这个约定：

- 负数：在形状内部。
- 0：在边界上。
- 正数：在形状外部。

## 填充和描边

填充：

```glsl
float fill = smoothstep(0.01, 0.0, d);
```

描边：

```glsl
float line = smoothstep(0.01, 0.0, abs(d) - 0.02);
```

外发光：

```glsl
float glow = 0.01 / max(d, 0.01);
```

很多 neon shader 就是在距离线条外面加了 glow。

## step 和 smoothstep

`step(edge, x)`：

```glsl
float v = step(0.5, x);
```

当 `x < 0.5` 输出 0，否则输出 1。

`smoothstep(a, b, x)`：

```glsl
float v = smoothstep(0.4, 0.6, x);
```

当 `x` 从 0.4 到 0.6 之间移动时，输出从 0 平滑到 1。

`Smoothsteps` 是专门比较这类函数的案例，适合当作公式卡片读。

## fwidth 抗锯齿

屏幕上的线条如果比一个像素还细，会闪烁或锯齿。`fwidth` 可以估计当前变量在屏幕上的变化速度：

```glsl
float aa = fwidth(d);
float mask = smoothstep(aa, -aa, d);
```

这让边缘宽度跟着屏幕像素变化，更稳定。

2D SDF、字体、线框、Voronoi 边界都常用这个技术。

## 组合形状

并集：

```glsl
float d = min(d1, d2);
```

交集：

```glsl
float d = max(d1, d2);
```

差集：

```glsl
float d = max(d1, -d2);
```

这套逻辑后来会扩展到 3D SDF raymarching。

## 平滑并集

普通 `min` 会有硬连接。平滑连接可以用 smooth min：

```glsl
float smin(float a, float b, float k)
{
    float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
    return mix(b, a, h) - k * h * (1.0 - h);
}
```

有机角色、黏液、软体、生物结构大量使用这个思想。

## 对应案例

- `GLSL 2D Tutorials`：step、smoothstep、形状函数和抗锯齿。
- `Shader Art Coding Introduction`：距离线条和 glow。
- `Smoothsteps`：smoothstep 家族公式。
- `Raymarching - Primitives`：3D SDF 基元图鉴。

## 练习

1. 用 `sdCircle` 和 `sdBox` 画两个重叠形状。
2. 分别用 `min`、`max`、`max(d1,-d2)` 做并集、交集、差集。
3. 用 `abs(d)-width` 做描边。
4. 把固定抗锯齿宽度换成 `fwidth(d)`。
5. 用 `smin` 把两个圆融合成软体形状。
