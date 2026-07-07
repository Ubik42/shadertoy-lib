# kbmarcher genuary14 2024

```yaml
id: lcfXD8
name: kbmarcher genuary14 2024
author: ufffd
source_url: https://www.shadertoy.com/view/lcfXD8
local_folder: assets/love-top-1000/000140-lcfXD8-kbmarcher_genuary14_2024
thumbnail: assets/love-top-1000/000140-lcfXD8-kbmarcher_genuary14_2024/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_kilobyte_gyroid_field_march_deep
draft_source: curation/generated/shaders/lcfXD8-kbmarcher_genuary14_2024.md
```

## 视觉判断

画面是黑白高反差的抽象体积/管道结构，像在粗颗粒扫描线里看到一团扭曲的 gyroid 内腔。它没有明确材质颜色，只有白色高光、黑色阴影和强烈的点阵/线纹噪声；视觉重点是“极短代码制造复杂三维等值面”的感觉。

这个案例应归入 kilobyte raymarch / implicit field，而不是常规完整 SDF 场景。它看起来像 raymarcher，但核心不是稳定的 signed distance，而是一个由嵌套 gyroid、高频正弦和时间项组成的标量场。

原始标签包括：raymarcher, kilobyte。

原始描述线索：kilobyte raymarcher for genuary14 (997B) from memory maybe we'll see (success!)

## 代码理解

这是 single image pass，无纹理输入。代码只有约 1KB，牺牲了可读性、材质层和严格 SDF 语义，换取极高的信息密度。

- GLSL 行数：38
- GLSL 字节数：1059
- 主要函数名：`mainImage`, `map`, `norm`
- 关键技术：kilobyte shader、gyroid 标量场、伪 raymarch、有限差分法线、黑白明暗输出

### gyroid 标量场

`gyr(p)` 定义为：

- `dot(sin(p.xyz), cos(p.zxy))`

它是很多 Shadertoy 抽象体积里常见的 gyroid 基元。`map(p)` 不返回干净距离，而是把多个项相乘和相加：

- 高频 y 方向条纹：`1. + .2*sin(p.y*600.)`
- 嵌套 gyroid：`gyr(p*10. + .8*gyr(p*8.))`
- 随距离和时间起伏的脉冲：`1.+sin(T+length(p.xy)*10.)`
- z 方向推进的第二组高频 gyroid

因此它更像一个 animated density/isosurface field。把它当 SDF 使用会有风险，但在 1KB 审美里，这种“不完全正确”反而带来粗粝、闪烁、扫描线式的质感。

### marching 写法

`mainImage` 从 `p = vec3(0.,0.,T/4.)` 出发，ray 方向为 `normalize(vec3(uvc.xy,1.))`。循环最多 90 步：

- `d += dd`
- `p += rd*d`
- `dd = map(p)*.02`

这里不是标准 `p = ro + rd*d`，而是持续累积 `p += rd*d`，会让前进距离越来越强烈地放大。再加上 `dd` 来自非 SDF 标量场，结果更像穿过一个动态等值场，而不是几何上稳定的 sphere tracing。

### 法线和黑白输出

`norm(p)` 通过三次偏移采样估计场变化方向，但没有 normalize，直接把 `n.x + n.y` 当亮度来源。随后用：

- `SS(.9,.15,1./d)`

按距离压出明暗层次。最终 `color = vec4(vec3(bw),1.)`，所以画面完全依赖标量场梯度和距离调制，形成黑白高反差结构。

## 重写简介

kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 `gyr` 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场，并把有限差分梯度直接转成明暗。它的学习价值在于理解 kilobyte shader 的取舍：少写材质、少写结构，但把一个高信息密度的隐式场推到最大视觉产出。

## 教学拆解

1. 用 `dot(sin(p), cos(p.zxy))` 得到低成本 gyroid 基元。
2. 把 gyroid 嵌套到自身坐标里，快速增加空间复杂度。
3. 用高频正弦制造扫描线/颗粒感。
4. 把时间塞进 z 位移和频率项中，让静态场变成动态穿行。
5. 用有限差分近似场梯度，再直接转成黑白亮度。

## 可复用技巧

- kilobyte shader 可以把“距离场正确性”让位给“标量场视觉密度”。
- gyroid 是低代码量生成复杂管状空间的强力基元。
- 黑白输出并不低级，关键在于梯度、频率和距离衰减是否组织得好。
- 不完整 normalize 的梯度也能作为风格化明暗，而不是物理法线。

## 局限

- `map` 不是可靠 SDF，直接复用到需要精确碰撞或干净表面的项目会出问题。
- 参数高度压缩，缺少语义命名，教学时需要先解压成“场、march、梯度、输出”四层来读。
- 画面稳定性依赖时间和分辨率，容易出现闪烁或 aliasing。
- 它没有材质、阴影、AO 或颜色层，适合作为形式/结构案例，不适合作为完整渲染框架案例。
