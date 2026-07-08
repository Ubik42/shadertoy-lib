# Glossy Gradients

```yaml
id: lX2GDR
name: Glossy Gradients
author: Peace
source_url: https://www.shadertoy.com/view/lX2GDR
local_folder: assets/love-top-1000/000119-lX2GDR-Glossy_Gradients
thumbnail: assets/love-top-1000/000119-lX2GDR-Glossy_Gradients/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_iterative_cosine_glossy_gradient_deep
draft_source: manual_code_visual_review
```

## 视觉判断

缩略图是柔和的虹彩光泽渐变：青、粉、紫、白色在大面积弯曲带状区域中流动，局部有很亮的白色高光和细窄的蓝紫边线。它看起来像液态玻璃、珍珠膜、渐变塑料或 UI 背景，但源码没有光照、法线、材质或纹理。

这个 shader 的价值在于极简。18 行左右的单 pass 代码，只用一组迭代的 `sin/cos` 反馈和颜色余弦映射，就生成了有“glossy”错觉的抽象渐变。它适合放在“余弦调色与迭代渐变”章节，作为短 shader 如何产生高级背景质感的案例。

它不是真实材质渲染，也不是后处理滤镜。它更像一个 procedural gradient field：通过坐标、时间和两个累积变量的互相反馈，制造柔软边界、亮带和色相漂移。

源码未看到明确许可声明，没有外部资源输入。

## 代码理解

坐标归一化使用较短屏幕边：

```glsl
float mr = min(iResolution.x, iResolution.y);
vec2 uv = (fragCoord * 2.0 - iResolution.xy) / mr;
```

这样图案在不同宽高比下保持相对一致的尺度。接着定义两个会互相影响的标量：

```glsl
float d = -iTime * 0.5;
float a = 0.0;
```

主循环 8 次：

```glsl
for(float i = 0.0; i < 8.0; ++i) {
    a += cos(i - d - a * uv.x);
    d += sin(uv.y * i + a);
}
```

`a` 依赖前一轮的 `d`、自身和 `uv.x`；`d` 又依赖 `uv.y`、循环编号和新的 `a`。这不是普通分层噪声，而是一个很轻的反馈系统。不同像素因为 uv 不同，会在 8 次迭代后得到不同的 `a/d`，从而形成弯曲大区域和细长边界。

循环后 `d += iTime * 0.5` 把前面初始化的时间偏移抵消一部分，让图案随时间缓慢变化而不只是整体平移。

颜色第一步构造三通道：

```glsl
vec3 col = vec3(
    cos(uv * vec2(d, a)) * 0.6 + 0.4,
    cos(a + d) * 0.5 + 0.5
);
```

GLSL 的 `vec3(vec2,float)` 会把前两个通道来自 `cos(uv*vec2(d,a))`，第三通道来自 `cos(a+d)`。因此 R/G 与屏幕坐标相关，B 与迭代状态总和相关。

第二步再套一层 cosine：

```glsl
col = cos(col * cos(vec3(d, a, 2.5)) * 0.5 + 0.5);
```

这个嵌套余弦让颜色从线性渐变变成亮暗起伏的波带。因为 `cos` 输出天然平滑，过渡区域会有柔和高光；多个通道相位不同，就形成青粉紫的虹彩效果。最终没有 gamma、tone map 或 clamp 手动处理，直接输出。

## 重写简介

一个极简迭代余弦渐变 shader。它用两个标量 `a` 和 `d` 在 8 次循环中互相反馈，把屏幕坐标转成弯曲的参数场；随后用两层 cosine 把参数场映射为柔和、高亮、带虹彩边缘的 glossy gradient。视觉像液态玻璃或珍珠膜，但完全由数学渐变生成。

在学习地图里，它是“少量公式如何做高级背景质感”的案例。它不教物理材质，而教如何用反馈坐标和余弦调色制造光泽错觉。

## 教学拆解

建议按四步读：

1. 先读 uv 归一化。较短边归一化决定图案尺度。
2. 再读 8 次循环。`a` 和 `d` 的互相反馈是弯曲渐变的来源。
3. 再读第一次 `vec3` 构造。R/G/B 分别来自不同参数组合。
4. 最后读第二层 `cos`。它把普通渐变压成高光带和虹彩边缘。

练习时可以把循环次数改成 1、3、8、16，观察结构复杂度；再把第二层 `cos` 注释掉，看 glossy 感如何消失；最后给输出加 `pow` 或调色矩阵，测试 UI 背景的可控性。

## 可复用技巧

- 两个标量互相反馈，比单纯 `sin(uv.x)` 更容易产生有机曲线。
- 嵌套 cosine 可以快速制造柔和高光和色带。
- 用 `vec3(vec2,float)` 组织颜色时，可以让不同通道来自不同空间参数。
- 极简渐变适合 UI 背景、过场、液态玻璃质感和抽象动效。
- 这种 shader 可作为调色实验起点，再叠加噪声、mask 或后处理。

## 局限

- 参数语义不直观，属于经验式公式，精确美术控制较弱。
- 没有真实法线、反射或 Fresnel，不能当作物理 glossy 材质。
- 未做显式色彩管理和动态范围控制，接入复杂渲染管线时要重新校准。
- 源码未看到明确许可声明，复用前需要单独审查授权。

## 二次复查记录

### 学习定位

这个 shader 应该放在“极简迭代渐变 / 余弦调色背景”这一类。它特别适合作为学习材料，因为源码极短，却能产生接近液态玻璃、珍珠膜、光泽 UI 背景的错觉。这里的重点是数学场和调色，不是物理材质。

### 源码确认

源码只有一个 Image pass。`uv` 用较短屏幕边归一化，保证图案尺度不随宽高比变形。两个标量 `a` 和 `d` 在 8 次循环中互相反馈：`a += cos(i - d - a * uv.x)`，`d += sin(uv.y * i + a)`。循环后 `d += iTime * .5`，让时间进入图案相位而不是简单平移。

颜色先用 `vec3(cos(uv * vec2(d, a)) * .6 + .4, cos(a + d) * .5 + .5)` 构造三通道参数，再套一层 `cos(col * cos(vec3(d,a,2.5)) * .5 + .5)`。嵌套 cosine 让普通连续场变成柔软亮带和虹彩边缘。

### 和相邻案例的区别

它和真实 glossy/refraction shader 完全不同，没有法线、光源、反射向量或 Fresnel。它更接近“用公式制造材质错觉的 UI 背景”。这类短 shader 的价值在于快速出风格和动势，但参数控制需要靠经验调试。

### 学习建议

练习时先把第二层 `cos` 注释掉，观察光泽感如何消失；再把循环次数从 1、3、8、16 逐步提高，看场复杂度变化。它适合作为前端背景、液态玻璃调色和抽象动效的素材源，但不要把它归为物理材质实现。
