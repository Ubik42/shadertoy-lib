# Decodering

```yaml
id: cdKBWG
name: Decodering
author: leon
source_url: https://www.shadertoy.com/view/cdKBWG
local_folder: assets/love-top-1000/000116-cdKBWG-Decodering
thumbnail: assets/love-top-1000/000116-cdKBWG-Decodering/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_perspective_font_atlas_code_wall_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一面倾斜透视的字符墙：黑底上密集排布大小一致的白色字母、数字和符号，其中部分格子被青、紫、橙、绿等高饱和色块点亮。左侧远处字符密度更高，右侧近处格子更大，整体有类似数据面板、Ikeda 式信息噪声和 Evangelion UI 的感觉。

它不是纯程序字体，而是字体图集采样。shader 把屏幕划成 16x16 字符格，用随机 hash 为每个格子选择图集里的字符，再对整张网格做透视变换和列滚动。它的强项是“信息墙”的节奏：大量小字符提供背景噪声，少量彩色块提供视觉锚点，透视角度让二维字符网格变成空间界面。

这个 shader 适合放在“字体图集与数据墙”章节。它说明当字体本身来自图集时，shader 的主要工作不是画字形，而是控制格子、字符选择、滚动节奏、透视和配色。

依赖输入：`iChannel0` 是字体图集纹理，采样器开启 mipmap、repeat、vflip。

## 代码理解

坐标先从像素变成以屏幕中心为原点的归一化平面：

```glsl
vec2 p = (pixel-iResolution.xy/2.)/iResolution.y;
```

然后把它升成 `vec3 q=vec3(p,1)`，用 `erot` 绕 `(1,1,1)` 轴旋转，再做透视除法：

```glsl
q = erot(q, vec3(1,1,1), -.5);
p = q.xy / q.z;
```

这一步把普通二维字符平面变成倾斜空间面。`q.z` 后面还用于 `textureLod`，让远处/近处选择不同 mip 层，避免透视下字符过度闪烁。

网格大小固定为 16：

```glsl
float grid = 16.;
vec2 cell = floor(p*grid);
```

`cell` 是当前字符格坐标。画面整体向上滚动：

```glsl
p.y += iTime*.1;
```

每一列还有独立动画。`hash11(cell.x)` 决定这一列是否启用滚动遮罩，`speed=40.*hash11(cell.x+75.)` 决定列速度：

```glsl
float mask = floor(iTime*hash11(cell.x));
mask = step(.5, sin(mask));
cell.y += floor(iTime*speed) * mask;
```

这样不同列会以不同节奏跳动，避免整面墙同步滚动。

字符选择使用 `hash22(cell)`。`rng.x` 和时间相乘后转成整数，再映射到图集中 145..194 这一段字符：

```glsl
int char = int(iTime * rng.x);
char = (char % 50)+145;
vec2 offset = vec2(char%grd, char/grd);
```

当前格子内部 uv 用 `mod(p,1./grid)` 得到，再加上图集偏移：

```glsl
p = mod(p, 1./grid);
p += offset/grid;
vec4 map = textureLod(iChannel0, p, 1.5/q.z);
```

最后有两种着色。普通格子直接输出 `map.r` 的灰度。彩色格子由 `rng.y` 和时间决定，颜色来自余弦调色板，再乘 `1.0-map.r`，因此在彩色块里字形和背景形成反相关系。

## 重写简介

一个透视字体图集数据墙 shader。它把屏幕投影到倾斜平面，按 16x16 网格划分字符格；每个格子用 hash 选择字体图集中的字符，每列有独立的跳动式滚动速度；少量格子根据随机值变成高饱和色块，其余格子保持白色字符。`textureLod` 使用透视深度控制 mip，帮助远处字符保持稳定。

在学习地图里，它是“字体图集驱动 UI 视觉”的案例。重点不是如何画字母，而是如何把字符格组织成有空间感、节奏感和信息密度的界面。

## 教学拆解

建议按五步读：

1. 先读 `erot` 和 `p=q.xy/q.z`。理解二维网格如何被倾斜成透视平面。
2. 再读 `floor(p*grid)`。字符墙的基本单位是 cell。
3. 再读列滚动。每列用 hash 得到独立速度和开关。
4. 再读字体图集采样。字符 id 被换算成图集偏移。
5. 最后读配色。彩色块不是随机噪点，而是和字符格绑定的强调层。

练习时可以把 `grid` 改成 8 或 32，观察信息密度；把 `erot` 关闭，比较平面墙和透视墙；也可以换字符范围，让图集里的不同符号区段成为主题。

## 可复用技巧

- 字体图集适合做高密度信息墙，shader 只负责选择和排布字符。
- 用 cell 坐标 hash 可以让每列或每格有稳定随机行为。
- 透视变换后的 `q.z` 可用于控制 `textureLod`，降低远处闪烁。
- 高饱和色块和白色字符混排，能快速建立数据界面节奏。
- 字符动画可用离散跳动而不是连续滑动，更像屏幕刷新。

## 局限

- 字形依赖外部图集，换资源会改变可用字符范围。
- 字符选择不是语义文本，只是随机符号墙。
- 透视是单平面投影，没有真实 3D 几何或遮挡。
- 彩色块逻辑偏视觉节奏，不代表可读的信息编码。

## 二次复查记录

### 学习定位

这个 shader 应该放在“字体图集数据墙 / 透视 UI 视觉”这一类。它不负责排版可读文本，而是把随机字符、列滚动、透视平面和高饱和色块组织成信息噪声界面。它的学习价值在于：字体图集可以作为视觉纹理系统，而不只是文字显示工具。

### 源码确认

主函数先把屏幕坐标变成中心归一化平面，再升成 `vec3 q = vec3(p, 1.)`，通过 `erot(q, vec3(1,1,1), -.5)` 旋转后做 `p = q.xy / q.z`，得到倾斜透视字符面。`p.y += iTime*.1` 提供整体滚动，`grid = 16.` 把平面切成字符格。

每列还有独立跳动：`hash11(cell.x)` 决定列遮罩，`speed = 40. * hash11(cell.x + 75.)` 决定列滚动速度。字符 id 来自 `hash22(cell)` 和时间，最终限定在 145 到 194 的图集区段。采样时 `textureLod(iChannel0, p, 1.5/q.z)` 用透视深度调 mip，减少远近尺度变化导致的闪烁。彩色块由 `sin(rng.y*6. + iTime)` 开关，并用余弦调色板乘 `1. - map.r`。

### 和相邻案例的区别

它和 `"Sprite Sheet" Text Rendering` 同样依赖字体图集，但一个是随机信息墙，一个是可读长文本；一个重视视觉节奏和空间感，一个重视编码和 SDF 字形边缘。学习时应把“字体图集采样”作为共同底层，把“语义文本”和“数据墙视觉”分成两条不同用法。

### 学习建议

读它时可以先关闭 `erot`，看纯平面字符网格；再恢复透视并观察 `q.z` 对 LOD 的作用；最后调 `grid` 和字符范围。这个案例很适合前端视觉系统参考，但如果需要真实可读信息，必须替换掉随机字符选择逻辑。

## 质量审计记录

- 分类确认：应归入 shader UI/字体图集/数据墙视觉章节。它不是可读文本排版，而是字符图集作为信息噪声和空间界面的使用。
- 技术可信度：现有分析准确覆盖透视平面、16x16 cell、列滚动、hash 字符选择、textureLod、彩色强调块和图集依赖。需要说明字符随机不承载语义。
- 学习价值：适合作为前端/科幻 UI 视觉参考。读者能学习如何通过格子、随机、滚动、透视和配色组织高密度信息感。
- 对照关系：可与 Digital Rain、font morph、Shadertext、Gameboy UI 对照；本例代表字体图集数据墙。
