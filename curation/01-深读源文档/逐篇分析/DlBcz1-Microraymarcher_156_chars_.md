# Microraymarcher (156 chars)

```yaml
id: DlBcz1
name: Microraymarcher (156 chars)
author: iq
source_url: https://www.shadertoy.com/view/DlBcz1
local_folder: assets/love-top-1000/000121-DlBcz1-Microraymarcher_156_chars_
thumbnail: assets/love-top-1000/000121-DlBcz1-Microraymarcher_156_chars_/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_micro_raymarch_codegolf_deep
```

## 视觉判断

缩略图是一张高度风格化的抽象 3D 图：黑色剪影般的近景结构夹着青色、白色、紫色和粉色的亮面，像在一个被压缩到极少代码的洞穴或流体切片里飞行。它不是传统 raymarch 教程里清楚展示球、盒、平面的画面，而是 code-golf 方向的极限实验：用 156 个字符左右写出一个仍然有空间感、遮挡感和颜色层次的 raymarcher。

这个 shader 的教学价值不在“推荐这样写项目代码”，而在于它把 raymarch 的最小骨架暴露出来：初始化相机/状态、重复推进、用某个隐式场控制步进、最后把迭代状态当颜色。它适合让学习者理解 raymarch 的语法可以被压缩到多小，也能反过来帮助辨认那些正常写法里的必要部件。

它适合放在“极简 raymarch 与 code-golf”章节。读它时要先接受一个前提：这不是可维护代码，而是把 GLSL 的输入变量、输出颜色和循环变量全部复用到极限的技术素描。

## 代码理解

完整核心只有一个 `mainImage`：

```glsl
void mainImage(out vec4 p,vec2 f){for(
p=vec4(f/iResolution.y,1,0)-.6;
f.x-->0.;
p*=.9+.1*length(cos(.7*p.x+vec3(p.z+iTime,p)))+.01*cos(4.*p.y));
p=(p+p.z)*.1;}
```

这里最重要的 code-golf 技巧是变量复用。`p` 名义上是输出颜色 `fragColor`，但在循环里也被当作 raymarch 状态；`f` 名义上是 `fragCoord`，但 `f.x-->0.` 被用成循环计数器。表达式 `f.x-- > 0.` 每次检查当前 x 坐标是否大于 0，然后后减一，因此屏幕越靠右，循环次数越多。

初始化阶段：

```glsl
p = vec4(f/iResolution.y, 1, 0) - .6;
```

它把屏幕坐标放进 `p.xy`，把 `p.z` 设成约 0.4，把 `p.w` 设成 -0.6。这个 `p` 同时承载了位置、深度、颜色中间值。正常 raymarcher 会有 `ro`、`rd`、`t`、`pos`、`dist`，这里全部被塞进一个 vec4。

循环体和递推表达式配合形成“伪 raymarch”。循环体：

```glsl
p = (p + p.z) * .1;
```

把当前状态向 z 分量收缩并混合，最终也把状态压到颜色范围。for 的第三段：

```glsl
p *= .9 + .1*length(cos(.7*p.x + vec3(p.z+iTime,p))) + .01*cos(4.*p.y);
```

是隐式场和步进因子的合体。`cos` 组合提供周期性空间结构，`length(...)` 产生随位置变化的标量，`iTime` 让结构流动，`.9 + .1*...` 控制每步放大或收缩。它不是严格的 signed distance field，也没有常规的命中阈值；但它保留了 raymarch 的核心味道：反复用空间函数更新沿射线传播的状态。

源码注释里还给出了作者的推导路线：从 `p += f(p)*rd` 的常规 SDF raymarch，逐步观察到如果射线方向可以近似成归一化位置，步进和位置可以因式合并，最后变成 `p *= 1 + f(p)*step` 一类的乘法递推。156 字符版就是把这个递推压缩后的结果。

## 重写简介

一个 code-golf 版微型 raymarcher。它只使用 `mainImage` 的两个输入输出变量：`p` 同时充当颜色、位置和迭代状态，`f.x` 同时充当屏幕坐标和循环次数。空间函数由三角函数组合构成，循环中不断对状态做收缩和乘法调制，最终得到有空间遮挡、霓虹色块和动态流动感的抽象 3D 图。

