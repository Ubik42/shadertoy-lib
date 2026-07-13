# 0.6 读代码、调试和拆 pass

[返回 GLSL 前置课](README.md)

## 读 shader 的顺序

不要从第一行一直读到最后。推荐顺序：

1. 看 pass 列表：Image、Buffer A-D、Sound、Common。
2. 看输入：纹理、cubemap、music、mic、keyboard、video、volume。
3. 找 `mainImage` 或 `mainSound`。
4. 找主函数名：`render`、`trace`、`raymarch`、`map`、`scene`、`noise`。
5. 看最终 `fragColor` 怎么组成。
6. 再回头读工具函数。

这个顺序能避免被大量数学工具函数卡住。

## 用颜色调试

shader 最好的调试方式是把中间变量画出来。

显示 UV：

```glsl
fragColor = vec4(uv, 0.0, 1.0);
```

显示距离：

```glsl
fragColor = vec4(vec3(d), 1.0);
```

显示 mask：

```glsl
fragColor = vec4(vec3(mask), 1.0);
```

显示 normal：

```glsl
fragColor = vec4(normal * 0.5 + 0.5, 1.0);
```

显示材质 ID：

```glsl
fragColor = vec4(palette(materialId), 1.0);
```

## 二分禁用法

复杂 shader 可以用禁用模块来读：

1. 先只输出背景。
2. 再只输出几何命中。
3. 再加 normal。
4. 再加 diffuse。
5. 再加 shadow/AO。
6. 再加 reflection/refraction。
7. 最后加 bloom、DOF、tone map。

每次只恢复一个模块，观察画面差异。

## 读 raymarching

raymarch shader 通常有这个骨架：

```glsl
float map(vec3 p)
{
    return length(p) - 1.0;
}

float trace(vec3 ro, vec3 rd)
{
    float t = 0.0;
    for (int i = 0; i < 80; i++)
    {
        vec3 p = ro + rd * t;
        float d = map(p);
        if (d < 0.001) break;
        t += d;
    }
    return t;
}
```

读的时候先问：

- `ro` 是相机位置吗？
- `rd` 是射线方向吗？
- `map` 返回的是距离，还是距离加材质 ID？
- 命中阈值是多少？
- 最大步数是多少？
- 空间有没有重复、折叠、扭曲？

## 读多 pass

多 pass 不能只看最终 Image。

建议画表：

| Pass | 输入 | 输出 | 语义 |
|---|---|---|---|
| Buffer A | 上一帧 A、鼠标 | 速度/状态 | 更新模拟 |
| Buffer B | A | 模糊/压力 | 中间结果 |
| Image | A/B | 最终颜色 | 显示 |

许多 shader 的真正算法在 Buffer A，Image 只是调色。

## 读 Sound pass

Sound pass 先找：

- `mainSound(float time)`。
- BPM 或 `beat`。
- note 到 frequency 的函数。
- ADSR 包络。
- drum/bass/lead/pad 等乐器函数。
- 最后如何 mix 和 limiter。

不要把 Sound pass 当普通图像 shader。它输出的是左右声道波形。

## 常见误读

| 误读 | 正确看法 |
|---|---|
| 画面像 3D 模型，所以一定用了模型。 | Shadertoy 很多 3D 是 SDF、heightfield 或解析求交。 |
| 有水就是流体模拟。 | 很多水只是高度场、屏幕折射或噪声纹理。 |
| 有玻璃就是物理折射。 | 可能只是 cubemap reflection/refraction 和 Fresnel 近似。 |
| 有声音就是外部音乐。 | 可能是 Sound pass 自己合成。 |
| 有很多 pass 就一定复杂。 | 有些 pass 只是 blur、缓存或状态保存。 |

## 对应案例

- `RayMarching starting point`：最适合练习读 `map/trace/normal`。
- `HOWTO: Ray Marching`：课程式 raymarching 拆解。
- `Input - Sound`：最适合看输入契约。
- `Basic Color Picker`：最适合看 UI 状态 buffer。
- `Path traced GI`：适合练习多 pass 数据流图。

## 练习

1. 打开一个 shader，只输出 `uv`。
2. 找到 `map`，把距离场直接显示成灰度。
3. 找到 normal，输出 `normal * 0.5 + 0.5`。
4. 对一个多 pass shader 写一张 pass 表。
5. 对一个音频 shader 标出声音从哪里来：外部 music、mic、musicstream，还是 Sound pass。
