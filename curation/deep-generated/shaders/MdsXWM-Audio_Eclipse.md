# Audio Eclipse

```yaml
id: MdsXWM
name: Audio Eclipse
author: airtight
source_url: https://www.shadertoy.com/view/MdsXWM
local_folder: assets/love-top-1000/000115-MdsXWM-Audio_Eclipse
thumbnail: assets/love-top-1000/000115-MdsXWM-Audio_Eclipse/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_audio_eclipse_hsl_ring_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一个极简音频反应式日食光环。中央是纯黑圆盘，圆盘边缘外侧有一圈彩色辉光，颜色从黄绿、青蓝过渡到粉红。它没有复杂几何，也没有真实太阳大气模拟，重点是用很少的代码把音频频段变成一圈灯珠，再用黑圆遮住灯珠本体，只留下类似日冕的外侧光。

这个 shader 的价值在于“简单但结构清楚”。40 个点沿圆周排列，每个点读取音频纹理里的一个频率位置，点光强度由音量决定。最后加上黑色圆形遮罩，视觉上从“频谱灯环”变成“音频日食”。

它适合放在“频谱环与极简音频可视化”章节。对初学者来说，这是理解 Shadertoy 音频纹理最直接的案例之一：一个频段对应一个灯，一个灯对应圆上一段彩色辉光。

依赖输入：`iChannel0` 是 `music`，本地已拉取对应 mp3 资源。

## 代码理解

坐标先归一到以屏幕中心为原点的正方形空间：

```glsl
vec2 p = (fragCoord.xy - .5*iResolution.xy) / min(iResolution.x,iResolution.y);
```

常量决定灯的数量、半径和基础亮度：

```glsl
const float dots = 40.;
const float radius = .25;
const float brightness = 0.02;
```

主循环遍历 40 个灯。第 `i` 个灯从音频纹理横向位置 `i/dots` 读取音量：

```glsl
float vol = texture(iChannel0, vec2(i/dots, 0.0)).x;
float b = vol * brightness;
```

然后把灯放到圆周上：

```glsl
float x = radius*cos(2.*3.14*float(i)/dots);
float y = radius*sin(2.*3.14*float(i)/dots);
vec2 o = vec2(x,y);
```

颜色来自 `hsv2rgb`。色相使用 `(i + iTime*10.)/dots`，因此颜色沿圆周分布，并随时间整体转动。亮度不是画一个固定半径的小圆，而是使用反距离衰减：

```glsl
c += b / length(p-o) * dotCol;
```

这会天然产生向外扩散的柔光。最后的“日食”来自黑圆遮罩：

```glsl
float dist = distance(p, vec2(0));
c = c * smoothstep(0.26, 0.28, dist);
```

当像素在半径 0.26 内，颜色被压成 0；半径 0.28 外恢复原色。灯本身位于 `radius=.25` 附近，正好被遮住，只留下外侧溢出的辉光。这个小设计让非常普通的点光频谱瞬间有了“被遮挡的发光天体”质感。

## 重写简介

一个最小化的音频日食可视化。它把音乐频谱分成 40 个采样点，沿圆周放置 40 个彩色点光源；每个点的亮度由对应频段音量控制，颜色沿 HSV 色环分布并随时间旋转；最后用黑色圆盘遮住灯珠本体，只保留向外扩散的彩色辉光。

在学习地图里，它是“音频频谱到空间布局”的清晰入门案例。它不靠复杂算法，而靠一个强视觉隐喻：频谱灯环加圆形遮挡等于日食光环。

## 教学拆解

建议按四步读：

1. 先读音频采样。`texture(iChannel0, vec2(i/dots, 0.0)).x` 是频段到灯珠的映射。
2. 再读圆周布局。`cos/sin` 把一维频谱索引排成环。
3. 再读 `hsv2rgb`。色相随索引和时间变化，提供旋转彩虹。
4. 最后读黑圆遮罩。遮掉灯本体后，普通点光变成日冕。

练习时可以把 `dots` 改成 12、80 或 160，观察频谱分辨率和性能；把 `radius` 与遮罩半径错开，观察从灯珠环到日食环的视觉转变；也可以把圆周布局替换为螺旋或直线，理解音频数据和空间映射的关系。

## 可复用技巧

- 频谱的一维采样可以直接映射到圆周、螺旋、柱状图等几何布局。
- `b / length(p-o)` 是非常便宜的点光辉光写法。
- HSV 色相轮适合频谱类可视化，能让不同频段自然分区。
- 遮罩可以把简单图元转换成更有主题感的视觉符号。

## 局限

- 使用固定 40 个采样点，没有平滑频谱、节拍检测或动态范围压缩。
- 反距离亮度没有最小距离保护，局部可能过亮。
- 它只读取音乐纹理，不生成声音；视觉完全依赖外部音频资源。
- 日食圆盘是二维遮罩，不包含真实体积光、散射或镜头响应。