在学习地图里，它不是“照抄模板”，而是“拆解 raymarch 最小语法”的案例。先学正常 SDF raymarch，再看这个 shader，会更容易理解哪些变量只是工程清晰度，哪些步骤才是算法骨架。

## 教学拆解

建议按五步读：

1. 先把它改写成多行格式，确认 for 循环的初始化、条件、递推和循环体。
2. 再观察变量复用。`p` 不只是输出颜色，`f.x` 不只是坐标。
3. 再把 `.9+.1*length(cos(...))` 看成隐式空间场，不要强行寻找标准 SDF。
4. 再读作者注释里的推导，从常规 `p += f(p)*rd` 理解乘法递推。
5. 最后回到画面，看循环次数随屏幕 x 变化带来的空间层次和剪影。

练习时可以先把代码改成普通变量版：增加 `vec4 state`、`float steps`、`vec3 field`，让逻辑可读；再逐步合并变量，体会 code-golf 牺牲了什么；最后替换三角函数场，尝试得到自己的微型 raymarch 图案。

## 可复用技巧

- code-golf 可以用输出颜色变量暂存 raymarch 状态。
- `f.x-- > 0.` 这种写法能把坐标变成循环计数器。
- 隐式场不一定必须是严格 SDF，也能通过迭代制造空间感。
- 把复杂递推压缩成乘法形式，是微型 shader 常见策略。
- 读极简 shader 时，先还原成正常写法，比逐字符猜更有效。

## 局限

- 它不是可维护模板，变量语义高度混杂。
- 没有明确 SDF、法线、材质、阴影或相机控制。
- 屏幕 x 坐标参与循环次数，画面和性能都与分辨率/位置绑定。
- 隐式场不保证 sphere tracing 的安全步长，更多是视觉递推实验。

## 二次复查记录

这条应放在“code-golf 反向理解 raymarch”的章节。它最重要的不是 156 字符本身，而是把 raymarch 的变量压缩到极限后仍保留了迭代骨架：`p` 同时是输出颜色、位置和状态，`f.x-- > 0.` 同时是屏幕坐标和循环计数器，循环的第三段是空间场调制，循环体是最终颜色收缩。

教学时一定要先还原成普通写法。`p=vec4(f/iResolution.y,1,0)-.6` 可以拆成初始屏幕坐标和状态；`.9+.1*length(cos(...))+.01*cos(...)` 可以看成非严格隐式场；`p=(p+p.z)*.1` 把状态压进颜色范围。作者注释里从普通 `p += f(p)*rd` 推到乘法递推，是理解这条的关键。

它适合帮助学习者辨认“哪些是工程可读性变量，哪些是算法必要步骤”。不过手册中应明确：这不是可维护模板，也没有安全步长、法线、材质或真实相机。练习方式是先写展开版，再逐步压缩，而不是直接复制 golf 代码。

## 学习地图定位

主学习章节：完整作品：风格、工程组织、性能与改写 / 性能、压缩表达、Code Golf 与 Demoscene 技巧。辅助关联：SDF 基元、布尔组合与 Raymarching、相机射线与解析几何求交。难度 2，定位：案例样本。

学习说明：

一个 code-golf 版微型 raymarcher。它只使用 `mainImage` 的两个输入输出变量：`p` 同时充当颜色、位置和迭代状态，`f.x` 同时充当屏幕坐标和循环次数。空间函数由三角函数组合构成，循环中不断对状态做收缩和乘法调制，最终得到有空间遮挡、霓虹色块和动态流动感的抽象 3D 图。

在学习地图里，它不是“照抄模板”，而是“拆解 raymarch 最小语法”的案例。先学正常 SDF raymarch，再看这个 shader，会更容易理解哪些变量只是工程清晰度，哪些步骤才是算法骨架。

学习要点：
- code-golf 可以用输出颜色变量暂存 raymarch 状态。
- `f.x-- > 0.` 这种写法能把坐标变成循环计数器，说明极简 shader 会主动混合输入坐标和控制流。
- 隐式场不一定必须是严格 SDF，也能通过迭代制造空间感。
- 把复杂递推压缩成乘法形式，是微型 shader 常见策略。
- 先从普通 `p += f(p)*rd` 推到乘法递推，再看 156 字符版，会更容易区分算法骨架和变量压缩。

