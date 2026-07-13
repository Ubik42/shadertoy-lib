# 0.1 每个像素都在独立算什么

[返回 GLSL 前置课](README.md)

## 核心心智模型

fragment shader 的基本问题只有一个：

> 给定当前像素的位置，算出这个像素的颜色。

Shadertoy 里最常见的入口是：

```glsl
void mainImage(out vec4 fragColor, in vec2 fragCoord)
{
    vec2 uv = fragCoord / iResolution.xy;
    fragColor = vec4(uv.x, uv.y, 0.0, 1.0);
}
```

这段代码会在屏幕上每个像素执行一次。每个像素拿到自己的 `fragCoord`，算出自己的 `uv`，再写出自己的 `fragColor`。

## 它没有什么

刚开始学 shader 时，最容易误会的是把它当普通 3D 引擎脚本。fragment shader 默认没有这些东西：

- 没有对象列表。
- 没有 mesh。
- 没有材质球资产。
- 没有场景树。
- 没有“先画这个物体，再画那个物体”的 CPU 绘制流程。

它只有当前像素、uniform 输入、纹理输入和你写的数学函数。

所以 Shadertoy 里的海面、云、玻璃、角色、城市，很多都不是模型资源，而是每个像素用数学反推出来的。

## 输入和输出

常见内置输入：

| 名称 | 含义 |
|---|---|
| `fragCoord` | 当前像素坐标，单位是像素。 |
| `iResolution` | 画布宽高，常用 `iResolution.xy`。 |
| `iTime` | 当前播放时间，单位是秒。 |
| `iFrame` | 当前帧序号。 |
| `iMouse` | 鼠标位置和按下状态。 |
| `iChannel0..3` | 纹理、buffer、音频、视频等输入。 |

输出：

| 名称 | 含义 |
|---|---|
| `fragColor.rgb` | 当前像素红绿蓝颜色。 |
| `fragColor.a` | alpha，Shadertoy 里也常被作者拿来存深度、CoC 或调试值。 |

## 坐标决定一切

最小 shader 通常先把像素坐标变成 0 到 1 的 UV：

```glsl
vec2 uv = fragCoord / iResolution.xy;
```

如果想让中心是 0：

```glsl
vec2 p = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
```

这里除以 `iResolution.y` 是为了保持横竖比例一致。否则圆会被拉成椭圆。

## 为什么一行代码能画图形

比如画一个圆：

```glsl
vec2 p = (2.0 * fragCoord - iResolution.xy) / iResolution.y;
float d = length(p);
float mask = smoothstep(0.42, 0.40, d);
fragColor = vec4(vec3(mask), 1.0);
```

这里没有“圆对象”。只有每个像素在问：

1. 我离屏幕中心多远？
2. 这个距离是否小于半径？
3. 如果小于，就输出白色；否则输出黑色。

这就是 shader art 的核心：对象经常不是被创建出来的，而是每个像素根据函数判断自己属于哪里。

## 和后面案例的关系

很多复杂 shader 都是这个模型的扩展：

- `Shader Art Coding Introduction`：从坐标、重复、距离线条和调色开始。
- `GLSL 2D Tutorials`：系统展示坐标、颜色、形状、纹理和鼠标。
- `RayMarching starting point`：从屏幕像素生成一条 3D 射线，再沿射线找物体。
- `Seascape`：每个像素生成视线，找这条视线与海面高度场的交点。

## 练习

1. 把 `fragColor = vec4(uv.x, uv.y, 0.0, 1.0);` 改成只显示 `uv.x`。
2. 把中心坐标 `p` 输出成颜色：`fragColor = vec4(p * 0.5 + 0.5, 0.0, 1.0);`。
3. 用 `length(p)` 画一个从中心向外变暗的圆形渐变。
4. 用 `iTime` 让圆半径随时间变化。
