# Digital Rain

```yaml
id: ldccW4
name: Digital Rain
author: WillKirkby
source_url: https://www.shadertoy.com/view/ldccW4
local_folder: assets/love-top-1000/000121-ldccW4-Digital_Rain
thumbnail: assets/love-top-1000/000121-ldccW4-Digital_Rain/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_matrix_font_atlas_rain_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是典型 Matrix digital rain：黑底上大量绿色字符纵向下落，部分字符更亮，远处暗列形成背景，近处亮字符像雨滴头部。整体没有复杂后处理，但通过列速度差、亮度衰减和随机字符选择，已经能形成非常清楚的数字雨效果。

这个 shader 极短，适合教学。它把数字雨拆成两个函数：`text` 决定“当前像素是不是某个字符的笔画”，`rain` 决定“这一列在当前时间的绿色亮度”。最后两者相乘，字体图集提供形状，列亮度函数提供下落和尾迹。

它适合放在“字符雨与字体图集”章节。和 `Decodering` 相比，它没有透视数据墙，而是更纯粹地展示如何按列组织字符、速度和亮度衰减。

依赖输入：`iChannel0` 是字体图集；`iChannel1` 是随机/噪声纹理，用于为字符格选择随机字形。

## 代码理解

`text(vec2 fragCoord)` 先把屏幕像素划成 16x16 的字符格：

```glsl
vec2 uv = mod(fragCoord.xy, 16.) * .0625;
vec2 block = fragCoord*.0625 - uv;
```

`uv` 是当前像素在字符格内部的 0..1 坐标，`block` 是格子位置。`uv = uv*.8+.1` 会把字符放大一点并留出边距，让每个字符不完全贴满格子。

字符随机选择来自 `iChannel1`：

```glsl
uv += floor(texture(iChannel1, block/iChannelResolution[1].xy + iTime*.002).xy * 16.);
uv *= .0625;
uv.x = -uv.x;
return texture(iChannel0, uv).r;
```

随机纹理输出的 xy 被乘 16 再 floor，得到字体图集中某个 16x16 tile 的坐标。加到格内 uv 后再乘 `.0625`，就变成图集采样坐标。`uv.x=-uv.x` 用来水平翻转字形，匹配图集朝向或营造镜像字符感。

`rain(vec2 fragCoord)` 只关心列。先把 x 锁到 16 像素列宽：

```glsl
fragCoord.x -= mod(fragCoord.x, 16.);
```

每列的相位和速度都来自 x 的 sin/cos：

```glsl
float offset = sin(fragCoord.x*15.);
float speed = cos(fragCoord.x*3.)*.3+.7;
float y = fract(fragCoord.y/iResolution.y + iTime*speed + offset);
```

`y` 是这一列当前像素在下落周期中的位置。颜色为：

```glsl
return vec3(.1,1,.35) / (y*20.);
```

当 `y` 很小，亮度很高，形成雨滴头部；随着 y 增大，亮度按反比衰减，形成尾迹。最终：

```glsl
fragColor = vec4(text(fragCoord)*rain(fragCoord),1.0);
```

字符笔画遮罩乘绿色列亮度，就得到数字雨。

## 重写简介

一个最小 Matrix 数字雨 shader。它用 16 像素网格采样字体图集，每个字符格从噪声纹理中选择随机字形；同时按列计算独立速度、相位和纵向亮度衰减。字体遮罩与绿色雨列亮度相乘，形成黑底上不断下落的字符雨。

在学习地图里，它是“文本图集 + 列动画”的入门案例。读懂这份代码后，学习者可以把同样结构扩展到更复杂的字符雨：亮头、尾迹、列深度、随机闪烁、颜色分层和后处理 glow。

## 教学拆解

建议按四步读：

1. 先读 `text` 里的 16 像素格。字符显示就是格内 uv 加图集 tile 偏移。
2. 再读随机纹理。它为每个 block 提供稳定但随时间慢变的字符 id。
3. 再读 `rain`。列相位、列速度和 `1/y` 亮度衰减制造下落。
4. 最后读乘法合成。字符形状和雨列亮度是两个独立控制层。

练习时可以把字符格从 16 改成 12 或 24，观察密度；把 `1/(y*20)` 改成 `exp(-y*8)`，比较尾迹；也可以给不同列加入深度权重，让背景列更暗。

## 可复用技巧

- 数字雨可以拆成“字体遮罩”和“列亮度函数”。
- 用噪声纹理选择字体 tile，比手写字符生成更短。
- 每列独立速度和相位能快速避免同步感。
- 反比亮度衰减能做出亮头和尾巴。
- 先锁定 x 到列宽，再计算动画，是列式 UI 效果的常见模式。

## 局限

- 字符完全依赖字体图集和随机纹理。
- 没有多层景深、模糊、bloom 或屏幕后处理。
- 亮度函数在 `y` 接近 0 时可能非常亮，依赖显示范围裁剪。
- 字符内容随机，不表达真实文本。

## 二次复查记录

### 学习定位

这个 shader 应该放在“字体图集字符雨 / 列式 UI 动画”这一类。它是 Matrix rain 的最小可读实现：字符形状和下落亮度完全分离，`text` 只负责图集采样，`rain` 只负责每列速度、相位和尾迹亮度。

### 源码确认

`text(fragCoord)` 把屏幕按 16 像素切成字符格。`mod(fragCoord.xy, 16.)*.0625` 是格内 uv，`fragCoord*.0625 - uv` 是 block 坐标。字符 id 来自 `iChannel1` 随机纹理，乘 16 后 `floor` 得到 16x16 字体图集 tile，再加回格内 uv 去采 `iChannel0`。`uv.x = -uv.x` 做水平翻转。

`rain(fragCoord)` 先把 x 锁到 16 像素列宽，再用 `sin(fragCoord.x*15.)` 和 `cos(fragCoord.x*3.)` 为每列生成相位和速度。`y = fract(fragCoord.y/iResolution.y + iTime*speed + offset)` 是列内下落周期，颜色 `vec3(.1,1,.35)/(y*20.)` 形成亮头和尾迹。最后 `text * rain` 把字符 mask 乘到绿色列亮度上。

### 和相邻案例的区别

它和 `Decodering` 同样用字体图集，但这里没有透视平面和高饱和数据墙，只保留最核心的列式字符动画。它也比 `"Sprite Sheet" Text Rendering` 更偏视觉滤镜，不承载可读文本。

### 学习建议

读它时可以先让 `text` 恒为 1，只看列亮度；再恢复字体图集。扩展时优先加三层：列深度权重、亮头 bloom、尾迹指数衰减。这样能从极短 demo 逐步走向可用的 Matrix rain 组件。

## 质量审计记录

- 分类确认：应放在 shader 应用/UI/字体图集动画章节。它的主体是字符图集 mask 与列式雨滴亮度函数的乘法合成。
- 技术可信度：已有分析准确覆盖 16 像素字符格、随机纹理选 tile、列相位/速度、`1/y` 尾迹亮度和最终乘法合成。需要记录字体图集与随机纹理是必要输入。
- 学习价值：适合作为 Matrix rain 最小实现。学习者能先掌握列动画和图集采样，再扩展景深、bloom、层次和可读文本。
- 对照关系：可与 `Decodering`、`Gameboy`、程序字体和 CRT 文本案例对照；本例代表图集驱动的随机字符视觉。