练习方向：
- 第一阶段把 one-liner 展开成多行，拆出初始化、循环条件、循环递推、循环体和颜色输出，确认 `for` 头部里每段承担的职责。
- 第二阶段用普通变量重写：`state`、`steps`、`field`、`color` 分开，不复用 `fragColor` 和 `fragCoord`，先得到可读版微型 raymarcher。
- 第三阶段把三角函数组合当作非严格隐式场，替换为球壳、波纹或 Voronoi-like 场，观察空间遮挡和霓虹块如何变化。它不是安全 SDF，但仍能制造空间感。
- 第四阶段对比普通 `p += f(p)*rd`、乘法递推和 156 字符版三种写法，理解压缩过程保留了哪些 raymarch 骨架。
- 第五阶段逐步合并变量，记录每次压缩牺牲了哪些可读性、调试能力和安全步长控制，明确它是 code-golf 学习样本。
- 第六阶段做失败实验：增加相机运动、放大尺度或提高频率，观察非严格隐式场和压缩步进如何产生漏步、闪烁或过曝。
- 第七阶段把可读版作为注释页，旁边放 156 字符原版，逐项连线说明变量复用关系。教学重点是反向理解最小语法。
- 第八阶段写边界：它适合在掌握常规 raymarch 后学习 code-golf，不适合作工程模板，也不应替代安全 SDF sphere tracing 教程。
- 做逐步压缩表：普通 raymarch 变量版、乘法递推版、变量复用版、156 字符版四列并排，逐项标出 `ro/rd/t/pos/dist/color` 被合并到哪里。读 code-golf 要靠映射表，而不是猜缩写。
- 输出循环次数热力图：因为 `f.x-- > 0.` 让屏幕 x 坐标控制迭代次数，画面右侧和左侧的计算量、结构深度都不同。这个特性既是技巧，也是分辨率相关风险。
- 单独显示隐式场标量：把 `.9+.1*length(cos(...))+.01*cos(...)` 输出成灰度或伪彩，观察它如何调制状态放大/收缩。这样能避免把所有空间感都误认为“标准 SDF”。
- 做“可维护性复原”练习：给展开版加入命名变量、注释、步数上限、曝光控制和可替换 field 接口，再与 golf 版画面对照。学习目标是理解压缩，不是培养不可读习惯。
- 前端学习页建议提供“原版一行代码”“展开版伪代码”“变量复用连线图”三栏。极简 shader 的人类学习价值来自反编译过程。

## 学习拆解与前端展示补充

- 增加 one-liner decompiler。把原始 156 字符代码、格式化多行版、普通变量版和乘法递推版四栏并排，标出 `ro/rd/t/pos/dist/color` 被合并到哪里。
- 做 variable-reuse map。显示 `p` 同时作为输出颜色/状态/位置，`f.x-- > 0.` 同时作为屏幕坐标和循环次数，以及屏幕 x 控制迭代次数的热力图。
- 建 implicit-field visualizer。单独输出 `.9+.1*length(cos(...))+.01*cos(...)` 标量场、状态放大/收缩、非严格 SDF 风险和替换场实验。
- 做 maintainability-restore lab。给展开版加入命名变量、步数上限、曝光控制、可替换 field 接口和安全 raymarch 对照，说明 code-golf 与工程模板的边界。
- 前端展示建议：提供 original/expanded/readable code panes、variable reuse connection diagram、iteration-count heatmap、implicit-field grayscale view、compression-step table、failure-mode examples、restricted-IQ-reference badge 和“极简 raymarch 反编译样本非可维护 SDF 模板”提示。

## 质量审计记录

- 分类确认：应放入性能/代码高尔夫/极简 raymarch 章节。它不是工程模板，而是用极限压缩反向理解 raymarch 迭代骨架的样本。
- 技术可信度：现有分析准确说明了 `p` 和 `f.x` 的变量复用、循环条件、非严格隐式场、乘法递推和作者推导路线。需要明确它没有安全 SDF 步进。
- 学习价值：适合在读者已掌握常规 raymarch 后出现，用来分辨算法核心与工程可读性包装。教学时应提供展开版伪代码。
- 对照关系：可与基础 sphere tracing、code-golf fractal、one-liner shader 对照；本例负责说明压缩到极限后 raymarch 还剩哪些结构。
