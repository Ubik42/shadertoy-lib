# runes

```yaml
id: MsXSRn
name: runes
author: otaviogood
source_url: https://www.shadertoy.com/view/MsXSRn
local_folder: assets/love-top-1000/000130-MsXSRn-runes
thumbnail: assets/love-top-1000/000130-MsXSRn-runes/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_procedural_rune_line_font_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一块斑驳金属或石板，上面刻着多行符文。符文不是发光 UI 字，而像浅浅凿进表面的划痕：线条有暗边和高光，背景有锈迹/污渍纹理，字符排列成行但字形随机变化，整体接近幻想场景里的碑文或魔法文字。

它的重点是程序符号生成。shader 没有字体图集，而是为每个字符格随机生成 4 条线段，强制线段端点贴到上下左右边界之一，再吸附到 2x3 网格。这样每个 rune 都像由少量直线构成的可读符号，而不是完全随机涂鸦。

这个 shader 适合放在“程序字体与符号生成”章节。它说明如果目标不是标准字母，而是“像文字的符号系统”，可以用线段规则和随机种子生成无限多的伪字符。

依赖输入：`iChannel1` 是背景/随机纹理，`iChannel0` 是噪声纹理。纹理既提供背景质感，也提供跨 GPU 尽量稳定的随机数来源。

## 代码理解

`ThickLine` 是基础笔画函数。它计算点 `uv` 到线段 `posA-posB` 的最近距离，并用 `radiusInv` 转成线宽遮罩：

```glsl
float dotTemp = clamp(dot(uv - posB, dirN), 0.0, dirLen);
vec2 proj = dotTemp * dirN + posB;
float d1 = distance(uv, proj);
float finalGray = saturate(1.0 - d1 * radiusInv);
```

函数返回 `vec3(finalGray, derivative * finalGray)`。x 是线条灰度，yz 是到线段投影点的方向导数，后面用于制造刻痕光照。也就是说它不仅告诉你“哪里有线”，还保留了线边缘的局部方向。

`Rune(vec2 uv, vec2 seed)` 每个字符画 4 条笔画。每条笔画从纹理中取两个随机端点：

```glsl
vec2 posA = texture(iChannel1, floor(seed+0.5) / iChannelResolution[1].xy).xy;
vec2 posB = texture(iChannel1, floor(seed+1.5) / iChannelResolution[1].xy).xy;
```

为了让符文像字而不是杂线，代码做了三件约束：

1. 把随机端点 `fract(pos*128)` 扩散到 0..1。
2. 第 0/1/2/3 条线分别强制端点触碰下、右、左、上边界。
3. 把端点吸附到 `2x3` 网格中心。

```glsl
if (i == 0) posA.y = 0.0;
if (i == 1) posA.x = 0.999;
if (i == 2) posA.x = 0.0;
if (i == 3) posA.y = 0.999;
posA = (floor(posA * snaps) + 0.5) / snaps;
posB = (floor(posB * snaps) + 0.5) / snaps;
```

这套规则保证每个字符格大概率有上下左右的结构支撑，视觉上更像古文字。每条线调用 `ThickLine`，并保留灰度最高的那条线：

```glsl
if (tl.x > finalLine.x) finalLine = tl;
```

主函数里先采样背景纹理并平方做 gamma/对比调整。随后采样 `iChannel0` 噪声，让 uv 轻微扰动，使符文不那么机械。字符网格为 `uv*=16.0; uv.y*=0.8`，seed 是 `floor(uv)`。`mod(newSeed.y,2.0)` 会杀掉隔行符文，形成更有节奏的行距。

最终刻痕感来自：

```glsl
finalColor = saturate(finalColor * (1.0 - pow(finalLine.x, 0.55)*0.97))
           * (1.0 + saturate(-finalLine.z)*128.0);
