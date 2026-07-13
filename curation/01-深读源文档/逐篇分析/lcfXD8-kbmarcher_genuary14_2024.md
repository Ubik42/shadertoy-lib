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
```

## 简介

kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 `gyr` 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场，并把有限差分梯度直接转成明暗。它的学习价值在于理解 kilobyte shader 的取舍：少写材质、少写结构，但把一个高信息密度的隐式场推到最大视觉产出。

## 视觉理解

画面是黑白高反差的抽象体积/管道结构，像在粗颗粒扫描线里看到一团扭曲的 gyroid 内腔。它没有明确材质颜色，只有白色高光、黑色阴影和强烈的点阵/线纹噪声；视觉重点是“极短代码制造复杂三维等值面”的感觉。

这个案例应归入 kilobyte raymarch / implicit field，而不是常规完整 SDF 场景。它看起来像 raymarcher，但核心不是稳定的 signed distance，而是一个由嵌套 gyroid、高频正弦和时间项组成的标量场。

原始标签包括：raymarcher, kilobyte。

原始描述线索：kilobyte raymarcher for genuary14 (997B) from memory maybe we'll see (success!)

## 代码理解与教学拆解

### 当前代码阅读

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

### 教学拆解

1. 用 `dot(sin(p), cos(p.zxy))` 得到低成本 gyroid 基元。
2. 把 gyroid 嵌套到自身坐标里，快速增加空间复杂度。
3. 用高频正弦制造扫描线/颗粒感。
4. 把时间塞进 z 位移和频率项中，让静态场变成动态穿行。
5. 用有限差分近似场梯度，再直接转成黑白亮度。

### 学习拆解与改写

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、法线、阴影、AO 与基础光照。难度 2，定位：案例样本。

学习说明：

kbmarcher genuary14 2024 是一个 997B 级别的 gyroid 标量场 marching shader。它用极短的 `gyr` 函数和几组高频正弦把空间变成黑白抽象内腔，再用非严格的 marching 方式穿过这个场，并把有限差分梯度直接转成明暗。它的学习价值在于理解 kilobyte shader 的取舍：少写材质、少写结构，但把一个高信息密度的隐式场推到最大视觉产出。

学习要点：
- 这篇要当成 kilobyte implicit field marching 读，不要当标准 SDF：`map` 是嵌套 gyroid、高频正弦和时间项组合出的标量场。
- `gyr(p)=dot(sin(p), cos(p.zxy))` 是低代码复杂管状空间基元，嵌套到自身坐标后能迅速提高空间密度。
- march 循环里 `d += dd` 后 `p += rd*d`，步长会持续放大，得到的是穿过动态等值体的风格化结果，不是精确表面命中。
- `norm` 只用有限差分近似场梯度，甚至不完整 normalize，直接转成黑白明暗和距离压缩。
- 学习价值在于把压缩代码解包成“场函数、穿行方式、梯度明暗、输出压缩”四层，而不是复用它做碰撞或物理材质。

练习方向：
- 先把 997B 代码改写成带语义变量名的版本，分出 `gyr`、`field`、`march`、`shade` 四段；保留原短码对照，但教学阅读使用展开版。
- 只显示 `gyr(p)` 灰度，再逐项加入嵌套 gyroid、高频 y 条纹和时间脉冲；每加入一项都截图，观察空间从简单管状结构变成高密度抽象内腔。
- 把原 march 和标准 `p = ro + rd * t` 写法并排比较，记录视觉密度、稳定性和表面命中感的差异；原写法追求穿行视觉，不追求严格 SDF 收敛。
- 对 `norm` 增加 normalize 开关，比较物理法线和风格化梯度明暗；再输出梯度长度，观察有限差分在高频场里为什么会产生强烈黑白对比。
- 降低高频项、减少迭代次数、放大 epsilon 各做一次，观察 aliasing、闪烁和结构密度如何变化；kilobyte shader 的美感经常来自靠近失控边界的高频压缩。
- 把调色和亮度压缩单独抽出，确认最终黑白空间感有多少来自场函数，有多少来自输出压缩；短代码常把 shading 和 tone mapping 融在一起。
- 整理一个“kilobyte 可借鉴 / 不可直接复用”清单：可借鉴 gyroid 基元、嵌套场、梯度明暗、压缩表达；不可直接用于碰撞、精确阴影、可控材质或稳定工程资产。
- 在笔记里强调 `map` 不是可靠 SDF，不能直接用于碰撞、干净表面或需要精确命中的项目；它属于 kilobyte implicit field marching 的形式语言样本。

### 学习拆解与前端展示补充

- 增加 compressed-to-readable diff。并排显示 997B 原码和展开后的 `gyr/field/march/shade` 四层版本，标注每个短变量职责。
- 做 gyroid-field microscope。分别显示基础 `gyr(p)`、嵌套 gyroid、高频 y 条纹、时间脉冲、第二组高频 gyroid 和最终 field。
- 建 marching-mode comparison。对比原始累积 `p += rd*d`、标准 `ro+rd*t`、固定步长和近似 sphere tracing 的视觉密度、稳定性和命中感。
- 做 gradient-shading lab。开关 finite difference、normalize、gradient length、黑白压缩和 `SS(.9,.15,1./d)` 距离调制。
- 前端展示建议：提供 code-size badge、readable rewrite panel、field-term toggles、march comparison split、aliasing/flicker warning、license-unknown badge 和“kilobyte gyroid 标量场穿行非可靠 SDF 教程”提示。

## 其他信息

### 可复用技巧

- kilobyte shader 可以把“距离场正确性”让位给“标量场视觉密度”。
- gyroid 是低代码量生成复杂管状空间的强力基元。
- 黑白输出并不低级，关键在于梯度、频率和距离衰减是否组织得好。
- 不完整 normalize 的梯度也能作为风格化明暗，而不是物理法线。

### 局限

- `map` 不是可靠 SDF，直接复用到需要精确碰撞或干净表面的项目会出问题。
- 参数高度压缩，缺少语义命名，教学时需要先解压成“场、march、梯度、输出”四层来读。
- 画面稳定性依赖时间和分辨率，容易出现闪烁或 aliasing。
- 它没有材质、阴影、AO 或颜色层，适合作为形式/结构案例，不适合作为完整渲染框架案例。

### 二次复查记录

这条要明确标成“kilobyte implicit field marching”，不是稳定 SDF 教程。`gyr(p)=dot(sin(p),cos(p.zxy))` 是核心基元，`map` 把嵌套 gyroid、高频 y 条纹、时间脉冲和另一组高频 gyroid 乘加在一起，形成高信息密度标量场。它追求的是 997B 内的视觉复杂度，不追求距离场正确性。

march 写法也不是标准 sphere tracing：循环里 `d += dd` 后又 `p += rd*d`，前进量会越来越强；`dd = map(p)*.02` 来自非 SDF 标量场，所以结果更像穿过动态等值体，而不是求精确表面。`norm` 只做有限差分近似场梯度，甚至不 normalize，直接进入黑白亮度和 `SS(.9,.15,1./d)` 的距离调制。

教学手册里它适合讲 kilobyte shader 的取舍：用一个强基元、几个高频项、非常粗的 marching 和直接梯度明暗，换取极短代码里的空间密度。学习者应借鉴“gyroid + 频率 + 梯度”的形式语言，而不是把 `map` 拿去做碰撞、精确阴影或可控材质。

### 质量审计记录

审计结论：这是 997B 级别的 gyroid 标量场 marching 案例，源码没有明确统一许可证。它应放在 composition.performance-codegolf / kilobyte implicit field 节点，而不是标准 SDF raymarch 教程。

教学拆解应先把压缩代码拆成四层：`gyr(p)=dot(sin(p),cos(p.zxy))` 是低代码复杂空间基元；`map` 把嵌套 gyroid、高频条纹和时间脉冲组成非严格标量场；march 循环用不断放大的步进穿过这个场；`norm` 用有限差分梯度直接驱动黑白亮度。这样读者能理解它追求的是视觉密度和代码体积，而不是几何正确性。

质量边界：`map` 不是可靠 SDF，不能用于碰撞、精确阴影或可控材质；高频项容易闪烁和 aliasing。手册中应把它作为“kilobyte shader 的形式语言”案例，展示解压后的可读版本。
