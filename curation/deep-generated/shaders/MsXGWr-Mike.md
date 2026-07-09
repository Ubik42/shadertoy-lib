# Mike

```yaml
id: MsXGWr
name: Mike
author: iq
source_url: https://www.shadertoy.com/view/MsXGWr
local_folder: assets/love-top-1000/000142-MsXGWr-Mike
thumbnail: assets/love-top-1000/000142-MsXGWr-Mike/thumbnail.jpg
render_sample:
deep_status: reviewed_visual_and_code_mike_iq_restricted
draft_source: curation/generated/shaders/MsXGWr-Mike.md
```

## 视觉判断

画面是一个绿色单眼怪角色的 SDF 重建，近似 Mike Wazowski：圆润绿色身体、一个大眼、角、嘴、牙齿、四肢和地面阴影。它是程序角色建模条目，不是抽象纹理。

原始标签包括：3d, raymarching, distancefield。原始描述说明它是一个简化版 Mike procedural distance field，建模和 shading 都是作者根据参考图任意搭建的。

## 代码理解

这是单 Image pass，使用一个外部 texture 做材质噪声/纹理。源码包含 `hash/noise/fbm`、`texturize()`、`sdSegment()`、`sdEllipsoid()`、`smin()`、`opS()`、`map()`、`intersect()`、`softshadow()`、`calcNormal()` 等典型 iq SDF 工具链。

`map()` 是核心建模函数。主体使用 ellipsoid 和局部形变生成身体；手臂、手指、腿和脚大量使用 segment capsule；角、眼睛、虹膜、嘴、牙齿通过局部坐标变换、减法和 smooth union 叠加。`map()` 同时返回材质 id，用于区分绿色身体、眼球、角、嘴腔等区域。

`intersect()` 负责地面和 SDF 角色的 raymarch，最多 128 步；`calcNormal()` 用四点 tetrahedral 差分求 normal；`softshadow()` 做阴影追踪。`mainImage()` 里是绕角色的轨道相机和材质系统：身体使用 triplanar 纹理/噪声扰动，眼睛用 fbm 做虹膜细节，地面和角色共同接受漫反射、环境光、shadow、gamma/postprocess。

Pass 结构如下：

| Pass | Type | File | Inputs | Outputs |
|---|---|---|---|---|
| Image | image | `image.glsl` | 0:texture `/media/a/3083c722c0c738cad0f468383167a0d246f91af2bfa373e9c5c094fb8c8413e0.png` | 0:4dfGRr |

## 重写简介

一个高质量的 SDF 角色建模案例。它展示了如何从简单 ellipsoid、capsule、segment、smooth boolean 和局部坐标变换搭出可识别角色，并通过材质 id 把建模和 shading 解耦。

## 可复用技巧

- 角色身体可以先用少数大 ellipsoid 建体块，再用 segment capsule 补四肢和手指。
- `map()` 返回距离和材质 id，可以让单 pass 内部完成复杂材质分区。
- 眼睛、牙齿、嘴腔这类高识别度部件，比全身几何精度更影响角色辨识。
- triplanar 纹理加 fbm 可以在没有 UV 的 SDF 模型上做皮肤/地面细节。

## 局限

- 源码声明为 iq 严格限制授权：只适合教育材料链接、归档和学习分析，不能复制用于产品、网站、项目、衍生分发或 AI 训练。
- 角色 IP 也有额外风险，知识库里应把它作为“程序建模方法”参考，而不是可复用角色资产。
- 单 pass 手工建模参数很多，后续维护和风格迁移成本高。

## 后续复查重点

- 在前端卡片上标注“教育学习 / 限制授权”。
- 将它和其它 SDF 角色条目做横向表：身体体块、四肢、脸部、材质 id、阴影。
- 如果做生成提示词，不输出可复刻源码，只抽象成建模策略。

## 二次复查记录

这条是高质量 SDF 角色建模阅读案例，但必须保持 restricted/IP 风险标记。源码明确限制分发、产品使用和 AI 训练，角色本身也有 IP 识别风险，因此知识库只总结建模方法，不把它当素材或代码模板。学习者应看的是 `map` 如何组织角色，而不是复制具体参数。

建模结构非常典型：身体先用大 ellipsoid 建主轮廓，四肢和手指大量使用 `sdSegment` capsule，眼睛、嘴、牙齿、角通过局部坐标、减法 `opS`、smooth union `smin` 和材质 id 分区完成。`map` 返回距离与 id，`intersect` 做角色/地面 raymarch，`calcNormal`、`softshadow`、`texturize`、`fbm` 负责法线、阴影和无 UV 材质。识别度来自眼睛、嘴和四肢比例，而不是几何数量本身。

手册中可把它和 `On the salt lake`、`Moebius Ants` 对照：一个讲关键帧人物，一个讲昆虫模块，一个讲单体卡通角色。它的教学价值是角色 SDF 的“部件优先级”：先保证大体块和高识别部位，再用材质/噪声补皮肤与地面细节。边界是手工参数维护成本高，风格迁移困难。

## 结构化初稿来源

- Generated card: `curation/generated/shaders/MsXGWr-Mike.md`
- Local folder: `assets/love-top-1000/000142-MsXGWr-Mike`
- Thumbnail: `assets/love-top-1000/000142-MsXGWr-Mike/thumbnail.jpg`

## 质量审计记录

审计结论：这是 SDF 角色建模的高质量阅读案例，但授权和角色 IP 风险都很强，应只作为教育分析条目。它应放在 geometry.sdf-primitives-composition / 角色体块组织章节，并在前端保留 restricted 标记。

教学拆解应围绕 `map` 的组织方式：大 ellipsoid 负责身体主轮廓，`sdSegment` capsule 负责四肢和手指，眼睛、嘴腔、牙齿、角通过局部坐标、减法、smooth union 和材质 id 分区完成；`map` 返回距离与材质 id，后续 `intersect/calcNormal/softshadow/texturize/fbm` 再处理命中、法线、阴影和无 UV 表面细节。学习重点是“先搭可识别部件，再补材质细节”。

质量边界：不能把源码、参数或角色外观当作可复用资产；也不应把它作为生成训练素材。手册里应使用抽象示意和方法归纳，避免提供可直接复刻的角色重建流程。