```

`finalLine.x` 把笔画区域压暗，`finalLine.z` 的负方向被放大成高光，形成凹刻线条一侧亮、一侧暗的假法线效果。最后 `sqrt(finalColor)` 做输出 gamma。

## 重写简介

一个程序符文生成 shader。它把屏幕划成字符格，每格根据纹理随机种子生成 4 条吸附到 2x3 网格的线段，并强制线段触碰字符盒四边之一，使随机符号仍然像文字。线段函数同时返回灰度和局部导数，最终用灰度压暗背景、用导数制造刻痕高光，形成刻在旧金属/石板上的符文行。

在学习地图里，它是“伪文字系统”的好案例。它不需要完整字库，却能生成大量风格一致、看起来有语言感的符号。

## 教学拆解

建议按六步读：

1. 先读 `ThickLine`。点到线段距离是所有笔画的基础。
2. 再读返回值 yz。它不是普通颜色，而是刻痕方向信息。
3. 再读 `Rune` 的 4 条笔画循环。每个字符由少量线段组成。
4. 再读边界约束和 2x3 吸附。规则让随机线段变成“像字”的符号。
5. 再读主函数的网格和隔行。排版节奏来自 `floor(uv)` 和 `mod(row,2)`。
6. 最后读刻痕着色。压暗加单侧高光形成凹刻材质。

练习时可以把笔画数量从 4 改成 2 或 6，观察符号复杂度；把 `snaps` 改成 3x5，做更细的字形；也可以关闭导数高光，只看普通黑线和刻痕线的质感差别。

## 可复用技巧

- 伪文字可以用随机线段加端点约束生成。
- 端点吸附到小网格，可以让随机符号更像人造字形。
- 线段函数返回导数，能直接用于凹刻/浮雕光照。
- 隔行显示可以让密集符号墙更有排版呼吸。
- 使用纹理随机数能减少不同 GPU 对 hash 的差异。

## 局限

- 符文没有真实语义，只是视觉伪文字。
- 随机数依赖纹理采样，作者也提示跨 GPU 稳定性不是绝对保证。
- 字形只由直线段构成，不适合曲线书法或复杂字体。
- 凹刻效果是 2D 着色假象，没有真实几何位移。

## 二次复查记录

这个条目应放在“程序字体/伪文字系统”章节，而且可以作为可复用度很高的案例：源码标注 CC0，算法也相对独立。它不解决真实排版和字库问题，而是解决游戏、幻想碑文、魔法 UI 中常见的需求：生成大量“像文字但无语义”的一致风格符号。

教学重点是“随机必须被约束”。如果每个字符只是随机线段，画面会像乱划；本例强制四条笔画分别接触字符盒边界，并把端点吸附到 2x3 网格，因此每个 rune 都有上下左右支撑和人造字形感。这个思路可以推广到科幻文字、外星符号、地图标记和程序 logo。

`ThickLine` 返回导数信息也值得单独讲。它不只是输出线条 mask，还把点到线段投影方向带出来，用于凹刻高光。手册里可以把它和 bump/height field 联系起来：二维线条如果携带局部方向，也可以做出一侧亮、一侧暗的刻痕材质。

## 质量审计记录

审计结论：这是 CC0 的程序伪文字/符文生成高价值案例，应放在 systems.shader-app-game-ui / procedural glyphs and inscriptions 节点。它不需要字体图集，通过受约束的随机线段生成大量风格一致、像文字但无语义的符号。

教学拆解应强调“随机要被排版规则驯化”：`ThickLine()` 计算点到线段距离并返回 mask 与局部导数；`Rune()` 每个字符格生成 4 条线段，但强制端点接触上下左右边界之一，并吸附到 2x3 网格，因此随机线段变成有结构的字形。主函数用网格划分和隔行规则建立碑文排版，再用 mask 压暗背景、用导数制造单侧高光，形成凹刻材质。

质量边界：符文没有真实语义，纹理随机数也依赖输入纹理稳定性。手册中应把它连接到程序字体、幻想碑文、科幻 UI 和 2D height/bump 章节，作为资产生成思路而不是语言系统。
