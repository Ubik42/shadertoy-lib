# Paroi Jaune

```yaml
id: XdycWG
name: Paroi Jaune
author: XT95
source_url: https://www.shadertoy.com/view/XdycWG
local_folder: assets/love-top-1000/000116-XdycWG-Paroi_Jaune
thumbnail: assets/love-top-1000/000116-XdycWG-Paroi_Jaune/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_paroi_jaune_multi_buffer_cc_by_nc_sa
draft_source: curation/generated/shaders/XdycWG-Paroi_Jaune.md
```

## 视觉判断

这是一个黄色岩壁/山体近景 shader，画面有强烈景深、bloom 和云雾遮挡。缩略图的主体是被暖黄色光照照亮的粗糙岩面，远处有云和天空，整体更像“电影感地貌特写”而不是完整可漫游地形。视觉关键词是岩壁噪声导数、粗糙 displacement、云层投影、景深和 ACES 调色。

适合放入“岩石材质”“噪声导数地形”“云影/体积云”“多 pass 后处理”参考组。对学习者来说，它的价值在于展示导数噪声如何同时服务高度形变、法线细节和材质粗糙度。

原始标签：raymarching, noise, terrain, sdf, clouds。

## 代码理解

工程由 Common、Buffer A、Buffer B、Buffer C、Image 组成。源码头部标注作者 anatole duprat / XT95 2018，许可为 CC BY-NC-SA 3.0，并提示该 shader 很慢，必要时可以关闭 Buffer A 里的 clouds。

Common 提供 `noise()`/`noised()`、hash、半球随机方向、`tex3D()`、`bumpMapping()` 和 ACES/filmic tone mapping 等基础工具。这里的重点是 `noised()` 返回噪声及导数，让后续 displacement 可以更自然地影响岩面法线。

Buffer A 是主渲染层。`displacement(p)` 使用导数 FBM 生成大尺度岩壁起伏，`map(p)` 近似为 `p.y*.5 + displacement(p*.1)*10.3` 的地形/墙面距离。`ENABLE_CLOUDS` 和 `ENABLE_CLOUDS_SHADOWING` 控制体积云和云影。主相机固定在 `ro=vec3(-1,4.5,182)` 附近，raymarch 约 128 步，在命中后计算 AO、soft shadow、bump mapping、sky color 和云层混合，并把颜色和 circle-of-confusion alpha 写出。

Buffer B 和 Buffer C 分别做横向/纵向 bloom blur。Image pass 根据 Buffer A 的 alpha 做 `farBlur()` 景深，再叠加 Buffer C 的 bloom、vignette 和 ACES tone mapping。它的多 pass 并不是为了反馈模拟，而是为“主渲染 + 可控后处理”服务。

Pass 结构：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0: buffer `4dXGR8`<br>1: buffer `4sXGR8` | 0: `4dfGRr` |
| Common | common | `common.glsl` | - | - |
| Buffer A | buffer | `buffer_a.glsl` | 0: texture `1f7d...99db.jpg`<br>1: self buffer `4dXGR8` | 0: `4dXGR8` |
| Buffer B | buffer | `buffer_b.glsl` | 0: buffer `4dXGR8` | 0: `XsXGR8` |
| Buffer C | buffer | `buffer_c.glsl` | 0: buffer `XsXGR8` | 0: `4sXGR8` |

## 重写简介

Paroi Jaune 是一个黄色岩壁/地貌特写 shader。主 pass 使用噪声导数和 displacement 塑造粗糙岩面，并叠加云层、云影、AO、软阴影和 bump mapping；后续 pass 做 bloom、景深、vignette 与 ACES 调色。适合作为“导数噪声岩石”“景深地貌”“多 pass 后处理”的参考。

## 可复用技巧

- 用噪声导数生成 displacement，同时辅助法线和材质粗糙感。
- 主 pass 输出 circle-of-confusion alpha，后处理 pass 可据此做景深。
- 体积云可以在主渲染阶段混合，也可以用开关控制性能成本。
- bloom 分成横向和纵向两层，结构简单且便于调整半径。
- ACES/filmic tone mapping 能让暖黄色岩壁和高光更稳定。

## 局限

- 复用受 CC BY-NC-SA 3.0 约束。
- 性能成本偏高，云层、云影、128 步 raymarch 和后处理叠加后不适合低端设备。
- 镜头固定，适合作为岩壁风格样本，不是完整开放地形系统。
- 如果关闭云层，画面构图和阴影气氛会明显变化。

## 二次复查记录

Paroi Jaune 应放在“电影感地貌特写 + 多 pass 镜头后期”的分支。它不是开放世界地形，也不是物理反馈模拟；它更像一个固定镜头下的岩壁摄影练习：主 pass 负责岩面、云影、AO 和材质，后续 pass 专门负责 bloom、景深和调色。

最值得学习的是导数噪声在岩石中的用法。Common 里的 `noised()` 能返回噪声和导数，Buffer A 的 `displacement` 反复累加导数噪声生成黄色岩壁起伏，`map` 近似为 `p.y * .5 + displacement(p*.1) * 10.3`。这让岩面不是高度图平铺，而是拥有方向性、粗糙度和可被法线/bump 继续利用的结构。

云层和后期共同决定画面气氛。`ENABLE_CLOUDS` 下，主 pass 会在 raymarch 命中和 sky 之间混合体积云，云影也参与光照；Buffer A 输出的 alpha 是 circle-of-confusion，Image pass 用 `farBlur` 做景深，并叠加 Buffer B/C 的双向 bloom。ACES/filmic tone mapping 让高亮的黄色岩面不容易炸白。

教学上可以把它拆成“形体、天气、镜头”三段：形体是导数 FBM 岩壁，天气是云和云影，镜头是 DOF/bloom/ACES。这样比只讲 raymarch 更接近这个 shader 的真实价值。

## 后续复查重点

- 二次深读时重点拆 `displacement()`、`clouds()`、`shade()` 和 Image pass 的 DOF/Bloom。
- 可作为“黄色岩壁/火星地貌/噪声导数岩石”的参考样本。
- 需要抽检不同分辨率下的 bloom 和景深，避免本地查看器缩放后过糊。
- 教学书中应和 `Sphere FBM Terrain`、`Terrian` 区分：本条重在固定镜头地貌特写和后期，而不是地形系统。

## 质量审计记录

- 分类确认：应放在自然地形/岩壁材质/多 pass 镜头后期章节。它不是开放地形系统，而是固定镜头黄色岩壁特写。
- 技术可信度：已有分析准确覆盖导数噪声 displacement、云层/云影、AO/soft shadow、bump、COC alpha、bloom/DOF/ACES 和 CC BY-NC-SA 授权。需保留性能成本提示。
- 学习价值：适合讲“形体、天气、镜头”三段式自然场景。读者能看到主渲染和后期如何共同塑造电影感地貌。
- 对照关系：可与 Terrian、Foggy Mountains、Sphere FBM Terrain、体积云和 postprocess bloom/DOF 对照；本例代表地貌特写与镜头包装。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/XdycWG-Paroi_Jaune.md`
- Local folder: `assets/love-top-1000/000116-XdycWG-Paroi_Jaune`
- Thumbnail: `assets/love-top-1000/000116-XdycWG-Paroi_Jaune/thumbnail.jpg`
