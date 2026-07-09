# Wind Waker Ocean

```yaml
id: ltfGD7
name: Wind Waker Ocean
author: Polyflare
source_url: https://www.shadertoy.com/view/ltfGD7
local_folder: assets/love-top-1000/000121-ltfGD7-Wind_Waker_Ocean
thumbnail: assets/love-top-1000/000121-ltfGD7-Wind_Waker_Ocean/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_wind_waker_ocean_foam_pattern_deep
draft_source: manual_code_visual_review
```

## 视觉判断

画面是一片卡通化海面，蓝色水面延伸到浅青色天空，水面上铺满粗白泡沫网格。它非常接近游戏风格的海，而不是真实物理海面：没有复杂反射，没有细碎法线高光，主要靠平面透视、鲜明配色、重复泡沫图案和距离雾建立风格。

这个 shader 的独特亮点是水面泡沫完全由硬编码圆形图案生成。源码中 `waterlayer` 列出大量圆心和半径，把这些圆组合成 tile，再通过移动、扭曲和叠加形成 Wind Waker 式的白色水纹。它不是噪声海面，而是“图案设计驱动”的风格化海面。

它适合放在“风格化水面与程序图案”章节。对学习者来说，它说明游戏水面不一定要从波浪物理开始，也可以先从一个好看的平铺泡沫纹样和清晰配色开始。

它没有外部媒体依赖，所有泡沫和颜色都在 GLSL 中生成。

## 代码理解

水面是一个无限平面。相机位置固定在 `vec3(0,4,10)`，视线通过 `pixtoray` 和四元数旋转向下倾斜。开启 `ANIMATE_CAM` 时，相机和视线绕 y 轴缓慢旋转。海面交点来自射线和平面 `y=0`：

```glsl
const vec3 ocean = vec3(0.0, 1.0, 0.0);
float dist = -dot(cpos, ocean) / dot(cdir, ocean);
vec3 pos = cpos + dist * cdir;
```

如果 `dist` 为正且不太远，就渲染海面；否则渲染天空渐变。海面颜色由 `water(pos.xz,cdir)` 生成，再根据距离混入雾色：

```glsl
pix = mix(wat, FOG_COL, min(dist * 0.01, 1.0));
```

泡沫图案的核心是 `circ` 和 `waterlayer`。`circ` 在平铺 uv 中测试某个圆：

```glsl
c = abs(pos - c);
c = min(c, 1.0 - c);
return dot(c, c) < s ? -1.0 : 0.0;
```

`min(c,1.0-c)` 让圆跨 tile 边界时仍然连续。`waterlayer` 从 `ret=1.0` 开始，累加几十个不同圆心和半径的 `circ`，最后 `max(ret,0.0)`。这些圆来自外部 texture generator 的结果，但在 shader 中已经硬编码成常量。大量圆互相覆盖后形成类似不规则细胞边界的泡沫纹样。

`water(vec2 uv, vec3 cdir)` 先把世界 xz 坐标缩放成纹理 uv。若开启 `PARALLAX_WATER`，代码用视线方向和两个正弦高度场对 uv 做视差偏移：

```glsl
vec2 a = 0.025 * cdir.xz / cdir.y;
float h = sin(uv.x + iTime);
uv += a * h;
h = sin(0.841471 * uv.x - 0.540302 * uv.y + iTime);
uv += a * h;
```

这不是真实波面交点，但能让平面纹理随视角产生一点高度错觉。若开启 `DISTORT_WATER`，再用两组随时间滚动的 sin/cos 生成横向扭曲，让泡沫线条缓慢流动。

最终颜色由两次 `waterlayer` 控制：

```glsl
vec3 ret = mix(WATER_COL, WATER2_COL, waterlayer(uv + dist.xy));
ret = mix(ret, FOAM_COL, waterlayer(vec2(1.0) - uv - dist.yx));
```

第一层在两种蓝色之间变化，第二层把泡沫白色叠上去。第二层使用翻转 uv 和交叉扭曲，让白色泡沫与蓝色底纹不完全重合，画面更丰富。

抗锯齿通过 2x2 supersampling 实现。每个像素采样四个子像素再平均，这对于硬边泡沫图案很重要。

