# 0.2 GLSL 类型、函数和 swizzle

[返回 GLSL 前置课](README.md)

## 常用类型

GLSL 里最常见的类型：

| 类型 | 含义 | 例子 |
|---|---|---|
| `float` | 单个浮点数 | `0.5`、`iTime` |
| `int` | 整数 | `iFrame`、循环计数 |
| `vec2` | 两个 float | 坐标、UV、屏幕尺寸 |
| `vec3` | 三个 float | RGB 颜色、3D 点、方向 |
| `vec4` | 四个 float | RGBA、打包数据 |
| `mat2` / `mat3` | 矩阵 | 旋转、坐标变换 |
| `sampler2D` | 2D 纹理 | `iChannel0` |

最常见的颜色输出：

```glsl
vec3 col = vec3(1.0, 0.4, 0.1);
fragColor = vec4(col, 1.0);
```

## 构造向量

```glsl
vec2 uv = vec2(0.3, 0.7);
vec3 red = vec3(1.0, 0.0, 0.0);
vec3 gray = vec3(0.5);
vec4 rgba = vec4(red, 1.0);
```

`vec3(0.5)` 会得到 `(0.5, 0.5, 0.5)`，很常用于灰度。

## swizzle

swizzle 是 GLSL 里非常常见的分量重排写法：

```glsl
vec3 c = vec3(0.1, 0.5, 0.9);
float r = c.x;      // 0.1
vec2 gb = c.yz;     // (0.5, 0.9)
vec3 bgr = c.zyx;   // (0.9, 0.5, 0.1)
```

坐标通常用 `.xy`，颜色通常用 `.rgb`。它们本质一样：

```glsl
vec3 color = vec3(uv.x, uv.y, 0.0);
vec2 pos = color.rg;
```

## 常用内置函数

| 函数 | 用途 |
|---|---|
| `sin/cos/tan` | 周期运动、波形、旋转。 |
| `length` | 向量长度，常用来算距离。 |
| `dot` | 点积，常用来算投影、光照、夹角。 |
| `normalize` | 把向量变成长度 1 的方向。 |
| `mix(a,b,t)` | 在 a 和 b 之间插值。 |
| `step(edge,x)` | 硬阈值。 |
| `smoothstep(a,b,x)` | 平滑阈值。 |
| `fract` | 取小数部分，常用于重复。 |
| `floor` | 向下取整，常用于格子 ID。 |
| `mod` | 取模，常用于周期空间。 |
| `clamp` | 限制范围。 |
| `pow/exp/log` | 对比度、衰减、物理近似。 |

## 函数怎么写

最小的距离函数：

```glsl
float sdCircle(vec2 p, float r)
{
    return length(p) - r;
}
```

使用：

```glsl
float d = sdCircle(p, 0.4);
float mask = smoothstep(0.01, 0.0, d);
```

SDF、噪声、调色、相机、光照都会被拆成函数。读复杂 shader 时，先找这些函数比逐行读 `mainImage` 更有效。

## 宏和常量

很多 Shadertoy 代码会写：

```glsl
#define PI 3.14159265359
#define TAU 6.28318530718
#define MAX_STEPS 80
```

宏不是变量。它是预处理阶段的文本替换。教程类 shader 经常用宏切换章节：

```glsl
#define TUTORIAL 12
```

`GLSL 2D Tutorials` 和 `HOWTO: Ray Marching` 都适合观察这种写法。

## 循环

常见循环：

```glsl
float v = 0.0;
for (int i = 0; i < 6; i++)
{
    float fi = float(i);
    v += sin(fi + iTime);
}
```

GLSL 里很多循环次数是固定常量，因为 GPU 编译器更容易优化。raymarching、fBM、体积积分、路径追踪都大量依赖固定循环。

## 读代码时的优先级

先看这几类函数：

1. `mainImage`：最终像素入口。
2. `map` / `scene` / `de`：几何或场景距离。
3. `noise` / `fbm` / `hash`：程序信号。
4. `palette` / `tonemap`：颜色。
5. `trace` / `raymarch` / `render`：主渲染循环。

## 对应案例

- `Palettes`：看一个短函数如何控制整体颜色。
- `Hash without Sine`：看工具函数如何作为全库基础。
- `RayMarching starting point`：看最小 raymarch 函数拆分。
- `Smoothsteps`：看一组函数如何变成可比较的公式库。

## 练习

1. 写一个 `float sdCircle(vec2 p, float r)`。
2. 写一个 `vec3 palette(float t)`，用 `cos` 输出颜色。
3. 把 `vec3 col = vec3(uv, 0.0);` 改成 `vec3 col = vec3(uv.yx, 0.0);`，观察 swizzle。
4. 用 `for` 循环叠加 5 条不同频率的正弦线。
