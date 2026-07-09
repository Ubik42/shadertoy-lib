# SDF Texture Font

```yaml
id: llcXRl
name: SDF Texture Font
author: otaviogood
source_url: https://www.shadertoy.com/view/llcXRl
local_folder: assets/love-top-1000/000114-llcXRl-SDF_Texture_Font
thumbnail: assets/love-top-1000/000114-llcXRl-SDF_Texture_Font/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_sdf_texture_font_cc0
draft_source: curation/generated/shaders/llcXRl-SDF_Texture_Font.md
```

## 视觉判断

画面是一个 SDF 字体纹理演示：一整页字符图集先在屏幕上短暂显示，随后转成三维场景中的厚字体/符号墙，中间用黄色字拼出 `TexFont`。整体像把 UI 字体 atlas 当成可 raymarch 的实体材料来展示，而不是普通 2D 文本贴图。

原始标签包括：font, texfont, fontpage。原始描述说明它演示新的 font texture 用法。

## 代码理解

这是单 Image pass。`iChannel0` 是字体纹理，`iChannel1` 是 cubemap 反射环境。源码注释明确说明字体纹理通道含义：R 是普通抗锯齿字体，G/B 是距离场梯度，A 是 distance field。

核心路径是 `SampleFontTex()`、`DistanceToObject()` 和 `RayTrace()`。`SampleFontTex()` 把局部字符格坐标映射到 16x16 字体 atlas，并特殊替换中间一行字符来拼出 `TexFont`。`DistanceToObject()` 读取 alpha 距离场，并与一个厚度 box 做 `matmax` 交集，形成可 raymarch 的挤出文字。`RayTrace()` 建立绕场景缓慢摆动的相机，最多 march 160 步；命中后用 SDF 差分法估 normal，但在字体边缘会改用纹理 G/B 梯度来获得更平滑的侧面法线。

材质很直接：普通字体是偏蓝灰色，中间 `TexFont` 字样是黄色；反射来自 cubemap，最后 `sqrt()` 做近似 gamma。作者还在注释里说明，因为每个字符格之间的距离场不连续，斜视角下边缘可能有瑕疵，要彻底修复需要在字符边界暂停 raymarch。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/08b42b43ae9d3c0605da11d0eac86618ea888e62cdd9518ee8b9097488b31560.png`<br>1:cubemap `/media/a/585f9546c092f53ded45332b343144396c0b2d70d9965f585ebc172080d8aa58.jpg` | 0:4dfGRr |

## 重写简介

一个高价值的 SDF 字体参考。它不是只把字体贴到平面上，而是把字体 atlas 的 alpha distance field 用作三维距离函数，再把 G/B 梯度当成边缘法线修正。适合作为“字体贴图如何进入 raymarch 几何”的学习样例。

## 可复用技巧

- 字体 atlas 可以同时存储 coverage、distance 和梯度，分别服务 2D 显示、3D raymarch 和 normal 修正。
- 用 SDF 与 box 求交可以快速得到有厚度的挤出文字。
- 对字体边缘用纹理梯度替代空间差分 normal，可以减少低精度距离场带来的毛边。
- 第一秒展示 atlas，随后展示三维效果，是很适合教学/调试的呈现节奏。

## 局限

- 字符格之间的距离场不连续，斜角观察时会出现边缘伪影。
- 示例固定为 16x16 atlas 和 Latin-1/常用符号集合，换字体资源时要同步调整索引。
- 授权为 CC0，适合复用代码思想和本地实验，但仍应保留来源记录。

## 后续复查重点

- 用本地 viewer 做一组截图：atlas 初始展示、三维字墙、斜角边缘伪影。
- 把它和普通 bitmap 字体、MSDF 字体条目做对比，整理“字体在 shader 中的三种用法”。
- 检查前端索引是否能按 `font`、`SDF`、`distance field text` 检索到该条。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/llcXRl-SDF_Texture_Font.md`
- Local folder: `assets/love-top-1000/000114-llcXRl-SDF_Texture_Font`
- Thumbnail: `assets/love-top-1000/000114-llcXRl-SDF_Texture_Font/thumbnail.jpg`

## 二次复查记录

### 学习定位

这个 shader 应该放在“SDF 字体纹理 / 字体 atlas 进入 3D raymarch”这一类。它不是普通 2D 字体显示，而是把字体纹理的 alpha distance field 当成三维距离函数，并用 G/B 梯度修正字体边缘法线。

### 源码确认

源码注释明确说明：R 通道是普通抗锯齿字体，G/B 是 distance field 的 x/y 梯度，A 是 distance field。`SampleFontTex(uv)` 负责 16x16 atlas 采样，并把中间一行字符替换成 `TexFont`。`DistanceToObject(p)` 读取 alpha 距离场，再和厚度 box 做交集，形成可 march 的挤出字体。

`RayTrace` 最多 march 160 步。命中后先用 `DistanceToObject` 的空间差分求法线；如果材质标记处在字体边缘，则读取 `SampleFontTex(pos.xy)` 的 G/B 梯度替换法线，让低精度距离场侧面更平滑。材质上普通字符偏蓝灰，中间 `TexFont` 为黄色，cubemap 提供反射。

### 和相邻案例的区别

它和 `Easy Text in Shaders`、`Sprite Sheet Text Rendering` 都属于字体主题，但这条强调字体纹理作为几何距离场；前两者强调文本书写与 SDF 字形 mask。它适合放在“字体从 2D UI 到 3D 几何”的桥接位置。

### 学习建议

读它时先看第一秒 atlas 展示，再看三维字墙。复用时要注意字符格之间 distance field 不连续，斜视角可能露出伪影；如果要做高质量字墙，需要在字符边界或 atlas tile 边界处理 marching 连续性。

## 质量审计记录

- 分类确认：保持在 `systems.shader-app-game-ui` 下合理，教学书里应细分为“SDF 字体纹理 / 字体 atlas 几何化”。它不是普通 2D 文本渲染。
- 技术可信度：现有分析准确引用了纹理通道含义、`SampleFontTex`、`DistanceToObject`、厚度 box 和 G/B 梯度法线修正。需要继续标明 tile 不连续带来的斜角伪影。
- 学习价值：适合作为字体章节里的中高级桥接案例。它让读者看到同一张 font atlas 可以服务 coverage、distance field、normal 修正和 3D 挤出文字。
- 对照关系：可和 `Easy Text in Shaders`、`Sprite Sheet Text Rendering`、`Numbers` 对照。它负责讲“字体纹理作为三维距离场”，其它条目负责讲宏文本、sprite atlas 文本或纯程序数字。
