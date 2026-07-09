# Terrian

```yaml
id: Xd3fR7
name: Terrian
author: EvilRyu
source_url: https://www.shadertoy.com/view/Xd3fR7
local_folder: assets/love-top-1000/000120-Xd3fR7-Terrian
thumbnail: assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_terrian_feedback_cc_by_nc_sa
draft_source: curation/generated/shaders/Xd3fR7-Terrian.md
```

## 视觉判断

这是一个雪山峡谷与水面的自然景观 shader。缩略图呈现远山、峡谷、水面反射和偏冷的天空光，整体更接近“程序地形风景”而不是单纯海面或云层。画面看起来稳定，重点在地形高度、材质分层、水面交界和远景雾化。

它适合归入“山地地形”“程序水面”“自然场景合成”“iq/Shane 风格景观”参考组。对人类学习来说，它是一个比较完整的中型自然场景：从高度场、求交、法线、水面、阴影、天空到 vignette 都有覆盖。

原始标签：fbm, cloud, water, terrian。

## 代码理解

核心渲染在 Buffer A，Image pass 只采样 Buffer A 并做轻量 vignette。源码注释标注为 CC BY-NC-SA 3.0，并提到受 iq 的 Rainforest 和 Shane 的 Dry Rocky Gorge 启发。

地形部分由 `noise()`、`cloud()`、`terrian()` 和 `terrian_normal()` 组成，`march_terrian()` 使用 Nimitz 风格的 log-bisection tracing 来找高度场交点，比简单固定步长更稳定。材质上通过高度、坡度和纹理采样混合植被、岩石和雪，`bump_mapping()`/`texcube()` 提供局部细节。

水面由 `water()`、`water_normal()` 和 `intersect_water()` 处理。命中水面后，代码会计算反射、折射、泡沫或水体颜色，并和地形、天空混合。`terrian_shadow()` 提供地形遮挡，天空和雾化部分继承了 iq Rainforest 一类的远景处理思路。

Buffer A 里还保留了可选 AA/上一帧摄像机缓存逻辑，但当前宏配置下主要表现为单帧渲染。Image pass 不改变空间结构，只负责最终屏幕调色。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8` | 0: `4dfGRr` |
| Buffer A | buffer | `buffer_a.glsl` | 1: texture `3871...90f0.jpg`<br>0: self buffer `4dXGR8` | 0: `4dXGR8` |

## 重写简介

Terrian 是一个程序雪山峡谷与水面场景。Buffer A 里完成高度场地形追踪、雪线/岩石/植被材质、水面反射折射、地形阴影和天空雾化，Image pass 只做最终取样和暗角。适合作为“山地高度场”“水面交界”“自然场景材质分层”的中型学习样本。

## 可复用技巧

- 高度场地形可用 log-bisection tracing 提高交点稳定性。
- 地形材质不要只看高度，也要结合坡度、法线、纹理和雪线。
- 水面单独求交后再与地形/天空合成，结构比把水写进同一个高度场清楚。
- 远景雾、天空光和 vignette 能显著提高程序地形的空间感。
- 自反馈 buffer 可以为 AA 或摄像机历史状态预留位置，即使当前版本未完全启用。

## 局限

- 复用受 CC BY-NC-SA 3.0 约束，商业或闭源场景需要谨慎。
- `Terrian` 标题拼写保留原作，不代表通用术语。
- 场景是固定自然镜头，不是可自由编辑的大型地形系统。
- 代码综合了多个经典景观 shader 思路，作为学习样本很好，直接复制需保留来源和许可判断。

## 二次复查记录

Terrian 应放在“height-field 自然景观 + 水面合成”的学习分支，并可作为 `Sphere FBM Terrain` 的对照。它不是三维 SDF 体积地形，而是经典高度场：`terrian(vec2 p)` 用多 octave noise 生成高度，`march_terrian` 沿射线寻找 `p.y - terrian(p.xz)` 的零点。它能表现山谷、雪线和水面，但不表达真正悬垂洞穴。

`march_terrian` 的 log-bisection tracing 是重点。远离地表时根据高度差加速推进，靠近或跨过地表符号变化时进入 6 次二分，得到稳定交点。相比固定步进，它更适合大尺度山地；相比 SDF sphere tracing，它依赖“高度场只有一个高度”的前提。

水面是单独求交的平面/波面系统：`intersect_water` 先求水面距离，`water` 用噪声生成波形，`water_normal` 给反射/折射法线。主渲染先得到水面 `t0` 和地形 `t1`，如果水在地形前就调用 `render_water`；水中再追一次反射方向地形，并把地形折射色、天空反射、Fresnel 和高光混合。这种结构比把水写进地形高度函数更清晰。

材质层次来自高度、坡度、纹理和雪/植被概率：`terrian_material` 用 triplanar `texcube` 和法线高度混合植被与岩石，`bump_mapping` 增加局部粗糙，`terrian_shadow` 提供太阳遮挡，`render_sky` 与雾化补远景空间。教学上它适合做“中型自然场景的完整流水线”：高度场 -> 交点 -> 法线/材质 -> 水面 -> 天空雾 -> vignette。

## 后续复查重点

- 二次深读可重点拆 `march_terrian()`、水面求交和材质混合。
- 可作为“地形 + 水面 + 雪线”的基准参考，和 Seascape、Dry Rocky Gorge、Mountains & Lakes 对照学习。
- 如果后续本地预览出现差异，先检查自反馈 buffer 初始化和 AA 宏。
- 教学书中应与 `Sphere FBM Terrain` 对照：height-field 稳定易控，SDF terrain 体积感更强但成本更高。

## 质量审计记录

- 分类确认：应放在自然地形/中型 height-field 景观章节，同时挂接水面合成。它不是通用地形编辑系统，也不是纯水体 shader。
- 技术可信度：现有分析准确覆盖 log-bisection heightfield tracing、雪线/岩石/植被材质、水面反射折射、地形阴影、天空雾和自反馈 buffer 位置。需保留 CC BY-NC-SA 3.0 许可提示。
- 学习价值：适合作为自然场景中级样本。读者能学习从地形高度到水面、材质层、天空雾化的完整但仍可拆解的 pipeline。
- 对照关系：可与 desert、Foggy Mountains、Seascape、Dry Rocky Gorge 和 Sphere FBM Terrain 对照；本例负责 height-field 景观与水面交界。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/Xd3fR7-Terrian.md`
- Local folder: `assets/love-top-1000/000120-Xd3fR7-Terrian`
- Thumbnail: `assets/love-top-1000/000120-Xd3fR7-Terrian/thumbnail.jpg`
