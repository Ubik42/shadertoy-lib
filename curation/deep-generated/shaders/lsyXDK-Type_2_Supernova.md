# Type 2 Supernova

```yaml
id: lsyXDK
name: Type 2 Supernova
author: Duke
source_url: https://www.shadertoy.com/view/lsyXDK
local_folder: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova
thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_type2_supernova_volumetric_remnant
draft_source: curation/generated/shaders/lsyXDK-Type_2_Supernova.md
```

## 视觉判断

缩略图是橙红色超新星残骸/体积爆炸：中心有白热亮核，外圈是厚重的火焰状尘埃、丝状星云和暗部裂纹，背景是黑色星空。它不是天空大气散射，也不是普通云层；视觉主体是球形边界内的 volumetric explosion / supernova remnant。

原始标签包括：cloud, explosion, volumetric, nebula, supernova, dust, remnant, filament。

原始描述线索：Finally I found the time to finish this shader. It is a combination of [url=https://www.shadertoy.com/view/MdKXzc]Supernova remnant[/url] and [url=https://www.shadertoy.com/view/lsySzd]Volumetric explosion[/url] shaders.

本地没有生成 render sample，因此当前视觉判断以缩略图、metadata 和源码为准。后续若补样张，应采集默认视角和键盘 1/2/3 调整后的几组状态。

## 代码理解

这是单 Image pass 的体积爆炸 shader。`RaySphereIntersect` 先求相机射线与爆炸包围球的 near/far，让主循环只在球体内部采样，避免无效步进。`VolumetricExplosion` 把球形距离、纹理噪声、`fbm` 和 `SpiralNoiseC` 混合成带丝状涡旋的密度场，`map()` 再随时间缩放爆炸结构。

主循环沿射线累积密度、发光和吸收。`computeColor()` 根据密度与半径把内核、外壳和尘埃层染成黄白到橙红的渐变；iChannel0 参与基础噪声，iChannel2 扰动碎片/尘埃边缘。末尾叠加星空噪声，用 `ToneMapFilmicALU` 做 filmic tone mapping。iChannel1 是 keyboard，1/2/3 会改变视角/状态强度。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 2:texture /media/a/0a40562379b63dfb89227e6d172f39fdce9022cba76623f1054a2c83d6c0ba5d.png<br>0:texture /media/a/f735bee5b64ef98879dc618b016ecf7939a5756040c2cde21ccb15e69a6e1cfb.png<br>1:keyboard /presets/tex00.jpg | 0:4dfGRr |

## 重写简介

Type 2 Supernova 是一个单 pass 超新星残骸体积渲染。它用球形边界限制 raymarch 范围，在包围球内部用噪声、fBM 和 spiral noise 生成爆炸密度，再沿射线累积发光、吸收、尘埃边缘和 filmic tone mapping，形成橙红色超新星/星云 remnant。

## 可复用技巧

- 先用包围球裁剪 raymarch 范围，是体积爆炸/星云类 shader 的基础优化。
- Spiral noise 适合制造丝状、卷曲、放射性的星云尘埃结构。
- 半径与密度一起调色，可以让中心白热、外层橙红、暗部尘埃同时成立。
- 单 pass 体积效果也能保留键盘预设，用少量状态切换不同镜头/强度。

## 局限

- 当前缺本地 render sample，视觉证据来自缩略图和源码；后续应补默认帧和键盘状态样张。
- 这是经验式体积爆炸，不是物理超新星模拟；密度、颜色和发光都以视觉控制为主。
- 依赖两张噪声/扰动纹理，移植时需要替换对应随机纹理输入。
- thumbnail: assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg

## 后续复查重点

- 打开本地预览确认缩略图和实时画面的主要差异。
- 阅读最长或最关键的 GLSL pass，补充核心函数、坐标空间和采样路径。
- 判断它更适合作为视觉参考、算法参考还是工程结构参考。

## 二次复查记录

复查日期：2026-07-03

- 结构确认：这是单 Image pass 的超新星/星云体积渲染，视觉分类以 space、volumetric、explosion、nebula、filament 为主。
- 关键实现：`VolumetricExplosion` 把球体距离、3D noise 和 `SpiralNoiseC` 组合成爆炸密度场；`RaySphereIntersect` 先限制射线只在爆炸包围球内行进，然后主循环沿射线采样 `map(pos)`，把密度、发光、吸收和颜色逐步累积。
- 纹理与交互：`noise` 使用 iChannel0 纹理，循环中还用 iChannel2 给碎片/尘埃边缘做扰动；iChannel1 是 keyboard，1/2/3 会修改 `key`，用于调节视角/状态强度。末尾 `ToneMapFilmicALU` 做 filmic tone mapping，并叠加星空噪声。
- 学习价值：适合作为“球形边界内体积爆炸”的标准参考。后续做超新星、爆炸尘埃、星云 remnant、filament 亮边和 volumetric glow 时优先索引。

## 质量审计记录

- 审计日期：2026-07-08
- 视觉证据：缩略图是橙红超新星残骸和黑色星空背景，不是大气散射或普通云层；旧机器草稿里的 cloud/atmosphere 口径会误导主分类。
- 分类结论：视觉主分类应是“宇宙与科幻 / 能量场_激光_等离子”或星云/爆炸分支，学习主章节“星空、星云、行星与宇宙尺度”正确。
- 源码证据：`RaySphereIntersect` 裁剪球形体积，`VolumetricExplosion` 组合球体距离、纹理噪声、`fbm` 和 `SpiralNoiseC`，主循环累积密度/发光/吸收，`computeColor` 控制半径颜色，`ToneMapFilmicALU` 做最终调色。
- 运行能力：单 Image pass，依赖 keyboard 和两张 texture；没有模型、sound、musicstream、video 或 volume。当前缺本地 render sample，应补几张键盘状态下的体积爆炸截图。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/lsyXDK-Type_2_Supernova.md`
- Local folder: `assets/love-top-1000/000143-lsyXDK-Type_2_Supernova`
- Thumbnail: `assets/love-top-1000/000143-lsyXDK-Type_2_Supernova/thumbnail.jpg`