## 重写简介

一个 Wind Waker 风格的程序海面 shader。它用射线和平面求交得到海面坐标，用硬编码圆形 tile 生成不规则泡沫图案，再通过正弦视差、横向扭曲、双色水面、白色泡沫和距离雾构成卡通海面。所有视觉都来自程序常量和颜色，没有外部贴图。

在学习地图里，它是“风格化优先”的水体案例。它不追求海浪物理，而是用图案、配色、平面透视和雾完成游戏美术方向的水面。

## 教学拆解

建议按五步读：

1. 先读射线平面求交。确认海面只是 y=0 的无限平面。
2. 再读 `circ` 和 `waterlayer`。泡沫来自大量平铺圆形的组合。
3. 再读 `PARALLAX_WATER`。视线相关 uv 偏移提供伪高度感。
4. 再读 `DISTORT_WATER`。sin/cos 扭曲让图案流动。
5. 最后读雾和 supersampling。远处淡出和硬边抗锯齿决定成片质量。

练习时可以关闭 `DISTORT_WATER` 看静态 tile；再把泡沫颜色换成深色，检查图案结构；最后减少 `waterlayer` 里的圆数量，观察纹样密度如何影响风格。

## 可复用技巧

- 风格化水面可以从平面加程序泡沫开始。
- 大量硬编码圆形 tile 可以生成非噪声的图案化水纹。
- 视线方向参与 uv 偏移能提供廉价视差。
- 用两层不同 uv 的图案叠加，可以避免水纹过于机械。
- 硬边卡通图案需要 supersampling 或其他抗锯齿处理。

## 局限

- 海面是平面，没有真实波面几何和法线反射。
- 泡沫来自硬编码图案，修改风格需要重新生成或手调圆形列表。
- 没有天空反射、物体交互、岸边浪花或深度变化。
- 视差只是 uv 偏移，不能替代真实波浪高度场。

## 二次复查记录

### 学习定位

这个条目应放在“风格化水体”而不是“物理海洋”章节。它展示的是游戏美术方向的水面构造：先有清晰平面透视和颜色，再用程序 tile 泡沫、扭曲、视差和雾营造风格，不依赖高度谱、FFT 或真实反射。

### 源码确认

源码中海面交点来自射线与 `y=0` 平面求交。`waterlayer` 用大量硬编码圆形在 tile 空间里相减，`circ` 通过 `min(c, 1.0-c)` 保持跨 tile 连续。`PARALLAX_WATER` 用视线方向 `cdir.xz/cdir.y` 和两组正弦高度偏移 uv，`DISTORT_WATER` 用滚动 sin/cos 做横向扰动。最终两次 `waterlayer` 分别控制双色水面和白色泡沫，2x2 supersampling 负责硬边抗锯齿。

### 和相邻案例的区别

它与 `Seascape` 或波浪 raymarch 类案例的差异是没有真实波面法线和反射，画面成立依赖图案设计。它与 `desert` 都是平面/地表题材，但沙漠的核心是高度函数求交，Wind Waker Ocean 的核心是平面上的程序纹样和风格化调色。

### 学习建议

实践时先关闭 `DISTORT_WATER` 和 `PARALLAX_WATER`，只看静态 `waterlayer` tile；再逐项恢复扭曲和视差，观察它们怎样把平铺图案变成流动水面。教学中可以让学习者替换 `waterlayer` 的圆形列表，体会图案密度比物理公式更直接影响风格。

## 质量审计记录

- 分类确认：应归入自然水体/风格化图案水面。它不是物理海浪算法，而是平面求交、程序泡沫 tile、扭曲和雾构成的游戏美术水面。
- 技术可信度：已有分析准确说明射线平面求交、硬编码圆形泡沫、tile 连续、视差 uv 偏移、双层水纹和 supersampling。需要强调无外部贴图但图案常量高度手工。
- 学习价值：适合说明风格化水面可以先从图案设计开始。学习者能区分“好看的水纹规则”和“真实波浪物理”两条路线。
- 对照关系：可与 `Seascape`、fast ocean、2D water filter 和 toon/NPR 水体对照；本例负责程序图案驱动的卡通海。
